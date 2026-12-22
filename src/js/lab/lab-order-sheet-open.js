/* renderLabPanel (lab2 version): replaced by the lab4 version (dead at run time), folded away */


/* ---------- a small form dialog ---------- */
/* askLabForm: earlier versions replaced by the layer below (dead at run time), folded away */
/* asks for the fields of a lab form; the account form also gets the extra contact fields after the phone */
function askLabForm(title,fields,okL){try{if(M26_AC&&Array.isArray(fields)&&fields.some(f=>f&&f.k==='phone')&&!fields.some(f=>f&&String(f.k||'').startsWith('e_'))){const a=(((L5.boot||{}).accts)||[]).find(x=>x.id===M26_AC.id),x=m26Ext(a),i=fields.findIndex(f=>f&&f.k==='phone');
  fields=fields.map(f=>f&&f.k==='phone'?Object.assign({},f,{l:'موبایل (اصلی)'}):f);
  const ex=M26_F.map(([k,l])=>({k:'e_'+k,l,v:x[k]||'',full:k==='addr'?1:0}));fields=fields.slice(0,i+1).concat(ex,fields.slice(i+1))}}catch(e){}
  return askInDialog({title,fields:(fields||[]).map(f=>Object.assign({},f)),ok:okL||'ثبت',danger:/حذف|ابطال|باطل|لغو|برگشت/.test(okL||'')})}

/* ---------- order sheet: steps, files, returns ---------- */
async function openLabOrderSheet(lid){
  markLabOrderSeen(lid);
  L2.ord={id:lid};const s=mkSheet('l2Sheet','<div id="l2In"><div class="empty">در حال بارگذاری…</div></div><div class="btns"><button class="btn ghost" type="button" id="l2Close">بستن</button></div>');s.classList.add('l2sheet');s.hidden=false;
  $('l2Close').onclick=()=>{s.hidden=true;L2.ord=null};await loadLabOrderSheet(lid)}
async function loadLabOrderSheet(lid,quiet){try{const [j]=await Promise.all([api('labOrder',{lid}),loadLabDefinitions().catch(()=>null)]);if(!L2.ord||L2.ord.id!==lid)return;if(j.me)L2.me=j.me;j.id=lid;L2.ord=j;renderLabOrderDetail()}catch(e){if(!quiet)$('l2In').innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
