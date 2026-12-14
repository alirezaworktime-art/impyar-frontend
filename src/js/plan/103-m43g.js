/* ---------- m43g (owner, 2026-11-17): the patient file shows the implant cost split by brand — «count × tariff» for every brand group — in «سیر درمان»:
   under «تأیید طرح درمان» (the plan: plan brand + the special teeth of other brands) and under every surgery session (the fixtures that were really
   placed). Before, only one brand name stood beside the total. Only for the roles that see prices. The totals themselves are not changed. ---------- */
(function(){
const txt=m43gTxt,planSplit=m43gPlanSplit,sesSplit=m43gSesSplit; /* helpers moved next to renderFile in js/core/001-perf1.js */
/* the text the consultant gives the patient */
{const _p=patientSummary;patientSummary=function(){let t=_p.apply(this,arguments);try{const G=planSplit(F);if(G&&Object.keys(G).filter(g=>G[g].n>0).length>1){const L=t.split('\n'),i=L.findIndex(x=>x.startsWith('جمع کل'));if(i>=0){L.splice(i,0,'ایمپلنت به تفکیک برند: '+txt(G));t=L.join('\n')}}}catch(e){}return t}}
window.m43g={planSplit,sesSplit,txt};
})();
