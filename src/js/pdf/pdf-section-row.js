/* one table row of the plan PDF: title, choices (chart, chips, notes), prices.
   owner, 2026-11-17: a plan on the old price shows only the old «نوع» line */
function sectionRow(r,x){
  try{if(x&&x.id==='tmp'&&x.groups&&x.groups.length===3&&r&&r.s&&!usesNewTemporaryTariff(r.s.tmp))return buildSectionRow(r,Object.assign({},x,{groups:[x.groups[0]]}))}catch(e){}
  return buildSectionRow(r,x)}
function buildSectionRow(r,x){const c=mctx(),s=r.s[x.id],sel=s.sel,pad=14,draws=[];let mh=0;const maxW=C.midW-2*pad;
  if(x.n){const n=x.n,jl=60,gap=12;const cw=Math.min(40,Math.floor((C.midW-2*pad-2*jl-gap)/(2*n))),ch=36;
    const gridW=cw*2*n+gap,gx=C.midL+(C.midW-gridW)/2;
    ['U','L'].forEach((j,ri)=>{const yo=ri*(ch+8);draws.push((cx,top)=>{const y=top+pad+yo;
      drawPdfText(cx,j==='U'?'بالا':'پایین',C.midR-pad,y+ch/2,{s:18,w:700,c:'#333'});
      for(let i=0;i<n;i++){const k=n-i;tooth(cx,gx+i*cw,y,cw-4,ch,k,!!sel[j+'R'+k])}
      cx.fillStyle=INK;cx.fillRect(gx+n*cw+gap/2-3,y-3,2.5,ch+6);
      for(let i=0;i<n;i++){const k=i+1;tooth(cx,gx+n*cw+gap+i*cw,y,cw-4,ch,k,!!sel[j+'L'+k])}})});
    draws.push((cx,top)=>{const y=top+pad+ch+4;cx.fillStyle='#999';cx.fillRect(gx,y-0.5,gridW-4,1)});
    mh=2*ch+8;
    const capY=mh;draws.push((cx,top)=>{const y=top+pad+capY+13;drawPdfText(cx,'راست بیمار',gx,y,{s:15,c:GREY,a:'left'});drawPdfText(cx,'چپ بیمار',gx+gridW-4,y,{s:15,c:GREY,a:'right'})});mh+=28;
    if(x.kind==='teeth'&&x.groups)mh+=drawChipLines(draws,chipLine(c,[].concat(...chipItems(c,x.groups,(gi,o)=>!!sel[gi+':'+o])),maxW),mh);
    const notes=[];
    if(x.cnt==='jaws')[['U','فک بالا'],['L','فک پایین']].forEach(([j,l])=>{if(num(s.jc[j]))notes.push(`تعداد کل ${l}: ${fa(num(s.jc[j]))}`)});if(x.both&&num(s.cnt))notes.push(`مجموع دو فک: ${fa(num(s.cnt))}`);
    if(x.cnt==='jaw')[['U','فک بالا'],['L','فک پایین']].forEach(([j,l])=>{if(num(s.jc[j]))notes.push(`Full EXT ${l}: ${fa(num(s.jc[j]))} عدد`)});
    if(notes.length){const yy=mh;draws.push((cx,top)=>drawPdfText(cx,notes.join('   ·   '),C.midR-pad,top+pad+yy+14,{s:19,w:800}));mh+=32}}
  if(x.id==='cbct'){const it=[{label:'نوع:',w:measurePdfText(c,'نوع:',{w:700,s:19})+16},...['CBCT','CT scan'].map(o=>{const on=(o==='CT scan')===!!s.isel['m:ct'];return {text:o,on,w:28+measurePdfText(c,o,{w:on?800:400,s:20})+26}})];
    [['z:1','CBCT زایگوما، تریگوئید و نازال'],['zs:1','CBCT ساب‌پریوستئال']].forEach(([zk,o])=>{if(s.isel[zk])it.push({text:o,on:true,w:28+measurePdfText(c,o,{w:800,s:20})+26})});mh+=drawChipLines(draws,chipLine(c,it,maxW),mh);
    if(s.isel['m:ct']){const yy=mh;draws.push((cx,top)=>drawPdfText(cx,CTTXT,C.midR-pad,top+pad+yy+15,{s:19,w:700}));mh+=30}}
  if(x.kind==='quad'){const cxm=(C.midL+C.midR)/2,bw=70,bh=34,yy=mh;
    draws.push((cx,top)=>{const y0=top+pad+yy,yc=y0+bh+4;cx.fillStyle=INK;cx.fillRect(cxm-1.5,y0,3,2*bh+8);cx.fillRect(cxm-2*bw,yc-1.5,4*bw,3);
      [['q1',-1,-1],['q2',1,-1],['q4',-1,1],['q3',1,1]].forEach(([k,dx,dy])=>{const on=!!sel[k],xc=cxm+dx*bw,ycc=yc+dy*(bh/2+2);
        checkbox(cx,xc+22,ycc,on);drawPdfText(cx,'Q',xc-6,ycc,{s:22,w:on?800:400,c:on?INK:'#888',a:'center'})});
      drawPdfText(cx,'راست بیمار',cxm-2*bw-10,yc,{s:15,c:GREY,a:'right'});drawPdfText(cx,'چپ بیمار',cxm+2*bw+10,yc,{s:15,c:GREY,a:'left'})});
    mh+=2*bh+18}
  else if(x.kind==='chips'){mh+=drawChipLines(draws,[].concat(...chipItems(c,x.groups,(gi,o)=>!!sel[gi+':'+o]).map(g=>chipLine(c,g,maxW))),mh);
    if(x.price==='aox'){mh+=drawChipLines(draws,chipLine(c,chipItems(c,[{l:'نوع (ایتالیایی)',o:['کلاسیک','لانگ']}],(gi,o)=>(o==='لانگ')===!!s.isel['t:long'])[0],maxW),mh);
      if(s.isel['t:long']&&(s.ip.ln||'').trim())wrap(c,'توضیحات: '+s.ip.ln.trim(),maxW,{s:19}).forEach(ln=>{const yy=mh;draws.push((cx,top)=>drawPdfText(cx,ln,C.midR-pad,top+pad+yy+15,{s:19}));mh+=30})}
    if(x.sgt){const th=Object.keys(sel).filter(k=>sel[k]&&isTooth(k));if(th.length)wrap(c,'محل پایه‌ها: '+toothTxt(th),maxW,{s:19,w:700}).forEach(ln=>{const yy=mh;draws.push((cx,top)=>drawPdfText(cx,ln,C.midR-pad,top+pad+yy+15,{s:19,w:700}));mh+=30})}}
  else if(x.kind==='items'&&x.items.every(it=>it.type==='quad')){const bw=46,bh=30,yy=mh,n=x.items.length;
    x.items.forEach((it,ii)=>{const cxm=C.midR-(C.midW/n)*(ii+.5);draws.push((cx,top)=>{const y0=top+pad+yy;
      drawPdfText(cx,it.l,cxm,y0+14,{s:19,w:800,a:'center'});const yt=y0+34,yc=yt+bh+4;cx.fillStyle=INK;cx.fillRect(cxm-1.5,yt,3,2*bh+8);cx.fillRect(cxm-2*bw,yc-1.5,4*bw,3);
      [['UR',-1,-1],['UL',1,-1],['LR',-1,1],['LL',1,1]].forEach(([q,dx,dy])=>{const on=!!s.isel[it.k+':'+q],xc=cxm+dx*bw,ycc=yc+dy*(bh/2+2);
        checkbox(cx,xc+32,ycc,on);const tt=on&&it.tn?itemToothList(s,it,q).map(z=>fa(z.slice(2))).join(','):'';drawPdfText(cx,q+(on&&it.qn?' ×'+fa(num(s.icnt[it.k+':'+q])||1):'')+(tt?' '+tt:''),xc-14,ycc,{s:tt?15:19,w:on?800:400,c:on?INK:'#888',a:'center'})})})});
    mh+=34+2*bh+16}
  else if(x.kind==='items'){const lines=[];x.items.forEach(it=>{
      if(it.type==='chips')lines.push(...chipLine(c,chipItems(c,[{l:it.l,o:it.o}],(gi,o)=>!!s.isel[it.k+':'+o])[0],maxW));
      else{const v=num(s.icnt[it.k]),tx=`${it.l}: ${v?fa(v)+' عدد':'—'}`;lines.push([{note:tx,w:measurePdfText(c,tx,{s:19,w:700})+48}])}});
    mh+=drawChipLines(draws,lines,mh)}
  if(x.id==='imp'&&(s.sp||[]).length){(s.sp||[]).forEach(r=>{const t='مورد خاص — '+(r.k?(isTooth(r.k)?toothTxt([r.k]):QNAME[r.k]||r.k)+': ':'')+[r.b,r.d?'Ø'+r.d:'',r.l?'طول '+r.l:''].filter(Boolean).join('، ');
    wrap(c,t,maxW,{s:19,w:700}).forEach(ln=>{const yy=mh;draws.push((cx,top)=>drawPdfText(cx,ln,C.midR-pad,top+pad+yy+15,{s:19,w:700}));mh+=30})})}
  if(x.text&&s.text){const lines=wrap(c,`${x.text}: ${s.text}`,maxW,{s:20,w:500});lines.forEach((ln,i)=>{const yy=mh+i*30;draws.push((cx,top)=>drawPdfText(cx,ln,C.midR-pad,top+pad+yy+15,{s:20,w:500}))});mh+=lines.length*30}
  else if(x.kind==='none'){draws.push((cx,top)=>drawPdfText(cx,'—',C.midR-pad,top+pad+15,{s:20,c:GREY}));mh+=30}
  const pl=priceLines(r,x),ph=pl.length*28;
  const lab=wrap(c,x.t,C.labW-2*pad,{s:21,w:800}),lh=lab.length*30+(x.pros?24:0);
  const h=Math.max(52,mh+2*pad,ph+2*pad,lh+2*pad);
  const b={h,table:true,draw(cx,top){
    box(cx,C.L,top,C.R-C.L,h,null,RULE,1.2);cx.fillStyle=RULE;cx.fillRect(C.labL,top,1.2,h);cx.fillRect(C.priceR,top,1.2,h);
    const ly=top+h/2-(lh)/2;lab.forEach((ln,i)=>drawPdfText(cx,ln,C.R-pad,ly+15+i*30,{s:21,w:800}));
    if(x.pros)drawPdfText(cx,'(پارت پروتز)',C.R-pad,ly+lab.length*30+10,{s:15,c:GREY});
    draws.forEach(d=>d(cx,top));
    const py=top+h/2-ph/2;if(pl.length)pl.forEach((p,i)=>drawPdfText(cx,p.t,C.priceR-pad,py+14+i*28,{s:p.s||20,w:p.b?800:400,c:p.c||INK}));
    else drawPdfText(cx,'—',C.L+C.priceW/2,top+h/2,{s:20,c:'#bbb',a:'center'})}};
  /* owner, 2026-11-12: «سایر کلینیک‌ها» — only the chosen options of a row */
  return M19.on&&chosenOptionsRow(r,x)||b}
/* a row with no tooth marked: the chart is left out, the choices are written; null = keep the full row */
function chosenOptionsRow(r, x) {
  try {
    if (x.id !== 'anes' && !(x.n && !teethSel(r.s[x.id]) && !((r.s[x.id].sp || []).length))) return null;
    const d = String(describeSection(r.s, x) || '').trim(); if (!d || d === '—') return null;
    const c = mctx(), pad = 14, ws = wrap(c, d, C.midW - 2 * pad, { s: 20, w: 700 }), lab = wrap(c, x.t, C.labW - 2 * pad, { s: 21, w: 800 }), h = Math.max(52, ws.length * 30 + 2 * pad, lab.length * 30 + 2 * pad);
    return { h, table: true, draw(cx, top) {
      box(cx, C.L, top, C.R - C.L, h, null, RULE, 1.2); cx.fillStyle = RULE; cx.fillRect(C.labL, top, 1.2, h); cx.fillRect(C.priceR, top, 1.2, h);
      const ly = top + h / 2 - lab.length * 15; lab.forEach((ln, i) => drawPdfText(cx, ln, C.R - pad, ly + 15 + i * 30, { s: 21, w: 800 }));
      const wy = top + h / 2 - ws.length * 15; ws.forEach((ln, i) => drawPdfText(cx, ln, C.midR - pad, wy + 15 + i * 30, { s: 20, w: 700 })) } }
  } catch (e) { return null } }

