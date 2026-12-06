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

- Address `magiccraft.zdstudios.network:25565` (port-forwarded to Zayn's home server). NeoForge 21.1.268 on Minecraft 1.21.1.
- Client pack: `MagicCraft-Client.zip` on Zayn's file share (`zdstudios37.duckdns.org:8098`), pinned by `pack.sha256`
  in `site/servers.json`. It's a plain zip of the client folder (mods, config, shaderpacks, options.txt).
- Mod sync on join: **Magic Sync** (`magicsync-1.0.0.jar`, Zayn's own mod, in the pack and on the server).
  It sends the server's mod manifest while connecting, updates/removes mods, rewrites `config/magicsync-state.json`
  and closes the game. Campfire restarts it automatically. The feed entry declares it as `"sync": { "name": "Magic Sync", "stateFile": "config/magicsync-state.json" }`.
  **AutoModpack is no longer used.** No fingerprint step.
- Don't distribute `My Drive/Magic Craft/MagicCraft 2.0.0.mrpack`: it contains AutoModpack client secrets.

## Jobs

**Update the MagicCraft pack:** upload the new zip to the file share. Paste the SHA-256 the share page shows into
`pack.sha256` in `site/servers.json` (and the new `url` if the link changed). Commit and push. Friends get it on their next Play.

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
