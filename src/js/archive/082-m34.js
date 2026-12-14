
/* ---------- m34 (owner, 2026-11-16): paper files — «پایه ایمپلنت»: «جدید / کاشت مجدد اول / کاشت مجدد دوم» are three independent tabs of one session
   (each tab = its own line: teeth, brand/size, tariff, date, doctor); a new tab takes date and doctor from the tab it was opened from.
   Lines of one session share l.grp (kept on the server). ---------- */
const m34G = l => l.grp || l.id;
const m34Sib = l => A6.lines.filter(x => x.k === 'imp' && !x.ax && m34G(x) === m34G(l));
let M34A = {}; /* active tab per group */
const m34Act = l => { const g = m34G(l), sib = m34Sib(l); let a = M34A[g]; if (a == null || !sib.some(x => (+x.ri || 0) === a)) a = +(sib[0] || l).ri || 0; return a };
__onReady(()=>{window.addEventListener('click', e => { const t = e.target && e.target.closest && e.target.closest('[data-m34ri]'); if (!t || !A6) return; const l = a6L(t.dataset.l); if (!l || l.k !== 'imp') return;
  e.preventDefault(); e.stopImmediatePropagation(); const v = +t.dataset.m34ri, g = m34G(l), sib = m34Sib(l);
  let x = sib.find(s => (+s.ri || 0) === v);
  if (!x) { const cur = sib.find(s => (+s.ri || 0) === m34Act(l)) || l;
    if (sib.length === 1 && !(cur.teeth || []).length) { cur.ri = v; x = cur }   /* an empty session just changes its kind */
    else { x = a6NewLine('imp'); A6.lines.splice(A6.lines.indexOf(x), 1); A6.lines.splice(A6.lines.indexOf(sib[sib.length - 1]) + 1, 0, x);
      Object.assign(x, { ri: v, grp: g, day: cur.day || '', dayJ: cur.dayJ || '', doc: cur.doc || '', teeth: [], imp: {}, n: 0, b: '' }); x.price = v ? 0 : (A6C.imp.p(x) || 0);
      if (!l.grp) sib.forEach(s => { s.grp = g }) } }
  M34A[g] = v; A6.dirty = true; const sc = window.scrollY; a6Render(); window.scrollTo(0, sc); try { a6MoneyLite() } catch (x2) {} }, true);});
/* deleting the shown tab: show another tab of the same session */
{ const _r = a6Render; a6Render = function () { try { if (A6) for (const g of Object.keys(M34A)) { const sib = A6.lines.filter(x => x.k === 'imp' && m34G(x) === g); if (!sib.length) delete M34A[g] } } catch (e) {} return _r.apply(this, arguments) } }
/* every line keeps its group on the way to the server */
{ const _a = api; api = function (action, payload) { try { if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) (payload.arc.lines || []).forEach(x => { if (x.k !== 'imp') return; const l = A6.lines.find(y => y.id === x.id); if (l && l.grp) x.grp = l.grp }) } catch (e) {} return _a.apply(this, arguments) } }
/* the side list counts sessions, not tabs */

