/* ---------- m55a (owner, 2026-11-18): «موارد خاص» of the implant row in the plan form — the doctor picks the kind of implant from a list:
   روت، اشترومن، زایگوما، نازال، تریگوئید (diameter and length stay). Each special implant is priced with its own tariff and the other implants of
   the row with the plan's brand: روت and اشترومن with the Root / Swiss tariff of the implant row (m43a), زایگوما / نازال / تریگوئید with their own
   tariffs (settings «پایه ایمپلنت · زایگوما / نازال / تریگوئید»; empty = the All on X tariff of the same kind). The three tariffs are stored in
   the plan (imp.ip.spz / spn / spt) and can be changed for one patient in the box. Approved plans keep their price (same rule as m43a). ---------- */
const M55_T = [['روت', 'rt'], ['اشترومن', 'sw'], ['زایگوما', 'z'], ['نازال', 'n'], ['تریگوئید', 't']];
const M55_ZN = { z: 'زایگوما', n: 'نازال', t: 'تریگوئید' }, M55_PK = { z: 'aox_z', n: 'aox_n', t: 'aox_t' };
const getSpecialImplantKind = b => { b = String(b || ''); return /زایگوما|zygoma/i.test(b) ? 'z' : /نازال|nasal/i.test(b) ? 'n' : /تریگوئید|پتریگوئید|pteryg/i.test(b) ? 't' : /root|روت/i.test(b) ? 'rt' : /stra?uman|اشترومن|استرومن/i.test(b) ? 'sw' : '' };
const getDefaultSpecialImplantPrice = k => { const P = (SET && SET.prices) || {}; return fmtInput((P['sp_' + k] || {}).price || (P[M55_PK[k]] || {}).price || (((P.imp || {}).bp || {}).it) || '') };
/* {n, by:{z:n}, sum} — the zygoma / nasal / pterygoid rows that change the price (one per selected tooth; the first known row of a tooth counts) */
function specialImplantPriceMix(s) { const o = { n: 0, by: {}, sum: 0 }; try { if (!s || !s.ip || !s.ip.m43) return o; const seen = {};
  (s.sp || []).forEach(r => { if (!r || !r.k || !isTooth(r.k) || !s.sel || !s.sel[r.k] || seen[r.k]) return; const ty = getSpecialImplantKind(r.b); if (!ty) return;
    if (ty === 'rt' || ty === 'sw') { if (num(s.bp[ty])) seen[r.k] = 1; return }
    const p = num(s.ip['sp' + ty]); if (!p) return; seen[r.k] = 1; o.n++; o.by[ty] = (o.by[ty] || 0) + 1; o.sum += p }) } catch (e) { } return o }
const listSpecialImplantPriceParts = (s, rt) => { const L = []; try { const GN = g => { const b = BRANDS.find(x => x.k === g); return b ? b.n : g };
  Object.keys((rt.m43 || {}).by || {}).forEach(g => L.push(`${GN(g)} ${fa(rt.m43.by[g])} × ${fa(num(s.bp[g]))}`));
  Object.keys((rt.m55 || {}).by || {}).forEach(k => L.push(`${M55_ZN[k]} ${fa(rt.m55.by[k])} × ${fa(num(s.ip['sp' + k]))}`)) } catch (e) { } return L };
__onReady(()=>{document.addEventListener('change', e => { const i = e.target; if (!i || !i.matches || !i.matches('select[data-sp][data-spf="b"],select[data-sp][data-spf="k"]')) return; setTimeout(() => { try { const z = ['z', 'n', 't'], s = getActiveSections().imp, had = !!document.querySelector('[data-sec="imp"] .m55p'), need = (s.sp || []).some(r => z.includes(getSpecialImplantKind(r.b)));
  if (had !== need || need) refreshPlanSection('imp'); else recalc() } catch (x) { } }, 0) });
document.addEventListener('input', e => { const i = e.target; if (!i || !i.dataset || !i.dataset.m55p) return; try { const s = getActiveSections().imp; s.ip['sp' + i.dataset.m55p] = i.value; touch(); recalc() } catch (x) { } });});
/* surgery day: an implant placed on a tooth that the plan marks as زایگوما / نازال / تریگوئید is priced with that tariff (not the brand of the fixture),
   so the surgery amount equals the plan and no false difference is made */

