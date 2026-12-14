/* ---------- m41b (owner, 2026-11-17): paper file — earlier payments above the cost after discount show the patient in credit (as the server now stores),
   unless the file says «حساب تسویه است» or gives a remaining debt. ---------- */
(function(){
try{const _c=a6Calc;a6Calc=function(){const C=_c.apply(this,arguments);try{const S=A6;if(!S.settled&&(S.rem===''||S.rem==null)){C.m41over=0;C.bal=C.net-C.imp-C.paid}}catch(e){}return C};
  }catch(e){console.error('m41b',e)}
})();
