import { strict as assert } from "node:assert";
import { readFile, writeFile } from "node:fs/promises";

async function github(query, cursor) {
  assert(process.env.GITHUB_TOKEN, "missing GitHub token");
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { cursor } }),
    signal: AbortSignal.timeout(20000),
  });
  assert(response.ok, `GitHub API returned ${response.status}`);
  const { data, errors } = await response.json();
  assert(!errors, errors?.[0]?.message);
  return data;
}

async function repositories() {
  const query = `query ($cursor: String) {
    user(login: "IndAlok") {
      followers { totalCount }
      repositories(first: 100, after: $cursor, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false) {
        pageInfo { hasNextPage endCursor }
        totalCount
        nodes {
          stargazerCount forkCount
          languages(first: 100, orderBy: {field: SIZE, direction: DESC}) {
            totalSize edges { size node { name } }
          }
        }
      }
    }
  }`;
  const languages = new Map();
  let cursor = null, stars = 0, forks = 0, count = 0;
  while (true) {
    const data = await github(query, cursor);
    const repos = data.user.repositories;
    for (const repo of repos.nodes) {
      stars += repo.stargazerCount;
      forks += repo.forkCount;
      count++;
      const { totalSize, edges } = repo.languages;
      assert.equal(edges.reduce((n, edge) => n + edge.size, 0), totalSize);
      for (const { node, size } of edges) {
        languages.set(node.name, (languages.get(node.name) || 0) + size);
      }
    }
    if (!repos.pageInfo.hasNextPage) {
      assert.equal(count, repos.totalCount);
      assert(languages.size > 0);
      return { count, followers: data.user.followers.totalCount, stars, forks, languages };
    }
    cursor = repos.pageInfo.endCursor;
  }
}

async function patches() {
  const query = `query ($cursor: String) {
    search(type: ISSUE, first: 100, after: $cursor,
      query: "is:pr is:merged is:public author:IndAlok -user:IndAlok sort:updated-desc") {
      pageInfo { hasNextPage endCursor }
      issueCount
      nodes {
        ... on PullRequest { title number mergedAt repository { nameWithOwner isPrivate } }
      }
    }
  }`;
  const merged = [];
  let cursor = null;
  while (true) {
    const { search } = await github(query, cursor);
    for (const pr of search.nodes) {
      assert(pr.mergedAt && pr.repository.isPrivate === false);
      merged.push(pr);
    }
    if (!search.pageInfo.hasNextPage) {
      assert.equal(search.issueCount, merged.length);
      return merged.sort((a, b) => b.mergedAt.localeCompare(a.mergedAt));
    }
    cursor = search.pageInfo.endCursor;
  }
}

async function publicCalendar() {
  // use the signed-out graph even when the local token has private access.
  const response = await fetch("https://github.com/users/IndAlok/contributions", {
    headers: { "Accept-Language": "en" },
    signal: AbortSignal.timeout(20000),
  });
  assert(response.ok, `GitHub calendar returned ${response.status}`);
  const html = await response.text();
  const counts = new Map();
  for (const [, id, value] of html.matchAll(/<tool-tip [^>]*for="([^"]+)"[^>]*>(No|[\d,]+) contributions? on /g)) {
    counts.set(id, value === "No" ? 0 : Number(value.replaceAll(",", "")));
  }
  const days = [];
  for (const [cell] of html.matchAll(/<td [^>]*data-date="[^"]+"[^>]*>/g)) {
    const id = cell.match(/\sid="([^"]+)"/)[1];
    const date = cell.match(/data-date="([^"]+)"/)[1];
    const level = Number(cell.match(/data-level="([0-4])"/)[1]);
    assert(counts.has(id), `missing activity for ${date}`);
    days.push({ date, count: counts.get(id), level });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  assert(days.length >= 365 && days.length <= 372, "incomplete public calendar");
  const weeks = [];
  for (const [i, day] of days.entries()) {
    if (i) assert.equal(Date.parse(day.date) - Date.parse(days[i - 1].date), 86400000);
    if (i % 7 === 0) weeks.push([]);
    weeks.at(-1).push(day);
  }
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const summary = html.match(/([\d,]+)\s+contributions?\s+in the last year/);
  assert.equal(total, Number(summary[1].replaceAll(",", "")));
  return { days, weeks, total };
}

const mint = "#84e6c0", blue = "#a4afff", peach = "#ffbc87";
const ink = "#0b0e1b", line = "#2a304a", quiet = "#adb8d0";
const number = n => n.toLocaleString("en-US");
const date = day => new Date(day.date).toLocaleDateString("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
}).toLowerCase();
const escape = s => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const text = (x, y, label, style = "", anchor = "start") =>
  `<text x="${x}" y="${y}" class="${style}" text-anchor="${anchor}">${escape(label)}</text>`;

function card(title, desc, content, wide = false) {
  const [w, h] = wide ? [900, 330] : [440, 240];
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="-3 -3 ${w+6} ${h+6}" width="${w}" height="${h}" role="img" aria-labelledby="title desc">
<title id="title">${escape(title)}</title>
<desc id="desc">${escape(desc)}</desc>
<style>
  text { font: 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif; fill: #edf5fb }
  .title { font-weight: 650; font-size: ${wide ? 25 : 21}px; letter-spacing: -.5px }
  .metric { font-weight: 650; font-size: 31px; letter-spacing: -1px }
  .quiet { fill: ${quiet}; font-size: 15px }
  .mono { font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace; font-size: 14px; fill: ${quiet} }
  .percent { fill: #edf5fb; font-size: 16px }
  .glint { opacity: 0 }
  @media (prefers-reduced-motion: no-preference) {
    .glint { animation: scan 9s ease-in-out infinite }
    .chart, .bar { animation: rise .7s ease-out }
    .week { animation: settle 10s ease-in-out infinite }
    @keyframes rise { from { opacity: .65; transform: translateY(3px) } }
    @keyframes settle { 0%, 12%, 100% { transform: none } 6% { transform: translateY(-4px) } }
    @keyframes scan {
      0% { transform: translateX(-140px); opacity: 0 }
      8%, 40% { opacity: .75 }
      48%, 100% { transform: translateX(${w}px); opacity: 0 }
    }
  }
</style>
<defs>
  <linearGradient id="shine"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".72"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<rect x=".5" y=".5" width="${w-1}" height="${h-1}" rx="16" fill="${ink}" stroke="${line}"/>
${content}
</svg>\n`;
}

function glint(shape) {
  return `<clipPath id="trace">${shape}</clipPath>
<g clip-path="url(#trace)"><rect class="glint" width="140" height="330" fill="url(#shine)"/></g>`;
}

function stats({ stars, forks, followers, count }, { days, weeks }) {
  const values = [stars, forks, followers, count];
  const labels = ["stars", "forks", "followers", "public repos"];
  const sums = weeks.map(week => week.reduce((n, d) => n + d.count, 0));
  const peak = Math.max(...sums, 1);
  const points = sums.map((sum, i) => [Math.round(24 + i * 392 / (weeks.length - 1)), Math.round(198 - sum * 62 / peak)]);
  const path = "M" + points.join("L");
  const area = path + "V199H24Z";
  const summary = labels.map((name, i) => number(values[i]) + " " + name).join(", ");
  return card("GitHub activity", summary + ". stars and forks across public, non-fork repositories. weekly contributions over the last year.", `
${text(24, 38, "GitHub activity", "title")}
${text(416, 37, date(days.at(-1)), "mono", "end")}
${[24, 113, 197, 307].map((x, i) => text(x, 85, number(values[i]), "metric") + text(x, 108, labels[i], "quiet")).join("\n")}
<defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${mint}" stop-opacity=".42"/><stop offset="1" stop-color="${mint}" stop-opacity=".03"/></linearGradient></defs>
<path d="M24 138H416M24 169H416M24 199H416" fill="none" stroke="${line}" stroke-dasharray="3 4"/>
<g class="chart"><path d="${area}" fill="url(#area)"/>
<path d="${path}" fill="none" stroke="${mint}" stroke-width="2" stroke-linejoin="round"/>
${glint(`<path d="${area}"/>`)}
<circle cx="416" cy="${points.at(-1)[1]}" r="3" fill="${mint}"/></g>
${text(24, 222, "weekly contributions", "quiet")}
${text(416, 222, "last year", "mono", "end")}`);
}

function languages({ languages }) {
  const colors = [blue, peach, mint, "#c8b5ff", "#8ccaff", "#95a0bc"];
  const ranked = [...languages].sort((a, b) => b[1] - a[1]);
  const size = entries => entries.reduce((n, [, bytes]) => n + bytes, 0);
  const total = size(ranked);
  const entries = ranked.length > 6 ? [...ranked.slice(0, 5), ["other", size(ranked.slice(5))]] : ranked;
  const pct = bytes => (100 * bytes / total).toFixed(1) + "%";
  let start = 24;
  const bars = entries.map(([, bytes], i) => {
    const width = 392 * bytes / total;
    const bar = `<rect x="${start.toFixed(2)}" y="63" width="${width.toFixed(2)}" height="17" fill="${colors[i]}" stroke="${ink}" stroke-width="2"/>`;
    start += width;
    return bar;
  });
  const rows = entries.map(([name, bytes], i) => {
    const x = i < 3 ? 24 : 231, y = 116 + i % 3 * 34;
    return `<circle cx="${x + 5}" cy="${y-5}" r="5" fill="${colors[i]}"/>` +
      text(x + 18, y, name) + text(x + 185, y, pct(bytes), "mono percent", "end");
  });
  return card("languages by code size", entries.map(([name, bytes]) => name + " " + pct(bytes)).join(", "), `
${text(24, 38, "languages", "title")}
${text(416, 37, languages.size + " languages", "mono", "end")}
<g class="bar">${bars.join("\n")}</g>
${glint('<rect x="24" y="64" width="392" height="15"/>')}
${rows.join("\n")}
${text(24, 222, "by code size, excluding forks", "quiet")}`);
}

function calendar({ days, weeks, total }) {
  const colors = ["#26304d", "#4958a0", "#8290ec", mint, peach];
  const left = ["#161c30", "#242d59", "#3b488c", "#246662", "#955453"];
  const right = ["#20263e", "#344080", "#5666c0", "#43a398", "#ca806b"];
  const peak = Math.max(1, ...days.map(d => d.count));
  const blocks = new Map(), cells = [], labels = [];
  for (const [i, week] of weeks.entries()) {
    const month = week.find(day => day.date.endsWith("-01"));
    if (month && i < weeks.length - 2 && (!labels.length || i - labels.at(-1).i > 2)) {
      const name = new Date(month.date).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
      labels.push({ i, svg: text(35 + 14*i, 245 + i, name.toLowerCase(), "mono", "middle") });
    }
    cells.push(`<g class="week" style="animation-delay:${i * 58}ms">`);
    for (const [j, day] of week.entries()) {
      const x = 136 + 14*i - 16*j, y = 151 + i + 10*j;
      const h = 3 + Math.round(78 * Math.sqrt(day.count / peak));
      const id = "b" + day.level + "-" + h;
      if (!blocks.has(id)) blocks.set(id, `<g id="${id}" fill="${colors[day.level]}" stroke="${ink}" stroke-width=".55">
<path d="M-16 10l14 1v${h}l-14-1Z" fill="${left[day.level]}"/>
<path d="M-2 11L14 1v${h}l-16 10Z" fill="${right[day.level]}"/>
<path d="M0 0l14 1-16 10-14-1Z"/></g>`);
      cells.push(`<use xlink:href="#${id}" x="${x}" y="${y-h}"/>`);
    }
    cells.push("</g>");
  }
  const active = days.filter(d => d.count).length;
  const range = date(days[0]) + " – " + date(days.at(-1));
  const title = number(total) + " contributions";
  return card(title, `${range}. ${active} active days. peak of ${peak} contributions in a day.`, `
${text(30, 46, title, "title")}
${text(30, 73, range, "mono")}
${text(870, 44, active + " active days", "mono", "end")}
<defs>${[...blocks.values()].join("\n")}</defs>
${cells.join("\n")}
${glint('<rect x="702" y="60" width="115" height="13" rx="2"/>')}
${labels.map(label => label.svg).join("\n")}
${text(660, 73, "less", "quiet")}
${colors.map((color, i) => `<rect x="${702+i*24}" y="60" width="19" height="13" rx="2" fill="${color}"/>`).join("")}
${text(870, 73, "more", "quiet", "end")}`, true);
}

function rhythm({ days, weeks }) {
  const weekdays = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  const active = weekdays.map(() => 0);
  let run = 0, longest = 0;
  for (const day of days) {
    run = day.count ? run + 1 : 0;
    longest = Math.max(longest, run);
    if (day.count) active[(new Date(day.date).getUTCDay() + 6) % 7]++;
  }
  const activeWeeks = weeks.filter(week => week.some(day => day.count)).length;
  const peak = Math.max(...active, 1);
  const bars = active.map((n, i) => {
    const x = 34 + i * 56;
    const height = Math.round(36 * n / peak);
    const color = n === peak ? peach : blue;
    return `<rect x="${x}" y="${195-height}" width="36" height="${height}" rx="3" fill="${color}"/>`;
  });
  const summary = active.map((n, i) => weekdays[i] + " " + n).join(", ");
  return card("contribution streaks", `longest streak of ${longest} days. activity in ${activeWeeks} of ${weeks.length} weeks. active days by weekday, ${summary}.`, `
${text(24, 38, "contribution streaks", "title")}
${text(416, 37, "last year", "mono", "end")}
${text(24, 80, longest + (longest === 1 ? " day" : " days"), "metric")}
${text(24, 102, "longest streak", "quiet")}
${text(238, 80, activeWeeks + " / " + weeks.length, "metric")}
${text(238, 102, "weeks with activity", "quiet")}
${text(24, 132, "active days by weekday", "quiet")}
<path d="M200 127H416" stroke="${line}"/>
<g class="bar">${bars.join("\n")}</g>
${glint(bars.join(""))}
${active.map((n,i) => text(52 + i*56, 187 - Math.round(36*n/peak), n, "mono", "middle") + text(52 + i*56, 218, weekdays[i], "quiet", "middle")).join("\n")}`);
}

function upstream(merged) {
  const totals = new Map();
  for (const { repository: { nameWithOwner: name } } of merged) {
    totals.set(name, (totals.get(name) || 0) + 1);
  }
  const top = [...totals].sort((a,b) => b[1] - a[1]).slice(0, 4);
  const labels = top.map(([name, count]) => name + " " + count);
  const colors = [peach, blue, mint, "#c8b5ff"];
  const bars = top.map(([, count], i) =>
    `<rect x="214" y="${108+i*31}" width="${Math.round(163*count/top[0][1])}" height="9" rx="3" fill="${colors[i]}"/>`);
  return card("merged pull requests", `${merged.length} merged into ${totals.size} public repos outside my account. ${labels.join(", ")}.`, `
${text(24, 38, "merged pull requests", "title")}
${text(416, 37, "all time", "mono", "end")}
${text(24, 74, merged.length + " PRs in " + totals.size + " public repos outside my account", "quiet")}
<path d="M24 89H416" stroke="${line}"/>
<g class="bar">${bars.join("\n")}</g>
${glint(bars.join(""))}
${top.map(([name, count],i) => {
  const repo = name.split("/")[1];
  return text(24, 118+i*31, repo.length > 19 ? repo.slice(0,18) + "…" : repo) + text(416, 118+i*31, count, "mono percent", "end");
}).join("\n")}`);
}

async function projectCards() {
  const data = await github(`query {
    web: repository(owner: "IndAlok", name: "rzweb") { name isPrivate stargazerCount forkCount }
    frida: repository(owner: "rizinorg", name: "rz-frida") { name isPrivate stargazerCount forkCount }
  }`);
  const cards = {};
  for (const { name, isPrivate, stargazerCount, forkCount } of [data.web, data.frida]) {
    assert.equal(isPrivate, false);
    const original = await readFile(new URL(`../profile/${name}.svg`, import.meta.url), "utf8");
    const title = `${name}, ${number(stargazerCount)} stars, ${number(forkCount)} forks`;
    cards[name] = original
      .replace(/id="repo-info">[^<]*/, `id="repo-info">${title}`)
      .replace(/id="stars">[^<]*/, `id="stars">${number(stargazerCount)}`)
      .replace(/id="forks">[^<]*/, `id="forks">${number(forkCount)}`);
  }
  return cards;
}

const readme = new URL("../README.md", import.meta.url);
async function recentMerges(merged) {
  const source = await readFile(readme, "utf8");
  const latest = new Map();
  for (const pr of merged) {
    const repo = pr.repository.nameWithOwner;
    if (latest.has(repo)) continue;
    assert(/^[\w.-]+\/[\w.-]+$/.test(repo) && Number.isInteger(pr.number));
    const title = pr.title.replaceAll(/\s+/g, " ").trim();
    const short = title.length > 77 ? title.slice(0,74).replace(/\s+\S*$/, "") + "…" : title;
    const safe = short.replace(/[^\p{L}\p{N} .,:'’-]/gu, c => `&#${c.codePointAt(0)};`);
    latest.set(repo, `- \`${date({ date: pr.mergedAt })}\` [${repo}#${pr.number}](https://github.com/${repo}/pull/${pr.number}) · ${safe}`);
    if (latest.size === 3) break;
  }
  const section = /^## recently merged\n[\s\S]*?(?=^## )/m;
  assert(section.test(source));
  return source.replace(section, () => "## recently merged\n\n" + [...latest.values()].join("\n") + "\n\n");
}

const [repos, graph, merged, projects] = await Promise.all([
  repositories(), publicCalendar(), patches(), projectCards(),
]);
const cards = {
  ...projects,
  stats: stats(repos, graph),
  languages: languages(repos),
  calendar: calendar(graph),
  rhythm: rhythm(graph),
  upstream: upstream(merged),
};
const updated = await recentMerges(merged);
for (const svg of Object.values(cards)) assert(!/undefined|NaN/.test(svg));
for (const [name, svg] of Object.entries(cards)) {
  await writeFile(new URL(`../profile/${name}.svg`, import.meta.url), svg);
}
await writeFile(readme, updated);
