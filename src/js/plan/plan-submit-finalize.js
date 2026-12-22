function leaveForm__0(msg){toast(msg);if(F.id)ldDel(F.id);dirty=false;F=blankForm();CUR=1;renderForm();show('queue');renderQ()}
/* leaveForm layer 1 (was js/plan/110-m48a.js) */
function leaveForm(){try{const x=$('m48BarMore');if(x)x.remove()}catch(e){}return leaveForm__0.apply(this,arguments)}
/* doctor: treatment plan goes to the consultant's inbox (background, no waiting) */
function sendToConsult(t){
  if(planEmpty(F)&&!t.dataset.armed){t.dataset.armed='1';alertMsg('هیچ درمانی در طرح انتخاب نشده است. اگر درست است، دوباره «ارسال به مشاور» را بزنید.');setTimeout(()=>delete t.dataset.armed,5000);return}delete t.dataset.armed;
  const d=toDoc(F);d.updatedAt=new Date().toISOString();const name=F.h.name.trim();
  enqueue({kind:'consult',id:F.id,name,payload:{record:{id:F.id,data:d,name,nid:F.h.nid||'',status:'draft',total:planTotal(F)}}});
  leaveForm(`طرح درمان ${name} برای مشاور فرستاده شد.`)}
/* consultant: final approval → PDF downloads on this device now; Drive + email in the background */
async function finalize__0(t){if(busy)return;
  if(F.brand==='ref'&&needBrand(F)&&!(F.pay&&F.pay.blater)){alertMsg('برند ایمپلنت انتخاب نشده (ارجاع به مشاور). اول در «جمع کل درمان» برند بیمار را انتخاب کنید.');const bt=$('brandTotals');if(bt)bt.scrollIntoView({behavior:'smooth',block:'center'});return}
  busy=true;const old=t.textContent;t.disabled=true;t.textContent='در حال ساخت PDF…';
  try{const j=jalali(new Date()),fname=`${safeName(F.h.name||'بیمار')} - ${j.dash}.pdf`;
    const wasConfirmed=F.status==='confirmed'||F.status==='modified';
    if(CF_ON&&F.id&&wasConfirmed&&!F.surg){try{const g=await api('get',{id:F.id},{timeout:8000});if(g.surg&&(g.surg.sessions||[]).length)F.surg=g.surg}catch(e){}}
    F.status='confirmed';F.jalali=j.slash;F.pdfName=fname;if(wasConfirmed)F.edits=(F.edits||0)+1;
    const pdf=await buildPDF(F,{jalali:j.slash});downloadBlob(pdf.blob,fname);
    const d=toDoc(F);d.updatedAt=new Date().toISOString();const name=F.h.name.trim();
    enqueue({kind:'confirm',id:F.id,name,payload:{record:{id:F.id,data:d,name,nid:F.h.nid||'',status:'confirmed',total:planTotal(F),jalali:F.jalali},pdf:pdf.b64,fileName:fname,mail:mailFor(F),sign:F.sign||'',next:F._next||''}});
    const nx=F._next,snapF=wasConfirmed?null:F;delete F._next;leaveForm(nx==='book'?`طرح ${name} ثبت شد و به صف نوبت‌دهی پذیرش رفت.`:nx==='today'?`طرح ${name} ثبت شد؛ نوبت امروز با عنوان «جراحی خارج نوبت» در کارتابل پذیرش قرار گرفت.`:`PDF ${name} دانلود شد؛ ذخیره در پس‌زمینه انجام می‌شود.`);if(ROLE==='consultant'&&CF_ON&&snapF)setTimeout(()=>{try{openPostConfirm(snapF)}catch(e){console.error(e)}},300)}
  catch(e){alertMsg('ساخت PDF ناموفق بود: '+(e&&e.message||e))}
  finally{busy=false;t.disabled=false;t.textContent=old}}
/* finalize layer 1 (was js/core/001-perf1.js) */
async function finalize__1(){if(busy)return;if(!(await fx6bSgAsk()))return;try{return await finalize__0.apply(this,arguments)}finally{if(F)delete F._sgd}}
/* finalize layer 2 (was js/consultant/031-pk1.js) */
async function finalize(t){try{if(F&&F.pay&&pk1GdRaw(F.pay)&&!String(F.pay.gdwhy||'').trim()){alertMsg('برای تخفیف کلی، «دلیل تخفیف» را بنویسید.');const i=$('p_gdwhy');if(i){i.focus();i.scrollIntoView({behavior:'smooth',block:'center'})}return}}catch(e){}return finalize__1.apply(this,arguments)}
async function doConfirm__0(){if(busy||!lastPDF)return;if(F.brand==='ref'&&needBrand(F)&&!(F.pay&&F.pay.blater)){alertMsg('اول برند بیمار را انتخاب کنید.');return}busy=true;
  try{const wasConfirmed=F.status==='confirmed'||F.status==='modified';
    F.status='confirmed';F.jalali=lastPDF.jalali.slash;F.pdfName=lastPDF.name;if(wasConfirmed)F.edits=(F.edits||0)+1;
    const d=toDoc(F);d.updatedAt=new Date().toISOString();
    const payload={record:{id:F.id,data:d,name:F.h.name.trim(),nid:F.h.nid||'',status:'confirmed',total:planTotal(F),jalali:F.jalali},pdf:lastPDF.b64,fileName:lastPDF.name,mail:mailFor(F)};
    if(F.id)OUTBOX=OUTBOX.filter(o=>o.id!==F.id);
    OUTBOX.push({id:F.id,name:F.h.name.trim(),payload,at:Date.now()});
    if(F.id)SENDING.add(F.id);
    saveOutbox();dirty=false;lastPDF=null;$('cSheet').hidden=true;
    toast(`طرح درمان ${F.h.name.trim()} در صف ارسال قرار گرفت.`);const snap=F;
    F=blankForm();CUR=1;renderForm();
    if(ROLE==='doctor'){show('queue');renderQ()}else show('list');
    processOutbox();if(ROLE==='consultant'&&CF_ON)setTimeout(()=>{try{openPostConfirm(snap)}catch(e){console.error(e)}},300)}
  finally{busy=false}}
/* doConfirm layer 1 (was js/core/001-perf1.js) */
async function doConfirm(){if(busy||!lastPDF)return doConfirm__0.apply(this,arguments);if(!(await fx6bSgAsk()))return;return doConfirm__0.apply(this,arguments)}
/* inside the Android app the page hands files to the app (WebView cannot save blob links itself) */
const IN_APP=!!(window.ImplantApp&&window.ImplantApp.saveFile);
function blobB64(blob){return new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(String(fr.result).split(',')[1]||'');fr.onerror=no;fr.readAsDataURL(blob)})}
function downloadBlob(blob,name){if(IN_APP){blobB64(blob).then(b=>window.ImplantApp.saveFile(b,name,blob.type||'application/pdf')).catch(()=>alertMsg('ذخیره‌ی فایل ممکن نشد.'));return}
  const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
function openForPrint(blob){if(IN_APP){downloadBlob(blob,'plan.pdf');return}const u=URL.createObjectURL(blob);const w=window.open(u,'_blank');if(!w)downloadBlob(blob,'plan.pdf');setTimeout(()=>URL.revokeObjectURL(u),120000)}

