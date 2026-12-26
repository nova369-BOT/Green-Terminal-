# Sharkord vs Mezon — Comparison Table

*Verified 2026-12-26. Sharkord column = repo README + source code (v0.0.35, MIT).
Mezon column = features claimed for the hosted mezon.ai product in Mezon's README
(backend not public).*

| Feature | 🦈 Sharkord (you run it) | 🟣 Mezon (their hosted app) |
|---|---|---|
| **Licence** | ✅ MIT (real LICENSE file) | ⚠️ Says MIT, no LICENSE file in repo |
| **Run your own server** | ✅ 1 Docker command / binary | ❌ Their backend is private |
| **TEXT CHAT** | | |
| Text channels + categories | ✅ | ✅ |
| Direct messages | ✅ | ✅ |
| Threads & replies | ✅ | ✅ |
| Reactions | ✅ | ✅ |
| Custom emoji | ✅ | ✅ |
| @mentions | ✅ | ✅ |
| Channel references in messages | ✅ | ◐ Discord-style (not detailed) |
| Pinned messages | ✅ | ◐ Not in published list |
| Search messages/files | ✅ Server-wide | ◐ Not detailed |
| #Hashtags / topics | ❌ | ◐ Not detailed |
| **MEDIA & FILES** | | |
| File uploads | ✅ You set limits (up to 2 GB/file, quotas) | ✅ Claims up to 500 MB |
| Video posts (upload) | ✅ File card, click to play | ✅ |
| Video links play inline (YouTube etc.) | ✅ Embedded player | ✅ |
| Signed / expiring file links | ✅ Default 1-hour TTL | ❌ Not advertised |
| Per-user storage quotas | ✅ (per-user & per-role) | ❌ Not advertised |
| **VOICE & VIDEO** | | |
| Voice channels | ✅ Always-on | ✅ |
| Group video calls | ✅ In voice channels | ✅ Claims up to 1,000 users |
| Screen sharing | ✅ | ✅ |
| Noise suppression | ✅ RNNoise | ◐ Separate repo exists |
| Call recording | ❌ | ✅ Claimed |
| Live streaming (YouTube/RTMP) | ❌ | ✅ Claimed |
| **COMMUNITY** | | |
| Roles & per-channel permissions | ✅ Incl. per-user overrides | ✅ Granular roles |
| Invite links | ✅ Limits + auto-role | ✅ |
| Events / calendar / RSVP | ❌ | ✅ Claimed |
| Polls | ❌ Core (plugin-made possible) | ◐ Not in published list |
| Stories / status updates | ❌ | ◐ Not in published list |
| Community discovery page | ❌ One server = one island | ✅ Clans directory claimed |
| Forward/share to other chats | ❌ | ◐ In their app UI only |
| **BOTS & APPS** | | |
| Bots | ◐ Via plugins (e.g. music bot) | ✅ Bot framework + SDKs |
| Plugin system | ✅ Server + client plugins, custom message cards | ✅ App/bot store on their platform |
| Public API | ✅ Internal API + plugin actions | ✅ REST + WebSocket claimed |
| Integrations | ◐ Build your own (tiny ecosystem) | ✅ Claims 100+ |
| SSO / OIDC login | ◐ Built-in config, off by default | ◐ Not detailed |
| **PRIVACY & AI** | | |
| End-to-end encryption | ❌ Encrypted connection only | ✅ Claimed (their servers) |
| AI translation | ❌ | ✅ Claimed |
| AI moderation | ❌ | ✅ Claimed |
| Meeting summaries | ❌ | ✅ Claimed |
| **SELLING & MONEY** | | |
| Sell video courses | ❌ Add-on we build (Phase 3) | ❌ |
| Premium memberships / subscriptions | ❌ Add-on we build | ◐ Claimed |
| Token rewards / crypto | ❌ | ◐ MMN tokens claimed |
| **APPS & SCALE** | | |
| Web app | ✅ Served by your server | ✅ |
| Desktop app | ✅ Win/Mac/Linux | ✅ |
| Android app | ◐ Community-made (MIT) | ✅ Official |
| iOS app | ❌ Not yet | ✅ Official |
| Push notifications | ◐ Web/client dependent | ✅ Smart notifications claimed |
| Maturity | ⚠️ Alpha, small communities, 1.6k★ | ✅ Live product; repo 2.0k★ (client only) |

## Verdict

| | Winner |
|---|---|
| Licence freedom (MIT, sell it) | 🦈 **Sharkord** |
| Owning your server & data | 🦈 **Sharkord** |
| Shiny extras today (AI, events, recording, discovery) | 🟣 **Mezon — on their servers only** |
| Privacy claim (E2EE) | 🟣 Mezon claimed · Sharkord ❌ |
| Selling video courses | ❌ Neither — Phase-3 add-on on Sharkord |
| Best foundation for YOUR app | 🦈 **Sharkord** |

**One line:** Sharkord = complete Discord core **you own**. Mezon = more
features, **locked inside their company servers**.
