/* 3. undo toast */
function toastUndo__0(text,undo){const el=$('toast');el.innerHTML='';el.className='toast';const s=document.createElement('span');s.textContent=text;el.appendChild(s);
  if(undo){const b=document.createElement('button');b.type='button';b.className='tundo';b.textContent='برگرداندن';b.onclick=async()=>{b.disabled=true;try{await undo();el.hidden=true;toast('برگردانده شد.')}catch(e){toast(e.message,1)}};el.appendChild(b)}
  el.hidden=false;clearTimeout(el._t);el._t=setTimeout(()=>el.hidden=true,6500)}
/* toastUndo layer 1 (was js/ui/003-ux8.js) */
function toastUndo(text,undo){const r=toastUndo__0.apply(this,arguments);const el=$('toast');clearTimeout(el._t);el._ux8u=Date.now()+10000;el._t=setTimeout(()=>{el.hidden=true;el._ux8u=0},10000);return r}
const AST_L={done:'انجام شد',noshow:'نیامد',cancel:'نوبت لغو شد'};
__onReady(()=>{document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button[data-ast]');if(!t||t.disabled)return;e.preventDefault();e.stopImmediatePropagation();
  const aid=t.dataset.aid,st=t.dataset.ast;t.disabled=true;
  try{const rj=await api('apptSet',{aid,st});toastUndo(AST_L[st]||'ثبت شد',async()=>{if(rj&&rj.ev)await api('evUndo',{eid:rj.ev,by:($('rc_asst')||{}).value||ROLE_LBL[ROLE]||''});else await api('apptSet',{aid,st:'set'});pollQ(true);if(PF&&!$('pfSheet').hidden)refreshFile();try{if(!$('viewCal').hidden)loadCal()}catch(x){}});
    try{if(!$('viewCal').hidden)await loadCal()}catch(x){}pollQ(true);if(PF&&!$('pfSheet').hidden)refreshFile()}catch(err){alertMsg(err.message)}finally{t.disabled=false}},true);
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button[data-booklost]');if(!t||t.disabled)return;e.preventDefault();e.stopImmediatePropagation();
  const id=t.dataset.booklost;t.disabled=true;
  try{await api('bookLost',{id,by:($('rc_asst')||{}).value||ROLE_LBL[ROLE]});toastUndo('انصراف ثبت شد و به بایگانی رفت.',async()=>{await api('bookUndo',{id});pollQ(true)});pollQ(true)}catch(err){alertMsg(err.message)}finally{t.disabled=false}},true);
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button[data-tdone]');if(!t||t.disabled)return;e.preventDefault();e.stopImmediatePropagation();
  const id=t.dataset.tdone;t.disabled=true;
  try{await api('taskDone',{id,by:($('rc_asst')||{}).value||ROLE_LBL[ROLE]});const x=(typeof TASKS!=='undefined'?TASKS:[]).find(v=>v.id===id);if(x){x.done=1;try{renderTasks()}catch(y){}}toastUndo('انجام شد.',async()=>{await api('taskDone',{id,undo:1});if(x){x.done=0;try{renderTasks()}catch(y){}}pollQ(true)});pollQ(true)}catch(err){alertMsg(err.message)}finally{t.disabled=false}},true);});
/* 4. one tap: prescription + discharge */
let RX_DIS='';
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button[data-sdall]');if(!t)return;RX_DIS=t.dataset.sdall;rxOpen(t.dataset.sdall,t.dataset.sdn)},true);
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#rxGo');if(!t||!RX_DIS||!RX.give||RX.give.pid!==RX_DIS)return;const pid=RX_DIS;
  setTimeout(async function wait(n=0){const m=$('rxMsg');if(m&&m.classList.contains('ok')){try{const c=SDC[pid]||{};await api('discharge',{id:pid,care:true,note:c.note||'',by:($('rc_asst')||{}).value||''});$('rxSheet').hidden=true;RX_DIS='';delete SDC[pid];toast('نسخه چاپ شد و بیمار ترخیص شد.');pollQ(true)}catch(err){toast(err.message,1)}return}
    if(m&&m.classList.contains('err'))return;if(n<40)setTimeout(()=>wait(n+1),250)},300)});});
