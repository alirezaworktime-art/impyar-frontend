async function l6BenchOp__0(b){const lid=b.dataset.lid,sid=b.dataset.sid,x=LB.items.find(i=>i.id===lid),s=x&&(x.steps||[]).find(v=>v.id===sid),op=b.dataset.l6b;
  try{if(op==='prod')return l6Prod(lid);
    if(op==='acc'){if(!s)return;let D;try{D=await l2Defs()}catch(e){D={staff:[]}}const S=D.staff.filter(u=>u.active),dep=Number(s.dept),A=S.filter(u=>(u.depts||[]).map(Number).includes(dep)),O=S.filter(u=>!(u.depts||[]).map(Number).includes(dep));
      const r=await l2Ask(`پذیرش «${s.dname}» — #${l2No(x.no)} ${x.name}`,[{k:'uid',l:'کارمند',type:'select',v:(A[0]||{}).id||'',opts:A.map(u=>[u.id,u.name+' · این دپارتمان']).concat(O.map(u=>[u.id,u.name]))}],'پذیرش');if(!r)return;
      await api('lab5',{op:'acceptFor',lid,sid,uid:r.uid});l6Done('پذیرش شد.');return}
    if(op==='perf'){if(!s)return;const p=l6Pt(x,s),tot=Math.max(1,((p?p.teeth:(x.data||{}).teeth)||[]).length),dc=Number(s.dc)||0;
      const r=await l2Ask(`ثبت عملکرد «${s.dname}» — #${l2No(x.no)} ${x.name}`,[{type:'html',html:`<p class="note">کل : ${fa(tot)} - کار شده : ${fa(dc)} · تعداد پایه محاسبه میشود</p>`},{k:'n',l:'تعداد کارشده (این بار)',v:fa(tot-dc)},{k:'day',l:'تاریخ اتمام کار',v:jDay(tDay())},{k:'note',l:'توضیح',v:'',full:1}],'ثبت عملکرد');if(!r)return;
      const j=await api('lab5',{op:'perf',lid,sid,n:l5N(r.n),day:parseJ(r.day)||'',note:r.note});l6Done(j.dc<j.tot?`ثبت شد: ${fa(j.dc)} از ${fa(j.tot)}`:'مرحله تکمیل شد.'+(j.all?' همه‌ی مراحل انجام شد.':''));return}
    if(op==='more'){const sup=l5Sup(),B=[`<button type="button" class="btn ghost" data-l4open="${l6Esc(lid)}">نمایش جزییات سفارش</button>`,`<button type="button" class="btn ghost" data-l6a="test" data-lid="${l6Esc(lid)}">موارد کنترل مشتری (ارسال جهت تست)</button>`,`<button type="button" class="btn ghost" data-l6a="note" data-lid="${l6Esc(lid)}">یادداشت</button>`,`<button type="button" class="btn ghost" data-l4open="${l6Esc(lid)}">فایل‌های سفارش / آپلود فایل</button>`,`<button type="button" class="btn ghost" data-l4open="${l6Esc(lid)}">مکالمه با پزشک</button>`];
      if(s&&s.st==='acc'&&(s.acc_by===(L2.me||{}).id||sup))B.push(`<button type="button" class="btn ghost" data-l2step="done" data-lid="${l6Esc(lid)}" data-sid="${l6Esc(sid)}">تکمیل این مرحله</button>`);
      if(sup)B.push(`<button type="button" class="btn ghost" data-l6a="finish" data-lid="${l6Esc(lid)}">تکمیل همه مراحل</button>`);if(sup||(L2.me||{}).recep)B.push(`<button type="button" class="btn ghost" data-l6a="reproc" data-lid="${l6Esc(lid)}" data-part="${l6Esc((s&&s.part)||'')}">تغییر پروسه از این مرحله</button>`);
      const sh=mkSheet('l6MenuSh',`<h3>#${l2No(x.no)} — ${l6Esc(x.name)}${s?' · '+l6Esc(s.dname):''}</h3><div class="l6mbtn">${B.join('')}</div><div class="btns"><button class="btn ghost" type="button" id="l6MenuX">بستن</button></div>`);sh.style.zIndex=62;sh.hidden=false;$('l6MenuX').onclick=()=>sh.hidden=true;sh.onclick=e=>{if(e.target.closest('.l6mbtn button'))sh.hidden=true};return}}
  catch(e){alertMsg(e.message)}}
/* l6BenchOp layer 1 (was js/core/001-perf1.js) */
async function l6BenchOp__1(){const r=await l6BenchOp__0.apply(this,arguments);l7Trim($('l6MenuSh'));return r}
/* l6BenchOp layer 2 (was js/core/001-perf1.js) */
async function l6BenchOp__2(b){const r=await l6BenchOp__1.apply(this,arguments);try{if(b.dataset.l6b==='more'&&l8Rec()){const x=LB.items.find(i=>i.id===b.dataset.lid),s=x&&(x.steps||[]).find(v=>v.id===b.dataset.sid),m=document.querySelector('#l6MenuSh .l6mbtn');
  if(m&&s&&x.st==='making'&&(s.st==='acc'||(s.st==='pend'&&l2Av(x.steps,s)))&&!m.querySelector('[data-l8dc]'))m.insertAdjacentHTML('beforeend',`<button type="button" class="btn ghost" data-l8dc="${esc(s.id)}" data-lid="${esc(x.id)}">تغییر دپارتمان این مرحله</button>`)}}catch(e){}return r}
/* l6BenchOp layer 3 (was js/lab/075-m27.js) */
async function l6BenchOp__3(b){const r=await l6BenchOp__2.apply(this,arguments);try{if(b&&b.dataset.l6b==='more'&&m27Can()){const lid=b.dataset.lid,sid=b.dataset.sid,x=LB.items.find(i=>i.id===lid),s=x&&(x.steps||[]).find(v=>v.id===sid),sh=$('l6MenuSh'),box=sh&&!sh.hidden&&sh.querySelector('.l6mbtn');
  if(box&&s&&(s.st==='pend'||s.st==='acc')&&!box.querySelector('[data-m27]')){const o=m27O(x,sid);box.insertAdjacentHTML('beforeend',`<button type="button" class="btn ghost" data-m27="${o?'back':'out'}" data-lid="${l6Esc(lid)}" data-sid="${l6Esc(sid)}">${o?'برگشت از برون‌سپاری ('+l6Esc(o.co)+')':'برون‌سپاری دپارتمان'}</button>`)}}}catch(e){}return r}
/* l6BenchOp layer 4 (was js/lab/084-m36.js) */
async function l6BenchOp(b) { const r = await l6BenchOp__3.apply(this, arguments);
  try { if (b && b.dataset.l6b === 'more') { const m = document.querySelector('#l6MenuSh .l6mbtn'); if (m) { const N = { 'نمایش جزییات سفارش': 'برگه، فایل‌ها و گفت‌وگو با پزشک', 'موارد کنترل مشتری (ارسال جهت تست)': 'فرستادن برای تست نزد پزشک', 'تغییر پروسه از این مرحله': 'تغییر مسیر ساخت از این مرحله', 'تکمیل همه مراحل': 'بستن همه‌ی مرحله‌های ارجاع‌شده' }; let seen = 0;
      [...m.querySelectorAll('button')].forEach(x => { const t = x.textContent.trim(); if (x.hasAttribute('data-l4open')) { if (seen++) { x.remove(); return } } if (t === 'تکمیل این مرحله') { x.remove(); return } if (N[t]) x.textContent = N[t] }) } } } catch (e) { }
  return r }
__onReady(()=>{document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset||t.dataset.l6bf===undefined)return;L6.bf[t.dataset.l6bf]=t.value;L6.bpage=0;clearTimeout(L6.bt0);L6.bt0=setTimeout(()=>{if(L5.sec==='bench'&&L6.bv==='tbl')renderLab()},t.tagName==='SELECT'?0:350)});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='l6bp'){L6.bp=Number(t.value)||20;L6.bpage=0;renderLab()}});
document.addEventListener('keydown',e=>{const t=e.target;if(e.key!=='Enter'||!t||!/^l6bc[123]$/.test(t.id))return;e.preventDefault();const x=l6Find(t.value);if(!x){toast('سفارشی با این شماره در کارهای جاری نیست.');return}t.value='';
  if(t.id==='l6bc1'){l2Open(x.id);return}
  if(t.id==='l6bc2'){const me=L2.me||{},s=(x.steps||[]).find(v=>v.st==='pend'&&l2Av(x.steps,v)&&(l2Mine(v)||me.sup));if(!s){toast('مرحله‌ای برای پذیرش شما در این سفارش نیست.');return}
    if(me.sup||!me.id){const b=document.createElement('button');b.dataset.l6b='acc';b.dataset.lid=x.id;b.dataset.sid=s.id;l6BenchOp(b);return}
    const b=document.createElement('button');b.dataset.l2step='accept';b.dataset.lid=x.id;b.dataset.sid=s.id;l2StepAct(b);return}
  if(t.id==='l6bc3'){const d=x.data||{},c=(d.cur||{});alertMsg(`#${l2No(x.no)} ${x.name} — ${LST[x.st]||x.st}${x.st==='making'?' · مرحله: '+(c.d||'—')+(c.by?' ('+c.by+')':'')+' · '+fa(c.n||0)+' از '+fa(c.t||0):''}${x.due?' · تحویل '+jDay(x.due):''}`)}});});
