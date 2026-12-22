/* unlimited plans: plan n (n>=2) lives in F.sx[n-2]; the first extra plan is still stored as s2 for older code */
function copyPlanSections(S){const n=sectionsFromDoc(sectionsToDoc(S)),B=blankSections();['imp','sub','aox','ovd','crw','pon'].forEach(id=>{if(B[id]){n[id]=B[id]}});return n}
/* the buttons of the «which plan» sheet; the consultant may leave the choice to reception on the day of surgery */
function renderPlanPicker(){
  const b=$('pkSheet').querySelector('.btns');
  if(b){const n=F.alt.mode==='full'?(F.sx||[]).length+1:2;let h='';for(let i=1;i<=n;i++)h+=`<button class="btn" data-pick="${i}" type="button">طرح ${fa(i)}</button>`;
    b.innerHTML=h+'<button class="btn ghost" id="pkClose" type="button">انصراف</button>'}
  try{if(ROLE==='consultant'){const box=$('pkSheet').querySelector('.btns');if(box&&!box.querySelector('#q7Later'))box.insertAdjacentHTML('afterbegin','<button class="btn ghost" id="q7Later" type="button">پذیرش روز جراحی انتخاب می‌کند</button>')}}catch(e){}}


