/* ---------- m43d (owner, 2026-11-17): temporary prosthesis — PMMA is chosen tooth by tooth, Essix and denture by jaw (upper / lower), each × its own
   tariff. The manager defines the tariffs in «تنظیمات»; the consultant can change them for one patient.
   (1) plan form «روکش موقت»: teeth = PMMA × price, «Essix — فک» and «دنچر — فک» chips × price per jaw (new forms; a plan that already has a
       temporary row keeps the old single price);
   (2) paper files: treatments «روکش موقت PMMA» (teeth), «روکش موقت Essix» and «روکش موقت دنچر» (jaw);
   (3) paper files «مراحل پروتز»: PMMA steps ask for the teeth, the Essix step for the jaw; every step has a default amount from the tariffs
       (per tooth / per jaw / per session) that can be typed over. ---------- */
(function(){
const JW=M43D_JW,JO=M43D.JO;
const PRT=M43D.PRT;
try{A13_TEETH.pmma=1;A13_TEETH.pmmail=1}catch(e){}
try{M2_NO_I.esx=1;M2_NO_I.dnt=1}catch(e){}
try{['روکش موقت Essix','روکش موقت دنچر'].forEach(n=>{if(typeof M14_MAP!=='undefined'&&!M14_MAP.includes(n))M14_MAP.push(n)})}catch(e){}


/* ===== (1) plan form ===== */
const T=SEC.tmp;
try{if(T&&T.groups&&T.groups.length===1)T.groups.push({l:'Essix — فک',o:JO.slice()},{l:'دنچر — فک',o:JO.slice()})}catch(e){}
const NEWM=m43dNewm;
/* «سایر کلینیک‌ها»: that form has no prices and keeps the plain «نوع» choice */


/* ===== (2) paper files: PMMA / Essix / denture as treatments ===== */
try{if(!A6C.esx){const i=A6CAT.findIndex(x=>x.k==='tmp'),t=A6CAT[i];if(t)t.t='روکش موقت PMMA';const side=t?t.s:'L';
  const e1={k:'esx',t:'روکش موقت Essix',s:side,m:'n',u:'فک',p:()=>A6P('tmp_es')},e2={k:'dnt',t:'روکش موقت دنچر',s:side,m:'n',u:'فک',p:()=>A6P('tmp_dn')};
  A6CAT.splice(i>=0?i+1:A6CAT.length,0,e1,e2);A6C.esx=e1;A6C.dnt=e2}}catch(e){console.error('m43d cat',e)}
const isJ=m43dIsJ;
const jn=m43dJn;
/* ===== (3) «مراحل پروتز»: default amount of a step ===== */
const stepN=l=>A13_TEETH[l.ty]?(l.teeth||[]).length:l.ty==='essix'?(l.scan==='B'?2:l.scan?1:0):1;
const stepDef=l=>{if(!l||!l.ty||l.redo)return 0;return PRT('pr_'+l.ty)*stepN(l)};
try{A6C.pros.p=l=>stepDef(l)}catch(e){}
{const _n=a6NewLine;a6NewLine=function(k){const l=_n.apply(this,arguments);try{if(l&&(k==='esx'||k==='dnt')){l.scan='U';l.n=1;l.teeth=[]}if(l&&k==='pros'){l.m43new=1;l.pm=0}}catch(e){}return l}}

/* a new step follows the tariff until an amount is typed */
function fill(){(A6&&A6.lines||[]).forEach(l=>{if(l.k!=='pros'||l.pm||l.redo)return;const d=stepDef(l);if(d>0||l.pa){l.price=d;l.pa=d}})}
{const _r=a6Render;a6Render=function(){try{fill()}catch(e){}return _r.apply(this,arguments)}}
const re=()=>{const sc=window.scrollY;a6Render();window.scrollTo(0,sc)};
__onReady(()=>{window.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button');if(!t||!A6)return;const d=t.dataset;
  if(d.m43scan){const l=a6L(d.l);if(!l)return;e.preventDefault();e.stopImmediatePropagation();l.scan=(l.k==='pros'&&l.scan===d.m43scan&&!l.m43new)?'':d.m43scan;if(isJ(l))l.n=jn(l);A6.dirty=true;re();return}
  if(d.a6defp){const l=a6L(d.a6defp);if(l&&l.k==='pros'){l.pm=0;l.pa=1}}},true);
document.addEventListener('input',e=>{const i=e.target;if(!i||!i.dataset||i.dataset.a6f!=='price'||!A6)return;const l=a6L(i.dataset.l);if(l&&l.k==='pros')l.pm=1},true);});
{const _a=api;api=function(action,payload,opt){try{if(action==='fxArc'&&payload&&payload.arc&&payload.arc.v6&&A6)(payload.arc.lines||[]).forEach(x=>{const l=A6.lines.find(y=>y.id===x.id);if(!l)return;
  if(isJ(l)){x.scan=l.scan||'U';x.n=jn(l);x.teeth=[]}else if(l.k==='pros'&&l.ty==='essix'&&JW[l.scan])x.scan=l.scan})}catch(e){}return _a.apply(this,arguments)}}
window.m43d={tcalc:M43D.tcalc,NEWM,stepDef};
})();
