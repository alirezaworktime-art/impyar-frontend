/* a button of the lab bench: receive a step for a worker (acc), record work (perf), product sheet (prod), the «more» menu */
async function runLabBenchAction(b){const lid=b.dataset.lid,sid=b.dataset.sid,x=LB.items.find(i=>i.id===lid),s=x&&(x.steps||[]).find(v=>v.id===sid),op=b.dataset.l6b;let r;
  try{if(op==='prod')r=openLabProductionDetails(lid);
    else if(op==='acc'){if(s){let D;try{D=await loadLabDefinitions()}catch(e){D={staff:[]}}
      const a=await askStepWorker(x,s,D);if(a){await api('lab5',{op:'acceptFor',lid,sid,uid:a.uid});refreshAfterLabAction('پذیرش شد.')}}}
    else if(op==='perf'){if(s){const a=await askDoneCount(x,s);
      if(a){const j=await api('lab5',{op:'perf',lid,sid,n:parseLabNumber(a.n),day:parseJalaliDate(a.day)||'',note:a.note});refreshAfterLabAction(j.dc<j.tot?`ثبت شد: ${fa(j.dc)} از ${fa(j.tot)}`:'مرحله تکمیل شد.'+(j.all?' همه‌ی مراحل انجام شد.':''))}}}
    else if(op==='more')openStepMenu(lid,sid,x,s)}
  catch(e){alertMsg(e.message)}
  /* outside the try: a failure of the product sheet goes to the caller */
  r=await r;
  hideLabSupervisorActions($('l6MenuSh'));
  if(op==='more'){
    try{if(canDoLabReception())addChangeDeptButton(b)}catch(e){}
    try{if(canOutsourceLabSteps())addOutsourceButton(b)}catch(e){}
    try{tidyStepMenu()}catch(e){}}
  return r}
/* who receives the step: the workers of its department first */
function askStepWorker(x,s,D){const S=D.staff.filter(u=>u.active),dep=Number(s.dept),A=S.filter(u=>(u.depts||[]).map(Number).includes(dep)),O=S.filter(u=>!(u.depts||[]).map(Number).includes(dep));
      return askLabForm(`پذیرش «${s.dname}» — #${formatLabOrderNumber(x.no)} ${x.name}`,[{k:'uid',l:'کارمند',type:'select',v:(A[0]||{}).id||'',opts:A.map(u=>[u.id,u.name+' · این دپارتمان']).concat(O.map(u=>[u.id,u.name]))}],'پذیرش');}
/* how many units were done this time, and when */
function askDoneCount(x,s){const p=findStepOrderPart(x,s),tot=Math.max(1,((p?p.teeth:(x.data||{}).teeth)||[]).length),dc=Number(s.dc)||0;
      return askLabForm(`ثبت عملکرد «${s.dname}» — #${formatLabOrderNumber(x.no)} ${x.name}`,[{type:'html',html:`<p class="note">کل : ${fa(tot)} - کار شده : ${fa(dc)} · تعداد پایه محاسبه میشود</p>`},{k:'n',l:'تعداد کارشده (این بار)',v:fa(tot-dc)},{k:'day',l:'تاریخ اتمام کار',v:jDay(tDay())},{k:'note',l:'توضیح',v:'',full:1}],'ثبت عملکرد');}
function openStepMenu(lid,sid,x,s){const sup=isLabSupervisor(),B=[`<button type="button" class="btn ghost" data-l4open="${escapeHtmlOrBlank(lid)}">نمایش جزییات سفارش</button>`,`<button type="button" class="btn ghost" data-l6a="test" data-lid="${escapeHtmlOrBlank(lid)}">موارد کنترل مشتری (ارسال جهت تست)</button>`,`<button type="button" class="btn ghost" data-l6a="note" data-lid="${escapeHtmlOrBlank(lid)}">یادداشت</button>`,`<button type="button" class="btn ghost" data-l4open="${escapeHtmlOrBlank(lid)}">فایل‌های سفارش / آپلود فایل</button>`,`<button type="button" class="btn ghost" data-l4open="${escapeHtmlOrBlank(lid)}">مکالمه با پزشک</button>`];
      if(s&&s.st==='acc'&&(s.acc_by===(L2.me||{}).id||sup))B.push(`<button type="button" class="btn ghost" data-l2step="done" data-lid="${escapeHtmlOrBlank(lid)}" data-sid="${escapeHtmlOrBlank(sid)}">تکمیل این مرحله</button>`);
      if(sup)B.push(`<button type="button" class="btn ghost" data-l6a="finish" data-lid="${escapeHtmlOrBlank(lid)}">تکمیل همه مراحل</button>`);if(sup||(L2.me||{}).recep)B.push(`<button type="button" class="btn ghost" data-l6a="reproc" data-lid="${escapeHtmlOrBlank(lid)}" data-part="${escapeHtmlOrBlank((s&&s.part)||'')}">تغییر پروسه از این مرحله</button>`);
      const sh=mkSheet('l6MenuSh',`<h3>#${formatLabOrderNumber(x.no)} — ${escapeHtmlOrBlank(x.name)}${s?' · '+escapeHtmlOrBlank(s.dname):''}</h3><div class="l6mbtn">${B.join('')}</div><div class="btns"><button class="btn ghost" type="button" id="l6MenuX">بستن</button></div>`);sh.style.zIndex=62;sh.hidden=false;$('l6MenuX').onclick=()=>sh.hidden=true;sh.onclick=e=>{if(e.target.closest('.l6mbtn button'))sh.hidden=true};}
/* the lab head or the lab reception may move a waiting or accepted step to another department */
function addChangeDeptButton(b){const x=LB.items.find(i=>i.id===b.dataset.lid),s=x&&(x.steps||[]).find(v=>v.id===b.dataset.sid),m=document.querySelector('#l6MenuSh .l6mbtn');
  if(m&&s&&x.st==='making'&&(s.st==='acc'||(s.st==='pend'&&isLabStepAvailable(x.steps,s)))&&!m.querySelector('[data-l8dc]'))m.insertAdjacentHTML('beforeend',`<button type="button" class="btn ghost" data-l8dc="${esc(s.id)}" data-lid="${esc(x.id)}">تغییر دپارتمان این مرحله</button>`)}
/* send a step to an outside lab, or take it back */
function addOutsourceButton(b){const lid=b.dataset.lid,sid=b.dataset.sid,x=LB.items.find(i=>i.id===lid),s=x&&(x.steps||[]).find(v=>v.id===sid),sh=$('l6MenuSh'),box=sh&&!sh.hidden&&sh.querySelector('.l6mbtn');
  if(box&&s&&(s.st==='pend'||s.st==='acc')&&!box.querySelector('[data-m27]')){const o=getOpenOutsourceRecord(x,sid);box.insertAdjacentHTML('beforeend',`<button type="button" class="btn ghost" data-m27="${o?'back':'out'}" data-lid="${escapeHtmlOrBlank(lid)}" data-sid="${escapeHtmlOrBlank(sid)}">${o?'برگشت از برون‌سپاری ('+escapeHtmlOrBlank(o.co)+')':'برون‌سپاری دپارتمان'}</button>`)}}
/* clearer button texts, one «open order» button only, no «finish this step» here */
function tidyStepMenu() { const m = document.querySelector('#l6MenuSh .l6mbtn'); if (m) { const N = { 'نمایش جزییات سفارش': 'برگه، فایل‌ها و گفت‌وگو با پزشک', 'موارد کنترل مشتری (ارسال جهت تست)': 'فرستادن برای تست نزد پزشک', 'تغییر پروسه از این مرحله': 'تغییر مسیر ساخت از این مرحله', 'تکمیل همه مراحل': 'بستن همه‌ی مرحله‌های ارجاع‌شده' }; let seen = 0;
      [...m.querySelectorAll('button')].forEach(x => { const t = x.textContent.trim(); if (x.hasAttribute('data-l4open')) { if (seen++) { x.remove(); return } } if (t === 'تکمیل این مرحله') { x.remove(); return } if (N[t]) x.textContent = N[t] }) } }
__onReady(()=>{document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset||t.dataset.l6bf===undefined)return;L6.bf[t.dataset.l6bf]=t.value;L6.bpage=0;clearTimeout(L6.bt0);L6.bt0=setTimeout(()=>{if(L5.sec==='bench'&&L6.bv==='tbl')renderLabPanel()},t.tagName==='SELECT'?0:350)});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='l6bp'){L6.bp=Number(t.value)||20;L6.bpage=0;renderLabPanel()}});
document.addEventListener('keydown',e=>{const t=e.target;if(e.key!=='Enter'||!t||!/^l6bc[123]$/.test(t.id))return;e.preventDefault();const x=findLabOrderByNumber(t.value);if(!x){toast('سفارشی با این شماره در کارهای جاری نیست.');return}t.value='';
  if(t.id==='l6bc1'){openLabOrderSheet(x.id);return}
  if(t.id==='l6bc2'){const me=L2.me||{},s=(x.steps||[]).find(v=>v.st==='pend'&&isLabStepAvailable(x.steps,v)&&(isLabStepMine(v)||me.sup));if(!s){toast('مرحله‌ای برای پذیرش شما در این سفارش نیست.');return}
    if(me.sup||!me.id){const b=document.createElement('button');b.dataset.l6b='acc';b.dataset.lid=x.id;b.dataset.sid=s.id;runLabBenchAction(b);return}
    const b=document.createElement('button');b.dataset.l2step='accept';b.dataset.lid=x.id;b.dataset.sid=s.id;runLabStepAction(b);return}
  if(t.id==='l6bc3'){const d=x.data||{},c=(d.cur||{});alertMsg(`#${formatLabOrderNumber(x.no)} ${x.name} — ${LST[x.st]||x.st}${x.st==='making'?' · مرحله: '+(c.d||'—')+(c.by?' ('+c.by+')':'')+' · '+fa(c.n||0)+' از '+fa(c.t||0):''}${x.due?' · تحویل '+jDay(x.due):''}`)}});});
