/* ---------- arc6: paper (archive) file editor — every treatment with its own sessions (date, doctor, teeth / count, tariff, suture),
   levels ۱/۲/۳, uncovering on the right list and «بستن هیلینگ» on the left, panels stay open, discount (clinic + doctor share),
   earlier payments with method (cash / card-to-card / POS / cheque), «حساب تسویه است» / «مانده‌ی بدهی طبق پرونده», paper file number,
   duplicate warnings, no silent change of the total; PDF of a paper file; dated payments in «مالی بیماران» ---------- */
const A6CAT=[
 {k:'ext',t:'کشیدن دندان',s:'R',m:'t',p:()=>A6P('ext')},
 {k:'imp',t:'پایه ایمپلنت',s:'R',m:'t',p:l=>A6PB(l&&l.b)},
 {k:'gbr1',t:'جراحی GBR ۱',s:'R',g:'gbr',m:'n',p:()=>A6P('gbr')},{k:'gbr2',t:'جراحی GBR ۲',s:'R',g:'gbr',m:'n',p:()=>A6P('gbr')},{k:'gbr3',t:'جراحی GBR ۳',s:'R',g:'gbr',m:'n',p:()=>A6P('gbr')},
 {k:'sino1',t:'سینوس لیفت باز ۱',s:'R',g:'sin',m:'n',p:()=>A6P('sin_o')},{k:'sino2',t:'سینوس لیفت باز ۲',s:'R',g:'sin',m:'n',p:()=>A6P('sin_o')},
 {k:'sinc1',t:'سینوس لیفت بسته ۱',s:'R',g:'sin',m:'n',p:()=>A6P('sin_c')},{k:'sinc2',t:'سینوس لیفت بسته ۲',s:'R',g:'sin',m:'n',p:()=>A6P('sin_c')},
 {k:'alv1',t:'آلوئولوپلاستی ۱',s:'R',g:'alv',m:'n',p:()=>A6P('alv')},{k:'alv2',t:'آلوئولوپلاستی ۲',s:'R',g:'alv',m:'n',p:()=>A6P('alv')},{k:'alv3',t:'آلوئولوپلاستی ۳',s:'R',g:'alv',m:'n',p:()=>A6P('alv')},
 {k:'hard1',t:'جراحی نسج سخت ۱',s:'R',g:'hard',m:'n',p:()=>A6P('hard')},{k:'hard2',t:'جراحی نسج سخت ۲',s:'R',g:'hard',m:'n',p:()=>A6P('hard')},{k:'hard3',t:'جراحی نسج سخت ۳',s:'R',g:'hard',m:'n',p:()=>A6P('hard')},
 {k:'tn1',t:'جراحی دندان نهفته ۱',s:'R',g:'tn',m:'n',p:()=>A6P('surg_w')||A6P('surg_c')},{k:'tn2',t:'جراحی دندان نهفته ۲',s:'R',g:'tn',m:'n',p:()=>A6P('surg_w')||A6P('surg_c')},{k:'tn3',t:'جراحی دندان نهفته ۳',s:'R',g:'tn',m:'n',p:()=>A6P('surg_w')||A6P('surg_c')},
 {k:'pon',t:'پایه پونتیک',s:'R',m:'t',p:()=>A6P('pon')},
 {k:'sub',t:'ایمپلنت ساب‌پریوستئال',s:'R',m:'t',p:()=>A6P('sub')},
 {k:'aox',t:'All on X',s:'R',m:'n',u:'فک',p:()=>A6P('aox')||0},
 {k:'vip',t:'جراحی VIP / GBR',s:'R',m:'n',p:()=>A6P('vip_cgf')},
 {k:'ram',t:'پیوند استخوان بلاک راموس',s:'R',m:'t',p:()=>A6P('ram')},
 {k:'ovd',t:'اوردنچر',s:'R',m:'n',u:'فک',p:()=>A6P('ovd')},
 {k:'unc',t:'آنکاوری',s:'R',m:'n',p:()=>A6P('arc_unc')||0},
 {k:'crw',t:'فقط روکش',s:'L',m:'t',p:()=>A6P('crw')},
 {k:'fgg',t:'FGG و وستیبولوپلاستی',s:'L',m:'n',p:()=>A6P('fgg')},
 {k:'tmp',t:'روکش موقت',s:'L',m:'t',p:()=>A6P('tmp')},
 {k:'cbct',t:'CT scan',s:'L',m:'n',p:()=>A6P('cbct')},
 {k:'anes',t:'زمان بیهوشی',s:'L',m:'n',p:()=>A6P('anes')},
 {k:'heal',t:'بستن هیلینگ',s:'L',m:'n',p:()=>A6P('arc_heal')||0},
 {k:'oth',t:'سایر درمان‌ها',s:'L',m:'n',p:()=>0}];
const A6G={gbr:'جراحی GBR',sin:'سینوس لیفت',alv:'آلوئولوپلاستی',hard:'جراحی نسج سخت',tn:'جراحی دندان نهفته'};
const A6C=Object.fromEntries(A6CAT.map(x=>[x.k,x]));
const A6SOLO={imp:1,aox:1,ovd:1,sub:1};
const A6M={cash:'نقد',xfer:'کارت به کارت',pos:'کارتخوان',chq:'چک'};
const A6SUT={no:'بخیه ندارد',abs:'بخیه‌ی جذبی',non:'بخیه‌ی غیرجذبی'};
const A6P=k=>{const P=(SET&&SET.prices)||{};return num((P[k]||{}).price)};
const A6PB=b=>{const P=((SET&&SET.prices)||{}).imp||{},g=b?arcG(b):'ko';return num((P.bp||{})[g]||(P.bp||{}).ko)};
let A6=null,A6D=null,A6PD='',A6PDV='';
const a6Id=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const a6Day=at=>at?tDay(new Date(at)):'';/* arc8: a text date */
const a6Lab=l=>l.k==='pros'||(l.k==='imp'&&+l.ri>0)?paperProsthesisStepLabel(l):l.k==='oth'?(l.txt||'سایر'):(A6C[l.k]||{}).t||l.k;
const a6Amt=l=>num(l.n)*num(l.price);
function loadPaperFileDoctors(){if(A6D)return Promise.resolve(A6D);return api('arc6Meta').then(j=>{A6D=(j.docs||[]).filter(Boolean);return A6D}).catch(()=>{A6D=null;return paperFileDoctorNames()})}
/* paperFileDoctorOptions: earlier versions replaced by the layer below (dead at run time), folded away */
/* paperFileDoctorOptions layer 1 (was js/archive/017-arc10.js) */
function paperFileDoctorOptions(cur) { const L = [], seen = new Set(), add = d => { d = String(d || '').trim(); const k = a10Nm(d); if (!d || seen.has(k)) return; seen.add(k); L.push(d) };
  (A6D || []).forEach(add); paperFileDoctorNames().forEach(add); add(ARC_DOC); if (cur && !L.includes(cur)) L.push(cur); return L }
