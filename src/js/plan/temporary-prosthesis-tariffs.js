/* ---------- m43d (owner, 2026-11-17): temporary prosthesis — PMMA is chosen tooth by tooth, Essix and denture by jaw (upper / lower), each × its own
   tariff. The manager defines the tariffs in «تنظیمات»; the consultant can change them for one patient.
   (1) plan form «روکش موقت»: teeth = PMMA × price, «Essix — فک» and «دنچر — فک» chips × price per jaw (new forms; a plan that already has a
       temporary row keeps the old single price);
   (2) paper files: treatments «روکش موقت PMMA» (teeth), «روکش موقت Essix» and «روکش موقت دنچر» (jaw);
   (3) paper files «مراحل پروتز»: PMMA steps ask for the teeth, the Essix step for the jaw; every step has a default amount from the tariffs
       (per tooth / per jaw / per session) that can be typed over. ---------- */
(function(){
const JW=M43D_JW;
const PRT=M43D.PRT;


/* ===== (1) plan form ===== */
const NEWM=usesNewTemporaryTariff;
/* «سایر کلینیک‌ها»: that form has no prices and keeps the plain «نوع» choice */


const isJ=isJawPricedLine;
const jn=getLineJawCount;
/* ===== (3) «مراحل پروتز»: default amount of a step ===== */
const stepN=getProsthesisStepUnits;
const stepDef=getProsthesisStepDefaultPrice;

/* a new step follows the tariff until an amount is typed: fillPaperProsthesisPrices, called by renderPaperFile */
const re=()=>{const sc=window.scrollY;renderPaperFile();window.scrollTo(0,sc)};
__onReady(()=>{window.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button');if(!t||!A6)return;const d=t.dataset;
  if(d.m43scan){const l=findPaperFileLine(d.l);if(!l)return;e.preventDefault();e.stopImmediatePropagation();l.scan=(l.k==='pros'&&l.scan===d.m43scan&&!l.m43new)?'':d.m43scan;if(isJ(l))l.n=jn(l);A6.dirty=true;re();return}
  if(d.a6defp){const l=findPaperFileLine(d.a6defp);if(l&&l.k==='pros'){l.pm=0;l.pa=1}}},true);
document.addEventListener('input',e=>{const i=e.target;if(!i||!i.dataset||i.dataset.a6f!=='price'||!A6)return;const l=findPaperFileLine(i.dataset.l);if(l&&l.k==='pros')l.pm=1},true);});
window.m43d={tcalc:M43D.tcalc,NEWM,stepDef};
})();
