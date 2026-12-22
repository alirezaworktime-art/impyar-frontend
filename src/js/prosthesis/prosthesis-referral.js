/* ---------- pref: reception → prosthesis doctor → lab order with scans → lab ---------- */
var QPREF=[],L3={plan:'',aid:''},LOF=[],L3SEEN=null;
const l3K=k=>AGRP.pr.includes(k)||AGRP.cp.includes(k)||k==='rpr';
const l3Of=id=>QPREF.find(p=>p.id===id);
/* reception: button on today's prosthesis appointments and in the patient file */
/* prosthesisReferButtonHTML: earlier versions replaced by the layer below (dead at run time), folded away */
/* prosthesisReferButtonHTML layer 1 (was js/core/001-perf1.js) */
function prosthesisReferButtonHTML(a,st,n){return appointmentReferButtonHTML(a,st,n)}
/* fileProsthesisTabHtml layer: folded into fileProsthesisTabHtml (js/core/001-perf1.js) */
async function referToProsthesisDoctor(id,aid,b){if(b)b.disabled=true;try{await api('prosRef',{id,aid:aid||'',op:'set',by:USERNAME||ROLE_LBL[ROLE]});toast('به پزشک پروتز ارجاع شد.');await pollQueue(true);if(PF&&PF.id===id&&!$('pfSheet').hidden)renderPatientFile()}catch(e){alertMsg(e.message);toast(e.message,1)}finally{if(b)b.disabled=false}}
async function clearProsthesisReferral(id,b){if(b)b.disabled=true;try{await api('prosRef',{id,op:'clear'});toast('ارجاع برداشته شد.');await pollQueue(true);if(PF&&PF.id===id&&!$('pfSheet').hidden)renderPatientFile();if(ROLE==='surgery')renderProsthesisReferrals()}catch(e){alertMsg(e.message)}finally{if(b)b.disabled=false}}
/* prosthesis doctor: referred patients on top of «پروتز» */
/* prosthesis doctor: referred patients on top of «پروتز»; the main button starts a prosthesis session and the name opens the file */
function renderProsthesisReferrals(){drawReferredPatients();
  const b=$('l3Ref');if(b){b.querySelectorAll('[data-l3lab]').forEach(x=>{x.dataset.l5=x.dataset.l3lab;x.dataset.l5n=x.dataset.l3n;delete x.dataset.l3lab;x.textContent='شروع جلسه‌ی پروتز'});b.querySelectorAll('.l3it .nm').forEach((s,i)=>{const p=QPREF[i];if(p){s.classList.add('l5nm');s.dataset.l5nm=p.id;s.dataset.l5n=p.name;s.dataset.aid=p.aid}})}}

function drawReferredPatients(){const v=$('viewPday');if(!v||ROLE!=='surgery')return;let b=$('l3Ref');if(!b){b=document.createElement('div');b.id='l3Ref';const q=v.querySelector('.qhead');q.after(b)}
  b.innerHTML=QPREF.length?`<div class="qhead"><h2>ارجاع‌شده از پذیرش <small class="note">${fa(QPREF.length)} بیمار</small></h2></div><div class="list">${QPREF.map(p=>`<div class="item l3it"><div class="row1"><div><span class="nm">${esc(p.name)}</span><div class="meta">ارجاع ${esc(jt(p.at).split(' ').pop()||'')}${p.by?' · '+esc(p.by):''}${p.kind?' · نوبت '+esc(AKL[p.kind]||p.kind):' · بدون نوبت'}${p.stage?' · مرحله: '+esc(PSTN[p.stage]||p.stage):''}</div></div><span class="pill wait">منتظر پزشک</span></div>
    <div class="acts"><button class="btn sm main" type="button" data-l3lab="${esc(p.id)}" data-l3n="${esc(p.name)}" data-aid="${esc(p.aid)}">دستور کار و ارجاع به لابراتوار</button><button class="btn sm ghost" type="button" data-file="${esc(p.id)}" data-fname="${esc(p.name)}" data-ftab="pros">پرونده</button>${p.aid?`<button class="btn sm ghost" type="button" data-adoc="${esc(p.aid)}" data-adn="${esc(p.name)}" data-adp="${esc(p.id)}" data-adk="${esc(p.kind)}">ثبت انجام بدون سفارش</button>`:''}<button class="btn sm ghost" type="button" data-l3clr="${esc(p.id)}">پایان ارجاع</button></div></div>`).join('')}</div>`:'';b.hidden=!QPREF.length}

(function(){const _t=TILES.surgery;TILES.surgery=()=>_t().map(t=>t.k==='pros'?Object.assign({},t,{n:(t.n||0)+QPREF.length,s:QPREF.length?fa(QPREF.length)+' بیمار ارجاع‌شده':t.s}):t)})();
/* opens the patient's file at the lab order form, or says why no order can be made now */
async function openLabOrderForm(id,name,aid){L3={plan:id,aid:aid||''};LOF=[];await openPatientFile(id,name,'pros');if(!PF||PF.id!==id)return;const pr=PF.j.pros;
  if(!pr){toast('مرحله‌ی پروتز این بیمار شروع نشده؛ در پرونده «شروع از قالب‌گیری» را بزنید.',1);return}
  if(['pause','fail','done'].includes(pr.stage)){toast(pr.stage==='done'?'پروتز این بیمار تحویل شده؛ برای ترمیم از «ثبت مشکل بعد از تحویل» استفاده کنید.':pr.stage==='pause'?'درمان پروتز متوقف است؛ اول «ادامه‌ی درمان» را بزنید.':'شکست ایمپلنت ثبت شده است.',1);return}
  if(!LO)initLabOrderForm(PF.j);renderPatientFile();setTimeout(()=>{const f=$('lo_files')||$('loSend');if(f)f.closest('.payform').scrollIntoView({behavior:'smooth',block:'start'})},80)}

async function openProsthesisLabOrder(id,name,aid){H9SKIP=Date.now()+3000;
  await openLabOrderForm(id,name,aid);
  /* no abutment / pontic map yet: ask for it */
  try{if(PF&&PF.id===id&&LO&&PF.j.pros&&!l4HasA(PF.j))setTimeout(()=>openAbutmentMap(id,(fromDoc(id,PF.j.data||{}).h||{}).name||''),300)}catch(e){}}
/* the lab order form: scans + one button */
/* labOrderFormHtml layer: folded into labOrderFormHtml (js/core/001-perf1.js) */
__onReady(()=>{document.addEventListener('change',e=>{if(e.target&&e.target.id==='lo_files'){readLabOrderForm();const F=[...e.target.files];for(const f of F){if(f.size>120*1024*1024){alertMsg('حجم «'+f.name+'» بیش از ۱۲۰ مگابایت است.');continue}LOF.push(f)}renderPatientFile()}});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.l3ref){referToProsthesisDoctor(t.dataset.l3ref,t.dataset.aid,t);return}
  if(t.dataset.l3clr){if(t.dataset.armed!=='1'){t.dataset.armed='1';const o=t.textContent;t.textContent='مطمئنید؟ دوباره بزنید';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent=o}},4000);return}clearProsthesisReferral(t.dataset.l3clr,t);return}
  if(t.dataset.l3lab){openProsthesisLabOrder(t.dataset.l3lab,t.dataset.l3n,t.dataset.aid);return}
  if(t.dataset.lofx!==undefined){readLabOrderForm();LOF.splice(Number(t.dataset.lofx),1);renderPatientFile();return}},true);});

