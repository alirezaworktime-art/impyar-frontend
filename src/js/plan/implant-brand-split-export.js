/* ---------- m43g (owner, 2026-11-17): the patient file shows the implant cost split by brand — «count × tariff» for every brand group — in «سیر درمان»:
   under «تأیید طرح درمان» (the plan: plan brand + the special teeth of other brands) and under every surgery session (the fixtures that were really
   placed). Before, only one brand name stood beside the total. Only for the roles that see prices. The totals themselves are not changed. ---------- */
(function(){
const txt=m43gTxt,planSplit=splitPlanImplantsByBrand,sesSplit=splitSessionImplantsByBrand; /* helpers moved next to renderPatientFile in js/core/001-perf1.js */
window.m43g={planSplit,sesSplit,txt};
})();
