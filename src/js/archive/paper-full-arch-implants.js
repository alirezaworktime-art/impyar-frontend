/* ---------- m2: (marker) ---------- */
/* ---------- m2: paper files — «All on X» and «اوردنچر» get the tooth chart with brand + size per base (same window as «پایه ایمپلنت») and two prices: implants (per brand group, like «پایه ایمپلنت») + prosthesis (All on X: per base; overdenture: per jaw). The implants travel as a hidden companion «پایه ایمپلنت» line (id = parent id + 'x'), so stock, implant sessions and doctors' shares work as before. Under the patient details: «کامل / فقط ایمپلنت / فقط پروتز» with the rules of the main form. ---------- */
const M2_AX = { aox: 1, ovd: 1 };
const M2_ONLY = { '': 'کامل (ایمپلنت و پروتز)', i: 'فقط ایمپلنت', p: 'فقط پروتز (ایمپلنت در جای دیگر)' };
const M2_NO_I = { pros: 1, crw: 1, tmp: 1 };   /* «فقط ایمپلنت»: no prosthesis work */
const M2_NO_P = { ext: 1, ext2: 1, ext3: 1, imp: 1, gbr1: 1, gbr2: 1, gbr3: 1, gbr4: 1, sino1: 1, sino2: 1, sinc1: 1, sinc2: 1, alv1: 1, alv2: 1, alv3: 1, hard1: 1, hard2: 1, hard3: 1, tn1: 1, tn2: 1, tn3: 1, sgd: 1, sub: 1, vip: 1, ram: 1, unc: 1, fgg: 1, reimp: 1 }; /* «فقط پروتز»: no surgery */
const M2_ST_I = ['sut', 'unc', 'impw'], M2_ST_P0 = ['sut', 'unc', 'impw'];
const m2Cid = p => String(p.id).slice(0, 30) + 'x';
const m2Only = () => (A6 && A6.only) || '';
const m2Units = l => !l.teeth || !l.teeth.length ? num(l.n) : l.k === 'ovd' ? (new Set(l.teeth.map(t => t.slice(0, 1))).size || 1) : l.teeth.length;
const m2ImpAmt = l => m2Only() === 'p' ? 0 : arbAmt(Object.assign({}, l, { k: 'imp' }));
try { A6C.aox.m = 't'; A6C.ovd.m = 't'; A6C.aox.u = 'پایه'; A6C.ovd.u = 'فک' } catch (e) {}
/* keep the companions in setConfirmStep with their parent (same teeth / imp / gp objects) */
function syncFullArchImplantLines() { if (!A6) return; const S = A6, only = m2Only();
  S.lines = S.lines.filter(l => !(l.ax && !S.lines.some(p => p.id === l.ax && M2_AX[p.k])));
  for (const p of S.lines.filter(l => M2_AX[l.k])) { p.imp = p.imp || {}; p.gp = p.gp || {};
    if (p.teeth && p.teeth.length) p.n = m2Units(p);
    if (only === 'i') { if (!p.m2i) { p.pp = num(p.price); p.m2i = 1 } p.price = 0 } else if (p.m2i) { p.price = p.pp || A6C[p.k].p(p) || 0; delete p.pp; delete p.m2i }
    let c = S.lines.find(l => l.ax === p.id);
    if (only === 'p' || !p.teeth || !p.teeth.length) { if (c) S.lines = S.lines.filter(l => l !== c); continue }
    if (!c) { c = { id: m2Cid(p), k: 'imp', ax: p.id, ri: 0, txt: '', b: '' }; S.lines.push(c) }
    Object.assign(c, { day: p.day, dayJ: p.dayJ, doc: p.doc, sut: p.sut, teeth: p.teeth, imp: p.imp, gp: p.gp, fp: p.fp, n: p.teeth.length, price: 0 }); } }
/* renderPaperFile layer (syncFullArchImplantLines, «نوع درمان بیمار» chips): folded into renderPaperFile (js/core/001-perf1.js) */
/* the treatment list: rules of the chosen kind */


/* stage choices */

/* the «پایه ایمپلنت» panel never shows the companions */


function updateFullArchTotals() { if (!A6) return; for (const l of A6.lines.filter(x => M2_AX[x.k])) { const o = m2Only(), i = m2ImpAmt(l), p = o === 'i' ? 0 : a6Amt(l);
  const s = (k, v) => { const e = document.querySelector(`[data-${k}="${l.id}"]`); if (e) e.textContent = fa(v) }; s('m2ia', i); s('m2pa', p); s('m2ta', i + p) } }
__onReady(()=>{document.addEventListener('input', () => { try { if (A6 && !$('viewArc6').hidden) updateFullArchTotals() } catch (e) {} });
/* teeth: brand + size window (not for «فقط پروتز»), chips of the kind */
window.addEventListener('click', e => { const t = e.target && e.target.closest && e.target.closest('button'); if (!t || !A6) return; const d = t.dataset;
  if (d.m2only !== undefined) { e.preventDefault(); A6.only = d.m2only; A6.dirty = true; syncFullArchImplantLines(); const sc = window.scrollY; renderPaperFile(); window.scrollTo(0, sc); return }
  if (d.a6t || d.arbt) { const l = a6L(d.l); if (!l || !M2_AX[l.k]) return; if (m2Only() === 'p') { if (d.arbt) { e.preventDefault(); e.stopImmediatePropagation() } return } e.preventDefault(); e.stopImmediatePropagation(); openImplantToothPicker(l, d.a6t || d.arbt) } }, true);});
/* save: rules of the kind; every base has brand and size (unless «فقط پروتز») */
/* api layer 36: folded into api (js/core/001-perf1.js) */
/* ---- «فیل اولیه» (owner 2026-11-10): per tooth, in the brand / size window of «پایه ایمپلنت», All on X and overdenture; its tariff is a box of the session (default = the brand tariff) ---- */
const m3F = (l, t) => !!(((l && l.imp) || {})[t] || {}).f;
const m3Nf = l => (l.teeth || []).filter(t => m3F(l, t)).length;
__onReady(()=>{document.addEventListener('pointerdown', e => { const b = e.target && e.target.closest && e.target.closest('[data-m3f]'); if (!b || !ARB.p) return; e.preventDefault(); ARB.p.f = b.dataset.m3f === '1'; b.closest('.chips').querySelectorAll('[data-m3f]').forEach(x => x.setAttribute('aria-pressed', String(x === b))) }, true);
document.addEventListener('keydown', e => { const b = e.target && e.target.closest && e.target.closest('[data-m3f]'); if (!b || !ARB.p || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); ARB.p.f = b.dataset.m3f === '1'; b.closest('.chips').querySelectorAll('[data-m3f]').forEach(x => x.setAttribute('aria-pressed', String(x === b))) }, true);
document.addEventListener('input', e => { const i = e.target; if (!i || !i.dataset || !i.dataset.m3fp || !A6) return; const l = a6L(i.dataset.m3fp); if (!l) return; const raw = toEn(i.value).replace(/[^\d]/g, ''); l.fp = raw === '' ? '' : Number(raw); i.value = raw === '' ? '' : +raw === 0 ? '0' : fmtInput(i.value); A6.dirty = true;
  try { syncFullArchImplantLines() } catch (x) {} const a = document.querySelector(`[data-arbamt="${l.id}"]`); if (a) a.textContent = fa(arbAmt(l)); try { updateFullArchTotals() } catch (x) {} try { refreshPaperFileMoney() } catch (x) {} });});
/* file box and PDF */
/* api layer 37: folded into api (js/core/001-perf1.js) */
