const MAIN_DOC="دکتر آرش نیک‌منش";/* doc1: name */let HDOC_O=false;
function hdocSync(){const i=$('h_doc');if(!i)return;i.hidden=!HDOC_O;document.querySelectorAll('[data-hdoc]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.hdoc==='o')===HDOC_O))}
__onReady(()=>{document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-hdoc]');if(!b)return;HDOC_O=b.dataset.hdoc==='o';F.h.doc=HDOC_O?'':MAIN_DOC;$('h_doc').value=F.h.doc;hdocSync();touch();if(HDOC_O)$('h_doc').focus()});});
const touch=()=>{dirty=true;if(F.status==='confirmed')F.status='modified'};

/* ---------- serialization (db stores selections as arrays) ---------- */
const onKeys=m=>Object.keys(m||{}).filter(k=>m[k]);
function secDoc(S){const s={};SECTIONS.forEach(x=>{const v=S[x.id];s[x.id]={lock:1,lock2:1,sp:(v.sp||[]).filter(r=>r&&(r.k||r.b||r.d||r.l)).map(r=>({k:r.k||'',b:r.b||'',d:r.d||'',l:r.l||''})),sel:onKeys(v.sel),text:v.text,price:v.price,bp:{...v.bp},cnt:v.cnt,jc:{...v.jc},ip:{...v.ip},isel:onKeys(v.isel),icnt:{...v.icnt}}});return s}
const asArr=a=>Array.isArray(a)?a:(a&&typeof a==='object'?onKeys(a):[]);
function secFrom(d){const S=blankSections();SECTIONS.forEach(x=>{let v=(d||{})[x.id];if(!v||typeof v!=='object')return;v=Object.assign({},v,{sel:asArr(v.sel),isel:asArr(v.isel)});const t=S[x.id];
  (v.sel||[]).forEach(k=>t.sel[k]=true);t.text=v.text||'';t.price=v.price||(x.base&&!v.lock?t.price:'');Object.assign(t.bp,v.bp||{});t.cnt=v.cnt||'';Object.assign(t.jc,v.jc||{});
  Object.assign(t.ip,v.ip||{});(v.isel||[]).forEach(k=>t.isel[k]=true);Object.assign(t.icnt,v.icnt||{});t.sp=Array.isArray(v.sp)?v.sp.map(r=>({k:r.k||'',b:r.b||'',d:r.d||'',l:r.l||''})):[];
  if(x.id==='vip'&&!v.lock2){const qs=new Set();(v.sel||[]).forEach(k=>{if(isTooth(k))qs.add(k.slice(0,2))});['U','L'].forEach(j=>{if(num((v.jc||{})[j]))[j+'R',j+'L'].forEach(q=>qs.add(q))});
    if(qs.size){if(num((v.icnt||{}).cgf))qs.forEach(q=>t.isel['cgf:'+q]=true);if(num((v.icnt||{}).mem))qs.forEach(q=>t.isel['mem:'+q]=true)}
    t.sel={};t.jc={U:'',L:''};t.icnt={}}
  if(x.id==='alv')(v.sel||[]).forEach(k=>{const m={'½ فک راست بالا':'q1','½ فک چپ بالا':'q2','½ فک چپ پایین':'q3','½ فک راست پایین':'q4'}[k.split(':')[1]];if(m){delete t.sel[k];t.sel[m]=true}});
  if(x.id==='surg'&&!(v.isel||[]).length)(v.sel||[]).forEach(k=>{const o=k.split(':')[1];if(o)t.isel['w:'+o]=true});
  if(x.id==='surg'){t.sel={};const QM={'بالا راست':'UR','بالا چپ':'UL','پایین راست':'LR','پایین چپ':'LL'};Object.keys(t.isel).forEach(k=>{const [ik,o]=k.split(':');if(QM[o]){const on=t.isel[k];delete t.isel[k];if(on)t.isel[ik+':'+QM[o]]=true}})}
  const clrJ=j=>Object.keys(t.sel).forEach(k=>{if(isTooth(k)&&(!j||k[0]===j))delete t.sel[k]});
  if(x.cnt==='jaws'&&!x.both&&num(t.cnt)&&!num(t.jc.U)&&!num(t.jc.L)){const n=num(t.cnt);t.jc.U=String(Math.min(x.jmax,n));t.jc.L=n>x.jmax?String(Math.min(x.jmax,n-x.jmax)):'';clrJ('')}
  if(x.cnt&&!x.both)t.cnt='';
  if(x.cnt)['U','L'].forEach(j=>{if(num(t.jc[j])){if(x.cnt==='jaws'&&!v.lock)t.jc[j]=String(Math.min(x.jmax,num(t.jc[j])+teethSel(t,j)));clrJ(j)}});
  if(x.excl)Object.keys(x.excl).forEach(k=>{if(t.isel[k]&&t.isel[x.excl[k]]&&k[0]==='c')t.isel[k]=false})});
  /* m43a (owner, 2026-11-17): a stored plan keeps its own m43 mark (was js/plan/095-m43a.js) */
  try{S.imp.ip.m43=(d&&d.imp&&d.imp.ip&&d.imp.ip.m43)?'1':''}catch(e){}
  /* m43d (owner, 2026-11-17): a stored plan keeps its own mark; a stored plan without the mark stays on the old single price (was js/plan/098-m43d.js) */
  try{const v=d&&d.tmp;if(v&&typeof v==='object'&&!(v.ip&&v.ip.m43d)){S.tmp.ip.m43d='';S.tmp.ip.es='';S.tmp.ip.dn=''}}catch(e){}
  /* m55a (owner, 2026-11-18): the zygoma / nasal / pterygoid tariffs stored in the plan (was js/plan/124-m55a.js) */
  try { const ip = (d && d.imp && d.imp.ip) || {}; ['z', 'n', 't'].forEach(k => { if (ip['sp' + k] !== undefined && ip['sp' + k] !== '') S.imp.ip['sp' + k] = fmtInput(ip['sp' + k]) }) } catch (e) { }
  return S}
function toDoc__0(r){const o={h:{...r.h},med:medNorm(r.med),s:secDoc(r.s),s2:r.alt.mode==='full'&&r.sx&&r.sx[0]?secDoc(r.sx[0]):null,sx:r.alt.mode==='full'&&r.sx?r.sx.map(secDoc):[],alt:{...r.alt},brand:r.brand,pay:{...r.pay},status:r.status==='new'?'draft':r.status};
  ['jalali','confirmedAt','pdfName','emailStatus','emailTo','emailError','emailedAt','edits','createdAt','note'].forEach(k=>{if(r[k]!==undefined)o[k]=r[k]});return o}
/* toDoc layer 1 (was js/core/001-perf1.js) */
function toDoc__1(r){const o=toDoc__0(r);if(r&&r.quote)o.quote=r.quote;return o}
/* toDoc layer 2 (was js/core/001-perf1.js) */
function toDoc__2(r){const o=toDoc__1(r);if(r&&typeof r._v==='string')o._v=r._v;if(r&&r._sgd)o.sgDiff=r._sgd;return o}
/* toDoc layer 3 (was js/plan/044-q7.js) */
function toDoc(r){const o=toDoc__2.apply(this,arguments);try{if(r&&r.alts&&r.alts.plans)o.alts=Object.assign({},r.alts,{plans:r.alts.plans.map(p=>({no:p.no,s:secDoc(p.s)}))})}catch(e){}return o}
function fromDoc(id,d){const r=blankForm();r.id=id;Object.assign(r.h,d.h||{});r.med=medNorm(d.med);r.brand=d.brand||(d.s?'ko':'ref');Object.assign(r.pay,d.pay||{});r.status=d.status||'draft';
  r.s=secFrom(d.s);r.alt=Object.assign({mode:'none',text:''},d.alt||{});r.sx=r.alt.mode==='full'?(Array.isArray(d.sx)&&d.sx.length?d.sx:(d.s2?[d.s2]:[])).map(secFrom):[];r.s2=r.sx[0]||null;if(r.alt.mode==='full'&&!r.sx.length)r.alt.mode='none';
  ['jalali','confirmedAt','pdfName','emailStatus','emailTo','emailError','emailedAt','edits','createdAt','note'].forEach(k=>{if(d[k]!==undefined)r[k]=d[k]});
  /* fix3 (2): price quote travels with the record (was further down in this file) */if(d&&d.quote)r.quote=d.quote;
  /* fix6b A4: the version the form was opened with travels with every save / confirm (was further down in this file) */if(d&&typeof d._v==='string')r._v=d._v;
  /* pl11 (owner, 2026-11-05): «فقط ایمپلنت» mark (was js/reception/012-pl11.js) */try { pl11MarkAll(r) } catch (e) { }
  /* q7: the archived plans travel with the record (was js/plan/044-q7.js) */try{if(d&&d.alts&&Array.isArray(d.alts.plans))r.alts=Object.assign({},d.alts,{plans:d.alts.plans.map(p=>({no:p.no,s:secFrom(p.s)}))})}catch(e){}
  /* m43a (owner, 2026-11-17): a plan not finally approved uses the new rule (was js/plan/095-m43a.js) */try{if(r&&r.status!=='confirmed'&&r.status!=='modified'){if(r.s&&r.s.imp)r.s.imp.ip.m43='1';if(r.s2&&r.s2.imp&&r.s2.imp.ip)r.s2.imp.ip.m43='1'}}catch(e){}
  /* m43d (owner, 2026-11-17): a plan not finally approved with nothing in «روکش موقت» moves to the new way (was js/plan/098-m43d.js) */try{if(r&&r.status!=='confirmed'&&r.status!=='modified')[r.s,r.s2].concat(r.sx||[]).forEach(S=>{if(S&&S.tmp&&!m43dNewm(S.tmp)&&!M43D.used(S.tmp))M43D.mark(S)})}catch(e){}
  return r}
/* local safety copy of the open patient (survives reloads, flaky internet, re-opening) */
const uuid=()=>(crypto.randomUUID?crypto.randomUUID():'x'+Date.now()+Math.random().toString(16).slice(2));
const LD='implantDraft:';
function ldSave(){if(!F||!F.id||!dirty||$('viewForm').hidden)return;try{const d=toDoc(F);d.updatedAt=new Date().toISOString();localStorage.setItem(LD+F.id,JSON.stringify({role:ROLE,d}))}catch(e){}}
function ldGet(id){try{const x=JSON.parse(localStorage.getItem(LD+id)||'null');return x&&x.role===ROLE?x.d:null}catch(e){return null}}
function ldDel(id){try{localStorage.removeItem(LD+id)}catch(e){}}
__onReady(()=>{setInterval(ldSave,1500);addEventListener('pagehide',ldSave);document.addEventListener('visibilitychange',ldSave);});
function planEmpty(r){const has=S=>S&&Object.values(S).some(v=>Object.values(v.sel||{}).some(Boolean)||num(v.cnt)||(v.text||'').trim()||(v.jc&&(num(v.jc.U)||num(v.jc.L)))||Object.values(v.icnt||{}).some(x=>num(x))||Object.values(v.isel||{}).some(Boolean));
  return !has(r.s)&&!(r.alt.mode==='full'&&(r.sx||[]).some(has))&&!(r.alt.mode==='text'&&(r.alt.text||'').trim())}
/* prefer the newest of: server copy, unsent outbox copy, local safety copy */
function newestDoc__0(id,serverDoc){let best=serverDoc,bt=serverDoc&&serverDoc.updatedAt||'';
  OUTBOX.filter(o=>o.id===id&&o.payload&&o.payload.record).forEach(o=>{const d=o.payload.record.data;if(d&&(d.updatedAt||'')>bt){best=d;bt=d.updatedAt}});
  const l=ldGet(id);if(l&&(l.updatedAt||'')>bt){best=l;bt=l.updatedAt}
  return best===serverDoc?null:best}
/* newestDoc layer 1 (was js/core/001-perf1.js) */
function newestDoc(id,serverDoc){try{const l=ldGet(id);if(l&&serverDoc&&typeof l._v==='string'&&typeof serverDoc._v==='string'&&l._v!==serverDoc._v)fx6bKeep({id,data:l},false)}catch(e){}return newestDoc__0(id,serverDoc)}
const BRAND_SEC=['imp','ovd'];
const needBrand=r=>[PV(r,1)].concat(r.alt&&r.alt.mode==='full'?(r.sx||(r.s2?[r.s2]:[])).map((s,i)=>PV(r,i+2)):[]).some(p=>BRAND_SEC.some(id=>rowUsed(p,SEC[id])));
const dm1Br=r=>{try{const bp=((r.s||{}).imp||{}).bp||{},L=BRANDS.map(b=>b.k).filter(k=>num(bp[k])>0);return L.length?L:BRANDS.map(b=>b.k)}catch(e){return BRANDS.map(b=>b.k)}};
const effBrand=r=>r.brand&&r.brand!=='ref'?r.brand:(()=>{const T0=totals(r),L=dm1Br(r);return L.reduce((a,k)=>T0.surg[k]<T0.surg[a]?k:a,L[0])})();
const planTotal=r=>{const T0=totals(PV(r,1)),g=(r.brand==='ref'?Math.min(...dm1Br(r).map(k=>T0.surg[k])):T0.surg[r.brand])+T0.pros;let d=0;try{d=discAmt(r,g)}catch(e){}return g-d};
async function saveRecord__0(r){const d=toDoc(r);d.updatedAt=new Date().toISOString();
  const j=await api('save',{record:{id:r.id,data:d,name:(r.h.name||'').trim(),nid:r.h.nid||'',status:d.status,total:planTotal(r)}});
  r.id=j.id;dirty=false;ldDel(r.id);const q=QITEMS.find(v=>v.id===r.id);if(q){if(q.status==='queued')q.status='draft';q.data=d}return j}
/* saveRecord layer 1 (was js/core/001-perf1.js) */
async function saveRecord(r){const j=await saveRecord__0(r);try{if(j&&typeof j.ver==='string'){r._v=j.ver;const q=QITEMS.find(v=>v.id===r.id);if(q&&q.data)q.data._v=j.ver}}catch(e){}return j}

