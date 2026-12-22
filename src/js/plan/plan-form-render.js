/* notes to the other departments, right after the patient card (doctor / consultant) */
function mountPlanFormNotes(){
  const pc=$('pCard');
  if(pc&&F&&F.id&&['doctor','consultant'].includes(ROLE))mountStageNotesPanel(pc.parentElement,F.id,PK3_STAGE[ROLE],{name:(F.h||{}).name||''},pc.nextSibling?'afterbegin':'beforeend');
  if(pc&&F&&F.id){const s=pc.parentElement.querySelector('.pk3n');if(s&&s.previousElementSibling!==pc)pc.insertAdjacentElement('afterend',s)}}

/* the patient's files strip under the patient card; the plan may have changed while the files were loading */
function mountPlanFormFiles(){
  const pc=$('pCard');
  if(!(pc&&F&&F.id&&['doctor','consultant','manager'].includes(ROLE)))return;
  const ex=document.querySelector('#viewForm .q6strip');
  if(ex&&ex.dataset.q6plan===F.id)return;
  if(ex)ex.remove();
  const id=F.id;
  loadPatientImages(id).then(files=>{
    const pc2=$('pCard');
    if(pc2&&F&&F.id===id&&!document.querySelector('#viewForm .q6strip')){
      const n=pc2.nextElementSibling;
      (n&&n.classList&&n.classList.contains('pk3n')?n:pc2).insertAdjacentHTML('afterend',patientImageStripHtml(files,id))}})}

/* doctor: the notes go under the treatment sections */
function moveDoctorNotesBelowSections(){
  if(ROLE!=='doctor')return;
  const s=document.querySelector('#viewForm .pk3n'),sec=$('sections');
  if(s&&sec&&sec.nextElementSibling!==s)sec.insertAdjacentElement('afterend',s)}

function renderForm(){
  if(CUR>=2&&!(CUR===2&&F.alt.mode==='text')&&!(F.alt.mode==='full'&&F.sx&&F.sx[CUR-2]))CUR=1;
  const textOnly=CUR===2&&F.alt.mode==='text';
  const head=CUR>=2?`<section class="card plan2"><h2>طرح درمان پیشنهادی ${fa(CUR)}<button type="button" class="btn sm ghost" id="altDel">حذف این طرح</button></h2>
      ${textOnly?`<label class="f">توضیحات طرح دوم<textarea id="altText" rows="7" placeholder="شرح طرح درمان پیشنهادی دوم…">${esc(F.alt.text)}</textarea></label>`
        :'<p class="note">این طرح از روی طرح ۱ کپی شده و بخش‌های ایمپلنت آن خالی است؛ نوع ایمپلنت یا جایگزین (اوردنچر، All on X، …) را مشخص کنید. در PDF بعد از طرح‌های قبلی می‌آید.</p>'}</section>`:'';
  document.getElementById('sections').innerHTML=head+(textOnly?'':SECTIONS.map(sectionHTML).join(''));
  document.getElementById('totalsCard').hidden=textOnly;
  if(!F.h.doc||F.h.doc==='')F.h.doc=MAIN_DOC;HDOC_O=F.h.doc!==MAIN_DOC;
  document.querySelectorAll('[data-h]').forEach(i=>i.value=F.h[i.dataset.h]||'');syncDoctorChoice();try{renderPlanPatientSummary()}catch(e){}
  ['n1','m2','n3','cs','cp','disc','cash','chq1'].forEach(k=>document.getElementById('p_'+k).value=F.pay[k]||'');
  const en=document.getElementById('editNote');
  if(F.status==='confirmed'||F.status==='modified'){en.hidden=false;en.textContent=`این فرم در ${F.jalali||''} ثبت شده است. اگر چیزی را عوض کنید و دوباره «ثبت نهایی» بزنید، PDF تازه ساخته و دوباره ایمیل می‌شود.`}else en.hidden=true;
  document.getElementById('confirmBtn').textContent=ROLE==='doctor'?'ارسال به مشاور':ROLE==='consultant'&&CF_ON&&!(F.status==='confirmed'||F.status==='modified')?'نتیجه‌ی مشاوره':(F.status==='confirmed'||F.status==='modified')?'تأیید ویرایش و دانلود PDF':'تأیید نهایی و دانلود PDF';
  document.getElementById('payCard').hidden=ROLE==='doctor';
  renderMed('f');const sn=document.getElementById('staffNote');sn.hidden=!F.note;sn.textContent=F.note?'توضیحات پذیرش: '+F.note:'';
  renderPlanSwitch();recalc();
  /* quote banner */try{renderQuoteBanner()}catch(e){}
  /* compact plan form */try{syncPlanFormFold()}catch(e){}
  /* consultant «برگشت به پزشک طرح درمان» */try{toggleSendBackToDoctor()}catch(e){}
  try{applySingleTreatmentLayout()}catch(e){}
  try{mountPlanDiscountGuide();refreshPlanDiscountGuide();renderPlanDiscountRows()}catch(e){}
  try{mountPlanFormNotes()}catch(e){}
  applyImplantOnlyMode(); /* «فقط ایمپلنت» */
  mountSurgicalGuideCard(); /* surgical guide */
  try{mountPlanFormFiles()}catch(e){}
  mountOtherPlansCard();try{updateBrandReferralCard()}catch(e){}
  try{renderTreatmentScopeChips();updateUnselectedTreatments(true)}catch(e){}
  try{moveDoctorNotesBelowSections()}catch(e){}
  mountGeneralVisitCard()}
function renderPlanSwitch(){const m=F.alt.mode;
  const N=m==='full'?(F.sx||[]).length:0;
  document.getElementById('planSw').innerHTML=`<button type="button" class="ps" data-plan="1" aria-pressed="${CUR===1}">طرح ۱</button>`+
    (m==='none'?`<button type="button" class="ps add" id="altAdd">+ طرح دوم</button>`:m==='text'?`<button type="button" class="ps" data-plan="2" aria-pressed="${CUR===2}">طرح ۲ (توضیحات)</button>`:Array.from({length:N},(_,i)=>`<button type="button" class="ps" data-plan="${i+2}" aria-pressed="${CUR===i+2}">طرح ${fa(i+2)}</button>`).join('')+((ROLE==='doctor'||ROLE==='consultant')?`<button type="button" class="ps add" id="altAdd">+ طرح دیگر</button>`:''))}
