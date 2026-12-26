# Sharkord Messenger — Build Plan

**Decision (2026-12-26):** Base = [Sharkord](https://github.com/Sharkord/sharkord)
(v0.0.35, MIT), chosen over Mezon (client-only, closed server, no LICENSE file),
Rocket.Chat (MIT core but Slack-shaped), Zulip (Apache, no native calls) and
Matrix/Element (AGPL/heavy ops). Full research:
[`MESSENGER_EVERYTHING_RESEARCH.md`](./MESSENGER_EVERYTHING_RESEARCH.md) ·
150-feature backlog: [`messenger-feature-matrix.csv`](./messenger-feature-matrix.csv) ·
runnable lab: [`../messenger-lab/sharkord/`](../messenger-lab/sharkord/README.md)

## Why Sharkord fits the brief

MIT (verified LICENSE) · Discord/Mezon-like servers/categories/text+voice
channels · built-in mediasoup SFU (voice, video, screen share — no separate
calling vendor) · threads/reactions/pins/search · roles + per-channel
permission overrides · custom emoji, mentions, timed invites · file uploads
with quotas + signed URLs · server+client plugin SDK · **single binary or one
Docker container, SQLite + local files — the whole server is yours to run.**

## Honest constraints (plan around them, don't discover them later)

1. **Alpha.** Upstream README: bugs/incomplete features/breaking changes
   expected. → Pin v0.0.35, disable auto-update, test every upstream bump in
   the lab before production, keep data backups (`./data` folder = everything).
2. **Small-group positioning.** Prove load with your own test (members,
   concurrent voice users) before promising public scale; mediasoup scales
   by design but Sharkord-the-app is young.
3. **No course-selling, payments, E2EE, federation, stories, live-streaming
   or recording** in core. Each is a module below — none is a reason to
   re-platform.
4. **Fork discipline:** fork Sharkord into our org, keep `upstream` remote,
   rebase small. Prefer building via its **plugin SDK** over deep edits so
   upgrades stay cheap. MIT means we may ship closed modifications — still
   keep the MIT notice + Sharkord attribution honestly (no false "official").

## Phases

| Phase | Work | Exit test |
|---|---|---|
| **0 — Lab** ✅ packaged | `messenger-lab/sharkord` compose (4991 + 40000 tcp/udp, data volume, `SHARKORD_AUTOUPDATE=false`, `SHARKORD_WEBRTC_ANNOUNCED_ADDRESS` for public voice). Owner-token handling, backup drill | README 15-min script passes on your machine/VPS: 2 accounts, voice+camera+screen-share, restart survives |
| **1 — Yours** | Fork + rebrand (name/logo/colors), domain + HTTPS for web port, OIDC (`SHARKORD_OIDC_*` exists in v0.0.35) or local accounts decision, roles/categories template for communities, moderation basics (roles, bans via permissions, audit habits), push notifications strategy for web/desktop/Android client | Private beta of ~20 users who live in it daily |
| **2 — Calls/meetings polish** | Load-test voice channels, bitrate caps (`SHARKORD_WEBRTC_MAX_BITRATE`), TURN/announced-address correctness per network, meeting-link habits (voice channel = always-on room), screen-share audio checks | 10-person voice/screen session on mobile data + desktop |
| **3 — Sell courses** | New Courses service beside Sharkord (own DB/API, Medusa MIT for orders/payments — Paystack/Flutterwave NGN + Stripe intl), LMS-lite (sections/lessons, preview, signed HLS video URLs, progress, MCQ, certificate PDF), purchase webhook → auto-invite to a private Sharkord course channel/category; live class = Sharkord voice/video or BBB link-out | ₦1 end-to-end: pay → Sharkord invite lands → lesson unlocks → progress → certificate |
| **4 — Depth** | Plugin-SDK extras first (soundboard/music exist upstream as examples): events/RSVP, scheduled messages, voice-note transcription, AI summaries (opt-in, privacy-labelled), paid member roles tied to Phase-3 entitlements | Second community/creator onboarded without hand-holding |
| **5 — Re-evaluate scale** | If alpha bugs/member growth hurt: options are (a) fund/track upstream fixes, (b) migrate community to Rocket.Chat (MIT core) reusing the same Courses service. Courses service is deliberately base-agnostic so this stays possible | Decision recorded with load/bug data, not vibes |

## Reality check: posting videos & selling courses (verified in Sharkord code, 2026-12-26)

**Posting videos — YES, two ways:**
- *Upload a video file* into a text channel: renders as a file card
  (name/size), click opens the file (signed URL, default 1-hour TTL,
  adjustable 30 min–7 days). Admin-set limits: max file size (system
  range 1 MB–2 GB), total storage quota (default 100 GB), per-user quota
  (incl. per-role overrides), files-per-message (default 10, max 20).
  Files are stored as uploaded — **no HLS transcoding/adaptive streaming**,
  so big videos are heavy on slow connections.
- *Paste a video link* (e.g. YouTube): plays **inline in the message**
  via an embedded player with controls (YouTube gets a thumbnail →
  click-to-play embed).

**Selling courses — NOT built in.** No shop, checkout, payments,
subscriptions, entitlements or LMS (lessons/progress/quizzes/certificates)
in core, and no commerce/course plugin in the Sharkord org. What exists
to build it on:

- Private categories/channels + roles with per-channel permissions →
  only buyers can see the course area.
- Invites with usage limits + **automatic role assignment** → manual
  v1: take payment outside (Paystack link/transfer), send a one-time
  invite, buyer lands in the private course channels.
- Signed, expiring file URLs → limits link sharing (not DRM: a member
  can still download/screen-record — set expectations accordingly).
- Voice channels with camera/screen-share → live lessons in the course room.
- Plugin SDK (server + client) → Phase-3 automation: payment webhook
  (Paystack/Flutterwave/Stripe) verifies → plugin grants role/invite →
  lesson videos served from signed HLS hosting (S3/MinIO + CDN), linked
  or embedded in the course channels.

## Architecture target

```
Users ──HTTPS──> Sharkord (web/API :4991) ──SQLite + ./data uploads
        ──WebRTC──> Sharkord mediasoup SFU :40000 (tcp+udp, announced IP)
Courses service (separate, ours): Medusa + Postgres + Paystack/Flutterwave/Stripe
        └──signed lesson URLs──> S3/MinIO + CDN ──webhook──> Sharkord invite/role
Plugins (Sharkord plugin SDK) for extras — keep core edits minimal
```

## Immediate next actions

1. Run the lab (`messenger-lab/sharkord/README.md`) on your laptop or a small
   VPS; do the 15-minute script; report what broke.
2. Decide name/branding + domain (needed for HTTPS/OIDC/announced-IP setup).
3. Fork Sharkord to the project org and pin `v0.0.35` as our base tag.
4. Then Phase 1 go-ahead. (Green Terminal/LSE is untouched by all of this.)
