"""Builds data.js for the Backtest Studio prototype.

Every number comes from the real GT engine (PythonEngine) on the real sample
candles shipped in lse_terminal/samples. Run from the repo root:

    python design/prototypes/backtest-studio/build_data.py
"""
import json
import pathlib
import sys

import pandas as pd

ROOT = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))
from lse_terminal.backtest import runner as R  # noqa: E402

BARS = 5000
CAPITAL = 100_000
FEE = {"BTCUSD": 0.0004, "GOLD": 0.0001, "EURUSD": 0.00005}   # per side
FILES = {"BTCUSD": "btcusd_1h", "GOLD": "gold_1h", "EURUSD": "eurusd_1h"}

# One script, three entry rules. Decisions use closed bars and fill at the next
# open. If a bar touches stop and target, the stop is assumed first. A gap
# through a level fills at the open.
SCRIPT = '''
import numpy as np
import pandas as pd
mode = int(params.get("mode", 0)); a = params.get("a"); b = params.get("b")
o, h, l, c = (df[k].to_numpy(float) for k in ("open", "high", "low", "close"))
pc = np.r_[c[0], c[:-1]]
tr = np.maximum(h - l, np.maximum(abs(h - pc), abs(l - pc)))
atr = pd.Series(tr).ewm(alpha=1/14, adjust=False).mean().to_numpy()
s = pd.Series(c); stop_k, tp_k = 2.0, 3.0
if mode == 0:            # EMA cross: a=fast, b=slow
    f = s.ewm(span=a, adjust=False).mean().to_numpy(); g = s.ewm(span=b, adjust=False).mean().to_numpy()
    up = np.r_[False, (f[1:] > g[1:]) & (f[:-1] <= g[:-1])]; dn = np.r_[False, (f[1:] < g[1:]) & (f[:-1] >= g[:-1])]
elif mode == 1:          # RSI reversion: a=length, b=oversold level
    d = s.diff().fillna(0); u = d.clip(lower=0).ewm(alpha=1/a, adjust=False).mean(); w = (-d.clip(upper=0)).ewm(alpha=1/a, adjust=False).mean()
    r = (100 * u / (u + w).replace(0, np.nan)).fillna(50).to_numpy()
    up = np.r_[False, (r[1:] > b) & (r[:-1] <= b)]; dn = np.r_[False, (r[1:] < 100-b) & (r[:-1] >= 100-b)]
else:                    # Channel breakout: a=lookback bars, b=stop in ATR
    hh = pd.Series(h).rolling(int(a)).max().shift(1).to_numpy(); ll = pd.Series(l).rolling(int(a)).min().shift(1).to_numpy()
    up = c > hh; dn = c < ll; stop_k = b; tp_k = 2 * b
trades = []; eq = 100000.0; i = 200; n = len(c)
while i < n - 2:
    if not (up[i] or dn[i]) or not atr[i] > 0:
        i += 1; continue
    q = 1 if up[i] else -1; e = i + 1; p = o[e]
    sl, tp = p - q * stop_k * atr[i], p + q * tp_k * atr[i]
    x = None
    for j in range(e, n):
        if j > e and (o[j] - sl) * q <= 0: x, xp = j, o[j]; break
        if j > e and (o[j] - tp) * q >= 0: x, xp = j, o[j]; break
        if (l[j] if q > 0 else h[j]) * q <= sl * q: x, xp = j, sl; break
        if (h[j] if q > 0 else l[j]) * q >= tp * q: x, xp = j, tp; break
    if x is None: x, xp = n - 1, c[n - 1]
    qty = min(eq * 0.01 / abs(p - sl), eq * 5 / p)
    trades.append(dict(entry_i=e, exit_i=x, dir="long" if q > 0 else "short", entry=p, exit=xp, qty=qty, _sl=sl, _tp=tp))
    eq += (xp - p) * q * qty; i = max(x, e)
'''

STRATS = [
    dict(id=0, name="EMA Cross Trend", a="Fast EMA", b="Slow EMA",
         av=[5, 8, 10, 12, 15, 20, 25, 30], bv=[35, 40, 50, 60, 80, 100, 150, 200], da=3, db=2),
    dict(id=1, name="RSI Reversion", a="RSI length", b="Oversold level",
         av=[5, 7, 9, 11, 14, 18, 21, 28], bv=[15, 20, 25, 28, 30, 33, 36, 40], da=4, db=4),
    dict(id=2, name="Channel Breakout", a="Lookback bars", b="Stop (ATR)",
         av=[10, 15, 20, 30, 40, 55, 80, 120], bv=[1, 1.5, 2, 2.5, 3, 3.5, 4, 5], da=2, db=2),
]


def main():
    engine = next(v for v in vars(R).values() if isinstance(v, type)
                  and issubclass(v, R.BacktestEngine) and v is not R.BacktestEngine)()
    out = {"capital": CAPITAL, "strats": STRATS, "markets": {}}
    for sym, f in FILES.items():
        df = pd.read_parquet(ROOT / "lse_terminal/samples" / f"{f}.parquet").tail(BARS).reset_index(drop=True)
        dp = 5 if sym == "EURUSD" else 2
        m = {"dp": dp, "ts": [int(x) for x in df.ts], "runs": {}, "wf": {}, "fee": FEE[sym]}
        for k in ("open", "high", "low", "close"):
            m[k[0]] = [round(float(x), dp) for x in df[k]]
        for s in STRATS:
            for ia, a in enumerate(s["av"]):
                for ib, b in enumerate(s["bv"]):
                    prm = {"mode": s["id"], "a": a, "b": b}
                    opts = {"capital": CAPITAL, "commission_pct": FEE[sym] * 100, "params": prm}
                    res = engine.run(SCRIPT, df, sym, "1h", options=opts)
                    # Same code again, only to recover the stop/target levels.
                    ns = {"df": df.copy(), "params": prm, "pd": pd}
                    exec(SCRIPT, ns)
                    assert len(ns["trades"]) == len(res.trades)
                    rows = []
                    for raw, t in zip(ns["trades"], res.trades):
                        assert abs(raw["entry"] - t.entry_price) < 1e-6
                        rows.append([raw["entry_i"], raw["exit_i"], 1 if t.direction == "long" else -1,
                                     round(t.entry_price, dp + 4), round(t.exit_price, dp + 4),
                                     round(raw["_sl"], dp), round(raw["_tp"], dp), float(f"{t.qty:.10g}"),
                                     round(t.pnl, 2), round(t.commission, 2)])
                    m["runs"][f"{s['id']}_{ia}_{ib}"] = {
                        "t": rows, "net": round(res.net_profit, 2), "dd": round(res.stats["maxDrawdownPct"], 3),
                        "sh": round(res.stats["sharpeRatio"] or 0, 3)}
            grid = {"a": ",".join(map(str, s["av"][::2])), "b": ",".join(map(str, s["bv"][::2]))}
            wf = engine.walkforward(SCRIPT, df, grid, folds=5, train=0.6, symbol=sym, timeframe="1h",
                                    options={"capital": CAPITAL, "commission_pct": FEE[sym] * 100, "params": {"mode": s["id"]}})
            m["wf"][s["id"]] = wf["folds"]
            print(sym, s["name"], [round(m["runs"][f"{s['id']}_{s['da']}_{s['db']}"][k], 1) for k in ("net", "dd", "sh")],
                  "best", max(v["net"] for k, v in m["runs"].items() if k.startswith(str(s["id"]))), flush=True)
        for w in m["wf"].values():
            for fold in w:
                for k in [k for k in fold if isinstance(fold[k], list)]:
                    fold.pop(k)
        print(w[0])
        out["markets"][sym] = m
    p = pathlib.Path(__file__).with_name("data.js")
    p.write_text("window.DATA=" + json.dumps(out, separators=(",", ":")) + ";\n")
    print(p, p.stat().st_size)


if __name__ == "__main__":
    main()
