# Deep GitHub research — trading projects vs Tradoor

**Date:** 2026-12-18 · **Method:** ~30 GitHub search sweeps across every trading
category (terminals, order flow, footprint, heatmap, TPO/volume profile, DOM,
tape, liquidations, Hyperliquid, chart engines, backtesting, Pine engines,
replay, screeners, AI trading) + per-repo license/README/activity checks.

**Our constraints:** Green Terminal is **MIT**. Tradoor is **AGPL-3.0** — its
code can *never* be merged into GT without relicensing the whole product
(including the hosted service). Anything **GPL/AGPL** is likewise off the table.
Only **MIT / Apache-2.0 / BSD** code is mergeable.

---

## Bottom line

| Rank | Project | License | Verdict |
|---|---|---|---|
| **1** | **Karlheinzniebuhr/LiquidityMapperFast** ★189 | **MIT** | **MERGE — the order-flow core we wanted from Tradoor, in a license we can take.** |
| **2** | **Superior-Trade/trading-terminal** ★1112 | **Apache-2.0** | **MERGE the "draw → AI trade plan → validated strategy" loop — does what Tradoor can't: trade Hyperliquid for real.** |
| 3 | Component kit (TradeCanvas ★169, lightweight-charts-drawing ★172, OrderFlowMap ★126, order-flow-screener ★377) | MIT / Apache-2.0 | Merge pieces alongside |
| ✗ | tradoor-terminal/tradoor ★556 | AGPL-3.0 | **Cannot merge** (license) — build the missing features clean-room instead |
| ✗ | 11charts/11charts-app ★994 | Proprietary, closed source | Competitor benchmark only |
| ✗ | NoFxAiOS/nofx ★13.4k, FinceptTerminal ★34.8k, ChloePike/depth, TradeX | AGPL / GPL | Cannot merge |

---

## 1. What Tradoor is (the benchmark)

`tradoor-terminal/tradoor` (★556, 116 forks, very active — commits today).
Browser trading terminal: **footprint charts, TPO market profile, order book
heatmap, DOM, tape, CVD, liquidations, net taker flow**, 26 exchanges,
own indicator language (Frost Script), server-side alerts (Telegram/Discord/
push), in-browser backtests, 62 drawing tools, journal + paper trading,
one Docker image. Stack: TS/SolidJS + **Rust→WASM engine + WebGL2**, PostgreSQL.

**Why we can't merge it:** AGPL-3.0. Merging it would force GT (MIT,
commercial, hosted) to become AGPL — every user over the network could demand
the full source. Also: it has **no live execution** (paper only) and no
strategy IDE — areas where GT is already ahead.

**Tradoor features GT lacks (build clean-room or via MIT projects):**
TPO profiles · multi-exchange book aggregation · tape archive + **tick replay**
· session journal with stats · alert engine with server-side watchers ·
big-trade bubbles · full drawing-tool suite · funding/OI panels.

## 2. Merge #1 — LiquidityMapperFast (MIT) ★189

`Karlheinzniebuhr/LiquidityMapperFast` — created 2026-10-05, commits **today**,
91 forks, releases. A live liquidity **heatmap + order book + order-flow
workbench**: spot + perpetual books aggregated across venues for **147 coins**,
GPU-accelerated, **Hyperliquid liquidation levels**, liquidity tracker,
Pull/Stack cues, venue lines. Zero-config browser app, local-first.

**Why it's the one:** its README states the data engine, **Rust/WASM kernels
(`crates/hlm-kernels`)**, **WebGL2 heatmap renderer** and script VM are kept
"clean and reusable under the MIT licence" behind strict import boundaries
**so other tools can build on top** — it is literally designed to be merged.
It is the closest permissively-licensed equivalent to Tradoor's heatmap/depth
core, and its Hyperliquid liquidation levels plug straight into GT's HL-only
Order Flow (which today has an honest empty liquidation panel because HL
publishes no public liquidation feed).

**Merge shape:** load its WASM kernels as a sidecar beside the EdgeDepth WASM
engine in the Order Flow iframe (both are WASM + WebGL — no clash), starting
with the heatmap renderer + HL liquidation levels; adopt the book-aggregation
grid for a future multi-venue mode.

## 3. Merge #2 — Superior-Trade/trading-terminal (Apache-2.0) ★1112

Self-hosted **AI trading terminal for Hyperliquid** (Next.js/TS). The loop:
you **draw on the chart** → the agent reads your actual chart (drawings,
visible range, indicators, screenshot) → returns ranked setups with entry/
stop/target/R → **writes a Freqtrade strategy**, a validator refuses unsafe
ones → deploy. Ships `SKILL.md` so coding agents (Claude Code, Codex, Cursor)
can trade through it. Bundles Lightweight Charts (Apache) so a fresh clone runs
without TradingView. Apache-2.0 → mergeable into MIT (keep LICENSE/NOTICE).

**Why "better than Tradoor":** Tradoor only *shows* the market; Superior-Trade
*acts* on it. GT already has the two things it needs (AI assistant with engine
access + real execution via Brue Connect); merging its draw→setup→validated-
strategy pipeline would make GT a strict superset of Tradoor.

**Caveat:** last default-branch commit 2026-09-18 (development cooled ~3
months; 26 open issues). Merge its pipeline modules, not its whole app shell.

## 4. Component merges (do alongside)

| Project | ★ | License | What we take |
|---|---|---|---|
| zadescoxp/order-flow-screener | 377 | Apache-2.0 | Spot+perp order-flow screener panel |
| Elenchev/order-book-heatmap | 530 | BSD-2 | Classic heatmap math (2021, dead — reference) |
| deepentropy/lightweight-charts-drawing | 172 | MIT | 86 drawing tools (fib, gann, pitchfork…) |
| bonguynvan/tradecanvas | 169 | MIT | Chart library, 138 indicators, Renko, active today |
| Azhagesan-dev/OrderFlowMap | 126 | MIT | Bookmap-style single-file heatmap (reference) |
| DegenSugarBoo/OpenBook | 223 | MIT | Rust depth-heatmap + tape algorithms (native egui) |
| murtazayusuf/OrderflowChart | 273 | Apache-2.0 | Footprint/POC/VA math in Python |
| ianfigueroa/TapeFlow | 22 | MIT | Tape + footprint + DOM + CVD + liquidations (small) |
| vipineth/hypeterminal | 21 | MIT | Fast Hyperliquid client patterns |
| trading-code/ninjatrader-freeorderflow | 161 | MIT | Footprint imbalance formulas (C# reference) |
| pineforge-4pass/pineforge-engine | 220 | Apache-2.0 | Pine Script backtest engine + C ABI (strategy compat lane) |
| dylanpersonguy/OpenCharts | 517 | MIT | Self-hosted TradingView-alternative charting |
| TradingView/lightweight-charts | 18.4k | Apache-2.0 | The standard chart lib if we ever swap the chart core |

## 5. Checked and rejected (with reasons)

| Project | ★ | License | Why not |
|---|---|---|---|
| tradoor-terminal/tradoor (= rsalianto/tradoor) | 556 | AGPL-3.0 | License infects all of GT incl. hosted service |
| nitesh6c/tradoor (fork) | 0 | AGPL-3.0 | Same |
| 11charts/11charts-app | 994 | Proprietary | **Closed source** — repo only hosts installers |
| NoFxAiOS/nofx | 13.4k | AGPL-3.0 | License |
| Fincept-Corporation/FinceptTerminal | 34.9k | AGPL-3.0 | License |
| ChloePike/depth ("Depth") | 32 | GPL-3.0 | License |
| saifullahshafin/open-source-tradingview (TradeX) | 178 | AGPL-3.0 | License |
| freqtrade / backtrader | 58k / 24k | GPL-3.0 | License (generated *strategies* running separately are fine) |
| nautilus_trader | 32.4k | LGPL-3.0 | Copyleft obligations in a shipped app — evaluate case by case |
| HKUDS/AI-Trader | 23.7k | none | No license = all rights reserved |
| mirkovicdev/HFTENGINE | 369 | custom | License unclear |
| tapedelta/kline-orderbook-chart | 81 | custom | Swift desktop app, unclear license |
| HypeTerminal launcher trio (Fiercevyaice) | 15 | MIT | Just a launcher for Depth/HypeTerminal/Tradoor |

**AI-trading lane (beyond Tradoor's scope, noted for the roadmap):**
TauricResearch/TradingAgents ★126k Apache-2.0 · virattt/ai-hedge-fund ★65k
MIT · HKUDS/Vibe-Trading ★40k MIT · ccxt ★45k MIT (100+ exchange APIs —
obvious data-layer building block). Mergeable licenses, but these are strategy-
agent frameworks, not terminal components.

## 6. Proposed plan (waiting for your go)

1. **Spike:** read LiquidityMapperFast's `docs/architecture.md` + Rust kernels;
   prove its WASM heatmap renderer runs beside EdgeDepth inside the Order Flow
   iframe on live HL data.
2. **Quick win:** wire LiquidityMapperFast's **Hyperliquid liquidation levels**
   into GT's Order Flow (fills the known empty-panel gap).
3. **Assistant upgrade:** port Superior-Trade's draw→setup→validator pipeline
   as assistant tools ("turn my drawing into a trade plan", "write the
   strategy"), feeding GT's existing backtester + Brue Connect execution.
4. **Component pass:** drawing tools (lightweight-charts-drawing / TradeCanvas)
   + order-flow screener panel.
5. Clean-room Tradoor features not covered: TPO profiles, tape archive + tick
   replay, alert engine, journal.

Licensing hygiene: keep each merged project's LICENSE/NOTICE in
`third_party/`; MIT/Apache-2.0/BSD only. No AGPL/GPL code, ever, in this repo.
