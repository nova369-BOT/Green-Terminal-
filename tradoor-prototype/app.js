// Tradoor layout prototype — client-side only. No backend, no real payments,
// no real broker. Buttons demonstrate layout + flow; state lives in the page.
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

let toastTimer = null;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add("hidden"), 3200);
}

/* ---------- view switching ---------- */
function showView(name) {
  for (const v of ["trade", "algo", "community", "courses"]) {
    $("#view-" + v).classList.toggle("hidden", v !== name);
  }
  $$(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === name));
}
$$(".nav-btn").forEach((b) => b.addEventListener("click", () => showView(b.dataset.view)));
$$("[data-goto]").forEach((b) => b.addEventListener("click", () => showView(b.dataset.goto)));

/* ---------- data: channels + courses (prototype content) ---------- */
const COURSES = [
  { id: "funded", title: "From Zero to Funded", sub: "Trading Psychology + Risk Management", teacher: "Adaeze O.", rating: "4.9", reviews: 312, lessons: 24, hours: "6.5h", price: 15000 },
  { id: "gold", title: "Gold XAUUSD Mastery", sub: "Liquidity, entries and exits", teacher: "Bola T.", rating: "4.8", reviews: 540, lessons: 31, hours: "9h", price: 25000 },
  { id: "forex", title: "Forex Foundations", sub: "Pairs, lots and live sessions", teacher: "Chidi M.", rating: "4.7", reviews: 189, lessons: 18, hours: "4h", price: 8000 },
];
const owned = new Set(["forex"]); // pre-owned example for "My courses"
const fmt = (n) => "₦" + n.toLocaleString("en-NG");

function courseCardHTML(c) {
  const has = owned.has(c.id);
  return `<div class="course-card" data-course="${c.id}">
    <div class="thumb">▶<small>FREE PREVIEW</small></div>
    <div>
      <h3>${c.title}</h3>
      <div>${c.sub}</div>
      <div class="meta">by ${c.teacher} · ★ ${c.rating} (${c.reviews}) · ${c.lessons} lessons · ${c.hours} · Certificate</div>
      <div class="price">${fmt(c.price)}</div>
      <div class="course-actions">
        ${has
          ? `<button class="btn-open" data-open="${c.id}">Open course ✓</button>`
          : `<button class="btn-gold" data-buy="${c.id}">Buy course</button>`}
        <button class="btn-preview" data-preview="${c.id}">Free preview</button>
      </div>
    </div>
  </div>`;
}

const CHANNELS = {
  announcements: [
    { who: "Tradoor Team", color: "gold", when: "09:00", text: "Welcome to Tradoor Community! Introduce yourself in #general. Course cards can be shared in any chat — try the one below." },
  ],
  general: [
    { who: "Bola", color: "", when: "09:41", text: "Gold swept liquidity again this morning — watch the 15m close." },
    { who: "Adaeze", color: "gold", when: "09:42", text: "New course is live 👇 full risk system + live trading plan. First lesson is free.", card: "funded" },
    { who: "Chidi", color: "green", when: "09:44", text: "Just bought! See you in the live class at 7pm" },
  ],
  charts: [
    { who: "Bola", color: "", when: "09:15", text: "BTC holding above the 4H demand zone. Post your marked charts here." },
    { who: "SecretTrader", color: "green", when: "09:20", text: "Caught that move. Journal > feelings." },
  ],
  coursechat: [
    { who: "Adaeze", color: "gold", when: "08:30", text: "Course students: bring your journals to tonight's live class. Lesson 3 (position sizing) is now open." },
  ],
};
let currentChan = "general";
const chanExtra = { announcements: [], general: [], charts: [], coursechat: [] };

function renderChannel() {
  $("#chan-title").textContent = "# " + currentChan.replace("coursechat", "course-chat");
  const msgs = [...CHANNELS[currentChan], ...chanExtra[currentChan]];
  $("#messages").innerHTML = msgs.map((m) => `
    <div class="msg">
      <div class="avatar ${m.color || ""}">${(m.who[0] || "?").toUpperCase()}</div>
      <div class="body">
        <span class="who">${m.who}</span><span class="when">${m.when}</span>
        <p>${m.text}</p>
        ${m.card ? courseCardHTML(COURSES.find((c) => c.id === m.card)) : ""}
      </div>
    </div>`).join("");
  const box = $("#messages");
  box.scrollTop = box.scrollHeight;
  bindCourseButtons();
}
$$(".chan[data-chan]").forEach((b) => b.addEventListener("click", () => {
  $$(".chan").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  currentChan = b.dataset.chan;
  renderChannel();
}));

$("#composer").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("#composer-input");
  const text = input.value.trim();
  if (!text) return;
  chanExtra[currentChan].push({ who: "Adaeze (you)", color: "gold", when: "now", text: text.replace(/</g, "&lt;") });
  input.value = "";
  renderChannel();
});

/* ---------- courses view ---------- */
function renderCourses() {
  $("#course-grid").innerHTML = COURSES.map((c) => `
    <div class="grid-card">
      <div class="thumb">▶</div>
      <div class="cbody">
        <h3>${c.title}</h3>
        <div class="muted">${c.sub} · ${c.lessons} lessons · ${c.hours}</div>
        <div class="price" style="color:var(--gold);font-weight:700;font-size:19px;margin:8px 0">${fmt(c.price)}</div>
        ${owned.has(c.id)
          ? `<button class="btn-open" data-open="${c.id}">Open course ✓</button>`
          : `<button class="btn-gold" data-buy="${c.id}">Buy course</button>`}
        <button class="btn-preview" data-preview="${c.id}">Preview</button>
      </div>
    </div>`).join("");
  const mine = COURSES.filter((c) => owned.has(c.id));
  $("#my-courses").innerHTML = mine.length ? mine.map((c) => `
    <div class="my-card">
      <b>${c.title}</b>
      <div class="progress"><div style="width:${c.id === "forex" ? 33 : 100}%"></div></div>
      <span class="muted">${c.id === "forex" ? "33% complete — Lesson 3 of 18" : "Completed ✓ Certificate ready"}</span>
      <div style="margin-top:10px"><button class="btn-open" data-open="${c.id}">Continue →</button></div>
    </div>`).join("") : `<p class="muted">No courses yet — buy one from the marketplace or a chat card.</p>`;
  $("#mycourse-count").textContent = mine.length;
  bindCourseButtons();
}

let pendingCourse = null;
function bindCourseButtons() {
  $$("[data-buy]").forEach((b) => b.onclick = () => {
    pendingCourse = COURSES.find((c) => c.id === b.dataset.buy);
    $("#ck-title").textContent = pendingCourse.title;
    $("#ck-price").textContent = fmt(pendingCourse.price);
    $("#ck-total").textContent = fmt(pendingCourse.price);
    $("#checkout").classList.remove("hidden");
  });
  $$("[data-preview]").forEach((b) => b.onclick = () => toast("Prototype: preview lesson would play here (free first lesson)."));
  $$("[data-open]").forEach((b) => b.onclick = () => {
    showView("courses");
    toast("Prototype: course player would open here — lessons in order, progress tracked.");
  });
}
$("#checkout-close").addEventListener("click", () => $("#checkout").classList.add("hidden"));
$("#checkout").addEventListener("click", (e) => { if (e.target.id === "checkout") e.target.classList.add("hidden"); });
$("#ck-pay").addEventListener("click", () => {
  if (!pendingCourse) return;
  owned.add(pendingCourse.id);
  $("#checkout").classList.add("hidden");
  renderCourses();
  renderChannel();
  toast("✓ Simulated payment confirmed — " + pendingCourse.title + " unlocked (in the real app: role + private channel granted by webhook).");
  pendingCourse = null;
});

/* ---------- voice room (simulated join) ---------- */
let inVoice = false, voiceTimer = null, voiceSecs = 0;
function toggleVoice() {
  inVoice = !inVoice;
  const btn = $("#join-class"), room = $("#voice-room"), status = $("#voice-status"), meta = $("#live-meta");
  if (inVoice) {
    btn.textContent = "Leave voice room";
    btn.classList.remove("btn-buy"); btn.classList.add("btn-sell");
    room.classList.add("active");
    voiceSecs = 0;
    voiceTimer = setInterval(() => {
      voiceSecs++;
      const mm = String(Math.floor(voiceSecs / 60)).padStart(2, "0");
      const ss = String(voiceSecs % 60).padStart(2, "0");
      status.textContent = "● in Trading Floor voice · " + mm + ":" + ss;
      meta.textContent = "Screen share · 49 watching · you are in";
      $("#voice-count").textContent = "4";
    }, 1000);
    toast("Prototype: joined the voice room (real app: Sharkord mediasoup audio).");
  } else {
    btn.textContent = "Join voice room";
    btn.classList.add("btn-buy"); btn.classList.remove("btn-sell");
    room.classList.remove("active");
    clearInterval(voiceTimer);
    status.textContent = "♪ voice room open";
    meta.textContent = "Screen share · 48 watching";
    $("#voice-count").textContent = "3";
  }
}
$("#join-class").addEventListener("click", toggleVoice);
$("#voice-room").addEventListener("click", () => { if (!inVoice) toggleVoice(); });
$("#class-room").addEventListener("click", () => { if (!inVoice) toggleVoice(); });

/* ---------- trading chart (drawn candles, prototype ticks) ---------- */
const candles = [];
(function seedCandles() {
  let p = 66000;
  for (let i = 0; i < 64; i++) {
    const o = p, drift = (Math.random() - 0.46) * 420;
    const c = o + drift;
    candles.push({ o, c, h: Math.max(o, c) + Math.random() * 160, l: Math.min(o, c) - Math.random() * 160 });
    p = c;
  }
})();
function drawChart() {
  const cv = $("#chart"); if (!cv) return;
  const dpr = window.devicePixelRatio || 1;
  const W = cv.clientWidth || 1100, H = cv.clientHeight || 430;
  if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
  const g = cv.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = "#0a0f0c"; g.fillRect(0, 0, W, H);
  const all = candles.flatMap((k) => [k.h, k.l]);
  const min = Math.min(...all), max = Math.max(...all), pad = (max - min) * 0.08;
  const y = (v) => H - ((v - (min - pad)) / ((max + pad) - (min - pad))) * H;
  g.strokeStyle = "#1f2937"; g.lineWidth = 1;
  for (let i = 1; i <= 4; i++) { g.beginPath(); g.moveTo(44, (H / 5) * i); g.lineTo(W, (H / 5) * i); g.stroke(); }
  const step = (W - 60) / candles.length;
  candles.forEach((k, i) => {
    const x = 50 + i * step + step / 2;
    const up = k.c >= k.o;
    g.strokeStyle = g.fillStyle = up ? "#34d399" : "#f87171";
    g.beginPath(); g.moveTo(x, y(k.h)); g.lineTo(x, y(k.l)); g.stroke();
    const t = y(Math.max(k.o, k.c)), b = y(Math.min(k.o, k.c));
    g.fillRect(x - step * 0.3, t, step * 0.6, Math.max(2, b - t));
  });
  g.fillStyle = "#8ea398"; g.font = "11px monospace";
  g.fillText(max.toFixed(0), 4, y(max) + 4);
  g.fillText(min.toFixed(0), 4, y(min) + 4);
  const last = candles[candles.length - 1];
  $("#last-price").textContent = Math.round(last.c).toLocaleString("en-US");
}
setInterval(() => {
  const last = candles[candles.length - 1];
  last.c += (Math.random() - 0.5) * 120;
  last.h = Math.max(last.h, last.c); last.l = Math.min(last.l, last.c);
  if (Math.random() < 0.08) { candles.push({ o: last.c, c: last.c, h: last.c, l: last.c }); candles.shift(); }
  drawChart();
}, 900);
window.addEventListener("resize", drawChart);

/* live-class sparkline */
(function drawLive() {
  const cv = $("#live-chart"); if (!cv) return;
  const g = cv.getContext("2d");
  const W = cv.width, H = cv.height;
  g.fillStyle = "#0a0f0c"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#34d399"; g.lineWidth = 4; g.beginPath();
  let y = H * 0.62;
  for (let x = 0; x <= W; x += 44) { y += (Math.random() - 0.5) * 90; y = Math.max(30, Math.min(H - 30, y)); x ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke();
})();

/* ---------- order buttons (toast only in the prototype) ---------- */
$("#btn-long").addEventListener("click", () => toast("Prototype: LONG order would go to your broker here."));
$("#btn-short").addEventListener("click", () => toast("Prototype: SHORT order would go to your broker here."));

/* ---------- ALGO editor (prototype: Python strategies only) ---------- */
const TEMPLATES = {
  ma: `# Tradoor Algo — MA Crossover
from tradoor import strategy, ta

params = {"fast": 9, "slow": 21, "risk_pct": 1.0}

@strategy(symbols=["BTCUSDT"], timeframe="15m")
def main(ctx):
    fast = ta.ema(ctx.close, params["fast"])
    slow = ta.ema(ctx.close, params["slow"])

    if ta.crossed_above(fast, slow) and not ctx.position:
        ctx.buy(size_pct=params["risk_pct"])
    elif ta.crossed_below(fast, slow) and ctx.position:
        ctx.sell_all()
`,
  rsi: `# Tradoor Algo — RSI Mean Reversion
from tradoor import strategy, ta

params = {"period": 14, "oversold": 30, "overbought": 70}

@strategy(symbols=["ETHUSDT"], timeframe="1h")
def main(ctx):
    rsi = ta.rsi(ctx.close, params["period"])

    if rsi < params["oversold"] and not ctx.position:
        ctx.buy(size_pct=1.0)
    elif rsi > params["overbought"] and ctx.position:
        ctx.sell_all()
`,
  bb: `# Tradoor Algo — Bollinger Breakout
from tradoor import strategy, ta

params = {"period": 20, "mult": 2.0}

@strategy(symbols=["XAUUSD"], timeframe="15m")
def main(ctx):
    upper, mid, lower = ta.bollinger(ctx.close, params["period"], params["mult"])

    if ctx.close[-1] > upper[-1] and not ctx.position:
        ctx.buy(size_pct=1.0)
    elif ctx.close[-1] < lower[-1] and ctx.position:
        ctx.sell_all()
`,
};
const algoCode = $("#algo-code"), lineNums = $("#line-numbers");
function syncLines() {
  const n = algoCode.value.split("\n").length;
  lineNums.textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n");
}
function loadTemplate(key) {
  algoCode.value = TEMPLATES[key];
  syncLines();
  algoCode.scrollTop = 0; lineNums.scrollTop = 0;
}
algoCode.addEventListener("input", syncLines);
algoCode.addEventListener("scroll", () => { lineNums.scrollTop = algoCode.scrollTop; });
algoCode.addEventListener("keydown", (e) => {
  if (e.key !== "Tab") return;
  e.preventDefault();
  const s = algoCode.selectionStart;
  algoCode.setRangeText("    ", s, algoCode.selectionEnd, "end");
  syncLines();
});
$$(".algo-item.tpl").forEach((b) => b.addEventListener("click", () => {
  loadTemplate(b.dataset.tpl);
  toast("Template loaded: " + b.textContent.trim());
}));
$("#algo-format").addEventListener("click", () => {
  algoCode.value = algoCode.value.split("\n").map((l) => l.replace(/\s+$/, "")).join("\n");
  syncLines();
  toast("Formatted (prototype trims trailing spaces — real Tradoor uses Ruff).");
});

function algoLog(msg, bad) {
  const el = $("#algo-log");
  el.textContent += (bad ? "\n[error] " : "\n") + msg;
  el.scrollTop = el.scrollHeight;
  el.style.color = bad ? "#fca5a5" : "#a7f3d0";
}
function hashCode(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
function seededRand(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

async function runBacktest(btn) {
  const code = algoCode.value;
  const logEl = $("#algo-log");
  $$(".toolbox-tab").forEach((x) => x.classList.toggle("active", x.dataset.toolbox === "journal"));
  logEl.textContent = "— backtest run (prototype simulation) —";
  if (!code.includes("def main")) {
    algoLog("Strategy needs a main(ctx) function — add one, then run again.", true);
    toast("No main() found — fix the code first (real Tradoor via Pyright).");
    return;
  }
  const symbol = ($("#p-symbol").value || "BTCUSDT").trim();
  const tf = ($("#p-tf").value || "15m").trim();
  const cap = parseFloat($("#p-cap").value) || 10000;
  const label = btn.textContent;
  btn.disabled = true; btn.textContent = "Running…";
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  algoLog("Loading " + symbol + " " + tf + " candles 2024-01-01 → 2024-12-31 …"); await wait(350);
  algoLog("Indicators computed: ema/rsi/bollinger (prototype numbers)"); await wait(350);

  const rnd = seededRand(hashCode(code + symbol + tf));
  const pnl = Math.round(-800 + rnd() * 3200);
  const pf = pnl >= 0 ? (1.1 + rnd() * 1.3) : (0.55 + rnd() * 0.4);
  const sharpe = (pnl / Math.max(1, cap) * 8 + (rnd() - 0.3)).toFixed(2);
  const dd = -(3 + rnd() * 14).toFixed(1);
  const trades = 18 + Math.floor(rnd() * 120);
  const win = Math.round((pnl >= 0 ? 52 + rnd() * 22 : 38 + rnd() * 18));
  algoLog("Simulating bars with fees + slippage …"); await wait(400);
  algoLog("Done: " + trades + " trades, net " + (pnl >= 0 ? "+" : "") + "$" + pnl.toLocaleString("en-US"));

  $("#bt-empty").classList.add("hidden");
  $("#bt-results").classList.remove("hidden");
  const pnlEl = $("#m-pnl");
  pnlEl.textContent = (pnl >= 0 ? "+" : "-") + "$" + Math.abs(pnl).toLocaleString("en-US");
  pnlEl.className = pnl >= 0 ? "up" : "down";
  $("#m-pf").textContent = pf.toFixed(2);
  $("#m-sharpe").textContent = sharpe;
  $("#m-dd").textContent = dd + "%";
  $("#m-trades").textContent = trades;
  $("#m-win").textContent = win + "%";

  // equity curve (prototype)
  const cv = $("#equity"), g = cv.getContext("2d");
  const W = cv.width, H = cv.height;
  g.fillStyle = "#0a0f0c"; g.fillRect(0, 0, W, H);
  const pts = []; let v = cap;
  const drift = pnl / 40;
  for (let i = 0; i <= 40; i++) { pts.push(v); v += drift + (rnd() - 0.48) * cap * 0.012; if (i === 40) pts.push(cap + pnl); }
  const lo = Math.min(...pts) * 0.995, hi = Math.max(...pts) * 1.005;
  const y = (val) => H - ((val - lo) / (hi - lo || 1)) * (H - 16) - 8;
  g.strokeStyle = "#374151"; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(0, y(cap)); g.lineTo(W, y(cap)); g.stroke(); g.setLineDash([]);
  g.strokeStyle = pnl >= 0 ? "#34d399" : "#f87171"; g.lineWidth = 3; g.beginPath();
  pts.forEach((p, i) => { const x = (i / (pts.length - 1)) * (W - 8) + 4; i ? g.lineTo(x, y(p)) : g.moveTo(x, y(p)); });
  g.stroke();

  $("#bt-trades").innerHTML = Array.from({ length: 5 }, () => {
    const side = rnd() > 0.5 ? "LONG" : "SHORT";
    const tp = Math.round((rnd() - 0.42) * 900);
    return `<div class="t-row"><span>${symbol}</span><span class="${side === "LONG" ? "up" : "down"}">${side}</span><span class="${tp >= 0 ? "up" : "down"}">${tp >= 0 ? "+" : ""}$${tp}</span></div>`;
  }).join("");

  btn.disabled = false; btn.textContent = label;
  toast("Prototype backtest done — results are simulated, wiring to the real engine is Phase E2/E3.");
}
$("#algo-run").addEventListener("click", (e) => runBacktest(e.currentTarget));
$("#algo-run-top").addEventListener("click", (e) => runBacktest(e.currentTarget));

/* ---------- MT5-style shell: Market Watch, chart, Toolbox (prototype) ---------- */
const MW_BASE = { BTCUSDT: 97420, ETHUSDT: 3412, XAUUSD: 2915.4, EURUSD: 1.0842 };
/* Visual Tester (MT5 visual-mode style): replay bars, EA trades marked live.
   Prototype engine: deterministic candles, template-matching signals
   (MA cross / RSI / Bollinger), fills at bar close, fees from params. */
const VT_N = 120;
let VT = null, vtRevealed = VT_N, vtTimer = null;
function vtParam(code, re, fallback) { const m = code.match(re); return m ? parseFloat(m[1]) : fallback; }
function emaSeries(closes, p) {
  const k = 2 / (p + 1), out = [];
  let e = closes[0];
  closes.forEach((c, i) => { e = i ? c * k + e * (1 - k) : c; out.push(e); });
  return out;
}
function rsiSeries(closes, p) {
  const out = new Array(closes.length).fill(null);
  for (let i = p; i < closes.length; i++) {
    let g = 0, l = 0;
    for (let j = i - p + 1; j <= i; j++) { const d = closes[j] - closes[j - 1]; if (d >= 0) g += d; else l -= d; }
    out[i] = l === 0 ? 100 : 100 - 100 / (1 + g / l);
  }
  return out;
}
function bbSeries(closes, p, mult) {
  const up = new Array(closes.length).fill(null), lo = new Array(closes.length).fill(null);
  for (let i = p - 1; i < closes.length; i++) {
    let s = 0; for (let j = i - p + 1; j <= i; j++) s += closes[j];
    const mean = s / p; let varSum = 0;
    for (let j = i - p + 1; j <= i; j++) varSum += (closes[j] - mean) ** 2;
    const sd = Math.sqrt(varSum / p);
    up[i] = mean + mult * sd; lo[i] = mean - mult * sd;
  }
  return { up, lo };
}
function prepareVisual() {
  const sym = ($("#p-symbol").value || "BTCUSDT").trim();
  const tf = ($("#p-tf").value || "15m").trim();
  const code = algoCode.value || "";
  const cap = parseFloat($("#p-cap").value) || 10000;
  const feePct = parseFloat($("#p-fee").value) || 0;
  const r = seededRand(hashCode("vt" + sym + tf));
  let v = MW_BASE[sym] || 100;
  const candles = [];
  for (let i = 0; i < VT_N; i++) {
    const o = v;
    const c = o * (1 + (r() - 0.5) * 0.008 + Math.sin(i / 9) * 0.0035);
    candles.push({ o, h: Math.max(o, c) * (1 + r() * 0.0012), l: Math.min(o, c) * (1 - r() * 0.0012), c });
    v = c;
  }
  const closes = candles.map((x) => x.c);
  const mode = /bollinger/i.test(code) ? "bb" : (/rsi/i.test(code) ? "rsi" : "ma");
  const fastP = vtParam(code, /"fast"\s*:\s*(\d+)/, 9), slowP = vtParam(code, /"slow"\s*:\s*(\d+)/, 21);
  const rsiP = vtParam(code, /"period"\s*:\s*(\d+)/, 14);
  const over = vtParam(code, /"oversold"\s*:\s*(\d+)/, 30), under = vtParam(code, /"overbought"\s*:\s*(\d+)/, 70);
  const bbMult = vtParam(code, /"mult"\s*:\s*([\d.]+)/, 2);
  const emaF = emaSeries(closes, fastP), emaS = emaSeries(closes, slowP);
  const rsi = rsiSeries(closes, rsiP);
  const bb = bbSeries(closes, rsiP === 14 ? 20 : rsiP, bbMult);
  const enterAt = (i) => mode === "ma" ? (i > 0 && emaF[i - 1] <= emaS[i - 1] && emaF[i] > emaS[i])
    : mode === "rsi" ? (rsi[i] !== null && rsi[i] < over)
    : (bb.up[i] !== null && closes[i] > bb.up[i]);
  const exitAt = (i) => mode === "ma" ? (i > 0 && emaF[i - 1] >= emaS[i - 1] && emaF[i] < emaS[i])
    : mode === "rsi" ? (rsi[i] !== null && rsi[i] > under)
    : (bb.lo[i] !== null && closes[i] < bb.lo[i]);
  const trades = [], equity = [];
  let pos = null, realized = 0;
  closes.forEach((price, i) => {
    if (!pos && enterAt(i)) {
      const qty = cap / price, feeIn = price * qty * feePct / 100;
      pos = { entryIdx: i, entry: price, qty, feeIn };
      trades.push({ side: "BUY", i, price, pnl: null });
    } else if (pos && exitAt(i)) {
      const feeOut = price * pos.qty * feePct / 100;
      const pnl = (price - pos.entry) * pos.qty - pos.feeIn - feeOut;
      realized += pnl;
      trades.push({ side: "SELL", i, price, pnl });
      pos = null;
    }
    equity.push(cap + realized + (pos ? (price - pos.entry) * pos.qty - pos.feeIn : 0));
  });
  VT = { candles, closes, trades, equity, mode, sym, tf, cap };
  const scrub = $("#vt-scrub"); if (scrub) scrub.max = VT_N - 1;
  return VT;
}
function vtMetrics(upto) {
  const eq = VT.equity.slice(0, upto);
  const closed = VT.trades.filter((t) => t.side === "SELL" && t.i < upto);
  let peak = -Infinity, maxdd = 0;
  eq.forEach((e) => { peak = Math.max(peak, e); if (peak > 0) maxdd = Math.max(maxdd, (peak - e) / peak * 100); });
  const wins = closed.filter((t) => t.pnl >= 0), losses = closed.filter((t) => t.pnl < 0);
  const gw = wins.reduce((s, t) => s + t.pnl, 0), gl = Math.abs(losses.reduce((s, t) => s + t.pnl, 0));
  return {
    pnl: (eq.length ? eq[eq.length - 1] : VT.cap) - VT.cap, maxdd,
    pf: gl > 0 ? gw / gl : (gw > 0 ? 9.99 : 0),
    trades: closed.length, winRate: closed.length ? Math.round(wins.length / closed.length * 100) : 0, closed,
  };
}
function drawVisualChart(upto) {
  const cv = $("#mt5-chart"); if (!cv) return;
  if (!VT) prepareVisual();
  const g = cv.getContext("2d"), W = cv.width, H = cv.height;
  const lo = Math.min(...VT.candles.map((x) => x.l)), hi = Math.max(...VT.candles.map((x) => x.h));
  const pad = (hi - lo) * 0.08 || 1;
  const y = (val) => H - ((val - (lo - pad)) / ((hi + pad) - (lo - pad))) * (H - 24) - 12;
  g.fillStyle = "#0a0f0c"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#1f2937"; g.lineWidth = 1;
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, (H / 4) * i); g.lineTo(W, (H / 4) * i); g.stroke(); }
  const step = W / VT_N, bw = Math.max(3, step * 0.55);
  const xAt = (i) => i * step + step / 2;
  VT.candles.slice(0, upto).forEach((cd, i) => {
    const x = xAt(i), up = cd.c >= cd.o;
    g.strokeStyle = up ? "#34d399" : "#f87171"; g.fillStyle = g.strokeStyle;
    g.beginPath(); g.moveTo(x, y(cd.h)); g.lineTo(x, y(cd.l)); g.stroke();
    const top = y(Math.max(cd.o, cd.c)), bot = y(Math.min(cd.o, cd.c));
    g.fillRect(x - bw / 2, top, bw, Math.max(2, bot - top));
  });
  VT.trades.filter((t) => t.i < upto).forEach((t) => {
    const x = xAt(t.i), buy = t.side === "BUY";
    const yy = buy ? y(VT.candles[t.i].l) + 16 : y(VT.candles[t.i].h) - 16;
    g.fillStyle = buy ? "#34d399" : "#f87171";
    g.beginPath();
    if (buy) { g.moveTo(x, yy - 8); g.lineTo(x - 7, yy + 5); g.lineTo(x + 7, yy + 5); }
    else { g.moveTo(x, yy + 8); g.lineTo(x - 7, yy - 5); g.lineTo(x + 7, yy - 5); }
    g.closePath(); g.fill();
    g.font = "700 13px ui-monospace,monospace"; g.textAlign = "center";
    g.fillText(t.side, x, buy ? yy + 22 : yy - 14);
  });
  const tEl = $("#mt5-chart-title");
  const modeName = VT.mode === "ma" ? "MA cross" : VT.mode === "rsi" ? "RSI" : "Bollinger";
  if (tEl) tEl.textContent = VT.sym + " · " + VT.tf + " — Visual Test (" + modeName + ")";
  const m = vtMetrics(upto);
  const prog = $("#vt-progress"); if (prog) prog.textContent = upto + " / " + VT_N + " bars";
  const live = $("#vt-live");
  if (live) {
    live.textContent = "P&L " + (m.pnl >= 0 ? "+" : "-") + "$" + Math.abs(Math.round(m.pnl)).toLocaleString("en-US") + " · Closed " + m.trades;
    live.className = m.pnl >= 0 ? "up" : "down";
    live.id = "vt-live";
  }
  const scrub = $("#vt-scrub"); if (scrub) scrub.value = Math.min(upto, VT_N - 1);
}
function vtStop() {
  clearInterval(vtTimer); vtTimer = null;
  const b = $("#vt-play"); if (b) b.textContent = "▶ Visual Test";
}
function finishVisual() {
  vtStop();
  const m = vtMetrics(VT_N);
  $("#bt-empty").classList.add("hidden");
  $("#bt-results").classList.remove("hidden");
  const pnlEl = $("#m-pnl");
  pnlEl.textContent = (m.pnl >= 0 ? "+" : "-") + "$" + Math.abs(Math.round(m.pnl)).toLocaleString("en-US");
  pnlEl.className = m.pnl >= 0 ? "up" : "down";
  $("#m-pf").textContent = m.pf ? m.pf.toFixed(2) : "—";
  const rets = VT.equity.slice(1).map((e, i) => (e - VT.equity[i]) / (VT.equity[i] || 1));
  const mean = rets.reduce((s, x) => s + x, 0) / Math.max(1, rets.length);
  const sd = Math.sqrt(rets.reduce((s, x) => s + (x - mean) ** 2, 0) / Math.max(1, rets.length));
  $("#m-sharpe").textContent = sd > 0 ? (mean / sd).toFixed(2) : "0.00";
  $("#m-dd").textContent = "-" + m.maxdd.toFixed(1) + "%";
  $("#m-trades").textContent = m.trades;
  $("#m-win").textContent = m.winRate + "%";
  const cv = $("#equity"), g = cv.getContext("2d"), W = cv.width, H = cv.height;
  g.fillStyle = "#0a0f0c"; g.fillRect(0, 0, W, H);
  const lo = Math.min(...VT.equity) * 0.998, hi = Math.max(...VT.equity) * 1.002;
  const y = (val) => H - ((val - lo) / (hi - lo || 1)) * (H - 16) - 8;
  g.strokeStyle = "#374151"; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(0, y(VT.cap)); g.lineTo(W, y(VT.cap)); g.stroke(); g.setLineDash([]);
  g.strokeStyle = m.pnl >= 0 ? "#34d399" : "#f87171"; g.lineWidth = 3; g.beginPath();
  VT.equity.forEach((p, i) => { const x = (i / (VT.equity.length - 1)) * (W - 8) + 4; i ? g.lineTo(x, y(p)) : g.moveTo(x, y(p)); });
  g.stroke();
  $("#bt-trades").innerHTML = m.closed.slice(-5).reverse().map((t) =>
    `<div class="t-row"><span>${VT.sym}</span><span class="up">BUY→SELL</span><span class="${t.pnl >= 0 ? "up" : "down"}">${t.pnl >= 0 ? "+" : ""}$${Math.round(t.pnl).toLocaleString("en-US")}</span></div>`).join("") || `<div class="t-row"><span>No closed trades in visual run</span></div>`;
  $$(".toolbox-tab").forEach((x) => x.classList.toggle("active", x.dataset.toolbox === "journal"));
  const logEl = $("#algo-log");
  logEl.textContent = "— visual test complete (prototype engine, " + VT.mode + ") —";
  algoLog("Replayed " + VT_N + " bars: " + m.trades + " closed trades, net " + (m.pnl >= 0 ? "+" : "") + "$" + Math.round(m.pnl).toLocaleString("en-US") + ", max DD -" + m.maxdd.toFixed(1) + "%.");
  algoLog("Sharpe shown is per-bar (prototype). Real data/tick replay arrives with the MT2 engine.");
  toast("Visual Test complete — markers show every entry/exit on the chart.");
}
function vtAdvance(n) {
  vtRevealed = Math.max(0, Math.min(VT_N, vtRevealed + n));
  drawVisualChart(vtRevealed);
  if (vtRevealed >= VT_N) finishVisual();
}
$("#vt-play").addEventListener("click", () => {
  if (vtTimer) { vtStop(); return; }
  if (vtRevealed >= VT_N) { prepareVisual(); vtRevealed = 0; }
  const btn = $("#vt-play"); btn.textContent = "❚❚ Pause";
  const speed = parseFloat($("#vt-speed").value) || 1;
  vtTimer = setInterval(() => vtAdvance(1), Math.max(40, 450 / speed));
});
$("#vt-step").addEventListener("click", () => { vtStop(); vtAdvance(1); });
$("#vt-speed").addEventListener("change", () => { if (vtTimer) { vtStop(); $("#vt-play").click(); } });
$("#vt-scrub").addEventListener("input", (e) => {
  vtStop();
  vtRevealed = parseInt(e.target.value, 10) + 1;
  drawVisualChart(vtRevealed);
  if (vtRevealed >= VT_N) finishVisual();
});
function drawMt5Chart() {
  vtStop();
  prepareVisual();
  vtRevealed = VT_N;
  drawVisualChart(VT_N);
}
$$(".mw-row[data-symbol]").forEach((row) => row.addEventListener("click", () => {
  $("#p-symbol").value = row.dataset.symbol;
  drawMt5Chart();
  toast("Market Watch: " + row.dataset.symbol + " loaded into Strategy Tester (prototype).");
}));
setInterval(() => {
  $$(".mw-row[data-symbol]").forEach((row) => {
    const sym = row.dataset.symbol;
    const bidEl = row.querySelector(".mw-bid"), askEl = row.querySelector(".mw-ask");
    if (!bidEl || !askEl || !(sym in MW_BASE)) return;
    MW_BASE[sym] *= 1 + (Math.random() - 0.5) * 0.0006;
    const dec = sym === "EURUSD" ? 4 : sym === "XAUUSD" ? 1 : 0;
    bidEl.textContent = MW_BASE[sym].toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
    askEl.textContent = (MW_BASE[sym] * 1.00015).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  });
}, 1800);
const TOOLBOX_TEXT = {
  journal: "Tradoor Algo ready. strategy.py loaded.\nTip: edit the code, then Run Backtest.",
  trade: "Toolbox › Trade (prototype)\nNo open positions.\nPaper account: Demo-Tradoor · Balance $10,000.00\nDeploy stays locked in this layout prototype.",
  history: "Toolbox › History (prototype)\nNo closed deals yet.\nRun a backtest — deals will appear here in the real build.",
};
$$(".toolbox-tab").forEach((b) => b.addEventListener("click", () => {
  $$(".toolbox-tab").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  $("#algo-log").textContent = TOOLBOX_TEXT[b.dataset.toolbox] || TOOLBOX_TEXT.journal;
}));

/* ---------- boot ---------- */
renderChannel();
renderCourses();
drawChart();
loadTemplate("ma");
drawMt5Chart();
showView("community");
