/* ---------- patch-tidy: هر بیمار فقط در یک جا دیده می‌شود ---------- */
const staffOwn=x=>{const q=x.queue||'',td=tDay();
  if((q==='surgdone'||q==='surgpart')&&x.sg&&x.sg.lastDay&&dDiff(td,x.sg.lastDay)<=7&&!x.sg.dis)return true;
  if(q==='done'&&(typeof TASKS!=='undefined'?TASKS:[]).some(t=>t.plan===x.id&&t.kind==='book'&&!t.done))return true;
  if(q==='waiting'&&x.queuedAt&&Date.now()-Date.parse(x.queuedAt)<15*60000)return true;
  return false};

const APPT_K_OK=['visit','postop','surg','uncover','impr','tryin','deliv','suture','check','other','tooth','soft','rscr','rabt','chks','chkp'];
/* ---------- patch-flow3: روند بی‌گم‌شدگی — نیامد، نوبت‌های گذشته، پروتز بی‌نوبت، لاب دیرکرده، ترخیص ۷ روزه، رضایت‌نامه/پرداخت، بازگشت بیماران ---------- */
let QPAST=[],QPIDLE=[],QLAB=[],QLABN=[];
const PR_AK={impr:'impr',tryin:'tryin',rabt:'rabt',deliv:'deliv',lab:'tryin',heal:'uncover'};
const f3Days=d=>{const n=dDiff(tDay(),String(d||'').slice(0,10));return isFinite(n)?n:0};
/* staff «صف من»: past visits, prosthesis without an appointment, late lab work (live version; the earlier declaration here was dead) */
function addOverdueQueueItems(R,td){
  QPAST.forEach(a=>R.push({pid:a.plan,c:SG_K.includes(a.kind)?'surg':kGrp(a.kind)==='pr'?'pros':'chk',name:a.name,why:`نوبت ${esc(AKL[a.kind]||a.kind)} ${esc(jDay(a.day))}${a.time?' '+faD(a.time):' · بدون ساعت'} · <b class="late">نتیجه ثبت نشده (${fa(f3Days(a.day))} روز پیش)</b>`,w:50,
    act:`<button class="btn sm main" type="button" data-ast="done" data-aid="${esc(a.id)}">انجام شد</button>`,extra:tel(a.phone)+`<button class="btn sm ghost" type="button" data-ast="noshow" data-aid="${esc(a.id)}">نیامد</button>`}));
  QPIDLE.forEach(x=>{if(x.stage==='lab'){R.push({pid:x.id,c:'pros',name:x.name,why:`قالب گرفته شده؛ ${fa(x.days)} روز است سفارش لابراتوار ثبت نشده — به پزشک پروتز یادآوری کنید`,w:35+Math.min(x.days,20),act:fileBtn(x.id,x.name,'pros'),extra:tel(x.phone)});return}
    const b=PR2.BK[x.stage]||[PR_AK[x.stage]||'tryin',''],sg=x.stage==='fail'||x.stage==='reimp';
    const why=x.stage==='fail'?'شکست ایمپلنت؛ نوبت برداشتن ایمپلنت ندارد':x.stage==='reimp'?'ایمپلنت برداشته شد؛ نوبت کاشت دوباره ندارد':x.stage==='repair'?'مشکل بعد از تحویل'+(PR2.REP[x.rk]?' ('+PR2.REP[x.rk]+')':'')+'؛ نوبت ترمیم ندارد':x.stage==='tmpx'?'<b class="late">موقت فوری All-on-X</b>؛ تحویل موقت ظرف ۷۲ ساعت — نوبت ندارد':`مرحله‌ی «${esc(pr2Lbl(x.stage,x.type))}» بدون نوبت`+(x.days?` · ${fa(x.days)} روز`:'');
    R.push({pid:x.id,c:sg?'surg':'pros',name:x.name,why,w:35+Math.min(x.days||0,20)+(x.stage==='tmpx'?20:0),
      act:`<button class="btn sm main" type="button" data-pbook="${esc(x.id)}" data-pbn="${esc(x.name)}" data-pbp="${esc(x.phone||'')}" data-pbk="${b[0]}" data-pbnote="${esc(b[1])}">تعیین نوبت ${esc(b[1]||AKL[b[0]]||'')}</button>`,extra:tel(x.phone)+fileBtn(x.id,x.name,'pros')})});
  QLAB.forEach(l=>R.push({pid:l.plan,c:'pros',name:l.name,why:`کار لابراتوار ${fa(f3Days(l.due))} روز از موعد گذشته · ${esc(LST[l.st]||l.st)}`,w:30+Math.min(f3Days(l.due),20),act:fileBtn(l.plan,l.name,'pros').replace('class="btn sm ghost"','class="btn sm main"'),extra:''}));
}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-pbook]');if(!t)return;openAppointmentForm({plan:t.dataset.pbook,name:t.dataset.pbn,phone:t.dataset.pbp,kind:t.dataset.pbk||'tryin',note:t.dataset.pbnote||''})});});
/* clinic owes: show paid refunds etc. handled in pay3; here: labels for the new task kinds */
Object.assign(TLBL,{reno:['نیامد؛ نوبت دوباره','بیمار سر نوبت نیامد. تماس بگیرید و نوبت تازه بدهید.'],fol3:['پیگیری سوم (دو ماه بعد)','تماس بگیرید و درباره‌ی تصمیم بیمار بپرسید؛ اگر باز هم تصمیم نگرفت، به «بازگشت بیماران» می‌رود.'],impr:['نوبت قالب‌گیری','ایمپلنت‌ها با هیلینگ کار گذاشته شده و انکاوری لازم ندارند؛ برای قالب‌گیری نوبت بدهید.']});
Object.assign(TGRP,{reno:'sg',fol3:'fl',impr:'pr'});
AKL.visit='ویزیت اول';

