/* stores a changed answer of the server and rebuilds the queue; a new item beeps and stays marked for 15 seconds */
function storeQueue(j){if(Array.isArray(j.settle))QSET=j.settle;if(Array.isArray(j.intake)){QINT=j.intake;try{renderOnlineIntakes()}catch(e){}}if(j.tasks){TASKS=j.tasks;try{renderTasks()}catch(e){}}if(ROLE==='staff'&&!listLoaded&&CF_ON&&Date.now()-(window._llAt||0)>60000){window._llAt=Date.now();loadList().catch(()=>{})}if(j.chq)QCHQ=j.chq;if(j.rfd)QRFD=j.rfd;if(j.past)QPAST=j.past;if(j.pidle)QPIDLE=j.pidle;if(j.labNeed)QLABN=j.labNeed;if(j.prosDec)QPDEC=j.prosDec;if(j.labLate)QLAB=j.labLate;if(j.und)QUND=j.und;if(j.appts)QAPPT=j.appts;QV=j.ver;try{localStorage.setItem('implantQ:'+ROLE,JSON.stringify({ver:j.ver,items:j.items}))}catch(e){}const prev=QSEEN;QITEMS=j.items;
  const fresh=prev?QITEMS.filter(x=>x.queue===NEWQ[ROLE]&&!prev.has(x.id)).map(x=>x.id):[];
  QSEEN=new Set(QITEMS.map(x=>x.id));
  if(NEWQ[ROLE]&&fresh.length){beep();fresh.forEach(id=>FRESH.add(id));setTimeout(()=>{fresh.forEach(id=>FRESH.delete(id));renderQueue()},15000)}
  renderQueue()}

/* «سفارش لاب ثبت نشده» has its own list, so those patients leave the idle list */
function splitMissingLabOrders(j){QF6=Array.isArray(j.f6no)?j.f6no:[];if(Array.isArray(j.pidle)&&QF6.length){const ids=new Set(QF6.map(x=>x.id));j.pidle=j.pidle.filter(x=>!(x.stage==='lab'&&ids.has(x.id)))}}

/* prosthesis referrals; the surgery cartable is told about a new one */
function storeProsthesisReferrals(j){QPREF=Array.isArray(j.pref)?j.pref:[];
  if(ROLE==='surgery'){const ids=new Set(QPREF.map(p=>p.id));if(L3SEEN&&QPREF.some(p=>!L3SEEN.has(p.id))){try{beep()}catch(e){}toast('بیمار تازه برای پروتز ارجاع شد.')}L3SEEN=ids}}

function refreshFromQueue(j){const changed=j&&!j.same&&j.items;
  if(changed)splitMissingLabOrders(j);
  /* the next free file number */
  if(j&&!j.same&&j.fnext!==undefined)FX_NEXT=String(j.fnext||'');
  if(changed){
    /* reception: today's prosthesis sessions */
    QPSESS=Array.isArray(j.psess)?j.psess:[];
    storeProsthesisReferrals(j);
    storeQueue(j)}
  try{if(ROLE==='surgery'&&$('viewPday')&&!$('viewPday').hidden)renderProsthesisReferrals();renderTiles()}catch(e){}
  try{renderMissingLabOrdersReception();renderMissingLabOrdersDoctor()}catch(e){}}

function applyQueue(j){
  try{if(j&&Array.isArray(j.items))M12=j.m12||{}}catch(e){}
  /* an «unchanged» poll does not rebuild the screen (at most once a minute) */
  if(!(j&&j.same&&!j.items&&Date.now()-PF1_LR<60000)){PF1_LR=Date.now();refreshFromQueue(j)}
  markChequeMismatchCards();
  /* today's sessions of the surgery cartable */
  try{if(ROLE==='surgery')m42d.load(false)}catch(e){}}
const FRESH=new Set();
function setLive(ok){['qLive','rLive'].forEach(id=>{const el=$(id);el.classList.toggle('off',!ok);el.textContent=ok?'زنده':'اتصال قطع است؛ دوباره تلاش می‌شود…'})}
const qTime=iso=>{try{return new Date(iso).toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}};
const QLBL={waiting:['wait','منتظر پزشک'],reviewing:['wait','منتظر پزشک'],consult:['wait','منتظر مشاور'],consulting:['rev','نزد مشاور'],done:['done','ثبت شد'],surgery:['surg','در جراحی'],surgdone:['done','جراحی انجام شد'],surgpart:['surg','جراحی ناتمام'],undecided:['wait','تصمیم نگرفته'],lost:['fail','انصراف داد']};
function waitPill(x){
  /* a plan the doctor is reviewing still counts as waiting */
  if(x&&x.queue==='reviewing')x=Object.assign({},x,{queue:'waiting'});
  const q=x.queue;if(!((q==='waiting'&&ROLE!=='consultant')||(q==='consult'&&ROLE==='consultant')))return '';const at=q==='consult'?(x.consultAt||x.queuedAt):x.queuedAt;if(!at)return '';const m=Math.max(0,Math.round((Date.now()-Date.parse(at))/60000));return `<span class="wt${m>=40?' w2':m>=20?' w1':''}">⏱ ${m<1?'همین الان':m<60?fa(m)+' دقیقه':m<1440?fa(Math.floor(m/60))+' ساعت'+(m%60?' و '+fa(m%60)+' دقیقه':''):fa(Math.floor(m/1440))+' روز'}</span>`}
__onReady(()=>{setInterval(()=>{try{if((ROLE==='doctor'||ROLE==='consultant')&&!$('viewQueue').hidden&&!document.hidden)renderQueue()}catch(e){}},60000);});
function queuePillHTML(x){if(ROLE==='consultant'&&x.settle==='pending'){const d=x.surg&&((x.surg.diff||0)-(x.surg.settledDiff||0))||0;return `<span class="pill settle">تسویه اختلاف ${d>0?'+':'−'}${fa(Math.abs(d))}</span>`}
  const l=QLBL[x.queue]||['draft',x.queue];return `<span class="pill ${l[0]}">${l[1]}</span>`}
/* the grey line of a queue card; a patient sent back by the consultant says so */
function queueMetaHTML(x){const s=[x.age?'سن '+faD(x.age):'',x.city?x.city:'',x.phone?faD(x.phone):'',x.nid?'کد ملی '+faD(x.nid):'',ROLE==='surgery'?'در جراحی از ساعت '+qTime(x.surgAt):'پذیرش '+qTime(x.queuedAt),ROLE==='surgery'&&x.surgN?fa(x.surgN)+' جلسه ثبت شده':'',x.asst&&ROLE!=='surgery'?'توسط '+x.asst:''].filter(Boolean).map(esc).join(' · ');
  return x.back?s+` · <b class="fx7bk">${esc('↩ برگشت از مشاور: '+x.back)}</b>`:s}
function renderSurgeryQueue(){const now=QITEMS.filter(x=>x.queue==='surgery'),wait=QITEMS.filter(x=>x.wait&&x.queue!=='surgery');
  const card=(x,i,w)=>`<button type="button" class="qitem${FRESH.has(x.id)?' fresh':''}" data-qopen="${esc(x.id)}">
      <div class="row1"><div>${i!=null?`<span class="qn">${fa(i+1)}</span>`:''}<span class="nm">${esc(x.name)}</span></div>${w?`<span class="pill">${x.jalali?'تأیید '+esc(x.jalali):'تأییدشده'}</span>`:queuePillHTML(x)}</div>
      <div class="meta">${w?[x.age?'سن '+faD(x.age):'',x.phone?faD(x.phone):'',x.nid?'کد ملی '+faD(x.nid):'',x.surgN?fa(x.surgN)+' جلسه ثبت شده':''].filter(Boolean).map(esc).join('، '):queueMetaHTML(x)}</div>${medShort(x.med)?`<div class="qwarn">⚠ ${esc(medShort(x.med))}</div>`:''}${!w&&x.note?`<div class="nt">${esc(x.note)}</div>`:''}</button>`;
  $('qList').innerHTML=now.length?now.map((x,i)=>`<div class="fx7sq">${card(x,i,false)}<div class="fx7sqa"><button class="btn sm ghost" type="button" data-fx5sc="${esc(x.id)}">امروز جراحی نشد</button></div></div>`).join(''):'<div class="empty">بیماری برای جراحی ارجاع نشده. منشی بیمار را با «ارجاع به جراح» می‌فرستد.</div>';
  $('qWaitW').hidden=!wait.length;const q=toEn($('qS').value.trim()).toLowerCase();
  const rows=wait.filter(x=>!q||String(x.name||'').toLowerCase().includes(q)||toEn(x.nid||'').includes(q)||toEn(x.phone||'').includes(q)).sort((a,b)=>String(b.doneAt||'').localeCompare(String(a.doneAt||'')));
  $('qWait').innerHTML=rows.length?rows.slice(0,q?60:30).map(x=>card(x,null,true)).join('')+(rows.length>(q?60:30)?`<p class="note">${fa(rows.length-(q?60:30))} بیمار دیگر؛ برای پیدا کردن، نام را جستجو کنید.</p>`:''):'<div class="empty">بیماری با این مشخصات پیدا نشد.</div>'}
/* renderQueue: the base (several return points), kept as one helper for renderQueue below */
function renderQueueBase(){try{renderOverviewStrip()}catch(e){}try{renderDueChequesUndecided();renderSurgeonAppointments();renderReceptionAppointments()}catch(e){console.error(e)}
  if(ROLE==='surgery'){const b=$('qBadge'),w=QITEMS.filter(x=>x.queue==='surgery').length;b.hidden=!w;b.textContent=fa(w);renderSurgeryQueue();document.title=(w?`(${fa(w)}) `:'')+'کارتابل جراحی · ایمپ‌یار';return}
  $('qWaitW').hidden=true;
  const active=QITEMS.filter(x=>x.queue!=='done'&&!SENDING.has(x.id));
  const b=$('qBadge');const w=QITEMS.filter(x=>x.queue===NEWQ[ROLE]&&!SENDING.has(x.id)).length;b.hidden=!w;b.textContent=fa(w);
  if(ROLE!=='staff'){
    $('qList').innerHTML=active.length?active.map((x,i)=>`<button type="button" class="qitem${FRESH.has(x.id)?' fresh':''}" data-qopen="${esc(x.id)}">
      <div class="row1"><div><span class="qn">${fa(i+1)}</span><span class="nm">${esc(x.name)}</span>${pdfIco(x.id,x.name)}</div><span class="qpw">${waitPill(x)}${queuePillHTML(x)}</span></div>
      <div class="meta">${queueMetaHTML(x)}</div>${medShort(x.med)?`<div class="qwarn">⚠ ${esc(medShort(x.med))}</div>`:''}${x.note?`<div class="nt">${esc(x.note)}</div>`:''}</button>`).join(''):(ROLE==='consultant'?'<div class="empty">طرح درمانی منتظر مشاور نیست.</div>':ROLE==='surgery'?'<div class="empty">بیماری برای جراحی فرستاده نشده.</div>':'<div class="empty">بیماری در صف انتظار نیست.</div>');
    document.title=(w?`(${fa(w)}) `:'')+'کارتابل '+ROLE_LBL[ROLE]+' · ایمپ‌یار'}
  else{
    const td=tDay(),OWN=QITEMS.filter(rOwn),OTH=QITEMS.filter(x=>!rOwn(x)),G=[['all','همه',OWN.length]],qs={},as={},os={};OWN.forEach(x=>{const k=(x.queue==='reviewing'?'waiting':x.queue)||'none';qs[k]=(qs[k]||0)+1});OTH.forEach(x=>{const k=x.queue||'none';os[k]=(os[k]||0)+1});
    Object.keys(QLBL).concat(Object.keys(qs).filter(k=>!QLBL[k])).forEach(k=>{if(qs[k])G.push(['q:'+k,(QLBL[k]||[0,'سایر'])[1],qs[k]])});
    const TA=[];
    if(!G.some(g=>g[0]===RQF))RQF='all';
    $('rChips').innerHTML=G.map(([k,l,n])=>`<button type="button" class="chip" data-rqf="${k}" aria-pressed="${RQF===k}">${esc(l)} <b>${fa(n)}</b></button>`).join('')+(Object.keys(os).length?`<span class="chip static">در مراحل دیگر: ${Object.keys(os).map(k=>(QLBL[k]||[0,'سایر'])[1]+' '+fa(os[k])).join(' · ')}</span>`:'');
    if(RQF.startsWith('a:')){const A=TA.filter(a=>a.kind===RQF.slice(2)).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));$('rList').innerHTML=A.map(a=>appointmentCardHtml(Object.assign({},a))).join('')||'<div class="empty">موردی نیست.</div>';return}
    const QV=RQF==='all'?OWN:OWN.filter(x=>((x.queue==='reviewing'?'waiting':x.queue)||'none')===RQF.slice(2));
    $('rList').innerHTML=QV.length?QV.map((x,i)=>`<div class="item"><div class="row1"><div><span class="qn">${fa(i+1)}</span><span class="nm">${esc(x.name)}</span>${pdfIco(x.id,x.name)}
      <div class="meta">${queueMetaHTML(x)}</div>${x.note?`<div class="meta">${esc(x.note)}</div>`:''}</div>${queuePillHTML(x)}</div>
      ${['waiting','reviewing','consult','consulting'].includes(x.queue)?`<div class="acts">${x.queue==='waiting'?`<button class="btn sm ghost" data-qedit="${esc(x.id)}" type="button">ویرایش</button><button class="btn sm ghost" data-qdel="${esc(x.id)}" type="button">حذف از صف</button>`:''}<button class="btn sm ghost" data-fx7left="${esc(x.id)}" type="button">بیمار رفت</button></div>`:''}</div>`).join(''):'<div class="empty">امروز بیماری در مرحله‌ی طرح درمان نیست. بیماران جراحی‌شده و صف نوبت‌دهی در کاشی‌های خودشان هستند.</div>'}}
/* renderQueue: final version — tiles (2 layers, was js/core/001-perf1.js) and m12 «مغایرت» pills (owner, 2026-11-11, was js/consultant/060-m12.js) */
function renderQueue(){renderQueueBase();
  /* tiles stay in sync */try{renderTiles();if(ROLE==='staff')renderDischargeList();if(ROLE==='surgery')renderSurgeonCheckups();tileEmpty()}catch(e){console.error(e)}
  /* home tile + rail */try{initWorkQueue();if(document.body.dataset.tile==='q')renderWorkQueue();renderTiles()}catch(e){console.error(e)}
  /* m12 */markChequeMismatchCards()}
