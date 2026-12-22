/* ---- view ---- */
function updateInventorySegments(){const r=canReadInventoryReports();document.querySelectorAll('[data-iseg="rep"],[data-iseg="po"]').forEach(b=>b.hidden=!r);document.querySelectorAll('[data-iseg="cnt"]').forEach(b=>b.hidden=!canEditInventory());
  if((!r&&['rep','po'].includes(INV.seg))||(!canEditInventory()&&INV.seg==='cnt'))INV.seg='fix';
  /* i9: the «ifin» segment only for the inventory role */
  document.querySelectorAll('[data-iseg="ifin"]').forEach(b=>b.hidden=!isInventoryRole());if(!isInventoryRole()&&INV.seg==='ifin')INV.seg='fix';
  /* the «icat» segment only for the inventory role */
  document.querySelectorAll('[data-iseg="icat"]').forEach(b=>b.hidden=ROLE!=='inventory');if(ROLE!=='inventory'&&INV.seg==='icat')INV.seg='fix'}
/* the inventory page: draws the open segment (finance and catalogue draw themselves again on every call) */
function renderInventoryView(B,force){const v=INV.seg;$('invTools').hidden=true;
  if(v==='icat')return openInventoryCatalogView(B,force);
  if(v==='ifin')return renderPurchaseCosts(B,force);
  const cur=B.querySelector('[data-i2view]');if(cur&&cur.dataset.i2view===v&&!force){if(v==='cnt')updateStockCountDiff();return}
  if(v==='rep')return renderInventoryReportView(B);if(v==='cnt')return renderStockCount(B);if(v==='po')return renderPurchaseOrders(B)}
function renderInventoryReportView(B){
  if(!INV2.per){INV2.per=inventoryDateRange('m');INV2.pk='m'}const d=I2D[INV2.rep];
  B.innerHTML=`<div class="i2rep" data-i2view="rep"><aside class="i2nav">${I2R.map(([g,L])=>`<div class="i2grp"><b>${esc(g)}</b>${L.map(([k,t])=>`<button type="button" class="i2card" data-i2rep="${k}" aria-current="${k===INV2.rep}">${esc(t)}</button>`).join('')}</div>`).join('')}</aside>
    <section class="i2main"><label class="f i2sel">گزارش<select id="i2Sel">${I2R.map(([g,L])=>`<optgroup label="${esc(g)}">${L.map(([k,t])=>`<option value="${k}"${k===INV2.rep?' selected':''}>${esc(t)}</option>`).join('')}</optgroup>`).join('')}</select></label><div class="i2hd"><h3>${esc(d.t)}</h3><small class="note" id="i2Rng">${esc(inventoryRangeText(INV2.res&&INV2.res.kind===d.k?INV2.res:null))}</small></div><div class="i2bar">${inventoryFilterHtml(d)}</div><div class="msg" id="i2Msg"></div><div id="i2Out">${INV2.res&&INV2.res.kind===d.k?'':'<div class="empty">بازه و فیلترها را انتخاب کنید و «نمایش گزارش» را بزنید.</div>'}</div></section></div>`;
  if(INV2.res&&INV2.res.kind===d.k)showInventoryReport(INV2.res)
  // manager / accountant: the report select (same as the side list) and the duplicate reports go
  try { if (ROLE === 'manager' || ROLE === 'accountant') { const s = B.querySelector('.i2sel'); if (s) s.remove(); M1_IDUP.forEach(k => { const b = B.querySelector(`.i2card[data-i2rep="${k}"]`); if (b) b.remove() }) } } catch (e) {}
}
async function runInventoryReport(){const d=I2D[INV2.rep],m=$('i2Msg'),e=readInventoryFilter();if(e){m.className='msg err';m.textContent=e;return}
  if(d.k==='kardex'&&!INV2.f.item){m.className='msg err';m.textContent='برای کاردکس یک قلم را انتخاب کنید.';return}
  const f={};d.f.forEach(k=>{if(INV2.f[k])f[k]=INV2.f[k]});const p={};d.p.forEach(k=>{if(INV2.p[k]!==undefined&&INV2.p[k]!=='')p[k]=INV2.p[k]});
  if(d.k==='bud')p.months=jalaliMonthsBetween(INV2.per.from,INV2.per.to).map(x=>({k:x.k,from:x.from,to:x.to}));
  m.className='msg';m.textContent='در حال ساختن گزارش…';INV2.busy=true;
  try{const j=await api('invReport',{kind:d.k,from:INV2.per.from,to:INV2.per.to,f,p},{timeout:30000});INV2.res=j;m.textContent='';showInventoryReport(j)}
  catch(err){m.className='msg err';m.textContent=err.message}finally{INV2.busy=false}}
let I2TB=[];
/* filters are kept per report (an item chosen for the kardex does not narrow the other reports) */
function selectInventoryReport(k){INV2.fs[INV2.rep]=INV2.f;INV2.rep=k;INV2.f=INV2.fs[k]||(INV2.fs[k]={});renderInventoryView($('invBody'),true)}
function showInventoryReport(j){const d=I2D[j.kind],O=$('i2Out');if(!O)return;const r=$('i2Rng');if(r)r.textContent=inventoryRangeText(j);I2TB=[];INV2.chart=null;
  const L=j.items||{},lb=id=>getStockItemLabel(L[id]),T=(id,title,cols,rows,o={})=>{I2TB.push(id);return financeTableHtml('i2'+id,title,cols,rows,Object.assign({cap:500},o))};
  const html=(I2V[j.kind]||(()=>''))(j,T,lb);O.innerHTML=(j.trunc?'<div class="banner">نتیجه بیش از ۳۰٬۰۰۰ حرکت داشت؛ بازه را کوتاه‌تر کنید.</div>':'')+html+(INV2.chart?reportChartHtml(INV2.chart):'');
  const info='بازه: '+inventoryRangeText(j)+' · فیلترها: '+inventoryFilterSummary();I2TB.forEach((id,i)=>{const x=FTD['i2'+id];if(x&&!i)x.sub=info+(x.sub?' · '+x.sub:'')})}
/* column helpers */
const buildItemColumn=(lb,k='item')=>({k,l:'قلم',v:r=>lb(r[k])});
const buildDateColumn=(k,l='تاریخ')=>({k,l,t:'d'});const buildNumberColumn=(k,l)=>({k,l,t:'n'});const buildMoneyColumn=(k,l)=>({k,l,t:'m'});const buildPercentColumn=(k,l)=>({k,l,t:'p'});const buildTextColumn=(k,l,v)=>({k,l,v});
const cE={k:'est',l:'ارزش',v:r=>r.est?'تخمینی':''};
const cPat=()=>({k:'name',l:'بیمار',v:r=>r.name||'—',f:r=>['manager','accountant'].includes(ROLE)&&r.ref?`<button type="button" class="lnk" data-file="${esc(r.ref)}" data-fname="${esc(r.name||'')}">${esc(r.name||'—')}</button>`:esc(r.name||'—')});
const formatImplantSpec=s=>s?stockItemLabel(Object.assign({kind:'fix'},s)):'';
function groupReportRows(rows,key,lab,fields){const A={};rows.forEach(r=>{const k=key(r),x=A[k]||(A[k]={k,l:lab(r)});fields.forEach(([f,fn])=>{x[f]=(x[f]||0)+(fn?fn(r):(Number(r[f])||0))})});return Object.values(A)}
