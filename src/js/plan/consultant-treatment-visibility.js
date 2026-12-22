/* ---------- m11: owner requests 2026-11-11 — (1) pontics on the surgery day always under the surgeon · (2) overdenture prosthesis 45,000,000 per jaw (consultant form + paper file) · (3) CBCT not green until chosen · (4) consultant sees only the treatments the doctor chose; «درمان‌های انتخاب نشده در طرح درمان» shows the rest · (5) uncover 500,000 × every implant, charged in the surgery part · (6) consultant: «برند و طرح: ارجاع به پذیرش» chosen by default · (8) All on X → ایرانی/کره‌ای/سوئیسی disabled (consultant, reception) · (9) PDF: «قیمت روکش‌ها به قیمت روز محاسبه خواهند شد.» under the prosthesis table · (10) consultant can set «فقط پایه ایمپلنت» / «فقط پروتز» · (11) paper file «بستن هیلینگ» = 0 for the patient ---------- */
/* 2 + 5 + 6: fill defaults on plans that are not confirmed yet */
const M11_UNC = 0, M11_UX = ['imp', 'aox', 'ovd'];
const getSettingsPrice = (k, d) => { try { return num(((SET.prices || {})[k] || {}).price) || d } catch (e) { return d } };
const isPlanUnconfirmed = r => !!r && !['confirmed', 'modified'].includes(r.status);
function fillConsultantPlanDefaults(r) { if (!isPlanUnconfirmed(r)) return; r.pay = r.pay || {};
  if (r.pay.unc === undefined || r.pay.unc === '') r.pay.unc = getSettingsPrice('arc_unc', M11_UNC);
  [r.s].concat(r.sx || []).forEach(S => { const o = S && S.ovd; if (o && !num(o.price)) o.price = fmtInput(getSettingsPrice('ovd', M11_OVD)) });
  if (ROLE === 'consultant' && r.brand === 'ref' && r.pay.blater === undefined) { r.pay.blater = 1; r.pay.plater = (r.alt && r.alt.mode !== 'none') ? 1 : 0 } }
let M11_SHOW = false;

/* 5: uncover in the surgery part of every implant row */
const calculateUncoveryFee = (r, x) => { try { if (!r || !r.pay || !M11_UX.includes(x.id)) return 0; const u = num(r.pay.unc); if (!u) return 0; const s = r.s && r.s[x.id]; return s ? qty(s, x) * u : 0 } catch (e) { return 0 } };
const formatImplantUncoverCost = (r, x) => { const v = calculateUncoveryFee(r, x); return v ? `آنکاوری (پارت جراحی): ${fa(qty(r.s[x.id], x))} × ${fa(num(r.pay.unc))} = ${fa(v)}` : '' };
/* 9 */

/* consultant: only the chosen treatments, with the «درمان‌های انتخاب نشده» button */
function updateUnselectedTreatments(init) { hideUnselectedTreatmentCards(init); /* the button is also in the bar */ try { updateUnselectedTreatmentsButton() } catch (e) { } }
/* hides the cards without a treatment (init: on opening) and writes the button that shows them; a plan with no treatment shows every card */
function hideUnselectedTreatmentCards(init) { if (ROLE !== 'consultant' || SURG || !F) return; const S = getActiveSections(), pv = { s: S, brand: 'ko', pay: {} }; const cards = [...document.querySelectorAll('#viewForm [data-sec]')]; if (!cards.length) return;
  const used = c => { try { return !!rowUsed(pv, SEC[c.dataset.sec]) } catch (e) { return true } };
  if (init) cards.forEach(c => c.classList.toggle('m11hide', !used(c)));
  else cards.forEach(c => { if (used(c)) c.classList.remove('m11hide') });
  const hid = cards.filter(c => c.classList.contains('m11hide')), any = cards.some(used);
  if (!any) { cards.forEach(c => c.classList.remove('m11hide')); const b0 = $('m11More'); if (b0) b0.remove(); return }
  const last = cards[cards.length - 1]; let b = $('m11More');
  if (!hid.length && !M11_SHOW) { if (b) b.remove(); return }
  if (!b) { last.insertAdjacentHTML('afterend', '<div class="btns" id="m11More"><button type="button" class="btn sm ghost" data-m11more="1"></button></div>'); b = $('m11More') }
  document.querySelectorAll('#viewForm .m11hide').forEach(c => c.classList.toggle('m11show', M11_SHOW));
  b.querySelector('button').textContent = M11_SHOW ? 'پنهان کردن درمان‌های انتخاب نشده' : 'درمان‌های انتخاب نشده در طرح درمان' }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-m11more]'); if (!t) return; e.preventDefault(); M11_SHOW = !M11_SHOW; updateUnselectedTreatments(false) });});
/* 10: consultant — «کامل / فقط پایه ایمپلنت / فقط پروتز» */
function renderTreatmentScopeChips() { if (ROLE !== 'consultant' || SURG || !F || !F.h) { const x = $('m11Mode'); if (x) x.remove(); return } let w = $('m11Mode'); const sn = $('staffNote');
  if (!w) { if (!sn) return; sn.insertAdjacentHTML('afterend', '<div class="chips m11mode" id="m11Mode"></div>'); w = $('m11Mode') }
  const m = F.h.iOnly ? 'i' : F.h.pOnly ? 'p' : '';
  w.innerHTML = '<span class="sgh">نوع درمان:</span>' + [['', 'کامل (ایمپلنت + پروتز)'], ['i', 'فقط پایه ایمپلنت'], ['p', 'فقط پروتز']].map(([k, l]) => `<button type="button" class="chip" data-m11m="${k}" aria-pressed="${k === m}">${l}</button>`).join('') }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-m11m]'); if (!t || !F || !F.h || ROLE !== 'consultant') return; e.preventDefault(); const m = t.dataset.m11m;
  F.h.iOnly = m === 'i' ? 1 : 0; F.h.pOnly = m === 'p' ? 1 : 0; if (m) F.h.oOnly = 0; touch(); try { applySingleTreatmentLayout() } catch (x) { } recalc(); renderTreatmentScopeChips(); try { renderPlanPatientSummary() } catch (x) { } });});
/* 8: All on X → only Italian */
const hasFullArchSelection = S => { try { const s = S && S.aox; return !!(s && (qty(s, SEC.aox) || chipSel(s))) } catch (e) { return false } };
const M11_NB = ['ir', 'ko', 'sw', 'rt'];
function lockBrandsForFullArch() { if (!['consultant', 'staff'].includes(ROLE) || SURG || !F) return; const bt = $('brandTotals'); if (!bt) return; const on = hasFullArchSelection(getActiveSections());
  M11_NB.forEach(k => bt.querySelectorAll(`[data-brand="${k}"]`).forEach(b => { b.disabled = on; b.classList.toggle('m11off', on); if (on) b.title = 'برای All on X فقط برند ایتالیایی'; else b.removeAttribute('title') })) }


