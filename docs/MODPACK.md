# MagicCraft modpack: how it works and how to update it

Give this file to any agent that needs to change MagicCraft's mods. Short version: **you don't publish modpacks
by hand.** Change the mods on the server, restart the server, and everything else happens on its own.

## How it works

```
 server mods folder ──(every 2 min, if changed)──► pack builder ──► file share (fixed links) ──► Campfire (every Play)
        │                                                                                         │
        └──► Magic Sync (built when the server starts) ──► checks players' mods when they join ◄──┘
```

1. **The server's `mods/` folder is the source of truth.** Whatever jars are in it *are* the modpack.
2. **The pack builder** (`~/magiccraft-pack` on the home server) runs every 2 minutes from a systemd user timer
   (`magiccraft-pack.timer`). If the server's mods or the client files changed, it builds:
   - `MagicCraft.mrpack`: links each mod to its Modrinth download and bundles the few that aren't on Modrinth.
   - `MagicCraft-Prism.zip`: a full Prism Launcher instance with every jar inside.
3. It **replaces the files behind fixed links** on the file share. The links never change, only what's behind them:
   - Campfire: `http://zdstudios37.duckdns.org:8098/f/magiccraft-pack/MagicCraft.mrpack`
   - Prism: `http://zdstudios37.duckdns.org:8098/s/magiccraft-prism` (the old `/s/JhxoWDMI3Jx9waTO` link gets the same file)
4. **Campfire** checks the pack link every time a player presses Play. This is a quick HEAD request that compares ETags.
   If the pack changed, Campfire downloads only the new or changed mods, deletes the ones that were removed, and
   then starts the game. Players always join with the server's exact mod set.
5. **Magic Sync** (Zayn's own mod, `magicsync-1.0.0.jar`, on the server and in the pack) is a second safety net.
   When the server starts, it builds a manifest of the server's mods. When a player joins, it compares their mods,
   fixes any differences, closes the game, and Campfire relaunches it.
   **Magic Sync alone can't fix a player who is missing a required mod.** NeoForge rejects that player with
   "channel … missing on the client side" before Magic Sync gets to run. That's why Campfire syncs before launch.

So: **Magic Sync does update players from the server, but only for differences NeoForge lets through. The pack
builder + Campfire handle everything else, automatically.** Nobody uploads zips any more.

## Where everything lives

All on Zayn's home server. Reach it over Tailscale with an SSH key only, never a password:
`ssh -i ~/.ssh/nabu_server server@100.72.212.4`. The `server` user is in the `docker` group, so use `docker`
instead of `sudo`.

| What | Where |
|---|---|
| Minecraft server (Crafty container `crafty-xpc04pzrgmood6ba5hzzh2oy`) | `/crafty/servers/5144a048-18c1-487e-a6b7-6f6e119a846d/` inside the container |
| Server mods (the source of truth) | `…/mods/` (files owned by uid 1000) |
| Magic Sync config | `…/config/magicsync/server.json` (`serverOnly`, `clientExtraSha512`) and `cache.json` (Modrinth URL cache) |
| Old AutoModpack jars (unused, kept as backup) | `…/removed-by-campfire/` |
| Pack builder | `~/magiccraft-pack/`: `build.py`, `update.sh`, `allowlist.py`, `config.json` |
| Client-only mods (Sodium, Iris, culling, …) | `~/magiccraft-pack/client/mods/` |
| Client configs, shaders, options | `~/magiccraft-pack/client/` (`config/`, `shaderpacks/`, `options.txt`; add `resourcepacks/` if needed) |
| Latest build | `~/magiccraft-pack/out/` (`pack.json` lists the version, the mods, and what was added or removed) |
| Build log | `~/magiccraft-pack/update.log` |
| File share | container `fileshare`, data in `~/fileshare/data/`, public port 8098, admin page on port 8099 (LAN/Tailscale only) |
| Campfire feed entry | `site/servers.json` in the `ZDStudios/magiccraft` repo: `pack` has a `url` and **no `sha256`** |

`~/magiccraft-pack/config.json` holds:
- `serverOnly`: server mods kept out of the client pack (`automodpack`, `nabubody`, `serverlens`). Entries match a
  modId or the start of a file name.
- `links`: which fixed file-share link gets which file.

## Jobs

### Add, update or remove a server mod (the normal case)

1. Find the NeoForge **1.21.1** build of the mod (Modrinth first) and check its dependencies.
2. Ideally, stop the server in Crafty first.
3. Change the jars:
   ```sh
   C=crafty-xpc04pzrgmood6ba5hzzh2oy; S=/crafty/servers/5144a048-18c1-487e-a6b7-6f6e119a846d
   docker cp ./newmod.jar $C:$S/mods/ && docker exec $C chown 1000:0 "$S/mods/newmod.jar"   # add
   docker exec $C mv "$S/mods/oldmod-1.0.jar" "$S/removed-by-campfire/"                    # remove (keep a backup)
   ```
   When updating a mod, remove the old jar. Two versions of one mod means the server won't start.
4. **(Re)start the server in Crafty.** NeoForge and Magic Sync only see mods at startup. If you leave the server
   running, the new pack reaches players before the server loads it, and they can't join until it restarts.
   Restarting is Zayn's job in the Crafty web UI (`https://<home server>:8443`) unless you've been given a Crafty
   API token.
5. Wait up to 2 minutes, or run `~/magiccraft-pack/update.sh` to build right away. Check the result:
   `tail ~/magiccraft-pack/update.log`. Look for `added [...]` / `removed [...]` and three `published` lines.
6. Check the server log for a clean start: `docker exec $C tail -50 $S/logs/latest.log`. You should see
   `[MagicSync] manifest ready: N mods`.

Players get the change the next time they press Play. Nothing to commit and nothing to upload.

### Server-only mods (admin or server tools that players shouldn't download)

Add the modId (or the start of the file name) to **both** lists:
- `serverOnly` in `~/magiccraft-pack/config.json`, so the pack builder leaves it out.
- `serverOnly` in `…/config/magicsync/server.json`, so Magic Sync doesn't send it to players. Restart the server to apply this one.

Only do this for mods with no client part. A mod that registers network channels or content must be on clients too.

### Client-only mods, configs, shaders and options

Put files in `~/magiccraft-pack/client/`. Mods go in `client/mods/`. When updating one, delete the old jar.
The next build ships them. `allowlist.py` then automatically adds new client-only jars to Magic Sync's
`clientExtraSha512` allow-list. Magic Sync can delete client jars it doesn't recognise, so without this it could remove
a new Sodium. The allow-list change takes effect at the next server restart.

Config files in `client/config/` can overwrite players' copies when the pack changes. Don't put per-player settings
there unless you mean to reset them.

### Force a rebuild

`~/magiccraft-pack/update.sh --force`. This rebuilds and republishes even if nothing changed.
Every player then gets a tiny "pack changed" check on their next Play. Only use it when something is broken.

### Replace any other file on the file share and keep its link

Use the admin page on port 8099: each file has a **Replace…** button. Or use the command line:
```sh
docker cp ./file.zip fileshare:/tmp/file.zip
docker exec fileshare python -I /app/server.py --publish <token> /tmp/file.zip file.zip
docker exec fileshare rm /tmp/file.zip
```
Link tokens are 10–40 characters from `A-Za-z0-9_-`. You can choose readable ones, like `magiccraft-pack`.

## Rules

- **Never add a `sha256` (or `version`) to the MagicCraft `pack` in `site/servers.json`.** Pinning the pack turns off
  the per-Play check, and players fall out of sync again.
- Never publish or share `My Drive/Magic Craft/MagicCraft 2.0.0.mrpack`. It contains AutoModpack client secrets.
- Never commit secrets, and never log in with passwords. Use the SSH key only.
- Keep MagicCraft-specific things out of the public Campfire repo (`ZDStudios/campfire`).
- Keep the two `serverOnly` lists the same.

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Player gets "channel X missing on the client side" | Their client is missing a server mod. Make sure they use Campfire 1.2.2+ and press Play (not a direct join from an old Prism instance). Check `update.log` to confirm the latest build published. |
| "…missing on the server side" | The pack has a mod the running server doesn't. Restart the server so it loads the current mods folder. |
| `update.log` shows `build failed` | Run `~/magiccraft-pack/update.sh --force` by hand and read the Python error. A corrupt or half-uploaded jar is the usual cause. |
| Nothing rebuilds | `systemctl --user status magiccraft-pack.timer`. Turn it back on with `systemctl --user enable --now magiccraft-pack.timer`. |
| Pack link 404s | `ls ~/fileshare/data/files/`. Then run `update.sh --force` to republish all links. |
| A client-only mod keeps disappearing | Its hash isn't in Magic Sync's allow-list yet. Restart the server (allowlist.py already added it), or run `python3 ~/magiccraft-pack/allowlist.py`. |
