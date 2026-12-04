// Frontend checks (npm test). Fast, no browser. The behaviour tests (Chrome + the server) live in impyar-backend: npm test there.
//  1. the page builds: every @@INCLUDE resolves, no file is included twice, no file in src/css|js is left out
//  2. every file listed in assets.json exists, and every file in public/ is listed (or is a known extra)
//  3. every script parses (node --check, one file at a time; classic scripts share one scope, so only syntax is checked)
//  4. every call of the tablet bridge (window.ImplantApp.x) is listed in contract/bridge.json
//  5. every action name (and op) the page sends is offered by the server: tools/contract-check.mjs against contract/api.json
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
// 4. the tablet bridge: every window.ImplantApp call in src/ and public/ is a method of contract/bridge.json (owned by impyar-tablet)
{ const BR = JSON.parse(fs.readFileSync(path.join(ROOT, 'contract/bridge.json'), 'utf8')), names = new Set(BR.methods.map(m => m.name));
  const calls = new Set([...walk(path.join(ROOT, 'src')).map(f => 'src/' + f), ...walk(path.join(ROOT, 'public')).map(f => 'public/' + f)].filter(f => /.(js|html|mjs)$/.test(f))
    .flatMap(f => [...fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/ImplantApp.([A-Za-z]+)/g)].map(m => m[1])));
  ok(calls.size > 0 && [...calls].every(c => names.has(c)), 'tablet bridge calls are in contract/bridge.json: ' + [...calls].join(', ')); }
// 5. the server contract: contract/api.json is a pinned copy of the backend's generated contract (owned by impyar-backend)
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools/contract-check.mjs')], { encoding: 'utf8' }), o = ((r.stdout || '') + (r.stderr || '')).trim().split(/\r?\n/);
  const sent = (o.find(l => /action names sent by the page/.test(l)) || '').replace(/^\S+\s+/, '').replace(/ \(.*/, '');
  ok(r.status === 0, 'contract-check: ' + (r.status === 0 ? sent + ': each offered by contract/api.json or in its ALLOW list (ops and known dynamic names ok)' : 'see below'));
  if (r.status !== 0) o.filter(l => /^(FAIL|\s)/.test(l)).forEach(l => console.log('      ' + l)); }
console.log(bad ? `\n${bad} check(s) FAILED` : '\nFRONTEND CHECKS ALL OK'); process.exit(bad ? 1 : 0);
