/* ---------- dental lab ---------- */
const LB={ver:'',items:[],seg:'new',t:null,seen:null};
const LB_SEGS=[['new','جدید',x=>x.st==='new'||x.st==='redo'],['work','در حال ساخت',x=>x.st==='recv'||x.st==='making'],['ready','ارسال‌شده',x=>x.st==='ready'],['done','تحویل‌شده',x=>x.st==='done'||x.st==='cancel']];
/* pollLab: earlier versions replaced by the layer below (dead at run time), folded away */
async function refreshLabList(force){if(ROLE!=='lab'||document.hidden&&!force)return;
  try{const j=await api('labList',{ver:force?'':LB.ver},{prio:'poll'});$('lbLive').classList.remove('off');$('lbLive').textContent='زنده';
    if(j.me)L2.me=j.me;if(j.dv&&(!L2.defs||L2.defs.v!==j.dv)){L2.dv=j.dv;await l2Defs(true).catch(()=>{})}
    if(j.same)return;LB.ver=j.ver;const prev=LB.seen;LB.items=j.items||[];LB.seen=new Set(LB.items.map(x=>x.id+':'+x.st));
    if(prev&&LB.items.some(x=>(x.st==='new'||x.st==='redo')&&!prev.has(x.id+':'+x.st)))beep();
    const fo=document.activeElement;if(!(fo&&fo.id==='l2Q'))renderLab();
    if(L2.ord&&$('l2Sheet')&&!$('l2Sheet').hidden)l2Load(L2.ord.id,true)}
  catch(e){if(e.message!=='aborted'){$('lbLive').classList.add('off');$('lbLive').textContent='اتصال قطع است؛ دوباره تلاش می‌شود…'}}}
async function loadLabSettingsOnce(){if(ROLE==='lab'&&!L5.boot&&!L5.booting){L5.booting=1;l5Boot().then(()=>{L5.booting=0;l5Nav()}).catch(()=>{L5.booting=0})}}
async function pollLab(force){
  await refreshLabList(force);
  await loadLabSettingsOnce();
  try{if(ROLE==='lab'&&L5.sec==='bench'&&L6.bv==='tbl'&&!L6.statsBusy){L6.statsBusy=1;l6Stats().finally(()=>{L6.statsBusy=0})}}catch(e){}
}
function labLog(log){return (log||[]).length?`<ul class="llog">${log.slice(-6).map(g=>`<li class="${g.lab?'lab':''}"><b>${esc(g.st?LST[g.st]||g.st:'پیام')}</b>${g.note?' — '+esc(g.note):''}<small>${esc(jt(g.at))}${g.by?' · '+esc(g.by):''}</small></li>`).join('')}</ul>`:''}
/* renderLab: the first (lab) and the lab2 versions were replaced by the lab4 one below (dead at run time), folded away.
   Layers in run order; each calls the one before it. Never runs during page load. */
/* workbench cards of one stage */
function renderLabStageCards(){if(!/^s_/.test(LB.seg)||!l4Lbl(LB.seg.slice(2)))LB.seg='s_tryin';const k=LB.seg.slice(2);
  const nw=LB.items.filter(x=>x.st==='new'||x.st==='redo').length,b=$('labBadge');if(b){b.hidden=!nw;b.textContent=fa(nw)}document.title=(nw?`(${fa(nw)}) `:'')+'سفارش‌های لابراتوار';
  try{renderTiles()}catch(e){}l4Fab();
  const rows=LB.items.filter(x=>l4Act(x)&&l4F(x)===k).sort((a,b)=>((b.st==='redo')-(a.st==='redo'))||(((b.data||{}).prio==='urgent')-((a.data||{}).prio==='urgent'))||String(a.due).localeCompare(String(b.due)));
  $('lbList').innerHTML=`<h3 class="pf-h l4h">${esc(l4Lbl(k))} <small class="meta">${rows.length?fa(rows.length)+' کار':''}</small></h3>`+(rows.length?rows.map(l4Card).join(''):'<div class="empty">کاری در این مرحله نیست.</div>')}
/* the section picked in the side menu */
function renderLabSection(){if(ROLE!=='lab')return;
  l5Notices();l5Nav();const h=document.querySelector('#viewLab .qhead h2');if(h)h.textContent=L5T[L5.sec]||'سفارش‌های لابراتوار';
  const tiles=$('tiles');document.body.dataset.l5=L5.sec==='bench'?'bench':'sec';
  if(L5.sec==='bench'){renderLabStageCards();const L=$('lbList');L.insertAdjacentHTML('afterbegin',`<div class="seg l5mine" role="group" aria-label="نمایش میز کار"><button type="button" data-l5mine="0" aria-pressed="${!L5.mine}">کارهای این مرحله</button><button type="button" data-l5mine="1" aria-pressed="${!!L5.mine}">نوبت من (دپارتمان‌ها)</button></div>`);
    if(L5.mine){const t=L.querySelector('.l5mine').outerHTML;L.innerHTML=t+l2Bench()}return}
  try{renderTiles()}catch(e){}l4Fab();const L=$('lbList'),s=L5.sec;
  if(s.startsWith('o/'))return l5Orders(L,s.slice(2));
  if(s==='d/wt'||s==='d/col'||s==='d/dept'||s==='d/proc'){L2.dseg={'d/wt':'wt','d/col':'col','d/dept':'dept','d/proc':'proc'}[s];return l2DefsView(L)}
  if(s==='d/staff')return l5Staff(L);if(s==='d/acct')return l5Accts(L);if(s==='d/box')return l5Boxes(L);if(s==='d/plist')return l5Plists(L);
  if(s==='a/ledger')return l5Ledger(L);if(s==='rep')return l5Report(L);if(s==='set')return l5Settings(L);if(s==='files')return l5Files(L)}
function renderLab(){
  // owner 2026-11-17: a plain lab employee stays on the workbench
  let p=false;try{p=m40Plain();document.body.classList.toggle('m40plain',p);if(p&&L5.sec!=='bench')L5.sec='bench'}catch(e){}
  try{if(p){const v=String((typeof LB!=='undefined'&&LB&&LB.ver)||'');if(M40.ver&&v!==M40.ver&&M40.done!==null&&!M40.busy)setTimeout(()=>m40Load(M40.days),0);M40.ver=v}else if(M40.done){M40.done=null;M40.tile=''}}catch(e){}
  // owner 2026-11-16: the workbench is the table view
  try { const on = ROLE === 'lab' && L5.sec === 'bench'; if (on) L6.bv = 'tbl'; document.body.classList.toggle('m36bench', !!on) } catch (e) { }
  const watch=ROLE==='lab'&&L5.sec==='ev';
  const a=document.activeElement,L0=$('lbList'),aid=a&&a.id&&L0&&L0.contains(a)?a.id:'',pos=aid&&a.selectionStart!=null?a.selectionStart:null;
  const r=renderLabSection();
  try{if(ROLE==='lab'&&L5.sec==='bench'){const L=$('lbList');if(L){
  if(L6.bv==='tbl'){L.innerHTML=l6BenchSeg()+l6BenchHTML()}else{const s=L.querySelector('.l5mine');if(s)s.outerHTML=l6BenchSeg();else L.insertAdjacentHTML('afterbegin',l6BenchSeg())}
  if(aid){const e=$(aid);if(e){e.focus();try{if(pos!=null)e.setSelectionRange(pos,pos)}catch(x){}}}}}}catch(e){}
  try{if(ROLE==='lab'&&L5.sec==='bench'&&L6.bv==='cards'){const L=$('lbList');if(L){
  const rows=LB.items.filter(x=>l4Act(x)&&(L7.stage==='all'||l4F(x)===L7.stage)).sort((a,b)=>((b.st==='redo')-(a.st==='redo'))||(((b.data||{}).prio==='urgent')-((a.data||{}).prio==='urgent'))||String(a.due).localeCompare(String(b.due)));
  const cnt=k=>LB.items.filter(x=>l4Act(x)&&(k==='all'||l4F(x)===k)).length;
  L.innerHTML=l6BenchSeg()+`<div class="l7st"><label class="f">مرحله<select id="l7stage"><option value="all">همه‌ی مراحل (${fa(cnt('all'))})</option>${L4T.map(([k,l])=>`<option value="${k}"${L7.stage===k?' selected':''}>${esc(l)} (${fa(cnt(k))})</option>`).join('')}</select></label><small class="meta">${rows.length?fa(rows.length)+' کار':''}</small></div>`+(rows.length?rows.map(l4Card).join(''):'<div class="empty">کاری در این مرحله نیست.</div>')}}}catch(e){}
  if(watch){const L=$('lbList');if(L)l8EvView(L)} // «نظارت»
  try{Promise.resolve(r).then(()=>{setTimeout(m26AcctDeco,60);setTimeout(m26AcctDeco,700)})}catch(e){} // accounts table: extra numbers
  try{Promise.resolve(r).then(()=>{setTimeout(m27Deco,40);setTimeout(m27Deco,600)})}catch(e){} // outsourcing badge on the workbench
  try{m28SS();Promise.resolve(r).then(()=>{m28SS();setTimeout(m28SS,300)})}catch(e){} // close a stale searchable dropdown
  return r
}
async function labSet(lid,st,note,btn){if(btn)btn.disabled=true;try{await api('labSet',{lid,st:st||'',note:note||'',by:ROLE==='lab'?'لابراتوار':ROLE_LBL[ROLE]});if(ROLE==='lab')pollLab(true);else{if(PF&&!$('pfSheet').hidden)refreshFile();if(!$('viewPros').hidden)loadPros()}toast(st?'وضعیت سفارش: '+(LST[st]||st):'پیام ارسال شد.')}catch(e){alertMsg(e.message)}finally{if(btn)btn.disabled=false}}

