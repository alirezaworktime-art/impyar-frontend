const PROSDOC=()=>(SET.prosDoc||'دکتر سارا رهنما');
/* ---------- lab5 (owner, 2026-10-30): Hani sections in the lab cartable — side menu: میز کار، سفارشات، تعاریف، حسابداری (دفتر معین فاکتورها)،
   گزارشات جامع، تنظیمات عمومی، مدیریت فایل; order edit; file / tooth-count change notices ---------- */
/* the state of the lab sections is L5 (js/prosthesis/prosthesis-session.js) */
const L5MENU=[
  {g:'',items:[['bench','میز کار']]},
  {g:'سفارش‌ها',items:[['o/new','کار تازه'],['o/all','همه‌ی سفارش‌ها'],['o/renewed','دوباره‌کاری‌ها'],['o/active','سفارش‌های در جریان'],['o/done','سفارش‌های تمام‌شده'],['o/edited','سفارش‌های تغییرکرده'],['o/del','سفارش‌های حذف‌شده'],['o/outs','کارهای بیرون‌سپرده']]},
  {g:'تنظیم‌های پایه',sup:1,items:[['d/wt','نوع کار'],['d/col','رنگ‌ها'],['d/dept','دپارتمان‌ها'],['d/proc','مسیرهای ساخت'],['d/staff','کارمندان'],['d/acct','مشتری‌ها (پزشک و کلینیک)'],['d/box','جعبه‌ها'],['d/plist','تعرفه‌ها']]},
  {g:'مالی',sup:1,items:[['a/ledger','صورت‌حساب مشتری‌ها']]},
  {g:'',sup:1,items:[['ev','نظارت'],['rep','گزارش‌ها'],['set','تنظیمات لابراتوار']]},
  {g:'',items:[['files','فایل‌ها']]}];
const L5T={bench:'میز کار','o/all':'همه‌ی سفارش‌ها','o/renewed':'دوباره‌کاری‌ها','o/active':'سفارش‌های در جریان','o/done':'سفارش‌های تمام‌شده','o/edited':'سفارش‌های تغییرکرده','d/wt':'نوع کار','d/col':'رنگ‌ها','d/dept':'دپارتمان‌ها','d/proc':'مسیرهای ساخت','d/staff':'کارمندان','d/acct':'مشتری‌ها (پزشک و کلینیک)','d/box':'جعبه‌ها','d/plist':'تعرفه‌ها','a/ledger':'صورت‌حساب مشتری‌ها',rep:'گزارش‌ها',set:'تنظیمات لابراتوار',files:'فایل‌ها','o/del':'سفارش‌های حذف‌شده',ev:'نظارت','o/outs':'کارهای بیرون‌سپرده','o/new':'کار تازه'};
const isLabSupervisor=()=>!!((L2.me||{}).sup||((L5.boot||{}).me||{}).sup);
const parseLabNumber=v=>Number(toEn(String(v??'')).replace(/[,،٬\s]/g,''))||0;
const formatLabMoney=n=>fa(Math.round(Number(n)||0))+' '+esc(((L5.boot||{}).set||{}).currency||'ریال');
const l5Unit={tooth:'دندان',jaw:'فک',item:'عدد'};
const findLabAccount=id=>((L5.boot||{}).accts||[]).find(a=>a.id===id);
const labAccountOptionsHTML=(sel,all)=>((L5.boot||{}).accts||[]).filter(a=>a.active||a.id===sel||all).map(a=>`<option value="${esc(a.id)}"${a.id===sel?' selected':''}>${esc(a.name)}${a.clinic?' — '+esc(a.clinic):''}</option>`).join('');
const formatJalaliDayOrBlank=iso=>iso?jDay(iso):'';
const downloadCsvFile=(name,rows)=>{const s='﻿'+rows.map(r=>r.map(c=>{const v=String(c??'');const v2=/^[=+\-@\t\r]/.test(v)?"'"+v:v;return /[",\n]/.test(v2)?'"'+v2.replace(/"/g,'""')+'"':v2}).join(',')).join('\n');downloadBlob(new Blob([s],{type:'text/csv;charset=utf-8'}),name+'.csv')};
async function loadLabStartData(force){if(L5.boot&&!force)return L5.boot;L5.boot=await api('lab5',{op:'boot'});return L5.boot}
/* side menu */
function renderLabSideMenu(){let n=$('l5Nav');const v=$('viewLab');if(!v)return;if(!n){n=document.createElement('nav');n.id='l5Nav';n.setAttribute('aria-label','منوی لابراتوار');v.insertBefore(n,v.firstChild)}
  const sup=isLabSupervisor(),cur=L5.sec,cnt={bench:LB.items.filter(x=>['new','recv','making','redo'].includes(x.st)).length,'o/active':LB.items.filter(x=>['recv','making'].includes(x.st)).length,'o/renewed':LB.items.filter(x=>x.st==='redo').length};
  const wide=matchMedia('(min-width:1000px)').matches,open=wide||L5.navOpen;
  document.body.classList.toggle('l5navo',!wide&&!!open);const _nb=n.querySelector('.l5navb'),_st=_nb?_nb.scrollTop:0;n.innerHTML=`<button type="button" class="l5navt" id="l5NavT" aria-expanded="${open}">☰ منوی لابراتوار <small>${esc(L5T[cur]||'')}</small></button><div class="l5navb"${open?'':' hidden'}>${L5MENU.filter(g=>!g.sup||sup).map(g=>`<div class="l5g">${g.g?`<div class="l5gh">${esc(g.g)}</div>`:''}${g.items.map(([k,l])=>`<button type="button" class="l5it" data-l5sec="${k}" aria-current="${cur===k}">${esc(l)}${cnt[k]?`<span class="l5c">${fa(cnt[k])}</span>`:''}</button>`).join('')}</div>`).join('')}</div>`;const _nb2=n.querySelector('.l5navb');if(_nb2&&_st)_nb2.scrollTop=_st}
/* m40 (owner, 2026-11-17): a plain lab employee (not supervisor, not reception); js/lab/lab-employee-own-work.js uses it too */
const isPlainLabWorker=()=>{try{const me=(typeof L2!=='undefined'&&L2&&L2.me)||null;return typeof ROLE!=='undefined'&&ROLE==='lab'&&!!me&&!!me.id&&me.id!=='shared'&&!me.sup&&!me.recep}catch(e){return false}};
function goToLabSection(k){
  if(isPlainLabWorker()&&k!=='bench')k='bench'; // a plain lab employee stays on the workbench
  if(k==='a/ledger')L6.mo={v:'accts'};
  if(k==='o/new'){openNewLabOrder();return}
  L5.sec=k;L5.navOpen=false;if(k==='bench'){try{goTile(TILE&&/^s_/.test(TILE)?TILE:'s_tryin')}catch(e){}}
  renderLabPanel();try{if(!matchMedia('(min-width:1000px)').matches)window.scrollTo({top:0})}catch(e){}
}
