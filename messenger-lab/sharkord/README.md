# Sharkord Lab — run it in 10 minutes

Sharkord is the chosen base for our messenger: **MIT licence, Discord/Mezon-like,
voice/video/screen-sharing built in (mediasoup SFU), and the server is fully
open — no private backend like Mezon.** Upstream: https://github.com/Sharkord/sharkord
(pinned version for the lab: **v0.0.35**, 2026-12-20). It is **alpha** software:
expect bugs and breaking changes. That's fine for evaluation, not yet for a
public launch with real users' data.

## Option A — Docker (recommended)

Needs Docker on your machine/server.

```bash
cd messenger-lab/sharkord
cp .env.example .env        # optional: set your public IP for voice (see below)
docker compose up -d
docker compose logs -f      # look for the OWNER TOKEN on first launch
```

Then open **http://localhost:4991** (or your server's IP/domain).

> ⚠️ **Owner token:** on first launch Sharkord prints a secret token to the
> console. Anyone with it can take ownership of the server and impersonate
> accounts. Copy it into a password manager immediately, never post it in
> screenshots/issues, and never lose it.

## Option B — single binary (no Docker)

Download for your OS from <https://github.com/Sharkord/sharkord/releases/tag/v0.0.35>
(`sharkord-linux-x64`, `sharkord-linux-arm64`, `sharkord-macos-arm64`,
`sharkord-windows-x64.exe`), then:

```bash
# Linux/macOS example
chmod +x sharkord
./sharkord
```

## Ports you must open (firewall/VPS panel)

| Port | What | Protocol |
|---|---|---|
| 4991 | Web client + API | TCP |
| 40000 | Voice / video / screen share (mediasoup) | TCP **and** UDP |

If voice connects but nobody hears anybody on a public server, set
`SHARKORD_WEBRTC_ANNOUNCED_ADDRESS` to the server's **public IP** in `.env`
and recreate the container. Voice media does not go through a normal HTTPS
reverse proxy — put TLS on the web/API port only and keep 40000 direct.

## Your 15-minute test script

1. First launch → claim owner with the token from the console.
2. Create a server: a category, 2 text channels, 1 voice channel.
3. Make a second account (browser private window works).
4. Test: @mention, thread reply, reaction, pin, file upload, invite link.
5. Join the voice channel from **both** accounts → enable camera → share screen.
6. Create two roles, override a channel permission, check a member without
   the role really can't post there.
7. Restart the container (`docker compose restart`) — messages/files must survive.
8. Note anything broken/confusing — that's your Phase-1 fix list.

## Data & backup

Everything (SQLite database, config, uploads, the owner-secret signing) lives
in the `./data` folder mounted in the compose file. **Backing up = copying
`./data`.** Keep at least one copy off the server. Sharkord's own
`SHARKORD_BACKUP_DATABASE=true` (default) is a safety net, not a backup plan.

## Clients

- **Web:** served by the server itself on port 4991.
- **Desktop:** https://github.com/Sharkord/sharkord-desktop (separate repo).
- **Android:** community MIT client https://github.com/Vigno04/sharkord-android
- **iOS:** none yet — web/PWA is the fallback; flag if this becomes a blocker.

Just want to look first? Official demo: https://demo.sharkord.com
(remember: the demo is *their* server — the point of this lab is running your own).
