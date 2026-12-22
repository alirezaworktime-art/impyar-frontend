/* ---------- arc6: paper (archive) file editor — every treatment with its own sessions (date, doctor, teeth / count, tariff, suture),
   levels ۱/۲/۳, uncovering on the right list and «بستن هیلینگ» on the left, panels stay open, discount (clinic + doctor share),
   earlier payments with method (cash / card-to-card / POS / cheque), «حساب تسویه است» / «مانده‌ی بدهی طبق پرونده», paper file number,
   duplicate warnings, no silent change of the total; PDF of a paper file; dated payments in «مالی بیماران» ---------- */
/* tariff key of level ۲ / ۳ of a treatment; an empty level tariff = the base tariff */
const treatmentLevelTariffKey = k => 'lv_' + k.replace(/[23]$/, d => d === '2' ? 'b' : 'c'); /* the server keeps price keys of letters only */
const A6CAT=[
 {k:'ext',t:'کشیدن دندان ۱',s:'R',m:'t',p:()=>getTariffPrice('ext'),g:'extg'},{k:'ext2',t:'کشیدن دندان ۲',s:'R',g:'extg',m:'t',p:()=>getTariffPrice(treatmentLevelTariffKey('ext2'))||getTariffPrice('ext')},{k:'ext3',t:'کشیدن دندان ۳',s:'R',g:'extg',m:'t',p:()=>getTariffPrice(treatmentLevelTariffKey('ext3'))||getTariffPrice('ext')},   /* group key extg ≠ treatment key ext */
 {k:'imp',t:'پایه ایمپلنت',s:'R',m:'t',p:l=>getImplantBrandPrice(l&&l.b)},
 {k:'ifail',t:'فیلد شدن ایمپلنت',s:'R',m:'t',p:()=>0},
 {k:'gbr1',t:'جراحی GBR ۱',s:'R',g:'gbr',m:'n',p:()=>getTariffPrice('gbr')},{k:'gbr2',t:'جراحی GBR ۲',s:'R',g:'gbr',m:'n',p:()=>getTariffPrice(treatmentLevelTariffKey('gbr2'))||getTariffPrice('gbr')},{k:'gbr3',t:'جراحی GBR ۳',s:'R',g:'gbr',m:'n',p:()=>getTariffPrice(treatmentLevelTariffKey('gbr3'))||getTariffPrice('gbr')},{k:'gbr4',t:'جراحی GBR*',s:'R',g:'gbr',m:'n',p:()=>getTariffPrice('gbr')},
 {k:'sino1',t:'سینوس لیفت باز ۱',s:'R',g:'sin',m:'n',p:()=>getTariffPrice('sin_o')},{k:'sino2',t:'سینوس لیفت باز ۲',s:'R',g:'sin',m:'n',p:()=>getTariffPrice(treatmentLevelTariffKey('sino2'))||getTariffPrice('sin_o')},
 {k:'sinc1',t:'سینوس لیفت بسته ۱',s:'R',g:'sin',m:'n',p:()=>getTariffPrice('sin_c')},{k:'sinc2',t:'سینوس لیفت بسته ۲',s:'R',g:'sin',m:'n',p:()=>getTariffPrice(treatmentLevelTariffKey('sinc2'))||getTariffPrice('sin_c')},
 {k:'alv1',t:'آلوئولوپلاستی ۱',s:'R',g:'alv',m:'n',p:()=>getTariffPrice('alv')},{k:'alv2',t:'آلوئولوپلاستی ۲',s:'R',g:'alv',m:'n',p:()=>getTariffPrice(treatmentLevelTariffKey('alv2'))||getTariffPrice('alv')},{k:'alv3',t:'آلوئولوپلاستی ۳',s:'R',g:'alv',m:'n',p:()=>getTariffPrice(treatmentLevelTariffKey('alv3'))||getTariffPrice('alv')},
 {k:'hard1',t:'جراحی نسج سخت ۱',s:'R',g:'hard',m:'n',p:()=>getTariffPrice('hard'),hid:1},{k:'hard2',t:'جراحی نسج سخت ۲',s:'R',g:'hard',m:'n',p:()=>getTariffPrice(treatmentLevelTariffKey('hard2'))||getTariffPrice('hard'),hid:1},{k:'hard3',t:'جراحی نسج سخت ۳',s:'R',g:'hard',m:'n',p:()=>getTariffPrice(treatmentLevelTariffKey('hard3'))||getTariffPrice('hard'),hid:1},   /* no longer offered; old lines still open */
 {k:'tn1',t:'جراحی دندان نهفته ۱',s:'R',g:'tn',m:'n',p:()=>getTariffPrice('surg_w')||getTariffPrice('surg_c')},{k:'tn2',t:'جراحی دندان نهفته ۲',s:'R',g:'tn',m:'n',p:()=>getTariffPrice(treatmentLevelTariffKey('tn2'))||getTariffPrice('surg_w')||getTariffPrice('surg_c')},{k:'tn3',t:'جراحی دندان نهفته ۳',s:'R',g:'tn',m:'n',p:()=>getTariffPrice(treatmentLevelTariffKey('tn3'))||getTariffPrice('surg_w')||getTariffPrice('surg_c')},
 {k:'pon',t:'پایه پونتیک',s:'R',m:'t',p:()=>getTariffPrice('pon')},
 {k:'sgd',t:'سرجیکال گاید',s:'R',m:'t',p:()=>getTariffPrice('arc_sgd')},
 {k:'sub',t:'ایمپلنت ساب‌پریوستئال',s:'R',m:'t',p:()=>getTariffPrice('sub')},
 {k:'aox',t:'All on X',s:'R',m:'t',u:'پایه',p:()=>getTariffPrice('aox')||0},
 {k:'vip',t:'جراحی VIP / GBR',s:'R',m:'n',p:()=>getTariffPrice('vip_cgf')},
 {k:'ram',t:'پیوند استخوان بلاک راموس',s:'R',m:'t',p:()=>getTariffPrice('ram')},
 {k:'ovd',t:'اوردنچر',s:'R',m:'t',u:'فک',p:()=>getTariffPrice('ovd')||M11_OVD},
 {k:'unc',t:'آنکاوری',s:'R',m:'n',p:()=>getTariffPrice('arc_unc')||0},
 {k:'heal',t:'بستن هیلینگ',s:'R',m:'n',p:()=>0},{k:'heal2',t:'بستن هیلینگ مجدد',s:'R',m:'n',p:()=>0},
 {k:'pros',t:'مراحل پروتز',s:'L',m:'n',p:l=>getProsthesisStepDefaultPrice(l)},
 {k:'crw',t:'فقط روکش',s:'L',m:'t',p:()=>getTariffPrice('crw')},
 {k:'fgg',t:'FGG و وستیبولوپلاستی',s:'L',m:'n',p:()=>getTariffPrice('fgg')},
 {k:'tmp',t:'روکش موقت PMMA',s:'L',m:'t',p:()=>getTariffPrice('tmp')},
 {k:'esx',t:'روکش موقت Essix',s:'L',m:'n',u:'فک',p:()=>getTariffPrice('tmp_es')},{k:'dnt',t:'روکش موقت دنچر',s:'L',m:'n',u:'فک',p:()=>getTariffPrice('tmp_dn')},
 {k:'cbct',t:'CT scan',s:'L',m:'n',p:()=>getTariffPrice('cbct')},
 {k:'anes',t:'زمان بیهوشی',s:'L',m:'n',p:()=>getTariffPrice('anes')},
 {k:'oth',t:'سایر درمان‌ها',s:'L',m:'n',p:()=>0},
 {k:'reimp',t:'ایمپلنت مجدد',s:'X',m:'t',p:()=>0}];
const A6G={gbr:'جراحی GBR',sin:'سینوس لیفت',alv:'آلوئولوپلاستی',hard:'جراحی نسج سخت',tn:'جراحی دندان نهفته',extg:'کشیدن دندان'};
const A6C_LAST=['heal','oth','ext2','ext3','sgd','gbr4','reimp','pros','heal2','ifail','esx','dnt'];   /* A6C keeps its key order: these keys come last */
const A6C=Object.fromEntries([...A6CAT].sort((a,b)=>A6C_LAST.indexOf(a.k)-A6C_LAST.indexOf(b.k)).map(x=>[x.k,x]));
const A6SOLO={imp:1,aox:1,ovd:1,sub:1,reimp:1};
const A6M={cash:'نقد',xfer:'کارت به کارت',pos:'کارتخوان',chq:'چک'};
const A6SUT={no:'بخیه ندارد',abs:'بخیه‌ی جذبی',non:'بخیه‌ی غیرجذبی'};
const getTariffPrice=k=>{const P=(SET&&SET.prices)||{};return num((P[k]||{}).price)};
const getImplantBrandPrice=b=>{const P=((SET&&SET.prices)||{}).imp||{},g=b?getBrandPriceGroup(b):'ko';return num((P.bp||{})[g]||(P.bp||{}).ko)};
let A6=null,A6D=null,A6PD='',A6PDV='';
const createPaperFileItemId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const timestampToDay=at=>at?tDay(new Date(at)):'';/* arc8: a text date */
const paperFileLineLabel=l=>l.k==='pros'||(l.k==='imp'&&+l.ri>0)?paperProsthesisStepLabel(l):l.k==='oth'?(l.txt||'سایر'):(A6C[l.k]||{}).t||l.k;
const getLineBaseAmount=l=>num(l.n)*num(l.price);
function loadPaperFileDoctors(){if(A6D)return Promise.resolve(A6D);return api('arc6Meta').then(j=>{A6D=(j.docs||[]).filter(Boolean);return A6D}).catch(()=>{A6D=null;return paperFileDoctorNames()})}
function paperFileDoctorOptions(cur) { const L = [], seen = new Set(), add = d => { d = String(d || '').trim(); const k = normalizeDoctorName(d); if (!d || seen.has(k)) return; seen.add(k); L.push(d) };
  (A6D || []).forEach(add); paperFileDoctorNames().forEach(add); add(ARC_DOC); if (cur && !L.includes(cur)) L.push(cur); return L }
