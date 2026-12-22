/* ---------- m16: paper files — editing never changes what was saved (owner, 2026-11-11): (1) «پایه ایمپلنت» sessions entered as separate rows (e.g. different tariffs on the same day) stay separate on reopening, and every row keeps its own saved tariff (before: rows of the same day + doctor were joined and one tariff of the brand group won → 6 × 30M); (2) All on X implants keep their saved tariff per base on reopening; a new or re-branded base takes the tariff of its kind ---------- */
const m16Pr = (p, t, ty) => { const s = p && p.tp && p.tp[t]; return s && s.ty === ty ? s.pr : m15Pr(ty) };
const m16Groups = (l, p) => { const o = {}; (l.teeth || []).forEach(t => { const ty = m15Ty(((l.imp || {})[t] || {}).b), pr = m16Pr(p, t, ty), k = ty + '|' + pr; (o[k] = o[k] || { ty, pr, T: [] }).T.push(t) }); return Object.values(o) };
/* fullArchImplantAmount: folded into fullArchImplantAmount (js/plan/063-m15.js) */
/* save: one line per kind + tariff */
/* api layer 42: folded into api (js/core/001-perf1.js) */
/* table + session panel by kind and tariff */
const m16Rows = l => { const p = m15Par(l); if (l.k === 'imp' && l.ax && p) return m16Groups(l, p).map(g => { const pr = m2Only() === 'p' ? 0 : g.pr, br = [...new Set(g.T.map(t => ((l.imp || {})[t] || {}).b).filter(Boolean))]; return { lab: 'پایه ایمپلنت All on X — ' + M15_TY[g.ty] + (br.length ? ' (' + br.join('، ') + ')' : '') + ' — ' + toothTxt(g.T), n: g.T.length, p: pr, a: g.T.length * pr } }); return m15Rows(l) };

