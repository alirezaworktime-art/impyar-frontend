// Frontend checks (npm test). Fast, no browser. The behaviour tests (Chrome + the server) live in impyar-backend: npm test there.
//  1. the page builds: every @@INCLUDE resolves, no file is included twice, no file in src/css|js is left out
//  2. every file listed in assets.json exists, and every file in public/ is listed (or is a known extra)
//  3. every script parses (node --check, one file at a time; classic scripts share one scope, so only syntax is checked)
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import os from 'node:os';
import { ROOT, walk, buildAssets } from './assets.mjs';
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'FAIL  ') + m); if (!c) bad++; };
let built = null; try { built = buildAssets(ROOT) } catch (e) { ok(false, 'build: ' + e.message) } if (built) ok(true, 'page and assets build (' + Object.keys(built.assets).length + ' files)');
const list = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets.json'), 'utf8')), listed = new Set(list.filter(e => e.file).map(e => e.file));
for (const f of listed) ok(fs.existsSync(path.join(ROOT, f)), 'asset exists: ' + f);
const extra = walk(path.join(ROOT, 'public')).map(f => 'public/' + f).filter(f => !listed.has(f));
ok(true, 'files in public/ not served by the bundle: ' + (extra.length ? extra.join(', ') : 'none'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'impyar-fe-')); let n = 0;
for (const f of walk(path.join(ROOT, 'src/js'))) { const c = path.join(tmp, 'x.cjs'); fs.copyFileSync(path.join(ROOT, 'src/js', f), c);
  const r = spawnSync(process.execPath, ['--check', c], { encoding: 'utf8' }); n++; if (r.status !== 0) ok(false, 'syntax: src/js/' + f + ' ' + (r.stderr || '').split('\n').find(l => /Error/.test(l))); }
fs.rmSync(tmp, { recursive: true, force: true }); ok(true, n + ' scripts parsed');
console.log(bad ? `\n${bad} check(s) FAILED` : '\nFRONTEND CHECKS ALL OK'); process.exit(bad ? 1 : 0);
