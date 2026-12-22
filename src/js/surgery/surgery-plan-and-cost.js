/* ---------- surgery day ---------- */
const QNAME={UR:'بالا راست',UL:'بالا چپ',LR:'پایین راست',LL:'پایین چپ'};
const QDN={q1:'بالا راست',q2:'بالا چپ',q3:'پایین چپ',q4:'پایین راست'};
const GRP={'ایرانی':'ir','کره‌ای':'ko','کره ای':'ko','کره اي':'ko','کره':'ko','ایتالیایی':'it','ایتالیا':'it','سوئیسی':'sw','سوییسی':'sw','سوئیس':'sw',ir:'ir',ko:'ko',it:'it',sw:'sw'};
const GRPN={ir:'ایرانی',ko:'کره‌ای',it:'ایتالیایی',sw:'سوئیسی'};
function catToText(c){return (c||[]).map(x=>[GRPN[x.g]||'',x.b,x.sys,(x.d||[]).join(', '),(x.l||[]).join(', '),(x.h||[]).join(', ')].join(' | ').replace(/( \| )+$/,'')).join('\n')}
function catFromText(t){const list=[];const nums=v=>String(v||'').split(/[,،\s]+/).map(x=>toEn(x).replace(/[^\d.×x*]/g,'')).filter(Boolean);let err='';
  String(t||'').split('\n').map(l=>l.trim()).filter(Boolean).forEach((l,i)=>{const f=l.split(/\s*[|｜]\s*/);const g=GRP[(f[0]||'').trim()];
    if(f.length<3){err=err||`سطر ${fa(i+1)}: حداقل «گروه | برند | سیستم» لازم است.`;return}if(!g){err=err||`سطر ${fa(i+1)}: گروه قیمتی باید ایرانی، کره‌ای، ایتالیایی، سوئیسی یا Root باشد.`;return}
    list.push({g,b:f[1].trim(),sys:(f[2]||'').trim(),d:nums(f[3]),l:nums(f[4]),h:String(f[5]||'').split(/[,،]+/).map(x=>toEn(x).trim()).filter(Boolean)})});
  return err?{err}:{list}}
const toothTxt=keys=>{const g={};keys.forEach(k=>{(g[k.slice(0,2)]=g[k.slice(0,2)]||[]).push(Number(k[2]))});return ['UR','UL','LR','LL'].filter(q=>g[q]).map(q=>QNAME[q]+': '+g[q].sort((a,b)=>a-b).map(fa).join('، ')).join(' · ')};
/* one line per used section: what is in it (teeth, counts, options) — used for the plan summary, sessions and the surgery report */
function secDesc__0(S,x){const s=S[x.id];if(!s)return '';const p=[];const on=Object.keys(s.sel).filter(k=>s.sel[k]);
  const th=on.filter(isTooth);if(th.length)p.push(toothTxt(th));
  if(x.cnt)[['U','فک بالا'],['L','فک پایین']].forEach(([j,l])=>{if(num(s.jc[j]))p.push(`${x.cnt==='jaw'?'Full EXT':'تعداد کل'} ${l}: ${fa(num(s.jc[j]))}`)});if(x.both&&num(s.cnt))p.push(`مجموع دو فک: ${fa(num(s.cnt))}`);
  const ch=on.filter(k=>!isTooth(k));if(ch.length)p.push(ch.map(k=>QDN[k]||(x.groups&&x.groups[k.split(':')[0]]&&x.groups[k.split(':')[0]].l?x.groups[k.split(':')[0]].l+' '+k.split(':')[1]:k.split(':').slice(1).join(':')||k)).join('، '));
  if(x.price==='aox'&&p.length){p.push(s.isel['t:long']?'لانگ':'کلاسیک');if(!s.isel['t:long'])['U','L'].forEach(j=>{const m=aoxMix(s,j);if(m.N&&m.p!==m.N)p.push(`فک ${j==='U'?'بالا':'پایین'}: ${aoxMixTxt(s,j)}`)});if(s.isel['t:long']&&(s.ip.ln||'').trim())p.push('توضیحات: '+s.ip.ln.trim())}
  (s.sp||[]).forEach(r=>{if(r.k||r.b)p.push('مورد خاص '+(r.k?(isTooth(r.k)?toothTxt([r.k]):QNAME[r.k]||r.k):'')+' '+[r.b,r.d?'Ø'+r.d:'',r.l?'L'+r.l:''].filter(Boolean).join(' '))});
  (x.items||[]).forEach(it=>{const q=itemQty(s,it);if(!q)return;if(it.type==='toggle'){p.push(it.l);return}if(it.tn){p.push(`${it.l}: `+Object.keys(s.isel).filter(k=>s.isel[k]&&k.startsWith(it.k+':')).map(k=>{const q=k.split(':')[1],tt=tnTeeth(s,it,q);return tt.length?toothTxt(tt):q}).join('، '));return}if(it.qn){p.push(`${it.l}: `+Object.keys(s.isel).filter(k=>s.isel[k]&&k.startsWith(it.k+':')).map(k=>k.split(':')[1]+' ('+fa(num(s.icnt[k])||1)+' عدد)').join('، '));return}if(it.type==='count')p.push(`${it.l}: ${fa(q)}`);else p.push(`${it.l}: ${Object.keys(s.isel).filter(k=>s.isel[k]&&k.startsWith(it.k+':')).map(k=>k.split(':')[1]).join('، ')}`)});
  if((s.text||'').trim()&&x.text)p.push(`${x.text}: ${s.text.trim()}`);
  if(x.id==='cbct'&&p.length)p.unshift(s.isel['m:ct']?CTTXT:'CBCT');
  return p.join(' — ')}
/* secDesc layer 1 (was js/plan/008-pl9.js) */
function secDesc(S, x) { let t = secDesc__0.apply(this, arguments); try { if (x && x.id === 'gbr') { const s = S[x.id] || {}; const L = Object.keys(s.sel || {}).filter(k => s.sel[k] && isTooth(k) && num((s.icnt || {})['gn:' + k]) > 1).map(k => toothTxt([k]) + ': ' + fa(num(s.icnt['gn:' + k])) + ' عدد'); if (L.length) t += (t ? ' — ' : '') + 'تعداد GBR: ' + L.join('، ') } } catch (e) { } return t }
function secLines(S){return SECTIONS.filter(x=>rowUsed({s:S,brand:'ko',pay:{}},x)).map(x=>({t:x.t,d:secDesc(S,x)||'—'}))}
const impTxt=m=>m?[m.b,m.sys].filter(Boolean).join(' ')+(m.d||m.l?` · ${m.d?'Ø'+m.d:''}${m.d&&m.l?' × ':''}${m.l?'L'+m.l:''}`:'')+(m.ht?` · ${({heal:'اباتمنت',chl:'کاستومایز هیلینگ'}[m.ht]||'کاور')}${m.hs?' '+m.hs:''}`:'')+(m.rs&&m.rs!=='new'?' · '+XL_RS[m.rs]:''):'';
/* what is still left of the plan after the sessions already recorded */
function remainingS(planS,sessions){const R=secFrom(secDoc(planS));const done=(sessions||[]).map(ss=>secFrom(ss.s||{}));
  SECTIONS.forEach(x=>{const r=R[x.id];done.forEach(D=>{const d=D[x.id];
      Object.keys(d.sel).forEach(k=>{if(d.sel[k])delete r.sel[k]});Object.keys(d.isel).forEach(k=>{if(d.isel[k])delete r.isel[k]});
      if(x.cnt)['U','L'].forEach(j=>{const n=num(r.jc[j]);if(n){const left=Math.max(0,n-num(d.jc[j])-teethSel(d,j));r.jc[j]=left?String(left):''}});
      if(x.both&&num(r.cnt)){const left=Math.max(0,num(r.cnt)-num(d.cnt)-Math.max(0,teethSel(d)-num(r.jc.U)-num(r.jc.L)));r.cnt=left?String(left):''}
      Object.keys(d.icnt).forEach(k=>{if(num(r.icnt[k])){const left=Math.max(0,num(r.icnt[k])-num(d.icnt[k]));r.icnt[k]=left?String(left):''}});
      if((d.text||'').trim())r.text=''});
    if(done.length&&x.kind==='none')r.text='';
    (x.items||[]).forEach(it=>{Object.keys(r.isel).forEach(k=>{if(it.tn&&r.isel[k]&&k.startsWith(it.k+'n:'))r.isel[it.k+':'+k.split(':')[1].slice(0,2)]=true});
      if(it.qn)Object.keys(r.icnt).forEach(k=>{if(k.startsWith(it.k+':')&&num(r.icnt[k]))r.isel[k]=true})})});
  return R}
function sessionStart(planS,sessions){const R=remainingS(planS,sessions),need={};
  SECTIONS.forEach(x=>{if(!x.cnt)return;const r=R[x.id];['U','L'].forEach(j=>{const n=num(r.jc[j]);if(n){(need[x.id]=need[x.id]||{})[j]=n}});if(x.both&&num(r.cnt))(need[x.id]=need[x.id]||{}).B=num(r.cnt);r.jc={U:'',L:''};r.cnt=''});
  return {R,need}}
/* actual cost of the recorded sessions: plan tariffs and the patient's brand; each implant priced by its own brand's group */
function surgActual__0(rec,sessions){const b=effBrand(rec),P=rec.s;let tot=0;
  (sessions||[]).forEach(ss=>{const S=secFrom(ss.s||{});SECTIONS.forEach(x=>{S[x.id].price=P[x.id].price;S[x.id].bp={...P[x.id].bp};S[x.id].ip={...P[x.id].ip}});
    const T=totals({s:S,brand:b,pay:rec.pay});let t=T.surg[b]+T.pros;
    const impRow=rowTotals({s:S,brand:b},SEC.imp).brand[b];let imp=0;const im=ss.imp||{};
    Object.keys(S.imp.sel).filter(k=>S.imp.sel[k]&&isTooth(k)).forEach(k=>{const g=(im[k]&&im[k].g)||b;imp+=num(P.imp.bp[g]||P.imp.bp[b])});
    ['U','L'].forEach(j=>imp+=num(S.imp.jc[j])*num(P.imp.bp[b]));
    tot+=t-impRow+imp});
  return tot}
/* surgActual layer 1 (was js/reception/012-pl11.js) */
function surgActual__1(rec) { PL11_IOG = !!(rec && rec.s && rec.s._io); try { return surgActual__0.apply(this, arguments) } finally { PL11_IOG = false } }
/* surgActual layer 2 (was js/surgery/015-ex1.js) */
function surgActual__2(rec, sessions) { const t = surgActual__1.apply(this, arguments); try { return Math.max(0, t - ex1Adj(rec, sessions)) } catch (e) { return t } }
/* surgActual layer 3 (was js/consultant/031-pk1.js) */
function surgActual__3(rec,sessions){PK1.off=true;let t;try{t=surgActual__2.apply(this,arguments)}finally{PK1.off=false}try{const p=(rec&&rec.pay)||{};const sg=pk1Sgd(p);t+=sg.amt;const T=totals(rec);if(T.gd)t-=T.gd.dS}catch(e){}return Math.max(0,Math.round(t))}
/* surgActual layer 4 (was js/surgery/079-m31.js) */
function surgActual__4(rec,sessions){let v=surgActual__3.apply(this,arguments);try{(sessions||[]).forEach(ss=>{v+=m31SesOth(ss)})}catch(e){}return v}
/* surgActual layer 5 (was js/plan/124-m55a.js) */
function surgActual(rec, sessions) { let t = surgActual__4.apply(this, arguments); try { const P = rec && rec.s && rec.s.imp; if (!P || !P.ip || !P.ip.m43) return t;
  const b = effBrand(rec), T = {}; (P.sp || []).forEach(r => { if (!r || !r.k || !isTooth(r.k) || T[r.k] !== undefined) return; const ty = m55Ty(r.b); if (!ty) return; T[r.k] = (ty === 'z' || ty === 'n' || ty === 't') ? ty : '' });
  (sessions || []).forEach(ss => { const sel = ((ss.s || {}).imp || {}).sel, im = ss.imp || {}; const L = Array.isArray(sel) ? sel : Object.keys(sel || {}).filter(k => sel[k]);
    L.forEach(k => { const ty = T[k]; if (!ty) return; const p = num(P.ip['sp' + ty]); if (!p) return; const g = (im[k] && im[k].g) || b; t += p - num(P.bp[g] || P.bp[b]) }) }) } catch (e) { console.error('m55a surg', e) } return t }
function surgPlanned(rec){const T0=totals(PV(rec,1));return (rec.brand==='ref'?Math.min(...BRANDS.map(x=>T0.surg[x.k])):T0.surg[rec.brand])+T0.pros}

