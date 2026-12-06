// Pull the latest website page and shared assets from the launcher submodule (keeps site.json, nginx.conf,
// servers.json, logos, screenshots and the video that are MagicCraft's own).
const fs = require('fs'), path = require('path');
const { L, root } = require('./overlay');
for (const f of ['index.html', 'assets/bricolage-latin.woff2', 'assets/icon.png']) {
  fs.copyFileSync(path.join(L, 'site', f), path.join(root, 'site', f));
  console.log('updated site/' + f);
}
