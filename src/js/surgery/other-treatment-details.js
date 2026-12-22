/* ---------- m46c (owner, 2026-11-17): surgery sheet «سایر خدمات» (was «سایر درمان‌ها») — for work nobody expected, so the session never stops:
   every row has the name of the service, the amount, and now the teeth (tooth chart), a count and the doctor who did it. Kept with the session
   (session.othx beside session.oth); shown in the review and in the patient file. ---------- */
(function(){
const X=m46cX; /* X, rows, stash (with XK, docs, rename, extras): moved next to m46cLBL in js/core/001-perf1.js */
const rows=m46cRows;
const xTxt=m46cXTxt;
const stash=m46cStash;
const keep=()=>{try{if(typeof saveOtherTreatmentsDraft==='function')saveOtherTreatmentsDraft()}catch(e){}stash()};
/* renderExtraSurgeryCards, renderExtraSurgeryChips (label and extras) and openSurgeryDay (extras typed today come back): folded into those functions */
/* tooth chart */
let TI=-1;
function chart(){const o=SURG.oth[TI];if(!o)return;const x=X(o),tb=(k,n)=>`<button type="button" class="t" data-m46k="${k}" aria-pressed="${x.teeth.includes(k)}">${n}</button>`,half=(q,rev)=>(rev?[8,7,6,5,4,3,2,1]:[1,2,3,4,5,6,7,8]).map(n=>tb(q+n,n)).join('');
  const s=mkSheet('m46T',`<h3>دندان‌های «${esc(String(o.t||'').trim()||'خدمت')}»</h3><div class="chart"><div class="chart-in" style="--n:8"><div class="jaw"><span class="jlabel">بالا</span><div class="half">${half('UR',1)}</div><span class="mid"></span><div class="half">${half('UL',0)}</div></div><div class="jaw"><span class="jlabel">پایین</span><div class="half">${half('LR',1)}</div><span class="mid"></span><div class="half">${half('LL',0)}</div></div></div></div><p class="note" id="m46TN">${x.teeth.length?esc(toothTxt(x.teeth)):'دندانی انتخاب نشده.'}</p><div class="btns"><button type="button" class="btn" id="m46TOk">تأیید</button><button type="button" class="btn ghost" id="m46TClr">پاک کردن</button></div>`);s.hidden=false}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button');if(!t||!SURG||!SURG.oth)return;const d=t.dataset;
  if(d.m46t!==undefined){TI=Number(d.m46t);chart();return}
  if(d.m46k){const o=SURG.oth[TI];if(!o)return;const x=X(o),i=x.teeth.indexOf(d.m46k),auto=!x.n||Number(x.n)===x.teeth.length;if(i>=0)x.teeth.splice(i,1);else x.teeth.push(d.m46k);x.teeth.sort();if(auto)x.n=x.teeth.length?String(x.teeth.length):'';SURG.dirty=true;t.setAttribute('aria-pressed',String(i<0));const n=$('m46TN');if(n)n.textContent=x.teeth.length?toothTxt(x.teeth):'دندانی انتخاب نشده.';return}
  if(t.id==='m46TClr'){const o=SURG.oth[TI];if(o){const x=X(o);if(Number(x.n)===x.teeth.length)x.n='';x.teeth=[]}chart();return}
  if(t.id==='m46TOk'){$('m46T').hidden=true;keep();try{renderExtraSurgeryCards()}catch(x){}return}});
document.addEventListener('input',e=>{const i=e.target;if(!i||!i.dataset||i.dataset.m46n===undefined||!SURG||!SURG.oth)return;const o=SURG.oth[Number(i.dataset.m46n)];if(!o)return;const n=Math.min(99,num(i.value));X(o).n=n?String(n):'';i.value=n?fa(n):'';SURG.dirty=true;keep()});
document.addEventListener('input',e=>{const i=e.target;if(i&&i.dataset&&i.dataset.m31on!==undefined&&SURG)setTimeout(stash,0)});
document.addEventListener('change',e=>{const s=e.target;if(!s||!s.dataset||s.dataset.m46d===undefined||!SURG||!SURG.oth)return;const o=SURG.oth[Number(s.dataset.m46d)];if(!o)return;X(o).doc=s.value;SURG.dirty=true;keep()});});
/* the session and the review: folded into reviewSurgerySession (js/core/001-perf1.js) */
/* patient file: the other services of every session: folded into renderPatientFile (js/core/001-perf1.js) */
window.m46c={rows,xTxt};
})();
