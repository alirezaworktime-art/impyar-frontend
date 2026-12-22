/* priceLines__0: the base (several return points) with the pa8 pre-check (was the pa8 wrapper further down in this file) */
function priceLines__0(r,x){/* pa8: «فقط روکش» on a tooth that gets an implant in the same plan is not charged twice */if(x&&x.id==='crw'){const d=p8Dup(r);if(d.length){const s=r.s.crw,q=Math.max(0,qty(s,x)-d.length),u=num(s.price),L=[];
  if(q&&u){L.push({t:`${fa(q)} واحد × ${fa(u)}`,c:'#444',s:18});L.push({t:fa(q*u),b:1})}L.push({t:`${fa(d.length)} دندان با ایمپلنت همین طرح (روکش در ایمپلنت حساب شده)`,c:'#777',s:15});return L}}
  const s=r.s[x.id],q=qty(s,x),L=[];if(!x.price)return L;
  if(x.price==='unit'){const u=num(s.price);if(q&&u){L.push({t:`${fa(q)} ${x.kind==='quad'?'Q':'واحد'} × ${fa(u)}`,c:'#444',s:18});L.push({t:fa(q*u),b:1})}}
  else if(x.price==='flat'){const v=rowTotals(r,x).flat;if(v)L.push({t:fa(v),b:1})}
  else if(x.price==='aox'){const t=rowTotals(r,x),Lg=!!s.isel['t:long'];if(Lg){if(t.flat)L.push({t:`پایه‌ها: ${fa(t.flat)}`,c:'#444',s:17});if(t.pros)L.push({t:`پروتز: ${fa(t.pros)}`,c:'#444',s:17})}else{if(q){const m=['U','L'].map(j=>aoxMix(s,j));const tot=k=>m.reduce((a,x)=>a+x[k],0);if(tot('p'))L.push({t:`${fa(tot('p'))} پلاس × ${fa(num(s.ip.cb))}`,c:'#444',s:17});MXT.forEach(([k,l,pk])=>{if(tot(k))L.push({t:`${fa(tot(k))} ${l} × ${fa(num(s.ip[pk]))}`,c:'#444',s:17})})}if(t.pros)L.push({t:`پروتز: ${fa(qty(s,x))} پایه × ${fa(num(s.price))}`,c:'#444',s:17})}if(t.flat+(t.pros||0))L.push({t:fa(t.flat+(t.pros||0)),b:1})}
  else if(x.price==='items'){let sum=0;if(x.base){const bq=teethQty(s,x),u=num(s.price);if(bq&&u){sum+=bq*u;L.push({t:`جراحی: ${fa(bq)}×${fa(u)}`,c:'#444',s:17})}}x.items.forEach(it=>{if(regP(x,it)){RQD.forEach(q=>{const iq=itemQ(s,it,q),u=qPrice(s,it,q);if(iq&&u){sum+=iq*u;L.push({t:`${it.l} ${q}: ${fa(iq)}×${fa(u)}`,c:'#444',s:17})}});return}const iq=itemQty(s,it),u=num(s.ip[it.k]);if(iq&&u){sum+=iq*u;L.push({t:`${it.l}: ${fa(iq)}×${fa(u)}`,c:'#444',s:17})}});if(sum)L.push({t:fa(sum),b:1})}
  else{const rt0=rowTotals(r,x),t=rt0.brand;if(x.id==='imp'&&rt0.pros){L.push({t:`روکش: ${fa(q)}×${fa(num(r.s.crw.price))}`,c:'#444',s:16});L.push({t:`= ${fa(rt0.pros)}`,c:'#444',s:16})}if(x.prosJaw&&chipSel(s)&&num(s.price))L.push({t:`پروتز: ${fa(chipSel(s))} فک × ${fa(num(s.price))}`,c:'#444',s:17});if(q)L.push({t:`${fa(q)} ${x.price==='implantBrand'?'پایه':'واحد'}`,c:'#444',s:17});BRANDS.forEach(b=>{if(t[b.k])L.push({t:`${b.n}: ${fa(t[b.k])}`,b:b.k===r.brand,s:b.k===r.brand?19:17,c:b.k===r.brand?INK:'#555'})})}
  return L}
/* priceLines__1: pl9 (owner, 2026-11-05) (3) PDF: the same left-to-right line, anesthesia / sedation by its own tariff (was js/plan/008-pl9.js) */
function priceLines__1(r, x) { const L = priceLines__0.apply(this, arguments); try { if (x.id === 'anes') { const s = r.s[x.id], it = (x.items || []).find(i => itemQty(s, i)); if (it) { const v = rowTotals(r, x).flat; return v ? [{ t: it.l, c: '#444', s: 17 }, { t: fa(v), b: 1 }] : L } } return pl9PL(r, x, L) } catch (e) { return L } }
/* priceLines: layers folded (was js/plan/059-m11.js, js/plan/095-m43a.js, js/plan/098-m43d.js, js/plan/124-m55a.js) */
function priceLines(r,x){let L=priceLines__1.apply(this,arguments);
  /* m11 (owner, 2026-11-11) 5: uncover line */try { const t = m11UncTxt(r, x); if (t && Array.isArray(L)) L.unshift({ t, c: '#444', s: 16 }) } catch (e) { }
  /* m43a (owner, 2026-11-17): the PDF price column of the special rows */try{if(x&&x.id==='imp'&&Array.isArray(L)&&r&&r.s&&r.s.imp){const s=r.s.imp,M=M43A.mix(s);if(M.n){const q=qty(s,x),rt=rowTotals(r,x),LRM='‎';let last=-1;
    L=L.map((o,i)=>{const b=BRANDS.find(b=>typeof o.t==='string'&&o.t.startsWith(b.n+': '));if(!b)return o;last=i;return Object.assign({},o,{t:`${b.n}: ${LRM}${fa(Math.max(0,q-M.n))} × ${fa(num(s.bp[b.k]))} + خاص = ${fa(rt.brand[b.k])}`})});
    if(last>=0){const add=M43A.parts(s,M).map(t=>({t:'خاص: '+LRM+t,c:'#444',s:16}));L.splice(last+1,0,...add);
      try{const c=mctx(),W=C.priceW-28;L.forEach(o=>{let z=o.s||20;while(z>10&&Wd(c,o.t,{s:z,w:o.b?800:400})>W)z--;o.s=z})}catch(e){}}}}}catch(e){console.error('m43a pdf',e)}
  /* m43d (owner, 2026-11-17): PMMA / Essix / denture lines */try{if(x&&x.id==='tmp'&&r&&r.s&&m43dNewm(r.s.tmp)){const c=M43D.sync(r.s.tmp),P=M43D.parts(c);L=[];
    P.forEach(a=>{if(a[1])L.push({t:`${a[2]}: ${M43D.LRM}${fa(a[0])} ${a[3]} × ${fa(a[1])}`,c:'#444',s:17})});if(c.sum)L.push({t:fa(c.sum),b:1});
    try{const cx=mctx(),W=C.priceW-28;L.forEach(o=>{let z=o.s||20;while(z>10&&Wd(cx,o.t,{s:z,w:o.b?800:400})>W)z--;o.s=z})}catch(e){}}}catch(e){console.error('m43d pdf',e)}
  /* m55a (owner, 2026-11-18): the PDF price column */try { if (x && x.id === 'imp' && Array.isArray(L) && r && r.s && r.s.imp) { const s = r.s.imp, rt = rowTotals(r, x); if (!rt.m55) return L;
  const q = qty(s, x), N = rt.m55.n + ((rt.m43 || {}).n || 0), LRM = '‎'; let last = -1;
  L = L.filter(o => !(typeof o.t === 'string' && o.t.startsWith('خاص: '))).map((o, i) => { const b = BRANDS.find(b => typeof o.t === 'string' && o.t.startsWith(b.n + ': ')); if (!b) return o; return Object.assign({}, o, { t: `${b.n}: ${LRM}${fa(Math.max(0, q - N))} × ${fa(num(s.bp[b.k]))} + خاص = ${fa(rt.brand[b.k])}`, _b: 1 }) });
  L.forEach((o, i) => { if (o._b) last = i });
  if (last >= 0) { L.splice(last + 1, 0, ...m55Parts(s, rt).map(t => ({ t: 'خاص: ' + LRM + t, c: '#444', s: 16 }))); try { const c = mctx(), W = C.priceW - 28; L.forEach(o => { let z = o.s || 20; while (z > 10 && Wd(c, o.t, { s: z, w: o.b ? 800 : 400 }) > W) z--; o.s = z }) } catch (e) { } }
  L.forEach(o => delete o._b) } } catch (e) { console.error('m55a pdf', e) }
  return L}

