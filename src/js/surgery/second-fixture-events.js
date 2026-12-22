/* ---------- m44a (owner, 2026-11-17): surgery sheet — «فیل اولیه» + «کاشت» on one tooth are two fixtures, each with its own brand and size. In the
   implant window, with «فیل اولیه» and «فیکسچر دوم کاشته شد», the second fixture can be chosen apart (default: the same as the first). Both leave the
   store; the patient pays the tariff of the brand that was placed. ---------- */
(function(){
const M=M44A,cur=m44aCur,ui=renderSecondFixtureForm,stock=renderSecondFixtureStock; /* M, cat, cur, ui, stock, spec, f2Txt: moved next to m46c in js/core/001-perf1.js (one shared M) */
__onReady(()=>{document.addEventListener('change',e=>{const t=e.target;if(!t||!t.id)return;if(t.id==='m44cat'){M.ci=t.value;if(M.ci!=='m')M.b='';const c=cur();if(c){if(c.d&&M.d&&!c.d.includes(M.d))M.d='';M.l=''}ui()}});
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.id)return;if(t.id==='m44b')M.b=t.value;else if(t.id==='m44d'){M.d=t.value;const c=cur();let LL=[];try{LL=(c&&catLens(c,toEn(M.d).trim()))||[]}catch(x){}$('m44lL').innerHTML=LL.map(x=>`<option value="${esc(x)}">`).join('')}else if(t.id==='m44l')M.l=t.value;else return;stock()});
document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('#ex1RepW [data-ex1rep]');if(t)setTimeout(()=>{try{ui()}catch(x){}},0)});});
/* openImplantForm, renderImplantExceptionFields, saveSessionImplant, renderSessionImplants (the second fixture): folded into those functions (js/core/001-perf1.js, js/surgery/015-ex1.js) */
const f2Txt=m44aF2Txt;
window.m44a={state:()=>M,f2Txt};
})();
