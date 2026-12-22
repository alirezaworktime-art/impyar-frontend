/* load-time work queue: every script queues its load-time calls with __onReady(fn); js/core/run-ready-queue.js runs them in order after the last script, when every function and table is there */var __ready=[];function __onReady(f){__ready.push(f)}

/* perf1: cached Intl formatters */
(function(){for(const K of ['DateTimeFormat','NumberFormat']){const D=Intl[K],C=new Map();const W=function(l,o){const k=JSON.stringify([l,o]);let f=C.get(k);if(!f){f=new D(l,o);C.set(k,f)}return f};W.prototype=D.prototype;W.supportedLocalesOf=D.supportedLocalesOf.bind(D);Intl[K]=W}})();
/* ---------- model ---------- */
const BRANDS=[{k:'ir',n:'ایرانی'},{k:'ko',n:'کره‌ای'},{k:'it',n:'ایتالیایی'},{k:'sw',n:'سوئیسی'},{k:'rt',n:'Root'}];
const buildBrandMap=f=>Object.fromEntries(BRANDS.map(b=>[b.k,f?f(b.k):0]));
/* kinds: teeth (Palmer chart; optional cnt:'jaws' (تعداد کل) / cnt:'jaw' (Full EXT): per-jaw count that REPLACES and locks manual tooth selection in that jaw; optional groups = extra chips)
          chips · items (sub-items each with its own price: chips per side, or a count select) · none
   price: unit (qty × price) · flat · brandUnit (qty × brand price) · implantBrand (implants × implant brand price) · items */
const M11_OVD=0;   /* default overdenture prosthesis price per jaw */
/* the treatment sections. Two things are set later in the page load, not here:
   SEC.anes.items (js/plan/plan-calc-payment-mode.js) — the first empty form is built before it, without these items;
   the order of «پایه پونتیک» and «ایمپلنت ساب‌پریوستئال» (js/plan/full-arch-implant-kinds.js) */
const SECTIONS=[
 {id:'ext',t:'کشیدن دندان',kind:'teeth',n:8,price:'unit',cnt:'jaw',jmax:16},
 {id:'imp',t:'پایه ایمپلنت',kind:'teeth',n:7,price:'brandUnit',cnt:'jaws',jmax:14,text:'توضیحات'},
 {id:'gbr',t:'جراحی GBR',kind:'teeth',n:7,price:'unit',cnt:'jaws',jmax:14,both:true},
 {id:'sin',t:'سینوس لیفت',kind:'items',price:'items',two:true,items:[{k:'o',l:'سینوس باز',type:'chips',o:['چپ','راست'],pk:'sin_o'},{k:'c',l:'سینوس بسته',type:'chips',o:['چپ','راست'],pk:'sin_c'}],excl:{'o:راست':'c:راست','c:راست':'o:راست','o:چپ':'c:چپ','c:چپ':'o:چپ'}},
 {id:'alv',t:'آلوئولوپلاستی',kind:'quad',price:'unit',ul:'هر Q'},
 {id:'pon',t:'پایه پونتیک',kind:'teeth',n:7,price:'unit',cnt:'jaws',jmax:14},
 {id:'surg',t:'جراحی دندان نهفته',kind:'items',price:'items',two:true,items:[{k:'c',l:'جراحی نیش نهفته',type:'quad',pk:'surg_c',ul:'هر دندان',tn:7},{k:'w',l:'جراحی عقل نهفته',type:'quad',pk:'surg_w',ul:'هر دندان'}]},
 {id:'sub',t:'ایمپلنت ساب‌پریوستئال',kind:'teeth',n:7,price:'unit',cnt:'jaws',jmax:14},
 {id:'aox',t:'All on X',sgt:7,kind:'chips',groups:[{l:'فک بالا',o:['4','5','6','7','8'],single:true},{l:'فک پایین',o:['4','5','6','7','8'],single:true}],price:'aox',prosJaw:true,def:'',
   xp:[{k:'cb',pk:'aox_cb',l:'All on X · هر پایه پلاس (ایتالیایی)'},{k:'mz',pk:'aox_z',l:'All on X · هر پایه زایگوما'},{k:'mt',pk:'aox_t',l:'All on X · هر پایه تریگوئید'},{k:'mn',pk:'aox_n',l:'All on X · هر پایه نازال'}]},
 {id:'vip',t:'جراحی VIP / GBR',kind:'items',price:'items',two:true,items:[{k:'cgf',l:'CGF',type:'quad',qn:8,pk:'vip_cgf',ul:'هر عدد'},{k:'mem',l:'ممبران و تگ',type:'quad',qn:8,pk:'vip_mem',ul:'هر عدد'}]},
 {id:'crw',t:'فقط روکش',kind:'teeth',n:7,price:'unit',cnt:'jaws',jmax:14,pros:true},
 {id:'ram',t:'پیوند استخوان بلاک راموس',kind:'teeth',n:7,price:'unit',cnt:'jaws',jmax:14},
 {id:'ovd',t:'اوردنچر',sgt:7,kind:'chips',groups:[{l:'فک بالا، تعداد پایه',o:['2','3','4','5'],single:true},{l:'فک پایین، تعداد پایه',o:['2','3','4','5'],single:true}],price:'implantBrand',prosJaw:true,def:String(M11_OVD)},
 {id:'fgg',t:'FGG و وستیبولوپلاستی',kind:'chips',groups:[{l:'فک بالا',o:['⅓ خلف راست','⅓ قدام','⅓ خلف چپ']},{l:'فک پایین',o:['⅓ خلف راست','⅓ قدام','⅓ خلف چپ']}],text:'زمان',price:'unit'},
 {id:'tmp',t:'روکش موقت',kind:'teeth',n:7,cnt:'jaws',jmax:14,groups:[{l:'نوع',o:['دنچر','Essix','PMMA']},{l:'Essix — فک',o:['بالا','پایین']},{l:'دنچر — فک',o:['بالا','پایین']}],price:'unit',pros:false},
 {id:'cbct',t:'CT scan',kind:'quad',items:[{k:'z',l:'CBCT زایگوما، تریگوئید و نازال',type:'toggle'},{k:'zs',l:'CBCT ساب‌پریوستئال',type:'toggle'}]},
 {id:'cons',t:'رضایت‌نامه',kind:'chips',groups:[{o:['نزدیک به عصب','دندان سالم']}]},
 {id:'anes',t:'بیهوشی / سدیشن',kind:'none',text:'مدت',price:'flat'}
];
const SEC=Object.fromEntries(SECTIONS.map(x=>[x.id,x]));
const DEFAULT_SET={recipient:'',clinic:"کلینیک نمونه",doctor:'',phone:'',prices:{}};
let SET={...DEFAULT_SET};
const FA_NF=new Intl.NumberFormat('fa-IR');const fa=n=>FA_NF.format(Math.round(n));
const toEn=s=>String(s||'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const num=s=>Number(toEn(s).replace(/[^\d]/g,''))||0;
const fmtInput=v=>{const n=num(v);return n?n.toLocaleString('en-US'):''};
const faD=s=>String(s??'').replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const JFMT=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{year:'numeric',month:'2-digit',day:'2-digit'}),JMEMO=new Map();
function jalali(d){const k=d.getFullYear()*10000+d.getMonth()*100+d.getDate(),c=k===k?JMEMO.get(k):null;if(c)return {dash:c.dash,slash:c.slash};const p={};JFMT.formatToParts(d).forEach(x=>p[x.type]=x.value);const r={dash:`${p.year}-${p.month}-${p.day}`,slash:`${p.year}/${p.month}/${p.day}`};if(k===k){if(JMEMO.size>20000)JMEMO.clear();JMEMO.set(k,r)}return {dash:r.dash,slash:r.slash}}
/* the treatment sections of an empty form, at the prices of the settings (the first form, built while the page loads, comes straight from here) */
function blankSectionsFromPrices(){const s={},P=(SET&&SET.prices)||{};SECTIONS.forEach(x=>{const t=P[x.id]||{},bp=t.bp||{},ip={};
    (x.items||[]).concat(x.xp||[]).forEach(it=>ip[it.k]=fmtInput((P[it.pk]||{}).price||it.def||(it.k==='cb'||it.k==='lb'?((P.imp||{}).bp||{}).it:'')));
    s[x.id]={sel:{},text:'',price:fmtInput(t.price||x.def),bp:buildBrandMap(k=>fmtInput(bp[k]||'')),cnt:'',jc:{U:'',L:''},ip,isel:{},icnt:{},sp:[]}});
  return s}

function blankSections(){const S=blankSectionsFromPrices();
  /* every new form uses the «موارد خاص» brand rule */
  try{S.imp.ip.m43='1'}catch(e){}
  /* every new form uses the temporary-prosthesis tariffs */
  M43D.mark(S);
  /* the zygoma / nasal / pterygoid tariffs travel in the plan */
  try{['z','n','t'].forEach(k=>{S.imp.ip['sp'+k]=getDefaultSpecialImplantPrice(k)})}catch(e){}
  return S}
