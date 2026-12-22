/* ---------- patch-walk: کاشی‌های پذیرش = فهرست‌ها؛ نوبت جراحی فقط با ارجاع؛ برگرداندن انصراف ---------- */
window.TASK_DONE = {};
/* a «نیامد» re-booking task belongs to the tile of its appointment kind */
const renoGrp = t => t.kind === 'reno' ? (AGRP.pr.includes(t.info) ? 'pros' : t.info === 'uncover' ? 'unc' : 'chk') : '';
const tOpenR = (g, h) => TASKS.filter(t => !t.done && renoGrp(t) === g && dDiff(t.due, tDay()) <= h).length;
/* reception «طرح درمان امروز»: only patients before/at consultation */
const rOwn = x => ['waiting', 'reviewing', 'consult', 'consulting'].includes(x.queue || '');
/* prosthesis tile: idle stages and late lab work (same rows the tile counts) */
function renderIdleProsthesisList() { const L = $('piList'); if (L && ROLE === 'staff') { const R = [];
  (QPIDLE || []).forEach(x => R.push({ name: x.name, phone: x.phone, why: x.stage === 'lab' ? `قالب گرفته شده؛ ${fa(x.days)} روز است سفارش لابراتوار ثبت نشده — به پزشک پروتز یادآوری کنید` : `${fa(x.days)} روز در مرحله‌ی «${esc(PSTN[x.stage] || x.stage)}» بدون نوبت`,
    act: (x.stage === 'lab' ? '' : `<button class="btn sm" type="button" data-pbook="${esc(x.id)}" data-pbn="${esc(x.name)}" data-pbp="${esc(x.phone || '')}" data-pbk="${PR_AK[x.stage] || 'tryin'}">تعیین نوبت ${esc(AKL[PR_AK[x.stage]] || '')}</button>`) + fileBtn(x.id, x.name, 'pros') }));
  (QLAB || []).forEach(l => R.push({ name: l.name, why: `کار لابراتوار ${fa(countDaysSince(l.due))} روز از موعد گذشته · ${esc(LST[l.st] || l.st)}`, act: fileBtn(l.plan, l.name, 'pros') }));
  L.dataset.n = R.length;
  L.innerHTML = R.length ? R.map(r => `<div class="item task kg-pr"><div class="row1"><div><div class="nm">${esc(r.name || '')}</div><div class="meta">${r.why}</div></div></div><div class="acts">${r.phone ? tel(r.phone) : ''}${r.act}</div></div>`).join('') : '<div class="empty">موردی نیست.</div>'; }
  /* psess (reception: today's prosthesis sessions) */try{renderTodayProsthesisSessions()}catch(e){}
  /* fix6a: «سفارش لاب ثبت نشده» on the prosthesis tile */try{renderMissingLabOrdersReception()}catch(e){} }
/* «برگرداندن انصراف» on a booking task that was closed by bookLost */
__onReady(()=>{document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('button[data-bkundo]'); if (!t || t.disabled) return; e.preventDefault(); e.stopImmediatePropagation();
  t.disabled = true; try { await api('bookUndo', { id: t.dataset.bkundo }); toast('انصراف برگردانده شد؛ بیمار دوباره در صف نوبت‌دهی است.'); pollQueue(true); } catch (err) { toast(err.message); } finally { t.disabled = false; } }, true);
/* after a referral from a card, refresh the open file / calendar too */
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('button[data-tosurg]'); if (!t) return; setTimeout(() => { try { if (PF && !$('pfSheet').hidden) refreshPatientFile(); } catch (x) { } try { if (!$('viewCal').hidden) loadCalendar(); } catch (x) { } }, 1200); });});
