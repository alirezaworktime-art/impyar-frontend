// Frontend build: assembles the app page and the site files exactly as impyar-backend's bundle will contain them.
// usage: node tools/build.mjs          writes dist/index.html (the assembled page, for looking at) and prints md5 of the page and
//                                      of the whole ASSETS object. The deployable file is built by impyar-backend (npm run build).
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { ROOT, buildAssets } from './assets.mjs';
const { page, assets } = buildAssets(ROOT), md5 = s => crypto.createHash('md5').update(s).digest('hex');
fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'dist/index.html'), page);
console.log('page   ' + md5(page) + '  (' + page.length + ' chars)  → dist/index.html');
console.log('assets ' + md5(JSON.stringify(assets)) + '  (' + Object.keys(assets).length + ' files)');
