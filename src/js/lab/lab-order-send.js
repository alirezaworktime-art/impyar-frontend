/* prosthesis + lab */
let LO=null;
function placedImplantsOf(j){const out={};((j.surg||{}).sessions||[]).forEach(s=>Object.keys(s.imp||{}).forEach(k=>out[k]=s.imp[k]));return out}
/* fileProsthesisTabHtml: an earlier same-script declaration here was dead (the later one won at hoisting), folded away */
const LO_OPT={type:['روکش تک','بریج','اوردنچر','All-on-X','موقت'],mat:['زیرکونیا','PFM','E.max','PMMA'],abut:['آماده','سفارشی','مولتی‌یونیت','لوکیتور','بار'],ret:['پیچی','سمانی']};
/* initLabOrderForm: lab order form: impression details and the work types' steps (live version; the earlier declaration here was dead) */
function initLabOrderForm(j){const imp=placedImplantsOf(j),teeth=Object.keys(imp),sys=[...new Set(teeth.map(k=>[imp[k].b,imp[k].sys].filter(Boolean).join(' ')).filter(Boolean))].join('، ');
  const r=fromDoc(PF.id,j.data||{}),pr=j.pros||{},t=pr2T(pr),st0=pr.stage||'impr',im=pr.imp||{},F=prosthesisLabStages(t);let fr=pr.after&&F.includes(pr.after)?pr.after:'';
  if(!fr){const n=nextProsthesisStage(t,PR2.TEST.includes(st0)||st0==='impr'?st0:'impr');fr=n&&n.st==='lab'&&F.includes(n.for)?n.for:(F.includes(LFOR_DEF[st0])?LFOR_DEF[st0]:F[0])}
  LO={teeth,all:teeth.slice(),type:t==='aox'?'All-on-X':t==='ovd'?'اوردنچر':teeth.length>1?'':'روکش تک',mat:t==='ovd'?'':'زیرکونیا',abut:im.abut||(t==='aox'?'مولتی‌یونیت':t==='ovd'?'لوکیتور':''),ret:im.ret||(t==='ovd'?'':'پیچی'),shade:im.shade||'',meth:im.meth||'',sys,doc:PROSDOC()||r.h.doc||clinicDoctorNames()[0]||'',note:'',due:dAdd(tDay(),10),for:fr,F};
  const M=pr.map;if(M&&Object.keys(M).length){LO.all=Object.keys(M);LO.teeth=LO.all.slice();LO.pon=LO.all.filter(k=>M[k]==='p');if(LO.pon.length&&t==='fix')LO.type='بریج'}
  /* the prosthesis doctor must pick the stage */try{if(LO)LO.for=''}catch(e){}
  /* fix6a: the order form is pre-filled with the next piece after a test is decided (the first order after an impression is still picked by the doctor) */try{const pr=(j&&j.pros)||{};if(LO&&!LO.for&&pr.stage==='lab'&&pr.after&&LFOR[pr.after])LO.for=pr.after}catch(e){}
  /* fix7c: only the pieces allowed for this work type */try{const al=allowedLabPurposes(j);if(LO&&al.length===1)LO.for=al[0];else if(LO&&LO.for&&!al.includes(LO.for))LO.for=''}catch(e){}}
/* labOrderFormHtml: an earlier same-script declaration here was dead (the later one won at hoisting), folded away */
/* the lab-order form's fields go into LO */
function readLabOrderForm(){
  if(LO){const g=id=>($(id)||{}).value;['shade','sys','doc','note'].forEach(k=>{const v=g('lo_'+k);if(v!==undefined)LO[k]=v});
    const d=g('lo_due');if(d!==undefined){const iso=parseJalaliDate(d);LO.dueTxt=d;if(iso)LO.due=iso;else LO.due=''}}
  try{readWorkOrderSheet();applyWorkOrderSheet()}catch(e){}}
/* sendLabOrder: checks in run order (the last-added layer first), then the send:
   l8 required sheet fields; the prosthesis doctor must pick the stage; voice files go with the order (v9); h9 base teeth required;
   map → order → the sheet image as an order file (h9); ponly abutment/pontic required (l4); the lab order form send: order + scans upload (l3) */
async function sendLabOrder(t){if(LO&&LO.h9&&!checkLabOrderRequired('loMsg'))return;
  if(LO&&!LFOR[LO.for]){const m=$('loMsg');if(m){m.className='msg err';m.textContent='«ساخت برای» را انتخاب کنید: رزین پیچ‌شونده، رزین اباتمنت، کار نهایی یا اباتمنت.'}return}
  if(V9&&V9.on){alertMsg('اول ضبط صدا را تمام کنید.');return}if(LO&&LO.h9){const V=listVoiceFiles();LOF=LOF.filter(f=>!V9EXT.test(f.name)).concat(V)}
  if(LO&&LO.h9){readLabOrderForm();if(!LO.h9.base.length){const m=$('loMsg');if(m){m.className='msg err';m.textContent=H9NEED}return}}
  try{readLabOrderForm();await saveWorkOrderToothMap()}catch(e){const m=$('loMsg');if(m){m.className='msg err';m.textContent=e.message}return}
  if(LO&&LO.h9){try{const f=await drawWorkOrderSheetImage();if(!LOF.some(x=>x.name===f.name))LOF.unshift(f)}catch(e){}}
  if(PF&&!l4HasA(PF.j)){const m=$('loMsg');if(m){m.className='msg err';m.textContent='اول «تعیین پایه و پونتیک» را بزنید و پایه‌ها را روی چارت دندان مشخص کنید.'}return}
  readLabOrderForm();const m=$('loMsg');if(!LO.due){m.className='msg err';m.textContent='تاریخ تحویل را درست وارد کنید.';return}if(!LO.teeth.length&&!LO.note.trim()){m.className='msg err';m.textContent='دندان‌ها را انتخاب کنید یا در توضیح بنویسید.';return}
  t.disabled=true;if(!t.dataset.sid)t.dataset.sid=uuid();if(!t.dataset.lid)t.dataset.lid=uuid();const pid=PF.id,lid=t.dataset.lid,files=LOF.slice(),doc=LO.doc;
  try{await api('labNew',{id:pid,lid,order:{for:LO.for,meth:LO.meth,teeth:LO.teeth,pon:(LO.pon||[]).filter(k=>LO.teeth.includes(k)),type:LO.type,mat:LO.mat,abut:LO.abut,ret:LO.ret,shade:LO.shade,sys:LO.sys,doc:LO.doc,note:LO.note,by:USERNAME||ROLE_LBL[ROLE]},due:LO.due,sendId:t.dataset.sid})}
  catch(e){m.className='msg err';m.textContent=e.message;t.disabled=false;return}
  let bad='';for(let i=0;i<files.length;i++){const f=files[i];try{await uploadLabFile(lid,f,/\.(jpe?g|png|webp|heic)$/i.test(f.name)?'photo':'scan',p=>{m.className='msg';m.textContent=`بارگذاری فایل ${fa(i+1)} از ${fa(files.length)}: ${f.name} — ${fa(Math.round(p*100))}٪`})}catch(e){bad=f.name+': '+e.message;break}}
  const ap=L3.plan===pid&&L3.aid?L3.aid:((PF.j.appts||[]).find(a=>a.day===tDay()&&a.st==='set'&&l3K(a.kind))||{}).id;
  if(ap&&ROLE==='surgery'){try{await api('apptSet',{aid:ap,st:'done',doc:USERNAME||doc||''})}catch(e){}}
  try{if(l3Of(pid))await api('prosRef',{id:pid,op:'clear'})}catch(e){}
  LO=null;LOF=[];L3={plan:'',aid:''};
  if(bad){alertMsg('سفارش به لابراتوار رفت ولی بارگذاری فایل کامل نشد ('+bad+'). از «مراحل، فایل‌ها و اسکن» در همین پرونده دوباره بگذارید.');toast('سفارش رفت؛ فایل کامل نشد.',1)}
  else toast(files.length?`سفارش با ${fa(files.length)} فایل به لابراتوار رفت.`:'سفارش به لابراتوار رفت.');
  refreshPatientFile();pollQueue(true);try{if(!$('viewPros').hidden)loadProsthesisBoard();if(!$('viewPday').hidden)loadProsthesisDayBoard()}catch(e){}}
