// Frontend build: assembles the app page and the site files exactly as impyar-backend's bundle will contain them.
// usage: node tools/build.mjs [--out <dir>]   writes to dist/ (or <dir>):
//          index.html        the assembled page (for looking at)
//          site-assets.json  the ASSETS object, byte for byte as it goes into the bundle. impyar-backend reads only this
//                            output (its build: --site <dir>); it never imports frontend code.
//          site.json         version, md5 of the page and of site-assets.json, number of files, include order of src/index.html
//        and prints the md5s. The deployable bundle is built by impyar-backend (npm run build there).
//        node tools/build.mjs --write-ref [<file>]   builds in memory only and writes the md5s to <file> (default
//                            tools/build-ref.json): JSON { "page": md5, "assets": { "<path>": md5, ... } } ; an asset's md5 is
//                            the md5 of JSON.stringify of its { t, d, b, z } entry; key order = bundle order. Nothing in dist/.
//        node tools/build.mjs --check [<ref>]        builds in memory only and compares with <ref> (default tools/build-ref.json):
//                            <ref> is a ref file as above, or a previous build output dir (its index.html is the page; its
//                            build-ref.json, if present, gives the assets). Prints "same"/"DIFFERENT" per item and for the asset
//                            order. Exit 0 only when the page AND every asset were compared and are the same; exit 1 on any
//                            difference, a missing ref, or an INCOMPLETE ref (no asset md5s, e.g. a dir without build-ref.json):
//                            a check that compared no assets never passes. Nothing is written.
//        --check and --write-ref together are refused (exit 2), so a check can never rewrite its own ref.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { ROOT, INCLUDE, buildAssets } from './assets.mjs';
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : '') : null; };
const { page, assets } = buildAssets(ROOT), md5 = s => crypto.createHash('md5').update(s).digest('hex');
const DEFREF = path.join(ROOT, 'tools/build-ref.json'), wref = arg('--write-ref'), cref = arg('--check');
if (wref !== null && cref !== null) { console.error('usage: node tools/build.mjs [--out <dir>] | --write-ref [<file>] | --check [<ref>]   (not both: a check must not rewrite its ref)'); process.exit(2); }
if (wref !== null || cref !== null) {
  const cur = { page: md5(page), assets: Object.fromEntries(Object.entries(assets).map(([k, v]) => [k, md5(JSON.stringify(v))])) };
  if (wref !== null) { const f = wref ? path.resolve(wref) : DEFREF; fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify(cur, null, 1) + '\n'); console.log('ref    ' + cur.page + '  page + ' + Object.keys(cur.assets).length + ' assets → ' + f); process.exit(0); }
  const src = cref ? path.resolve(cref) : DEFREF; let ref;
  if (!fs.existsSync(src)) { console.log('DIFFERENT  no ref at ' + src + ' (make one: node tools/build.mjs --write-ref)'); process.exit(1); }
  if (fs.statSync(src).isDirectory()) { const p = path.join(src, 'index.html'), j = path.join(src, 'build-ref.json');
    ref = fs.existsSync(j) ? JSON.parse(fs.readFileSync(j, 'utf8')) : {};
    if (fs.existsSync(p)) ref.page = md5(fs.readFileSync(p)); }
  else ref = JSON.parse(fs.readFileSync(src, 'utf8'));
  let bad = 0, n = 0; const row = (same, what, a, b) => { n++; if (!same) bad++; console.log((same ? 'same      ' : 'DIFFERENT ') + what.padEnd(28) + ' build ' + a + '  ref ' + b); };
  if (ref.page) row(cur.page === ref.page, 'page', cur.page, ref.page); else { bad++; n++; console.log('DIFFERENT page                         ref has no page md5'); }
  const inc = !ref.assets || typeof ref.assets !== 'object' || Array.isArray(ref.assets);   // INCOMPLETE: no asset md5s to compare
  if (!inc) {
    for (const k of new Set([...Object.keys(ref.assets), ...Object.keys(cur.assets)])) row(cur.assets[k] === ref.assets[k], 'asset ' + k, cur.assets[k] || '(missing)', ref.assets[k] || '(missing)');
    const o1 = Object.keys(cur.assets).join(','), o2 = Object.keys(ref.assets).join(','); row(o1 === o2, 'asset order', md5(o1), md5(o2));
  } else console.log('INCOMPLETE assets                     ' + src + ' has no asset md5s: ' + Object.keys(cur.assets).length + ' assets NOT compared (add a build-ref.json there with --write-ref)');
  console.log('\n' + (bad ? 'DIFFERENT  ' + bad + ' of ' + n + ' items' + (inc ? ', assets not compared' : '') : inc ? 'INCOMPLETE  ' + n + ' item(s) same, ' + Object.keys(cur.assets).length + ' assets not compared' : 'same  all ' + n + ' items') + '  vs ' + src);
  process.exit(bad || inc ? 1 : 0);
}
const i = process.argv.indexOf('--out'), OUT = i > 0 && process.argv[i + 1] ? path.resolve(process.argv[i + 1]) : path.join(ROOT, 'dist');
const json = JSON.stringify(assets);
const includes = [...fs.readFileSync(path.join(ROOT, 'src/index.html'), 'utf8').matchAll(INCLUDE)].map(m => m[1]);
const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), page); fs.writeFileSync(path.join(OUT, 'site-assets.json'), json);
fs.writeFileSync(path.join(OUT, 'site.json'), JSON.stringify({ version, page: md5(page), assets: md5(json), files: Object.keys(assets).length, includes }, null, 1) + '\n');
const rel = f => path.relative(ROOT, path.join(OUT, f)).split(path.sep).join('/');
console.log('page   ' + md5(page) + '  (' + page.length + ' chars)  → ' + rel('index.html'));
console.log('assets ' + md5(json) + '  (' + Object.keys(assets).length + ' files)  → ' + rel('site-assets.json'));
