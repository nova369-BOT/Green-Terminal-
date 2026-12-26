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
  for (const v of ["trade", "community", "courses"]) {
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

/* ---------- boot ---------- */
renderChannel();
renderCourses();
drawChart();
showView("community");
