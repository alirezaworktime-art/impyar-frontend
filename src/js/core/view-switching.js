async function qOpen(t){if(t.disabled)return;const id=t.dataset.qopen,x=QITEMS.find(v=>v.id===id);
  if(ROLE==='surgery'&&x){if(x.data){openSurg(x);return}
    t.disabled=true;t.classList.add('loading');try{const j=await api('get',{id});openSurg(Object.assign({},x,{data:j.data||{},surg:j.surg||{sessions:[]},jalali:j.jalali||x.jalali}))}catch(e){if(e.message!=='aborted')alert0(e.message)}finally{t.disabled=false;t.classList.remove('loading')}return}
  if(ROLE==='consultant'&&x&&x.settle==='pending'&&x.queue==='surgdone'){openSettle(x);return}
  const docName=()=>SET.doctor?SET.doctor.split('·')[0].trim():'';
  const meta=(r,j)=>{['status','jalali','emailStatus','pdfName','edits'].forEach(k=>{if(j&&j[k]!==undefined&&j[k]!==''&&j[k]!==null)r[k]=j[k]});if(!r.h.doc)r.h.doc=docName();return r};
  const mark=()=>{if(x){if(ROLE==='doctor'&&x.queue==='waiting')x.queue='reviewing';if(ROLE==='consultant'&&x.queue==='consult')x.queue='consulting'}
    api('queueOpen',{id},{prio:'bg'}).then(()=>pollQ(true)).catch(()=>{})};
  const loc=newestDoc(id,null);
  // the inbox already carries the plan (or a newer copy is on this device): open at once, tell the server in the background
  if(x&&(x.data||loc)){const nd=newestDoc(id,x.data||null),d=nd||x.data||{},r=fromDoc(id,d),isLoc=!!(nd&&loc&&nd.updatedAt===loc.updatedAt);
    if(!r.h.name)Object.assign(r.h,{name:x.name,nid:x.nid,date:x.date||r.h.date,phone:x.phone,age:x.age,asst:x.asst,city:x.city||'',ref:x.ref||''});
    if(!r.note&&x.note)r.note=x.note;if(x.med&&!Object.keys(r.med.y).length)r.med=medNorm(x.med);
    if(r.status==='queued')r.status='draft';
    meta(r,x);openForm(r);if(isLoc){dirty=true;toast('آخرین تغییراتِ ذخیره‌نشده‌ی این بیمار روی این دستگاه بازیابی شد.')}
    mark();return}
  if(ROLE==='doctor'&&x&&x.status==='queued'){ // nothing saved yet: open instantly from the inbox data
    const r=blankForm();r.id=id;r.status='draft';Object.assign(r.h,{name:x.name,nid:x.nid,date:x.date||r.h.date,phone:x.phone,age:x.age,asst:x.asst,city:x.city||'',ref:x.ref||'',doc:docName()});r.note=x.note;r.med=medNorm(x.med);
    openForm(r);mark();return}
  t.disabled=true;t.classList.add('loading');
  try{const j=await api('queueOpen',{id});const sd=j.data||{},nd=newestDoc(id,sd);const r=meta(fromDoc(id,nd||sd),j);
    openForm(r);if(nd){dirty=true;toast('آخرین تغییراتِ ذخیره‌نشده‌ی این بیمار روی این دستگاه بازیابی شد.')}pollQ(true)}
  catch(e){if(e.message!=='aborted')alert0(e.message)}finally{t.disabled=false;t.classList.remove('loading')}}
function alert0(t){const el=$('qList');el.insertAdjacentHTML('afterbegin',`<div class="banner">${esc(t)}</div>`)}

/* ---------- views ---------- */
function show(v){/* dm6 (was js/finance/129-dm6.js) */{const el=$('viewDm6');if(el)el.hidden=v!=='dm6'}
  /* dm3 (was js/ui/127-dm3.js) */if(!window.DM3_IN_HOME)document.body.classList.remove('dm3home');
  /* arc (was js/core/001-perf1.js): leaving the paper-file surgery view undoes it */if(v!=='surg'||(SURG&&!SURG.arc))arcUndo();
  /* phone / browser Back: page stack (was js/core/001-perf1.js) */BKNAV.track(v);
  try{if(v!=='surg')sgDraftSave()}catch(e){}try{showExtra(v)}catch(e){}$('viewLogin').hidden=v!=='login';$('nav').hidden=v==='login';$('viewList').hidden=v!=='list';$('viewForm').hidden=v!=='form';$('formBar').hidden=v!=='form';$('planSw').hidden=v!=='form';
  $('viewQueue').hidden=v!=='queue';$('viewRecep').hidden=v!=='recep';$('viewSurg').hidden=v!=='surg';$('viewInv').hidden=v!=='inv';$('invAdd').hidden=v!=='inv'||ROLE!=='inventory';$('tabInv').setAttribute('aria-current',v==='inv');if(v!=='surg'){SURG=null;$('surgSecs').innerHTML=''}
  $('tabQueue').setAttribute('aria-current',v==='queue');$('tabRecep').setAttribute('aria-current',v==='recep');
  $('tabList').setAttribute('aria-current',v==='list');$('tabNew').setAttribute('aria-current',v==='form'&&!F.id);
  if(v==='queue'||v==='recep')renderQ();window.scrollTo(0,0);
  /* tiles stay in sync (was js/core/001-perf1.js) */try{TILE_HIDE=v==='login';const el=$('tiles');if(el)el.hidden=TILE_HIDE||!ROLE;if(v==='login'){TILE='';delete document.body.dataset.tile}
  if(v==='queue'||v==='recep'){const L=tileList(),want=v==='recep'?(x=>x.view==='recep'):(x=>x.tab==='tabQueue'),cur=L.find(x=>x.k===TILE);if(!cur||!want(cur)){const t=L.find(want);if(t){TILE=t.k;document.body.dataset.tile=TILE;renderTiles();tileEmpty()}}}}catch(e){}
  /* ttl1 (was js/core/001-perf1.js): page title */setTimeout(ttlSet,0);
  /* ttl1: after «خروج» nothing of the last login stays on the sign-in page */if(v==='login')ttlLoginClean();
  /* ttl2: the tiles strip stays hidden on the sign-in page */document.body.classList.toggle('ttlout',v==='login');if(v==='login')document.body.classList.remove('ux2tc');
  /* arc6 (was js/core/001-perf1.js) */{const el=$('viewArc6');if(el)el.hidden=v!=='arc6'}
  /* m1 (was js/finance/050-m1.js) */{const el=$('viewM1');if(el)el.hidden=v!=='m1'}
  /* m35 (was js/finance/083-m35.js) */{const el=$('viewDr');if(el)el.hidden=v!=='dr'}
  /* m42d (owner, 2026-11-17, was js/surgery/093-m42d.js) */try{const M=M42DH.M;if(v!=='surg'&&M.edit){M.edit=null;const b=$('m42dBan');if(b)b.remove()}if(v==='queue'&&ROLE==='surgery')setTimeout(()=>M42DH.load(true),400)}catch(e){}
  /* m43b (owner, 2026-11-17, was js/surgery/096-m43b.js) */try{const MM=M43BH.MM;if(v!=='surg'&&MM.edit){MM.edit=null;const b=$('m43bBan');if(b)b.remove();const f=$('sg_fin');if(f)f.disabled=false;document.querySelectorAll('[data-fu]').forEach(c=>{c.disabled=false})}}catch(e){}
  /* lb1 (was js/lab/126-lb1.js) */try { $('viewLb').hidden = v !== 'lb' } catch (e) { }
  /* dm4 (was js/finance/128-dm4.js) */try { dm4Draw(); if (dm4On()) renderTiles() } catch (e) { console.error('dm4 show', e) }}
function openForm__0(r){F=r;CUR=1;dirty=false;PK.undo=null;renderForm();show('form');loadPhoto()}
/* openForm layer 1 (was js/core/001-perf1.js) */
function openForm__1(){const x=openForm__0.apply(this,arguments);try{fx6bBar()}catch(e){}return x}
/* openForm layer 2 (was js/core/001-perf1.js) */
function openForm__2(){UXCF.all=false;return openForm__1.apply(this,arguments)}
/* openForm layer 3 (was js/plan/042-q5.js) */
function openForm__3(){const r=openForm__2.apply(this,arguments);try{if(ROLE==='consultant'&&F&&F.h&&F.pay){const g=F.h.sgd;if(g&&Q5_J[g.j]&&!F.pay.sgdj){F.pay.sgdj=g.j;if(!(Number(toEn(String(F.pay.sgda||''))))){const d=A6P('arc_sgd');if(d)F.pay.sgda=String(d)}recalc()}}}catch(e){}return r}
/* openForm layer 4 (was js/plan/059-m11.js) */
function openForm(r) { try { m11Prep(r) } catch (e) { } M11_SHOW = false; return openForm__3.apply(this, arguments) }
