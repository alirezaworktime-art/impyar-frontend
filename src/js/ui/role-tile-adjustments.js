/* W2: deleting / bouncing a payment that a refund relies on asks first */
/* api layer 10: folded into api (js/core/001-perf1.js) */
/* M7: the payments tab checks the amount itself too (the form may be redrawn between typing and the click) */


/* ---------- ux6: (owner, 2026-11-04): duplicate / unused options removed ---------- */
var UX6={pay:{},mr:false};
/* (2) «⏱ حضور» only for a personal account; the manager keeps it (clinic internet setup lives in that sheet) */
function markSharedAccount(){try{document.body.classList.toggle('ux6nouser',!!ROLE&&!USERNAME&&ROLE!=='manager')}catch(e){}}
/* applyRole (ux6 (2)): folded into applyRole (js/core/001-perf1.js) */
/* (4) tiles: no «مالی بیماران» (= بایگانی), no reception «بازگشت بیماران»; «نوبت‌های داده‌شده» becomes the calendar tile;
   manager «داشبورد» + «گزارش‌های مدیریتی» in one tile */
{const _s=TILES.staff;TILES.staff=()=>_s().filter(t=>t.k!=='pay'&&t.k!=='wb').map(t=>t.k==='bkd'?Object.assign({},t,{l:'تقویم نوبت‌ها',s:'فهرست روزها، هفته و ماه'}):t)}
{const _c=TILES.consultant;TILES.consultant=()=>_c().filter(t=>t.k!=='pay')}
{const _m=TILES.manager;TILES.manager=()=>_m().filter(t=>t.k!=='mrep').map(t=>t.k==='dash'?Object.assign({},t,{l:'داشبورد و گزارش‌ها',s:'عملکرد کلینیک و گزارش‌های مدیریتی'}):t)}
try{TILE_HD.staff.bkd='تقویم نوبت‌ها'}catch(e){}
function renderDashboardReportSwitch(){const v=$('viewDash');if(!v||ROLE!=='manager')return;const hd=v.querySelector('.dhead');if(!hd)return;let s=$('ux6DSeg');
  if(!s){s=document.createElement('div');s.id='ux6DSeg';s.className='seg ux6dseg';s.setAttribute('role','group');s.setAttribute('aria-label','بخش');s.innerHTML='<button type="button" data-ux6d="0">داشبورد</button><button type="button" data-ux6d="1">گزارش‌های مدیریتی</button>';hd.after(s)}
  s.querySelectorAll('[data-ux6d]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.ux6d==='1')===UX6.mr)))}
__onReady(()=>{document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ux6d]');if(!b)return;UX6.mr=b.dataset.ux6d==='1';applyManagementReports();window.scrollTo(0,0)});
/* manager «صندوق و هزینه»: the debtors list is in «حسابداری کامل» and «گزارش‌های مدیریتی» */
(function(){const B=$('arBox');if(!B)return;new MutationObserver(()=>{B.querySelectorAll('h3.pf-h').forEach(h=>{if(/^بدهکاران \(پرداخت/.test(h.textContent.trim())){const n=h.nextElementSibling;if(n&&n.classList.contains('list'))n.remove();h.remove()}})}).observe(B,{childList:true})})();});
/* booking tiles: one time control — امروز | فردا | هفته | ماه; the calendar tile keeps فهرست | هفته | ماه + «تقویم کامل» */
const UX6_AT={surg:1,chk:1,unc:1,pros:1};
function renderBookingTimeSwitch(){if(ROLE!=='staff')return;const h=$('rAll')&&$('rAll').querySelector('.tilehd');if(!h)return;const a=h.querySelector('.acts');if(!a)return;
  if(UX6_AT[TILE]){const cv=a.querySelector('.fx2cv');if(!cv)return;const m=(FX2CV[TILE]||{}).m||'list',L=cv.querySelector('[data-fx2cv="list"]:not([data-ux6rad])');
    if(L)L.outerHTML='<button type="button" data-fx2cv="list" data-ux6rad="t">امروز</button><button type="button" data-fx2cv="list" data-ux6rad="f">فردا</button>';
    cv.querySelectorAll('[data-fx2cv]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ux6rad?(m==='list'&&RAD===b.dataset.ux6rad):b.dataset.fx2cv===m)))}
  if(TILE==='bkd'&&!a.querySelector('[data-ux6cal]'))a.insertAdjacentHTML('beforeend','<button class="btn sm ghost" type="button" data-gocal data-cmode="week" data-ux6cal="1">تقویم کامل</button>')}
__onReady(()=>{document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ux6rad]');if(!b||ROLE!=='staff')return;RAD=b.dataset.ux6rad;try{renderReceptionAppointments()}catch(x){}},true);
/* «طرح درمان دوباره» (appointment cards, follow-ups): straight to the plan doctor; the general «ارجاع به پزشک…» keeps the purpose picker */
window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-ux6plan][data-todoc]');if(!t)return;e.preventDefault();e.stopImmediatePropagation();sendToDoctor(t.dataset.todoc,t.dataset.tdn,t.dataset.tdp)},true);});
