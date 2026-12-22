
/* ---------- arc13: paper files — (1) one field «مراحل پروتز» on the left: setConfirmStep type, abutment/pontic teeth on the chart, «مجدد» (free), cement for «چسب مجدد»,
   one amount per session typed by hand; (2) «پایه ایمپلنت»: each session is «جدید / کاشت مجدد اول / کاشت مجدد دوم» (re-implant = free); the separate
   re-implant box (arc11/arc12) is retired — old re-implant lines open as «کاشت مجدد اول» ---------- */
const A13_TN={impr:'قالب‌گیری ایمپلنت',rscr:'امتحان رزین پیچ‌شونده',rabt:'امتحان رزین اباتمنت',deliv:'تحویل روکش',cem:'چسب مجدد',fix:'اصلاح روکش',ng:'قالب‌گیری نایت‌گارد',essix:'قالب‌گیری Essix',pmma:'قالب‌گیری PMMA',sgd:'قالب‌گیری سرجیکال گاید',pmmail:'قالب‌گیری PMMA ایمدیت لود',crimpr:'قالب‌گیری روکش دندانی',deliv2:'تحویل مجدد روکش نهایی'};
const A13_TY=['impr','crimpr','rscr','rabt','deliv','deliv2','cem','fix','ng','essix','pmma','sgd','pmmail'].map(k=>[k,A13_TN[k]]),A13_TEETH={impr:1,rscr:1,rabt:1,deliv:1,crimpr:1,deliv2:1,pmma:1,pmmail:1},A13_CEM={kerr:'Kerr',gc:'GC',pc:'PC'},A13_RI={0:'جدید',1:'کاشت مجدد اول',2:'کاشت مجدد دوم'};
const a13Free=l=>l.k==='pros'?!!(l.redo&&A13_TEETH[l.ty]):l.k==='imp'&&+l.ri>0;
const a13Roles=l=>{const pt=l.pt||{},a=l.teeth.filter(t=>pt[t]!=='p'),p=l.teeth.filter(t=>pt[t]==='p');return (a.length?'پایه: '+toothTxt(a):'')+(a.length&&p.length?' · ':'')+(p.length?'پونتیک: '+toothTxt(p):'')};
/* one line that names an archive setConfirmStep (a re-implant is not marked as free) */
function paperProsthesisStepLabel(l){if(l.k==='imp')return 'پایه ایمپلنت — '+A13_RI[+l.ri||0];
  let s=A13_TN[l.ty]||'مراحل پروتز';if(l.redo&&A13_TEETH[l.ty])s+=' (مجدد — رایگان)';if(l.ty==='cem'&&l.cem)s+=' — '+(A13_CEM[l.cem]||'');const r=A13_TEETH[l.ty]&&l.teeth&&l.teeth.length?a13Roles(l):'';s+=r?' — '+r:'';
  if(l.k==='pros'&&String(l.note||'').trim())s+=' — توضیح: '+String(l.note).trim();
  /* owner, 2026-11-17: the Essix setConfirmStep names its jaw */
  try{if(l.k==='pros'&&l.ty==='essix'&&M43D_JW[l.scan])s+=' — '+M43D_JW[l.scan]}catch(e){}
  return s}
/* new and opened lines */
/* addPaperFileLine layer: folded into addPaperFileLine (js/core/001-perf1.js) */
/* renderPaperFile layer (abutment / pontic marks): folded into renderPaperFile (js/core/001-perf1.js) */
const a13Re=()=>{const sc=window.scrollY;renderPaperFile();window.scrollTo(0,sc)};
__onReady(()=>{window.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button');if(!t||!A6)return;const d=t.dataset;
  if(d.a6t){const l=a6L(d.l);if(!l||l.k!=='pros')return;e.preventDefault();e.stopImmediatePropagation();const k=d.a6t;l.pt=l.pt||{};
    if(!l.teeth.includes(k)){l.teeth.push(k);l.pt[k]='a'}else if(l.pt[k]!=='p')l.pt[k]='p';else{l.teeth=l.teeth.filter(x=>x!==k);delete l.pt[k]}l.n=1;A6.dirty=true;a13Re();return}
  if(d.a13ri!==undefined){const l=a6L(d.l);if(!l)return;e.preventDefault();e.stopImmediatePropagation();l.ri=+d.a13ri;A6.dirty=true;a13Re();try{refreshPaperFileMoney()}catch(x){}return}
  if(d.a13redo!==undefined){const l=a6L(d.l);if(!l)return;e.preventDefault();e.stopImmediatePropagation();l.redo=d.a13redo==='1';if(l.redo){l.p0=l.price;l.price=0}else if(l.p0!=null){l.price=l.p0;delete l.p0}A6.dirty=true;a13Re();try{refreshPaperFileMoney()}catch(x){}return}
  if(d.a13cem){const l=a6L(d.l);if(!l)return;e.preventDefault();e.stopImmediatePropagation();l.cem=d.a13cem;A6.dirty=true;a13Re();return}},true);
document.addEventListener('change',e=>{const s=e.target;if(!s||!s.dataset||!s.dataset.a13ty||!A6)return;const l=a6L(s.dataset.a13ty);if(!l)return;l.ty=s.value;
  if(!A13_TEETH[l.ty]&&l.redo){l.redo=false;if(l.p0!=null){l.price=l.p0;delete l.p0}}if(l.ty!=='cem')l.cem='';A6.dirty=true;a13Re()});});
/* save: checks, and the new fields go to the server */
/* api layer 29: folded into api (js/core/001-perf1.js) */
