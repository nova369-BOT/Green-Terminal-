# Tradoor — Actual Layout Prototype

A real, clickable front-end layout (plain HTML/CSS/JS, no build step).
**Layout only:** no backend, no real payments, no broker — every action
happens in your browser, and the page says so.

## Run it
```bash
cd tradoor-prototype
python3 -m http.server 8088 --bind 0.0.0.0
# open http://localhost:8088
```
(or `npx serve .` — anything static works.)

## What to click
- **Top nav** — Markets/Charts/Backtest/Orders (trading layout: watchlist,
  live-drawing candle chart, order panel), **Community** (default),
  **Courses** (marketplace + my courses).
- **Community** — switch channels (#announcements/#general/#charts-help/
  #course-chat), send a message (appears instantly, browser-only),
  see the **course card** posted in #general, join the voice room
  (timer + count change), live-class panel.
- **Algo (MT5-style shell)** — Market Watch (click a symbol, prices tick),
  Navigator (Expert Advisors + templates), chart panel, MetaEditor-style
  Python editor, Strategy Tester (model selector + simulated results),
  Toolbox tabs (Journal/Trade/History) and an MT5-like status bar.
  **Visual Test**: press ▶ Visual Test under the chart — bars replay one
  by one (0.5×–4× speed, Step, scrub slider), BUY/SELL markers appear where
  your template's signals fire (MA/RSI/Bollinger), live P&L updates, and
  finishing the replay fills the Strategy Tester results with the computed
  metrics. Prototype candles, fills at bar close.
  Python strategy editor **for algo scripts only**: load the
  MA/RSI/Bollinger templates, edit code (line numbers, Tab key works),
  tweak Symbol/Timeframe/Capital/Fee, press **Run Backtest** → simulated
  metrics, equity curve, trades and log output appear. Delete `main()`
  and run again to see the error path. Paper deploy stays locked.
- **Buy course** (in chat or Courses) → simulated checkout modal → Pay →
  course unlocks everywhere: card button becomes "Open course ✓" and it
  appears under **My courses** with progress. This is the Phase-3 flow
  in miniature — real Tradoor verifies via Paystack webhook server-side.

## Files
- `index.html` — page structure (trading / community / courses views, modal)
- `style.css` — Tradoor dark theme (emerald + gold)
- `app.js` — view/channel switching, prototype chart, buy-flow state

This prototype is the visual target for the real build in
[`../docs/TRADOOR_PLAN.md`](../docs/TRADOOR_PLAN.md) — when we build
Phase 1, this layout gets wired to the real Trading Core + Sharkord.
