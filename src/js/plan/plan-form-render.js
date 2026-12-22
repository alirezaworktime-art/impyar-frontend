function renderForm__0(){
  if(CUR>=2&&!(CUR===2&&F.alt.mode==='text')&&!(F.alt.mode==='full'&&F.sx&&F.sx[CUR-2]))CUR=1;
  const textOnly=CUR===2&&F.alt.mode==='text';
  const head=CUR>=2?`<section class="card plan2"><h2>طرح درمان پیشنهادی ${fa(CUR)}<button type="button" class="btn sm ghost" id="altDel">حذف این طرح</button></h2>
      ${textOnly?`<label class="f">توضیحات طرح دوم<textarea id="altText" rows="7" placeholder="شرح طرح درمان پیشنهادی دوم…">${esc(F.alt.text)}</textarea></label>`
        :'<p class="note">این طرح از روی طرح ۱ کپی شده و بخش‌های ایمپلنت آن خالی است؛ نوع ایمپلنت یا جایگزین (اوردنچر، All on X، …) را مشخص کنید. در PDF بعد از طرح‌های قبلی می‌آید.</p>'}</section>`:'';
  document.getElementById('sections').innerHTML=head+(textOnly?'':SECTIONS.map(sectionHTML).join(''));
  document.getElementById('totalsCard').hidden=textOnly;
  if(!F.h.doc||F.h.doc==='')F.h.doc=MAIN_DOC;HDOC_O=F.h.doc!==MAIN_DOC;
  document.querySelectorAll('[data-h]').forEach(i=>i.value=F.h[i.dataset.h]||'');hdocSync();try{pSumRender()}catch(e){}
  ['n1','m2','n3','cs','cp','disc','cash','chq1'].forEach(k=>document.getElementById('p_'+k).value=F.pay[k]||'');
  const en=document.getElementById('editNote');
  if(F.status==='confirmed'||F.status==='modified'){en.hidden=false;en.textContent=`این فرم در ${F.jalali||''} ثبت شده است. اگر چیزی را عوض کنید و دوباره «ثبت نهایی» بزنید، PDF تازه ساخته و دوباره ایمیل می‌شود.`}else en.hidden=true;
  document.getElementById('confirmBtn').textContent=ROLE==='doctor'?'ارسال به مشاور':ROLE==='consultant'&&CF_ON&&!(F.status==='confirmed'||F.status==='modified')?'نتیجه‌ی مشاوره':(F.status==='confirmed'||F.status==='modified')?'تأیید ویرایش و دانلود PDF':'تأیید نهایی و دانلود PDF';
  document.getElementById('payCard').hidden=ROLE==='doctor';
  renderMed('f');const sn=document.getElementById('staffNote');sn.hidden=!F.note;sn.textContent=F.note?'توضیحات پذیرش: '+F.note:'';
  renderPlanSw();recalc();
  /* fx3 (was js/core/001-perf1.js): quote banner */try{fx3QBanner()}catch(e){}
  /* ux (3) compact plan form (was js/core/001-perf1.js) */try{uxFormSync()}catch(e){}
  /* R8 fx7a (was js/core/001-perf1.js): consultant «برگشت به پزشک طرح درمان» */try{fx7aBackShow()}catch(e){}}
/* renderForm layers 1..10 (were js/reception/012-pl11.js … js/plan/110-m48a.js): final version */
function renderForm(){const r=renderForm__0.apply(this,arguments);
  /* pl11 (owner 2026-11-05, was js/reception/012-pl11.js) */try{pl11Form()}catch(e){}
  /* pk1 (was js/consultant/031-pk1.js) */try{pk1Mount();pk1Refresh();pk1Rows()}catch(e){}
  /* pk3 (a) plan form: doctor / consultant (was js/tasks/033-pk3.js) */try{const pc=$('pCard');if(pc&&F&&F.id&&['doctor','consultant'].includes(ROLE))pk3Mount(pc.parentElement,F.id,PK3_STAGE[ROLE],{name:(F.h||{}).name||''},pc.nextSibling?'afterbegin':'beforeend');
  if(pc&&F&&F.id){const s=pc.parentElement.querySelector('.pk3n');if(s&&s.previousElementSibling!==pc)pc.insertAdjacentElement('afterend',s)}}catch(e){}
  /* q4 «فقط ایمپلنت» (was js/plan/041-q4.js) */q4Apply();
  /* q5 surgical guide (was js/plan/042-q5.js) */q5Mount();
  /* q6 doctor / consultant form: after the patient card (was js/reception/043-q6.js) */try{const pc=$('pCard');if(pc&&F&&F.id&&['doctor','consultant','manager'].includes(ROLE)){const ex=document.querySelector('#viewForm .q6strip');if(!ex||ex.dataset.q6plan!==F.id){if(ex)ex.remove();const id=F.id;q6Files(id).then(files=>{const pc2=$('pCard');if(pc2&&F&&F.id===id&&!document.querySelector('#viewForm .q6strip')){const n=pc2.nextElementSibling;(n&&n.classList&&n.classList.contains('pk3n')?n:pc2).insertAdjacentHTML('afterend',q6StripHTML(files,id))}})}}}catch(e){}
  /* q7 (owner 2026-11-10, was js/plan/044-q7.js) */q7Mount();try{q7RefCard()}catch(e){}
  /* m11 (owner 2026-11-11, was js/plan/059-m11.js) */try{m11Mode();m11Vis(true)}catch(e){}
  /* m15 (2) (owner 2026-11-11, was js/plan/063-m15.js) */try{if(ROLE==='doctor'){const s=document.querySelector('#viewForm .pk3n'),sec=$('sections');if(s&&sec&&sec.nextElementSibling!==s)sec.insertAdjacentElement('afterend',s)}}catch(e){}
  /* m48a (owner 2026-11-18, was js/plan/110-m48a.js) */m48GenMount();
  return r}
function renderPlanSw(){const m=F.alt.mode;
  const N=m==='full'?(F.sx||[]).length:0;
  document.getElementById('planSw').innerHTML=`<button type="button" class="ps" data-plan="1" aria-pressed="${CUR===1}">طرح ۱</button>`+
    (m==='none'?`<button type="button" class="ps add" id="altAdd">+ طرح دوم</button>`:m==='text'?`<button type="button" class="ps" data-plan="2" aria-pressed="${CUR===2}">طرح ۲ (توضیحات)</button>`:Array.from({length:N},(_,i)=>`<button type="button" class="ps" data-plan="${i+2}" aria-pressed="${CUR===i+2}">طرح ${fa(i+2)}</button>`).join('')+((ROLE==='doctor'||ROLE==='consultant')?`<button type="button" class="ps add" id="altAdd">+ طرح دیگر</button>`:''))}
