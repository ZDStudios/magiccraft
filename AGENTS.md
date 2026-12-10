# AGENTS.md: MagicCraft

MagicCraft is Zayn's modded server for friends. This repo is its deployment of the **Campfire** launcher. The
launcher code lives in the public repo `ZDStudios/campfire`, here as the `launcher/` submodule. Read
`launcher/AGENTS.md` for how Campfire works. This file covers only what's specific to MagicCraft.

**Rule: launcher code changes go to `ZDStudios/campfire`, never here.** This repo holds config, content and
deployment only. Never commit secrets (tokens, passwords, AutoModpack `.private` files).

## Live

| What | Where |
|---|---|
| Friends' download page | https://campfire.zdstudios.network (`site/index.html`, server mode via `site/site.json`) |
| Server feed | https://campfire.zdstudios.network/servers.json (`site/servers.json`) |
| Launcher updates | https://campfire.zdstudios.network/updates/ (`campfire.json`, `latest.yml`, `latest-linux.yml`, binaries) |
| Setup video | https://campfire.zdstudios.network/campfire-setup.mp4 |
| Public Campfire site | https://zdstudios.github.io/campfire/ (separate: built from the Campfire repo, not this one) |

## Hosting (Coolify on the VPS behind `*.zdstudios.network`)

- Coolify project **Campfire**, application **campfire-feed** (uuid `uz4tqsvmcfhxkgweybohl3ud`). It builds
  `site/Dockerfile` from **this repo, branch `main`, base directory `/site`**, through the `coolify-vps37`
  GitHub App. Every push to `main` redeploys in ~15 s. For a few seconds the old and new containers both answer.
- `/opt/campfire/updates` on the VPS is bind-mounted at `/usr/share/nginx/html/updates`
  (Coolify persistent storage `campfire-updates`). `node scripts/build.js --release` copies files there.
- SSH: `root@campfire.zdstudios.network` with the key named in `release.json` (never commit the key).

## MagicCraft itself

**Changing mods or the modpack? Read `docs/MODPACK.md` first.**


- Address `magiccraft.zdstudios.network:25565` (port-forwarded to Zayn's home server). NeoForge 21.1.268 on Minecraft 1.21.1.
- Client pack: **generated automatically from the server's own mods folder** by `~/magiccraft-pack` on the home
  server (`server@100.72.212.4` over Tailscale). A systemd user timer (`magiccraft-pack.timer`) runs `update.sh` every
  2 minutes. When the mods or the client files change, it rebuilds and republishes behind links that never change:
  - `http://zdstudios37.duckdns.org:8098/f/magiccraft-pack/MagicCraft.mrpack`: what Campfire uses (in `site/servers.json`, **no sha256**: a living pack)
  - `http://zdstudios37.duckdns.org:8098/s/magiccraft-prism`: full Prism instance zip (the old `/s/JhxoWDMI3Jx9waTO` link gets the same file)
  Campfire HEADs the pack link on every Play (ETag) and syncs before launching. That is what prevents the
  "channel … missing on the client side" errors: NeoForge rejects missing required mods **before** Magic Sync's
  check runs, so Magic Sync alone can't fix a client that's missing a mod.
- Client pack = server mods − `serverOnly` in `~/magiccraft-pack/config.json` (automodpack, nabubody, serverlens)
  + `~/magiccraft-pack/client/mods` (client-only: Sodium, Iris, culling, …) + `~/magiccraft-pack/client/` (config, shaderpacks, options.txt).
  Log: `~/magiccraft-pack/update.log`. Force a rebuild: `~/magiccraft-pack/update.sh --force`.
- Magic Sync (`magicsync-1.0.0.jar`, Zayn's own mod) still runs on join as a second check. Its `config/magicsync/server.json`
  `serverOnly` list must match the pack builder's. The feed declares it as `"sync": { "name": "Magic Sync", "stateFile": "config/magicsync-state.json" }`.
  **AutoModpack is gone.** Its old jars were moved to `removed-by-campfire/` in the server folder.
- File share admin (port 8099, LAN/Tailscale only) has a **Replace…** button per file that keeps the link.
  CLI: `docker exec fileshare python -I /app/server.py --publish <token> <file> [name]`.
- Don't distribute `My Drive/Magic Craft/MagicCraft 2.0.0.mrpack`: it contains AutoModpack client secrets.

## Jobs

**Update the MagicCraft pack:** nothing to do. Add/remove mods on the server (Crafty) and the pack rebuilds
within ~2 minutes. Client-only mods/configs: put them in `~/magiccraft-pack/client/` on the home server.
Friends get the change the next time they press Play. Don't add a `sha256` to the pack in `site/servers.json`.

**Change server details** (address, description, RAM, tags): edit `site/servers.json`, push.

**Add another server:** add an entry to `site/servers.json` (format: `launcher/docs/SERVER-FEED.md`) and its 512×512
logo in `site/`, then push.

**Release a new launcher version to friends:**
1. Usually after `git submodule update --remote launcher` picks up new Campfire code. The version comes from
   `launcher/package.json`; bump it in the Campfire repo, not here.
2. `node scripts/build.js --linux --release` overlays `brand/brand.json`, `site/servers.json` and `release.json` onto
   the submodule, builds Windows (+ Linux in WSL), uploads, and puts the submodule files back.
3. Check https://campfire.zdstudios.network/updates/campfire.json shows the new version, then commit the submodule bump.

**Re-record the setup video:** `node scripts/record-video.js [music.mp3]`, then bump the `?v=` in `site/site.json`
(so browsers fetch the new file), commit, push. Hide anything personal: the recorder already blurs the data-folder path.

**Website page updates from Campfire:** `node scripts/sync-site.js`, check it, push.

**Discord post:** `docs/discord-magiccraft.md`.
