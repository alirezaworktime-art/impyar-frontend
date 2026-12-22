// The site files for the server bundle. tools/build.mjs writes the returned ASSETS object to dist/site-assets.json; the
// backend's build puts that file, byte for byte, into the bundle at '@ASSETS' (it never imports this file). Keys and fields
// come out in the order recorded in assets.json, so the bundle stays byte-identical.
// Never change the order or the compression settings without a golden before/after.
//   buildPage(root)   → the app page: src/index.html with every @@INCLUDE css|js|html/<feature>/<file>@@ replaced by that file
//   buildAssets(root) → { page, assets } ; assets = { '<path>': { t, d, b, z } }
import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// every file below a folder, as paths relative to it with forward slashes (feature folders)
export const walk = (dir, pre = '') => fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name), pre + e.name + '/') : [pre + e.name]);
const br = s => zlib.brotliCompressSync(Buffer.from(s, 'utf8'), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_LGWIN]: 24, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: Buffer.byteLength(s) } }).toString('base64');
export const INCLUDE = /@@INCLUDE ((?:css|js|html)\/(?:[a-z0-9-]+\/)?[A-Za-z0-9._-]+)@@/g;
// Several files that belong to ONE <script>/<style> (or one stretch of markup) stand on lines of their own; the line breaks around them are layout only.
export const joinIncludes = tpl => tpl.replace(/(^|\n|>)\n?(@@INCLUDE (?:css|js)\/[^@\n]+@@(?:\n@@INCLUDE (?:css|js)\/[^@\n]+@@)+)\n?/g, (all, pre, list) => pre + list.replace(/\n/g, ''));
export function buildPage(root = ROOT) {
  const R = f => path.join(root, f);
  const tpl = fs.readFileSync(R('src/index.html'), 'utf8'); const used = new Set();
  const page = joinIncludes(tpl).replace(INCLUDE, (all, f) => { if (used.has(f)) throw new Error(f + ' is included twice'); used.add(f); return fs.readFileSync(R('src/' + f), 'utf8'); });
  for (const d of ['css', 'js', 'html']) if (fs.existsSync(R('src/' + d))) for (const f of walk(R('src/' + d))) if (!used.has(d + '/' + f)) throw new Error('src/' + d + '/' + f + ' is not included by index.html');
  if (/@@INCLUDE /.test(page)) throw new Error('an @@INCLUDE was not resolved');
  return page;
}
export function buildAssets(root = ROOT) {
  const R = f => path.join(root, f), page = buildPage(root), list = JSON.parse(fs.readFileSync(R('assets.json'), 'utf8'));
  const A = {}; for (const e of list) { const v = {};
    const d = e.alias || e.page ? page : e.b ? fs.readFileSync(R(e.file)).toString('base64') : fs.readFileSync(R(e.file), 'utf8');
    const src = e.alias ? list.find(x => x.path === e.alias) : e;
    for (const k of e.keys) v[k] = k === 't' ? e.type : k === 'd' ? d : k === 'b' ? (e.alias ? 0 : e.b) : k === 'z' ? br(d) : (() => { throw new Error('unknown asset field ' + k) })();
    if (e.alias && e.keys.includes('b')) v.b = src.b; A[e.path] = v; }
  return { page, assets: A };
}
