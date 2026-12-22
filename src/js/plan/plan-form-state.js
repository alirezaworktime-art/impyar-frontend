/* an empty form */
function blankForm(){return emptyFormWith(blankSections)}

/* the first form, built while the page loads: only the prices of the settings, because the special tariffs are not ready yet */
function firstBlankForm(){return emptyFormWith(blankSectionsFromPrices)}

function emptyFormWith(makeSections){return {id:null,med:blankMed(),h:{date:jalali(new Date()).slash,doc:''},s:makeSections(),s2:null,alt:{mode:'none',text:''},brand:'ref',pay:{opt:'1',n1:'',m2:'',n3:'',disc:''},status:'new'}}
/* the first form, built while the page loads: its sections come straight from the prices, without the marks that blankSections adds */
let F=firstBlankForm();
let CUR=1; // which plan is on screen (1 or 2)
let ARCHIVE=[];
let dirty=false;
const getPlanView=(r,n)=>({s:n>=2?(((r.sx||[])[n-2])||r.s2||r.s):r.s,brand:r.brand,pay:r.pay});   // plan view used by calc + PDF
let SURG=null; // surgery-day session being filled (sections + implants); null outside the surgery view
const getActiveSections=()=>SURG?SURG.s:(CUR>=2&&F.sx&&F.sx[CUR-2]?F.sx[CUR-2]:F.s);                              // sections of the plan on screen

/* ---------- calc ---------- */
const isTooth=k=>/^[UL][RL]\d$/.test(k);
const teethSel=(s,j)=>Object.keys(s.sel).filter(k=>s.sel[k]&&isTooth(k)&&(!j||k[0]===j)).length;
const chipSel=s=>Object.keys(s.sel).filter(k=>s.sel[k]&&!isTooth(k)).length;
const teethQty=(s,x)=>x.cnt?['U','L'].reduce((a,j)=>a+(num(s.jc[j])||teethSel(s,j)),0)+(x.both?num(s.cnt):0):teethSel(s);
/* counted units of a section: teeth, implants per brand, or chips */
function chosenUnits(s,x){
  if(x.kind==='teeth'){
    const t=teethQty(s,x);
    return t||(x.groups&&chipSel(s)?1:0)}
  if(x.price==='implantBrand'||x.price==='aox')return Object.keys(s.sel).filter(k=>s.sel[k]).reduce((a,k)=>a+num(k.split(':')[1]),0);
  return chipSel(s)}

function qty(s,x){const n=chosenUnits(s,x);
  /* surgery day: GBR units per tooth (s.icnt['gn:UR4']; default 1) */
  try { if (x && x.id === 'gbr' && s && s.icnt) { let e = 0; Object.keys(s.sel || {}).forEach(k => { if (s.sel[k] && isTooth(k)) { const c = num(s.icnt['gn:' + k]); if (c > 1) e += c - 1 } }); return n + e } } catch (e) { }
  return n}
function itemToothList(s,it,q){return Object.keys(s.isel).filter(z=>s.isel[z]&&z.startsWith(it.k+'n:'+q)).map(z=>z.split(':')[1]).sort()}
const RQD=['UR','UL','LR','LL'];
function itemQ(s,it,q){if(!s.isel[it.k+':'+q])return 0;return it.tn?(itemToothList(s,it,q).length||1):it.qn?(num(s.icnt[it.k+':'+q])||1):1}
const regP=(x,it)=>x.id==='surg'&&it.type==='quad';
const qPrice=(s,it,q)=>{const v=s.ip[it.k+'@'+q];return num(v!==undefined&&v!==''?v:s.ip[it.k])};
function itemCost(x,s,it){return regP(x,it)?RQD.reduce((a,q)=>a+itemQ(s,it,q)*qPrice(s,it,q),0):itemQty(s,it)*num(s.ip[it.k])}
function itemQty(s,it){if(it.type==='count')return num(s.icnt[it.k]);const on=Object.keys(s.isel).filter(k=>s.isel[k]&&k.startsWith(it.k+':'));if(it.tn)return on.reduce((a,k)=>a+(itemToothList(s,it,k.split(':')[1]).length||1),0);return it.qn?on.reduce((a,k)=>a+(num(s.icnt[k])||1),0):on.length}
