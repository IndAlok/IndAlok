# Alok Kumar Mishra

<img align="right" width="26%" src="./otter.webp" alt="an otter typing on a laptop" />

I build tools for taking software apart. I study electronics at IIIT Jabalpur and teach maths at Jagrati.

[portfolio](https://indalok.github.io/) · [résumé](https://indalok.github.io/resume.pdf) · [writing](https://indalok.github.io/writing/) · [email](mailto:alok16022006@gmail.com)

## things you can try

[**RzWeb**](https://rizin.pages.dev/) runs Rizin in your browser. Open a binary, follow a branch in the graph and check the decompiled code beside it. [workbench](https://github.com/IndAlok/rzweb) · [WebAssembly build](https://github.com/IndAlok/rzwasi)

[**rz-frida**](https://github.com/rizinorg/rz-frida) brings live Android classes into Rizin. I built it during Google Summer of Code 2026. [final write-up](https://gist.github.com/IndAlok/432d2b4a60a1a93decc745d54e433cf6)

[**Require Lens**](https://github.com/IndAlok/require-lens) shows which file Lua picks for a module. In the [LPeg demo](https://github.com/IndAlok/require-lens/blob/main/docs/demo.md), Lua 5.4 finds a library built for 5.3.

## patches and reports

- I benchmarked Rizin on 32 WebAssembly modules. On one of them, `dotnet.wasm`, the baseline timed out at 600 seconds. My [patch](https://github.com/rizinorg/rizin/pull/6891) took a median of [7.74 seconds over ten runs](https://github.com/IndAlok/wasm-analysis-artifact/blob/127e76592d4fbd10bca8d46738bd1cdc21e31d50/stats10.md#L31).
- I fixed a [loop in Rizin’s ELF parser](https://github.com/rizinorg/rizin/pull/5531) and added the [file that triggered it](https://github.com/rizinorg/rizin-testbins/pull/214) to the test suite.
- I reported issues in DigiLocker’s Android app. The team listed me under [community contributions](https://www.digilocker.gov.in/web/about/credits).

[more projects](https://indalok.github.io/projects/) · [open source](https://indalok.github.io/contributions/) · [LinkedIn](https://www.linkedin.com/in/indalok/)
