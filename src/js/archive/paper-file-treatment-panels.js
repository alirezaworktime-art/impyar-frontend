// One treatment panel of the archive form. Re-implants have no panel of their own; they sit inside the implant panel.
function paperTreatmentPanelHTML(k){
  let h=k==='reimp'?'':k==='imp'?implantPanelHTML():treatmentPanelHTML(k);
  if(M2_AX[k])h=h.replace(/(<h3>[^<]*<small>)[^<]*(<\/small>)/, `$1تعرفه‌ی پروتز ${fa((A6C[k].p({}) || 0))} تومان ${k === 'aox' ? 'برای هر پایه' : 'برای هر فک'} + ایمپلنت‌ها با تعرفه‌ی برندشان$2`);
  return panelTariffNote(k,h)}

function treatmentPanelHTML(k){const c=A6C[k],L=A6.lines.filter(l=>l.k===k);
  return `<section class="card a6p" data-a6p="${k}"><h3>${esc(c.t)} <small>تعرفه ${fa(c.p({})||0)} تومان${c.m==='t'?' برای هر دندان':' برای هر واحد'}</small></h3>${L.map((l,i)=>paperFileLineHTML(l,i,L.length)).join('')}
   <div class="btns"><button type="button" class="btn sm ghost" data-a6add="${k}">+ جلسه‌ی دیگر (تاریخ یا پزشک دیگر)</button></div></section>`}

// Implants and re-implants without the ones that belong to an All on X / overdenture session.
function implantPanelHTML(){const keep=A6.lines,own=keep.filter(l=>!l.ax);
  if(!own.some(l=>l.k==='imp'||l.k==='reimp'))return '';
  A6.lines=own;
  try{const h=treatmentPanelHTML('imp');
  const L=A6.lines.filter(l=>l.k==='reimp');
  const box=`<div class="a11re"><h4>ایمپلنت مجدد <small>دندانی که دوباره کاشته شده؛ مبلغ را کلینیک وارد می‌کند</small></h4>${L.map((l,i)=>paperFileLineHTML(l,i,L.length)).join('')}
   <div class="btns"><button type="button" class="btn sm ghost" data-a11re="1">+ ایمپلنت مجدد</button></div></div>`;
  const i=h.lastIndexOf('</section>');return i>=0?h.slice(0,i)+box+h.slice(i):h+box}finally{A6.lines=keep}}

// Kinds whose tariff is not «per unit» say so in the panel title.
function panelTariffNote(k,h){
  if(k==='ifail')h=h.replace(/(<h3>[^<]*<small>)[^<]*(<\/small>)/,'$1بدون هزینه؛ برای کاشت مجدد می‌توانید نوبت خودکار بگذارید$2');
  if(k==='esx'||k==='dnt')h=h.replace(' برای هر واحد</small>',' برای هر فک</small>');if(k==='pros')h=h.replace(/ <small>تعرفه [^<]*<\/small>/,' <small>مبلغ پیش‌فرض هر مرحله از تعرفه‌های مدیر می‌آید و قابل تغییر است</small>');
  return h}
function paperTreatmentGroupHTML(g){const K=A6CAT.filter(x=>x.g===g);
  return `<section class="card a6p a6grp" data-a6p="${g}"><h3>${esc(A6G[g])}</h3><div class="chips" role="group" aria-label="${esc(A6G[g])}">${K.map(x=>{const n=A6.lines.filter(l=>l.k===x.k).length;return `<button type="button" class="chip" data-a6lv="${x.k}" aria-pressed="${A6.op.has(x.k)}">${esc(x.t)}${n?' ✓':''}</button>`}).join('')}</div>
   ${K.filter(x=>A6.op.has(x.k)).map(x=>paperTreatmentPanelHTML(x.k)).join('')}</section>`}
const canSeePaperFileMoney=()=>['staff','consultant','accountant','manager'].includes(ROLE);
