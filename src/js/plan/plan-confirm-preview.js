/* ---------- email text ---------- */
function brandLines(r,label){const T0=totals(r),out=[label];
  BRANDS.forEach(b=>out.push(`  ${b.n}${b.k===r.brand?' (انتخاب بیمار)':''}: جمع ${fa(T0.surg[b.k]+T0.pros)} تومان · پیش‌پرداخت نقد ${fa(cashFor(r,T0.surg[b.k],T0.pros))}`));return out}
function summaryText(r){const out=[];
  out.push(`طرح درمان ایمپلنت بیمار: ${r.h.name||'—'}`);if(r.h.nid)out.push('کد ملی: '+r.h.nid);out.push('تاریخ تأیید: '+(r.jalali||''));
  if(r.h.doc)out.push('پزشک: '+r.h.doc);if(r.h.asst)out.push('دستیار: '+r.h.asst);out.push('');
  out.push(...brandLines(PV(r,1),r.alt.mode!=='none'?'طرح اول، هزینه به تفکیک برند ایمپلنت:':'هزینه به تفکیک برند ایمپلنت:'));
  if(r.alt.mode==='full'&&(r.sx||r.s2)){(r.sx||[r.s2]).forEach((sx,i)=>{out.push('');out.push(...brandLines(PV(r,i+2),'طرح '+fa(i+2)+'، هزینه به تفکیک برند ایمپلنت:'))})}
  else if(r.alt.mode==='text'&&(r.alt.text||'').trim()){out.push('');out.push('طرح درمان پیشنهادی دوم:');out.push(r.alt.text)}
  out.push('');out.push('فایل PDF کامل طرح درمان پیوست است.');return out.join('\n')}
const mailFor=r=>({subject:`طرح درمان ایمپلنت - ${r.h.name} - ${r.jalali}`+((r.edits||0)>0?' (ویرایش شده)':''),body:summaryText(r)});

/* ---------- confirm flow ---------- */
let lastPDF=null,busy=false;const PK={btn:null};
const $=id=>document.getElementById(id);
const validEmail=s=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s||'');
function setConfirmStep(n,st){$('st'+n).className='s '+(st||'')}
function safeName(s){return String(s||'').replace(/[\/\\:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim()}
function alertMsg(t){/* m30 (owner, 2026-11-14, was js/archive/078-m30.js): a «#…» message outside the patient form is information — a normal toast */try{const f=$('viewForm');if((!f||f.hidden||f.offsetParent===null)&&/^#/.test(String(t||''))){toast(String(t));return}}catch(e){}
  /* m28 (owner, 2026-11-13, was js/ui/076-m28.js): outside the patient form the message shows as a red toast */try{const f=$('viewForm');if(!f||f.hidden||f.offsetParent===null){toast(String(t==null?'':t),1);return}}catch(e){}
  const b=$('editNote');b.hidden=false;b.textContent=t;b.scrollIntoView({behavior:'smooth',block:'center'})}
async function openConfirm(){$('cClose').textContent='بستن';BACK_TO_Q=false;
  const msg=$('cMsg');msg.className='msg';msg.textContent='';$('cSteps').hidden=true;$('cPrev').innerHTML='';['st1','st2','st3'].forEach(id=>$(id).className='s');
  
  const j=jalali(new Date());const fname=`${safeName(F.h.name||'بیمار')} - ${j.dash}.pdf`;
  $('cFile').textContent=fname;$('cTo').textContent=SET.recipient||'تعیین نشده';
  $('cTitle').textContent=(F.status==='confirmed'||F.status==='modified')?'ثبت ویرایش و ارسال مجدد':'ثبت نهایی و ارسال';
  $('cSheet').hidden=false;$('cGo').disabled=true;$('cDl').disabled=true;$('cPrint').disabled=true;msg.textContent='در حال ساخت پیش‌نمایش PDF…';
  try{lastPDF=await buildPDF(F,{jalali:j.slash});lastPDF.name=fname;lastPDF.jalali=j;
    $('cPrev').innerHTML=lastPDF.previews.map((u,i)=>`<img src="${u}" alt="صفحه ${fa(i+1)} PDF">`).join('');
    msg.textContent='پیش‌نمایش را چک کنید، بعد «تأیید و ارسال» را بزنید.';$('cDl').disabled=false;$('cPrint').disabled=false;
    if(!validEmail(SET.recipient)){msg.className='msg err';msg.textContent='ایمیل گیرنده تعیین نشده. از «تنظیمات» واردش کنید.'}else $('cGo').disabled=false}
  catch(e){msg.className='msg err';msg.textContent='ساخت PDF ناموفق بود: '+(e&&e.message||e)}}
