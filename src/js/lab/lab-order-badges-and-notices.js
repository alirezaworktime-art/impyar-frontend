/* m40 (owner, 2026-11-17): state and helpers of the plain lab employee's own work; its clicks are in js/lab/lab-employee-own-work.js */
const M40={tile:'',done:null,days:30,busy:false,ver:''};
const M40T={m_new:['برای من آمده','هنوز شروع نکرده‌اید','lapis'],m_do:['نیمه‌تمام','شروع کرده‌اید و تمام نشده','accent'],m_done:['تمام‌کرده‌ام','','ok']};
async function loadMyDoneLabSteps(days){if(M40.busy)return;M40.busy=true;try{const j=await api('lab5',{op:'m40mine',days});M40.done=j.items||[];M40.days=days;M40.err=''}catch(e){M40.err=(e&&e.message)||'خطا';if(!M40.done)M40.done=[]}finally{M40.busy=false;try{if(L5.sec==='bench')renderLabPanel()}catch(e){}}}
function doneLabStepCardHTML(x){const id=escapeHtmlOrBlank(x.lid);let cross='';try{cross=x.teeth&&x.teeth.length?toothCrossHTML(x.teeth):''}catch(e){}
  return `<article class="m40d"><b class="m36no tnum">#${formatLabOrderNumber(x.no)}</b><div class="m40m"><b>${escapeHtmlOrBlank(x.name||'')}</b><span class="meta">${escapeHtmlOrBlank(x.dname||'')}${x.part?' ('+escapeHtmlOrBlank(x.part)+')':''} · پایان: ${escapeHtmlOrBlank(jDay(String(x.at||'').slice(0,10))||'—')}${x.wt?' · '+escapeHtmlOrBlank(x.wt):''}</span></div>${cross}<span class="pill ${x.st==='done'?'ok':x.st==='cancel'||x.del?'bad':'wait'}">${x.del?'حذف‌شده':x.st==='done'?'تحویل شده':x.st==='cancel'?'لغو شده':x.st==='ready'?'آماده‌ی خروج':'در لابراتوار'}</span><button type="button" class="btn ghost" data-l4open="${id}">برگه و فایل‌ها</button></article>`}
/* notices: new files and changed tooth counts */
function showLabNotices(){if(ROLE!=='lab')return;let S=L5.seenNf;if(!S){try{S=JSON.parse(localStorage.getItem('l5nf')||'null')}catch(e){S=null}
    if(!S){S={};LB.items.forEach(x=>S[x.id]=x.nf||0);try{localStorage.setItem('l5nf',JSON.stringify(S))}catch(e){}}L5.seenNf=S}
  const fresh=[];LB.items.forEach(x=>{if(S[x.id]===undefined){S[x.id]=x.nf||0;return}const k=x.id+':'+(x.nf||0),c=(x.data||{}).cntChange;
    if((x.nf||0)>S[x.id]&&!L5.notified[k]){L5.notified[k]=1;fresh.push(`فایل تازه برای #${formatLabOrderNumber(x.no)} ${x.name}`)}
    if(c&&!c.seen&&!L5.notified[x.id+':c'+c.at]){L5.notified[x.id+':c'+c.at]=1;fresh.push(`تعداد دندان #${formatLabOrderNumber(x.no)} ${x.name}: ${fa(c.from)} ← ${fa(c.to)}`)}});
  if(fresh.length){try{beep()}catch(e){}toast(fresh.slice(0,2).join(' · ')+(fresh.length>2?` (+${fa(fresh.length-2)})`:''))}}
/* the small labels of an order row: missing parts, new files, changed tooth count, edited, notes for the lab, returned */
function labOrderBadgesHTML(x){
  const S=L5.seenNf||{},d=x.data||{},c=d.cntChange,nf=(x.nf||0)-(S[x.id]??(x.nf||0));
  let h=(nf>0?`<span class="l5bd">فایل تازه +${fa(nf)}</span>`:'')+(c&&!c.seen?`<span class="l5bd warn">تعداد دندان: ${fa(c.from)} ← ${fa(c.to)}</span>`:'')+((Number(d.edits)||0)>0?`<span class="l5bd soft">ویرایش‌شده</span>`:'');
  try{const N=Array.isArray(x&&x.notes)?x.notes:[];if(N.length)h+=`<span class="pill wait pk3bd" title="${esc(N[0].text||'')}">📝 توضیح برای لاب (${fa(N.length)})</span>`}catch(e){}
  try{h=pausedProsthesisBadgeHTML(x&&x.data)+h}catch(e){}
  try{const r=x&&x.data&&x.data.mrj;if(r)h+=`<span class="l5bd warn" title="${esc(r.note||'')}">مرجوعی${r.free?' (رایگان)':''}</span>`}catch(e){}
  return h}
function markLabOrderSeen(lid){const x=LB.items.find(i=>i.id===lid);if(L5.seenNf&&x){L5.seenNf[lid]=x.nf||0;try{localStorage.setItem('l5nf',JSON.stringify(L5.seenNf))}catch(e){}}
  const c=x&&(x.data||{}).cntChange;if(c&&!c.seen){c.seen=1;api('lab5',{op:'seen',lid}).catch(()=>{})}}


/* download with the work's name: «شماره-بیمار-نام فایل» */

const buildLabDownloadName=(no,pn,fn)=>[no?String(no):'',String(pn||'').replace(/[\\/:*?"<>|]/g,'').trim(),fn].filter(Boolean).join('-');
