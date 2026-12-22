/* m40 (2026-11-17) shared state and helpers of the folded l6BenchHTML / renderLab; the m40 block in js/lab/087-m40.js uses the same M40 object and m40Load */
const M40={tile:'',done:null,days:30,busy:false,ver:''};
const M40T={m_new:['برای من آمده','هنوز شروع نکرده‌اید','lapis'],m_do:['نیمه‌تمام','شروع کرده‌اید و تمام نشده','accent'],m_done:['تمام‌کرده‌ام','','ok']};
async function m40Load(days){if(M40.busy)return;M40.busy=true;try{const j=await api('lab5',{op:'m40mine',days});M40.done=j.items||[];M40.days=days;M40.err=''}catch(e){M40.err=(e&&e.message)||'خطا';if(!M40.done)M40.done=[]}finally{M40.busy=false;try{if(L5.sec==='bench')renderLab()}catch(e){}}}
function m40DoneCard(x){const id=l6Esc(x.lid);let cross='';try{cross=x.teeth&&x.teeth.length?l6Cross(x.teeth):''}catch(e){}
  return `<article class="m40d"><b class="m36no tnum">#${l2No(x.no)}</b><div class="m40m"><b>${l6Esc(x.name||'')}</b><span class="meta">${l6Esc(x.dname||'')}${x.part?' ('+l6Esc(x.part)+')':''} · پایان: ${l6Esc(jDay(String(x.at||'').slice(0,10))||'—')}${x.wt?' · '+l6Esc(x.wt):''}</span></div>${cross}<span class="pill ${x.st==='done'?'ok':x.st==='cancel'||x.del?'bad':'wait'}">${x.del?'حذف‌شده':x.st==='done'?'تحویل شده':x.st==='cancel'?'لغو شده':x.st==='ready'?'آماده‌ی خروج':'در لابراتوار'}</span><button type="button" class="btn ghost" data-l4open="${id}">برگه و فایل‌ها</button></article>`}
/* notices: new files and changed tooth counts */
function l5Notices(){if(ROLE!=='lab')return;let S=L5.seenNf;if(!S){try{S=JSON.parse(localStorage.getItem('l5nf')||'null')}catch(e){S=null}
    if(!S){S={};LB.items.forEach(x=>S[x.id]=x.nf||0);try{localStorage.setItem('l5nf',JSON.stringify(S))}catch(e){}}L5.seenNf=S}
  const fresh=[];LB.items.forEach(x=>{if(S[x.id]===undefined){S[x.id]=x.nf||0;return}const k=x.id+':'+(x.nf||0),c=(x.data||{}).cntChange;
    if((x.nf||0)>S[x.id]&&!L5.notified[k]){L5.notified[k]=1;fresh.push(`فایل تازه برای #${l2No(x.no)} ${x.name}`)}
    if(c&&!c.seen&&!L5.notified[x.id+':c'+c.at]){L5.notified[x.id+':c'+c.at]=1;fresh.push(`تعداد دندان #${l2No(x.no)} ${x.name}: ${fa(c.from)} ← ${fa(c.to)}`)}});
  if(fresh.length){try{beep()}catch(e){}toast(fresh.slice(0,2).join(' · ')+(fresh.length>2?` (+${fa(fresh.length-2)})`:''))}}
function l5Badges__0(x){const S=L5.seenNf||{},d=x.data||{},c=d.cntChange,nf=(x.nf||0)-(S[x.id]??(x.nf||0));
  return (nf>0?`<span class="l5bd">فایل تازه +${fa(nf)}</span>`:'')+(c&&!c.seen?`<span class="l5bd warn">تعداد دندان: ${fa(c.from)} ← ${fa(c.to)}</span>`:'')+((Number(d.edits)||0)>0?`<span class="l5bd soft">ویرایش‌شده</span>`:'')}
/* l5Badges layer 1 (was js/tasks/033-pk3.js) */
function l5Badges__1(x){let h=l5Badges__0.apply(this,arguments)||'';try{const N=Array.isArray(x&&x.notes)?x.notes:[];if(N.length)h+=`<span class="pill wait pk3bd" title="${esc(N[0].text||'')}">📝 توضیح برای لاب (${fa(N.length)})</span>`}catch(e){}return h}
/* l5Badges layer 2 (was js/lab/071-m23.js, m23 2026-11-13) */
function l5Badges__2(x){let h=l5Badges__1.apply(this,arguments)||'';try{h=m23Pz(x&&x.data)+h}catch(e){}return h}
/* l5Badges layer 3 (was js/lab/073-m25.js, m25 2026-11-13) */
function l5Badges(x){let h=l5Badges__2.apply(this,arguments)||'';try{const r=x&&x.data&&x.data.mrj;if(r)h+=`<span class="l5bd warn" title="${esc(r.note||'')}">مرجوعی${r.free?' (رایگان)':''}</span>`}catch(e){}return h}
function l5Seen(lid){const x=LB.items.find(i=>i.id===lid);if(L5.seenNf&&x){L5.seenNf[lid]=x.nf||0;try{localStorage.setItem('l5nf',JSON.stringify(L5.seenNf))}catch(e){}}
  const c=x&&(x.data||{}).cntChange;if(c&&!c.seen){c.seen=1;api('lab5',{op:'seen',lid}).catch(()=>{})}}


/* download with the work's name: «شماره-بیمار-نام فایل» */

const l5DlName=(no,pn,fn)=>[no?String(no):'',String(pn||'').replace(/[\\/:*?"<>|]/g,'').trim(),fn].filter(Boolean).join('-');
