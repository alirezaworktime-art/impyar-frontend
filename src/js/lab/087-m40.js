/* ---------- m40 (owner, 2026-11-17): a plain lab employee (not supervisor, not reception) gets a cartable of his own work only: «برای من آمده», «نیمه‌تمام»,
   «تمام‌کرده‌ام». No side menu, no lists of other orders, no search over the lab, no money. The server enforces the same limits. ---------- */
(function(){
/* M40 (state), T (now M40T), load (now m40Load), doneCard (now m40DoneCard): moved to js/core/001-perf1.js, shared with the folded l6BenchHTML / renderLab */
const plain=m40Plain;
const load=m40Load;
/* l6BenchHTML layer: folded into l6BenchHTML (js/core/001-perf1.js) */
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-m40tile],[data-m40old]');if(!t)return;
  if(t.dataset.m40old){load(0);return}
  M40.tile=t.dataset.m40tile;M36.q='';if(M40.tile==='m_done')load(M40.days);else renderLab()});});
/* stay on the workbench; hide what is not his */

/* renderLab layer: folded into renderLab (js/core/001-perf1.js) */
window.m40={plain,state:M40};
})();
