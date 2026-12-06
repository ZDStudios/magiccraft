// Re-record site/campfire-setup.mp4 with the launcher's recorder, branded for MagicCraft.
//   node scripts/record-video.js [path/to/music.mp3]
// CAMPFIRE_VIDEO_GAMEFILES can point at a Campfire data folder that already has Minecraft/Java/NeoForge
// and the pack downloaded (shared/, runtime/, cache/packs/), so the recorded install is quick.
const fs = require('fs'), path = require('path');
const { L, root, apply, restore, run } = require('./overlay');
const out = path.join(root, 'site', 'campfire-setup.mp4');
try {
  apply();
  fs.rmSync(path.join(L, 'dist-video'), { recursive: true, force: true });   // rebuild with MagicCraft branding
  if (!fs.existsSync(path.join(L, 'node_modules'))) run('npm ci');
  run('node scripts/record-video.js', { env: { ...process.env,
    CAMPFIRE_VIDEO_SERVER: 'magiccraft', CAMPFIRE_VIDEO_URL: 'campfire.zdstudios.network',
    CAMPFIRE_VIDEO_MUSIC: process.argv[2] || process.env.CAMPFIRE_VIDEO_MUSIC || '', CAMPFIRE_VIDEO_OUT: out } });
  fs.renameSync(out.replace(/\.mp4$/, '-poster.jpg'), path.join(root, 'site', 'assets', 'video-poster.jpg'));
  console.log('Done. Bump "video"/"poster" ?v= in site/site.json so browsers fetch the new file, then commit.');
} finally {
  restore();
}
