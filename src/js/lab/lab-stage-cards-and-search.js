/* ---------- lab4 (owner, 2026-10-28): lab cartable = 4 stage tabs (the prosthesis doctor picks the stage), «آماده و ارسال»,
   floating «+ کار جدید» (Hani sheet + stage, site patient or another clinic) and «جست‌وجو»; internal steps hidden ---------- */
Object.keys(LFOR).forEach(k=>{if(!['tryin','rabt','deliv'].includes(k))delete LFOR[k]});LFOR.tryin='رزین پیچ‌شونده';LFOR.rabt='رزین اباتمنت';LFOR.deliv='کار نهایی';LFOR.abut='اباتمنت';
const L4T=[['tryin','رزین پیچ‌شونده'],['rabt','رزین اباتمنت'],['deliv','کار نهایی'],['abut','اباتمنت']];
const l4F=x=>{const f=(x.data||{}).for;return f==='rabt'||f==='deliv'||f==='abut'?f:'tryin'};
const l4Act=x=>['new','recv','making','redo'].includes(x.st);
const l4Lbl=k=>(L4T.find(t=>t[0]===k)||[,''])[1];
const l4Num=v=>String(v||'').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c));
var L4N=null;
TILES.lab=()=>L4T.map(([k,l],i)=>({k:'s_'+k,c:['lab','surg','cons','pros'][i],l,s:'کارهای این مرحله',n:LB.items.filter(x=>l4Act(x)&&l4F(x)===k).length,seg:'s_'+k}));
TCOUNT.lab=L4T.map(t=>'s_'+t[0]);
function labStatePillHTML(x){if(x.st==='redo')return '<span class="pill late">برگشت برای اصلاح</span>';if(x.st==='new')return '<span class="pill">کار تازه</span>';if(l4Act(x))return '<span class="pill">در حال ساخت</span>';return `<span class="pill ${LSTC[x.st]||''}">${esc(LST[x.st]||x.st)}</span>`}
/* The order card of the laboratory list: the plain card plus stage, clinic, badges and the edit button. */
function labStageCardHTML(x){const d=x.data||{};let h=labOrderCardHtml(x);
  h=h.replace('<div class="meta">دندان‌ها:',`<div class="meta l4st">مرحله: <b>${esc(l4Lbl(l4F(x)))}</b>${d.clinic?' · کلینیک <b>'+esc(d.clinic)+'</b>':''}</div><div class="meta">دندان‌ها:`);
  h=h.replace('class="item labcard l2c','class="item labcard l4c l2c');
  const b=labOrderBadgesHTML(x);if(b)h=h.replace('<div class="meta l4st">',`<div class="l5bds">${b}</div><div class="meta l4st">`);
  h=h.replace('<button class="btn sm ghost" type="button" data-l2prt=',`<button class="btn sm ghost" type="button" data-l5edit="${esc(x.id)}">ویرایش</button><button class="btn sm ghost" type="button" data-l2prt=`);
  /* only supervisors and the lab reception may edit an order */
  return l7Rec()?h:h.replace(/<button class="btn sm ghost" type="button" data-l5edit="[^"]*">ویرایش<\/button>/,'')}
function renderLabQuickButtons(){let f=$('l4Fab');if(!f){f=document.createElement('div');f.id='l4Fab';f.innerHTML='<button type="button" class="btn main" data-l4new>＋ کار جدید</button><button type="button" class="btn" data-l4find>جست‌وجو</button>';document.body.appendChild(f)}
  f.hidden=ROLE!=='lab'||$('viewLab').hidden}
/* renderLabPanel (lab4 version): folded into renderLabPanel (js/core/001-perf1.js) */
/* order sheet: Hani steps stay; show the stage and clinic */
/* renderLabOrderDetail layer: folded into renderLabOrderDetail (js/core/001-perf1.js) */
/* «دریافت و شروع کار» in the «رزین پیچ‌شونده» tab: the short resin process is preselected */
const L4RS=990001;

async function markLabOrderReady(lid,t){if(!t.dataset.armed){t.dataset.armed='1';const o=t.textContent;t.textContent='دوباره بزنید تا ارسال شود';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent=o}},4000);return}
  t.disabled=true;try{await api('labSet',{lid,st:'ready',by:USERNAME||'لابراتوار'});toast('کار آماده شد و به کلینیک ارسال شد.');const s=$('l2Sheet');if(s&&!s.hidden&&L2.ord&&L2.ord.id===lid){s.hidden=true;L2.ord=null}const q=$('l4sSheet');if(q&&!q.hidden)searchLabOrders(true);pollLabOrders(true)}
  catch(e){alertMsg(e.message);t.disabled=false}}
/* search */
let L4Q={q:'',t:null,n:0};
function openLabOrderSearch(){const s=mkSheet('l4sSheet',`<h3>جست‌وجوی کار</h3><label class="f">نام بیمار یا شماره کار<input id="l4q" autocomplete="off" placeholder="مثلاً رضایی یا ۱۰۰۲" value="${esc(L4Q.q)}"></label><div class="list" id="l4sRes"></div><div class="btns"><button class="btn ghost" type="button" id="l4sX">بستن</button></div>`);
  s.hidden=false;$('l4sX').onclick=()=>{s.hidden=true};const i=$('l4q');i.oninput=()=>{L4Q.q=i.value;clearTimeout(L4Q.t);L4Q.t=setTimeout(()=>searchLabOrders(),300)};setTimeout(()=>i.focus(),50);searchLabOrders()}
async function searchLabOrders(){const box=$('l4sRes');if(!box)return;const q=l4Num(L4Q.q).trim(),n=++L4Q.n;if(!q){box.innerHTML='<div class="empty">نام بیمار یا شماره‌ی کار را بنویسید.</div>';return}
  try{const j=await api('lab4Find',{q});if(n!==L4Q.n)return;box.innerHTML=(j.items||[]).length?j.items.map(labStageCardHTML).join('').replace(/data-l2open=/g,'data-l4open='):'<div class="empty">کاری پیدا نشد.</div>'}catch(e){box.innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
