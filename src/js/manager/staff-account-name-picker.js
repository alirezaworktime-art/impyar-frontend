/* ---------- m43f (owner, 2026-11-17): manager «تنظیمات» → «پزشکان، کارکنان، سهم پزشک…»: the new name is chosen from the personal accounts of the
   clinic (the people the manager already defined) instead of being typed; «نام دیگر…» still allows typing. The role box follows the account. ---------- */
(function(){
/* USERS, asked, nrm, cand, fit: moved to M43F in js/finance/062-m14.js (shared with renderShareSettings) */
const KIND={doctor:'doc',surgery:'asst',staff:'recep',consultant:'staff',accountant:'staff',inventory:'staff',lab:'staff',manager:'staff'};
/* renderShareSettings layer: folded into renderShareSettings (js/finance/062-m14.js) */
__onReady(()=>{document.addEventListener('change',e=>{const s=e.target;if(!s||s.id!=='m43fSel')return;const i=$('m14Name');if(!i)return;if(s.value==='__'){i.hidden=false;i.value='';i.focus()}else{i.hidden=true;i.value=s.value;const o=s.options[s.selectedIndex],k=KIND[(o&&o.dataset.r)||''],K=$('m14Kind');if(k&&K)K.value=k}});});
window.m43f={cand:M43F.cand,reset:M43F.reset};
})();
