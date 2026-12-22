/* ---------- fin2: تخفیف نقدی، ثبت نقد و چک بعد از ثبت نهایی، طرح‌های نامحدود، چک‌های سررسید ---------- */
const DISC_DEF=5;
function cashDiscountPercent(r){const p=r.pay||{};const v=p.disc===undefined||String(p.disc).trim()===''?DISC_DEF:Math.min(100,Math.max(0,num(p.disc)));return v}
function isCashDiscountOn(r){try{const T=totals(getPlanView(r,1));return cashDiscountPercent(r)>0&&pctS(r)>=100&&(!T.pros||pctP(r)>=100)}catch(e){return false}}
const discAmt=(r,T)=>isCashDiscountOn(r)?rnd(T*cashDiscountPercent(r)/100):0;
/* cheques and cash that follow from the plan's payment terms (same split as the patient-file cheque sheet) */
function planCashAndCheques(r){
  /* a remainder with an empty cheque count is one cheque */
  const o=cashAndChequeSplit(withDefaultChequeCounts(r));
  /* opt 3 «۷۰٪ نقد، بقیه روز قالب‌گیری»: no cheque, cash % of the whole plan */
  try { if (isCashAtImpressionOption(r)) { const C = getUpfrontCashAmount(r, o.S, o.P), all = o.S + o.P, cash = hasSurgerySession(r.id) ? all : C, cS = Math.min(o.S, cash); return Object.assign({}, o, { cash, cashS: cS, cashP: cash - cS, disc: 0, chq: [] }) } } catch (e) { } return o }
function cashAndChequeSplit(r){const pv=getPlanView(r,1),T=totals(pv),b=effBrand(r),S=T.surg[b]||0,P=T.pros||0,p=r.pay||{},out=[];
  if(S){if(p.opt==='1'){const n=num(p.n1);if(n){const x=splitPay(S,fracS(r),n);for(let i=0;i<n;i++)if(x.am[i]>0)out.push({part:'s',amount:x.am[i]})}}else{const x=splitPay(S,fracS(r),1);if(x.rest)out.push({part:'s',amount:x.rest})}}
  if(P){const n=num(p.n3);if(n){const x=splitPay(P,fracP(r),n);for(let i=0;i<n;i++)if(x.am[i]>0)out.push({part:'p',amount:x.am[i]})}}
  const cS=splitPay(S,fracS(r),1).c,cP=splitPay(P,fracP(r),1).c,disc=isCashDiscountOn(r)?discAmt(r,S+P):0,dS=isCashDiscountOn(r)?discAmt(r,S):0;
  return {S,P,cash:cS+cP-disc,cashS:cS-dS,cashP:cP-(disc-dS),disc,chq:out}}
const BANKS=['ملی','ملت','صادرات','تجارت','سپه','رفاه','کشاورزی','مسکن','پاسارگاد','پارسیان','سامان','اقتصاد نوین','شهر','آینده','دی','سینا','قرض‌الحسنه رسالت','سایر'];
