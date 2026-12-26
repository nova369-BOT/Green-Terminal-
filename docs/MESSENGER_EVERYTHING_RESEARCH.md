# Every-Feature Messenger — GitHub Research

**Date researched:** 2026-12-26 (GitHub API + project docs, same day)
**Question asked:** *Find a messaging app on GitHub that has every feature a
messaging app can have — text, audio, video, voice/video calls, meetings,
group chat, tagging, uploading videos, selling courses, everything.*

## The short answer

**No single GitHub repo has literally everything.** Anyone who tells you
"just clone X and you have WhatsApp + Zoom + Udemy" is overselling.

What *does* exist:

1. **A few mature messenger bases cover ~70%** — chat, groups, calls, files,
   bots, search, mobile/desktop/web apps already built. (`Rocket.Chat`,
   `Mattermost`, `Zulip`, `Matrix/Element`)
2. **Calls/meetings are usually a separate engine** you plug in
   (`LiveKit`, `Jitsi Meet`, `BigBlueButton`).
3. **Selling courses is never in a messenger.** It is a shop + a school
   (payments, lessons, progress, certificates) bolted on
   (`Medusa`/`Saleor` for commerce, `OpenEdX` for a full LMS, custom lite
   LMS for most startups).

So the real product is an **assembled stack**, and this document picks the
best parts, with the licence traps labelled. The full 150-feature checklist
is in [`messenger-feature-matrix.csv`](./messenger-feature-matrix.csv)
(category, feature, what it means, priority, best GitHub source).

> Beginner translation: don't build the engine, the wheels *and* the road.
> Stand on a finished messenger, plug in a proven calling engine, then add
> the course shop. That is months of work, not years.

---

## 1. The contenders (verified on GitHub, 2026-12-26)

Stars and "last push" below were read live from the GitHub API today, not
copied from a blog. Licences were read from each repo's actual `LICENSE`
file — important, because GitHub sometimes shows `NOASSERTION` for
open-core projects.

| Project | ★ Stars | Last push | Licence (verified) | Stack | One-line verdict |
|---|---|---|---|---|---|
| [RocketChat/Rocket.Chat](https://github.com/RocketChat/Rocket.Chat) | 46,847 | 2026-12-25 | **MIT core**; `ee/` + `apps/meteor/ee/` are paid Enterprise | TypeScript/Meteor, MongoDB, React | **Closest thing to "everything in one box"** — see §3 |
| [mattermost/mattermost](https://github.com/mattermost/mattermost) | 39,953 | 2026-12-26 | MIT for compiled builds; **AGPL-3.0 for source** (Apache-2.0 for admin tools/config) + paid Enterprise | Go + React, PostgreSQL | Best Slack-alike for dev/enterprise teams; several features paywalled |
| [zulip/zulip](https://github.com/zulip/zulip) | 26,558 | 2026-12-25 | **Apache-2.0, everything, no paid tier** | Python/Django, PostgreSQL, Redis/RabbitMQ | Cleanest licence + best search/tagging; **no native calls, no E2EE** |
| [element-hq/element-web](https://github.com/element-hq/element-web) + [element-hq/synapse](https://github.com/element-hq/synapse) | 13,727 / 4,905 | 2026-12-25 / 2026-12-24 | **AGPL-3.0** both | TypeScript client; Python+Rust homeserver | Most private/federated; E2EE by default in private chats; heaviest ops |
| [continuwuity/continuwuity](https://github.com/continuwuity/continuwuity) | 1,249 | 2026-12-25 | **Apache-2.0** | Rust Matrix homeserver | Lightweight Matrix server if you want Matrix without AGPL Synapse |
| [signalapp/Signal-Android](https://github.com/signalapp/Signal-Android) / [Signal-Desktop](https://github.com/signalapp/Signal-Desktop) | 29,853 / 16,862 | 2026-12-18 / 2026-12-22 | AGPL-3.0 | Kotlin / TypeScript | Gold-standard privacy & UX to *learn from*; server + push are centralised and hard to re-host as your own product |
| [telegramdesktop/tdesktop](https://github.com/telegramdesktop/tdesktop) + [tdlib/td](https://github.com/tdlib/td) | 34,042 / 9,416 | 2026-12-25 | GPL-3.0 desktop; **BSL-1.0** TDLib | C++ | Richest consumer feature set ever made — **but the Telegram server is NOT open source**, so you cannot self-host a Telegram clone from this code |
| [jitsi/jitsi-meet](https://github.com/jitsi/jitsi-meet) | 30,509 | 2026-12-24 | Apache-2.0 | TypeScript + Java (JVB SFU), Prosody XMPP | Easiest "Zoom link" to embed |
| [livekit/livekit](https://github.com/livekit/livekit) | 22,877 | 2026-12-25 | Apache-2.0 | Go SFU + SDKs for every platform | Best engine to build your *own* in-app calls UI |
| [bigbluebutton/bigbluebutton](https://github.com/bigbluebutton/bigbluebutton) | 9,309 | 2026-12-25 | LGPL-3.0 | TypeScript/Java/Scala + FreeSWITCH | Best *classroom*: whiteboard, breakouts, polls, recording |
| [medusajs/medusa](https://github.com/medusajs/medusa) | 37,898 | 2026-12-26 | **MIT core**; Enterprise parts separate | TypeScript/Node, PostgreSQL | Headless shop for selling courses/products |
| [saleor/saleor](https://github.com/saleor/saleor) | 23,680 | 2026-12-22 | **BSD-3-Clause** | Python/Django/GraphQL | Cleanest-licence commerce alternative |
| [openedx/openedx-platform](https://github.com/openedx/openedx-platform) | 8,272 | 2026-12-24 | AGPL-3.0 | Python/Django, many services | Full university LMS; heavy ops, basic shop |
| [Chocobozzz/PeerTube](https://github.com/Chocobozzz/PeerTube) | 15,480 | 2026-12-22 | AGPL-3.0 | TypeScript | Federated video hosting — upload/transcode/DASH ideas |
| [owncast/owncast](https://github.com/Owncast/Owncast) | 11,782 | 2026-12-26 | MIT | Go | Self-hosted livestream + chat out of the box |
| [processone/ejabberd](https://github.com/processone/ejabberd) | 6,768 | 2026-12-23 | Mixed (check per-module) | Erlang; XMPP/MQTT/SIP | Federation backend if you go XMPP route |
| [discourse/discourse](https://github.com/discourse/discourse) | 48,229 | 2026-12-26 | GPL-2.0 | Ruby/Rails | Community forum, not a messenger — useful for course Q&A later |

Notes on the table:

- `matrix-org/synapse` (12,086★) is the older Apache-licence home of
  Synapse; active development now lives at `element-hq/synapse` under
  AGPL-3.0. Same project, new home, new licence — check which you deploy.
- Rocket.Chat, Mattermost and Medusa are **open-core**: free core +
  paid extras living in separate `ee/`/`enterprise` folders. That is fine
  *if* you only ship the free core and budget for the gaps.
- Zulip is the only team-chat above with **one licence and no paid tier**
  gating features.

---

## 2. Feature-by-feature: who actually has what

Legend: **●** built-in · **◐** plugin/integration/opt-in · **○** absent ·
**—** n/a. Judged from each project's current docs/repo, Dec 2026.

| Capability | Rocket.Chat | Mattermost | Zulip | Matrix/Element | Signal | Telegram client* |
|---|---|---|---|---|---|---|
| 1:1 + group text chat | ● | ● | ● | ● | ● | ● |
| Public/private channels & groups | ● | ● | ● (streams) | ● (rooms/spaces) | ● groups | ● huge groups/channels |
| Threads | ● | ● | ● topics (mandatory) | ● | ○ (quote replies) | ● comment threads |
| @mentions, @all/@here | ● | ● | ● | ● (@room) | ● | ● |
| #hashtag clicking/search | ◐ | ◐ | ◐ topics act like tags | ◐ | ○ | ● |
| Emoji reactions / custom emoji | ● | ● | ● | ● | ● | ● |
| Stickers / GIFs | ◐ apps | ◐ plugins | ◐ | ● custom packs | ● | ● creator packs |
| Voice notes | ● | ● | ● (files) | ● | ● | ● |
| Photo/video/file upload | ● | ● | ● | ● | ● | ● (2–4 GB files) |
| Location sharing | ◐ apps | ○ | ○ | ● mobile | ◐ | ● live |
| Polls | ◐ apps/native varies by version | ◐ plugins | ○ core | ● | ○ | ● |
| Edit / delete / forward / pin / star | ● | ● | ● | ● | ● | ● |
| Disappearing messages | ◐ retention rules | ◐ Enterprise retention | ◐ retention | ◐ (client timers vary) | ● best-in-class | ● auto-delete + secret chats |
| Stories / Status | ○ | ○ | ○ | ○ | ◐ limited | ● |
| Public channels directory | ◐ | ○ | ○ | ● public rooms | ○ | ● global search |
| Bots / apps / marketplace | ● Apps Engine | ● plugins | ◐ API/webhooks | ◐ bots/bridges | ○ | ● bot platform |
| 1:1 voice/video call | ● | ◐ Calls plugin | ○ (Jitsi link) | ● Element Call | ● | ● |
| Group call / meeting | ● native video (LiveKit-based in new versions) | ◐ plugin | ◐ Jitsi/BBB links | ● Element Call groups | ● small groups | ● 1,000 watch / 30 video |
| Screen share | ● | ● (calls plugin) | via Jitsi | ● | ● | ● |
| Meeting link for guests | ● | ◐ | ◐ | ● | ● call links | ● |
| Recording with playback | ◐ (via LiveKit Egress/provider) | ◐ | ◐ via BBB/Jitsi | ◐ via Element Call infra | ○ | ● live-stream record |
| Live streaming to YouTube etc. | ◐ | ○ | ○ | ◐ | ○ | ● |
| E2EE | ◐ opt-in per room | ◐ Enterprise | ○ (TLS only) | ● default in private rooms | ● everything | ◐ Secret Chats only (1:1) |
| Federation (other servers) | ● Matrix + XMPP native now | ◐ Enterprise/shared channels | ○ | ● core design | ○ | ○ |
| Omnichannel (web/WhatsApp/email inbox) | ● unique strength | ○ | ○ | ○ | ○ | ◐ businesses bridge via APIs |
| SSO SAML/OIDC/LDAP | ◐ edition-dependent | ◐ SAML is Enterprise; LDAP free | ● (incl. SAML) | ● via Synapse/MAS | ○ phone-number based | ○ |
| Search quality | ● good | ● good | ● **best** (stream/topic/sender/date operators) | ◐ works, E2EE limits it | ○ on-device only | ● global |
| Clients: web/iOS/Android/desktop | ● all | ● all | ● all | ● all | ● all | ● all |
| **Sell courses / payments** | **○** | **○** | **○** | **○** | **○** | **○ premium/gifts ≠ courses** |

\* Telegram/Signal columns describe the *products* (closed servers). Their
GitHub repos are clients/libraries only — you cannot stand up "your own
Telegram server" or "your own Signal server network" from them in any
practical sense. Treat them as a feature catalogue to copy, not a base to
fork.

**Reading the table:** Rocket.Chat is the only open server that ticks
almost every messenger box *by itself*, including calls, omnichannel and
federation — which is why it's the recommended base in §5 despite the
open-core caveats. Zulip wins on tagging/search and licence purity but
needs Jitsi/BBB bolted on for every call. Element wins on privacy and
federation but you inherit Matrix's operational weight and AGPL terms.

---

## 3. Deep dive — Rocket.Chat (recommended base)

Verified from `RocketChat/Rocket.Chat` LICENSE (MIT outside
`ee/`-directories) and current docs:

- Channels (public/private), DMs, group DMs, discussions, threads
- Mentions (@all/@here), reactions, custom emoji, Markdown/code, link embeds
- Edit/delete, pin/star, search, read receipts
- File upload (drag-and-drop) with S3/GCS/MinIO backends — docs warn
  against GridFS-in-Mongo past small scale, so budget object storage
- Voice calls, video meetings, screen sharing built in; newest versions
  power native video with LiveKit
- Omnichannel: website livechat widget routing WhatsApp/Telegram/email/
  SMS-style conversations to agents — nobody else in this list does this
- Apps Engine marketplace (100s of apps), REST + realtime APIs, webhooks
- LDAP/OAuth/2FA, mobile/desktop/web apps, notifications, audit tools
- Federation: native Matrix (and XMPP in recent versions) — your users can
  talk to other servers instead of everyone being locked to you
- Import from Slack

**The honest catches:**

1. **Open-core drift.** Since v7.x some features that used to be free move
   to paid editions, and the free "Starter" tier is capped (50 users in
   current plans). Pin an exact version, test *your* must-have list
   (SAML, federation, audit, E2EE, read receipts…) against that version's
   community build before you promise anything.
2. **MongoDB replica set required** even on one node (oplog/change
   streams). Fine, just know it.
3. **E2EE is opt-in per conversation**, not Signal-style default-everything.
   The server can read non-E2EE rooms — good for search/support/legal,
   bad for pure-privacy marketing. Choose consciously.
4. **No courses, no stories, no consumer channels-directory** like
   Telegram. Those are your build list (§6).

## 4. The other bases, honestly

### Zulip — pick this if licence purity + organisation matter most
Apache-2.0, *all* features free, no enterprise folder game. Its killer
idea: **every message lives in a Stream + a Topic** (Stream = channel,
Topic = subject). That is tagging built into the bones — parallel
conversations never tangle, and search by `stream:… topic:… sender:…`
is the best in this field. Also: email gateway per stream/topic, LaTeX
maths, code highlighting, presence, per-topic notification/volume control.

Catch: **no calls of its own** (Jitsi and BBB integrations only), **no
E2EE** (TLS in transit + encryption at rest), no stories/channels/
omnichannel, and a more "work tool" feel. If your users are students and
communities rather than dev teams, base choice matters — test both UIs.

### Mattermost — pick this for enterprise/dev teams
Go + React + PostgreSQL, very operationally boring in the best way
(single binary habits, huge deployments). Channels/threads/files/
integrations/mobile apps are solid; Calls is a first-party *plugin*;
compliance exports, retention, SAML, guests and HA clustering sit in
Enterprise. Licence nuance: compiled builds are MIT, but building from
source is AGPL-3.0 (with an Apache-2.0 carve-out for admin tools/config)
— read `LICENSE.txt` before redistributing a modified server. No E2EE in
the free tier, no federation story, no courses.

### Matrix / Element — pick this if privacy + federation are the product
Open protocol ("email for chat"): any client ↔ any homeserver.
Element Web/X (AGPL), Synapse (AGPL at element-hq) or Continuwuity
(Apache-2.0, Rust — the licence-friendly homeserver). E2EE (Olm/Megolm)
is default for new private rooms, cross-signed device verification,
Spaces organise rooms like Discord servers, threads/reactions/polls/
voice-messages/location/files all present. Calls = Element Call on
MatrixRTC over a LiveKit SFU: E2EE group calls, screen share, hand-raise,
guest links, scales via multi-SFU. Bridges (mautrix) can connect
WhatsApp/Telegram/Signal/Slack/Discord — powerful, but the bridge
operator sees plaintext on the far side.

Catch: federation is *work* (Synapse is heavy; even Continuwuity needs
care with abuse/spam from the open federation, media retention, and
room state). AGPL on Element/Synapse means: modify + host it for others
→ you must offer source. Search inside E2EE rooms is limited by design.
No omnichannel, no courses — same build list as Rocket.Chat, longer ops list.

### Signal & Telegram — study them, don't fork them
- **Signal:** E2EE everything (messages, groups, calls), disappearing
  timers 30s–4 weeks, safety numbers, sealed sender, stories (limited),
  group calls + call links. Deliberately *no* channels, bots, or public
  discovery. AGPL clients; the product depends on Signal's centralised
  service and phone-number identity. Copy its privacy UX patterns.
- **Telegram:** the feature ceiling — groups up to 200,000, unlimited-
  subscriber channels, stories, bots, mini-apps, polls/quizzes, folders,
  live streams, 2 GB (4 GB Premium) files, huge customisation. But:
  regular chats are **not** E2EE (server holds keys; only 1:1 Secret
  Chats are, and not on desktop/web), and the server is closed. TDLib
  (BSL-1.0, effectively permissive for client use) lets you build a
  Telegram-*compatible client front-end*, but there is no open server to
  connect it to. Use as your "every feature possible" wishlist (§6 &
  the CSV).

### Mezon — beautiful Discord-like product, client-only open source (checked 2026-12-26)

[mezonai/mezon](https://github.com/mezonai/mezon) — 2,048★, 64 forks,
TypeScript (Nx/React web monorepo: `chat`, `admin`, `discover` apps),
created Jan 2024, pushed 2026-12-26, 98 open issues. Vietnam-based
"Live, Work, and Play" community platform (Discord "clans" model).

**Claimed product features (on their hosted mezon.ai service):** rich
text/Markdown, threads, reactions, file sharing up to 500 MB, HD
voice/video for up to 1,000 users, screen sharing, recording/streaming,
E2EE + zero-knowledge claims, custom roles/permissions, smart
notifications, calendar events with RSVP, AI moderation/translation/
meeting summaries, REST/WebSocket APIs, bot framework + SDKs
(JS Apache-2.0, Go, Java, Python, .NET), 100+ integrations, bot/app
store, community discovery, creator economy (premium memberships,
token rewards on their MMN chain).

**Why it is NOT a drop-in base like Rocket.Chat:**

1. **This repo is the web client only.** Their server is a custom C
   stack (`mezon-sfu`, `libmezia`, `mezon-proto-server`, Valkey +
   ScyllaDB + io_uring) that is **not published** in the org. The
   README-linked desktop/iOS/Android repos return 404, and the local
   dev guide tells you to copy login tokens from production mezon.ai —
   i.e. the client talks to *their* hosted backend. Forking it gives
   you a front-end; you would still have to build/buy the entire server,
   SFU and mobile apps yourself (the Telegram trap, §4).
2. **Licence ambiguity:** README says "MIT — free for personal and
   commercial use", but there is **no LICENSE file** in the repo
   (GitHub reports licence: none). Get written clarification before any
   commercial fork. (`mezon-js` SDK *is* Apache-2.0.)
3. **No course selling/LMS** — premium memberships + tokens are paid
   community/crypto mechanics on their platform, not a course shop
   (checkout, lessons, progress, certificates). Token/chain features
   also add regulatory complexity in Nigeria/internationally.
4. Scale gap: 2k★/64 forks vs Rocket.Chat 46.8k★/14.4k forks —
   community answers, deploy guides and production hardening differ hugely.

**Verdict:** use Mezon as (a) design inspiration — clans, discovery,
admin dashboard, creator-economy ideas — or (b) a platform to build a
*bot / channel app on* via their SDKs to reach Mezon's existing users.
Do not choose it as the self-hosted foundation unless Mezon publishes
the server + a real LICENSE and confirms self-hosting rights. The
"every feature" claims (1,000-user calls, E2EE, AI summaries) belong to
their closed hosted backend, not to anything you can `docker compose up`.

### Mezon vs the rest — head-to-head (checked 2026-12-26)

Score = fitness as **the foundation for your own every-feature app**
(not how good the hosted product feels). ★ = GitHub stars, same-day API.

| Dimension | **Mezon** | **Rocket.Chat** | **Zulip** | **Mattermost** | **Matrix / Element** | **Signal / Telegram** |
|---|---|---|---|---|---|---|
| Repo | [mezonai/mezon](https://github.com/mezonai/mezon) | [RocketChat/Rocket.Chat](https://github.com/RocketChat/Rocket.Chat) | [zulip/zulip](https://github.com/zulip/zulip) | [mattermost/mattermost](https://github.com/mattermost/mattermost) | [element-hq/element-web](https://github.com/element-hq/element-web) + [synapse](https://github.com/element-hq/synapse) | Clients only (see §4) |
| Popularity | 2,048★ · 64 forks | **46,847★ · 14,375 forks** | 26,558★ · 10,994 forks | 39,953★ · 9,196 forks | 13,727★ web · 4,905★ server | 29,853★ / 34,042★ clients |
| What is open? | Web UI client + SDKs | **Full server + all clients** | **Full server + all clients** | **Full server + all clients** | **Server + clients + protocol** | Client code only |
| Can YOU run your own copy? | ❌ No — client needs their hosted backend; custom C server/SFU unpublished | ✅ `docker compose` + Mongo replica + S3 | ✅ Docker, 5 services | ✅ Docker + PostgreSQL | ✅ decode: Synapse/Continuwuity + Element | ❌ Servers closed/centralised |
| Licence you can rely on | ⚠️ README says MIT, **no LICENSE file** — needs written OK | ✅ MIT core (`ee/` = paid) | ✅ Apache-2.0, no paid tier | ⚠️ MIT compiled / AGPL source + paid Enterprise | ⚠️ AGPL (Element/Synapse); Apache (Continuwuity) | ⚠️ AGPL/GPL clients; no server to licence |
| Text, threads, reactions | ● (hosted product) | ● | ● topics model | ● | ● | ● |
| **Tagging** (@mentions, #tags, topics, labels) | ◐ Discord-style mentions/roles in clans | ● @all/@here, mentions, reactions | ● **best**: Stream+Topic on every message, superb search operators | ● @channel/@all | ● @room, tags on rooms | ● Telegram #hashtags are richest; Signal @mentions only |
| Voice notes, photos, **video/file upload** | ● product claims 500 MB files; hosted only | ● S3/MinIO backends | ● files built in | ● | ● media repo per homeserver | ● Telegram 2–4 GB files |
| 1:1 + group **voice/video calls** | ● product claims HD to 1,000 users — on *their* SFU, not yours | ● built in (LiveKit-based native video in new versions) | ○ link-out to Jitsi/BBB only | ◐ Calls plugin | ● Element Call (LiveKit SFU, E2EE) | ● |
| **Meetings** (links, lobby, screen-share, recording) | ◐ product: screen-share/record/stream claims; hosted | ● meetings + recordings via providers | ◐ via Jitsi/BBB | ◐ plugin | ● Element Call groups/guests | ◐ Telegram live streams; no meeting room system |
| E2EE privacy | ◐ claimed E2EE/zero-knowledge — hosted backend, can't audit your own deployment | ◐ opt-in per room | ○ TLS only | ◐ Enterprise | ● default in private rooms, audited protocol | ● Signal everything; ◐ Telegram secret chats only |
| Bots / apps / API | ● SDKs + bot examples + app store (on their platform) | ● Apps Engine marketplace | ◐ REST/Python API, webhooks | ● plugins/integrations | ◐ bots + bridges | ● Telegram bots are the gold standard (on their server) |
| Stories / channels / discovery | ◐ clans + discover directory (hosted) | ◐ channels, no stories | ○ | ○ | ◐ public rooms directory | ● Telegram channels/stories; Signal minimal |
| Federation (talk to other servers) | ○ | ● Matrix + XMPP native now | ○ | ◐ paid/shared channels | ● core design | ○ |
| Omnichannel (website/WhatsApp/email inbox) | ○ | ● **unique** | ○ | ○ | ○ | ○ |
| **Selling courses / payments** | ◐ premium memberships + MMN token rewards — paid *community*, not courses/checkout/LMS | ○ build module (Medusa) | ○ build module | ○ build module | ○ build module | ○ Premium/gifts ≠ course shop |
| Classes: whiteboard, polls, breakouts, attendance | ○ (events/RSVP only) | ◐ polls apps; add BBB | ◐ via BBB | ◐ via BBB | ◐ via BBB | ○ |
| Clients web/iOS/Android/desktop | ● product; only web repo is public | ● all, official | ● all, official | ● all, official | ● all, official | ● all |
| **Effort for YOU to launch** | ❌ Join their platform **or** rebuild a C backend/SFU yourself | ✅ **Weeks** — install, brand, add courses | ✅ Weeks for chat; +Jitsi/BBB for calls | ✅ Weeks; pay for SAML/compliance if needed | ⚠️ Months of ops: federation, abuse, media retention | ❌ Impossible as own server |
| **Foundation score /10** | **3** — 8 as hosted product/inspiration, 3 as your base | **8** | **7** | **6.5** | **7** (privacy pick) | **— study only** |

**How to read Mezon's row:** every ● in Mezon's column describes the
*mezon.ai hosted service*, not code you can deploy — the repo itself
(`chat`/`admin`/`discover` web apps) still needs their unpublished
backend (`mezon-sfu`, `libmezia`, proto-server on Valkey/ScyllaDB) to
do anything. Rocket.Chat/Zulip/Mattermost/Matrix ●s come with a server
you control; that single row — "can you run your own copy?" — decides
the ranking. If Mezon publishes the server + a real LICENSE file, its
score would jump; until then it sits with Signal/Telegram as
"learn from it," just with a prettier Discord-like UI and a bot SDK
you *can* legally use (Apache-2.0 `mezon-js`) to build on their platform.

### Like Mezon, but MIT + full open server — Sharkord (found 2026-12-26)

[Sharkord/sharkord](https://github.com/Sharkord/sharkord) — **1,656★,
169 forks, MIT (verified LICENSE file, not just a README claim),
TypeScript (Bun + React), pushed 2026-12-26.** Demo:
<https://demo.sharkord.com>. This is the closest match to "Mezon-like,
MIT, advanced, no private server":

- **Discord/Mezon shape:** servers with categories, text + voice
  channels, DMs, roles/permissions with per-channel overrides, custom
  emoji, @mentions/channel references, invites (usage limits, auto-role)
- **Rich chat:** threads, replies, reactions, pins, search
- **Advanced calls built in:** voice channels with video + screen
  sharing over a **built-in mediasoup SFU** — no separate private
  media server, no third-party calling platform needed
- **Files:** uploads with per-user storage quotas + optional signed URLs
- **Extensible:** plugin SDK extending both server and client
- **Truly self-hostable:** single binary (Linux/mac/win) or one
  `docker run` (web/API on 4991, voice/video on 40000 TCP+UDP). Your
  server, your data — the exact thing Mezon's repo cannot give you.
- Clients: web (in the server) + desktop app
  ([Sharkord/sharkord-desktop](https://github.com/Sharkord/sharkord-desktop));
  Android exists as a community MIT client
  ([Vigno04/sharkord-android](https://github.com/Vigno04/sharkord-android)).

**Honest gaps vs Mezon/Rocket.Chat:**

- ⚠️ **Alpha software** — README warns "bugs, incomplete features and
  breaking changes are to be expected"; positioned for small groups.
  Not yet proven at large/public scale like Rocket.Chat.
- ⚠️ **No course selling/payments** (true of every messenger here —
  add the Medusa module from §6), no E2EE advertised (encrypted
  transport, server-stored messages), no federation, no stories/
  broadcast channels or discovery feed, no built-in AI translation/
  summaries, no meeting recording advertised.
- ⚠️ Local accounts focus — no Google/OIDC SSO advertised in core.

**Other MIT/MIT-core options found, ranked for this brief:**

| Repo | ★ | Licence | Server included? | Why not No.1 |
|---|---|---|---|---|
| **Sharkord** | 1,656 | **MIT** | ✅ binary/Docker + mediasoup SFU | Alpha; small-group scope |
| [RocketChat/Rocket.Chat](https://github.com/RocketChat/Rocket.Chat) | 46,849 | MIT core (`ee/` paid) | ✅ full server + LiveKit-native video | Slack/workspace shape, not Discord voice-channel-first; version-check gated features |
| [flarum/framework](https://github.com/flarum/framework) | 6,777 | **MIT** | ✅ PHP forum server | Community *forum* (tags/discussions), no realtime voice/video chat |
| sentrionic/Valkyrie | 333 | MIT | tutorial-grade Go/React clone | Last push Jun 2023 — stale, not production-hardened |
| blindrun/outpost-chat | 9 | MIT | Docker, voice/video/roles | Brand-new, 9 stars — unproven |

**Near misses that are the most Mezon/Discord-like but NOT MIT**
(AGPL-3.0 — fine only if you accept publishing modifications when
hosting): [Fluxer](https://github.com/fluxerapp/fluxer) 11,875★ ·
[Spacebar server](https://github.com/spacebarchat/server) 2,234★
(Discord backend reimplementation) ·
[Stoat self-hosted](https://github.com/stoatchat/self-hosted) 2,717★.
Apache-2.0 honourable mention if "MIT-like permissive" is acceptable:
[Zulip](https://github.com/zulip/zulip) (no native calls) and
[Continuwuity](https://github.com/continuwuity/continuwuity) Matrix
server (no Discord UI). **Strict-MIT + Discord-like + own server +
voice/video ⇒ Sharkord is the find; production-maturity ⇒ Rocket.Chat.**

### Sharkord vs Mezon — feature-by-feature list (verified 2026-12-26)

Basis: Sharkord column = its repo README + code (v0.0.35). Mezon column =
features Mezon *claims for its hosted mezon.ai product* in its README —
that backend is not in the public repo, so those ●s describe their
service, not code you can run. ● yes · ◐ partial/plugin/claimed-only ·
— not in core · ❌ no.

| Feature | Sharkord (you run it) | Mezon (their hosted product) |
|---|---|---|
| **Licence** | ✅ **MIT** (real LICENSE file) | ⚠️ README says MIT, **no LICENSE file** |
| **Run your own server** | ✅ Binary or 1 Docker command; server+SFU+web in one | ❌ Client talks to their backend; C server/SFU unpublished |
| Text channels + categories | ✅ | ✅ clans/channels |
| Direct messages | ✅ | ✅ |
| Group DMs | ◐ DMs advertised; group DM not in README | ✅ personal groups claimed |
| Threads + replies | ✅ | ✅ |
| Reactions / custom emoji | ✅ / ✅ | ✅ / ◐ (claimed, not detailed) |
| Pins | ✅ | ◐ not in published feature list |
| @mentions / role mentions | ✅ + channel references (`<#channel>`) | ✅ (Discord-style) |
| #hashtags / topics | ❌ (search instead) | ◐ not detailed |
| Search (messages/files, server-wide) | ✅ | ◐ not detailed in README |
| Voice notes | ◐ upload audio files; no native voice-note UX claimed | ◐ not detailed |
| File uploads | ✅ admin max-size (up to 2 GB), quotas per user/role, signed expiring URLs, up to 10 files/msg default | ✅ claims up to 500 MB files |
| Video posts (upload / link embeds) | ✅ file cards + inline player for links (YouTube embeds) | ✅ file sharing (hosted) |
| **Voice channels** | ✅ always-on channels, mediasoup SFU | ✅ |
| 1:1 / group video calls | ✅ video in voice channels | ✅ claims HD to 1,000 users (their SFU) |
| Screen sharing | ✅ | ✅ + recording/streaming claimed |
| Noise suppression | ✅ RNNoise in client | ◐ not detailed (separate noise-supp. repo exists) |
| Call recording / livestream (RTMP) | ❌ | ✅ claimed on hosted product |
| Roles + per-channel permissions | ✅ incl. per-user overrides | ✅ custom roles, granular permissions |
| Invites | ✅ usage limits + auto-role on join | ✅ (Discord-style) |
| Events / calendar / RSVP | ❌ | ✅ built-in calendar claimed |
| Polls | ❌ core (plugin could add) | ◐ not in published list |
| Forward / share message to another chat | ❌ no forward/crosspost in code | ◐ hosted product UI; cross-server ❌ |
| Stories / status | ❌ | ◐ not in published list |
| Community discovery directory | ❌ (one instance = one community) | ✅ clans/discover + app store claimed |
| Bots / apps | ◐ plugin SDK (server+client, message components, commands, scheduled tasks; e.g. music-bot, soundboard plugins) — no separate bot-account system advertised | ✅ bot framework + SDKs + app store on their platform |
| Integrations | ◐ build your own plugin; tiny ecosystem (1★ plugins) | ✅ claims 100+ integrations/webhooks |
| API | ✅ tRPC internal API + plugin actions | ✅ REST + WebSocket claimed |
| SSO / OIDC | ◐ OIDC env config exists in v0.0.35 (`SHARKORD_OIDC_*`); off by default | ◐ not detailed (their stack lists Ory Hydra) |
| **E2EE** | ❌ encrypted transport only; server stores messages/files | ✅ **claimed** E2EE + zero-knowledge (hosted — unauditable by you) |
| AI moderation / translation / meeting summaries | ❌ | ✅ all claimed built-in |
| Federation (other servers) | ❌ | ❌ |
| Omnichannel (website/WhatsApp inbox) | ❌ | ❌ |
| **Selling courses / payments** | ❌ (Phase-3 plugin + Courses service — see plan) | ◐ premium memberships + MMN token rewards — paid community, **not** a course shop/LMS |
| Web client | ✅ served by your server | ✅ |
| Desktop app | ✅ separate repo (Win/Mac/Linux) | ✅ product |
| Android / iOS apps | ◐ community MIT Android client; ❌ no iOS | ✅ native apps claimed (repos not public) |
| Push notifications | ◐ web client notifications; mobile push depends on client | ✅ smart/AI-filtered notifications claimed |
| Scale / maturity | ⚠️ alpha, small-group positioning, 1.6k★ | ✅ hosted product claims millions of connections; repo itself 2.0k★ |

**In one line:** Sharkord has the complete Discord core (chat, voice/video,
screen-share, roles, files, plugins) *and you own the server*; Mezon-the-product
adds E2EE claims, AI, events, recording/streaming, discovery and monetization
*on servers you can never run yourself*. Everything Mezon has that Sharkord
lacks is either hosted-only or Phase-3/4 plugin work — everything Sharkord
has that Mezon lacks comes down to licence + ownership.

### Discourse / Mastodon — community add-ons, not messengers
If you later want public forums (course Q&A) or a federated social feed,
Discourse (GPL-2.0) and Mastodon (AGPL-3.0) are the standard open
choices. Neither talks like a 1:1 messenger; don't start there.

---

## 5. Calls & meetings layer (separate problem, separate repo)

| Engine | Licence | What it is | Recording | Superpower | Cost |
|---|---|---|---|---|---|
| [LiveKit](https://github.com/livekit/livekit) | Apache-2.0 | SFU server + SDKs (JS, Swift, Kotlin, Flutter, Go, Python, Rust) | Egress service (file/stream) | Build *your own* call UI in-app; simulcast/Dynacast scales; SIP, agents/transcription, data channels; 500+ in a room | You build the meeting UI |
| [Jitsi Meet](https://github.com/jitsi/jitsi-meet) | Apache-2.0 | Finished Zoom-like app (web embed + mobile) | Jibri bot (extra server pain) | Guest link, no signup, lobby, breakouts, reactions, virtual backgrounds, YouTube streaming; ~4 GB RAM to start | Recording setup is fiddly; UI is Jitsi's |
| [BigBlueButton](https://github.com/bigbluebutton/bigbluebutton) | LGPL-3.0 | Virtual classroom system | **Built-in** recording + playback of slides/chat/whiteboard | Multi-user whiteboard, shared notes, polls, breakouts with timer, attendance, LMS/LTI links — made for teaching | Heavy: ~16 GB RAM / 8 cores recommended; browser-first |

**Recommendation:** LiveKit for in-app 1:1/group voice & video (your UI,
your brand, SDKs in your mobile apps), Jitsi as the instant/large/guest
meeting link, and BigBlueButton specifically for *paid classes* where
whiteboard + polls + attendance + playback matter. Element's MatrixRTC
is the same LiveKit pattern if you choose the Matrix base. All three
need **coturn (TURN/ICE)** and serious bandwidth planning — a 100-person
video meeting is a networking product, not a button.

---

## 6. Selling courses layer (the part no messenger has)

Selling a course inside a messenger needs four systems:

1. **Shop** — catalogue, cart, checkout, coupons, refunds.
   [Medusa](https://github.com/medusajs/medusa) (MIT core, TypeScript) or
   [Saleor](https://github.com/saleor/saleor) (BSD-3, Python/GraphQL).
   Both are headless: they give you product/order/payment APIs, you give
   them your messenger-styled storefront.
2. **Payments (Nigeria-first note for this project)** — Paystack and/or
   Flutterwave (cards, bank transfer, USSD) for NGN; Stripe/PayPal for
   international cards. Rule that protects you: **grant course access
   only from the payment provider's server webhook**, never from the
   browser's "success" page. Keep the provider's reference/receipt on
   every order. Use a processor-licensed payout path for creators —
   holding user money yourself can become a payments licence problem.
3. **School (LMS-lite)** — [Open edX](https://github.com/openedx/openedx-platform)
   (AGPL) does sections→lessons→quizzes→grades→certificates→forums at
   university scale, but it is a many-service platform with only basic
   commerce, and running it well is a DevOps hire. **For an MVP, build
   LMS-lite yourself:** sections/lessons (video/PDF/text/audio), free
   preview, MCQ quizzes, progress %, resume, completion certificate PDF
   with a public verify-link. Reach for Open edX only if you need
   cohorts/grading/XBlocks at scale.
4. **Video hosting for lessons** — upload → transcode (ffmpeg) → HLS
   adaptive streams + thumbnails; serve via **signed, expiring URLs**
   (S3/MinIO + CDN) with per-learner watermarking where it matters.
   [PeerTube](https://github.com/Chocobozzz/PeerTube) shows the pattern
   (and can host public/preview videos); private paid lessons should be
   your signed pipeline. [Owncast](https://github.com/Owncast/Owncast)
   (MIT) covers *live* streaming + chat if you add live events.

**The differentiator to build:** purchase auto-creates/joins a **private
course group inside the messenger** (cohort chat with announcements,
Q&A threads, live-class invites, polls). That bundle — *"buy the course,
the class community comes with it"* — is exactly what none of the
individual repos above ship, and the reason to assemble this stack at all.

Creator-economy extras in the CSV: affiliate links + commission ledger,
subscription/rental/bundle pricing, drip unlocking, live class → recording
becomes a lesson, ratings/reviews, wishlist, instructor analytics,
refunds policy, receipts/invoice PDFs.

---

## 7. Recommended assembly (ratified stack)

```
┌──────────────────────── YOUR APP (web / iOS / Android / desktop) ────────────────────────┐
│  Chat UI (Rocket.Chat shell first) ── Storefront ── Course player ── Call UI (LiveKit)   │
└────────▲──────────────────▲──────────────────▲──────────────────▲─────────────────────────┘
         │                  │                  │                  │
  Rocket.Chat CE     Courses service     LiveKit SFU        Jitsi / BBB
  (MIT core)         (you build lite)    + Egress rec.      (meeting/class links)
  Mongo replica,     Medusa (MIT) store  coturn TURN        BBB: whiteboard/polls/
  S3/MinIO files     + Paystack/         Redis              attendance playback
         │          Flutterwave/Stripe        │
         └──────────────┬── Postgres (courses/commerce) ──┘
                        │     S3/MinIO + CDN + ffmpeg workers
                   Identity: one account (OIDC) across all parts
```

Why this order:

1. **Rocket.Chat Community first** — chat/groups/files/bots/omnichannel/
   federation in weeks, not years; clients already exist. *Verify the
   exact release's community feature list* (SSO/federation/audit/E2EE
   gating changes between versions) and never ship `ee/` code.
2. **LiveKit inside the app** for calls you fully own; **Jitsi** for
   instant guest meetings; **BBB** for ticketed classes. Start with one
   (LiveKit *or* Jitsi), add BBB when selling live classes.
3. **Courses module second** (the money feature): Medusa for
   orders/payments + your LMS-lite + signed HLS video + auto cohort group.
4. **Stories, channels-directory, paid memberships last** — Telegram-style
   consumer social features are the most expensive to build well and the
   easiest to postpone. The CSV marks them Later for a reason.

### Alternative ratified stacks (pick one, don't mix bases)

| If your priority is… | Choose | Trade accepted |
|---|---|---|
| Launch fastest, most features | **Rocket.Chat CE + LiveKit/Jitsi + Medusa-lite** (above) | Open-core version checks; Mongo ops; E2EE opt-in |
| Clean licence, no paywall surprises | **Zulip (Apache) + Jitsi/BBB + Medusa-lite** | Build/buy calls UX; no E2EE; work-tool feel |
| Privacy is the brand | **Continuwuity (Apache Matrix) or Synapse (AGPL) + Element clients + Element Call + Medusa-lite** | Federation ops/abuse burden; AGPL if Synapse/Element modified; slower feature velocity |
| Enterprise/dev audience | **Mattermost + Calls plugin + Medusa-lite** | Paywalled SAML/compliance; AGPL source terms |

Do **not** pick Signal/Telegram code as a base: licences (AGPL/GPL),
closed or centralised servers, and phone-number identity make them
study material, not foundations.

---

## 8. "Every single feature possible" — the 150-feature checklist

[`messenger-feature-matrix.csv`](./messenger-feature-matrix.csv) lists
**150 features** across 25 categories: identity, contacts, core
messaging, tagging systems (@mentions, #hashtag, topics, labels, role
flair), voice notes/video/files, groups/channels/communities, 1:1 &
group calls, meetings/classes, stories, media infra, bots/integrations/
bridges/omnichannel, **selling courses (27 features)**, notifications,
security/privacy, search/productivity, platform/ops, and extras
(events, games, AI, tips/paid memberships). Each row is tagged
`MVP / Must-have later / Later` and names the best existing GitHub source
to copy or reuse. That CSV is your product backlog in a spreadsheet.

Tagging, specifically — since you asked: combine **@mentions**
(person + @all/@here), **#hashtags** (click to filter, Signal=none,
Telegram=rich), **topics** (Zulip's Stream+Topic = structured tags),
**labels** (colour tags on messages/chats — small custom build), and
**role flair** (Admin/Creator/Student badges). Search must understand
all five (`#exam from:@teacher` should just work).

---

## 9. Licence traps (read before you ship anything)

- **MIT / Apache-2.0 / BSD (green):** Rocket.Chat core, Zulip, LiveKit,
  Jitsi, Medusa core, Saleor, Continuwuity, Owncast. Ship freely; keep
  notices; respect trademarks (don't call your app "Rocket.Chat").
- **Open-core (amber):** Rocket.Chat `ee/`, Mattermost Enterprise,
  Medusa Enterprise — free core is real, but check *which* features your
  version gates. Mattermost source-from-GitHub is AGPL (compiled = MIT).
- **Copyleft (red-amber):** GPL-3 (Telegram Desktop), AGPL-3 (Signal,
  Element, Synapse, OpenEdX, PeerTube), GPL-2 (Discourse). If you modify
  and host it for others (especially AGPL SaaS), you generally must
  offer the corresponding source to your users. Fine if planned,
  fatal if discovered after launch.
- **Closed server (red as a base):** Telegram & WhatsApp — clients in
  the open, servers not. TDLib (BSL-1.0) is usable for a client, but
  there is no open Telegram server to connect to.
- **LGPL/MPL (workable):** BigBlueButton (LGPL-3), Converse.js (MPL-2).
  Linking is fine; modifying the libraries themselves has source duties.

This section is engineering guidance, not legal advice. Get a lawyer to
review the final stack before commercial launch — especially payments,
data-protection (Nigeria NDPA / GDPR if EU users), and any AGPL parts.

---

## 10. Build order (suggested phases)

| Phase | Ship | Done when |
|---|---|---|
| 0 — Lab | Rocket.Chat CE (pinned version) + Mongo replica + MinIO in Docker; LiveKit dev server; test accounts on web + phone | Two real phones chat, upload a video, and hold a 3-person call on your domain |
| 1 — Messenger MVP | Branding, default privacy settings, groups/channels/roles, tagging/search polish, push notifications, admin + moderation queue | 20 beta users live in it daily without you babysitting the server |
| 2 — Calls/meetings | LiveKit in-app calls (or Jitsi embed), call history, meeting links from chat, recording → saved into chat | A class of 30 runs end-to-end, recording playable in chat |
| 3 — Sell a course | Creator storefront, Medusa + Paystack, one paid course with previews, signed lesson video, progress, auto cohort group | ₦1 test purchase end-to-end: pay → unlock → watch → certificate PDF |
| 4 — Depth | LMS-lite quizzes/drip, affiliates, BBB live classes, stories, scheduled messages, voice-note transcripts | Second creator onboards without your help |
| 5 — Scale/sovereignty | Federation (Matrix/XMPP), bridges, analytics, HA backups, compliance exports | A second server/community can talk to yours |

## 11. What I did *not* do

- I did not modify Green Terminal (LSE) — this research lives alongside
  it in `docs/` as a new-app blueprint.
- Stars/push-dates are a 2026-12-26 snapshot; re-check before committing
  money. Licence summaries are from repo `LICENSE` files, not a law firm.
- Feature cells in §2 will drift as projects ship; the CSV `notes` column
  flags the ones to re-verify (Rocket.Chat edition gating is the big one).

**Sources:** GitHub repos linked in §1 (API-verified stars, licences,
languages, last-push dates on 2026-12-26); Rocket.Chat / Element /
project documentation for feature claims. Full feature backlog:
[`messenger-feature-matrix.csv`](./messenger-feature-matrix.csv).
