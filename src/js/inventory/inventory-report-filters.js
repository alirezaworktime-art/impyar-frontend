/* ---------- inv2: inventory v2 — receipts with supplier / invoice / price / date, returns, waste, stock count, purchase orders, reports ---------- */
const I2T={in:'ورود (خرید)',out:'خروج',adj:'اصلاح / شمارش',use:'مصرف در جراحی',ret:'برگشت به تأمین‌کننده',waste:'ضایعات'};
const I2G={fix:'فیکسچر (ایمپلنت)',hc:'هیلینگ و کاور',mem:'ممبران و تگ',graft:'پیوند استخوان',sut:'نخ بخیه',oth:'سایر مواد'};
const I2BG={ir:'ایرانی',ko:'کره‌ای',it:'ایتالیایی',sw:'سوئیسی','?':'برند نامشخص','':'—',rt:'Root'};
const I2PST={open:'باز',partial:'دریافت ناقص',received:'دریافت کامل',cancel:'لغو شده'};
const INV2={rep:'stock',per:null,f:{},fs:{},p:{},res:null,busy:false,cnt:{},cntQ:'',cntK:'',po:null,recv:null,mode:'',pick:false};
const canReadInventoryReports=()=>['inventory','manager','accountant'].includes(ROLE);
const canEditInventory=()=>ROLE==='inventory';
const getSupplierName=id=>((INV.sups||[]).find(s=>s.id===id)||{}).name||'';
const getStockItemLabel=it=>it?stockItemLabel(it):'قلم حذف‌شده';
const cleanReportFileName=s=>String(s||'report').replace(/[\\/:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim();
const formatPercentOrBlank=v=>v===null||v===undefined||v===''?'':faD(String(Math.round(Number(v)*10)/10))+'٪';
/* ---- dates: Jalali presets (week starts Saturday) ---- */
const I2PRE=[['t','امروز'],['y','دیروز'],['w','این هفته'],['pw','هفته‌ی قبل'],['m','این ماه'],['pm','ماه قبل'],['q3','سه ماه اخیر'],['q6','شش ماه اخیر'],['yr','امسال'],['py','سال قبل']];
function inventoryDateRange(k){const td=tDay(),[y,m]=jYM(),wd=(new Date(td+'T12:00:00Z').getUTCDay()+1)%7,ws=dAdd(td,-wd);
  if(k==='t')return {from:td,to:td};if(k==='y'){const d=dAdd(td,-1);return {from:d,to:d}}if(k==='w')return {from:ws,to:td};if(k==='pw')return {from:dAdd(ws,-7),to:dAdd(ws,-1)};
  if(k==='m')return {from:jalaliMonthRange(y,m).from,to:td};if(k==='pm'){const r=m===1?jalaliMonthRange(y-1,12):jalaliMonthRange(y,m-1);return {from:r.from,to:r.to}}
  if(k==='q3')return {from:dAdd(td,-89),to:td};if(k==='q6')return {from:dAdd(td,-181),to:td};if(k==='yr')return {from:parseJalaliDate(`${y}/1/1`),to:td};
  if(k==='py')return {from:parseJalaliDate(`${y-1}/1/1`),to:dAdd(parseJalaliDate(`${y}/1/1`),-1)};return null}
function jalaliMonthsBetween(from,to){const out=[];let [y,m]=toEn(jDay(from)).split('/').map(Number);for(let k=0;k<60;k++){const r=jalaliMonthRange(y,m);if(r.from>to)break;out.push({k:r.k,from:r.from<from?from:r.from,to:r.to>to?to:r.to,l:r.l});m++;if(m>12){m=1;y++}}return out}
const getJalaliMonthKey=d=>{const [y,m]=toEn(jDay(d)).split('/');return y+'-'+m};
const formatJalaliMonthKey=k=>{const [y,m]=k.split('-').map(Number);return FMON[m-1]+' '+fa(y).replace(/٬/g,'')};
/* ---- report catalogue ---- */
const I2F=['item','kind','b','sys','d','l'];
const I2R=[
 ['موجودی',[['stock','موجودی فعلی','none',I2F],['asof','موجودی در تاریخ','asof',I2F],['kardex','کاردکس قلم','r',['item']],['low','زیر حد سفارش و تمام‌شده','none',I2F],['stale','اقلام راکد / کم‌گردش','none',I2F,['n','mode']],['age','سن موجودی (FIFO)','none',I2F]]],
 ['گردش',[['flow','گردش دوره (همه‌ی اقلام)','r',I2F],['daily','گردش روزانه','r',I2F.concat(['type','by'])],['monthly','روند مصرف ماهانه','r',I2F],['users','فعالیت کاربران انبار','r',I2F.concat(['type','by'])]]],
 ['خرید',[['buy','خرید','r',I2F.concat(['sup','by'])],['bysup','خرید به تفکیک تأمین‌کننده','r',I2F.concat(['sup'])],['price','تغییر قیمت خرید و مقایسه‌ی تأمین‌کننده‌ها','r',I2F.concat(['sup'])],['suggest','پیشنهاد خرید','none',I2F,['n','cover']],['bud','بودجه‌ی خرید در برابر خرید واقعی','r',I2F],['po','سفارش‌های خرید باز و دیرکرد','r',['sup']],['po3','تطبیق سه‌طرفه (سفارش، رسید، فاکتور)','r',I2F.concat(['sup'])],['lead','زمان تحویل و خوش‌قولی تأمین‌کننده','r',['sup']]]],
 ['مصرف',[['bypat','مصرف به تفکیک بیمار','r',I2F.concat(['doc'])],['bybrand','مصرف به تفکیک برند / سیستم / سایز','r',I2F,['g']],['bydoc','مصرف به تفکیک پزشک','r',I2F.concat(['doc'])],['pers','مصرف به ازای هر جراحی (پزشک)','r',I2F.concat(['doc'])],['abc','ABC (پارتو)','r',I2F],['margin','هزینه‌ی مواد و سود هر بیمار','r',I2F.concat(['doc']),['mg']],['fore','پیش‌بینی نیاز از نوبت‌های جراحی','none',[],['n']],['pva','طرح در برابر مصرف واقعی','r',['doc']]]],
 ['کنترل و حسابرسی',[['value','ارزش انبار و بهای مصرف (حسابداری)','r',I2F],['kpi','داشبورد شاخص‌ها','r',I2F],['count','اختلاف شمارش و انبارگردانی','r',I2F],['waste','ضایعات و برگشت از خرید','r',I2F.concat(['sup'])],['recon','تطبیق جراحی و انبار','r',['doc']],['so','تمام‌شدن هنگام جراحی','r',I2F.concat(['doc'])],['fail','نرخ شکست ایمپلنت','r',['b','doc','sup'],['fg']]]]];
const I2D={};I2R.forEach(([g,L])=>L.forEach(([k,t,rg,f,p])=>{I2D[k]={k,t,g,rg,f,p:p||[]}}));
/* ---- filter bar ---- */
function selectOptionsHtml(list,sel,all){return `<option value="">${esc(all||'همه')}</option>`+list.map(([v,l])=>`<option value="${esc(v)}"${String(v)===String(sel)?' selected':''}>${esc(l)}</option>`).join('')}
const listUniqueSortedValues=a=>[...new Set(a.filter(Boolean).map(x=>String(x).trim()))].sort((x,y)=>parseFloat(x)-parseFloat(y)||x.localeCompare(y,'fa'));
function inventoryFilterHtml(d){const f=INV2.f,p=INV2.p,it=INV.items||[],H=[];
  if(d.rg==='r'||d.rg==='asof'){const r=INV2.per;H.push(`<div class="i2dates">${d.rg==='r'?`<label class="f">از<input id="i2From" inputmode="numeric" value="${esc(jDay(r.from))}"></label>`:''}<label class="f">${d.rg==='asof'?'در تاریخ (پایان روز)':'تا'}<input id="i2To" inputmode="numeric" value="${esc(jDay(r.to))}"></label>
    <span class="chips">${I2PRE.map(([k,l])=>`<button type="button" class="chip" data-i2pre="${k}" aria-pressed="${INV2.pk===k}">${l}</button>`).join('')}<button type="button" class="chip" data-i2pre="c" aria-pressed="${INV2.pk==='c'}">دلخواه از / تا</button></span></div>`)}
  const S=[];
  if(d.f.includes('item'))S.push(`<label class="f i2wide">قلم<select id="i2f_item">${selectOptionsHtml(it.slice().sort((a,b)=>getStockItemLabel(a).localeCompare(getStockItemLabel(b),'fa')).map(i=>[i.id,getStockItemLabel(i)]),f.item,d.k==='kardex'?'— یک قلم را انتخاب کنید —':'همه‌ی اقلام')}</select></label>`);
  if(d.f.includes('kind'))S.push(`<label class="f">گروه / نوع<select id="i2f_kind">${selectOptionsHtml([['fix','فیکسچر'],['hc','هیلینگ و کاور'],['heal','هیلینگ'],['cover','کاور'],['other','مواد مصرفی']],f.kind)}</select></label>`);
  if(d.f.includes('b'))S.push(`<label class="f">برند<select id="i2f_b">${selectOptionsHtml(listUniqueSortedValues(it.map(i=>i.b)).map(x=>[x,x]),f.b)}</select></label>`);
  if(d.f.includes('sys'))S.push(`<label class="f">سیستم<select id="i2f_sys">${selectOptionsHtml(listUniqueSortedValues(it.map(i=>i.sys)).map(x=>[x,x]),f.sys)}</select></label>`);
  if(d.f.includes('d'))S.push(`<label class="f">قطر / سایز<select id="i2f_d">${selectOptionsHtml(listUniqueSortedValues(it.map(i=>i.d)).map(x=>[x,x]),f.d)}</select></label>`);
  if(d.f.includes('l'))S.push(`<label class="f">طول<select id="i2f_l">${selectOptionsHtml(listUniqueSortedValues(it.map(i=>i.l)).map(x=>[x,x]),f.l)}</select></label>`);
  if(d.f.includes('sup'))S.push(`<label class="f">تأمین‌کننده<select id="i2f_sup">${selectOptionsHtml((INV.sups||[]).map(s=>[s.id,s.name]),f.sup)}</select></label>`);
  if(d.f.includes('doc'))S.push(`<label class="f">پزشک<input id="i2f_doc" list="i2dlDoc" value="${esc(f.doc||'')}" placeholder="همه"></label>`);
  if(d.f.includes('by'))S.push(`<label class="f">کاربر ثبت‌کننده<input id="i2f_by" list="i2dlBy" value="${esc(f.by||'')}" placeholder="همه"></label>`);
  if(d.f.includes('type'))S.push(`<label class="f">نوع حرکت<select id="i2f_type">${selectOptionsHtml(Object.entries(I2T),f.type)}</select></label>`);
  if(d.p.includes('n'))S.push(`<label class="f">${d.k==='fore'?'نوبت‌های چند روز آینده':d.k==='stale'?'بدون حرکت در چند روز':'میانگین مصرف چند روز اخیر'}<input id="i2p_n" inputmode="numeric" value="${esc(faD(p.n||(d.k==='fore'?30:90)))}"></label>`);
  if(d.p.includes('cover'))S.push(`<label class="f">موجودی برای چند روز<input id="i2p_cover" inputmode="numeric" value="${esc(faD(p.cover||60))}"></label>`);
  if(d.p.includes('mode'))S.push(`<label class="f">معیار<select id="i2p_mode">${[['use','بدون مصرف'],['any','بدون هیچ حرکتی']].map(([v,l])=>`<option value="${v}"${(p.mode||'use')===v?' selected':''}>${l}</option>`).join('')}</select></label>`);
  if(d.p.includes('g'))S.push(`<label class="f">تفکیک<select id="i2p_g">${[['b','برند'],['sys','سیستم'],['size','سایز']].map(([v,l])=>`<option value="${v}"${(p.g||'b')===v?' selected':''}>${l}</option>`).join('')}</select></label>`);
  if(d.p.includes('fg'))S.push(`<label class="f">تفکیک<select id="i2p_fg">${[['b','برند'],['sys','سیستم'],['size','قطر و طول'],['doc','پزشک'],['sup','تأمین‌کننده']].map(([v,l])=>`<option value="${v}"${(p.fg||'b')===v?' selected':''}>${l}</option>`).join('')}</select></label>`);
  if(d.p.includes('mg'))S.push(`<label class="f">تفکیک<select id="i2p_mg">${[['pat','بیمار'],['bg','برند'],['doc','پزشک'],['mon','ماه']].map(([v,l])=>`<option value="${v}"${(p.mg||'pat')===v?' selected':''}>${l}</option>`).join('')}</select></label>`);
  const docs=listUniqueSortedValues((INV.moves||[]).filter(m=>m.type==='use').map(m=>m.by)),bys=listUniqueSortedValues((INV.moves||[]).map(m=>m.by));
  return H.join('')+(S.length?`<div class="fields i2flt">${S.join('')}</div>`:'')+`<datalist id="i2dlDoc">${docs.map(x=>`<option value="${esc(x)}">`).join('')}</datalist><datalist id="i2dlBy">${bys.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`+
    `<div class="btns i2go"><button class="btn" type="button" id="i2Go">نمایش گزارش</button><span class="i2x"><button type="button" class="btn ghost sm" data-i2x="x">⬇ اکسل</button><button type="button" class="btn ghost sm" data-i2x="pdf">📄 PDF</button><button type="button" class="btn ghost sm" data-i2x="p">🖨 چاپ</button></span></div>`}
function readInventoryFilter(){const d=I2D[INV2.rep],g=id=>{const e=$(id);return e?String(e.value).trim():undefined},f={};
  ['item','kind','b','sys','d','l','sup','doc','by','type'].forEach(k=>{const v=g('i2f_'+k);if(v!==undefined)f[k]=v});INV2.f=Object.assign(INV2.f,f);
  const p=INV2.p;[['n'],['cover']].forEach(([k])=>{const v=g('i2p_'+k);if(v!==undefined)p[k]=num(v)||''});['mode','g','fg','mg'].forEach(k=>{const v=g('i2p_'+k);if(v!==undefined)p[k]=v});
  if($('i2To')){const t=parseJalaliDate($('i2To').value),fr=$('i2From')?parseJalaliDate($('i2From').value):INV2.per.from;if(!t||!fr)return 'تاریخ را درست بنویسید (مثل ۱۴۰۵/۰۸/۰۱).';if(d.rg==='r'&&fr>t)return 'تاریخ «از» بعد از «تا» است.';INV2.per={from:d.rg==='r'?fr:INV2.per.from,to:t}}
  return ''}
function inventoryFilterSummary(){const d=I2D[INV2.rep],f=INV2.f,L=[],it=k=>(INV.items||[]).find(i=>i.id===k);
  if(d.f.includes('item')&&f.item)L.push('قلم: '+getStockItemLabel(it(f.item)));if(d.f.includes('kind')&&f.kind)L.push('گروه: '+({fix:'فیکسچر',hc:'هیلینگ و کاور',heal:'هیلینگ',cover:'کاور',other:'مواد مصرفی'}[f.kind]||f.kind));
  [['b','برند'],['sys','سیستم'],['d','قطر / سایز'],['l','طول'],['doc','پزشک'],['by','کاربر']].forEach(([k,l])=>{if(d.f.includes(k)&&f[k])L.push(l+': '+f[k])});
  if(d.f.includes('sup')&&f.sup)L.push('تأمین‌کننده: '+getSupplierName(f.sup));if(d.f.includes('type')&&f.type)L.push('نوع حرکت: '+I2T[f.type]);return L.join(' · ')||'بدون فیلتر'}
function inventoryRangeText(j){const d=I2D[INV2.rep];if(d.rg==='asof')return 'در تاریخ '+jDay(j?j.to:INV2.per.to)+' (پایان روز)';if(d.rg==='none')return 'وضعیت '+(d.k==='fore'?'نوبت‌های '+fa((j&&j.n)||INV2.p.n||30)+' روز آینده':'امروز ')+jDay(tDay());return 'از '+jDay(j?j.from:INV2.per.from)+' تا '+jDay(j?j.to:INV2.per.to)}
