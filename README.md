<a href="https://indalok.github.io/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="./profile/cover-day.svg">
    <img width="100%" src="./profile/cover.svg" alt="Alok Kumar Mishra, IndAlok. RzWeb, rz-frida and Google Summer of Code 2026.">
  </picture>
</a>

<p align="center">
  <a href="https://indalok.github.io/"><img alt="portfolio" src="./profile/portfolio.svg"></a>
  <a href="https://indalok.github.io/resume.pdf"><img alt="résumé" src="./profile/resume.svg"></a>
  <a href="https://www.linkedin.com/in/indalok/"><img alt="LinkedIn" src="./profile/linkedin.svg"></a>
  <a href="https://x.com/indanony"><img alt="X · @indanony" src="./profile/x.svg"></a>
  <a href="https://indalok.github.io/writing/"><img alt="writing" src="./profile/writing.svg"></a>
  <a href="mailto:alok16022006@gmail.com"><img alt="email" src="./profile/email.svg"></a>
</p>

I build developer tools in C, TypeScript and WebAssembly. I ported Rizin to the browser and wrote a plugin that connects its analysis to running Android apps.

## tools I build

<p align="center">
  <a href="https://rizin.pages.dev/"><img width="398" src="./profile/rzweb.svg" alt="RzWeb, 792 stars, 77 forks. 62 commits in 30 days on the default branch. latest commit 30 dec 2026."></a>
  <a href="https://github.com/rizinorg/rz-frida"><img width="398" src="./profile/rz-frida.svg" alt="rz-frida, 2 stars, 3 forks. 0 commits in 30 days on the default branch. latest commit 27 oct 2026."></a>
</p>

[RzWeb](https://rizin.pages.dev/) runs Rizin in your browser. follow a branch and read the decompiled code beside it. [source](https://github.com/IndAlok/rzweb)

I built [rz-frida](https://github.com/rizinorg/rz-frida) for Google Summer of Code 2026. it imports live Android classes into Rizin so you can compare them with the ones in the APK. [final write-up](https://gist.github.com/IndAlok/432d2b4a60a1a93decc745d54e433cf6)

<p align="center">
  <a href="https://github.com/IndAlok/rzwasi"><img width="398" src="./profile/rzwasi.svg" alt="rzwasi, 12 stars, 1 fork. 38 commits in 30 days on the default branch. latest commit 28 dec 2026."></a>
  <a href="https://github.com/IndAlok/require-lens"><img width="398" src="./profile/require-lens.svg" alt="Require Lens, 1 star, 0 forks. 39 commits in 30 days on the default branch. latest commit 28 dec 2026."></a>
</p>

[rzwasi](https://github.com/IndAlok/rzwasi) is the WebAssembly build behind RzWeb. [download a nightly build](https://github.com/IndAlok/rzwasi/releases/tag/nightly)

[Require Lens](https://github.com/IndAlok/require-lens) shows which file Lua picks for a module. in the [LPeg demo](https://github.com/IndAlok/require-lens/blob/main/docs/demo.md), Lua 5.4 finds a library built for 5.3.

<details>
<summary>can you read the eight bytes on the rzwasi card?</summary>

`00 61 73 6d 01 00 00 00`

<details>
<summary>hint</summary>

read bytes two to four as ASCII. read the last four as one little-endian integer.

</details>

<details>
<summary>check your answer</summary>

the first four spell `\0asm`. the next four give version 1. that’s a complete, empty WebAssembly module.

[try a module that adds two numbers](https://indalok.github.io/#playground)

</details>
</details>

<details>
<summary>why can a Lua module fail after the loader finds it?</summary>

the path can point to the right filename but the wrong binary. in the example above, the shared library expects symbols from Lua 5.3 and the interpreter is running 5.4. [follow the search order](https://github.com/IndAlok/require-lens/blob/main/docs/demo.md)

</details>

<p align="center">
  <a href="https://indalok.github.io/contributions/"><img width="398" src="./profile/turnaround.svg" alt="time to merge. under 24 hours 31, 1–6 days 29, 7–29 days 12, 30+ days 0"></a>
  <a href="https://indalok.github.io/contributions/"><img width="398" src="./profile/footprint.svg" alt="across projects. rizinorg 12 repositories, source-academy 2 repositories, luainkernel 1 repositories, IND-Anshuman 1 repositories"></a>
</p>

## recently merged

- `24 dec 2026` [luainkernel/lunatik#2846](https://github.com/luainkernel/lunatik/pull/2846) · tests: cover the untested cases of spawn's thread name
- `19 dec 2026` [IND-Anshuman/santa-shuffle#4](https://github.com/IND-Anshuman/santa-shuffle/pull/4) · add shipment verification and first-launch guide
- `16 dec 2026` [source-academy/docs#113](https://github.com/source-academy/docs/pull/113) · add repo comment metrics

## how I got here

- `feb 2024` I started contributing to [understand-smali](https://github.com/AbhiTheModder/understand-smali/pull/1).
- `feb–apr 2025` I reported issues in DigiLocker’s Android app. the team listed me under [community contributions](https://www.digilocker.gov.in/web/about/credits).
- `nov 2025` I fixed a [loop in Rizin’s ELF parser](https://github.com/rizinorg/rizin/pull/5531) and added the [file that triggered it](https://github.com/rizinorg/rizin-testbins/pull/214).
- `oct 2026` I benchmarked Rizin on 32 WebAssembly modules. on `dotnet.wasm`, the baseline timed out at 600 seconds. my [patch](https://github.com/rizinorg/rizin/pull/6891) took a median of [7.74 seconds over ten runs](https://github.com/IndAlok/wasm-analysis-artifact/blob/127e76592d4fbd10bca8d46738bd1cdc21e31d50/stats10.md#L31).

[more projects](https://indalok.github.io/projects/) · [research](https://indalok.github.io/research/) · [open source](https://indalok.github.io/contributions/)

## writing

- `14 jun 2026` [rz-frida, week 3 · inspecting a running process](https://indalok.medium.com/gsoc-rizin-week-3-570c186bfa1a)
- `14 jun 2026` [rz-frida, week 2 · connecting to a device](https://indalok.medium.com/gsoc-rizin-week-2-67d3e4eea88e)
- `31 may 2026` [rz-frida, week 1 · building the plugin](https://indalok.medium.com/gsoc-rizin-week-1-d3f86aa326d8)

[all articles and CTF write-ups](https://indalok.github.io/writing/)

## languages and tools

<p align="center">
  <img width="376" src="./profile/languages-used.svg" alt="C, C++, Python, JavaScript, TypeScript and WebAssembly">
  <img width="376" src="./profile/tools.svg" alt="React, FastAPI, PostgreSQL, Docker, Linux and Git">
</p>

<p align="center">
  <a href="https://indalok.github.io/contributions/"><img width="398" src="./profile/reach.svg" alt="language reach. JavaScript in 12 repositories, Python in 10 repositories, CSS in 9 repositories, HTML in 7 repositories, Shell in 5 repositories"></a>
  <a href="https://indalok.github.io/contributions/"><img width="398" src="./profile/pulse.svg" alt="last four weeks. 250 contributions in 28 days through 30 dec 2026"></a>
</p>

## on GitHub

[![monthly merges. my pull requests merged into other public repos, jan 2026 – 31 dec 2026. jan 0, feb 1, mar 8, apr 9, may 4, jun 6, jul 2, aug 14, sep 0, oct 3, nov 0, dec 7.](./profile/skyline.svg)](https://indalok.github.io/contributions/)

<details>
<summary>which stop on the skyline had the most merges?</summary>

august 2026 had [14 merged pull requests](https://github.com/search?type=pullrequests&q=is%3Apr%20is%3Apublic%20author%3AIndAlok%20-user%3AIndAlok%20merged%3A2026-08-01..2026-08-31) in other public repositories.

</details>

<p align="center">
  <a href="https://github.com/IndAlok?tab=repositories"><img width="398" src="./profile/stats.svg" alt="GitHub activity. 834 stars, 82 forks, 70 followers, 17 public repos. stars and forks across public, non-fork repositories. weekly contributions over the last year."></a>
  <a href="https://github.com/IndAlok?tab=repositories"><img width="398" src="./profile/languages.svg" alt="languages by code size. TypeScript 37.6%, JavaScript 29.3%, Python 20.0%, HTML 7.4%, Lua 3.6%, other 2.1%"></a>
  <a href="https://github.com/IndAlok?tab=overview"><img width="398" src="./profile/rhythm.svg" alt="contribution streaks. longest streak of 31 days. activity in 47 of 53 weeks. active days by weekday, mon 27, tue 23, wed 24, thu 22, fri 24, sat 25, sun 26."></a>
  <a href="https://github.com/search?type=pullrequests&amp;q=is%3Apr+is%3Amerged+is%3Apublic+author%3AIndAlok+-user%3AIndAlok"><img width="398" src="./profile/upstream.svg" alt="merged pull requests. 72 merged into 21 public repos outside my account. rizinorg/rz-frida 21, rizinorg/rizin 19, AbhiTheModder/understand-smali 9, rizinorg/rz-silhouette 3."></a>
</p>

[![876 contributions. 28 dec 2025 – 31 dec 2026. 171 active days. peak of 81 contributions in a day.](./profile/calendar.svg)](https://github.com/IndAlok?tab=overview)
