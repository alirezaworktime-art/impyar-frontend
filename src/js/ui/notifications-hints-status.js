/* 6. sound + browser notification when new work arrives */
let MQ_N=-1;const SND=()=>{try{return localStorage.getItem('implantSnd')!=='0'}catch(e){return true}};
function mqNotify(n){if(MQ_N>=0&&n>MQ_N&&SND()){try{beep()}catch(e){}try{if(document.hidden&&'Notification' in window&&Notification.permission==='granted')new Notification('ایمپ‌یار',{body:'کار تازه در صف شما ('+fa(n)+')',tag:'implant-q'})}catch(e){}}MQ_N=n}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#sndBtn');if(!t)return;const on=!SND();try{localStorage.setItem('implantSnd',on?'1':'0')}catch(x){}
  if(on&&'Notification' in window&&Notification.permission==='default'){try{Notification.requestPermission()}catch(x){}}t.textContent=on?'🔔':'🔕';t.title=on?'صدای کار تازه روشن است':'صدای کار تازه خاموش است';if(on)try{beep()}catch(x){}});});
/* 7. save / connection status */
/* A16: «ذخیره شد» only for a few seconds after something was really saved (A16 version of netPill; UX_NP is declared at A16) */
function netPill(){const p=$('netPill');if(!p||!ROLE)return;const n=(typeof OUTBOX!=='undefined'?OUTBOX.filter(o=>(o.role||'doctor')===ROLE).length:0);
  let c='ok',t='';if(!navigator.onLine){c='bad';t='بدون اینترنت'}else if(n){c='warn';t='در حال ارسال '+fa(n)}else if(typeof dirty!=='undefined'&&dirty&&!$('viewForm').hidden){c='warn';t='تغییر ذخیره‌نشده'}
  if(c==='ok'){if(UX_NP.last==='warn')UX_NP.until=Date.now()+4000;if(Date.now()<UX_NP.until)t='ذخیره شد'}
  UX_NP.last=c;p.className='netp '+c;p.textContent=t}
__onReady(()=>{setInterval(netPill,1500);window.addEventListener('online',netPill);window.addEventListener('offline',netPill);});
/* 8. first-run hints */
const HINTS={staff:['«صف من» یعنی کارهایی که الان با شماست؛ هر سطر یک دکمه‌ی اصلی دارد.','مربع‌های بالا بخش‌ها هستند؛ عددشان یعنی چند کار منتظر است.','با جست‌وجوی بالای صفحه هر بیمار را پیدا کنید و همان‌جا نوبت، تماس یا PDF بگیرید.'],
  doctor:['بیمارانی که پذیرش فرستاده اینجا هستند؛ «نوشتن طرح» را بزنید.','بعد از پایان طرح، «ارسال به مشاور» بیمار را به صف مشاور می‌برد.'],
  consultant:['بیماران منتظر مشاوره، تسویه‌ها، چک‌های سررسید و استردادها همه در «صف من» است.','در فرم طرح، «جمع نقد دریافتی» و «تاریخ اولین چک» را بنویسید؛ چک‌ها خودکار حساب می‌شوند.'],
  surgery:['بیمار ارجاع‌شده برای جراحی اینجا می‌آید؛ «ثبت جراحی» را بزنید.','چکاپ، انکاوری و نوبت‌های پروتز امروز هم زیر همین صف است.']};
function hintHTML__0(){const H=HINTS[ROLE];if(!H)return '';try{if(localStorage.getItem('implantHint:'+ROLE))return ''}catch(e){return ''}
  return `<div class="hintc"><b>راهنمای سریع</b><ul>${H.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><button class="btn sm" type="button" id="hintOk">متوجه شدم</button></div>`}
/* hintHTML layer 1 (was js/core/001-perf1.js) */
function hintHTML(){let h='';try{h=hintHTML__0.apply(this,arguments)||''}catch(e){}return h+p5NoteHTML()}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#hintOk');if(!t)return;try{localStorage.setItem('implantHint:'+ROLE,'1')}catch(x){}const c=t.closest('.hintc');if(c)c.remove()});});
/* 9. reception form: live ✓/✗ (the previous-file banner already exists: rcDupCheck) */
function rcLive(){const ni=$('rc_nid'),ph=$('rc_phone');if(!ni||!ph)return;
  const nv=toEn(ni.value).replace(/\D/g,''),pv=toEn(ph.value).replace(/\D/g,'');
  const nidOk=nv.length===10&&(()=>{let s=0;for(let i=0;i<9;i++)s+=+nv[i]*(10-i);const r=s%11;return +nv[9]===(r<2?r:11-r)})();
  ni.classList.remove('vok','vbad');void nidOk;
  const phOk=/^09\d{9}$/.test(pv);ph.classList.toggle('vok',phOk);ph.classList.remove('vbad');
}
__onReady(()=>{document.addEventListener('input',e=>{if(e.target&&(e.target.id==='rc_nid'||e.target.id==='rc_phone'))rcLive()});

document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-qsappt]');if(t)openAppt({plan:t.dataset.qsappt,name:t.dataset.qsn,phone:t.dataset.qsp,kind:'other'})});});
