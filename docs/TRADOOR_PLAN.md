# Tradoor — Master Plan

**One sentence:** Tradoor is a trading app where traders also **live in
communities and buy video courses inside the chat** — trade, learn, belong.

> Correction from earlier work: the Sharkord tab I prototyped inside
> *Green Terminal* was the wrong target. **Tradoor is the product** — a
> standalone trading platform with Sharkord community + a courses/payments
> module built in from day one. (The GT tab is a dormant prototype in this
> repo; say "remove it" and I'll take it out cleanly.)

Images: [1 Architecture](#1-the-structure-picture) ·
[2 Desktop mockup](#2-what-users-see-desktop) ·
[3 Mobile mockup](#3-what-users-see-mobile) ·
[4 Course flow](#4-how-a-video-course-travels)

---

## 1. The structure (picture)

![Tradoor system structure](tradoor-plan/images/1-architecture.png)

**Read it top→bottom:** People open Tradoor on web/phone/desktop → one login
→ the app talks to **three engines**: Trading Core, Community (Sharkord),
Courses & Payments. Everything runs in Docker on one server to start.

> **Actual clickable layout** (not just pictures):
> [`../tradoor-prototype/`](../tradoor-prototype/README.md) — run
> `python3 -m http.server 8088 --bind 0.0.0.0` inside it. Trading view,
> Community view with course cards, Courses marketplace, and a simulated
> buy-flow all work in-browser (layout/prototype only, no backend).

## 2. What users see (desktop)

![Tradoor desktop mockup — Community tab with a course card in chat](tradoor-plan/images/2-desktop-mockup.png)

- Left rail = Tradoor sections (Markets, Charts, Backtest, Orders,
  **Community**, Courses, Wallet).
- Community = Sharkord: text channels, DMs, voice rooms, live classes.
- **Course cards live inside chat**: cover, lessons, price, Preview/Buy —
  the same card can be shared into any chat (see §4).
- Right side: live class with screen-share, inside the same window.

## 3. What users see (mobile)

![Tradoor mobile mockup](tradoor-plan/images/3-mobile-mockup.png)

Bottom nav: **Trade · Chat · Learn · Account**. A course shows progress,
locked lessons, and a voice room — learning happens between trades.

## 4. How a video course travels

![Course flow: upload → share card → buy → verify → access → learn](tradoor-plan/images/4-course-flow.png)

1. **Teacher uploads once** in the course studio (sections → lesson videos → price).
2. **Shares the card** into any chat/DM/channel — one course, many chats, no re-uploads.
3. **Student taps Buy** → checkout (Paystack/Flutterwave NGN, Stripe abroad).
4. **Payment verified server-side** from the Paystack webhook (never trust the browser).
5. **Access opens automatically**: Student role + private course channel in Sharkord.
6. **Watch in order** → progress % → live classes in voice rooms → certificate PDF.

Sharing the card/link to WhatsApp/Telegram/X brings buyers back to Tradoor.
Lesson videos stream with signed, expiring links — the card can travel
everywhere, the videos themselves never copy.

---

## 5. Module-by-module structure

### A. Trading Core (the trading platform itself)
Market data · charts/indicators · backtester · paper + live broker orders ·
portfolio/P&L · alerts. *(Your existing trading engine/research is the
starting point for this module.)*
**Script Editor** (Monaco + Pyright/Ruff accuracy layer, Pyodide/Piston
runner — researched in [`SCRIPT_EDITOR_RESEARCH.md`](./SCRIPT_EDITOR_RESEARCH.md)):
full IntelliSense, live diagnostics, format-on-save, templates, version
diff, Run/Backtest from inside Tradoor.

### B. Community — Sharkord, MIT, self-hosted ✅ chosen
Chat channels/categories · DMs · threads/reactions/pins/search · **voice
channels with video + screen-share (built-in mediasoup)** · file uploads
(quotas, expiring links) · roles & per-channel permissions · invites with
auto-role · **plugin SDK — this is where Course Cards plug in** ·
web/desktop clients (Android community client; iOS later).
Repo: https://github.com/Sharkord/sharkord — full comparison in
[`sharkord-vs-mezon-comparison.md`](./sharkord-vs-mezon-comparison.md).

### C. Courses & Payments (we build this — no messenger has it)
Creator studio (sections/lessons, video upload→streaming, pricing) ·
public course page + free preview lesson · **shareable Course Cards in
chat** · cart/checkout (Paystack/Flutterwave/Stripe, coupons) · enrolment
entitlements with expiry · progress tracking · quizzes · certificates ·
ratings/reviews · instructor earnings+payouts · affiliate links ·
anti-piracy (signed HLS URLs, watermarking where needed).
Commerce base: [Medusa](https://github.com/medusajs/medusa) (MIT core).

### D. Shared services
One account everywhere (OIDC) · notifications (push/email) · admin panel +
moderation · analytics (signups, sales, watch-time — never message content) ·
backups & monitoring.

## 6. Tech choices (all permissive licences, all self-hostable)

| Layer | Choice | Licence | Repo |
|---|---|---|---|
| Community/chat/calls | Sharkord v0.0.35 (pinned) | MIT | github.com/Sharkord/sharkord |
| Voice/video engine | mediasoup (inside Sharkord) | ISC | mediasoup.org |
| Commerce/payments | Medusa core | MIT | github.com/medusajs/medusa |
| Payments NG/intl | Paystack · Flutterwave · Stripe | — (processors) | — |
| Video lessons | ffmpeg→HLS on S3/MinIO + CDN, signed URLs | — | build |
| Live classes (later) | Sharkord voice rooms; BigBlueButton if classroom tools needed | LGPL-3.0 | github.com/bigbluebutton/bigbluebutton |
| Identity | Sharkord OIDC config / shared account service | — | — |
| Run it | Docker + HTTPS domain + nightly backups | — | — |

## 7. Build order

| Phase | Build | Done when |
|---|---|---|
| **0 Lab** | Sharkord on Docker (ports 4991 + 40000), owner token saved, test 2 accounts + voice/screen-share | `messenger-lab/sharkord` script passes on your server |
| **1 Tradoor shell** | App frame with Trading / Community / Courses tabs, rebrand, domain+HTTPS, one login | Beta users open Tradoor and land in a working community |
| **2 Trading core** | Markets/charts/backtest/orders in the Tradoor shell (reuse proven engine pieces) | A user charts, backtests and paper-trades inside Tradoor |
| **3 Courses+selling** | Creator studio, Medusa+Paystack, Course Cards in chat, private course rooms, progress/certificates | ₦1 test: upload → share card → someone pays in chat → locked lessons open → certificate |
| **4 Growth** | Live classes, affiliates, push notifications, mobile apps, analytics | A second teacher sells without your help |
| **5 Scale** | Load-test voice, CDN video, backups/HA, app-store launches | Public launch numbers hold up under real load |

## 8. Known limits (planned around, not hidden)

- Sharkord is **alpha** → pin versions, disable auto-update, backup the
  data folder daily, test upgrades in staging first.
- Sharkord has **no E2EE/federation/stories** → private-by-role channels
  for paid areas; revisit only if users demand more.
- Sale ≠ DRM: signed streaming slows piracy, screen-recording can't be
  fully stopped — watermark paid videos if it matters.
- Payments in Nigeria: use Paystack/Flutterwave properly (webhook-verified
  access, receipts, refund policy) — never hold users' money yourself.

## 9. Decisions I need from you

1. ✅ Approve this structure (or mark changes).
2. Tradoor logo colours + domain (e.g. `app.tradoor.com`) — needed for HTTPS/voice.
3. Where it runs first: your laptop test → small VPS (4 GB+ RAM) → public.
4. Paystack (or Flutterwave) account for test payments in Phase 3.
5. Keep or remove the Green Terminal prototype tab? (default: keep dormant)

*Images are regenerable: `python3 messenger-lab/tradoor-plan/make_images.py`*
