/* row menu */
/* the action menu of one lab order */
function drawOrderMenu(lid){const F=Object.values(L5.list).flatMap(v=>v.items||[]),x=F.find(i=>i.id===lid)||LB.items.find(i=>i.id===lid);if(!x)return;const d=x.data||{},sup=isLabSupervisor(),B=[];
  const b=(attr,l,cls)=>B.push(`<button type="button" class="btn ${cls||'ghost'}" ${attr}>${l}</button>`);
  if(!d.del){b(`data-l5edit="${escapeHtmlOrBlank(lid)}"`,'ویرایش');if(sup)b(`data-l6a="del" data-lid="${escapeHtmlOrBlank(lid)}"`,'حذف','ghost danger')}else if(sup)b(`data-l6a="undel" data-lid="${escapeHtmlOrBlank(lid)}"`,'برگرداندن سفارش حذف‌شده','main');
  b(`data-l4open="${escapeHtmlOrBlank(lid)}"`,'مشاهده');
  if(!d.del&&sup){if(x.inv)b(`data-l5inv="${escapeHtmlOrBlank(x.inv.id)}"`,'مشاهده‌ی ردیف فاکتور');else if(['making','ready','done'].includes(x.st))b(`data-l5mkinv="${escapeHtmlOrBlank(lid)}"`,'صدور فاکتور (ردیف دفتر معین)')}
  if(!d.del&&['making','ready','done'].includes(x.st)){b(`data-l6a="renew" data-lid="${escapeHtmlOrBlank(lid)}"`,'تجدید کار');b(`data-l6a="renewall" data-lid="${escapeHtmlOrBlank(lid)}"`,'تجدید کار کلی')}
  if(!d.del&&x.st==='making')b(`data-l6a="reproc" data-lid="${escapeHtmlOrBlank(lid)}"`,'تغییر پروسه از این مرحله');
  b(`data-l6a="note" data-lid="${escapeHtmlOrBlank(lid)}"`,'اضافه کردن یادداشت');b(`data-l2prt="${escapeHtmlOrBlank(lid)}"`,'چاپ برگه‌ی سفارش');
  const s=mkSheet('l6MenuSh',`<h3>سفارش #${formatLabOrderNumber(x.no)} — ${escapeHtmlOrBlank(x.name)}</h3><div class="l6mbtn">${B.join('')}</div><div class="btns"><button class="btn ghost" type="button" id="l6MenuX">بستن</button></div>`);s.style.zIndex=62;s.hidden=false;
  $('l6MenuX').onclick=()=>s.hidden=true;s.onclick=e=>{if(e.target.closest('.l6mbtn button'))s.hidden=true}}

/* owner 2026-11-13: «مرجوع سفارش» / «لغو مرجوعی» */
function addOrderReturnButton(id){try{const s=$('l6MenuSh'),box=s&&!s.hidden&&s.querySelector('.l6mbtn'),x=findLoadedLabOrder(id);if(!box||!x||box.querySelector('[data-m25ret],[data-m25undo]'))return;const d=x.data||{};if(d.del)return;
  if(d.mrj)box.insertAdjacentHTML('beforeend',`<button type="button" class="btn ghost" data-m25undo="${esc(id)}">لغو مرجوعی</button>`);
  else if(['ready','done'].includes(x.st))box.insertAdjacentHTML('beforeend',`<button type="button" class="btn ghost" data-m25ret="${esc(id)}">مرجوع سفارش</button>`)}catch(e){}}

function openLabOrderMenu(id){
  drawOrderMenu(id);
  /* owner 2026-11-03: actions plain staff cannot do are not shown */
  hideLabSupervisorActions($('l6MenuSh'));
  Promise.resolve().then(()=>addOrderReturnButton(id))}
const refreshAfterLabAction=(m)=>{toast(m);try{pollLabOrders(true)}catch(e){}setTimeout(()=>{try{refreshLabSection()}catch(e){}const sh=$('l2Sheet');if(L2.ord&&L2.ord.id&&sh&&!sh.hidden)try{loadLabOrderSheet(L2.ord.id)}catch(e){}},400)};
async function fetchLabOrder(lid){const j=await api('labOrder',{lid});return j}
async function runLabOrderAction(a,lid,el){const L5L=()=>Object.values(L5.list).flatMap(v=>v.items||[]);const x=L5L().find(i=>i.id===lid)||LB.items.find(i=>i.id===lid)||(L2.ord&&L2.ord.order&&L2.ord.order.id===lid?L2.ord.order:null);const nm=x?`#${formatLabOrderNumber(x.no)} ${x.name}`:'';
  try{if(a==='del'){const r=await askLabForm('حذف سفارش '+nm,[{type:'html',html:'<p class="note">سفارش از همه‌ی لیست‌ها، میز کار و دفتر معین بیرون می‌رود و در «سفارشات حذف‌شده» می‌ماند؛ از همان‌جا برگرداندنی است.</p>'},{k:'reason',l:'دلیل حذف',type:'textarea',req:1,full:1}],'حذف سفارش');if(!r)return;await api('lab5',{op:'del',lid,reason:r.reason});refreshAfterLabAction('سفارش حذف شد؛ در «سفارشات حذف‌شده» است.');return}
    if(a==='undel'){await api('lab5',{op:'undel',lid});refreshAfterLabAction('سفارش برگردانده شد.');return}
    if(a==='note'){const r=await askLabForm('یادداشت سفارش '+nm,[{k:'t',l:'یادداشت',type:'textarea',req:1,full:1}],'ثبت');if(!r)return;await api('lab5',{op:'onote',lid,text:r.t});refreshAfterLabAction('یادداشت ثبت شد.');return}
    if(a==='renew'||a==='renewall'){let opts=[];if(a==='renew'){const j=await fetchLabOrder(lid),P=((j.order.data||{}).parts||[]);opts=j.steps.map(s=>[s.idx,fa(s.idx+1)+'. '+(s.part?((P.find(p=>p.p===s.part)||{}).label||'')+' — ':'')+s.dname+' ('+(L2_STL[s.st]||s.st)+')'])}
      const r=await askLabForm((a==='renew'?'تجدید کار ':'تجدید کار کلی ')+nm,(a==='renew'?[{k:'from',l:'از کدام مرحله دوباره ساخته شود؟',type:'select',v:'',opts}]:[{type:'html',html:'<p class="note">همه‌ی مراحل از نو باز می‌شوند و کار به «در حال ساخت» برمی‌گردد.</p>'}]).concat([{k:'reason',l:'دلیل تجدید',type:'textarea',req:1,full:1}]),'تجدید کار');if(!r)return;
      await api('lab5',{op:'renew',lid,from:a==='renew'?r.from:'',reason:r.reason});refreshAfterLabAction('کار تجدید شد؛ مراحل در میز کار است.');return}
    if(a==='reproc')return openLabProcessChange(lid,el&&el.dataset.part);
    if(a==='test'){const it=['تست پرسلن','تست فریم','تست تری اختصاصی جهت قالب اصلی','ارسال جهت کست ریکورد (و کس ریم)','ارسال جهت تست چیدمان دندان ها','try in','تست رنگ','ارسال جهت انتخاب اباتمنت'],cur=(x&&x.data&&x.data.test)||null;
      const s=mkSheet('l6TestSh',`<h3>موارد کنترل مشتری — ${escapeHtmlOrBlank(nm)}</h3>${cur?`<div class="qwarn">در حال تست از ${escapeHtmlOrBlank(formatJalaliDateTime(cur.at))}: ${escapeHtmlOrBlank(cur.items.join('، '))}</div>`:''}<div class="l6chk">${it.map((v,i)=>`<label class="chk"><input type="checkbox" value="${escapeHtmlOrBlank(v)}"${cur&&cur.items.includes(v)?' checked':''}> ${escapeHtmlOrBlank(v)}</label>`).join('')}</div><label class="f full">توضیحات موقع ارسال تست<textarea id="l6tN" rows="3">${escapeHtmlOrBlank(cur?cur.note:'')}</textarea></label><div class="msg" id="l6tM"></div><div class="btns"><button class="btn" type="button" id="l6tOk">ارسال جهت تست</button>${cur?'<button class="btn ghost" type="button" id="l6tEnd">پایان تست</button>':''}<button class="btn ghost" type="button" id="l6tX">انصراف</button></div>`);
      s.style.zIndex=66;s.hidden=false;$('l6tX').onclick=()=>s.hidden=true;if($('l6tEnd'))$('l6tEnd').onclick=async()=>{try{await api('lab5',{op:'testClear',lid});s.hidden=true;refreshAfterLabAction('تست تمام شد.')}catch(e){$('l6tM').className='msg err';$('l6tM').textContent=e.message}};
      $('l6tOk').onclick=async()=>{const items=[...s.querySelectorAll('.l6chk input:checked')].map(i=>i.value);try{await api('lab5',{op:'test',lid,items,note:$('l6tN').value.trim()});s.hidden=true;refreshAfterLabAction('سفارش در «فقط تست‌ها» است.')}catch(e){$('l6tM').className='msg err';$('l6tM').textContent=e.message}};return}
    if(a==='finish'){if(!await confirmInDialog('همه‌ی مراحل این کار تکمیل‌شده ثبت شود؟','تکمیل همه‌ی مراحل',false))return;await api('lab5',{op:'finishAll',lid});refreshAfterLabAction('همه‌ی مراحل تکمیل شد؛ آماده‌ی ارسال.');return}}
  catch(e){alertMsg(e.message)}}
async function openLabProcessChange(lid,part){let j,D;try{j=await fetchLabOrder(lid);D=await loadLabDefinitions()}catch(e){alertMsg(e.message);return}const o=j.order,d=o.data||{},P=d.parts||[],steps=j.steps,procs=D.procs.filter(p=>p.active&&p.steps.length);
  const pn=id=>(D.depts.find(z=>z.id===Number(id))||{}).name||'؟';
  const s=mkSheet('l6RpSh',`<h3>تغییر پروسه از این مرحله — #${formatLabOrderNumber(o.no)} ${escapeHtmlOrBlank(o.name)}</h3><p class="note">مراحل انجام‌شده می‌مانند؛ مراحل انجام‌نشده (و در دست) برداشته می‌شوند و بقیه از پروسه‌ی تازه می‌آید.</p>
    <div class="fields">${P.length?`<label class="f full">بخش<select id="l6rpP">${P.map(p=>`<option value="${escapeHtmlOrBlank(p.p)}"${p.p===part?' selected':''}>${escapeHtmlOrBlank(p.label)} — ${escapeHtmlOrBlank(p.wt)} (${escapeHtmlOrBlank(p.procName||'')})</option>`).join('')}</select></label>`:''}
    <label class="f full">پروسه‌ی تازه<select id="l6rpR"><option value="">— انتخاب —</option>${procs.map(p=>`<option value="${p.id}">${escapeHtmlOrBlank(p.name)} (${fa(p.steps.length)} مرحله)</option>`).join('')}</select></label>
    <label class="f full">شروع از مرحله‌ی<select id="l6rpS"></select></label><label class="f full">توضیح (اختیاری)<input id="l6rpN"></label></div><div class="note" id="l6rpI"></div><div class="msg" id="l6rpM"></div>
    <div class="btns"><button class="btn" type="button" id="l6rpOk">تغییر پروسه</button><button class="btn ghost" type="button" id="l6rpX">انصراف</button></div>`);s.style.zIndex=66;s.hidden=false;
  const upd=()=>{const pr=procs.find(p=>String(p.id)===$('l6rpR').value),pp=$('l6rpP')?$('l6rpP').value:'',mine=steps.filter(x=>(x.part||'')===pp);
    $('l6rpS').innerHTML=pr?pr.steps.map((x,i)=>`<option value="${i}">${fa(i+1)}. ${escapeHtmlOrBlank(pn(x.d))}</option>`).join(''):'';
    $('l6rpI').textContent='انجام‌شده (می‌ماند): '+(mine.filter(isLabStepFinished).map(x=>x.dname).join('، ')||'—')+' · برداشته می‌شود: '+(mine.filter(x=>!isLabStepFinished(x)).map(x=>x.dname+(x.st==='acc'?' (در دست '+(x.acc_name||'')+')':'')).join('، ')||'—')};
  $('l6rpR').onchange=upd;if($('l6rpP'))$('l6rpP').onchange=upd;upd();$('l6rpX').onclick=()=>s.hidden=true;
  $('l6rpOk').onclick=async()=>{const B=$('l6rpOk');B.disabled=true;try{await api('lab5',{op:'reproc',lid,part:$('l6rpP')?$('l6rpP').value:'',proc:$('l6rpR').value,start:$('l6rpS').value,note:$('l6rpN').value.trim()});s.hidden=true;refreshAfterLabAction('پروسه عوض شد.')}catch(e){$('l6rpM').className='msg err';$('l6rpM').textContent=e.message;B.disabled=false}}}
