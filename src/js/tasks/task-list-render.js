let TASKS=[],TASK_ALL={fu:false,fp:false,uc:false,nb:false,lr:false,bo:false};
/* stuckq = left in the doctor's / consultant's queue from an earlier day; stucks = sent to the surgery room, no session recorded;
   nodis = prosthesis work recorded although discharge / settlement of the surgery is still open */
const TLBL={book:['نوبت جراحی','بیمار طرح را پذیرفته؛ برای جراحی نوبت بدهید.'],fol1:['پیگیری یک هفته بعد','تماس بگیرید و بپرسید برای جراحی تصمیم گرفته یا نه.'],fol4:['پیگیری چهار هفته بعد','تماس بگیرید و بپرسید برای جراحی تصمیم گرفته یا نه.'],numb:['چک بی‌حسی (یک روز بعد از جراحی)','تماس بگیرید و بپرسید هنوز بی‌حس است یا نه.'],week:['چک عادی (یک هفته بعد)','تماس بگیرید و حال عمومی بیمار را بپرسید.'],suture:['نوبت کشیدن بخیه (دو هفته بعد)','برای کشیدن بخیه نوبت بدهید.'],uncover:['نوبت آنکاوری','برای آنکاوری ایمپلنت‌ها نوبت بدهید.'],pweek:['تماس یک هفته بعد از تحویل پروتز','تماس بگیرید و بپرسید پروتز راحت است و درد، لقی یا گیر کردن غذا ندارد.'],labready:['کار لابراتوار آماده است','برای امتحان یا تحویل پروتز نوبت بدهید.'],recall:['چکاپ دوره‌ای ایمپلنت','برای معاینه و جرم‌گیری دوره‌ای نوبت بدهید.'],fol1:['پیگیری طرح (یک هفته بعد)','تماس بگیرید و درباره‌ی تصمیم بیمار بپرسید.'],fol4:['پیگیری طرح (چهار هفته بعد)','تماس بگیرید و درباره‌ی تصمیم بیمار بپرسید.'],
  reno:['نیامد؛ نوبت دوباره','بیمار سر نوبت نیامد. تماس بگیرید و نوبت تازه بدهید.'],
  fol3:['پیگیری سوم (دو ماه بعد)','تماس بگیرید و درباره‌ی تصمیم بیمار بپرسید؛ اگر باز هم تصمیم نگرفت، به «بازگشت بیماران» می‌رود.'],
  impr:['نوبت قالب‌گیری','ایمپلنت‌ها با هیلینگ کار گذاشته شده و انکاوری لازم ندارند؛ برای قالب‌گیری نوبت بدهید.'],
  pcall:['تماس دوباره (توقف پروتز)','بیمار درمان پروتز را متوقف کرده؛ تماس بگیرید و بپرسید ادامه می‌دهد یا نه.'],
  pfail:['برداشتن ایمپلنت (شکست ایمپلنت)','برای برداشتن ایمپلنت شکست‌خورده نوبت بدهید.'],
  repair:['نوبت ترمیم بعد از تحویل','برای ترمیم / سفت کردن پیچ نوبت بدهید.'],
  collect:['وصول مانده‌ی پرداخت','درمان با پرداخت ناقص ادامه یافت یا تسویه به بعد موکول شد؛ تماس بگیرید و مانده را وصول کنید.'],
  paylost:['تعیین تکلیف پرداختی بیمار انصرافی','بیمار انصراف داده ولی پول یا چک داده است؛ با مشاور و حسابداری درباره‌ی استرداد یا برگرداندن چک‌ها تصمیم بگیرید.'],
  payok:['تأیید ادامه با پرداخت ناقص','پزشک می‌خواهد کار را ادامه دهد ولی پرداخت بیمار طبق قرار کامل نیست. با بیمار هماهنگ کنید؛ اگر ادامه مجاز است دلیل را ثبت کنید تا پزشک دوباره بزند.'],
  aexam:['معاینه (پرونده‌ی جا مانده)','برای معاینه‌ی بیمار نوبت بدهید.'],
  afup:['پیگیری (پرونده‌ی جا مانده)','با بیمار تماس بگیرید و پیگیری کنید.'],
  gen:['وقت ویزیت دندانپزشک عمومی','پزشک طرح درمان گفته بیمار نیاز به مشاوره‌ی دندانپزشک عمومی دارد؛ نوبت ویزیت بدهید.'],
  stuckq:['بیمار از روزهای قبل در صف مانده','این بیمار بدون طرح درمان یا بدون تصمیم مشاور رفته است. تماس بگیرید؛ اگر برمی‌گردد نوبت بدهید، وگرنه از صف بردارید یا مشاور «تصمیم نگرفت» بزند.'],
  stucks:['در اتاق جراحی مانده؛ جلسه ثبت نشده','بیمار به جراحی ارجاع شده ولی جلسه‌ی جراحی ثبت نشده است. از اتاق جراحی بپرسید: جلسه ثبت شود یا «جراحی انجام نشد» زده شود.'],
  nodis:['پروتز شروع شد؛ ترخیص یا تسویه‌ی جراحی مانده','برای این بیمار کار پروتز ثبت شد ولی ترخیص یا تسویه‌ی اختلاف هزینه‌ی جراحی انجام نشده است. تعیین تکلیف کنید.'],
  chqdue:['چک سررسیدگذشته‌ی بی‌تکلیف','سررسید چک این بیمار گذشته و «وصول شد» یا «برگشت خورد» ثبت نشده است. از مشاور یا حسابداری بپرسید و وضعیت چک را ثبت کنید.'],
  payokl:['«تأیید ادامه با پرداخت ناقص» چند روز مانده','پزشک چند روز است منتظر تأیید است. با مدیر هماهنگ کنید و تکلیف را روشن کنید: یا پرداخت کامل شود یا ادامه با دلیل تأیید شود.']};
let TDV='',TDT=0;const tDay=(d)=>{try{if(!d){const n=Date.now();if(n-TDT<1000)return TDV;TDT=n;return TDV=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(n))}return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}catch(e){return new Date().toISOString().slice(0,10)}};
const dDiff=(a,b)=>Math.round((Date.parse(a+'T00:00:00Z')-Date.parse(b+'T00:00:00Z'))/864e5);
function dueDateLabel(due){const n=dDiff(due,tDay());const j=jalali(new Date(due+'T12:00:00Z')).slash;return n===0?'امروز':n===1?'فردا':n<0?`${fa(-n)} روز گذشته (${j})`:`${j} (${fa(n)} روز دیگر)`}
/* [title, explanation] of one follow-up task */
function taskCardText(t,today){
  return t.kind==='uncover'&&!t.done&&t.note==='تعیین انکاوری'?['تعیین انکاوری','ایمپلنت با کاور بسته شده ولی نوبت آنکاوری زده نشده؛ با جراح هماهنگ کنید و نوبت آنکاوری بدهید.']
    :t.kind==='book'&&t.info==='reimp'?['کاشت دوباره‌ی ایمپلنت'+(/^کاشت دوباره — /.test(t.note||'')&&!t.done?' — '+String(t.note).slice(14):''),'ایمپلنت شکست‌خورده؛ برای کاشت دوباره نوبت جراحی بدهید.']
    :t.kind==='book'&&t.info==='tnd'?['جراحی امروز انجام نشد','بیمار «جراحی امروز» داشت ولی جراحی نشد؛ تماس بگیرید و نوبت جراحی بدهید.']
    :t.kind==='book'&&t.info==='cont'?['ادامه‌ی جراحی','جراحی این بیمار ناتمام مانده؛ برای جلسه‌ی بعد نوبت بدهید.']
    :t.kind==='book'&&dDiff(today,t.due)>30?['بیش از ۳۰ روز نوبت جراحی نگرفته','تماس بگیرید؛ یا نوبت بدهید یا انصرافش را ثبت کنید.']
    :((t.kind==='payok'?[TLBL.payok[0]+' · '+(FX3SL[t.info]||''),TLBL.payok[1]]
    :t.kind==='collect'&&t.info?[TLBL.collect[0],'دلیل ادامه‌ی درمان: '+t.info+' — مانده را وصول کنید.']:TLBL[t.kind]||[t.kind,'']))}

function taskCardButtonsHTML(t){
  return `${t.phone?`<a class="btn sm ghost" href="tel:${esc(toEn(t.phone))}">تماس ${esc(faD(t.phone))}</a>`:''}${
    !t.done&&(t.kind==='fol1'||t.kind==='fol4'||t.kind==='fol3')?`<button class="btn sm" data-undto="back" data-uid="${esc(t.plan)}" type="button">پذیرفت؛ نوبت جراحی</button><button class="btn sm ghost" data-undto="lost" data-uid="${esc(t.plan)}" type="button">انصراف قطعی</button>`:''}${
    !t.done&&t.kind==='book'&&t.owe>0&&ROLE==='staff'?`<b class="late pl9owe">پرداخت پارت جراحی کامل نیست: ${fa(t.owe)} تومان مانده</b><button class="btn sm main" type="button" data-p4rest="${esc(t.plan||'')}">تعیین تکلیف مالی</button>`:''}${
    !t.done&&t.kind==='book'&&t.info!=='cont'&&t.info!=='reimp'?`<button class="btn sm ghost" data-booklost="${esc(t.plan)}" data-tid="${esc(t.id)}" type="button">انصراف داد؛ بایگانی</button>`:''}${
    !t.done&&t.kind==='pcall'?patientContinuesButtonsHtml(t):''}${
    !t.done&&ROLE==='staff'&&['numb','week','pweek','afup'].includes(t.kind)?`<button class="btn sm ghost" data-bk1v="${esc(t.id)}" type="button">نوبت ویزیت</button>`:''}${
    !t.done&&['uncover','recall','labready','suture','book','reno','impr','pfail','repair','aexam'].includes(t.kind)&&CF_ON?`<button class="btn sm" data-tbook="${esc(t.id)}" type="button">تعیین نوبت</button>`:''}${
    !t.done&&t.kind==='payok'&&ROLE==='staff'?`<button class="btn sm main" type="button" data-fx4allow="${esc(t.plan||'')}" data-fx4step="${esc(t.info||'')}">تأیید ادامه با ثبت دلیل</button>`:''}${
    !t.done&&ROLE==='staff'?`<button data-ux6plan="1" class="btn sm ghost" data-todoc="${esc(t.plan||'')}" data-tdn="${esc(t.name||'')}" data-tdp="${esc(t.phone||'')}" type="button">طرح درمان دوباره</button>`:''}${
    t.done?(t.note==='انصراف؛ نوبت نگرفت'?`<button class="btn sm ghost" data-bkundo="${esc(t.plan)}" type="button">برگرداندن انصراف</button>`:t.note==='انصراف قطعی'?'':`<button class="btn sm ghost" data-tundo="${esc(t.id)}" type="button">برگرداندن</button>`):t.kind==='pcall'?'':`<button class="btn sm" data-tdone="${esc(t.id)}" type="button">انجام شد</button>`}${
    moreMenuHtml((t.phone&&waLink(t.phone)?`<a class="btn sm ghost" target="_blank" rel="noopener" href="${waLink(t.phone,msgFor(t.kind,t.name))}">واتس‌اپ</a><a class="btn sm ghost" href="${smsLink(t.phone,msgFor(t.kind,t.name))}">پیامک</a>`:'')+`<button class="btn sm ghost" data-file="${esc(t.plan)}" data-fname="${esc(t.name||'')}" type="button">پرونده</button>`)}`}

function taskCardHTML(t,uc,today){
  const L=taskCardText(t,today),n=dDiff(t.due,today),late=!t.done&&n<0;
  return `<div class="item task kg-${TGRP[t.kind]||'fl'}${t.done?' done':''}${late?' late':''}${t.kind==='book'&&t.info==='cont'?' cont':''}"><div class="row1"><div><div class="nm">${esc(t.name||'')}</div><div class="meta">${esc(L[0])}${uc&&t.info&&t.kind==='uncover'?' — '+esc(t.info.split(',').map(k=>toothTxt([k])).join('، ')):''}</div><div class="meta">${t.done?'انجام شد':esc(L[1])}</div></div>
      <span class="pill ${t.done?'done':late?'settle':n===0?'wait':''}">${dueDateLabel(t.due)}</span></div>
      <div class="acts">${taskCardButtonsHTML(t)}</div></div>`}

/* one work list: open tasks inside the horizon (days), then what was done today; long lists are capped */
function drawTaskList(el,arr,horizon,key,uc,today){
  const dn=arr.filter(t=>t.done),op=arr.filter(t=>!t.done),sh=op.filter(t=>TASK_ALL[key]||dDiff(t.due,today)<=horizon),show=sh.concat(TASK_DONE[key]?dn:[]),more=op.length-sh.length;
    const cap8=TCAP[key]||30,sh8=show.slice(0,cap8);$(el).innerHTML=(sh8.length?sh8.map(t=>taskCardHTML(t,uc,today)).join(''):'<div class="empty">فعلاً موردی نیست.</div>')+capBtn('t:'+key,show.length,cap8)+(more?`<button class="btn sm ghost" data-tall="${key}" type="button">نمایش ${fa(more)} مورد بعدی</button>`:'')+(dn.length&&!TASK_DONE[key]?`<button class="btn sm ghost" data-tdall="${key}" type="button">${fa(dn.length)} مورد انجام‌شده‌ی امروز</button>`:'')}

/* reception's work lists by task kind */
function drawReceptionTaskLists(){
  if(ROLE!=='staff')return;
  try{renderSettlementList()}catch(e){}
  const today=tDay();
  drawTaskList('bkList',TASKS.filter(t=>t.kind==='book'&&(t.info==='cont'||dDiff(today,t.due)<=30)),3650,'bk',false,today);
  drawTaskList('bkOld',TASKS.filter(t=>t.kind==='book'&&t.info!=='cont'&&dDiff(today,t.due)>30),3650,'bo',false,today);
  drawTaskList('nbList',TASKS.filter(t=>t.kind==='suture'||renoGrp(t)==='chk'),1,'nb',false,today);
  drawTaskList('lrList',TASKS.filter(t=>t.kind==='labready'||t.kind==='impr'||['pcall','pfail','repair'].includes(t.kind)||renoGrp(t)==='pros'),1,'lr',false,today);
  drawTaskList('flList',TASKS.filter(t=>t.kind==='fol1'||t.kind==='fol4'||t.kind==='fol3'),0,'fl',false,today);
  drawTaskList('fuList',TASKS.filter(t=>t.kind==='numb'||t.kind==='week'||t.kind==='afup'),0,'fu',false,today);
  drawTaskList('fpList',TASKS.filter(t=>t.kind==='pweek'),0,'fp',false,today);
  drawTaskList('fxColList',TASKS.filter(t=>t.kind==='collect'||t.kind==='paylost'||t.kind==='payok'),0,'fc',false,today);
  drawTaskList('ucList',TASKS.filter(t=>t.kind==='uncover'||t.kind==='recall'||t.kind==='aexam'||renoGrp(t)==='unc'),0,'uc',true,today);
  try{renderReceptionTabBar();tidyReceptionSections()}catch(e){}}

/* label on reception's task cards: the doctor changed the plan and the consultant has not approved it yet */
function markChangedPlanTasks(){
  if(ROLE!=='staff')return;
  const W=new Set((typeof QITEMS!=='undefined'?QITEMS:[]).filter(x=>(x.queue==='consult'||x.queue==='consulting')&&x.status==='modified').map(x=>x.id));
  if(!W.size)return;
  const P=new Set(TASKS.filter(t=>!t.done&&W.has(t.plan)).map(t=>t.id));
  document.querySelectorAll('button[data-tdone]').forEach(b=>{
    if(!P.has(b.dataset.tdone))return;
    const c=b.closest('.item'),nm=c&&c.querySelector('.nm');
    if(nm&&!c.querySelector('.m18pill'))nm.insertAdjacentHTML('beforeend','<span class="pill settle m18pill">طرح تغییر کرده؛ منتظر تأیید مشاور</span>')})}

/* «ارجاع مستقیم به جراحی» on the open «نوبت جراحی» tasks */
function addDirectSurgeryButtons(){
  if(ROLE!=='staff'||typeof TASKS==='undefined')return;
  const put=(anchor,plan,name)=>{
    const acts=anchor.closest('.acts')||anchor.parentElement;
    if(!acts||acts.querySelector('[data-m46]'))return;
    anchor.insertAdjacentHTML('beforebegin',`<button class="btn sm main" type="button" data-tosurg="${esc(plan)}" data-m46="1" data-m46n="${esc(name||'')}">ارجاع مستقیم به جراحی</button>`)};
  document.querySelectorAll('button[data-tbook]').forEach(b=>{const k=TASKS.find(x=>x.id===b.dataset.tbook);if(k&&k.kind==='book'&&!k.done&&k.plan)put(b,k.plan,k.name)});
  document.querySelectorAll('button[data-booklost]').forEach(b=>{const k=TASKS.find(x=>x.id===b.dataset.tid);if(k&&k.kind==='book'&&!k.done&&k.plan)put(b,k.plan,k.name)})}

function renderTasks(){
  drawReceptionTaskLists();
  markChequeMismatchCards(); /* plan / payment mismatch pill */
  try{markChangedPlanTasks()}catch(e){}
  try{addDirectSurgeryButtons()}catch(e){console.error('m46a',e)}
  try{renderGeneralVisitTasks()}catch(e){console.error('m50a gen',e)} /* general-dentist visits */}
__onReady(()=>{document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.tall){TASK_ALL[t.dataset.tall]=true;renderTasks();return}
  if(t.dataset.tdall){TASK_DONE[t.dataset.tdall]=true;renderTasks();return}
  if(t.dataset.booklost){if(!t.dataset.armed){t.dataset.armed='1';t.textContent='انصراف ثبت شود؟ دوباره بزنید';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent='انصراف داد؛ بایگانی'}},4000);return}t.disabled=true;try{await api('bookLost',{id:t.dataset.booklost,by:$('rc_asst').value||''});toast('انصراف ثبت شد.');pollQueue(true)}catch(err){toast(err.message);t.disabled=false}return}
  if(t.dataset.tdone||t.dataset.tundo){t.disabled=true;try{await api('taskDone',{id:t.dataset.tdone||t.dataset.tundo,undo:!!t.dataset.tundo,by:$('rc_asst').value||''});const x=TASKS.find(v=>v.id===(t.dataset.tdone||t.dataset.tundo));if(x)x.done=t.dataset.tdone?1:0;renderTasks();pollQueue(true)}catch(err){toast(err.message)}finally{t.disabled=false}}});});
