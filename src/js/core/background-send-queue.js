/* ---------- background send queue: the doctor never waits for upload/email ---------- */
let OUTBOX=[],OB_RUN=false,OB_TIMER=null;const SENDING=new Set();
try{OUTBOX=JSON.parse(localStorage.getItem('implantOutbox')||'[]')||[]}catch(e){OUTBOX=[]}
OUTBOX.forEach(o=>o.id&&SENDING.add(o.id));
function saveOutbox(){try{localStorage.setItem('implantOutbox',JSON.stringify(OUTBOX))}catch(e){}}
function obBar(){const el=$('obBar'),n=OUTBOX.filter(o=>(o.role||'doctor')===ROLE&&o.kind!=='pdf').length;if(!n){el.hidden=true;return}
  const err=OUTBOX.find(o=>o.err&&o.kind!=='pdf'&&(o.role||'doctor')===ROLE);el.hidden=false;el.className='obbar'+(err?' err':'');
  el.textContent=err?`ارسال ${fa(n)} طرح درمان انجام نشد؛ خودکار دوباره تلاش می‌شود…`:`در حال ارسال ${fa(n)} طرح درمان در پس‌زمینه…`}
function toast__0(t,bad){/* ux8: undo toast 10 s, and a plain message no longer wipes a live «برگرداندن» button (it goes to a second line) */const el=$('toast');const live=el&&el._ux8u&&el._ux8u>Date.now()&&!el.hidden&&el.querySelector('.tundo:not(:disabled)');
  if(!live){el.textContent=t;el.className='toast'+(bad?' err':'');el.hidden=false;clearTimeout(el._t);el._t=setTimeout(()=>el.hidden=true,6000);return}let s=el.querySelector('.ux8m');if(!s){s=document.createElement('div');s.className='ux8m';el.appendChild(s)}s.textContent=t;s.classList.toggle('err',!!bad)}
/* toast: final version (base toast__0 + layer folded; load-time switch removed) — layer 1 (was js/lab/071-m23.js, owner 2026-11-13): «اصلاح» before the lab starts is an edit, not a return */
function toast(t,bad){if(M23_E0&&Date.now()-M23_E0<5000&&!bad&&/^وضعیت سفارش/.test(String(t||''))){M23_E0=0;t='لابراتوار هنوز این سفارش را شروع نکرده بود؛ اصلاح به‌عنوان ویرایش سفارش ثبت شد و برگشتی حساب نمی‌شود.'}return toast__0.call(this,t,bad)}
async function processOutbox(){processPdf();const mine=()=>OUTBOX.filter(o=>(o.role||'doctor')===ROLE&&o.kind!=='pdf');
  if(OB_RUN||!ROLE||!mine().length)return obBar();OB_RUN=true;clearTimeout(OB_TIMER);
  try{while(mine().length){const o=mine()[0];obBar();
      try{if(!o.sid)o.sid=uuid();o.payload.sendId=o.sid;const j=await api(o.kind==='consult'?'toConsult':'confirm',CF_ON&&o.kind==='confirm'?Object.assign({},o.payload,{pdf:undefined}):o.payload,{prio:'bg',timeout:o.kind==='confirm'&&!CF_ON?30000:10000,tries:2});OUTBOX=OUTBOX.filter(v=>v!==o);if((FS_ON||CF_ON)&&o.kind==='confirm'&&o.payload.pdf&&GAS_URL){OUTBOX.push({kind:'pdf',pid:o.id||j.id,role:o.role,name:o.name,at:Date.now(),payload:Object.assign({},o.payload,{record:Object.assign({},o.payload.record,{id:o.id||j.id})})});processPdf()}saveOutbox();if(o.id){SENDING.delete(o.id);const l=ldGet(o.id);if(!l||(l.updatedAt||'')<=((o.payload.record||{}).data||{}).updatedAt)ldDel(o.id)}
        if(o.kind==='consult')toast(`${o.name} به کارتابل مشاور رسید.`);
        else if(!j.emailStatus)toast(FS_ON||CF_ON?`طرح درمان ${o.name} ثبت شد.`:`طرح درمان ${o.name} ثبت و در Drive ذخیره شد.`);else if(j.emailStatus==='sent')toast(`طرح درمان ${o.name} ثبت و ایمیل شد.`);else toast(`طرح درمان ${o.name} ثبت شد ولی ایمیل نرفت: ${j.emailError||''} (از بایگانی دوباره بفرستید)`,true);
        if(!$('viewList').hidden)loadList();pollQ(true)}
      catch(e){if(!API.pw)break;o.err=e.message||'خطا';o.tries=(o.tries||0)+1;saveOutbox();obBar();OB_TIMER=setTimeout(processOutbox,15000);break}}}
  finally{OB_RUN=false;obBar()}}
/* PDF copy to Google Drive (slow, Apps Script): its own runner so it never delays anything else */
let PDF_RUN=false,PDF_TIMER=null;
async function processPdf(){if(PDF_RUN||!ROLE)return;const mine=()=>OUTBOX.filter(o=>o.kind==='pdf'&&(o.role||'doctor')===ROLE);if(!mine().length)return;PDF_RUN=true;clearTimeout(PDF_TIMER);
  try{while(mine().length){const o=mine()[0];
    try{if(!o.sid)o.sid=uuid();o.payload.sendId=o.sid;const j=await api('gasConfirm',o.payload,{prio:'bg',timeout:60000,tries:1});
      OUTBOX=OUTBOX.filter(v=>v!==o);saveOutbox();if(CF_ON&&j&&o.pid){api('setFile',{id:o.pid,fileId:String(j.fileUrl||''),emailStatus:j.emailStatus||'',emailError:j.emailError||''},{prio:'bg'}).catch(()=>{})}else if(j&&j.id&&o.pid&&FS_ON){fbReady().then(({F})=>F.updateDoc(pRef(o.pid),{fileId:String(j.fileUrl||'')})).catch(()=>{})}}
    catch(e){if(!API.pw)break;o.err=e.message;o.tries=(o.tries||0)+1;saveOutbox();PDF_TIMER=setTimeout(processPdf,30000);break}}}
  finally{PDF_RUN=false}}
function enqueue(job){if(job.id)OUTBOX=OUTBOX.filter(o=>!(o.id===job.id&&o.kind===job.kind));OUTBOX.push(Object.assign({role:ROLE,at:Date.now()},job));if(job.id)SENDING.add(job.id);saveOutbox();processOutbox()}
