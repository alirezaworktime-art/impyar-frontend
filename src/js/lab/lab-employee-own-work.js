/* ---------- m40 (owner, 2026-11-17): a plain lab employee (not supervisor, not reception) gets a cartable of his own work only: «برای من آمده», «نیمه‌تمام»,
   «تمام‌کرده‌ام». No side menu, no lists of other orders, no search over the lab, no money. The server enforces the same limits. ---------- */
(function(){
/* the state (M40), the tiles (M40T) and loadMyDoneLabSteps are in js/lab/lab-order-badges-and-notices.js */
const plain=isPlainLabWorker;
const load=loadMyDoneLabSteps;
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-m40tile],[data-m40old]');if(!t)return;
  if(t.dataset.m40old){load(0);return}
  M40.tile=t.dataset.m40tile;M36.q='';if(M40.tile==='m_done')load(M40.days);else renderLabPanel()});});
/* stay on the workbench; hide what is not his */

window.m40={plain,state:M40};
})();
