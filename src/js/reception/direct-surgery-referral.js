/* ---------- m46a (owner, 2026-11-17): (1) reception — a confirmed patient waiting for a surgery appointment («نوبت جراحی» in the work list) can be sent
   straight to the surgery cartable, without booking an appointment: «ارجاع مستقیم به جراحی». The usual checks of the referral stay (payment gate,
   «plan not chosen yet» and «brand not chosen yet» sheets). (2) surgery sheet and patient file — the implant brand of the patient is written at the
   top of the plan summary (with the special teeth of other brands), so the surgeon sees it. ---------- */
(function(){
/* ---- (1) direct referral ---- */
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button[data-m46]');if(!t||t.dataset.m46ok||t.disabled)return;e.preventDefault();e.stopImmediatePropagation();
  askInDialog({title:'ارجاع مستقیم به جراحی',msg:`${t.dataset.m46n||'این بیمار'} همین حالا، بدون ثبت نوبت، به کارتابل جراحی فرستاده شود؟ اگر برند یا طرح بیمار هنوز انتخاب نشده یا پرداخت پارت جراحی کامل نیست، همان‌جا پرسیده می‌شود.`,ok:'بله، بفرست',cancel:'نه'}).then(y=>{if(!y||!t.isConnected)return;t.dataset.m46ok='1';t.click();setTimeout(()=>{try{delete t.dataset.m46ok}catch(x){}},0)})},true);});
/* a patient whose brand the consultant left to reception: the refusal opens «تعیین تکلیف مالی», where the brand is asked */
/* api layer 57: folded into api (js/core/001-perf1.js) */
/* ---- (2) the brand of the patient ---- */
const brandLine=implantBrandLineHtml; /* moved next to renderPatientFile in js/core/001-perf1.js */
/* renderSurgeryDay (the brand line on the surgery-day plan): folded into renderSurgeryDay (js/core/001-perf1.js) */
window.m46a={brandLine};
})();
