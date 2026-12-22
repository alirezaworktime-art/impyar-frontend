/* boot the lab5 data after the list poll (a parallel request would cancel the first poll) */

/* main render */
/* renderLab layer: folded into renderLab__1 (js/core/001-perf1.js) */

/* order lists */
function l5Filt(F,view){const B=L5.boot||{},W=((L2.defs||{}).wts||[]);
  return `<div class="l5fb"><input type="search" id="l5q" placeholder="نام بیمار، شماره سفارش، پزشک" value="${esc(F.q||'')}"><label class="f">از تاریخ<input id="l5from" inputmode="numeric" placeholder="۱۴۰۵/۰۸/۰۱" value="${esc(l5JDate(F.from))}"></label><label class="f">تا تاریخ<input id="l5to" inputmode="numeric" value="${esc(l5JDate(F.to))}"></label>
    <label class="f">طرف حساب<select id="l5ac"><option value="">همه</option>${l5AcctOpts(F.acct,1)}</select></label><label class="f">نوع کار<select id="l5wt"><option value="">همه</option>${W.map(w=>`<option value="${w.id}"${String(w.id)===String(F.wt||'')?' selected':''}>${esc(w.name)}</option>`).join('')}</select></label>
    <button type="button" class="btn sm main" id="l5go">نمایش</button><button type="button" class="btn sm ghost" id="l5xl">اکسل</button></div>`}
function l5ReadFilt(F){F.q=($('l5q')||{}).value||'';F.from=parseJ(($('l5from')||{}).value||'')||'';F.to=parseJ(($('l5to')||{}).value||'')||'';F.acct=($('l5ac')||{}).value||'';F.wt=($('l5wt')||{}).value||''}
/* l5Orders: the lab5 version here was replaced by the lab6 one (dead at run time), folded away */
/* l5Orders layer 0 (was js/core/001-perf1.js, lab6 owner 2026-11-03): orders list with filters */
async function l5Orders__0(L,view){const F=L5.list[view]=L5.list[view]||{page:0};await l5Boot().catch(()=>{});try{await l2Defs()}catch(e){}await l6Opts();
  L.innerHTML=l6Filt(F)+'<div id="l5ol"><div class="empty">در حال بارگذاری…</div></div>';
  const run=async more=>{l6ReadF(F);if(!more)F.page=0;const my=F.seq=(F.seq||0)+1,box=$('l5ol');
    try{const j=await api('lab5',{op:'list',view,q:F.q,accts:F.accts,docs:F.docs,wts:F.wts,colors:F.colors,staff:F.staff,dept:F.dept,from:F.from,to:F.to,dm:F.dm,lfrom:F.lfrom,lto:F.lto,name:F.name,no:F.no,box:F.box,file:F.file,stat:F.stat,page:F.page});
      if(my!==F.seq||!box.isConnected)return;F.items=more?(F.items||[]).concat(j.items):j.items;F.total=j.total;
      box.innerHTML=`<div class="meta l6cnt">${fa(j.total)} سفارش</div>`+l5Table(F.items,view)+(F.items.length<j.total?`<div class="acts"><button type="button" class="btn sm ghost" id="l5more">بیشتر (${fa(j.total-F.items.length)})</button></div>`:'');const m=$('l5more');if(m)m.onclick=()=>{F.page++;run(true)}}
    catch(e){box.innerHTML=`<div class="empty">${l6Esc(e.message)}</div>`}};
  $('l5go').onclick=()=>run();$('l6fp').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&!e.target.classList.contains('l6mq'))run()});
  $('l6clr').onclick=()=>{L5.list[view]={page:0,open:1};l5Orders(L,view)};
  $('l5xl').onclick=()=>{const C=l6Cols().filter(c=>!['act'].includes(c[0]));const txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/\s+/g,' ').trim()};
    l5Csv('سفارشات-'+(L5T['o/'+view]||view),[C.map(c=>c[1])].concat((F.items||[]).map((x,i)=>C.map(c=>c[0]==='teeth'?l6Teeth((x.data||{}).teeth):txt(c[3](x,i))))))};
  $('l6prt').onclick=()=>l6Print(L5T['o/'+view]||'سفارشات',($('l5ol')||{}).innerHTML||'');
  run()}
/* l5Orders layer 1 (was js/lab/073-m25.js, m25 owner 2026-11-13): «سفارشات تجدیدشده» */
function l5Orders__1(L,view){if(view==='renewed')return m25Renewed(L);return l5Orders__0.apply(this,arguments)}
/* l5Orders layer 2 (was js/lab/075-m27.js, m27 owner 2026-11-13): «دپارتمان‌های برون‌سپاری‌شده» */
function l5Orders(L,view){if(view==='outs')return m27Outs(L);return l5Orders__1.apply(this,arguments)}
/* l5Table: earlier versions replaced by the layer below (dead at run time), folded away */
/* l5Table layer 1 (was js/core/001-perf1.js) */
function l5Table(R,view){if(!R.length)return '<div class="empty">سفارشی پیدا نشد.</div>';const C=l6Cols();
  return `<div class="l5tw"><table class="tbl l5t l6t"><thead><tr>${C.map(c=>`<th>${l6Esc(c[1])}</th>`).join('')}</tr></thead><tbody>${R.map((x,i)=>`<tr class="${(x.data||{}).test?'l6test':''}">${C.map(c=>`<td class="l6c-${c[0]}">${c[3](x,i)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
