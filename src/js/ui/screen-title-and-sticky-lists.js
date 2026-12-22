/* surgery-day lists: below the app bar on a phone, below the tiles on a computer */
function placeSurgeryPickLists(){const v=$('viewSurg');if(!v||v.hidden)return;const ab=document.querySelector('.appbar'),Z=window.ZM?ZM():1,hb=ab?ab.getBoundingClientRect().bottom:0,mob=matchMedia('(max-width:720px)').matches;
  document.querySelectorAll('#viewSurg .sgpick').forEach(el=>{if(mob){el.style.top=Math.max(0,hb)/Z+'px';el.style.maxHeight='';return}
    const t=$('tiles'),tb=t&&!t.hidden&&t.offsetParent?t.getBoundingClientRect().bottom:0,top=Math.max(hb+8,tb+8,84*Z);el.style.top=top/Z+'px';el.style.maxHeight=Math.max(160,innerHeight-top-12)/Z+'px'})}
__onReady(()=>{addEventListener('scroll',()=>requestAnimationFrame(placeSurgeryPickLists),{passive:true});addEventListener('resize',placeSurgeryPickLists);});
/* renderSurgeryDay (placeSurgeryPickLists after every render): folded into renderSurgeryDay */

/* ---------- ttl1: the app-bar title names the section the user is in (not always «طرح درمان ایمپلنت») ---------- */
/* currentScreenTitle: base + layers folded (was core/001-perf1.js, finance/050-m1.js, finance/083-m35.js, finance/128-dm4.js, finance/129-dm6.js); the views' sections are created by those files, so the checks below are inert until each file has run */
function currentScreenTitle(){
  /* dm6 (was finance/129-dm6.js) */ { const el = $('viewDm6'); if (el && !el.hidden && !dm6Fin()) return DM6_ROLES[ROLE] || 'درخواست پرداخت' }
  /* dm4 (was finance/128-dm4.js; findOpenFinanceView exists only once that file has run) */ if (typeof findOpenFinanceView === 'function' && findOpenFinanceView()) return 'مالی';
  /* m35 (was finance/083-m35.js) */ { const el = $('viewDr'); if (el && !el.hidden) return 'گزارش پزشکان' }
  /* m1 (was finance/050-m1.js) */ { const el = $('viewM1'); if (el && !el.hidden) return 'مالی' }
  /* arc6 (was core/001-perf1.js) */ { const el = $('viewArc6'); if (el && !el.hidden) return 'پرونده‌ی جا مانده' }
  if(!ROLE||!$('viewLogin').hidden)return 'ایمپ‌یار';
  const vs=$('viewSurg');if(vs&&!vs.hidden)return SURG&&SURG.arc?'بایگانی · پرونده‌ی جا مانده':'روز جراحی';
  const vf=$('viewForm');if(vf&&!vf.hidden)return 'طرح درمان';
  let t=null;try{t=tileList().find(x=>x.k===TILE)}catch(e){}
  return t?t.l:(ROLE_LBL&&ROLE_LBL[ROLE]?'کارتابل '+ROLE_LBL[ROLE]:'ایمپ‌یار')}
function updateScreenTitle(){const el=document.querySelector('.appbar .brand h1');if(!el)return;const v=currentScreenTitle();if(el.textContent!==v)el.textContent=v}

/* show (ttl1 title): folded into show (js/core/001-perf1.js) */
__onReady(()=>{setInterval(updateScreenTitle,1500);
/* ttl1: a field with a suggestion list (doctor, city, service…) shows the whole list again when tapped: the current value
   moves to the placeholder while the field is focused and comes back if nothing new is typed or picked */
document.addEventListener('focusin',e=>{const i=e.target;if(!i||i.tagName!=='INPUT'||!i.getAttribute('list')||!i.value||i.readOnly||i.disabled)return;
  i.dataset.dlPrev=i.value;i.dataset.dlPh=i.getAttribute('placeholder')||'';i.setAttribute('placeholder',i.value);i.value=''});
document.addEventListener('focusout',e=>{const i=e.target;if(!i||i.tagName!=='INPUT'||i.dataset.dlPrev===undefined)return;
  if(!i.value.trim())i.value=i.dataset.dlPrev;if(i.dataset.dlPh)i.setAttribute('placeholder',i.dataset.dlPh);else i.removeAttribute('placeholder');delete i.dataset.dlPrev;delete i.dataset.dlPh});});
/* ttl1: after «خروج» nothing of the last login stays on the sign-in page (tiles, «همه‌ی بخش‌ها», name, attendance) */
function cleanLoginScreen(){['tiles','ux2TT','attBtn','nav'].forEach(id=>{const el=$(id);if(el)el.hidden=true});const w=$('whoami');if(w)w.textContent='';document.querySelectorAll('.tilehd').forEach(x=>x.remove());try{TILE='';UX2.role=''}catch(e){}updateScreenTitle()}
