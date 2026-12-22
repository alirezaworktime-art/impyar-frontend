const PROSDOC=()=>(SET.prosDoc||'دکتر سارا رهنما');
/* ---------- lab5 (owner, 2026-10-30): Hani sections in the lab cartable — side menu: میز کار، سفارشات، تعاریف، حسابداری (دفتر معین فاکتورها)،
   گزارشات جامع، تنظیمات عمومی، مدیریت فایل; order edit; file / tooth-count change notices ---------- */
/* L5 (lab5 state object) is declared once at «psess» above */
const L5MENU=[
  {g:'',items:[['bench','میز کار']]},
  {g:'سفارشات',items:[['o/new','ثبت سفارش جدید'],['o/all','لیست سفارشات'],['o/renewed','سفارشات تجدیدشده (اصلاحی)'],['o/active','سفارشات در حال انجام'],['o/done','سفارشات تکمیل‌شده'],['o/edited','سفارشات ویرایش‌شده']]},
  {g:'تعاریف',sup:1,items:[['d/wt','قطعه‌ها (نوع کار)'],['d/col','رنگ‌ها'],['d/dept','دپارتمان‌ها'],['d/proc','پروسه‌های کاری'],['d/staff','کارمندان'],['d/acct','طرف حساب'],['d/box','جعبه‌ها'],['d/plist','لیست‌های قیمت']]},
  {g:'حسابداری',sup:1,items:[['a/ledger','دفتر معین فاکتورها']]},
  {g:'',sup:1,items:[['rep','گزارشات جامع'],['set','تنظیمات عمومی سایت']]},
  {g:'',items:[['files','مدیریت فایل']]}];
const L5T={bench:'میز کار','o/all':'لیست سفارشات','o/renewed':'سفارشات تجدیدشده (اصلاحی)','o/active':'سفارشات در حال انجام','o/done':'سفارشات تکمیل‌شده','o/edited':'سفارشات ویرایش‌شده','d/wt':'قطعه‌ها (نوع کار)','d/col':'رنگ‌ها','d/dept':'دپارتمان‌ها','d/proc':'پروسه‌های کاری','d/staff':'کارمندان','d/acct':'طرف حساب','d/box':'جعبه‌ها','d/plist':'لیست‌های قیمت','a/ledger':'دفتر معین فاکتورها',rep:'گزارشات جامع',set:'تنظیمات عمومی سایت',files:'مدیریت فایل'};
const l5Sup=()=>!!((L2.me||{}).sup||((L5.boot||{}).me||{}).sup);
const l5N=v=>Number(toEn(String(v??'')).replace(/[,،٬\s]/g,''))||0;
const l5M=n=>fa(Math.round(Number(n)||0))+' '+esc(((L5.boot||{}).set||{}).currency||'ریال');
const l5Unit={tooth:'دندان',jaw:'فک',item:'عدد'};
const l5Acct=id=>((L5.boot||{}).accts||[]).find(a=>a.id===id);
const l5AcctOpts=(sel,all)=>((L5.boot||{}).accts||[]).filter(a=>a.active||a.id===sel||all).map(a=>`<option value="${esc(a.id)}"${a.id===sel?' selected':''}>${esc(a.name)}${a.clinic?' — '+esc(a.clinic):''}</option>`).join('');
const l5JDate=iso=>iso?jDay(iso):'';
const l5Csv=(name,rows)=>{const s='﻿'+rows.map(r=>r.map(c=>{const v=String(c??'');const v2=/^[=+\-@\t\r]/.test(v)?"'"+v:v;return /[",\n]/.test(v2)?'"'+v2.replace(/"/g,'""')+'"':v2}).join(',')).join('\n');downloadBlob(new Blob([s],{type:'text/csv;charset=utf-8'}),name+'.csv')};
async function l5Boot(force){if(L5.boot&&!force)return L5.boot;L5.boot=await api('lab5',{op:'boot'});return L5.boot}
/* side menu */
function l5Nav(){let n=$('l5Nav');const v=$('viewLab');if(!v)return;if(!n){n=document.createElement('nav');n.id='l5Nav';n.setAttribute('aria-label','منوی لابراتوار');v.insertBefore(n,v.firstChild)}
  const sup=l5Sup(),cur=L5.sec,cnt={bench:LB.items.filter(x=>['new','recv','making','redo'].includes(x.st)).length,'o/active':LB.items.filter(x=>['recv','making'].includes(x.st)).length,'o/renewed':LB.items.filter(x=>x.st==='redo').length};
  const wide=matchMedia('(min-width:1000px)').matches,open=wide||L5.navOpen;
  document.body.classList.toggle('l5navo',!wide&&!!open);const _nb=n.querySelector('.l5navb'),_st=_nb?_nb.scrollTop:0;n.innerHTML=`<button type="button" class="l5navt" id="l5NavT" aria-expanded="${open}">☰ منوی لابراتوار <small>${esc(L5T[cur]||'')}</small></button><div class="l5navb"${open?'':' hidden'}>${L5MENU.filter(g=>!g.sup||sup).map(g=>`<div class="l5g">${g.g?`<div class="l5gh">${esc(g.g)}</div>`:''}${g.items.map(([k,l])=>`<button type="button" class="l5it" data-l5sec="${k}" aria-current="${cur===k}">${esc(l)}${cnt[k]?`<span class="l5c">${fa(cnt[k])}</span>`:''}</button>`).join('')}</div>`).join('')}</div>`;const _nb2=n.querySelector('.l5navb');if(_nb2&&_st)_nb2.scrollTop=_st}
function l5Go__0(k){if(k==='o/new'){l4New();return}L5.sec=k;L5.navOpen=false;if(k==='bench'){try{goTile(TILE&&/^s_/.test(TILE)?TILE:'s_tryin')}catch(e){}}renderLab();try{if(!matchMedia('(min-width:1000px)').matches)window.scrollTo({top:0})}catch(e){}}
/* l5Go layer 1 (was js/core/001-perf1.js) */
function l5Go__1(k){if(k==='a/ledger')L6.mo={v:'accts'};return l5Go__0.apply(this,arguments)}
/* m40 (2026-11-17): a plain lab employee (not supervisor, not reception); shared with the m40 block in js/lab/087-m40.js */
const m40Plain=()=>{try{const me=(typeof L2!=='undefined'&&L2&&L2.me)||null;return typeof ROLE!=='undefined'&&ROLE==='lab'&&!!me&&!!me.id&&me.id!=='shared'&&!me.sup&&!me.recep}catch(e){return false}};
/* l5Go layer 2 (was js/lab/087-m40.js, m40 2026-11-17): stay on the workbench */
function l5Go(k){if(m40Plain()&&k!=='bench')k='bench';return l5Go__1.call(this,k)}
