/* ---------- dental lab ---------- */
const LB={ver:'',items:[],seg:'new',t:null,seen:null};
const LB_SEGS=[['new','جدید',x=>x.st==='new'||x.st==='redo'],['work','در حال ساخت',x=>x.st==='recv'||x.st==='making'],['ready','ارسال‌شده',x=>x.st==='ready'],['done','تحویل‌شده',x=>x.st==='done'||x.st==='cancel']];
/* pollLab: earlier versions replaced by the layer below (dead at run time), folded away */
/* pollLab layer 1 (was js/core/001-perf1.js) */
async function pollLab__1(force){if(ROLE!=='lab'||document.hidden&&!force)return;
  try{const j=await api('labList',{ver:force?'':LB.ver},{prio:'poll'});$('lbLive').classList.remove('off');$('lbLive').textContent='زنده';
    if(j.me)L2.me=j.me;if(j.dv&&(!L2.defs||L2.defs.v!==j.dv)){L2.dv=j.dv;await l2Defs(true).catch(()=>{})}
    if(j.same)return;LB.ver=j.ver;const prev=LB.seen;LB.items=j.items||[];LB.seen=new Set(LB.items.map(x=>x.id+':'+x.st));
    if(prev&&LB.items.some(x=>(x.st==='new'||x.st==='redo')&&!prev.has(x.id+':'+x.st)))beep();
    const fo=document.activeElement;if(!(fo&&fo.id==='l2Q'))renderLab();
    if(L2.ord&&$('l2Sheet')&&!$('l2Sheet').hidden)l2Load(L2.ord.id,true)}
  catch(e){if(e.message!=='aborted'){$('lbLive').classList.add('off');$('lbLive').textContent='اتصال قطع است؛ دوباره تلاش می‌شود…'}}}
/* pollLab layer 2 (was js/core/001-perf1.js) */
async function pollLab__2(){const r=await pollLab__1.apply(this,arguments);if(ROLE==='lab'&&!L5.boot&&!L5.booting){L5.booting=1;l5Boot().then(()=>{L5.booting=0;l5Nav()}).catch(()=>{L5.booting=0})}return r}
/* pollLab layer 3 (was js/core/001-perf1.js) */
async function pollLab(){const r=await pollLab__2.apply(this,arguments);try{if(ROLE==='lab'&&L5.sec==='bench'&&L6.bv==='tbl'&&!L6.statsBusy){L6.statsBusy=1;l6Stats().finally(()=>{L6.statsBusy=0})}}catch(e){}return r}
function labLog(log){return (log||[]).length?`<ul class="llog">${log.slice(-6).map(g=>`<li class="${g.lab?'lab':''}"><b>${esc(g.st?LST[g.st]||g.st:'پیام')}</b>${g.note?' — '+esc(g.note):''}<small>${esc(jt(g.at))}${g.by?' · '+esc(g.by):''}</small></li>`).join('')}</ul>`:''}
/* renderLab: the first (lab) and the lab2 versions were replaced by the lab4 one below (dead at run time), folded away.
   Layers in run order; each calls the one before it. Never runs during page load. */
/* renderLab layer 0 (was js/core/001-perf1.js, lab4 owner 2026-10-28): 4 stage tabs */
function renderLab__0(){if(ROLE!=='lab')return;if(!/^s_/.test(LB.seg)||!l4Lbl(LB.seg.slice(2)))LB.seg='s_tryin';const k=LB.seg.slice(2);
  const nw=LB.items.filter(x=>x.st==='new'||x.st==='redo').length,b=$('labBadge');if(b){b.hidden=!nw;b.textContent=fa(nw)}document.title=(nw?`(${fa(nw)}) `:'')+'سفارش‌های لابراتوار';
  try{renderTiles()}catch(e){}l4Fab();
  const rows=LB.items.filter(x=>l4Act(x)&&l4F(x)===k).sort((a,b)=>((b.st==='redo')-(a.st==='redo'))||(((b.data||{}).prio==='urgent')-((a.data||{}).prio==='urgent'))||String(a.due).localeCompare(String(b.due)));
  $('lbList').innerHTML=`<h3 class="pf-h l4h">${esc(l4Lbl(k))} <small class="meta">${rows.length?fa(rows.length)+' کار':''}</small></h3>`+(rows.length?rows.map(l4Card).join(''):'<div class="empty">کاری در این مرحله نیست.</div>')}
/* renderLab layer 1 (was js/core/001-perf1.js, lab5 owner 2026-10-30): main render — side menu sections */
function renderLab__1(){if(ROLE!=='lab')return renderLab__0.apply(this,arguments);
  l5Notices();l5Nav();const h=document.querySelector('#viewLab .qhead h2');if(h)h.textContent=L5T[L5.sec]||'سفارش‌های لابراتوار';
  const tiles=$('tiles');document.body.dataset.l5=L5.sec==='bench'?'bench':'sec';
  if(L5.sec==='bench'){renderLab__0.apply(this,arguments);const L=$('lbList');L.insertAdjacentHTML('afterbegin',`<div class="seg l5mine" role="group" aria-label="نمایش میز کار"><button type="button" data-l5mine="0" aria-pressed="${!L5.mine}">کارهای این مرحله</button><button type="button" data-l5mine="1" aria-pressed="${!!L5.mine}">نوبت من (دپارتمان‌ها)</button></div>`);
    if(L5.mine){const t=L.querySelector('.l5mine').outerHTML;L.innerHTML=t+l2Bench()}return}
  try{renderTiles()}catch(e){}l4Fab();const L=$('lbList'),s=L5.sec;
  if(s.startsWith('o/'))return l5Orders(L,s.slice(2));
  if(s==='d/wt'||s==='d/col'||s==='d/dept'||s==='d/proc'){L2.dseg={'d/wt':'wt','d/col':'col','d/dept':'dept','d/proc':'proc'}[s];return l2DefsView(L)}
  if(s==='d/staff')return l5Staff(L);if(s==='d/acct')return l5Accts(L);if(s==='d/box')return l5Boxes(L);if(s==='d/plist')return l5Plists(L);
  if(s==='a/ledger')return l5Ledger(L);if(s==='rep')return l5Report(L);if(s==='set')return l5Settings(L);if(s==='files')return l5Files(L)}
/* renderLab layer 2 (was js/core/001-perf1.js, lab6 owner 2026-11-03): workbench table, focus kept */
function renderLab__2(){const a=document.activeElement,L0=$('lbList'),aid=a&&a.id&&L0&&L0.contains(a)?a.id:'',pos=aid&&a.selectionStart!=null?a.selectionStart:null;
  const r=renderLab__1.apply(this,arguments);try{if(ROLE!=='lab'||L5.sec!=='bench')return r;const L=$('lbList');if(!L)return r;
  if(L6.bv==='tbl'){L.innerHTML=l6BenchSeg()+l6BenchHTML()}else{const s=L.querySelector('.l5mine');if(s)s.outerHTML=l6BenchSeg();else L.insertAdjacentHTML('afterbegin',l6BenchSeg())}
  if(aid){const e=$(aid);if(e){e.focus();try{if(pos!=null)e.setSelectionRange(pos,pos)}catch(x){}}}}catch(e){}return r}
/* renderLab layer 3 (was js/core/001-perf1.js, lab7 owner 2026-11-03): cards get a stage filter */
function renderLab__3(){const r=renderLab__2.apply(this,arguments);try{if(ROLE!=='lab'||L5.sec!=='bench'||L6.bv!=='cards')return r;const L=$('lbList');if(!L)return r;
  const rows=LB.items.filter(x=>l4Act(x)&&(L7.stage==='all'||l4F(x)===L7.stage)).sort((a,b)=>((b.st==='redo')-(a.st==='redo'))||(((b.data||{}).prio==='urgent')-((a.data||{}).prio==='urgent'))||String(a.due).localeCompare(String(b.due)));
  const cnt=k=>LB.items.filter(x=>l4Act(x)&&(k==='all'||l4F(x)===k)).length;
  L.innerHTML=l6BenchSeg()+`<div class="l7st"><label class="f">مرحله<select id="l7stage"><option value="all">همه‌ی مراحل (${fa(cnt('all'))})</option>${L4T.map(([k,l])=>`<option value="${k}"${L7.stage===k?' selected':''}>${esc(l)} (${fa(cnt(k))})</option>`).join('')}</select></label><small class="meta">${rows.length?fa(rows.length)+' کار':''}</small></div>`+(rows.length?rows.map(l4Card).join(''):'<div class="empty">کاری در این مرحله نیست.</div>')}catch(e){}return r}
/* renderLab layer 4 (was js/core/001-perf1.js, lab8): «نظارت» view */
function renderLab__4(){if(ROLE==='lab'&&L5.sec==='ev'){const r=renderLab__3.apply(this,arguments);const L=$('lbList');if(L)l8EvView(L);return r}return renderLab__3.apply(this,arguments)}
/* renderLab layer 5 (was js/lab/074-m26.js, m26 owner 2026-11-13): accounts table extra numbers */
function renderLab__5(){const r=renderLab__4.apply(this,arguments);try{Promise.resolve(r).then(()=>{setTimeout(m26AcctDeco,60);setTimeout(m26AcctDeco,700)})}catch(e){}return r}
/* renderLab layer 6 (was js/lab/075-m27.js, m27 owner 2026-11-13): outsourcing badge on the workbench */
function renderLab__6(){const r=renderLab__5.apply(this,arguments);try{Promise.resolve(r).then(()=>{setTimeout(m27Deco,40);setTimeout(m27Deco,600)})}catch(e){}return r}
/* renderLab layer 7 (was js/ui/076-m28.js, m28 owner 2026-11-13): close a stale searchable dropdown */
function renderLab__7(){const r=renderLab__6.apply(this,arguments);try{m28SS();Promise.resolve(r).then(()=>{m28SS();setTimeout(m28SS,300)})}catch(e){}return r}
/* renderLab layer 8 (was js/lab/084-m36.js, m36 owner 2026-11-16): the workbench is the table view */
function renderLab__8() { try { const on = ROLE === 'lab' && L5.sec === 'bench'; if (on) L6.bv = 'tbl'; document.body.classList.toggle('m36bench', !!on) } catch (e) { } return renderLab__7.apply(this, arguments) }
/* renderLab layer 9 (was js/lab/087-m40.js, m40 owner 2026-11-17): a plain lab employee stays on the workbench */
function renderLab(){let p=false;try{p=m40Plain();document.body.classList.toggle('m40plain',p);if(p&&L5.sec!=='bench')L5.sec='bench'}catch(e){}
  try{if(p){const v=String((typeof LB!=='undefined'&&LB&&LB.ver)||'');if(M40.ver&&v!==M40.ver&&M40.done!==null&&!M40.busy)setTimeout(()=>m40Load(M40.days),0);M40.ver=v}else if(M40.done){M40.done=null;M40.tile=''}}catch(e){}
  return renderLab__8.apply(this,arguments)}
async function labSet(lid,st,note,btn){if(btn)btn.disabled=true;try{await api('labSet',{lid,st:st||'',note:note||'',by:ROLE==='lab'?'لابراتوار':ROLE_LBL[ROLE]});if(ROLE==='lab')pollLab(true);else{if(PF&&!$('pfSheet').hidden)refreshFile();if(!$('viewPros').hidden)loadPros()}toast(st?'وضعیت سفارش: '+(LST[st]||st):'پیام ارسال شد.')}catch(e){alertMsg(e.message)}finally{if(btn)btn.disabled=false}}

