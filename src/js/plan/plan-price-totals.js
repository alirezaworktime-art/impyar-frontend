/* m43a (owner, 2026-11-17) helpers: «موارد خاص» of the implant row priced by their own brand group (moved from the js/plan/095-m43a.js IIFE; one instance, also window.m43a) */
const M43A=(function(){
const grpOf=b=>{b=String(b||'').trim();if(!b)return '';try{const C=SET.catalog||[];const c=C.find(c=>((c.b||'')+(c.sys?' '+c.sys:'')).trim()===b)||C.find(c=>c.b===b)||C.find(c=>c.b&&b.toLowerCase().startsWith(String(c.b).toLowerCase()+' '));if(c&&c.g)return c.g}catch(e){}
  return /root|روت/i.test(b)?'rt':/jd/i.test(b)?'it':/avita|اویتا|آویتا/i.test(b)?'ir':/stra?uman|اشترومن|استرومن/i.test(b)?'sw':''};
const GN=g=>{const b=BRANDS.find(x=>x.k===g);return b?b.n:g};
/* {n, by:{group:count}, sum} for the special rows that change the price */
function mix(s){const o={n:0,by:{},sum:0};try{if(!s||!s.ip||!s.ip.m43)return o;const seen={};(s.sp||[]).forEach(r=>{if(!r||!r.k||!isTooth(r.k)||!s.sel||!s.sel[r.k]||seen[r.k])return;const g=grpOf(r.b);if(!g||!num(s.bp[g]))return;seen[r.k]=1;o.n++;o.by[g]=(o.by[g]||0)+1;o.sum+=num(s.bp[g])})}catch(e){}return o}
const parts=(s,M)=>Object.keys(M.by).map(g=>`${GN(g)} ${fa(M.by[g])} × ${fa(num(s.bp[g]))}`);
return {grpOf,GN,mix,parts}})();
/* m43d (owner, 2026-11-17) helpers: temporary prosthesis — PMMA by tooth, Essix / denture by jaw (moved from the js/plan/098-m43d.js IIFE; one instance, used there too) */
const M43D=(function(){
const JO=['بالا','پایین'],LRM='‎';
const PRT=k=>{try{return num((((SET&&SET.prices)||{})[k]||{}).price)}catch(e){return 0}};
const T=SEC.tmp;
const jw=(s,g)=>JO.filter(o=>s.sel[g+':'+o]).length;
function tcalc(s){const pm=teethQty(s,T),es=jw(s,1),dn=jw(s,2),pp=num(s.price),pe=num(s.ip.es),pd=num(s.ip.dn);return {pm,es,dn,pp,pe,pd,sum:pm*pp+es*pe+dn*pd}}
function sync(s){const c=tcalc(s);s.sel['0:PMMA']=c.pm>0;s.sel['0:Essix']=c.es>0;s.sel['0:دنچر']=c.dn>0;return c}
const used=v=>{if(!v||typeof v!=='object')return false;const sel=Array.isArray(v.sel)?v.sel:Object.keys(v.sel||{}).filter(k=>v.sel[k]);return sel.length>0||num((v.jc||{}).U)>0||num((v.jc||{}).L)>0||num(v.cnt)>0};
const mark=s=>{try{if(s&&s.tmp&&s.tmp.ip){s.tmp.ip.m43d='1';if(!s.tmp.ip.es)s.tmp.ip.es=fmtInput(String(PRT('tmp_es')||''));if(!s.tmp.ip.dn)s.tmp.ip.dn=fmtInput(String(PRT('tmp_dn')||''))}}catch(e){}};
const parts=c=>[[c.pm,c.pp,'PMMA','واحد'],[c.es,c.pe,'Essix','فک'],[c.dn,c.pd,'دنچر','فک']].filter(a=>a[0]>0);
return {JO,LRM,PRT,tcalc,sync,used,mark,parts}})();
/* rowTotals__0: the base (several return points); rowTotals below adds the layers */
function rowTotals__0(r,x){const s=r.s[x.id],q=qty(s,x),o={flat:0,brand:bz()};
  if(x.price==='unit')o.flat=q*num(s.price);
  else if(x.price==='flat')o.flat=(q||(s.text||'').trim())?num(s.price):0;
  else if(x.price==='brandUnit')BRANDS.forEach(b=>o.brand[b.k]=q*num(s.bp[b.k]));
  if(x.id==='imp'&&r.s.crw)o.pros=q*num(r.s.crw.price);
  else if(x.price==='implantBrand')BRANDS.forEach(b=>o.brand[b.k]=q*num(r.s.imp.bp[b.k]));
  if(x.price==='aox'){if(s.isel['t:long']){const on=q||chipSel(s);o.flat=on?num(s.ip.lt):0;o.pros=on?num(s.ip.lq):0;return o}o.flat=aoxCost(s);o.pros=q*num(s.price);return o}/* q3: prosthesis per base */
  if(x.prosJaw)o.pros=chipSel(s)*num(s.price);
  else if(x.price==='items')o.flat=x.items.reduce((a,it)=>a+itemCost(x,s,it),0)+(x.base?teethQty(s,x)*num(s.price):0);
  if(x.items&&x.price&&x.price!=='items')o.flat+=x.items.reduce((a,it)=>a+itemQty(s,it)*num(s.ip[it.k]),0);
  return o}
/* rowTotals: base + layers folded (was js/core/001-perf1.js pa8, js/plan/008-pl9.js, js/reception/012-pl11.js, js/plan/059-m11.js, js/plan/095-m43a.js, js/plan/098-m43d.js, js/plan/124-m55a.js) */
function rowTotals(r,x){const o=rowTotals__0(r,x);
  /* pa8: «فقط روکش» on a tooth that gets an implant in the same plan is not charged twice */if(x&&x.id==='crw'){const d=p8Dup(r).length;if(d&&x.price==='unit')o.flat=Math.max(0,o.flat-d*num(r.s.crw.price))}
  /* pl9 (owner, 2026-11-05) (9): anesthesia / sedation — the chosen option's own tariff replaces the old single price */try { if (x && x.id === 'anes') { const s = r.s[x.id], it = (x.items || []).find(i => itemQty(s, i)); if (it) o.flat = num(s.ip[it.k]) } } catch (e) { }
  /* pl11 (owner, 2026-11-05): «فقط ایمپلنت» — no prosthesis part */try { if ((r && r.s && r.s._io) || PL11_IOG) { o.pros = 0; if (x && x.pros) o.flat = 0 } } catch (e) { }
  /* m11 (owner, 2026-11-11) 5: uncover in the surgery part of every implant row */try { const v = m11Unc(r, x); if (v) { if (x.price === 'brandUnit' || x.price === 'implantBrand') BRANDS.forEach(b => o.brand[b.k] = (o.brand[b.k] || 0) + v); else o.flat = (o.flat || 0) + v } } catch (e) { }
  /* m43a (owner, 2026-11-17): special implant rows priced by their own brand */try{if(x&&x.id==='imp'&&x.price==='brandUnit'&&r&&r.s&&r.s.imp){const s=r.s.imp,M=M43A.mix(s);
    if(M.n){BRANDS.forEach(b=>{o.brand[b.k]+=M.sum-M.n*num(s.bp[b.k])});o.m43={n:M.n,by:M.by,sum:M.sum}}}}catch(e){console.error('m43a',e)}
  /* m43d (owner, 2026-11-17): temporary prosthesis PMMA / Essix / denture */try{if(x&&x.id==='tmp'&&r&&r.s&&m43dNewm(r.s.tmp)){const c=M43D.sync(r.s.tmp);o.flat=c.sum;o.m43d=c}}catch(e){console.error('m43d',e)}
  /* m55a (owner, 2026-11-18): zygoma / nasal / pterygoid special rows */try { if (x && x.id === 'imp' && x.price === 'brandUnit' && r && r.s && r.s.imp) { const s = r.s.imp, M = m55Mix(s);
  if (M.n) { BRANDS.forEach(b => { o.brand[b.k] += M.sum - M.n * num(s.bp[b.k]) }); o.m55 = M } } } catch (e) { console.error('m55a', e) }
  return o}
function totals__0(r){const surg=bz();let pros=0;
  SECTIONS.forEach(x=>{const t=rowTotals(r,x);pros+=t.pros||0;if(x.pros)pros+=t.flat;else BRANDS.forEach(b=>surg[b.k]+=t.flat+t.brand[b.k])});
  return {surg,pros}}
/* totals layer 1 (was js/consultant/031-pk1.js): guide added to the surgery part of every brand; the global discount taken off the surgery / prosthesis parts */
function totals(r) {const T=totals__0.apply(this,arguments);if(PK1.off)return T;try{const p=(r&&r.pay)||{};const sg=pk1Sgd(p);if(sg.amt){BRANDS.forEach(b=>{T.surg[b.k]+=sg.amt});T.sgd=sg}
  const g=pk1GdRaw(p);if(g){let bk=r.brand&&r.brand!=='ref'&&T.surg[r.brand]!==undefined?r.brand:BRANDS.reduce((a,b)=>T.surg[b.k]<T.surg[a]?b.k:a,'ir');
    const S=T.surg[bk]||0,P=T.pros||0,d=pk1GdAmt(p,S+P),dS=g.m==='p'?Math.min(S,Math.round(S*Math.min(100,g.v)/100)):(S+P?Math.round(d*S/(S+P)):0),dP=Math.min(P,d-dS);
    T.gd={d,dS,dP,w:g.w,why:g.why,brand:bk};BRANDS.forEach(b=>{const s=T.surg[b.k];T.surg[b.k]=Math.max(0,s-(g.m==='p'?Math.min(s,Math.round(s*Math.min(100,g.v)/100)):dS))});T.pros=Math.max(0,P-dP)}}catch(e){}return T}
const MIL=1e6,rnd=v=>v>=MIL?Math.round(v/MIL)*MIL:Math.round(v);
function splitPay(T,pct,n){const c=Math.min(T,pct>1?Math.round(pct):pct>=1?T:rnd(T*pct)),rest=T-c;n=Math.max(1,n||1);const u=rest>=1e5*n?1e5:1,base=Math.floor(rest/n/u)*u,am=Array.from({length:n},()=>base);let left=rest-base*n;const k=Math.min(n,Math.floor(left/u));for(let i=0;i<k;i++)am[i]+=u;left-=k*u;am[0]+=left;return {c,rest,n,per:am[0],last:am[n-1],am}}
const pctS=r=>{const C=cashTot(r);if(C!==null){const S=partS(r);return S?Math.min(100,Math.min(S,C)/S*100):100}const v=num(r.pay.cs);return r.pay.cs!==undefined&&String(r.pay.cs).trim()!==''?Math.min(100,v):(r.pay.opt==='1'?30:50)};
const pctP=r=>{const C=cashTot(r);if(C!==null){const S=partS(r),P=partP(r),cP=Math.min(P,Math.max(0,C-Math.min(S,C)));return P?Math.min(100,cP/P*100):100}const v=num(r.pay.cp);return r.pay.cp!==undefined&&String(r.pay.cp).trim()!==''?Math.min(100,v):30};
function cashFor__0(r,S,P){const c=splitPay(S,fracS(r),1).c+splitPay(P,fracP(r),1).c;return discOn(r)?c-discAmt(r,S+P):c}
/* cashFor layer 1 (was js/consultant/011-pl10.js): opt 3 — cash part of the whole plan */
function cashFor(r, S, P) { try { if (pl10O3(r)) return pl10Cash(r, S, P) } catch (e) { } return cashFor__0.apply(this, arguments) }
function payText__0(r,brand){const T=totals(r),b=brand||effBrand(r),S=T.surg[b],p=r.pay,out={surg:'',pros:''},ps=pctS(r),pp=pctP(r);
  if(discOn(r)){const d=discPct(r);if(S)out.surg=`۱۰۰٪ نقد با ${fa(d)}٪ تخفیف: ${fa(S-discAmt(r,S))} (به جای ${fa(S)})`;if(T.pros)out.pros=`۱۰۰٪ نقد با ${fa(d)}٪ تخفیف: ${fa(T.pros-(discAmt(r,S+T.pros)-discAmt(r,S)))} (به جای ${fa(T.pros)})`;return out}
  const chk=x=>{const g=[];(x.am||[x.per]).forEach(v=>{const l=g[g.length-1];if(l&&l[0]===v)l[1]++;else g.push([v,1])});return g.length===1?`هر چک ${fa(g[0][0])}`:g.map(([v,k])=>k>1?`${fa(k)} چک هر کدام ${fa(v)}`:`یک چک ${fa(v)}`).join(' و ')};
  if(S){if(p.opt==='1'){const n=num(p.n1),x=splitPay(S,fracS(r),n);out.surg=`${fa(ps)}٪ نقد: ${fa(x.c)}`+(n&&x.rest?` · مانده در ${fa(n)} فقره چک به فواصل یک‌ماهه، ${chk(x)}`:x.rest?` · مانده: ${fa(x.rest)}`:'')}
    else{const m=num(p.m2),x=splitPay(S,fracS(r),1);out.surg=`${fa(ps)}٪ نقد: ${fa(x.c)}`+(x.rest?` · مانده در یک فقره چک ${fa(x.rest)}`:'')+(m?` برای ${fa(m)} ماه بعد از تاریخ جراحی`:'')}}
  if(T.pros){const n=num(p.n3),x=splitPay(T.pros,fracP(r),n);out.pros=`${fa(pp)}٪ نقد: ${fa(x.c)}`+(n&&x.rest?` · مانده در ${fa(n)} فقره چک به فواصل یک‌ماهه، ${chk(x)}`:x.rest?` · مانده: ${fa(x.rest)}`:'')}
  return out}
/* payText layer 1 (was js/core/001-perf1.js, fix7d M6): a remainder with an empty cheque count is one cheque */
function payText__1(r,b) {return payText__0(fx7N1(r),b)}
/* payText layer 2 (was js/consultant/011-pl10.js): opt 3 — part of the whole plan in cash before surgery, the rest on the impression day */
function payText(r, brand) { const o = payText__1.apply(this, arguments); try { if (pl10O3(r)) { const T = totals(r), b = brand || effBrand(r), S = T.surg[b] || 0, P = T.pros || 0, C = pl10Cash(r, S, P); return { surg: `${fa(pl10Pct(r))}٪ کل طرح نقد قبل از جراحی: ${fa(C)}`, pros: `مانده ${fa(Math.max(0, S + P - C))} نقد روز قالب‌گیری (بدون چک)` } } } catch (e) { } return o }
