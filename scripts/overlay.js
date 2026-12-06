// Puts MagicCraft's config into the launcher submodule for a build, and takes it out again afterwards.
const fs = require('fs'), path = require('path');
const { execSync } = require('child_process');
const root = path.join(__dirname, '..');
const L = path.join(root, 'launcher');
const FILES = [['brand/brand.json', 'src/brand.json'], ['site/servers.json', 'site/servers.json'], ['release.json', 'release.json']];
exports.L = L;
exports.root = root;
exports.apply = () => { for (const [from, to] of FILES) fs.copyFileSync(path.join(root, from), path.join(L, to)); };
exports.restore = () => execSync(`git checkout -- ${FILES.map(f => f[1]).join(' ')}`, { cwd: L, stdio: 'inherit' });
exports.run = (cmd, opts = {}) => execSync(cmd, { cwd: L, stdio: 'inherit', ...opts });
exports.wslPath = (p) => p.split(path.sep).join('/').replace(/^([A-Za-z]):/, (_, d) => `/mnt/${d.toLowerCase()}`);
