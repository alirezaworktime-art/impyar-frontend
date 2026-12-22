/* delegated clicks */
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-l6menu],[data-l6a],[data-l6b],[data-l6bv],[data-l6tab],[data-l6pg],[data-l6bfx],[data-l6mo],[data-l6agg],[data-l6fst],[data-l6fdel],[data-l6fpay]');if(!t)return;
  if(t.dataset.l6menu){openLabOrderMenu(t.dataset.l6menu);return}
  if(t.dataset.l6a){e.stopPropagation();runLabOrderAction(t.dataset.l6a,t.dataset.lid,t);return}
  if(t.dataset.l6b){runLabBenchAction(t);return}
  if(t.dataset.l6bv){L6.bv=t.dataset.l6bv;L5.mine=L6.bv==='mine'?1:0;renderLabPanel();return}
  if(t.dataset.l6tab){L6.bt=t.dataset.l6tab;L6.bpage=0;renderLabPanel();return}
  if(t.dataset.l6pg){L6.bpage=Math.max(0,L6.bpage+Number(t.dataset.l6pg));renderLabPanel();return}
  if(t.dataset.l6bfx){L6.bf={};L6.bpage=0;renderLabPanel();return}
  if(t.dataset.l6mo){const o={};if(t.dataset.acct)o.acct=t.dataset.acct;if(t.dataset.fac)o.fac=t.dataset.fac;if(t.dataset.prt)o.prt=1;l6Go(t.dataset.l6mo,o);return}
  if(t.dataset.l6agg){showLabAccountSummary(t.dataset.acct,t.dataset.l6agg);return}
  if(t.dataset.l6fst){api('lab5',{op:'facSt',id:t.dataset.l6fst,st:t.dataset.st}).then(()=>renderLabPanel()).catch(x=>alertMsg(x.message));return}
  if(t.dataset.l6fdel){uxConfirm('فاکتور حذف شود؟ ردیف‌هایش به دفتر معین (صادرنشده) برمی‌گردند.','حذف فاکتور',true).then(ok=>{if(ok)api('lab5',{op:'facDel',id:t.dataset.l6fdel}).then(()=>{toast('فاکتور حذف شد.');renderLabPanel()}).catch(x=>alertMsg(x.message))});return}
  if(t.dataset.l6fpay){recordLabReceipt(L6.mo.acct,t.dataset.l6fpay,()=>renderLabPanel());return}});});
/* reset the moein view when the menu item is chosen */


/* ---------- lab7 (owner, 2026-11-03): 4 stage tabs removed (cards get a stage filter); fixes from the lab sweep ---------- */
var L7={stage:'all'};
/* renderLabPanel layer: folded into renderLabPanel (js/core/001-perf1.js) */
__onReady(()=>{document.addEventListener('change',e=>{if(e.target&&e.target.id==='l7stage'){L7.stage=e.target.value;renderLabPanel()}});});
/* W4: the lateness of a waiting setConfirmStep counts only its own part */

/* A3: actions plain staff cannot do are not shown */
const l7Rec=()=>{const me=L2.me||{};return l5Sup()||!!me.recep};
function hideLabSupervisorActions(root){if(!root||l7Rec())return;root.querySelectorAll('[data-l5edit],[data-l6a="renew"],[data-l6a="renewall"],[data-l6a="reproc"],[data-l6a="test"],[data-l6a="finish"]').forEach(b=>b.remove())}
/* openLabOrderMenu layer: folded into openLabOrderMenu (js/core/001-perf1.js) */

/* renderLabOrderDetail layer: folded into renderLabOrderDetail (js/core/001-perf1.js) */

/* W3: «شروع اصلاح» chips name their part */

/* a new work shows in its stage when the cards view is open */



__onReady(()=>{document.addEventListener('keydown',e=>{const t=e.target;if((e.key==='Enter'||e.key===' ')&&t&&t.dataset&&t.dataset.fx2sel&&t.classList.contains('fx2d')){e.preventDefault();t.click()}});
/* fix6a: prosthesis path in the owner's order; after an approved test the order form opens for the next piece */
(function(){const F=['heal','impr','lab','tryin','rabt','frame','deliv','done'];PR2.PATH.fix.splice(0,PR2.PATH.fix.length,...F);PR2.PATH.tmp1.splice(0,PR2.PATH.tmp1.length,'tmpd',...F)})();});
