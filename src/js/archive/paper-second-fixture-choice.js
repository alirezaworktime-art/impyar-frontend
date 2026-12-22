/* ---------- m44b (owner, 2026-11-17): paper files — a tooth marked «فیل اولیه» can also carry the implant that was placed after it: the second fixture
   is its own row of «پایه ایمپلنت» (same date and doctor, same tooth) with its own brand, size and tariff. In the tooth window, with «فیل اولیه»,
   «بله، فیکسچر دوم کاشته شد» makes that row and opens the window for the second fixture. Both fixtures leave the store (the server already
   counts a tooth that is in two rows twice). ---------- */
(function(){
/* same / comp / twins moved to js/core/001-perf1.js (m44bComp, m44bTwins) with the folded paperFileLineHTML */
const comp=m44bComp,twins=m44bTwins;
const pick=e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-m44b],[data-m3f]');if(!b||!ARB.p)return false;
  if(b.dataset.m3f!==undefined){const w=$('m44bRow');if(w)w.hidden=b.dataset.m3f!=='1';return false}
  e.preventDefault();ARB.p.m44=b.dataset.m44b==='1';b.closest('.chips').querySelectorAll('[data-m44b]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));return true};
__onReady(()=>{document.addEventListener('pointerdown',pick,true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')pick(e)},true);});
window.m44b={comp,twins};
})();
