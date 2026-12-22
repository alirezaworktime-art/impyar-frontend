/* phone / browser Back: close the open window, or go to the previous page of the site, instead of leaving the site */
const BKNAV=(function(){const VS=[],TAB={queue:'tabQueue',recep:'tabRecep',list:'tabList',cal:'tabCal',pros:'tabPros',pday:'tabPday',users:'tabUsers',wb:'tabWb',acc:'tabAcc',rx:'tabRx',fin:'tabFin',lab:'tabLab',dash:'tabDash',inv:'tabInv'};let cur=null,skip=false,exitAt=0,dirtyAt=0;
  /* show: the page stack is kept by BKNAV.track, called from show (js/core/001-perf1.js) */const track=v=>{if(v==='login')VS.length=0;else if(!skip&&cur&&cur!==v&&cur!=='login'){VS.push(cur);if(VS.length>30)VS.shift()}cur=v};
  let armed=false;const arm=()=>{if(armed||!ROLE)return;try{history.pushState({ipk:Date.now()},'');armed=true}catch(e){}};
  __onReady(()=>{['click','pointerup','keydown'].forEach(ev=>addEventListener(ev,arm,true));});
  function closeSheet(sh){if(sh.id==='cSheet'&&typeof busy!=='undefined'&&busy)return;const B=[...sh.querySelectorAll('button')].filter(x=>!x.disabled&&!x.hidden&&x.offsetParent!==null),b=B.find(x=>/(Close|Cancel|No)$/.test(x.id))||B.find(x=>/^(بستن|انصراف|بازگشت)/.test((x.textContent||'').trim()));if(b)b.click();if(!sh.hidden)sh.hidden=true}
  function back(){const sh=[...document.querySelectorAll('.sheet:not([hidden])')].map((x,i)=>[x,(+getComputedStyle(x).zIndex||0)*1000+i]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]).pop();if(sh){closeSheet(sh);return true}
    const d=document.querySelector('details.more[open]');if(d){d.open=false;return true}
    if(!ROLE||!cur||cur==='login')return false;
    if(cur==='form'&&dirty){if(F&&F.id){try{saveLocalDraft()}catch(e){}dirty=false;toast('تغییرات این فرم روی همین دستگاه نگه داشته شد؛ با باز کردن دوباره‌ی بیمار برمی‌گردد.')}else{if(Date.now()-dirtyAt>4000){dirtyAt=Date.now();toast('این فرم هنوز ذخیره نشده. برای خروج از فرم دوباره «برگشت» را بزنید.',true);return true}dirty=false}}
    while(VS.length){const v=VS.pop();if(v===cur||v==='form'||v==='surg'||v==='login')continue;const t=$(TAB[v]);if(!t||t.hidden)continue;skip=true;try{t.click()}finally{skip=false}cur=v;return true}
    if(cur==='form'||cur==='surg'){skip=true;try{home()}finally{skip=false}return true}
    toast('برای خروج از سایت دوباره «برگشت» را بزنید.');return true}
  // a Back entry is re-added on the next tap (browsers skip entries added without a tap), so a 2nd Back at home leaves the site
  __onReady(()=>{addEventListener('popstate',()=>{armed=false;back()})});return {track}})();
