// Build (and optionally release) the MagicCraft Campfire from the launcher submodule.
//   node scripts/build.js              Windows installer + portable  → launcher/dist/
//   node scripts/build.js --linux      + AppImage and .deb (WSL)
//   node scripts/build.js --release    + upload to campfire.zdstudios.network/updates (release.json)
//   node scripts/build.js --no-win --linux --release
const fs = require('fs'), path = require('path');
const { L, apply, restore, run, wslPath } = require('./overlay');
const args = process.argv.slice(2);
const { version } = JSON.parse(fs.readFileSync(path.join(L, 'package.json'), 'utf8'));
console.log(`MagicCraft Campfire ${version} (launcher ${require('child_process').execSync('git rev-parse --short HEAD', { cwd: L }).toString().trim()})`);
try {
  apply();
  if (!fs.existsSync(path.join(L, 'node_modules'))) run('npm ci');
  if (!args.includes('--no-win')) run('npm run dist');
  if (args.includes('--linux')) run(`wsl -e bash ${wslPath(L)}/scripts/build-linux.sh`, { env: { ...process.env, MSYS_NO_PATHCONV: '1' } });
  if (args.includes('--release')) run('npm run release');
} finally {
  restore();
}
