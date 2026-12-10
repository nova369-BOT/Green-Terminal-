# Green Terminal — merge blueprint

_Date: 2026-12-02 · Status: plan, nothing built yet · every fact below was checked in the project's own README/code on this date._

## 0. The idea in one paragraph

Green Terminal (GT) = **tradoor** as the base (it already has the heatmap, DOM, footprint, backtester, 16+ exchanges and live order signing) + **World Monitor** running beside it as the world/news/map layer + a new **AI panel** that talks to both + a **tick-replay backtester** (hftbacktest) + a **Tauri desktop shell** so it is one installable app. Almost everything else we looked at is used as *ideas* only — either because it is written in a language GT can't reuse (Go, C#, Python, desktop-only Rust) or because its licence forbids copying.

## 1. The bar, and where GT starts

| Must have | tradoor today | What this blueprint adds |
|---|---|---|
| Bookmap-style heatmap | ✅ order-book heatmap (code: `crates/heatmap-wasm`, server history) | polish; reference OpenBook/ferrochart/flowsurface |
| Buy/sell from the DOM | ✅ paper from DOM/chart; live signing for Hyperliquid, Aster, Lighter | verify live path before real money; draw-to-trade ideas |
| Footprint | ✅ delta / bid-ask / volume / cluster / ladder + TPO profiles | nothing needed |
| Well-built backtester | ✅ bar-based in browser, fees+slippage+funding+liquidation, Monte Carlo, optimizer, walk-forward (held-out + forward) | tick/L2 replay via hftbacktest |
| AI | ❌ none | new AI panel (local-first, MCP tools) |
| Multi-exchange | ✅ 16+ crypto venues, ~18,200 markets | non-crypto later (ideas only) |
| World layer (news, maps, risk) | ❌ only a US economic calendar | World Monitor sidecar + GT World panel + worldview extras |
| One installable app | ❌ browser app + Docker | Tauri 2 shell |

## 2. The base: tradoor (verified 2026-12-02)

`tradoor-terminal/tradoor` · AGPL-3.0 · created 2026-10, pushed 2026-12 · 493 commits · 33 releases · 2 contributors · 90 forks.

**How it is built (this decides what fits):**

- **UI:** TypeScript + SolidJS, and *only one npm dependency* (`solid-js`). Everything else is hand-written. Vite + Deno 2 for the web side.
- **Chart engine:** Rust, compiled to WebAssembly, running in a Web Worker, drawing with WebGL2 on an OffscreenCanvas. The page thread never touches a candle.
- **Server:** Rust (`tradoor-server`, `tradoor-recorder`, `tradoor-backfill`) + PostgreSQL 18 + Docker Compose. The recorder keeps footprint and heatmap history.
- **Crates:** `codec core footprint-wasm frost-script frost-script-wasm heatmap-wasm ingest render store trade trade-wasm venues wasm`.
- **Build needs:** Rust 1.95 (wasm32-unknown-unknown), wasm-bindgen-cli 0.2.128, Deno 2, Docker. **None of these exist in the Arena sandbox** → the first real build must happen in GitHub Actions (Phase 1).

**What is inside (README + code):**

- Up to 20 charts, drag/dock panels, saved layouts, bar replay, drawings shared across timeframes, watchlists, price alerts to Telegram, themes, 13 languages, phone UI with touch.
- **Heatmap** (`crates/heatmap-wasm/src/lib.rs`): the order book as a picture — a column every 3 s, 256 price rows, 3 hours of history, server-kept history, magnifier under the pointer, colour maps.
- **DOM + tape** on every exchange: bids/asks, what traded at each price, volume profile, Pull/Stack; tape highlights big prints.
- **Footprint** as delta, bid/ask, volume, cluster or ladder, with a per-bar table; **TPO** by day/week/month/session with value area, POC, single prints.
- **Live orders:** `crates/trade` signs Hyperliquid/Aster orders (EIP-712, agent wallet that can trade but not withdraw) inside WASM; Lighter via a Go signer (`signers/lighter`). Keys never leave the browser. Paper account: 100,000 USDT on Binance BTC/ETH/SOL perps at live prices.
- **Strategy tester:** rules from lists or a Frost Script strategy; next-open fills with each exchange's fees, slippage, funding, liquidation; stop/target ties settled on 1 m bars; up to 100,000 bars; report vs buy-and-hold, equity, drawdown, monthly table, Monte Carlo; optimizer with held-out data, forward testing, shareable links.
- **Indicators:** built-ins + Community + Frost Script (tradoor's own sandboxed language; a Pine v6 script is converted to Frost by an AI chat prompt, not run directly).
- Liquidations from 11 exchanges, net taker flow, a screener over 200 coins, trading journal with dashboard, **US economic calendar**.

**What it lacks:** AI, world/news/maps, tick/L2 replay backtests, desktop install, non-crypto exchanges.

**Risk:** only 2 contributors and 2 months old — move fast, so GT must **pin a snapshot** (commit hash) and merge upstream deliberately.

## 3. World layer — World Monitor + worldview's extras

**World Monitor** (`koala73/worldmonitor`) · AGPL-3.0 (same as GT ✅) · TypeScript + Tauri 2 · 11,206 commits, 100+ contributors, 52 releases, 407 MB.

- 974 news/OSINT feeds from 1,364 **named** providers; 60 map-layer types; 3D globe (globe.gl/Three.js) **and** flat WebGL map (deck.gl/MapLibre); country instability index; 13 maritime chokepoints; sanctions; military flights; ships; airspace closures; markets (S&P, VIX, BTC, oil, gold, FX); satellites layers; local AI via Ollama.
- **How it keeps news correct:** every item names its provider and time; a public `/sources` catalog (provider, feed tier, licence posture, collection method); corroboration counts on alerts; a public `/trust` page; an "as-of" convention; a documented News Grounding Pipeline.
- **Ways in:** REST API (OpenAPI spec), **MCP server with 108 tools**, SDKs (Python, Go, Ruby, Rust), one-line Docker self-host (dashboard + Redis + AIS relay + seeded data), desktop binaries. Hosted API needs a Pro key; **self-hosting is GT's path** (verify the self-host config serves REST/MCP without a key).
- **Licence note:** wordmark clause — never present GT as the official World Monitor.

**How GT uses it (two steps):**

1. **World tab v1 (days):** docker-compose adds World Monitor next to tradoor-server; GT gets a "World" panel that shows the self-hosted dashboard, plus a small proxy in tradoor-server so GT's own UI can call the REST API (avoids CORS). World alerts (chokepoint disrupted, country-risk spike, airspace closure) flow into GT's existing Telegram alert system.
2. **World panel v2 (weeks):** a native GT panel with the same map libraries World Monitor uses (Three.js/globe.gl — MIT; deck.gl — Apache-2.0; MapLibre GL JS — BSD-3, GitHub API shows NOASSERTION, check its LICENSE before bundling), pulling news, instability, chokepoints, markets, flights and ships from the REST API. World Monitor's layer code may be copied (AGPL → AGPL) with notices kept.

**worldview extras** (`kevtoe/worldview`, MIT, TypeScript, 23 commits, 1 person, last touched 2026-08 — ideas and small code only):

- **Satellites** — orbit paths and ISS highlight via satellite.js (MIT) + Celestrak TLE data.
- **Earthquakes** — USGS GeoJSON feed.
- **Lock-on tracking** — click a plane/ship and the camera follows it; coordinates in DMS.
- Skip its CCTV layer (random public cameras, mostly dead, not trading-relevant).

**Other world pieces:** OpenSanctions (MIT, Python) later, for screening wallet addresses/counterparties. Economic calendar: tradoor already has a US one — nothing to add at first.

**Rules for showing news in GT:** provider name + timestamp + "confirmed by N sources" on every item; link to the original; AI-written briefs labelled as AI; nothing shown without an as-of time.

## 4. AI layer (new — tradoor has none)

- **"Ask GT" panel** with a local-first model (Ollama, no keys, nothing leaves the machine) or any OpenAI-compatible endpoint the user chooses.
- **MCP client** so the assistant can call tools:
  - GT tools (new): journal statistics, screener results, order-flow summary of the visible chart, Frost Script help and generation, Pine → Frost conversion.
  - **World Monitor MCP (108 tools):** "what is the risk in Hormuz right now?" answered with sourced, dated items.
  - Later: **trade guard** — before an order goes out, check open world alerts and warn.
- **Donors:** World Monitor's local-AI pipeline (AGPL TS — code may be copied); FinnewsHunter (Apache-2.0, Python) for the idea of news → sentiment agents; go-stock (GPL-3.0, Go — its 150+ AI tools are a checklist, no code); DegenView's MCP (GPL-3.0, Rust — ideas).
- **Hard rule:** the AI never places orders. It explains, summarises, drafts and warns.

## 5. Backtester upgrade

- Keep tradoor's bar-based tester for rule strategies.
- Add **tick/L2 replay** with hftbacktest (MIT, Rust; ★5,178; last push 2025-12 — stable but quiet), compiled to WASM and run in the same Web-Worker pattern as tradoor's chart engine, fed by what `tradoor-recorder` already stores (the same data behind the footprint and heatmap history). Effort: weeks to months. A Python hftbacktest sidecar is the quicker first version if Python is acceptable.
- Trading Hub's walk-forward design is ideas only (C#, Commons Clause). tradoor already has held-out + forward testing.

## 6. Multi-exchange

- Crypto: tradoor's 16+ venues cover the spec (Binance, Bybit, OKX, Bitget, Kraken, Hyperliquid, Lighter, Gate, Aster, HTX, Bitfinex, Deribit, Coinbase, Bitstamp, BingX, BloFin …).
- Non-crypto later: design notes from Trading Hub (CME via Rithmic/Tradovate/Databento) — ideas only; OpenAlgo (AGPL-3.0, Python, Indian brokers) as a sidecar if India matters. Historical tick data: Tardis/Databento (paid) when needed.

## 7. One installable app

Tauri 2 shell (the exact pattern World Monitor ships: Tauri + sidecars) wrapping tradoor's web UI. Sidecars started by the shell: `tradoor-server` (+ recorder), World Monitor (Docker service or its own desktop binary), optional Ollama. tradoor needs PostgreSQL 18 — **found:** `theseus-rs/postgresql-embedded` (Apache-2.0, Rust) can download PostgreSQL at compile time and bundle it inside a Rust binary, so the cheap path is a small sidecar binary that starts a bundled database for `tradoor-server`. Porting the `store` crate to SQLite stays the cleaner-but-bigger option.

## 8. Everything we have seen — take, ideas, or skip

| Project | Licence | Language | Role in GT | What GT takes |
|---|---|---|---|---|
| **tradoor** | AGPL-3.0 | Rust + TS | **Base** | everything |
| **World Monitor** | AGPL-3.0 | TS + Tauri | **World layer** | REST/MCP as sidecar; map-layer and local-AI code may be copied |
| **worldview** | MIT | TS | world extras | satellites, quakes, lock-on (code or ideas) |
| hftbacktest | MIT | Rust | backtest upgrade | code → WASM |
| PineTS (LuxAlgo) | AGPL-3.0 | TS | optional | run Pine scripts natively (today tradoor converts Pine → Frost via AI) |
| OpenSanctions | MIT | Python | later | sanctions/wallet screening (sidecar) |
| TradeCanvas | MIT | TS | reference | chart types, tools, replay UX |
| ferrochart | Apache-2.0 | Rust/WASM | reference | GPU heatmap + footprint rendering |
| OpenBook | MIT | Rust (egui) | reference | Bookmap-style heatmap UX, ladder |
| aeris-charts | AGPL-3.0 | Rust/WASM | reference | small (★6), WebAssembly chart engine |
| egui-charts | Apache-2.0 | Rust (egui) | reference | footprint/DOM/replay/docking ideas |
| DegenView (your pick) | GPL-3.0 | Rust (egui) | reference | visual/feature bar: 18 chart types, 80+ tools, bar replay, MCP |
| flowsurface | GPL-3.0 | Rust desktop | reference | footprint and historical-DOM heatmap UX |
| Superior-Trade | Apache-2.0 | TS | reference | draw-to-trade on Hyperliquid |
| KLineChartQuant | Apache-2.0 | TS | reference | WebGPU path, QuickJS indicators |
| HQChart | Apache-2.0 | JS | reference | 80+ indicator formulas |
| Pairlens | FSL-1.1 | TS | **ideas only** | 16 chart types / 90 indicators / 42 tools / plugin SDK as a checklist — no code |
| go-stock | GPL-3.0 | Go | **ideas only** | 150+ AI tools as a checklist |
| Trading Hub | MIT + Commons Clause | C# | **ideas only** | footprint + walk-forward backtest design — no code |
| nofx, Desic, Talyx, OpenAlgo | AGPL / MIT / Apache / AGPL | Go, TS, Python, Python | ideas | packaging, OKX, Python sidecars, Indian brokers |
| Vela | Apache-2.0 | TS | skip | watermark clause; GT has its own engine |
| ChartGPU, lightweight-charts, KLineChart | MIT / Apache | TS | skip | no order flow; GT has its own engine |
| FinceptTerminal | AGPL-3.0 | TS | visual reference only | screenshots for look-and-feel |
| FinnewsHunter | Apache-2.0 | Python | ideas | news → sentiment agents |
| nautilus_trader | LGPL-3.0 | Rust/Python | optional sidecar | never linked into GT |
| situation-monitor, globalthreatmap, phantomtide | none | TS | skip | no licence |
| GeoSentinel, HFTENGINE, chan-structure-workstation, YMOS, berthacharts, aeris-terminal, quant-desktop | NOASSERTION | — | skip | licence unclear |
| Vibe-Trading, QuantDinger, vnpy, TradingAgents, OpenBB, OpenAlice, StockSharp | various | — | skip | rejected tier |

## 9. Licence rules for GT (AGPL-3.0)

- ✅ Code may be copied in: AGPL-3.0, GPL-3.0, MIT, Apache-2.0, BSD (keep notices in `THIRD-PARTY-NOTICES.md`).
- ⚠ Separate process only: LGPL-3.0 (nautilus_trader).
- ❌ No code: FSL-1.1 (Pairlens), Commons Clause (Trading Hub), NOASSERTION or no licence.
- Keep the name "Green Terminal"; never present GT as official World Monitor or tradoor.

## 10. Phased plan (honest effort, each phase ends with something that runs)

| Phase | What | Effort |
|---|---|---|
| 0 | Replace repo with a pinned tradoor snapshot (commit hash), keep AGPL + notices, rewrite README/AGENTS.md, archive the old LSE docs | days |
| 1 | GitHub Actions that builds WASM + server + web; first running heatmap | days–weeks |
| 2 | World tab v1: World Monitor in docker-compose, World panel, REST proxy, world alerts → Telegram | weeks |
| 3 | AI panel: Ollama + MCP client, GT tools, World Monitor tools, "explain this move" with sources | weeks |
| 4 | World panel v2: native map (globe + flat), satellites, quakes, lock-on | weeks |
| 5 | Tick/L2 replay backtester (hftbacktest → WASM) | months |
| 6 | Tauri desktop shell + DB decision | weeks |
| 7+ | Port old GT (LSE) features one at a time; non-crypto adapters if wanted | ongoing |

## 11. Decisions needed from you

1. Go ahead with Phase 0 (swap the repo to the tradoor snapshot)?
2. AI: local-only (Ollama) or also allow cloud keys?
3. Desktop database: bundle PostgreSQL via `postgresql-embedded` (cheap) or port to SQLite (bigger)?
4. World Monitor: Docker sidecar, or its desktop app separately?

## 12. Extra building blocks (found and verified 2026-12-02)

Each fills a specific gap above. Licence and README checked; none is a trading terminal.

| Piece | Licence | Language | Gap it fills | Phase |
|---|---|---|---|---|
| **theseus-rs/postgresql-embedded** | Apache-2.0 | Rust | Bundles PostgreSQL inside a binary ("bundled" feature downloads it at compile time) → GT desktop needs no separate database install | 6 |
| **modelcontextprotocol/typescript-sdk** | MIT → Apache-2.0 (licence file in transition; both permissive, GitHub shows NOASSERTION) | TS | The official MCP client — how the AI panel talks to World Monitor's 108 tools and to GT's own tools | 3 |
| **ollama/ollama-js** | MIT | TS | Local-model client (chat, streaming, tool calls) — AI panel with no cloud key | 3 |
| **alex9smith/gdelt-doc-api** (+ GDELT 2.0 Doc API, free) | MIT | Python | Independent news check: coverage volume, tone, and breakdown by source country/language over time — a second opinion beside World Monitor's corroboration count | 2–4 |
| **DIYgod/RSSHub** | AGPL-3.0 | TS | Turns thousands of sites (finance news included) into RSS feeds — GT's own news fallback when World Monitor is down; run as a sidecar | 4 |
| **Binance Public Data** (data.binance.vision) | data free to download; the helper repo has no licence → GT writes its own downloader | — | Daily zips of trades, aggTrades, bookTicker and klines for every Binance market — free tick data to feed the replay backtester | 5 |
| **nktkas/hyperliquid** | MIT | TS | Typed, tested Hyperliquid SDK (info API, WebSocket, signing with viem) — reference and fallback for GT's Hyperliquid features | optional |
| **opensanctions/yente** | MIT | Python | HTTP API that matches names and addresses against OpenSanctions lists | 7+ |
| **okx/agent-trade-kit** | MIT | TS | OKX's own MCP server for AI agents — a sign exchanges are exposing MCP; GT could use its read-only tools | optional |
| **joaquinbejar/OrderBook-rs** | MIT | Rust | Thread-safe matching-engine order book — reference for realistic fills (hftbacktest already ships its own book/fill model, so not needed first) | optional |

Also seen, not needed: `electric-sql/pglite` (Postgres in WASM, single connection, JS-only), `barter-rs` (MIT Rust engine framework — reference only), `altangent/ccxws` (MIT, 38-exchange WebSocket client, quiet since 2024), `ccxt` (MIT, 100+ exchanges — handy for quick venue additions, but tradoor's `venues` crate already covers 16).

## 13. "More like tradoor" — checked 2026-12-02

Searched by tradoor's features and topics (order flow, footprint, market profile, bookmap, webgl2, hyperliquid, paper trading, trading terminal) across TypeScript, Rust, Go, Python, C++, Chinese, plus recency sweeps and new categories (prediction markets, perp-DEX interfaces). Everything already shown in earlier rounds was skipped. **One genuine find: Order Flow Tracker** — tradoor's equal on order-flow analytics and stronger in places, but with no trading and no backtester. Closest finds:

| Project | Licence | Language | What it is | Verdict for GT |
|---|---|---|---|---|
| **zadescoxp/order-flow-screener** ("Order Flow Tracker") | Apache-2.0 | TypeScript (Next.js) | Real-time order-flow terminal: resting-liquidity (order-book depth, sampled 1×/s, 2 h kept) heatmap + traded-volume heatmap; footprint with bid×ask / delta / volume cells, imbalance and stacked-imbalance bars; absorption and iceberg markers; order book; time & sales; CVD; volume z-score; liquidation heatmap; open interest / funding / basis; 3D surfaces; alerts; **tick-level recording and replay** (trades, liquidations, top-25 book snapshots 2×/s, 2 h, IndexedDB); export. 10 crypto venues (Binance, Bybit, OKX, Coinbase, Kraken, HTX, Gate, KuCoin …), crypto perps and spot, FX, **US-stock perpetuals**. Glass themes. Hosted free at order-flow.zadescoxp.com; Docker self-host. 517 commits, 13 releases, 2 people. **No order placement, no backtester — by design.** | **Best new find.** Apache-2.0, so GT may merge its code: absorption/iceberg detection, 3D surfaces, tick-level record/replay design, extra venues. Complements tradoor (tradoor = trading + backtests + journal; this = deeper analytics) |
| **longsurf-ai/openchart** | MIT | TypeScript desktop | AI-agent charting workspace (chart.chat): 16-chart grid, indicators + volume profile, alerts, bring your own Claude/Codex/Gemini to research markets and build indicators. 70 commits, 13 releases. No order flow, backtest or trading. | New category (agentic charting); reference for GT's AI panel |
| **alsk1992/CloddsBot** | MIT | TypeScript | AI trading agent for prediction markets (Polymarket, Kalshi), crypto spot/perps and token launches: 118+ strategies, whale tracking, copy trading, DCA; WebChat UI plus 21 messaging platforms. 463 commits. Not a charting terminal. | New category (prediction markets + agents); ideas only |

| Project | Licence | Language | What it is | Verdict for GT |
|---|---|---|---|---|
| **ahaan-shah/opentern** | MIT | Rust desktop (Win/mac/Linux) | TradingView-faithful *analysis* terminal: 102 built-in indicators, **Pine Script-compatible engine** (`crates/pine`), bar replay, 27 drawing tools, broker emulator with TradingView fill rules, Strategy Lab optimizer (grid/random/Bayesian), paper trading; crypto live + stocks/forex via Yahoo. 463 commits, 8 people, 42 releases in 2 months. No DOM/footprint/heatmap, no live orders. | **Best donor found:** its `pine` crate (MIT, Rust) could compile to WASM so GT runs Pine scripts natively instead of converting them to Frost by AI; optimizer ideas too |
| **ianfigueroa/TapeFlow** | MIT | TypeScript + C++ engine | Same feature shape as tradoor — tape, footprint + volume heatmap, DOM ladder, CVD, volume profile, open interest, liquidations, whale/spoof signals, paper trading with limits, dockable layout. Binance only, no backtester. 1 person, 115 commits, no releases. | Closest in shape, below the size bar; reference for signal detection (walls, spoofing, velocity) |
| **ErTasselli/OpenTerminal** | MIT | TypeScript | Bloomberg-style *stocks* dashboard: lightweight-charts, options chain, screener, sector treemap, macro dashboard, news, economic calendar with actuals, portfolio tracker. No order flow. | Ideas only: options chain, macro dashboard, calendar with actuals |
| **Co-Messi/HyperData-Terminal** | Apache-2.0 | Python (terminal UI) | Hyperliquid whales, liquidation heatmap from wallet positions, order flow from 5 exchanges; every feed labelled LIVE/PARTIAL/STALE/DRIFT; 10 read-only MCP tools; paper engine | Ideas: feed-quality labels (fits GT's "correct data" rule), wallet-based liquidation map |
| **Pairlens/fast-financial-charts** | MIT | TypeScript/WebGL2 | Pairlens' chart engine released separately under MIT: 16 chart types, 90 indicators, 42 drawing tools, multi-pane, live-tick hot path, 52 MCP tools for AI control. No footprint/heatmap/DOM | Optional TS-side chart engine (world panel, or fallback where the Rust engine cannot run) |
| **marketcalls/openalgo-charts** | Apache-2.0 | TypeScript/Canvas | Zero-dependency chart library with footprint + volume/market profile (footprint live-session only), replay, 35 drawing-tool mentions, registry-based plugin design | Reference for GT's plugin/registry design |
| **tesserachart/tessera** | Apache-2.0 | TypeScript + Rust, Tauri 2 | Agent-first futures desk (footprint, order flow, DOM, chart trading on Rithmic) — 22 commits, 0 releases | Too new; architecture reference only (Tauri + local Rust runtime + agent permissions) |

Excluded on licence: `michaelshimeles/terminal` (Bloomberg-style Rust terminal, no licence), `Tyumex/tyumex-trading-terminal` (NOASSERTION), `martex-dev/veltrix` (none). Previously rejected and still small: `ChloePike/depth`, `FlowMap-Trade-Terminal`, `Niketion/flowdepth`, `rdemb/HyperQuant`, `nilesjarvis/kerosene`. tradoor's own forks: all empty (≤1★).
