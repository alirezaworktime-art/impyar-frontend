// Frontend build: assembles the app page and the site files exactly as impyar-backend's bundle will contain them.
// usage: node tools/build.mjs [--out <dir>]   writes to dist/ (or <dir>):
//          index.html        the assembled page (for looking at)
//          site-assets.json  the ASSETS object, byte for byte as it goes into the bundle. impyar-backend reads only this
//                            output (its build: --site <dir>); it never imports frontend code.
//          site.json         version, md5 of the page and of site-assets.json, number of files, include order of src/index.html
//        and prints the md5s. The deployable bundle is built by impyar-backend (npm run build there).
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { ROOT, INCLUDE, buildAssets } from './assets.mjs';
const i = process.argv.indexOf('--out'), OUT = i > 0 && process.argv[i + 1] ? path.resolve(process.argv[i + 1]) : path.join(ROOT, 'dist');
const { page, assets } = buildAssets(ROOT), md5 = s => crypto.createHash('md5').update(s).digest('hex'), json = JSON.stringify(assets);
const includes = [...fs.readFileSync(path.join(ROOT, 'src/index.html'), 'utf8').matchAll(INCLUDE)].map(m => m[1]);
const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), page); fs.writeFileSync(path.join(OUT, 'site-assets.json'), json);
fs.writeFileSync(path.join(OUT, 'site.json'), JSON.stringify({ version, page: md5(page), assets: md5(json), files: Object.keys(assets).length, includes }, null, 1) + '\n');
const rel = f => path.relative(ROOT, path.join(OUT, f)).split(path.sep).join('/');
console.log('page   ' + md5(page) + '  (' + page.length + ' chars)  → ' + rel('index.html'));
console.log('assets ' + md5(json) + '  (' + Object.keys(assets).length + ' files)  → ' + rel('site-assets.json'));
