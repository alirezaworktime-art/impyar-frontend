/* surgery-day lists: below the app bar on a phone, below the tiles on a computer */
function placeSurgeryPickLists(){const v=$('viewSurg');if(!v||v.hidden)return;const ab=document.querySelector('.appbar'),Z=window.ZM?ZM():1,hb=ab?ab.getBoundingClientRect().bottom:0,mob=matchMedia('(max-width:720px)').matches;
  document.querySelectorAll('#viewSurg .sgpick').forEach(el=>{if(mob){el.style.top=Math.max(0,hb)/Z+'px';el.style.maxHeight='';return}
    const t=$('tiles'),tb=t&&!t.hidden&&t.offsetParent?t.getBoundingClientRect().bottom:0,top=Math.max(hb+8,tb+8,84*Z);el.style.top=top/Z+'px';el.style.maxHeight=Math.max(160,innerHeight-top-12)/Z+'px'})}
__onReady(()=>{addEventListener('scroll',()=>requestAnimationFrame(placeSurgeryPickLists),{passive:true});addEventListener('resize',placeSurgeryPickLists);});

/* ---------- ttl1: the app-bar title names the section the user is in (not always «طرح درمان ایمپلنت») ---------- */
/* currentScreenTitle: base + layers folded; the views' sections are created by those files, so the checks below are inert until each file has run */
function currentScreenTitle(){
   { const el = $('viewDm6'); if (el && !el.hidden && !dm6Fin()) return DM6_ROLES[ROLE] || 'درخواست پرداخت' }
   if (typeof findOpenFinanceView === 'function' && findOpenFinanceView()) return 'مالی';
   { const el = $('viewDr'); if (el && !el.hidden) return 'گزارش پزشکان' }
   { const el = $('viewM1'); if (el && !el.hidden) return 'مالی' }
   { const el = $('viewArc6'); if (el && !el.hidden) return 'پرونده‌ی جا مانده' }
  if(!ROLE||!$('viewLogin').hidden)return 'ایمپ‌یار';
  const vs=$('viewSurg');if(vs&&!vs.hidden)return SURG&&SURG.arc?'بایگانی · پرونده‌ی جا مانده':'روز جراحی';
  const vf=$('viewForm');if(vf&&!vf.hidden)return 'طرح درمان';
  let t=null;try{t=tileList().find(x=>x.k===TILE)}catch(e){}
  return t?t.l:(ROLE_LBL&&ROLE_LBL[ROLE]?'کارتابل '+ROLE_LBL[ROLE]:'ایمپ‌یار')}
function updateScreenTitle(){const el=document.querySelector('.appbar .brand h1');if(!el)return;const v=currentScreenTitle();if(el.textContent!==v)el.textContent=v}

__onReady(()=>{setInterval(updateScreenTitle,1500);
/* ttl1: a field with a suggestion list (doctor, city, service…) shows the whole list again when tapped: the current value
   moves to the placeholder while the field is focused and comes back if nothing new is typed or picked */
document.addEventListener('focusin',e=>{const i=e.target;if(!i||i.tagName!=='INPUT'||!i.getAttribute('list')||!i.value||i.readOnly||i.disabled)return;
  i.dataset.dlPrev=i.value;i.dataset.dlPh=i.getAttribute('placeholder')||'';i.setAttribute('placeholder',i.value);i.value=''});
document.addEventListener('focusout',e=>{const i=e.target;if(!i||i.tagName!=='INPUT'||i.dataset.dlPrev===undefined)return;
  if(!i.value.trim())i.value=i.dataset.dlPrev;if(i.dataset.dlPh)i.setAttribute('placeholder',i.dataset.dlPh);else i.removeAttribute('placeholder');delete i.dataset.dlPrev;delete i.dataset.dlPh});});
/* ttl1: after «خروج» nothing of the last login stays on the sign-in page (tiles, «همه‌ی بخش‌ها», name, attendance) */
function cleanLoginScreen(){['tiles','ux2TT','attBtn','nav'].forEach(id=>{const el=$(id);if(el)el.hidden=true});const w=$('whoami');if(w)w.textContent='';document.querySelectorAll('.tilehd').forEach(x=>x.remove());try{TILE='';UX2.role=''}catch(e){}updateScreenTitle()}
