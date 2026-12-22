/* ======================= treatment flow: appointments, prosthesis & lab, payments, follow-ups, consent, patient link, dashboard ======================= */
const AKL={surg:'جراحی ایمپلنت',uncover:'آنکاوری',tooth:'دندان نهفته',soft:'بافت نرم',impr:'قالب‌گیری',tryin:'امتحان پروتز',rscr:'امتحان رزین پیچ‌شونده',rabt:'امتحان رزین اباتمنت',deliv:'تحویل کار نهایی',pother:'سایر (پروتز)',chks:'چکاپ جراحی',postop:'پیگیری بعد از جراحی',suture:'کشیدن بخیه',chkp:'چکاپ پروتز',check:'چکاپ دوره‌ای',other:'ویزیت',visit:'ویزیت اول',rpr:'ترمیم / سفت کردن پیچ',rmv:'برداشتن ایمپلنت'};
const AGRP={sg:['surg','uncover','tooth','soft'],pr:['impr','tryin','rscr','rabt','deliv','pother','rpr'],cs:['chks','postop','suture','rmv'],cp:['chkp','check'],ot:['other']},AFL={surg:'ایمپلنت',deliv:'تحویل'};
const apG=k=>AGRP.sg.includes(k)||AGRP.cs.includes(k)?'sg':AGRP.pr.includes(k)||AGRP.cp.includes(k)?'pr':'';
const kGrp=k=>AGRP.sg.includes(k)?'sg':AGRP.pr.includes(k)?'pr':AGRP.cs.includes(k)||AGRP.cp.includes(k)?'ck':'ot';
const TGRP={book:'sg',uncover:'sg',suture:'sg',labready:'pr',pweek:'pr',recall:'ck',fol1:'fl',fol4:'fl',numb:'fl',week:'fl',reno:'sg',fol3:'fl',impr:'pr',pcall:'pr',pfail:'sg',repair:'pr',collect:'fl',paylost:'fl',payok:'fl',aexam:'sg',afup:'fl',gen:'fl',stuckq:'fl',stucks:'sg',nodis:'fl',chqdue:'fl',payokl:'fl'};
const kDots=its=>{const c={};its.forEach(a=>{const g=kGrp(a.kind);c[g]=(c[g]||0)+1});return ['sg','pr','ck','ot'].filter(g=>c[g]).map(g=>`<i class="kdot k-${g}"></i>`).join('')};
const aDur=k=>k==='surg'?120:k==='tooth'||k==='soft'?60:AGRP.cs.includes(k)||AGRP.cp.includes(k)?20:45;
const PSTN={heal:'ترمیم و آنکاوری',impr:'قالب‌گیری',lab:'لابراتوار',tryin:'تست رزین',rabt:'تست رزین اباتمنت',deliv:'تحویل روکش نهایی',done:'تحویل شد',tmpd:'موقت فوری تحویل شد',tmpx:'موقت فوری All-on-X',jig:'تست جیگ',frame:'تست فریم',bite:'موم و بایت',fail:'شکست ایمپلنت',pause:'توقف به خواست بیمار',repair:'مشکل بعد از تحویل'};
const PST=['tmpd','tmpx','heal','impr','jig','lab','rabt','frame','bite','tryin','deliv','done','fail','pause'].map(k=>[k,PSTN[k]]);
/* lab order purposes: F7C_L = every label; LFOR = the same labels in the order of the form (narrowed for a while by withAllowedLabPurposes) */
const F7C_L={tryin:'رزین پیچ‌شونده',rabt:'رزین اباتمنت',deliv:'کار نهایی',abut:'اباتمنت',frame:'فریم (برای تست)',bite:'موم و بایت',jig:'جیگ (برای تست)',tmp:'پروتز موقت'};
const LFOR=Object.fromEntries(['tryin','rabt','deliv','abut','tmp','frame','bite','jig'].map(k=>[k,F7C_L[k]])),LFOR_DEF={impr:'tryin',tryin:'rabt',rabt:'deliv',lab:'deliv',heal:'tryin',tmpd:'tryin',tmpx:'tmp'};
const LST={new:'سفارش جدید',recv:'دریافت در لابراتوار',making:'در حال ساخت',ready:'آماده؛ ارسال شد',redo:'برگشت برای اصلاح',done:'تحویل بیمار شد',cancel:'لغو شد'};
const LSTC={new:'wait',recv:'rev',making:'rev',ready:'done',redo:'settle',done:'done',cancel:''};
const PAY_K={cash:'نقد',card:'کارت / واریز',chq:'چک',arc:'پرداخت قبلی (پرونده‌ی کاغذی)'},PAY_ST={ok:['done','دریافت شد'],wait:['wait','در انتظار سررسید'],bounce:['settle','برگشت خورد']};
const FX3QW='استعلام قیمت؛ برند را بعداً انتخاب می‌کند';
const UN_WHY=[FX3QW,'قیمت','ترس از جراحی','زمان مناسب نیست','مشورت با خانواده','مقایسه با کلینیک دیگر','سایر'];
const canAppt=()=>ROLE==='staff';/* bk1: only reception books */
const canPros=()=>['staff','consultant','doctor','surgery'].includes(ROLE);
const canLab=()=>['doctor','surgery'].includes(ROLE);
const seesMoney=()=>['consultant','manager','staff','accountant'].includes(ROLE);
let QCHQ=[],QUND=[],QAPPT=[];
/* ---- dates: YYYY-MM-DD in Tehran ↔ Jalali ---- */
const dAdd=(d,n)=>{const t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const mAdd=(d,n)=>{const t=new Date(d+'T12:00:00Z');t.setUTCMonth(t.getUTCMonth()+n);return t.toISOString().slice(0,10)};
const jDay=d=>{if(!d)return '';try{return jalali(new Date(d+'T12:00:00Z')).slash}catch(e){return d}};
const wDay=d=>{try{return new Intl.DateTimeFormat('fa-IR',{weekday:'long',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))}catch(e){return ''}};
const wDayS=d=>{try{return new Intl.DateTimeFormat('fa-IR',{weekday:'short',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))}catch(e){return ''}};
function jalaliToGregorian(jy,jm,jd){jy+=1595;let days=-355668+(365*jy)+(~~(jy/33)*8)+~~(((jy%33)+3)/4)+jd+((jm<7)?(jm-1)*31:((jm-7)*30)+186);let gy=400*~~(days/146097);days%=146097;if(days>36524){gy+=100*~~(--days/36524);days%=36524;if(days>=365)days++}gy+=4*~~(days/1461);days%=1461;if(days>365){gy+=~~((days-1)/365);days=(days-1)%365}let gd=days+1;const sal=[0,31,((gy%4===0&&gy%100!==0)||(gy%400===0))?29:28,31,30,31,30,31,31,30,31,30,31];let gm=0;for(gm=0;gm<13&&gd>sal[gm];gm++)gd-=sal[gm];return [gy,gm,gd]}
/* Jalali date typed by a user → ISO day, or '' when it is not a real date */
function parseJalaliDate(s){const m=toEn(s||'').trim().match(/^(\d{2,4})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{1,2})$/);if(!m)return '';let y=+m[1];if(y<100)y+=1400;const mo=+m[2],d=+m[3];if(mo<1||mo>12||d<1||d>31||(mo>6&&d>30))return '';
  const [gy,gm,gd]=jalaliToGregorian(y,mo,d),iso=`${gy}-${String(gm).padStart(2,'0')}-${String(gd).padStart(2,'0')}`;const back=toEn(jDay(iso)).split('/').map(Number);if(back[0]!==y||back[1]!==mo||back[2]!==d)return '';
  /* Jalali years outside 1350–1430 are not dates (a Gregorian 2026/11/04 or a typo like 140/8/1) */
  const g=+iso.slice(0,4);return g&&(g<1971||g>2052)?'':iso}
function dayHint(iso){if(!iso)return '';const n=dDiff(iso,tDay());return wDay(iso)+' · '+(n===0?'امروز':n===1?'فردا':n===-1?'دیروز':n>0?fa(n)+' روز دیگر':fa(-n)+' روز پیش')}
const JMN=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const money=n=>fa(n)+' تومان';

