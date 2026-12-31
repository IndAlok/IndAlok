import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";

async function snapshot(t, respond) {
  const dir = await mkdtemp(join(tmpdir(), "profile-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await mkdir(join(dir, "scripts"));
  for (const path of ["README.md", "scripts/widgets.mjs", "profile"]) {
    await cp(new URL("../" + path, import.meta.url), join(dir, path), { recursive: true });
  }
  t.mock.method(globalThis, "fetch", respond);
  t.mock.method(console, "warn", () => {});
  const previous = process.env.GITHUB_TOKEN;
  process.env.GITHUB_TOKEN = "fixture";
  t.after(() => {
    if (previous === undefined) delete process.env.GITHUB_TOKEN;
    else process.env.GITHUB_TOKEN = previous;
  });
  return {
    run: () => import(pathToFileURL(join(dir, "scripts/widgets.mjs"))),
    read: name => readFile(join(dir, name), "utf8"),
  };
}

test("a failed source keeps its snapshot while independent projects and articles update", async t => {
  const { run, read } = await snapshot(t, async (url, init) => {
    if (url.includes("medium.com")) return new Response(
      "<item><title>Lua notes</title><pubDate>2026-08-01</pubDate><link>https://indalok.medium.com/lua-notes?source=rss</link></item>"
    );
    if (init?.body && JSON.parse(init.body).variables.name === "rzweb") {
      return Response.json({ data: { repository: {
        isPrivate: false, stargazerCount: 1234, forkCount: 52,
        defaultBranchRef: { target: { committedDate: "2026-07-01", history: { totalCount: 1 } } },
      } } });
    }
    return new Response("unavailable", { status: 503 });
  });
  const stale = ["profile/rz-frida.svg", "profile/calendar.svg", "profile/stats.svg", "profile/upstream.svg"];
  const before = await Promise.all(stale.map(read));
  await run();
  assert.deepEqual(await Promise.all(stale.map(read)), before);
  assert.match(await read("profile/rzweb.svg"), /1,234 stars, 52 forks\. 1 commit in 30 days/);
  const profile = await read("README.md");
  assert.match(profile, /1,234 stars/);
  assert.match(profile, /\[Lua notes\]\(https:\/\/indalok.medium.com\/lua-notes\)/);
});

test("an empty or invalid response cannot replace a working profile", async t => {
  const { run, read } = await snapshot(t, () => Response.json({ data: {} }));
  const before = await read("README.md");
  await assert.rejects(run(), /all refreshes failed/);
  assert.equal(await read("README.md"), before);
});

test("the signed-out calendar can refresh without the API token", async t => {
  const { run, read } = await snapshot(t, async (url, init) => {
    assert.equal(url, "https://github.com/users/IndAlok/contributions");
    assert(!init.headers.Authorization);
    const days = Array.from({ length: 365 }, (_, i) => {
      const date = new Date(Date.UTC(2025, 0, 5 + i)).toISOString().slice(0, 10);
      const count = i < 7 ? 1 : 0;
      return `<td id="day-${i}" data-level="${count}" data-date="${date}"></td>
        <tool-tip for="day-${i}">${count || "No"} contributions on ${date}</tool-tip>`;
    });
    return new Response("7 contributions in the last year" + days.join(""));
  });
  delete process.env.GITHUB_TOKEN;
  const original = await read("profile/stats.svg");
  await run();
  assert.equal(await read("profile/stats.svg"), original);
  assert.match(await read("profile/rhythm.svg"), /longest streak of 7 days/);
  assert.match(await read("README.md"), /7 contributions\. .*?7 active days/);
});
