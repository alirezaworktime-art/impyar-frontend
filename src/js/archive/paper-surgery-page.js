/* ---------- arc3: a forgotten (paper) file is entered on the surgery-day page: patient data on top, then one or more
   dated surgery sessions (each with the surgery-day treatment tables, implants, surgeon and assistants); costs / earlier
   payments and the file status stay at the bottom ---------- */
const ARC_DOC='پزشک کلینیک';
let ARCT=null; // where the surgery-day team box lives normally
function newPaperSurgerySession(c){return {dayJ:'',by:c?c.by||'':'',asst:c?c.asst||'':'',sa:{},sa2:{},st:{},s:blankSections(),imp:{}}}
// Copies the form fields of the open surgery session into its archive entry.
function stashPaperSurgerySession(){const A=SURG&&SURG.arc;if(!A)return;const c=A.ses[A.cur];if(!c)return;
  Object.assign(c,{s:SURG.s,imp:SURG.imp,asst:SURG.asst,sa:SURG.sa,sa2:SURG.sa2,st:SURG.st,by:$('sg_by').value.trim(),dayJ:$('arc_day').value.trim()});
  if($('arc_unc'))c.uncN=Math.min(40,num(toEn($('arc_unc').value)))}
function loadPaperSurgerySession(i){const A=SURG.arc;A.cur=Math.max(0,Math.min(i,A.ses.length-1));const c=A.ses[A.cur];
  Object.assign(SURG,{s:c.s,imp:c.imp,asst:c.asst||'',sa:c.sa||{},sa2:c.sa2||{},st:c.st||{}});SURG.openSecs=new Set();
  $('sg_by').value=c.by||'';$('arc_day').value=c.dayJ||'';$('sgArcMsg').textContent='';renderAssistants();renderPaperSurgerySessionBar();renderSurgeryDay()}
/* the session bar of an archive file: session chips, title, delete button, uncovering units, cost */
function renderPaperSurgerySessionBar(){const A=SURG&&SURG.arc;
  if(A)drawSessionChips(A);
  try{const c=A&&A.ses[A.cur];if(c&&$('arc_unc')&&document.activeElement!==$('arc_unc'))$('arc_unc').value=num(c.uncN)?faD(String(num(c.uncN))):''}catch(e){}
  updatePaperSurgeryCost()}
function drawSessionChips(A){
  $('arcSesBar').innerHTML=A.ses.map((c,i)=>{const pv={s:c.s,brand:'ko',pay:{}},n=SECTIONS.filter(x=>rowUsed(pv,x)).length;
    return `<button type="button" class="chip" data-arcses="${i}" aria-pressed="${i===A.cur}">جلسه‌ی ${fa(i+1)}${c.dayJ?' · '+esc(faD(c.dayJ)):''}${n?' ✓':''}</button>`}).join('')+
    `<button type="button" class="chip arcadd" id="arcSesAdd">+ جلسه‌ی جراحی دیگر</button>`;
  $('arcSesDel').hidden=A.ses.length<2;$('arcSesDel').textContent='حذف جلسه‌ی '+fa(A.cur+1);delete $('arcSesDel').dataset.sure;
  $('arcSesT').textContent='جلسه‌ی '+fa(A.cur+1)+' از '+fa(A.ses.length)}
function paperFileDoctorNames(){return [...new Set([...(SET.docs||[]),SURGEON(),...ASSTS(),ARC_DOC].filter(Boolean))]}
/* the surgery-day page in archive mode */
function openPaperSurgeryPage(j){
  const back=['list','queue','recep'].find(v=>{const el=$('view'+v[0].toUpperCase()+v.slice(1));return el&&!el.hidden})||'list';
  const pf=$('pfSheet'),file=pf&&!pf.hidden&&PF&&PF.id?PF.id:'';if(pf&&!pf.hidden)pf.hidden=true;
  show('surg');
  const rec=blankForm();rec.id=j&&j.id||'arc-new';const d=j&&j.data||{};rec.h=Object.assign(rec.h,d.h||{});
  F=blankForm();
  const sg=(j&&j.surg)||{},old=(sg.sessions||[]).filter(x=>x&&x.arc);
  const ses=old.map(x=>({dayJ:x.at?jDay(String(x.at).slice(0,10)):'',by:x.by||'',asst:x.asst||'',sa:Object.assign({},x.sa||{}),sa2:Object.assign({},x.sa2||{}),st:JSON.parse(JSON.stringify(x.st||{})),s:sectionsFromDoc(x.s||{}),imp:JSON.parse(JSON.stringify(x.imp||{})),uncN:num(x.uncN)}));
  if(!ses.length)ses.push(newPaperSurgerySession());
  SURG={id:rec.id,rec,prev:[],plan:blankSections(),s:ses[0].s,need:{},imp:ses[0].imp,sid:uuid(),asst:'',sa:{},sa2:{},st:{},unc:3,uncT:false,openSecs:new Set(),
    arc:{ses,cur:0,back,file,name:(d.h||{}).name||'',edit:!!j,more:(sg.sessions||[]).length-old.length}};
  const V=$('viewSurg');V.classList.add('arcm');
  [$('sgPlan').closest('section'),$('sgPhoto'),$('sgMeta'),$('sgMed'),$('sgStaff'),document.querySelector('#viewSurg [data-fu]').closest('.grp'),$('sgUncM'),$('sg_tmp')&&$('sg_tmp').closest('label'),$('sg_fin').closest('label'),$('sgMsg'),$('sgSave').closest('.btns'),$('sgImpW').closest('section').querySelector('h2')].forEach(el=>{if(el)el.classList.add('arcx')});
  const tm=document.querySelector('#viewSurg .sgteam');if(tm){if(!ARCT)ARCT=tm.parentNode;$('arcTeam').appendChild(tm)}
  const asp=document.querySelector('#viewSurg .sgteam .grp>span');if(asp)asp.textContent='پزشک دستیار این جلسه *';
  $('sgName').textContent=j?'ویرایش پرونده‌ی جا مانده (بایگانی)':'افزودن پرونده‌ی جا مانده (بیماران قبلی / پرونده‌ی کاغذی)';
  $('sgArcPat').hidden=false;$('sgArcSes').hidden=false;$('arcBot').hidden=false;$('sgArcMore').hidden=!SURG.arc.more;
  $('sgArcMore').textContent=SURG.arc.more?fa(SURG.arc.more)+' جلسه‌ی جراحی بعدی این بیمار در خود سایت ثبت شده و این‌جا تغییر نمی‌کند.':'';
  $('dlSgDoc').innerHTML=paperFileDoctorNames().map(n=>`<option value="${esc(n)}">`).join('');
  loadPaperSurgerySession(0);if(CF_ON)pollInventory(true)
  // all old sessions are shown as one sheet
  try{const A=SURG.arc,m=mergePaperSurgerySessions(A.ses);
  A.ses=[Object.assign(newPaperSurgerySession(),{s:m.s,imp:m.imp})];A.meta=m.meta;A.unc=m.unc||{n:'',dayJ:'',by:''};A.last={};loadPaperSurgerySession(0)}catch(e){console.error(e)}
}
function resetPaperSurgeryView(){const V=$('viewSurg');if(!V||!V.classList.contains('arcm'))return;V.classList.remove('arcm');
  const tm=$('arcTeam')&&$('arcTeam').querySelector('.sgteam');if(tm&&ARCT)ARCT.appendChild(tm);
  ['sgArcPat','sgArcSes','arcBot','fxArcSheet'].forEach(id=>{const el=$(id);if(el)el.hidden=true});$('sgArcPat').innerHTML='';
  const c=$('sgImpW').closest('section');if(c)c.hidden=false;const asp=document.querySelector('#viewSurg .sgteam .grp>span');if(asp)asp.textContent='پزشک دستیار امروز *'}
function exitPaperSurgeryPage(reopen){const A=SURG&&SURG.arc,b=(A&&A.back)||'list';FXA=null;show(b);if(b==='list')try{renderList()}catch(e){}if(reopen&&A&&A.file)openPatientFile(A.file,A.name,'tl')}
/* patient data on top, money and status at the bottom (the old sheet's fields, so reading and saving stay the same) */
function renderPaperSurgeryDetails(){const A=FXA,docs=paperFileDoctorNames();
  $('sgArcPat').innerHTML=`<p class="note">برای بیماران قبلی که پرونده‌ی کاغذی دارند: مشخصات بیمار، و پایین‌تر هر جلسه‌ی جراحی با تاریخ خودش (مثل صفحه‌ی روز جراحی). بعد از ذخیره، اسکن یا عکس پرونده‌ی کاغذی را در بخش «تصاویر» پرونده اضافه کنید.</p>
  <datalist id="fxDocs">${docs.map(b=>`<option value="${esc(b)}">`).join('')}</datalist>
  <div class="arcg">
   <label class="f">نام و نام خانوادگی *<input id="fxa_name" value="${esc(A.name||'')}"></label><label class="f">شماره پرونده‌ی کاغذی<input id="fxa_file" maxlength="20" value="${esc(faD(A.file||''))}"></label>
   <label class="f">موبایل<input id="fxa_phone" inputmode="tel" value="${esc(faD(A.phone||''))}"></label><label class="f">کد ملی<input id="fxa_nid" inputmode="numeric" value="${esc(faD(A.nid||''))}"></label>
   <label class="f">سن<input id="fxa_age" inputmode="numeric" value="${esc(faD(A.age||''))}"></label><label class="f">شهر<input id="fxa_city" value="${esc(A.city||'')}"></label>
   <label class="f">پزشک پرونده<input id="fxa_doc" list="fxDocs" value="${esc(A.doc||'')}"></label><label class="f">تاریخ اولین مراجعه<input id="fxa_day" placeholder="۱۴۰۲/۰۳/۱۵" value="${esc(A.dayJ||'')}"></label></div>`;
  openHtmlSheet('fxArcSheet',`<h2>هزینه‌ها، پرداخت‌های قبلی و وضعیت پرونده</h2>
  ${paperFileVisitsHTML(A)}
  <label class="f">درمان‌های دیگر (اگر در جلسه‌های بالا نیامده)<textarea id="fxa_other" rows="2" maxlength="2000">${esc(A.other||'')}</textarea></label>
  <label class="f">توضیحات<textarea id="fxa_note" rows="2" maxlength="3000">${esc(A.note||'')}</textarea></label>
  ${A.id?'':`<div class="grp"><span>وضعیت پرونده</span><div class="chips" role="group"><button class="chip" type="button" data-fxaopen="0" aria-pressed="${!A.open}">بسته — درمان تمام شده</button><button class="chip" type="button" data-fxaopen="1" aria-pressed="${!!A.open}">باز — ادامه‌ی درمان</button></div></div>
  <div id="fxaOpenW" class="arcg"${A.open?'':' hidden'}>
   <label class="f">نوع پروتز<select id="fxa_type">${Object.keys(FX_TY).map(k=>`<option value="${k}"${k===(A.type||'fix')?' selected':''}>${FX_TY[k]}</option>`).join('')}</select></label>
   <label class="f">مرحله‌ی فعلی<select id="fxa_stage">${paperFileStageOptions(A.type||'fix',A.stage||'imprw')}</select></label>
   <label class="f">تاریخ پیگیری / نوبت (برای آنکاوری یا قالب)<input id="fxa_due" placeholder="امروز" value="${esc(A.dueJ||'')}"></label></div>`}
  <div class="msg" id="fxaMsg"></div>
  <div class="btns"><button class="btn" type="button" id="fxaGo">${A.id?'ذخیره‌ی تغییرات':'ثبت پرونده در بایگانی'}</button><button class="btn ghost" type="button" id="arcCancel">انصراف</button></div>`)
  try{const s=$('fxArcSheet'),i=s&&s.firstElementChild;if(i&&!$('arcCost'))i.insertAdjacentHTML('afterbegin','<div id="arcCost" class="arccost"></div>');
  if(FXA&&!FXA.id){const v=$('fx2Vis');if(v){const box=[v.previousElementSibling,v.previousElementSibling&&v.previousElementSibling.previousElementSibling,v.previousElementSibling&&v.previousElementSibling.previousElementSibling&&v.previousElementSibling.previousElementSibling.previousElementSibling].filter(Boolean);
    box.concat([v,$('fx2VAdd'),$('fx2Sum')]).forEach(el=>{if(el&&el.tagName!=='DATALIST')el.hidden=true})}const hh=i&&i.querySelector('h2');if(hh)hh.textContent='وضعیت پرونده'}}catch(e){}
  loadUncoveringPrice().then(updatePaperSurgeryCost);updatePaperSurgeryCost();
}



