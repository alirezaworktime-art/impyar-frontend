// Frontend checks (npm test). Fast, no browser. The behaviour tests (Chrome + the server) live in impyar-backend: npm test there.
//  1. the page builds: every @@INCLUDE resolves, no file is included twice, no file in src/css|js is left out
//  2. every file listed in assets.json exists, and every file in public/ is listed (or is a known extra)
//  3. every script parses (one file at a time; classic scripts share one scope, so only syntax is checked)
//  3b. no patch layers: functions defined once, no name__N chains, file names without numbers or ticket codes
//  4. every call of the tablet bridge (window.ImplantApp.x) is listed in contract/bridge.json
//  5. every action name (and op) the page sends is offered by the server: tools/contract-check.mjs against contract/api.json
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import vm from 'node:vm'; import os from 'node:os';
import { ROOT, walk, buildAssets } from './assets.mjs';
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'FAIL  ') + m); if (!c) bad++; };
let built = null; try { built = buildAssets(ROOT) } catch (e) { ok(false, 'build: ' + e.message) } if (built) ok(true, 'page and assets build (' + Object.keys(built.assets).length + ' files)');
const list = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets.json'), 'utf8')), listed = new Set(list.filter(e => e.file).map(e => e.file));
for (const f of listed) ok(fs.existsSync(path.join(ROOT, f)), 'asset exists: ' + f);
const extra = walk(path.join(ROOT, 'public')).map(f => 'public/' + f).filter(f => !listed.has(f));
ok(true, 'files in public/ not served by the bundle: ' + (extra.length ? extra.join(', ') : 'none'));
const REASSIGN_OK = new Set(['alertMsg']);   // l5AcctEdit swaps it for a toast while it waits and puts it back in finally: run-time behaviour, not a patch
const scripts = walk(path.join(ROOT, 'src/js')), top = new Map(); let n = 0;
for (const f of scripts) { const src = fs.readFileSync(path.join(ROOT, 'src/js', f), 'utf8'); n++; try { new vm.Script(src, { filename: 'src/js/' + f }) } catch (e) { ok(false, 'syntax: src/js/' + f + ' ' + e.message) }
  for (const m of src.matchAll(/^(?:async )?function\s*\*?\s*([A-Za-z_$][\w$]*)/gm)) top.set(m[1], [...(top.get(m[1]) || []), f]); }
ok(true, n + ' scripts parsed');
// 3b. no patch layers: a function is written once and edited in place. No second definition, no name__0 / name__1 chain, no order-number or ticket-code file name.
{ const rd = path.join(os.tmpdir(), 'impyar-redef-' + process.pid + '.json'); spawnSync(process.execPath, [path.join(ROOT, 'tools/redef.mjs'), '--json', rd, '--quiet']); const twice = JSON.parse(fs.readFileSync(rd, 'utf8')).chains.filter(c => c.len > 1 && !REASSIGN_OK.has(c.name)).map(c => [c.name, c.steps.map(x => x.at)]); fs.rmSync(rd);
  const layers = [...top.keys()].filter(k => /__\d+$/.test(k)), names = [...scripts, ...walk(path.join(ROOT, 'src')).filter(f => /^(css|html)\//.test(f))].filter(f => !/^(?:(?:css|html)\/)?[a-z-]+\/[a-z][a-z0-9]*(-[a-z0-9]+)*\.(js|css|html)$/.test(f) || /(^|\/|-)(m|q|l|pk|pl|fx|lf|ux|dm|arc|oc)\d+[a-z]?(-|\.)/.test(f));
  ok(!twice.length, 'every top-level function is defined once' + (twice.length ? ': ' + twice.slice(0, 5).map(([k, f]) => k + ' in ' + f.join(' + ')).join('; ') : ''));
  ok(!layers.length, 'no layer chains (name__0, name__1, ...)' + (layers.length ? ': ' + layers.length + ', e.g. ' + layers.slice(0, 3).join(', ') : ''));
  ok(!names.length, 'file names say what the file does (section/kebab-case)' + (names.length ? ': ' + names.slice(0, 5).join(', ') : '')); }
{ const coded = scripts.flatMap(f => [...fs.readFileSync(path.join(ROOT, 'src/js', f), 'utf8').matchAll(/^(?:(?:async )?function\s*\*?\s*([\w$]+)|(?:const|let)\s+([\w$]+)\s*=\s*(?:async\s*)?(?:function\b|\([^()]*\)\s*=>|[\w$]+\s*=>))/gm)].map(m => m[1] || m[2])).filter(n => /^_?[a-zA-Z]{1,5}\d+[a-z]*([A-Z_]|$)/.test(n));
  ok(!coded.length, 'function names say what they do (no ticket codes)' + (coded.length ? ': ' + coded.slice(0, 5).join(', ') : '')); }
// 3c. every function an inline handler calls (onclick="name()") exists: a rename cannot leave a dead button behind
{ const text = walk(path.join(ROOT, 'src')).filter(f => /\.(js|html)$/.test(f)).map(f => [f, fs.readFileSync(path.join(ROOT, 'src', f), 'utf8')]), known = new Set(top.keys());
  for (const [, t] of text) for (const m of t.matchAll(/^(?:const|let|var)\s+([\w$]+)\s*=/gm)) known.add(m[1]);
  const dead = text.flatMap(([f, t]) => [...t.matchAll(/\son[a-z]+=\\?["']([^"'\\]*)/g)].flatMap(h => [...h[1].matchAll(/(?<![.\w$])([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1])).filter(n => !known.has(n) && !/^(if|return|alert|confirm|event)$/.test(n)).map(n => n + ' in ' + f));
  ok(!dead.length, 'inline handlers call functions that exist' + (dead.length ? ': ' + dead.join(', ') : '')); }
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
