/* new order: account + colour rule */



/* api layer 1: folded into api (js/core/001-perf1.js) */
/* clicks */
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-l5sec],#l5NavT,[data-l5mine],[data-l5edit],[data-l5inv],[data-l5mkinv],[data-l5st],[data-l5ac],[data-l5led],[data-l5box],[data-l5pl],[data-l5pd],[data-l5fdl]');if(!t)return;
  if(t.id==='l5NavT'){L5.navOpen=!L5.navOpen;renderLabSideMenu();return}
  if(t.dataset.l5sec){goToLabSection(t.dataset.l5sec);return}
  if(t.dataset.l5mine!==undefined){L5.mine=t.dataset.l5mine==='1'?1:0;renderLabPanel();return}
  if(t.dataset.l5edit){e.stopPropagation();openLabOrderEdit(t.dataset.l5edit);return}
  if(t.dataset.l5inv){openLabInvoice(t.dataset.l5inv);return}
  if(t.dataset.l5mkinv){t.disabled=true;api('lab5',{op:'inv',lid:t.dataset.l5mkinv}).then(j=>{openLabInvoice(j.id);refreshLabSection()}).catch(x=>{alertMsg(x.message);t.disabled=false});return}
  if(t.dataset.l5st!==undefined){editLabStaff(t.dataset.l5st);return}
  if(t.dataset.l5ac!==undefined){editLabAccount(t.dataset.l5ac);return}
  if(t.dataset.l5led){L5.led.acct=t.dataset.l5led;if(L5.sec==='a/ledger')renderLabPanel();else goToLabSection('a/ledger');return}
  if(t.dataset.l5box){editLabBox(t.dataset.l5box);return}
  if(t.dataset.l5pl!==undefined){editLabPriceList(t.dataset.l5pl);return}
  if(t.dataset.l5pd){if(!t.dataset.armed){t.dataset.armed=1;t.textContent='دوباره بزنید';return}api('lab5',{op:'payDel',id:t.dataset.l5pd}).then(()=>{toast('دریافتی حذف شد.');renderLabPanel()}).catch(x=>alertMsg(x.message));return}
  if(t.dataset.l5fdl){downloadManagedLabFile(t.dataset.l5fdl,t);return}});
window.addEventListener('resize',()=>{if(ROLE==='lab'&&$('l5Nav'))renderLabSideMenu()});});

