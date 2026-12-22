/* ---------- lab2: lab workflow — departments, steps, workbench, files, returns, printing ---------- */
const L2={me:null,defs:null,dv:'',all:false,dept:0,q:'',ord:null,ret:null,retF:{from:'',to:''},dseg:'dept',blobs:new Map()};
const L2_STL={pend:'در نوبت',acc:'در دست',done:'انجام شد',skip:'رد شد'},L2_STC={pend:'',acc:'rev',done:'done',skip:'draft'};
const L2_FKL={scan:'اسکن / قالب دیجیتال',design:'فایل طرح',photo:'عکس',other:'سایر',ophoto:'عکس دستورکار',pphoto:'عکس بیمار'};
const L2_RK={client_return:'برگشت از کلینیک (اصلاح)',refresh:'برگشت به مرحله در لابراتوار',renew:'شروع دوباره'};
const convertToothPrefixToFdi=k=>{const q={UR:1,UL:2,LL:3,LR:4}[String(k).slice(0,2)];return q?q+String(k).slice(2):String(k)};
const formatLabOrderNumber=v=>faD(String(v||0));
const formatSortedFdiTeeth=t=>(t||[]).map(convertToothPrefixToFdi).sort().map(fa).join(' ');
const isLabStepFinished=s=>s.st==='done'||s.st==='skip';
const areAllStepsFinished=x=>{const s=x.steps||[];return s.length>0&&s.every(isLabStepFinished)};
function isLabStepAvailable(steps,s){
  /* a step of one part only waits for steps of the same part */
  if(s&&s.part)steps=(steps||[]).filter(t=>(t.part||'')===s.part);
  if(s.st!=='pend')return false;for(const t of steps){if(t.idx>=s.idx)continue;if(t.grp>0&&t.grp===s.grp)continue;if(!isLabStepFinished(t))return false}return true}
const isLabStepMine=s=>{const me=L2.me||{};return !!me.id&&(me.sup||(s.asg?s.asg===me.id:((me.depts||[]).map(Number).includes(Number(s.dept))||(me.free||[]).map(Number).includes(Number(s.dept)))))};
const getLabDepartment=id=>(L2.defs&&L2.defs.depts.find(d=>d.id===Number(id)))||{flags:{}};
const formatFileSize=b=>b>=1e6?fa(Math.round(b/1e5)/10)+' مگابایت':fa(Math.max(1,Math.round(b/1e3)))+' کیلوبایت';
const formatElapsedTime=iso=>{if(!iso)return '';const m=Math.max(0,Math.round((Date.now()-Date.parse(iso))/6e4));return m<60?fa(m)+' دقیقه':m<1440?fa(Math.round(m/60))+' ساعت':fa(Math.round(m/1440))+' روز'};
async function loadLabDefinitions(force){if(L2.defs&&!force&&(!L2.dv||L2.defs.v===L2.dv))return L2.defs;const j=await api('labDefs',{op:'get'});L2.defs=j;L2.dv=j.v;return j}
/* steps late against the department time limits */
function isLabStepLate(x,s){const f=getLabDepartment(s.dept).flags||{},now=Date.now(),pt=s.part||'';
  if(s.st==='pend'){const lim=(+f.acceptMin||0)*6e4+(+f.acceptDay||0)*864e5;if(!lim)return false;const prev=(x.steps||[]).filter(t=>t.idx<s.idx&&(t.part||'')===pt&&t.done_at&&!(t.grp&&t.grp===s.grp)).map(t=>t.done_at).sort().pop()||(x.data||{}).startAt||x.upd;return prev&&now-Date.parse(prev)>lim}
  if(s.st==='acc'){const lim=(+f.doneMin||0)*6e4+(+f.doneDay||0)*864e5;return !!lim&&s.acc_at&&now-Date.parse(s.acc_at)>lim}return false}
function labStepDotsHtml(steps){return (steps||[]).length?`<div class="l2dots" aria-hidden="true">${steps.map(s=>`<i class="${s.st}" title="${esc(s.dname+' · '+L2_STL[s.st])}"></i>`).join('')}</div>`:''}
function labCurrentStepText(d){const c=d&&d.cur;if(!c||!c.t)return '';return c.all?'همه‌ی مراحل ساخت انجام شد':`مرحله‌ی ${fa(c.n+1>c.t?c.t:c.n+1)} از ${fa(c.t)}${c.d?': '+c.d:''}${c.by?' · در دست '+c.by:''}`}
/* the clinic side sees the lab progress on every order card */
function labOrderDetailButton(l){return `<div class="acts" style="margin-top:6px"><button class="btn sm ghost" type="button" data-l2open="${esc(l.id)}">مراحل، فایل‌ها و اسکن${l.no?' · #'+formatLabOrderNumber(l.no):''}</button></div>`}

