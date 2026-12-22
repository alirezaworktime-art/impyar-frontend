/* ---------- state + helpers ---------- */
const FIN={sec:'xform',cat:null,pl:null,per:{},led:{acc:'1106',party:''},inv:null,pay:{t:'doctor'},rec:{}};
const FSEC=[['dash','داشبورد مالی'],['inv','صورتحساب‌ها'],['rcv','دریافت‌ها و چک‌ها'],['pay','پرداخت و خرید'],['chq','چک‌های پرداختنی'],['bank','بانک و صندوق'],['doc','سهم پزشکان'],['emp','حقوق پرسنل'],
  ['jrn','اسناد حسابداری'],['led','دفاتر و تراز'],['fs','صورت‌های مالی'],['prof','سود بیمار و پزشک'],['xl','گزارش‌های اکسل'],['bud','بودجه'],['tax','مالیات و بیمه'],['set','تنظیمات مالی']];
const jToday=()=>toEn(jalali(new Date()).slash);
const jYM=()=>{const [y,m]=jToday().split('/').map(Number);return [y,m]};
function jalaliMonthRange(y,m){const from=parseJalaliDate(`${y}/${m}/1`),ny=m===12?y+1:y,nm=m===12?1:m+1,to=dAdd(parseJalaliDate(`${ny}/${nm}/1`),-1);return {k:`${y}-${String(m).padStart(2,'0')}`,from,to,l:FMON[m-1]+' '+fa(y).replace(/٬/g,'')}}
const FPRE=[['t','امروز'],['m','این ماه'],['pm','ماه قبل'],['q','سه ماه اخیر'],['y','امسال'],['a','همه']];
function financePeriodRange(k){const [y,m]=jYM(),td=tDay();if(k==='t')return {from:td,to:td};if(k==='m'){const r=jalaliMonthRange(y,m);return {from:r.from,to:td}}if(k==='pm'){const r=m===1?jalaliMonthRange(y-1,12):jalaliMonthRange(y,m-1);return {from:r.from,to:r.to}}
  if(k==='q')return {from:dAdd(td,-90),to:td};if(k==='y')return {from:parseJalaliDate(`${y}/1/1`),to:td};return {from:'2000-01-01',to:td}}
function financePeriodHtml(id,def){const p=FIN.per[id]||(FIN.per[id]=financePeriodRange(def||'m'));return `<div class="fper" data-per="${id}"><label class="f">از<input data-pf="from" inputmode="numeric" value="${p.from>'2000-01-02'?esc(jDay(p.from)):''}" placeholder="ابتدا"></label><label class="f">تا<input data-pf="to" inputmode="numeric" value="${esc(jDay(p.to))}"></label>
  <span class="chips">${FPRE.map(([k,l])=>`<button type="button" class="chip" data-perk="${id}:${k}">${l}</button>`).join('')}</span><button type="button" class="btn sm" data-pergo="${id}">نمایش</button></div>`}
function readFinancePeriod(id){const w=document.querySelector(`[data-per="${id}"]`);if(!w)return FIN.per[id];const f=parseJalaliDate(w.querySelector('[data-pf="from"]').value.trim())||'2000-01-01',t=parseJalaliDate(w.querySelector('[data-pf="to"]').value.trim())||tDay();FIN.per[id]={from:f,to:t};return FIN.per[id]}
const perSub=id=>{const p=FIN.per[id]||{};return (p.from&&p.from>'2000-01-02'?'از '+jDay(p.from)+' ':'')+'تا '+jDay(p.to||tDay())};
const mnyIn=(id,v,ph)=>`<input id="${id}" class="mny" inputmode="numeric" value="${v?fa(v):''}" placeholder="${esc(ph||'')}">`;
const readAmountInput=id=>{const e=$(id);return e?(parseInt(toEn(e.value).replace(/[^\d]/g,''),10)||0):0};
const accN=c=>{const a=(FIN.cat&&FIN.cat.accs||[]).find(x=>x.code===c);return a?a.name:c};
const leafAccs=f=>(FIN.cat.accs||[]).filter(a=>a.code.length>=4&&a.active&&(!f||f(a)));
const accOpts=(f,sel)=>leafAccs(f).map(a=>`<option value="${a.code}"${a.code===sel?' selected':''}>${a.code} — ${esc(a.name)}</option>`).join('');
const moneyAccs=()=>(FIN.cat.banks||[]).filter(b=>b.active);
const moneyOpts=sel=>moneyAccs().map(b=>`<option value="${b.acc}"${b.acc===sel?' selected':''}>${esc(b.name)}${b.accno?' · '+esc(b.accno):''}</option>`).join('');
const payeeN=id=>((FIN.cat.payees||[]).find(p=>p.id===id)||{}).name||'';
const partyLbl=(p,n)=>{if(!p)return '';if(n)return n;if(p.startsWith('d:'))return payeeN(p.slice(2));if(p.startsWith('s:'))return ((FIN.cat.emps||[]).find(e=>e.id===p.slice(2))||{}).name||p;return p};
const SRCL={inv:'صورتحساب',pay:'دریافت از بیمار',mpay:'پرداخت',exp:'هزینه',cash:'بستن صندوق',man:'سند دستی',open:'افتتاحیه',rcv:'دریافت',xfer:'انتقال',buy:'خرید',chqo:'صدور چک',chqp:'پاس چک',payroll:'حقوق'};
async function loadFinanceCatalog(force){if(!FIN.cat||force){FIN.cat=await api('finCatalog')}return FIN.cat}
async function loadFinancePatients(){if(!FIN.pl){const j=await api('list');FIN.pl=(j.items||[]).map(x=>({id:x.id,name:x.name||'',nid:x.nid||''}))}return FIN.pl}
function showFinanceMessage(t,bad){const m=$('finMsg');if(m){m.className='msg '+(bad?'err':'ok');m.textContent=t;if(t)m.scrollIntoView({block:'nearest'})}if(t)toast(t,bad)}

/* ---------- panel ---------- */
async function loadFinancePanel(){const N=$('finNav');N.innerHTML=excelBookMenuHTML();
  $('finMain').innerHTML='<div class="empty">در حال بارگذاری…</div>';try{await loadFinanceCatalog(true);await renderFinanceSection()}catch(e){$('finMain').innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
/* the chosen section of the finance page */
async function drawFinanceSection(){
  document.querySelectorAll('[data-fsec]').forEach(b=>b.setAttribute('aria-current',b.dataset.fsec===FIN.sec));const M=$('finMain'),s=FIN.sec;
  const head=t=>`<div class="qhead"><h2>${esc(t)}</h2></div><div class="msg" id="finMsg"></div>`;M.innerHTML=head(getExcelSectionName(s))+'<div id="finB"><div class="empty">در حال بارگذاری…</div></div>';
  try{await (FREND[s]||(()=>{}))($('finB'))}catch(e){$('finB').innerHTML=`<div class="empty">${esc(e.message)}</div>`}}

function renderFinanceSection(){
  if(FIN.due7)DM4.chq=true;
  if(FIN.sec!=='rcv')DM4.chq=false;
  try{renderFinanceSideMenu()}catch(e){}
  return drawFinanceSection()}
const FREND={};
/* dashboard */
FREND.dash=async B=>{const [y,m]=jYM(),months=[];for(let i=5;i>=0;i--){let yy=y,mm=m-i;while(mm<1){mm+=12;yy--}months.push(jalaliMonthRange(yy,mm))}
  const j=await api('finDash',{months:months.map(x=>({k:x.k,from:x.from,to:x.to}))}),g=k=>(j.pl.find(x=>x.g===k)||{}).v||0,inc=g('4'),cost=-(g('5')+g('6')),cashB=j.balances.reduce((a,b)=>a+b.b,0);
  const mx=Math.max(1,...j.months.map(x=>Math.max(x.inc,x.exp)));
  B.innerHTML=`<div class="kpis fk"><div class="kpi"><b>${formatAccountingAmount(cashB)}</b><span>موجودی صندوق، بانک و کارتخوان</span></div><div class="kpi"><b>${formatAccountingAmount(j.ar)}</b><span>طلب از بیماران</span></div><div class="kpi"><b>${formatAccountingAmount(j.docPay)}</b><span>بدهی سهم پزشکان و همکاران</span></div>
    <div class="kpi"><b>${formatAccountingAmount(inc-cost)}</b><span>سود ۳۰ روز اخیر (درآمد ${formatAccountingAmount(inc)} − هزینه ${formatAccountingAmount(cost)})</span></div><div class="kpi"><b>${formatAccountingAmount(j.chqIn.s)}</b><span>${fa(j.chqIn.n)} چک دریافتنی تا ۷ روز آینده</span></div><div class="kpi"><b>${formatAccountingAmount(j.chqOut.s)}</b><span>${fa(j.chqOut.n)} چک پرداختنی تا ۷ روز آینده</span></div></div>
    <div class="fcols"><section class="card"><h3>درآمد و هزینه‌ی ۶ ماه اخیر</h3><div class="fbars">${j.months.map((x,i)=>`<div class="fbr"><span>${esc(months[i].l)}</span><div><i class="in" style="width:${Math.round(x.inc*100/mx)}%"></i><i class="ex" style="width:${Math.round(x.exp*100/mx)}%"></i></div><small>${formatAccountingAmount(x.inc)} / ${formatAccountingAmount(x.exp)}</small></div>`).join('')}</div><p class="note"><i class="lg in"></i> درآمد خالص <i class="lg ex"></i> هزینه</p>
      ${financeTableHtml('fdM','درآمد و هزینه‌ی ماهانه',[{k:'l',l:'ماه'},{k:'inc',l:'درآمد',t:'m'},{k:'exp',l:'هزینه',t:'m'},{k:'p',l:'سود',t:'m'}],j.months.map((x,i)=>({l:months[i].l,inc:x.inc,exp:x.exp,p:x.inc-x.exp})),{sum:['inc','exp','p']})}</section>
    <section class="card">${financeTableHtml('fdB','موجودی حساب‌های نقد و بانک',[{k:'name',l:'حساب'},{k:'acc',l:'کد'},{k:'b',l:'مانده',t:'m'}],j.balances,{sum:['b']})}</section></div>`};
