const F6_DEFSKIP={fix:['frame'],tmp1:['frame']};

async function openMissingLabOrder(id){try{if(!PF||PF.id!==id||$('pfSheet').hidden){await openPatientFile(id,'','pros');if(!PF||PF.id!==id)return}else{const j=await api('get',{id},{timeout:12000});if(!PF||PF.id!==id)return;PF.j=j}
  PF.tab='pros';LO=null;LOF=[];initLabOrderForm(PF.j);renderPatientFile();setTimeout(()=>{const f=$('loSend');if(f){const p=f.closest('.payform');(p||f).scrollIntoView({behavior:'smooth',block:'start'})}},80);toast('سفارش مرحله‌ی بعد را برای لابراتوار ثبت کنید.')}catch(e){}}

/* fix6a: «سفارش لاب ثبت نشده» — reception (prosthesis tile) and the doctor («پروتز») */
let QF6=[];
function missingLabOrderRowHTML(x,act){return `<div class="item task kg-pr"><div class="row1"><div><div class="nm">${esc(x.name||'')}</div><div class="meta">${prosthesisLabNeedReason(x)}${x.days?' · '+fa(x.days)+' روز':''}</div></div><span class="pill wait">سفارش لاب ثبت نشده</span></div><div class="acts">${act}</div></div>`}
function renderMissingLabOrdersReception(){if(ROLE!=='staff')return;const pi=$('piList');if(!pi)return;const sec=pi.closest('.rsec');if(!sec)return;let b=$('f6Sec');
  if(!b){b=document.createElement('div');b.className='rsec';b.dataset.tile='pros';b.id='f6Sec';b.innerHTML='<h3 class="rsh k-pr">سفارش لاب ثبت نشده</h3><p class="note">مرحله‌ی قبل تأیید شده ولی سفارش مرحله‌ی بعد به لابراتوار نرفته است؛ به پزشک پروتز یادآوری کنید.</p><div class="list" id="f6List"></div>';sec.parentNode.insertBefore(b,sec)}
  $('f6List').innerHTML=QF6.length?QF6.map(x=>missingLabOrderRowHTML(x,(x.phone?tel(x.phone):'')+fileBtn(x.id,x.name,'pros'))).join(''):'<div class="empty">موردی نیست.</div>'}
function renderMissingLabOrdersDoctor(){if(ROLE!=='surgery')return;const pd=$('pdList');if(!pd)return;let b=$('f6SecS');
  if(!b){b=document.createElement('div');b.id='f6SecS';pd.parentNode.insertBefore(b,pd)}
  b.hidden=!QLABN.length;b.innerHTML=QLABN.length?`<div class="qhead"><h2>سفارش لاب ثبت نشده <small class="note">${fa(QLABN.length)} بیمار</small></h2></div><div class="list">${QLABN.map(x=>missingLabOrderRowHTML(x,`<button class="btn sm main" type="button" data-l3lab="${esc(x.id)}" data-l3n="${esc(x.name||'')}" data-aid="">ثبت سفارش لابراتوار</button><button class="btn sm ghost" type="button" data-file="${esc(x.id)}" data-fname="${esc(x.name||'')}" data-ftab="pros">پرونده</button>`)).join('')}</div>`:''}

{const _t=TILES.staff;TILES.staff=()=>_t().map(t=>t.k==='pros'?Object.assign({},t,{n:(t.n||0)+QF6.length}):t)}
{const _t=TILES.surgery;TILES.surgery=()=>_t().map(t=>t.k==='pros'?Object.assign({},t,{n:(t.n||0)+QLABN.length,s:QLABN.length&&!(t.n)?fa(QLABN.length)+' سفارش لاب ثبت نشده':t.s}):t)}
/* fix6a: «تحویل شد» while the lab is still making an order asks first */
function confirmUnfinishedLabDelivery(msg){return new Promise(res=>{const s=openHtmlSheet('f6LabSheet',`<h3>⚠ کار لابراتوار هنوز تمام نشده</h3><p>${esc(msg)}</p><p class="note">اگر کار نهایی واقعاً تحویل بیمار شده، «بله، تحویل شد» را بزنید. در غیر این صورت «انصراف» را بزنید تا لابراتوار کار را تمام کند.</p><div class="btns"><button class="btn" type="button" id="f6LabGo" style="flex:1">بله، تحویل شد</button><button class="btn ghost" type="button" id="f6LabNo">انصراف</button></div>`);
  const done=v=>{s.hidden=true;res(v)};$('f6LabGo').onclick=()=>done(true);$('f6LabNo').onclick=()=>done(false)})}
/* api layer 5: folded into api (js/core/001-perf1.js) */
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-l5r]');if(!t||typeof L5==='undefined'||!L5||!LO||!PF||!PF.j)return;setTimeout(()=>{try{const pr=PF.j.pros||{};let f='';if(t.dataset.l5r==='ok'){const n=nextProsthesisStage(pr2T(pr),pr.stage);f=n&&n.st==='lab'&&LFOR[n.for]?n.for:''}else if(t.dataset.l5r==='redo'&&LFOR[pr.stage])f=pr.stage;if(f&&LO.for!==f){LO.for=f;renderPatientFile()}}catch(x){}},0)});});

