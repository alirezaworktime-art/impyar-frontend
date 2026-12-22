/* ---------- m9: (1) VIP/GBR/CGF quadrants and sinus «راست/چپ» back to the chart's view: patient's right on the LEFT of the screen (q1 reverted) · (2) surgery day «قلم پزشک»: one doctor row at the top of the treatments, tap the doctor, then tap teeth/areas on the chart → that unit is his/hers (badge with his initial); the per-section assistant menu, «+» second assistant and the separate «پزشک هر دندان» row are gone. Implants / All on X / overdenture / subperiosteal stay with the surgeon ---------- */
const M9C = ['#0f766e', '#b45309', '#7c3aed', '#be123c', '#1d4ed8', '#4d7c0f', '#0e7490'];
const listDoctorPenNames = () => listSurgeryDoctorNames();
const getDoctorColour = n => { const i = listDoctorPenNames().indexOf(n); return M9C[(i < 0 ? 6 : i) % M9C.length] };
const getDoctorInitial = n => (String(n || '').replace(/^(دکتر|د\.)\s*/, '').trim()[0] || '?');
const isDoctorPenSection = id => !!(SURG && !SURG.arc && !SOLO.includes(id) && SEC[id]);
const getSectionDoctor = id => SURG.sa[id] || SURG.asst || '';
const getToothDoctor = (id, k) => (((SURG.pl9st || {})[id] || {})[k]) || getSectionDoctor(id);
const getActivePenDoctor = () => SURG.m9pen || SURG.asst || '';
function assignToothDoctor(id, k, who) { const a1 = getSectionDoctor(id); SURG.pl9st = SURG.pl9st || {}; const m = SURG.pl9st[id] = SURG.pl9st[id] || {}; if (!who || who === a1) delete m[k]; else m[k] = who; SURG.st = SURG.st || {}; SURG.st[id] = m }
const isSurgeryUnitSelected = (id, k) => { const s = SURG && SURG.s && SURG.s[id]; return !!(s && ((s.sel && s.sel[k]) || (s.isel && s.isel[k]))) };
/* no per-section assistant menu / «+» on the surgery day */

/* the separate «پزشک هر دندان» row → one short line «کدام پزشک کدام دندان» */

/* badge on every chosen tooth / area */

/* the pen row on top of the open treatments */
function renderDoctorPenBar() { const box = $('surgSecs'); if (!box || !SURG) return; const old = $('m9Pen'); if (old) old.remove(); if (SURG.arc || !SURG.asst) return;
  const any = SURG_SECS().some(x => SURG.openSecs && SURG.openSecs.has(x.id) && isDoctorPenSection(x.id)); if (!any) return; const p = getActivePenDoctor();
  box.insertAdjacentHTML('afterbegin', `<div class="m9pen" id="m9Pen"><small>قلم پزشک: پزشک را بزنید، بعد دندان‌ها/ناحیه‌هایی را که او انجام داد روی نمودار بزنید (پیش‌فرض: ${esc(SURG.asst)})</small><div class="chips">${listDoctorPenNames().map(n => `<button type="button" class="chip" data-m9pen="${esc(n)}" style="--c:${getDoctorColour(n)}" aria-pressed="${n === p}"><i></i>${esc(n)}</button>`).join('')}</div></div>`) }

__onReady(()=>{document.addEventListener('click', e => { if (!SURG) return; const t = e.target.closest && e.target.closest('button'); if (!t) return;
  if (t.dataset.m9pen) { e.preventDefault(); e.stopImmediatePropagation(); SURG.m9pen = t.dataset.m9pen; document.querySelectorAll('[data-m9pen]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m9pen === SURG.m9pen))); return }
  if (!t.closest('#surgSecs') || t.disabled) return; const id = t.dataset.sid || t.dataset.isid, k = t.dataset.k || t.dataset.ik; if (!id || !k || !isDoctorPenSection(id)) return; const pen = getActivePenDoctor(); if (!pen) return;
  if (isSurgeryUnitSelected(id, k) && getToothDoctor(id, k) !== pen) { e.preventDefault(); e.stopImmediatePropagation(); assignToothDoctor(id, k, pen); SURG.dirty = true; refreshPlanSection(id); return }
  setTimeout(() => { try { if (!SURG) return; if (isSurgeryUnitSelected(id, k)) assignToothDoctor(id, k, pen); else assignToothDoctor(id, k, ''); refreshPlanSection(id) } catch (x) { } }, 0) }, true);});
