/* paperFileStageOptionsHTML: earlier versions replaced by the layer below (dead at run time), folded away */
function paperFileStageOptionsHTML(){
  const cur=A6?A6.stage:'';let h=A7_ST.map(([k,l])=>`<option value="${k}"${k===cur?' selected':''}>${esc(l)}</option>`).join('');
  // implant-only / prosthesis-only file: just the stages that belong to it
  const o=m2Only();
  if(o){
    const d = document.createElement('select'); d.innerHTML = h; [...d.options].forEach(x => { const ok = o === 'i' ? M2_ST_I.includes(x.value) : !M2_ST_P0.includes(x.value); if (!ok) x.remove() });
  if (A6 && ![...d.options].some(x => x.value === A6.stage) && d.options[0]) { A6.stage = d.options[0].value; A6.type = (typeof A7_TYPE !== 'undefined' && A7_TYPE[A6.stage]) || 'fix' }
  [...d.options].forEach(x => { x.selected = A6 && x.value === A6.stage; if (x.selected) x.setAttribute('selected', ''); else x.removeAttribute('selected') }); h = d.innerHTML
  }
  try{h+=`<optgroup label="مراحل فرعی (مرحله‌ی اصلی درمان عوض نمی‌شود)">${Object.keys(M29_SUB).map(k=>`<option value="${k}"${A6.stage===k?' selected':''}>${M29_SUB[k]}</option>`).join('')}</optgroup>`}catch(e){}
  return h
}
/* default due day of the next setConfirmStep of an archive patient, counted from the last treatment day (never before today) */
function defaultPaperFileDueDate(){const last=A6.lines.map(l=>l.day).filter(Boolean).sort().pop()||tDay(),st=A6.stage,ko=A6.lines.some(l=>l.k==='imp'&&arcG(l.b)==='ko');
  if(!['unc','imprw','sut'].includes(st))return {d:'',clamp:false};let d=st==='sut'?dAdd(last,14):mAdd(last,st==='unc'&&ko?4:3);const clamp=d<tDay();if(clamp)d=tDay();
  /* impression: two weeks after the last uncovering, when there was one */
  try{if(st==='imprw'){const u=A6.lines.filter(l=>l.k==='unc'&&l.day).map(l=>l.day).sort().pop();if(u){let d=dAdd(u,14);const clamp=d<tDay();if(clamp)d=tDay();return {d,clamp}}}}catch(e){}
  return {d,clamp}}
/* renderPaperFile: base + layers folded (was archive/017-arc10.js, archive/023-arc11.js, archive/025-arc13.js, archive/051-m2.js, archive/082-m34.js, plan/098-m43d.js, archive/117-m51a.js) */
function renderPaperFile(){
  /* m43d (owner, 2026-11-17): a new setConfirmStep follows the tariff until an amount is typed (was plan/098-m43d.js) */try{fillPaperProsthesisPrices()}catch(e){}
  /* m34 (owner, 2026-11-16): deleting the shown tab shows another tab of the same session (was archive/082-m34.js) */try { if (A6) for (const g of Object.keys(M34A)) { const sib = A6.lines.filter(x => x.k === 'imp' && m34G(x) === g); if (!sib.length) delete M34A[g] } } catch (e) {}
  /* m2 (owner, 2026-11-10): keep the All on X / overdenture companions in setConfirmStep (was archive/051-m2.js) */try { syncFullArchImplantLines() } catch (e) {}
  /* arc11 (2): the re-implant lines live in the «پایه ایمپلنت» card (was archive/023-arc11.js) */if(A6&&A6.lines&&A6.lines.some(l=>l.k==='reimp'))A6.op.add('imp');
  const r=renderPaperFileBase.apply(this,arguments);
  /* arc10 (5): notes for the next departments, at the end of the form (was archive/017-arc10.js) */try { mountPaperNotesForm() } catch (e) { }
  /* arc11 (1): uncover 1…7 months after the last treatment (was archive/023-arc11.js) */try{mountUncoverMonthChips()}catch(e){}
  /* arc13: abutment / pontic marks on the prosthesis chart (was archive/025-arc13.js) */try{(A6&&A6.lines||[]).filter(l=>l.k==='pros').forEach(l=>{const pt=l.pt||{};document.querySelectorAll(`.a13ch [data-a6t][data-l="${l.id}"]`).forEach(b=>{const t=b.dataset.a6t,on=l.teeth.includes(t);b.classList.toggle('a13pa',on&&pt[t]!=='p');b.classList.toggle('a13pp',on&&pt[t]==='p');b.title=on?(pt[t]==='p'?'پونتیک':'پایه'):''})})}catch(e){}
  /* m2 (owner, 2026-11-10): «کامل / فقط ایمپلنت / فقط پروتز» under the patient details (was archive/051-m2.js) */try { const R = $('a6Root'), g = R && R.querySelector('section.card .a6g2'); if (g && !R.querySelector('.m2only')) { const o = m2Only();
      g.insertAdjacentHTML('afterend', `<div class="grp m2only"><span>نوع درمان بیمار</span><div class="chips" role="radiogroup" aria-label="نوع درمان">${Object.entries(M2_ONLY).map(([k, t]) => `<button type="button" class="chip" role="radio" data-m2only="${k}" aria-pressed="${o === k}" aria-checked="${o === k}">${t}</button>`).join('')}</div>${o === 'i' ? '<small class="note">بخش‌های پروتز (مراحل پروتز، روکش، روکش موقت، سهم پروتز All on X و اوردنچر) بسته است و مرحله‌ها تا آنکاوری است.</small>' : o === 'p' ? '<small class="note">بخش‌های جراحی بسته است؛ برند و سایز ایمپلنت اختیاری است، از انبار کم نمی‌شود و مرحله‌ها از قالب‌گیری است.</small>' : ''}</div>`) } } catch (e) {}
  /* m51a (owner, 2026-11-18): a repeated file number / national id is announced again after a redraw (was archive/117-m51a.js) */try { if (!$('m51Dup') && M51.res && (M51.res.file || (M51.res.nid || []).length)) m51Later(30) } catch (e) { }
  return r}
function renderPaperFileBase(){const R=$('a6Root');if(!R||!A6)return;const S=A6,keys=[];
  A6CAT.forEach(x=>{const key=x.g||x.k;if(!keys.includes(key)&&S.op.has(key))keys.push(key)});
  const docs=paperFileDoctorOptions(S.doc),mo=a6Money0(),cat=[...new Set((SET.catalog||[]).map(c=>c.b).filter(Boolean))];
  R.innerHTML=`<datalist id="a6Br">${cat.map(b=>`<option value="${esc(b)}">`).join('')}</datalist>
  <div class="a6w"><nav class="a6lst a6r" aria-label="جراحی‌ها"><b class="a6lh2">جراحی‌ها</b>${paperTreatmentButtonsHTML('R')}</nav>
  <div class="a6main">
   <section class="card"><h2>${S.id?'ویرایش پرونده‌ی جا مانده':'افزودن پرونده‌ی جا مانده (بیماران قبلی / پرونده‌ی کاغذی)'}</h2>
    <p class="note">هر درمان را از فهرست کنار صفحه باز کنید؛ هر درمان می‌تواند چند جلسه با تاریخ و پزشک خودش داشته باشد. بعد از ذخیره، اسکن پرونده‌ی کاغذی را در «تصاویر» اضافه کنید.</p>
    <div class="a6g2"><label class="f">نام و نام خانوادگی *<input data-a6h="name" value="${esc(S.name)}"></label><label class="f">شماره پرونده‌ی کاغذی<input data-a6h="pfile" maxlength="20" value="${esc(faD(S.pfile||''))}"><small class="a6def">همین شماره، شماره پرونده‌ی سایت می‌شود؛ تکراری قبول نمی‌شود.</small></label>
     <label class="f">موبایل<input data-a6h="phone" inputmode="tel" value="${esc(faD(S.phone))}"></label><label class="f">کد ملی<input data-a6h="nid" inputmode="numeric" value="${esc(faD(S.nid))}"></label>
     <label class="f">سن<input data-a6h="age" inputmode="numeric" value="${esc(faD(S.age))}"></label><label class="f">شهر<input data-a6h="city" value="${esc(S.city)}"></label>
     </div>${paperRadiographsHtml()}
    ${S.legacy?'<div class="banner info">این پرونده با فرم قبلی ثبت شده بود؛ درمان‌ها با تاریخ و تعرفه‌ی همان زمان به فهرست تازه آمده‌اند. پیش از ذخیره بررسی کنید.</div>':''}</section>
   <div id="a6Secs">${keys.map(k=>A6G[k]?paperTreatmentGroupHTML(k):paperTreatmentPanelHTML(k)).join('')||'<section class="card"><p class="note">هنوز درمانی باز نشده. از فهرست «جراحی‌ها» (راست) یا «سایر» (چپ) درمان را بزنید.</p></section>'}</div>
   ${mo?`<section class="card" id="a6Money">${paperFileMoneyHTML()}</section>`:''}
   <section class="card"><label class="f">توضیحات<textarea data-a6h="note" rows="2" maxlength="3000">${esc(S.note)}</textarea></label>
    ${UX7_SUT(S)}
    ${`<div class="grp"><span>وضعیت پرونده</span><div class="chips" role="group"><button class="chip" type="button" data-a6open="0" aria-pressed="${!S.open}">بسته — درمان تمام شده</button><button class="chip" type="button" data-a6open="1" aria-pressed="${!!S.open}">باز — بیمار منتظر مرحله‌ی بعد است</button></div></div>
    ${S.open?`<div class="a6g2">
     <label class="f">بیمار در انتظار چه مرحله‌ای است<select id="a6Stage">${paperFileStageOptionsHTML()}</select></label>
     ${['unc','imprw','sut','impw','exam','fup'].includes(S.stage)?`<label class="f">${S.stage==='exam'?'تاریخ معاینه':'تاریخ پیگیری'} *<input id="a6Due" data-jd="1" placeholder="۱۴۰۵/۰۹/۱۰" value="${esc(S.dueJ)}" autocomplete="off"><small class="a6def" id="a6DueH"></small></label>`:'<p class="note">برای این مرحله کار پیگیری ساخته نمی‌شود؛ بیمار در فهرست «پروتز بی‌نوبت» منشی می‌آید.</p>'}</div>`:''}`}
    <div class="msg" id="a6Msg" role="alert"></div>
    <div class="btns"><button class="btn" type="button" id="a6Save">${S.id?'ذخیره‌ی تغییرات':'ثبت پرونده در بایگانی'}</button><button class="btn ghost" type="button" id="a6Cancel">انصراف</button></div></section>
  </div>
  <nav class="a6lst a6lft" aria-label="پروتز و سایر"><b class="a6lh2">پروتز و سایر</b>${paperTreatmentButtonsHTML('L')}</nav></div>`;
  updatePaperFileDueDate()}
function updatePaperFileDueDate(){const i=$('a6Due');if(!i||!A6)return;if(!A6.dueTouched){const x=defaultPaperFileDueDate();A6.dueJ=x.d?jDay(x.d):'';i.value=A6.dueJ;const hh=$('a6DueH');if(hh)hh.textContent=x.clamp?'تاریخ پیش‌فرض (از آخرین درمان) گذشته بود؛ امروز گذاشته شد. تاریخ درست را بزنید.':'پیش‌فرض از تاریخ آخرین درمان'}}
function renderPaperFileMoney(){const m=$('a6Money');if(!m||!A6)return;const f=document.activeElement,fid=f&&f.closest&&f.closest('#a6Money')?(f.dataset.a6dv?'[data-a6dv="'+f.dataset.a6dv+'"]':f.id?'#'+f.id:f.dataset.a6pf?`[data-a6pf="${f.dataset.a6pf}"][data-p="${f.dataset.p}"]`:''):'',ss=fid&&f.selectionStart;
  m.innerHTML=paperFileMoneyHTML();if(fid){const n=m.querySelector(fid);if(n){n.focus();try{n.setSelectionRange(n.value.length,n.value.length)}catch(e){}}}}
const a6L=id=>A6.lines.find(l=>l.id===id),a6Pp=id=>A6.pays.find(p=>p.id===id);
/* addPaperFileLine: base + layers folded (was archive/002-ux7.js, archive/016-arc9.js, archive/017-arc10.js, archive/025-arc13.js, archive/077-m29.js, plan/098-m43d.js) */
function addPaperFileLine(k){const c=A6C[k],last=A6.lines.filter(l=>l.k===k).pop()||{};const l={id:a6Id('l'),k,dayJ:A6.last.dayJ||'',day:A6.last.day||'',doc:last.doc||A6.last.doc||'',teeth:[],n:c.m==='t'?0:'',price:0,sut:'',txt:'',imp:{},b:last.b||''};l.price=c.p(l)||0;A6.lines.push(l);
  /* ux7: one suture field for the paper file (was archive/002-ux7.js) */try{if(A6)l.sut=A6.sut||''}catch(e){}
  /* arc9 (1): default doctor of pontic / uncover = «پزشک کلینیک»; (3) surgical guide (was archive/016-arc9.js) */try { if (l && (k === 'pon' || k === 'unc') && !l.doc) l.doc = ARC_DOC; /* (1) */ if (l && k === 'sgd') { l.scan = 'U'; l.n = 1 } } catch (e) { }
  /* arc10 (4): pontic + uncover: «پزشک کلینیک» only (was archive/017-arc10.js) */if (l && A10_LOCK[k]) l.doc = ARC_DOC;
  /* arc13: «مراحل پروتز» / «پایه ایمپلنت» new session (was archive/025-arc13.js) */if(l&&k==='pros'){l.n=1;l.ty='';l.pt={};l.redo=false;l.cem='';l.price=0}if(l&&k==='imp')l.ri=0;
  /* m29 (owner, 2026-11-14): «فیلد شدن ایمپلنت» is free (was archive/077-m29.js) */try{if(l&&k==='ifail'){l.price=0;l.rm=''}}catch(e){}
  /* m43d (owner, 2026-11-17): Essix / denture by jaw; a new prosthesis setConfirmStep follows the tariff (was plan/098-m43d.js) */try{if(l&&(k==='esx'||k==='dnt')){l.scan='U';l.n=1;l.teeth=[]}if(l&&k==='pros'){l.m43new=1;l.pm=0}}catch(e){}
  return l}
