const a6NoteOf=n=>{n=String(n||'');const m=/^پرداخت قبلی \([^)]*\)(?: — (.*))?$/.exec(n);return m?(m[1]||''):n};
function a6Open__0(j){Promise.all([a6Meta(),ensurePos()]).catch(()=>{}).then(()=>{A6=a6From(j);A6.back=['list','queue','recep'].find(v=>{const el=$('view'+v[0].toUpperCase()+v.slice(1));return el&&!el.hidden})||'list';
  const pf=$('pfSheet');if(pf&&!pf.hidden)pf.hidden=true;show('arc6');a6Render();window.scrollTo(0,0)})}
/* a6Open layer 1 (was js/archive/016-arc9.js) */
function a6Open__1() { A9.pend = []; return a6Open__0.apply(this, arguments) }
/* a6Open layer 2 (was js/archive/017-arc10.js) */
function a6Open__2() { A6D = null; return a6Open__1.apply(this, arguments) }
/* a6Open layer 3 (was js/ui/052-m4.js) */
function a6Open__3(j) { const r = a6Open__2.apply(this, arguments); const key = M4A6 + ROLE + ':' + ((j && j.id) || 'new');
  setTimeout(async () => { try { const x = JSON.parse(localStorage.getItem(key) || 'null'); if (!x || !A6 || m4A6Key(A6) !== key) return; if (Date.now() - x.at > 7 * 864e5) { localStorage.removeItem(key); return }
    const up = j && j.updatedAt ? Date.parse(j.updatedAt) : 0; if (up && up > x.at) { localStorage.removeItem(key); return }
    const ok = await uxConfirm('پیش‌نویس ذخیره‌نشده‌ی این پرونده (' + (x.when || '') + ') روی این دستگاه پیدا شد. بازیابی شود؟ (انصراف = پیش‌نویس پاک شود)', 'بازیابی', false, 'اطلاعات موقت');
    if (!ok) { localStorage.removeItem(key); return } const s = x.s || {}; for (const k in s) { const v = s[k]; A6[k] = v && v.__set ? new Set(v.__set) : v } A6.dirty = true; a6Render(); toast('پیش‌نویس پرونده بازیابی شد؛ برای ثبت «ذخیره» را بزنید.') } catch (e) {} }, 900); return r }
/* a6Open layer 4 (was js/archive/117-m51a.js) */
function a6Open() { M51.told = {}; M51.key = ''; M51.res = null; const r = a6Open__3.apply(this, arguments); m51Later(1200); return r }

/* show (arc6 view): folded into show (js/core/001-perf1.js) */
/* reception: a clear entry in its own tiles */
{const _t=TILES.staff;TILES.staff=()=>{const L=_t(),i=L.findIndex(t=>t.k==='arch'),T={k:'arcp',c:'arch',l:'+ پرونده‌ی جا مانده',s:'ورود پرونده‌ی کاغذی بیماران قبلی',n:0,a6:1};if(i<0)L.push(T);else L.splice(i,0,T);return L}}

/* ---- render ---- */
function a6ListBtns__0(side){const out=[],seen={};A6CAT.filter(x=>x.s===side).forEach(x=>{const key=x.g||x.k;if(seen[key])return;seen[key]=1;
  const n=A6.lines.filter(l=>(A6C[l.k].g||l.k)===key).length;out.push(`<button type="button" class="chip a6b${n?' marked':''}" data-a6k="${key}" aria-pressed="${A6.op.has(key)}">${esc(x.g?A6G[x.g]:x.t)}${n?' ✓'+(n>1?fa(n):''):''}</button>`)});return out.join('')}
/* a6ListBtns layer 1 (was js/archive/007-arc8.js) */
function a6ListBtns__1(side) { const keep = A6CAT.slice(); try { const used = new Set((A6 && A6.lines || []).map(l => l.k)); for (let i = A6CAT.length - 1; i >= 0; i--) if (A6CAT[i].hid && !used.has(A6CAT[i].k)) A6CAT.splice(i, 1); return a6ListBtns__0.apply(this, arguments) } finally { A6CAT.length = 0; keep.forEach(x => A6CAT.push(x)) } }
/* a6ListBtns layer 2 (was js/archive/051-m2.js) */
function a6ListBtns__2() { if (!A6 || !A6.lines.some(l => l.ax)) return a6ListBtns__1.apply(this, arguments); const keep = A6.lines; A6.lines = keep.filter(l => !l.ax); try { return a6ListBtns__1.apply(this, arguments) } finally { A6.lines = keep } }
/* a6ListBtns layer 3 (was js/archive/051-m2.js) */
function a6ListBtns__3() { const o = m2Only(), N = o === 'i' ? M2_NO_I : o === 'p' ? M2_NO_P : null; if (!N) return a6ListBtns__2.apply(this, arguments);
  const was = A6CAT.map(x => x.hid); A6CAT.forEach(x => { if (N[x.k]) x.hid = 1 }); try { return a6ListBtns__2.apply(this, arguments) } finally { A6CAT.forEach((x, i) => { x.hid = was[i] }) } }
/* a6ListBtns layer 4 (was js/archive/082-m34.js) */
function a6ListBtns() { if (!A6) return a6ListBtns__3.apply(this, arguments); const keep = A6.lines, seen = new Set();
  A6.lines = keep.filter(l => { if (l.k !== 'imp' || l.ax) return true; const g = m34G(l); if (seen.has(g)) return false; seen.add(g); return true });
  try { return a6ListBtns__3.apply(this, arguments) } finally { A6.lines = keep } }
