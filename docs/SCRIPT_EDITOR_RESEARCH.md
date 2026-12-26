# Script Editor Research — Accurate, Feature-Heavy, Open Source

**Date:** 2026-12-26 · **For:** Tradoor strategy/script editor (also reusable in Green Terminal)
**Question:** *Research open-source projects for a very accurate working script
editor with a bunch of features to make coding easier.*

**"Accurate"** here means more than pretty colours: the editor understands
your code — real completions, go-to-definition, live error squiggles,
signature help for your platform API, and formatting that never corrupts code.

> **SCOPE — ALGO ONLY (clarified by owner):** this editor exists for
> **algorithmic trading scripts only** — Python strategies/indicators that
> load market data, compute signals, backtest, and (paper/live) place
> orders. It is **not** a general-purpose IDE: no general JS/TS project
> work, no multi-language dev environment, no Git client, no extension
> marketplace. Everything below is filtered through that scope:
> Monaco/CodeMirror (Python) + Pyright/Ruff + a backtest runner are the
> stack; code-server/Theia/Zed-class full IDEs are out of scope unless a
> future "pro/desktop" product is wanted. Algo-specific must-haves:
> platform-API stubs (`ta.*` indicators, `ctx` data/orders) with exact
> completions · strategy templates · parameter schema (symbol, timeframe,
> date range, fees/slippage parsed from the script) · Run→Backtest with
> metrics + equity curve + trade list · version↔backtest pairing ·
> paper-deploy with kill-switch + logs · schedules/live-loop safeguards
> (never live by default). See the Algo checklist in §6.

## Short answer

- **Embed in Tradoor web app → [Monaco Editor](https://github.com/microsoft/monaco-editor)
  (MIT, 47,092★)** — the VS Code editor itself, extracted for the browser.
  Desktop-grade accuracy out of the box; lazy-load it only on the Editor tab.
- **Mobile / small inline editors → [CodeMirror 6](https://codemirror.net)
  (MIT)** — modular, touch-friendly, real parser (Lezer). Monaco officially
  does **not** support mobile browsers, so don't fight it there.
- **Brain for the editor (accuracy layer):** LSP servers —
  [Pyright](https://github.com/microsoft/pyright) (MIT) for Python strategies,
  [Ruff](https://github.com/astral-sh/ruff) (MIT, 52,187★) for lint+format,
  TypeScript's built-in worker for JS/TS, [Biome](https://github.com/biomejs/biome)
  (Apache-2.0) for JS/TS lint/format.
- **Run button:** [Pyodide](https://github.com/pyodide/pyodide) (MPL-2.0) runs
  Python *in the browser* for instant snippet/strategy tests;
  [Piston](https://github.com/engineer-man/piston) (MIT) is a self-hosted
  sandboxed runner for server-side runs. Never execute user code unsandboxed.
- **Full VS Code in browser later (optional Pro tier):**
  [code-server](https://github.com/coder/code-server) (MIT, 80,134★) —
  heavyweight, one user per process, use Open VSX extensions only.

---

## 1. Verified GitHub snapshot (2026-12-26, GitHub API)

### Embeddable browser editors (put inside Tradoor)

| Project | ★ | Licence | Last push | Verdict |
|---|---|---|---|---|
| [microsoft/monaco-editor](https://github.com/microsoft/monaco-editor) | 47,092 | **MIT** | 2026-12-26 | 🏆 VS Code editor core. IntelliSense, minimap, diff, multi-cursor, 40+ languages built in. Heavy (~MBs — lazy-load), desktop-first, **no mobile support** |
| [codemirror/dev](https://github.com/codemirror/dev) (CodeMirror 6) | 7,786 | **MIT** (npm packages) | 2026-04-15* | 🏆 Modular Lego editor. Lezer real parser, search/lint/fold/completion, collab-ready, mobile-friendly, screen-reader-first. *Dev moved to code.haverbeke.berlin; npm `@codemirror/*` unaffected |
| [ajaxorg/ace](https://github.com/ajaxorg/ace) | 27,126 | BSD-3 (LICENSE file) | 2026-12-22 | Cloud9's editor, 120+ modes (many stale). Capable but aging UI vs the two above |
| [codesandbox/sandpack](https://github.com/codesandbox/sandpack) | 6,282 | Apache-2.0 | 2025-04-24 | Live-running React/JS playground component. JS bundling in-browser — niche, not a strategy (Python) editor |
| codemirror5 (legacy) | 27,162 | MIT | — | Only if you need ancient jQuery-era embeds. Skip for new work |

### Full IDEs (standalone apps or whole browser IDEs — not embeddable parts)

| Project | ★ | Licence | What it is | Fit for Tradoor |
|---|---|---|---|---|
| [microsoft/vscode](https://github.com/microsoft/vscode) | 194,706 | MIT core¹ | The full VS Code source | Study/fork reference. The *product* uses a proprietary Microsoft licence + telemetry; marketplace restricted to Microsoft products |
| [coder/code-server](https://github.com/coder/code-server) | 80,134 | MIT | VS Code (Code-OSS) in browser, single-user | Optional "Pro IDE" mode per user/container. ~500 MB RAM/user, RCE surface — isolate + auth hard. Open VSX extensions only |
| [gitpod-io/openvscode-server](https://github.com/gitpod-io/openvscode-server) | 6,222 | MIT | Minimal VS Code web server (Gitpod) | Similar; lower-level than code-server, slower release cadence (2026-09) |
| [eclipse-theia/theia](https://github.com/eclipse-theia/theia) | 21,858 | EPL-2.0 | Framework to *build your own* IDE (web+desktop, Monaco inside) | The serious long-term option if Tradoor becomes a full IDE. Big build effort; EPL file-level copyleft — legal check |
| [zed-industries/zed](https://github.com/zed-industries/zed) | 97,651 | Apache-2.0² | Native Rust editor: multiplayer, AI assistant, vim, LSP, git, blazing fast | Excellent *desktop app to learn from*, not embeddable in web. ²Check per-crate licences |
| [lapce/lapce](https://github.com/lapce/lapce) | 39,285 | Apache-2.0 | Rust native editor, LSP plugins | Same: desktop reference, not a web embed |
| [helix-editor/helix](https://github.com/helix-editor/helix) | 47,435 | MPL-2.0 | Modal terminal editor, built-in LSP | Terminal users only |
| [neovim/neovim](https://github.com/neovim/neovim) | 104,547 | Apache-2.0 (+ Vim parts) | Terminal editor | Power-user reference/plugins only |
| [sinelaw/fresh](https://github.com/sinelaw/fresh) | 9,861 | GPL-3.0 | Terminal IDE, TS plugins, LSP | GPL — avoid in a commercial web product |
| [lite-xl/lite-xl](https://github.com/lite-xl/lite-xl) · [micro](https://github.com/micro-editor/micro) | 6,625 · 30,155 | MIT | Lightweight/terminal editors | Too basic for strategy IDE features |

¹ GitHub reports MIT for `vscode`, but Microsoft's *binary product* ships under
its own licence and its Marketplace TOS forbids non-Microsoft builds — the
reason code-server/Theia use **Open VSX**. Never point a fork at Microsoft's
marketplace. Pylance (Python) is proprietary — use Pyright instead.

### Accuracy layer (LSP / lint / format — the "very accurate" part)

| Tool | ★ | Licence | Job |
|---|---|---|---|
| [microsoft/pyright](https://github.com/microsoft/pyright) | 15,794 | MIT (LICENSE.txt) | Python type checking + IntelliSense via LSP: completions, hover types, go-to-def, find-refs, rename, diagnostics. Ship `.pyi` stubs for the Tradoor API so completions know `ta.*`/`strategy.*` exactly |
| [astral-sh/ruff](https://github.com/astral-sh/ruff) | 52,187 | MIT | Python lint (100s of rules) + formatter, Rust-fast, LSP mode. Format-on-save without corrupting code |
| [biomejs/biome](https://github.com/biomejs/biome) | 26,556 | Apache-2.0 | JS/TS formatter+linter with LSP — if scripts are JS/TS |
| TypeScript (built into Monaco) | — | Apache-2.0 | JS/TS IntelliSense with zero setup in Monaco workers |
| Monaco language client / CM `@codemirror/lsp-client` | — | MIT | Glue: connects editor UI to LSP over WebSocket/worker |

### Run / terminal / AI helpers

| Project | ★ | Licence | Job |
|---|---|---|---|
| [pyodide/pyodide](https://github.com/pyodide/pyodide) | 14,996 | MPL-2.0 | **Python in the browser (WASM)**: run strategy snippets instantly, no server round-trip. Limited packages/filesystem — perfect for "Run" on small scripts, backtests stay server-side |
| [engineer-man/piston](https://github.com/engineer-man/piston) | 2,852 | MIT | Self-hosted sandboxed code-runner API (many languages) for server runs |
| [judge0/judge0](https://github.com/judge0/judge0) | 4,546 | GPL-3.0 | Sandboxed execution system — GPL, prefer Piston for a commercial product |
| [xtermjs/xterm.js](https://github.com/xtermjs/xterm.js) | 21,462 | MIT | The terminal half of every web IDE (output/logs REPL pane) |
| [Aider-AI/aider](https://github.com/Aider-AI/aider) | 50,609 | Apache-2.0 | Terminal AI pair-programming reference (git-aware edits) — a feature to *imitate* in-panel, not embed. (Tabby's GitHub repo showed archived in this snapshot; Zed/Theia ship built-in AI — bring-your-own-model panel is the safe route.) |

---

## 2. Monaco vs CodeMirror 6 (the real decision)

| | **Monaco** | **CodeMirror 6** |
|---|---|---|
| Feel | Full VS Code, zero assembly | Compose only what you ship |
| IntelliSense | Built-in (TS/JS excellent; Python = basic, add Pyright LSP) | Via extensions / LSP client |
| Size | Heavy — lazy-load on Editor tab only, expect MBs | ~150 KB gz for a basic+1-language setup (measure yours) |
| Mobile | ❌ Officially unsupported | ✅ Native touch/selection |
| Workers | Required (TS/JSON/CSS/HTML) — bundler config needed | None |
| Diff editor | ✅ Built-in (version compare!) | Via merge extension |
| Collaboration | DIY (Yjs binding exists) | First-party collab examples (Yjs) |
| Best for Tradoor | **Desktop script editor (main)** | Mobile view/edit + small embedded snippets (course code blocks, strategy params) |

Ace is the fallback only if you need its 120 legacy modes; for a Python/JS
strategy editor in 2026, Monaco+Pyright or CM6+LSP are the two serious paths.

## 3. Every feature to ship (checklist)

**Editing core:** syntax highlight (Monarch/Lezer) · bracket auto-close +
pair colourisation · multi-cursor/column select · minimap · line numbers ·
folding · word wrap · find/replace (regex, in-selection) · undo timeline ·
tabs + multi-file explorer · fuzzy file switcher + command palette ·
snippets/templates · vim & emacs keymaps (toggle) · themes + font/zoom
settings persisted · screen-reader mode · large-file virtualisation.

**Accuracy (LSP):** completion with docs · hover types · signature help ·
go-to-definition/implementation · find references · rename symbol ·
diagnostics squiggles + Problems panel · code actions/fixes · format
on save (Ruff/Biome) · semantic tokens · **platform-API stubs** (`.pyi`
for Python / `.d.ts` for JS: every `ta.rsi()`, order and indicator call
completed + type-checked exactly).

**Trading-specific:** strategy templates (MA crossover, RSI, grid…) ·
insert-indicator wizard · parameter panel derived from script
schema/comments · **Run/Backtest button with output-to-chart** · version
history with DiffEditor compare + restore · save-as-course-lesson ·
publish script to community channel · error explanations in plain words.

**Run & debug:** Pyodide instant-run for snippets · server sandbox
(Piston) for full backtests · xterm.js console/output pane · breakpoints/
debug-adapter (Phase 2, DAP) · autosave drafts (local + server) ·
collaborative editing (Yjs/CRDT, Phase 2) · AI panel: explain error,
fix, generate strategy from prompt — diff-accept, bring-your-own-model.

## 4. Recommended Tradoor editor stack

```
Tab "SCRIPT" in Tradoor
 ├─ Monaco (lazy-loaded, desktop) ── Pyright LSP (WebSocket) ── Ruff format/lint
 │                                 └─ platform .pyi stubs (ta.*, orders…)
 ├─ CodeMirror 6 (mobile + inline snippets in courses/chat cards)
 ├─ Run: Pyodide (instant) → Piston sandbox (full backtest) → output in xterm.js
 └─ Later/Pro: code-server per-user IDE, Theia if it becomes a real IDE product
```

Phases: **E1** Monaco+Python basics+Run(Pyodide) · **E2** Pyright+Ruff
accuracy, templates, versions/diff · **E3** backtest sandbox + output
console + publish-to-community · **E4** debug, collab, AI panel ·
**E5 (optional)** full code-server Pro IDE.

## 5. Licence traps

- ✅ MIT/Apache/BSD: Monaco, CodeMirror, Pyright, Ruff, Biome, Piston,
  xterm.js, code-server, OpenVSCode Server, Zed/Lapce cores (check crates).
- ⚠️ VS Code *product* ≠ VS Code *source*: no Microsoft Marketplace, no
  Pylance, no official binary branding/telemetry — use Open VSX + Pyright.
- ⚠️ Theia EPL-2.0 and Fresh/Judge0 GPL-3.0: copyleft — get legal review
  before embedding in a closed commercial app.
- ⚠️ Sandpack/WebContainers-style JS sandboxes: check hosted-service TOS
  before shipping as your runner; Piston/Pyodide avoid the issue.

## 6. Algo-only checklist (the actual build list)

| # | Feature | Why an algo editor needs it |
|---|---|---|
| 1 | Python highlighting + bracket/wrap/find/multi-cursor (Monaco desktop, CodeMirror mobile) | Daily editing comfort |
| 2 | Pyright IntelliSense against **Tradoor stubs**: `ta.ema/rsi/macd/bb…`, `ctx.close/high/low/volume`, `ctx.buy/sell`, order/position objects | Accuracy: wrong arg types caught before backtest |
| 3 | Live diagnostics + Problems panel + plain-English error explanations | Beginners fix mistakes fast |
| 4 | Ruff format-on-save + lint rules (unused imports, undefined names) | Clean, safe code |
| 5 | Strategy templates: MA-cross, RSI mean-reversion, Bollinger breakout, grid/DCA | Start in seconds, learn API by example |
| 6 | Parameter schema in code (e.g. `params = {...}` / typed defaults) → auto-built settings form | Symbol/timeframe/lookbacks/fees without touching code |
| 7 | Backtest settings bar: date range, initial capital, commission %, slippage, walk-forward | Honest results, no lookahead surprises |
| 8 | **Run Backtest** → equity curve, trades table, Net P&L, profit factor, Sharpe/Sortino, max drawdown, win-rate, time-in-market | The core payoff loop |
| 9 | Output/log console (xterm.js pane): data load → signals → orders → errors with line numbers | Debug strategies like a pro |
| 10 | Version history + DiffEditor compare; each version remembers its backtest result | "Which change made it profitable?" answered |
| 11 | Autosave drafts + named strategies library (My Algos) | Never lose a working strategy |
| 12 | Deploy: **Paper first** (toggle), Live locked behind explicit confirm + kill-switch + max-loss guard | Safety: algo money mistakes are real |
| 13 | Live-loop safeguards: schedule/interval, max-position & loss limits, heartbeat/log stream | Bots that run unattended must fail safe |
| 14 | Publish strategy/course lesson from the editor (community/course link) | Ties into Tradoor courses (§TRADOOR_PLAN Phase 3) |
| 15 | Pyodide instant-run for tiny snippets (indicator experiments) | Fast feedback without server queue |

*Out of scope for Algo v1: general JS/TS projects, Git UI, debugger/DAP,
collaborative editing, extension marketplace, code-server/Theia full IDE.*

## 7. Code compiler / runner — what actually runs the algo script

**The editor does not compile or run code.** Monaco/CodeMirror only edit
text, so Tradoor needs this pipeline behind the ▶ Run button:

```
Your Python strategy.py
  → Pyright (type-checks, catches errors BEFORE running) + Ruff (parse/lint/format)
  → CPython compiler (built into Python: source → bytecode) → VM executes it
  → Sandbox runs it safely → Backtest engine returns metrics/equity/trades
```

You do **not** download a separate Python compiler — CPython already is
the compiler + runtime. The real choices are *where* it runs and *how
fast*:

### Verified GitHub snapshot (2026-12-26, GitHub API)

| Project | ★ | Licence | Role for Algo |
|---|---|---|---|
| [python/cpython](https://github.com/python/cpython) | 76,905 | PSF (LICENSE file) | **The compiler+VM itself.** Compiles Python to bytecode, executes it. Default runtime everywhere |
| [pyodide/pyodide](https://github.com/pyodide/pyodide) | 14,996 | MPL-2.0 | **Browser compiler:** CPython compiled to WebAssembly (Emscripten) — runs Python inside the user's browser tab/Worker. Instant snippet/indicator tests, NumPy/pandas built in. Limits: no threads/processes/sockets in browser, only prebuilt/pure-Python packages, few-seconds first load |
| [engineer-man/piston](https://github.com/engineer-man/piston) | 2,852 | MIT | **Server runner (recommended):** self-hosted sandboxed execution engine for untrusted code — Docker + cgroup limits, timeouts, no network. ⚠️ Its *public* API stopped being free for commercial projects (Feb 2026) — self-host your own instance |
| [judge0/judge0](https://github.com/judge0/judge0) | 4,546 | GPL-3.0 | Alternative sandboxed runner — GPL, prefer Piston for a commercial product |
| [numba/numba](https://github.com/numba/numba) | 11,252 | BSD-2-Clause | **Speed compiler (later):** LLVM JIT compiles numeric indicator loops (EMA/RSI/ATR over candles) — huge backtest speed-up, only for NumPy numeric code |
| [cython/cython](https://github.com/cython/cython) | 10,924 | Apache-2.0 | Python→C compiler for hot loops, if profiling ever demands it |
| [pypy/pypy](https://github.com/pypy/pypy) | 1,849 | PSF-style (LICENSE file) | JIT Python — faster pure-Python loops, but C-extension (pandas/NumPy) compatibility issues; not the default |
| [Nuitka/Nuitka](https://github.com/Nuitka/Nuitka) | 15,299 | AGPL-3.0 | Python→executable compiler — AGPL copyleft, avoid here |
| [bytecodealliance/wasmtime](https://github.com/bytecodealliance/wasmtime) | 19,047 | Apache-2.0 | WebAssembly runtime — only if a custom strategy DSL is ever compiled to WASM; overkill for v1 |
| [google/nsjail](https://github.com/google/nsjail) · [firecracker](https://github.com/firecracker-microvm/firecracker) | 4,248 · 38,725 | Apache-2.0 | Hard isolation layers under the runner at scale (namespaces/seccomp, microVMs) |
| [evanw/esbuild](https://github.com/evanw/esbuild) | 40,400 | MIT | JS/TS compiler/bundler — only relevant if scripts were JS; Python algo path does not need it |

### Recommended Algo compiler stack

1. **Check first (accuracy):** Pyright + Ruff — errors caught before any run.
2. **Instant preview in browser:** Pyodide (in a Web Worker) — test an indicator/snippet in seconds, no server cost.
3. **Real backtests on server:** CPython bytecode inside **self-hosted Piston** (Docker sandbox: CPU/memory/time limits, network off, candles passed in as data, metrics come back as JSON). Never run user strategy code directly in the Tradoor app process, and never put broker keys inside the sandbox — a separate trusted service executes validated orders only.
4. **Speed, only when needed:** Numba for indicator kernels inside the backtest; Cython later if profiling demands it.

*Out of scope for Algo v1: general JS/TS projects, Git UI, debugger/DAP,
collaborative editing, extension marketplace, code-server/Theia full IDE.*

## 8. “Close to MetaTrader 5” — MT5-like Tradoor

**Goal (owner):** something close to **MetaTrader 5** — but Algo-only, in
the browser, built from open source. MT5 itself is closed/proprietary
(free via brokers; symbols, history and execution come from the connected
broker), so we copy the *experience*, not the code or brand: **Python
Expert Advisors instead of MQL5**, our own terminal shell, open engines
underneath.

### MT5 → Tradoor mapping

| MetaTrader 5 | Tradoor equivalent | Open-source piece |
|---|---|---|
| Market Watch (Bid/Ask/spread, one-click) | Market Watch panel (in Algo prototype; live ticking) | Own UI + broker/exchange feeds |
| Navigator — Expert Advisors, Indicators, Scripts | Navigator: Expert Advisors list + “start new EA/indicator” templates | Own UI; templates in §6 |
| Charts (21 timeframes, indicators, objects) | Chart panel above the editor; real chart in Trade view | [TradingView Lightweight Charts](https://github.com/tradingview/lightweight-charts) (Apache-2.0, 18,508★) or [KLineChart](https://github.com/klinecharts/KLineChart) (Apache-2.0, 4,455★) |
| MetaEditor (`OnTick()` EAs, MQL5 compiler) | MetaEditor-style Python editor: Monaco + Pyright (§2–§5) | Monaco/Pyright/Ruff; CPython/Pyodide/Piston (§7) |
| Strategy Tester — single test, **visual mode**, optimisation, **forward test**, every-tick/real-tick/OHLC models | Strategy Tester panel: model selector (every bar / every tick simulated / visual), results, equity, trades; optimisation + forward split in Phase 2 | Engine below; visual replay = chart + trade markers |
| Toolbox — Trade, Exposure, History, News, Mailbox, Experts/Journal | Toolbox tabs (Journal/Trade/History in prototype) + status bar (Balance/Equity/Free margin) | Own UI |
| Market (store) / Signals (copy trading) / VPS hosting | Tradoor Courses marketplace now; strategy store + copy-trading + cloud bot hosting later | Tradoor Phase 3/4 (`TRADOOR_PLAN.md`) |

### The engine underneath (verified 2026-12-26, GitHub API)

| Project | ★ | Licence | MT5-Tester fit |
|---|---|---|---|
| [QuantConnect/Lean](https://github.com/QuantConnect/Lean) | 23,173 | **Apache-2.0** | Event-driven backtest + live, Python/C# strategies, fees/slippage/fill models — closest “Strategy Tester brain”. Heavy: C# engine + your own data/ops when self-hosted; QuantConnect Cloud/data are separate paid layers |
| [nautechsystems/nautilus_trader](https://github.com/nautechsystems/nautilus_trader) | 32,850 | LGPL-3.0 | Rust-core event-driven engine, Python strategies, deterministic backtest→live, multi-venue adapters (brokers/exchanges) — best when tick/order-book accuracy matters |
| [freqtrade/freqtrade](https://github.com/freqtrade/freqtrade) | 58,381 | GPL-3.0 | Complete crypto bot: backtest, hyperopt optimisation, dry-run, WebUI — great *reference* for a Tester+Toolbox UI, but crypto-only and GPL |
| [jesse-ai/jesse](https://github.com/jesse-ai/jesse) | 8,947 | MIT (core) | Python research/backtest/optimise framework — friendly EA-like strategy API to learn from; check live-plugin terms separately |
| [polakowo/vectorbt](https://github.com/polakowo/vectorbt) | 10,315 | Commons Clause | Fast vectorised parameter sweeps (optimisation-style) — ⚠️ Commons Clause restricts hosted/commercial use; research only unless licensed |
| [mementum/backtrader](https://github.com/mementum/backtrader) | 23,980 | GPL-3.0 | Classic Python backtester — ⚠️ last push 2024-08, unmaintained; reference only |

### Recommended path (MT5-like, phased)

- **MT1 — Shell (done in prototype):** Market Watch + Navigator + chart +
  MetaEditor-style editor + Strategy Tester panel + Toolbox + status bar.
- **MT2 — Tester brain:** own Python backtester first (fast to wire to the
  existing stack + Numba); evaluate **NautilusTrader** (tick-accurate,
  LGPL) vs **LEAN** (multi-asset, Apache-2.0) when multi-broker live
  trading is needed. Visual mode = replay trades on the chart.
- **MT3 — Optimise:** parameter sweeps + forward-test split (train period
  → unseen forward period, anti-overfitting), like MT5 optimisation.
- **MT4 — Run 24/7:** paper-first cloud deploy of EAs with kill-switch,
  logs and loss limits (MT5-VPS equivalent), then live behind confirm.

*Out of scope for Algo v1: general JS/TS projects, Git UI, debugger/DAP,
collaborative editing, extension marketplace, code-server/Theia full IDE.*

## 9. Decision: the backtesting engine — NautilusTrader

**Pick for Tradoor's MT5-style Strategy Tester: [NautilusTrader](https://github.com/nautechsystems/nautilus_trader)
(32,850★, LGPL-3.0, pushed 2026-12-26).** It is the strongest open-source
*engine* to embed: deterministic event-driven core written in Rust with a
Python strategy API, backtests over quote/trade ticks, bars and order
books at nanosecond resolution with fee, latency and fill models, and
the **same strategy code runs backtest → paper → live** — exactly MT5's
Tester→live promise, without MT5. Our job is only the shell (already
prototyped) + a simple Tradoor `ctx` API translated into a Nautilus
strategy inside the sandbox, so retail users never see its complexity.

### Why it beats the runners-up (verified 2026-12-26)

| Engine | ★ / Licence / Last push | Backtest strengths | Why not the core for Tradoor |
|---|---|---|---|
| **NautilusTrader** ✅ | 32,850 · LGPL-3.0 · 2026-12-26 | Tick/bar/order-book realism, costs+latency+fills modelled, multi-venue/multi-asset (FX, crypto, equities, futures), backtest→live parity, pip/Docker embeddable library | Steep API (hidden behind our `ctx` layer); **no UI/optimiser built in** — we already build the MT5 shell; v1.231 is the production line (pin it; ignore 2.0 RCs for live capital) |
| QuantConnect LEAN | 23,173 · Apache-2.0 · 2026-12-24 | Mature event-driven tester, Python/C# EAs, fees/slippage/fill reality models, many broker integrations | C# engine + Docker/data ops burden; cloud/data/compute are separate paid layers; heavier to embed per-user than a Python library |
| Jesse | 8,947 · MIT core · 2026-12-18 | Best *ready-made* tester UX: built-in editor, interactive charts with trades, Optuna optimisation, Monte Carlo, multi-timeframe no-lookahead, metrics | ⚠️ Crypto-first (traditional markets = backtest-only data imports); **no slippage model**; it's a full app (own project + Postgres/Redis), not an embeddable library; **live trading is a separately-licensed paid plugin** — wrong core for a multi-tenant commercial platform |
| Freqtrade | 58,381 · GPL-3.0 · 2026-12-25 | Complete crypto bot: backtest, Hyperopt, dry-run, WebUI | GPL-3.0 + crypto-only; reference for UI ideas, not our FX/gold/crypto engine |
| bt | 3,067 · MIT · 2026-12-25 | Portfolio/rebalancing backtests with cost models | Allocation-style, not EA order execution; no live path |
| zipline-reloaded | 2,056 · Apache-2.0 · 2026-12-24 | Quantopian-style event-driven research | Data-bundle pipeline/US-equity heritage; no live/UI |
| backtesting.py | 9,497 · **AGPL-3.0** · 2026-08-05 | Simple, pretty plots + optimiser | AGPL network-copyleft — avoid embedding in a closed SaaS |
| VectorBT / PyBroker | 10,315 / 3,753 · **Commons Clause** | Vectorised parameter sweeps | Commons Clause restricts selling/hosting — research only unless licensed |

### How it slots into Tradoor (MT2 implementation sketch)

```
User EA (simple Python ctx API, §6 templates)
  → adapter wraps it as a Nautilus Strategy (on_bar → user main(ctx))
  → runs in Piston sandbox worker (§7): BacktestEngine + SimulatedExchange
    (fees, spread/slippage, latency from broker spec; bars/ticks from catalog)
  → fills/positions/equity → metrics JSON → Strategy Tester UI
    (visual mode = replay fills on chart; optimisation = parallel passes;
     forward test = train period → unseen forward period)
  → later: same strategy → LiveNode via broker adapter (own MT5-broker
    bridge service translates orders; keys never inside the sandbox)
```

Licence note: LGPL-3.0 permits commercial use as a library — keep the
engine unmodified/isolated (our adapter + UI are separate code). This is
engineering guidance, not legal advice; confirm before launch.

*Out of scope for Algo v1: general JS/TS projects, Git UI, debugger/DAP,
collaborative editing, extension marketplace, code-server/Theia full IDE.*

## 10. Hidden gems — good backtesters that are NOT popular (deep dive)

*Method (2026-12-26): broad GitHub searches (backtest engine / event-driven /
walk-forward / tick / order-book…), filtered to <~5k★ and pushed in 2026,
then hand-checked LICENSE **files** (not badges), contributors, tests,
releases and README APIs. Several famous-looking finds were disqualified
on licence or fit — see traps below.*

### Shortlist

| Project | ★ / Licence / Pushed | Why it's good | Verdict for Tradoor |
|---|---|---|---|
| **[alphabench/raptorbt](https://github.com/alphabench/raptorbt)** | 63 · **MIT** · 2026-11-22 | Rust engine + Python `Strategy` class (`on_bar`, registered indicators, `enter()/close_position()`), **same class backtests, papers and trades live**, orders/fills/fees-by-date/margin/sessions/multi-timeframe/risk/journal-resume modelled; TA-Lib parity fixtures + stats module checked against references. `pip install raptorbt` (Linux/macOS) | 🥇 **Best hidden find — pilot it.** Risks: 1 contributor, created 2026-01, young. Mitigation: pin version, run its correctness fixtures + our own checks, fork is allowed (MIT) |
| **[barter-rs/barter-rs](https://github.com/barter-rs/barter-rs)** | 2,409 · MIT · 2026-08-24 | Modular Rust event-driven live+backtest framework (data/execution/simulator crates), 12 contributors since 2022 | Strong Rust **backend-service** candidate later; strategies are Rust, so it can't host retail Python EAs directly |
| **[nkaz001/hftbacktest](https://github.com/nkaz001/hftbacktest)** | 5,276 · MIT · 2025-12-23 | Tick + L2/L3 order-book backtesting with queue position & latency, Rust + Python(Numba) APIs, 22 contributors, Binance/Bybit examples | Specialist for market-making/HFT validation; overkill/complex for retail bar EAs |
| **[tuantqse90/truefill](https://github.com/tuantqse90/truefill)** | 4 · Apache-2.0 · 2026-12-24 | Desktop tester **in the MT5 mould**: Python `on_bar` bots, draggable `Param`s, editor suggestions with line-number errors, keeps last days **unseen as holdout** while tuning, re-checks fills on recorded order book (“true fill”), paper trading | 💎 **Steal the UX/report ideas, don't depend on it** (1 contributor, created 2026-12-12, Mac desktop app) |
| [mhallsmoore/qstrader](https://github.com/mhallsmoore/qstrader) | 3,500 · MIT · 2024-06-30 | QuantStart event-driven engine with tearsheet reports | Stale — design reference only |
| [pmorissette/bt](https://github.com/pmorissette/bt) | 3,067 · MIT · 2026-12-25 | Portfolio allocation backtests, cost models, ffn stats/charts | Allocation-style, not EA order execution |
| [stefan-jansen/zipline-reloaded](https://github.com/stefan-jansen/zipline-reloaded) | 2,056 · Apache-2.0 · 2026-12-24 | Quantopian `initialize/handle_data` event-driven API | Data-bundle pipeline burden; no live/UI |

### Disqualified after deep check (read the LICENSE file, not the badge!)

- **[manifoldbt/manifoldbt](https://github.com/manifoldbt/manifoldbt)** (67★) — ⚠️ **Trap:** Python wrapper is Apache-2.0, but `LICENSE-ENGINE` says the compiled Rust engine is **proprietary, source not published**, and forbids *“providing to third parties, for a fee, a product or service whose value derives entirely or substantially from the Engine”* — i.e. exactly a hosted Tradoor. Strategies are also a vectorised DSL, not imperative EAs. (Its correctness-vs-vectorbt public CI method is worth copying.)
- **[Lumiwealth/lumibot](https://github.com/Lumiwealth/lumibot)** (2,352★, **GPL-3.0**) and **[pst-group/pysystemtrade](https://github.com/pst-group/pysystemtrade)** (3,720★, **GPL-3.0**) — genuinely good (multi-broker / systematic futures), but GPL: references, not embedded core.
- **[cinar/indicator](https://github.com/cinar/indicator)** (1,958★, **AGPL-3.0**, Go) · **[tradingstrategy-ai](https://github.com/tradingstrategy-ai/trading-strategy)** (386★, **AGPL-3.0** LICENSE.txt, DEX-focused) — copyleft/network traps for SaaS.
- **[lo2cin4/lo2cin4bt](https://github.com/lo2cin4/lo2cin4bt)** (302★) — **CC BY-NC 4.0** (non-commercial) desktop app with JSON strategy blocks.
- **[santoshlite/EigenLedger](https://github.com/santoshlite/EigenLedger)** (1,087★, Apache-2.0) — portfolio wrapper around QuantStats/PyPortfolioOpt, pushed 2025-09; not an EA engine. **[xuanronaldo/positionbt](https://github.com/xuanronaldo/positionbt)** (127★, MIT) — single-symbol only, position-series abstraction skips order modelling. **[Chandlercjy/OnePy](https://github.com/Chandlercjy/OnePy)** (301★, MIT) — event-driven but Python-3.6/TA-Lib/pymongo-era deps. **[MegaJoctan/StrategyTester5](https://github.com/MegaJoctan/StrategyTester5)** (44★, MIT) — simulates the MT5 API but needs a running MT5 terminal + broker data; not standalone web.

### Recommendation

No obscure project is a safe sole bet yet. **Pilot RaptorBT** behind the
same sandbox adapter planned in §9 (pin a version, verify fills/metrics
against an independent calculation, keep the MIT fork option), while
**NautilusTrader (§9) remains the safe production engine**. Borrow
Truefill's holdout-report + true-fill UX and ManifoldBT's
correctness-check CI discipline regardless of engine choice.

*Out of scope for Algo v1: general JS/TS projects, Git UI, debugger/DAP,
collaborative editing, extension marketplace, code-server/Theia full IDE.*

## 11. Visual backtest (MT5 visual mode equivalent)

**What it is:** MT5's Strategy Tester *visual mode* replays history
bar-by-bar (or tick-by-tick) on the chart while the EA trades — pause,
speed control, jump-to-date, markers on every entry/exit, live
balance/equity. GitHub searches for a standalone “visual backtester”
found no serious popular project; visual replay is a **feature of the
engines/UIs**, not a separate category:

| Existing visual support | Notes |
|---|---|
| Jesse (MIT core, §9) | Debug mode + interactive charts showing candles, indicators, orders and completed trades across backtest/paper/live — closest ready-made visual tester, but crypto-first, no slippage model, paid live plugin |
| Truefill (§10) | MT5-mould desktop chart: bot trades on candles + recorded order-book “true fill” check + holdout report — UX reference, 1-person/new |
| Freqtrade / backtesting.py | Plotting + WebUI charts (GPL / AGPL — reference only) |
| NautilusTrader / RaptorBT (§9–§10) | Engines record fills; **visual replay UI is ours to build** on the MT5 shell — which is the plan |

### Implemented in the Tradoor prototype (Algo tab → Visual Test)

- ▶ **Play/Pause** bar replay (120 prototype candles) at 0.5×/1×/2×/4×, **Step** one bar, and a **scrub slider** to jump anywhere (MT5 jump-to-date equivalent)
- **BUY/SELL triangle markers** drawn where the loaded template fires: MA-cross (EMA fast/slow from `params`), RSI reversion, or Bollinger breakout — detected from your code, parameters parsed from the script
- **Live P&L + closed-trade count** update as bars reveal; fills at bar close, fees from the params bar
- On completion the **Strategy Tester panel fills with computed results** (net P&L, profit factor, drawdown, trades, win rate, equity curve, last trades) — a real calculation on the prototype candles, clearly labelled as prototype data (Sharpe is per-bar in the prototype)
- Market Watch symbol click reloads the chart/tester for that symbol

*Phase 2 (real engine): replay on real candles/ticks with spreads,
indicator panes, trade-marker click → order details, and speed/jump
controls — same UI, MT2 engine underneath (§9).*

*Out of scope for Algo v1: general JS/TS projects, Git UI, debugger/DAP,
collaborative editing, extension marketplace, code-server/Theia full IDE.*

*Snapshot 2026-12-26 via GitHub API (stars/licence/push dates) + project docs.
Re-verify before committing money — editors move fast.*
