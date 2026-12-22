/* unlimited plans: plan n (n>=2) lives in F.sx[n-2]; the first extra plan is still stored as s2 for older code */
function planCopy(S){const n=secFrom(secDoc(S)),B=blankSections();['imp','sub','aox','ovd','crw','pon'].forEach(id=>{if(B[id]){n[id]=B[id]}});return n}
function pkRender__0(){const b=$('pkSheet').querySelector('.btns');if(!b)return;const n=F.alt.mode==='full'?(F.sx||[]).length+1:2;let h='';for(let i=1;i<=n;i++)h+=`<button class="btn" data-pick="${i}" type="button">طرح ${fa(i)}</button>`;b.innerHTML=h+'<button class="btn ghost" id="pkClose" type="button">انصراف</button>'}
/* pkRender layer 1 (was js/plan/044-q7.js) */
function pkRender(){const r=pkRender__0.apply(this,arguments);try{if(ROLE==='consultant'){const b=$('pkSheet').querySelector('.btns');if(b&&!b.querySelector('#q7Later'))b.insertAdjacentHTML('afterbegin','<button class="btn ghost" id="q7Later" type="button">پذیرش روز جراحی انتخاب می‌کند</button>')}}catch(e){}return r}


