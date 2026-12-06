<div align="center">
<img src="site/magiccraft.png" width="120" alt="MagicCraft">

# MagicCraft

**Our modded survival server, and the Campfire launcher that gets friends into it.**

[**Get Campfire & join**](https://campfire.zdstudios.network) · [Setup video](https://campfire.zdstudios.network/campfire-setup.mp4) · [Campfire (the launcher)](https://github.com/ZDStudios/campfire)
</div>

---

This repo is everything MagicCraft-specific. The launcher itself is the public
[Campfire](https://github.com/ZDStudios/campfire) project, included here as the `launcher/` submodule.

| Path | What |
|---|---|
| `site/servers.json` | **The server list** every MagicCraft Campfire reads (MagicCraft's address, version, pack, logo). |
| `site/` | The friends' download page at campfire.zdstudios.network: website, logo, setup video, screenshots. Coolify deploys it on every push. |
| `brand/brand.json` | How our Campfire build is configured: where it reads the server list and where it gets updates. |
| `release.json` | Where `--release` uploads new launcher versions (the VPS). |
| `launcher/` | Campfire, pinned to a commit of the public repo. |
| `docs/discord-magiccraft.md` | The "how to join" post for Discord. |

## Join (for friends)

1. Download Campfire from **https://campfire.zdstudios.network**.
2. Pick a theme, sign in with Microsoft.
3. **Install** MagicCraft, then **Play**.

## Common jobs

```powershell
git clone --recurse-submodules https://github.com/ZDStudios/magiccraft
cd magiccraft
node scripts/build.js                     # build the MagicCraft Campfire (Windows) into launcher/dist/
node scripts/build.js --linux --release   # + Linux, then publish to campfire.zdstudios.network/updates
git submodule update --remote launcher    # pull the newest Campfire code, then build + release
node scripts/sync-site.js                 # copy the newest website page from Campfire into site/
```

Changing the server list or pack: edit `site/servers.json`, commit, push. See [AGENTS.md](AGENTS.md).
