/* the lab order form inside the patient file */


/* ---------- ponly: prosthesis-only patients, abutment/pontic required in the lab order, full patient info for the prosthesis doctor ---------- */
const l4Map=j=>(j&&j.pros&&j.pros.map)||{};
const l4HasA=j=>Object.values(l4Map(j)).includes('a');

/* prosthesis doctor: patient info + abutment/pontic on top of the lab order */
function prosthesisPatientInfoHTML(j){const r=fromDoc(PF.id,j.data||{}),h=r.h||{},imp=placedImplantsOf(j),ms=medShort(r.med);let lines=[];try{lines=describeUsedSections(r.s||{})}catch(e){}
  const kv=[['نام',h.name],['سن',h.age&&faD(h.age)],['موبایل',h.phone&&faD(h.phone)],['پزشک طرح',h.doc],['پذیرش',h.date]].filter(x=>x[1]);
  return `<section class="l4info"><div class="row1"><b>اطلاعات بیمار</b>${h.pOnly?'<span class="pill wait">فقط پروتز · ایمپلنت در جای دیگر</span>':''}</div>
    <div class="l2info">${kv.map(([k,v])=>`<div><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>
    <div class="meta"><b>سابقه‌ی پزشکی:</b> ${ms?`<span class="late">${esc(ms)}</span>`:'مورد خاصی ثبت نشده'}${r.note?' · '+esc(r.note):''}</div>
    ${lines.length?`<div class="meta"><b>طرح تأییدشده:</b> ${lines.map(l=>esc(l.t)+(l.d&&l.d!=='—'?' ('+esc(l.d)+')':'')).join(' · ')}</div>`:''}
    <div class="meta"><b>ایمپلنت‌ها:</b> ${Object.keys(imp).length?Object.keys(imp).map(k=>esc(toothTxt([k]))+' '+esc(impTxt(imp[k]))).join('؛ '):h.pOnly?'در جای دیگر کاشته شده؛ برند و سیستم را در «سیستم ایمپلنت» بنویسید':'در جلسات جراحی ثبت نشده'}</div></section>`}
/* fileProsthesisTabHtml layer: folded into fileProsthesisTabHtml (js/core/001-perf1.js) */
/* labOrderFormHtml layer: folded into labOrderFormHtml (js/core/001-perf1.js) */


/* ---------- lab3: one-click «انجام شد» uses the existing data-l2step handler ---------- */

/* ---------- psess: «جلسه‌ی پروتز» — full read-only file for the prosthesis doctor + work of this session + lab order ---------- */
const L5W={impr:'قالب‌گیری',rscr:'امتحان رزین پیچ‌شونده',rabt:'امتحان رزین اباتمنت',deliv:'تحویل روکش',other:'سایر'};
/* L5: one var; its value at load is the lab5 state object (was set by a second «var L5» at lab5, 2026-10-30; nothing reads L5 in between) */
var L5={sec:'bench',mine:0,boot:null,list:{},led:{},rep:null,fm:{},seenNf:null,notified:{},open:{}},QPSESS=[];
/* Opens the prosthesis session of a patient. */
async function openProsthesisSession(id,name,aid){await startProsthesisSession(id,name,aid);
  try{if(L5&&!L5.pk4){resetProsthesisStep();renderPatientFile()}}catch(e){}}

async function startProsthesisSession(id,name,aid){LOF=[];await openPatientFile(id,name,'pros');if(!PF||PF.id!==id)return;
  if(!PF.j.pros){toast('مرحله‌ی پروتز این بیمار شروع نشده؛ در پرونده «شروع از قالب‌گیری» را بزنید.',1);return}
  L5={id,aid:aid||'',work:'',res:'',note:''};PF.sess=L5;const st=PF.j.pros.stage;L5.work=['heal','tmpd','impr','lab'].includes(st)?'impr':st==='deliv'?'deliv':PR2.TEST&&PR2.TEST.includes(st)?(st==='rabt'?'rabt':'rscr'):'';
  if(L5.work&&!LO)initLabOrderForm(PF.j);renderPatientFile();try{$('pfSheet').querySelector('.in').scrollTop=0}catch(e){}}
function readProsthesisSession(){if(!L5)return;const n=$('ps_note');if(n)L5.note=n.value;try{if(LO)readLabOrderForm()}catch(e){}}
function prosthesisHistoryHTML(j){const sg=j.surg||{},ses=sg.sessions||[],pr=j.pros||{},labs=j.labs||[];let h='';
  h+=`<div class="l5sec"><b>جلسات جراحی</b>${ses.length?`<ul>${ses.map(ss=>{let ll=[];try{ll=describeUsedSections(sectionsFromDoc(ss.s||{}))}catch(e){}const imp=Object.keys(ss.imp||{});return `<li><b>جلسه‌ی ${fa(ss.n||0)}</b><small>${esc(jd(ss.at))}${ss.by?' · '+esc(ss.by):''}</small><div>${esc(ll.map(l=>l.t+(l.d&&l.d!=='—'?' ('+l.d+')':'')).join(' · '))}</div>${imp.length?`<div>ایمپلنت: ${esc(imp.map(k=>toothTxt([k])+' '+impTxt(ss.imp[k])).join('؛ '))}</div>`:''}</li>`}).join('')}</ul>`:'<div class="meta">جلسه‌ی جراحی در این کلینیک ثبت نشده.</div>'}</div>`;
  const S=Array.isArray(pr.sess)?pr.sess:[];if(S.length)h+=`<div class="l5sec"><b>جلسه‌های پروتز قبلی</b><ul>${S.slice().reverse().map(s=>`<li><b>${esc(L5W[s.work]||s.work)}${s.res?(s.res==='ok'?' — تأیید':' — اصلاح'):''}</b><small>${esc(jd(s.at))}${s.by?' · '+esc(s.by):''}</small>${s.note?'<div>'+esc(s.note)+'</div>':''}</li>`).join('')}</ul></div>`;
  if(labs.length)h+=`<div class="l5sec"><b>سفارش‌های لابراتوار</b><ul>${labs.slice().reverse().map(l=>{const d=l.data||{};return `<li><b>${l.no?'#'+esc(faD(l.no))+' · ':''}${esc(LST[l.st]||l.st)}</b><small>${esc(jd(l.created))}</small><div>${esc([LFOR[d.for]||'',d.wt||'',toothTxt(d.teeth||[]),labCurrentStepText(d)].filter(Boolean).join(' · '))}</div>${labOrderDetailButton(l)}</li>`}).join('')}</ul></div>`;
  if((pr.log||[]).length)h+=`<div class="l5sec"><b>سابقه‌ی مراحل پروتز و آنکاوری</b><ul>${pr.log.slice().reverse().slice(0,25).map(g=>`<li><b>${esc(PSTN[g.k]||pr2Lbl(g.k,pr2T(pr))||g.k)}</b><small>${esc(jt(g.at))}${g.by?' · '+esc(g.by):''}</small>${g.note?'<div>'+esc(g.note)+'</div>':''}</li>`).join('')}</ul></div>`;
  return h}
/* The prosthesis session of the doctor, drawn inside the file sheet. */
function renderProsthesisSession(){
  try{if(L5&&L5.m47)fillLabOrderTeeth()}catch(e){}
  drawProsthesisSession();
  /* the tasks of this stage come right after the «read only» line */
  try{const b=$('pfBody');if(b&&PF&&PF.id){const st=PF.j&&PF.j.ntStage||'impr';const ro=b.querySelector('.l5ro');b.insertAdjacentHTML('afterbegin',stageNotesPanelHtml(PF.id,st,{name:$('pfTitle').textContent.replace(/^.*·\s*/,'')}));if(ro)ro.insertAdjacentElement('afterend',b.querySelector('.pk3n'));fillStageNotesPanel(b.querySelector('.pk3n'))}}catch(e){}
  addSessionTeethAndHistory();
  try{const b=$('pfBody');if(b&&PF&&PF.id&&PF.j){const w=b.querySelector('.l5work');(w||b).insertAdjacentHTML(w?'afterend':'afterbegin',patientImageStripHtml(PF.j.files||[],PF.id))}}catch(e){}
  try{updateSessionLabOrder()}catch(e){console.error('m47a',e)}}

function drawProsthesisSession(){const {j}=PF,s=L5,name=(fromDoc(PF.id,j.data||{}).h||{}).name||'';$('pfTitle').textContent='جلسه‌ی پروتز · '+name;
  const stg=j.pros?(PSTN[j.pros.stage]||pr2Lbl(j.pros.stage,pr2T(j.pros))||j.pros.stage):'';
  let w=`<section class="l5work"><h3>کار این جلسه</h3><div class="meta">مرحله‌ی فعلی: <b>${esc(stg)}</b></div>
    <div class="chips">${Object.keys(L5W).map(k=>`<button type="button" class="chip" data-l5w="${k}" aria-pressed="${s.work===k}">${L5W[k]}</button>`).join('')}</div>`;
  if(s.work==='rscr'||s.work==='rabt')w+=`<div class="grp"><span>نتیجه‌ی امتحان</span><div class="chips"><button type="button" class="chip" data-l5r="ok" aria-pressed="${s.res==='ok'}">تأیید — مرحله‌ی بعد</button><button type="button" class="chip" data-l5r="redo" aria-pressed="${s.res==='redo'}">اصلاح — برگشت به لابراتوار</button></div></div>`;
  w+=`<label class="f full">توضیح پزشک${s.work==='other'||s.res==='redo'?' (لازم)':' (اختیاری)'}<textarea id="ps_note" rows="2">${esc(s.note||'')}</textarea></label>`;
  if(s.work){if(!LO)initLabOrderForm(j);let lf='';try{lf=labOrderFormHtml(j)}catch(e){lf=''}lf=lf.replace(/<div class="btns"><button class="btn" type="button" id="loSend">[\s\S]*?<\/div><\/div>$/,'</div>');w+=lf+'<p class="note">سفارش لابراتوار اختیاری است؛ با «ثبت جلسه بدون سفارش» پرونده به کارتابل منشی می‌رود و بعداً از پرونده سفارش ثبت می‌شود.</p>'}
  w+=`<div class="msg" id="l5Msg"></div></section>`;
  $('pfBody').innerHTML=`<p class="l5ro">پرونده فقط برای دیدن است؛ مشخصات و کارهای انجام‌شده از این صفحه تغییر نمی‌کند.</p>`+prosthesisSummaryHTML(j)+w;
  const A=[];if(s.work)A.push(`<button class="btn main" type="button" id="l5Lab">ثبت جلسه و ارجاع به لابراتوار</button><button class="btn ghost" type="button" id="l5Save">ثبت جلسه بدون سفارش</button>`);else A.push(`<button class="btn main" type="button" id="l5Save">ثبت جلسه</button>`);
  A.push(`<button class="btn ghost sm" type="button" id="l5Full">پرونده‌ی کامل</button><button class="btn ghost sm" id="pfClose" type="button">بستن</button>`);$('pfActs').innerHTML=A.join('')}

// Teeth, cement and amount of this session under the work chips; the earlier sessions above the work.
function addSessionTeethAndHistory(){try{if(!L5)return;if(!L5.pk4)resetProsthesisStep();const w=document.querySelector('#pfBody .l5work');if(!w)return;const ch=w.querySelector('.chips');if(ch&&!w.querySelector('.pk4b'))ch.insertAdjacentHTML('afterend',prosthesisStepFormHTML());if(!document.querySelector('#pfBody .pk4h')){const pv=previousProsthesisSessionsHTML(PF.j);if(pv)w.insertAdjacentHTML('beforebegin',pv)}}catch(e){}}

/* the tooth map and the cement type are asked before saving; false = something is missing (the message is shown) */
function sessionTeethAndCementOk(){try{readProsthesisSession();const s=L5,m=$('l5Msg'),err=t=>{m.className='msg err';m.textContent=t;m.scrollIntoView({block:'center'})};
  if(s&&s.work){
    if(PK4_TEETH[s.work]&&!Object.keys(s.pt||{}).length){err('دندان‌های پایه / پونتیک این جلسه را روی شکل بزنید.');return false}
    if(s.work==='cem'&&!s.cem){err('نوع چسب را انتخاب کنید (Kerr / GC / PC).');return false}}}catch(e){}
  return true}

/* saves a prosthesis session. Owner 2026-11-23: there is no work-order sheet any more, so both buttons save the session
   without an order (withLab is ignored) and the server opens the lab item itself */
async function submitProsthesisSession(withLab,b){
  if(!sessionTeethAndCementOk())return;
  if(V9&&V9.on){alertMsg('اول ضبط صدا را تمام کنید.');return}
  readProsthesisSession();const m=$('l5Msg'),s=L5,{id}=PF,err=t=>{m.className='msg err';m.textContent=t;m.scrollIntoView({block:'center'})};
  if(!s.work)return err('کار این جلسه را انتخاب کنید.');if((s.work==='rscr'||s.work==='rabt')&&!s.res)return err('نتیجه‌ی امتحان را بزنید.');if((s.work==='other'||s.res==='redo')&&!String(s.note).trim())return err('توضیح را بنویسید.');
  const p={id,aid:s.aid,work:s.work,result:s.res,note:s.note,by:USERNAME||ROLE_LBL[ROLE]};
  if(s.work==='impr'&&LO)p.imp={meth:LO.meth,shade:LO.shade,abut:LO.abut,ret:LO.ret};
  if(!b.dataset.sid)b.dataset.sid=uuid();p.sendId=b.dataset.sid;
  b.disabled=true;m.className='msg';m.textContent='در حال ثبت…';
  try{const r=await api('prosSess',p);
    LO=null;LOF=[];const nm=$('pfTitle').textContent;L5=null;PF.sess=null;$('pfSheet').hidden=true;
    toast(r.msg||'جلسه ثبت شد؛ پرونده به کارتابل منشی رفت.');
    pollQueue(true);try{if(!$('viewPday').hidden)loadProsthesisDayBoard()}catch(e){}}
  catch(e){err(e.message)}finally{b.disabled=false}}
/* entry points: referral card, prosthesis-day cards, patient name */


__onReady(()=>{document.addEventListener('click',e=>{const nmEl=e.target.closest&&e.target.closest('[data-l5nm]');if(nmEl&&ROLE&&['surgery','doctor'].includes(ROLE)){openProsthesisSession(nmEl.dataset.l5nm,nmEl.dataset.l5n,nmEl.dataset.aid||'');return}
  const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.l5){e.stopImmediatePropagation();openProsthesisSession(t.dataset.l5,t.dataset.l5n,t.dataset.aid||'');return}
  if(!L5||!PF||PF.sess!==L5)return;
  if(t.dataset.l5w){readProsthesisSession();L5.work=t.dataset.l5w;L5.res='';if(L5.work&&!LO)initLabOrderForm(PF.j);renderPatientFile();return}
  if(t.dataset.l5r){readProsthesisSession();L5.res=t.dataset.l5r;renderPatientFile();return}
  if(t.id==='l5Lab'){submitProsthesisSession(true,t);return}
  if(t.id==='l5Save'){submitProsthesisSession(false,t);return}
  if(t.id==='l5Full'){readProsthesisSession();PF.sess=null;L5=null;PF.tab='pros';renderPatientFile();return}},true);
document.addEventListener('input',e=>{if(e.target&&e.target.id==='ps_note'&&L5)L5.note=e.target.value});});
function renderTodayProsthesisSessions(){if(ROLE!=='staff')return;const pi=$('piList');if(!pi)return;const sec=pi.closest('.rsec');if(!sec)return;let b=$('l5Sec');
  if(!b){b=document.createElement('div');b.className='rsec';b.dataset.tile='pros';b.id='l5Sec';b.innerHTML='<h3 class="rsh k-pr">جلسه‌های پروتز امروز</h3><div class="list" id="l5List"></div>';sec.parentNode.insertBefore(b,sec)}
  const L=$('l5List');b.hidden=!QPSESS.length;L.innerHTML=QPSESS.map(x=>{const lab=x.lid?(x.lno?`سفارش لابراتوار #${faD(x.lno)} رفت`:'سفارش لابراتوار رفت'):x.work==='impr'?'<b class="late">سفارش لابراتوار ثبت نشد</b>':'';
    return `<div class="item"><div class="row1"><div><span class="nm">${esc(x.name)}</span><div class="meta"><b>${esc(L5W[x.work]||x.work||'')}${x.res?(x.res==='ok'?' — تأیید':' — اصلاح'):''}</b> انجام شد${x.by?' · '+esc(x.by):''}${lab?' · '+lab:''}</div>${x.note?`<div class="meta">${esc(x.note)}</div>`:''}</div>${x.next?'<span class="pill done">نوبت بعدی دارد</span>':x.stage==='done'?'<span class="pill done">تحویل شد</span>':'<span class="pill wait">نوبت بعدی لازم</span>'}</div>
      <div class="acts"><button class="btn sm${x.next?' ghost':' main'}" type="button" data-file="${esc(x.id)}" data-fname="${esc(x.name)}" data-ftab="pros">پرونده و نوبت بعدی</button></div></div>`}).join('')}

