/* perf2: PDF logo = login logo */const LOGO=new Image();LOGO.src=(document.querySelector('img.hero-logo')||{}).src||'';const logoReady=LOGO.decode?LOGO.decode().catch(()=>{}):Promise.resolve();
function drawLogo(cx,x,y,h){if(!LOGO.naturalWidth)return 0;const w=h*LOGO.naturalWidth/LOGO.naturalHeight;cx.drawImage(LOGO,x,y,w,h);return w}
function headerBlock(r,meta){if(M19.on)return otherClinicHeader(r);
  return {h:340,draw(cx,top){
  const lw=drawLogo(cx,C.L,top-2,96);drawPdfText(cx,SET.clinic||'',C.R,top+20,{s:22,w:800});drawPdfText(cx,SET.doctor||'',C.L+(lw?lw+14:0),top+20,{s:20,w:700,a:'left'});
  drawPdfText(cx,meta.title||'طرح درمان ایمپلنت',PW/2,top+70,{s:42,w:800,a:'center'});drawPdfText(cx,'(مشخصات فردی بیمار)',PW/2,top+112,{s:20,c:'#444',a:'center'});
  const y0=top+140,rowH=50,colW=(C.R-C.L)/3;box(cx,C.L,y0,C.R-C.L,rowH*3,null,RULE,1.2);cx.fillStyle='#bbb';cx.fillRect(C.L,y0+rowH,C.R-C.L,1);cx.fillRect(C.L,y0+2*rowH,C.R-C.L,1);
  const f=[['نام و نام خانوادگی',r.h.name],['کد ملی',r.h.nid],['سن',r.h.age],['تاریخ مراجعه',r.h.date],['موبایل',r.h.phone],['نام پزشک',r.h.doc],['پذیرنده',r.h.asst],['شهر',r.h.city],['تماس جهت هماهنگی',SET.phone]];
  f.forEach(([k,v],i)=>{const col=i%3,row=Math.floor(i/3),xr=C.R-col*colW-14,y=y0+row*rowH+rowH/2;drawPdfText(cx,k+':',xr,y,{s:17,c:'#555'});const kw=measurePdfText(cx,k+':',{s:17});
    const val=faD(v||'—');let vs=22;while(measurePdfText(cx,val,{s:vs,w:800})>colW-kw-36&&vs>14)vs--;drawPdfText(cx,val,xr-kw-10,y,{s:vs,w:800})});
  drawPdfText(cx,meta.dateLine||('تاریخ تأیید طرح: '+(meta.jalali||'')),C.R,top+316,{s:18,w:700,c:'#333'})}}}
/* plan header for a patient of another clinic: their logo and name */
function otherClinicHeader(r) { return { h: 318, draw(cx, top) { const D = 132;
    if (M19.img) { cx.save(); cx.beginPath(); cx.arc(C.L + D / 2, top + D / 2, D / 2, 0, 2 * Math.PI); cx.clip(); cx.drawImage(M19.img, C.L, top, D, D); cx.restore(); cx.strokeStyle = '#888'; cx.lineWidth = 2; cx.beginPath(); cx.arc(C.L + D / 2, top + D / 2, D / 2, 0, 2 * Math.PI); cx.stroke() }
    drawPdfText(cx, formatClinicTitle(M19.c.name), C.R, top + 34, { s: 36, w: 800 }); drawPdfText(cx, 'طرح درمان', PW / 2, top + 108, { s: 44, w: 800, a: 'center' });
    const y0 = top + 166, rh = 58, W = C.R - C.L; box(cx, C.L, y0, W, rh * 2, null, RULE, 1.2); cx.fillStyle = '#bbb'; cx.fillRect(C.L, y0 + rh, W, 1); cx.fillRect(C.L + W * 0.42, y0, 1, rh);
    const kv = (k, v, xr, y, maxW) => { drawPdfText(cx, k + ':', xr, y, { s: 18, c: '#555' }); const kw = measurePdfText(cx, k + ':', { s: 18 }); let vs = 24; while (measurePdfText(cx, v, { s: vs, w: 800 }) > maxW - kw - 30 && vs > 14) vs--; drawPdfText(cx, v, xr - kw - 10, y, { s: vs, w: 800 }) };
    kv('نام بیمار', faD(r.h.name || '—'), C.R - 14, y0 + rh / 2, W * 0.58); kv('تاریخ و ساعت', M19.when, C.L + W * 0.42 - 14, y0 + rh / 2, W * 0.42); kv('پزشک', M19.doc, C.R - 14, y0 + rh + rh / 2, W) } } }
/* Small header of the next pages; the file for another clinic carries that clinic's name. */
function miniHeader(r,meta){
  if(M19.on)return { h: 60, draw(cx, top) { drawPdfText(cx, 'طرح درمان · ' + (r.h.name || ''), C.R, top + 20, { s: 22, w: 800 }); drawPdfText(cx, formatClinicTitle(M19.c.name) + ' · ' + M19.when, C.L, top + 20, { s: 18, a: 'left', c: '#444' }) } };
  return {h:60,draw(cx,top){const lw=drawLogo(cx,C.L,top,40);drawPdfText(cx,(meta.title||'طرح درمان ایمپلنت')+' · '+(r.h.name||''),C.R,top+20,{s:22,w:800});drawPdfText(cx,meta.dateLine||('تاریخ تأیید: '+(meta.jalali||'')),C.L+(lw?lw+10:0),top+20,{s:18,a:'left',c:'#444'})}}}
function tableHead(){return {h:46,draw(cx,top){box(cx,C.L,top,C.R-C.L,46,'#e6e6e6',RULE,1.2);cx.fillStyle=RULE;cx.fillRect(C.labL,top,1.2,46);cx.fillRect(C.priceR,top,1.2,46);
  drawPdfText(cx,'شرح درمان',C.R-14,top+23,{s:19,w:800});drawPdfText(cx,'شماره دندان / توضیحات',(C.midL+C.midR)/2,top+23,{s:19,w:800,a:'center'});drawPdfText(cx,'قیمت (تومان)',C.L+C.priceW/2,top+23,{s:19,w:800,a:'center'})}}}
/* one table per implant brand: the fallback when the split tables cannot be made */
function brandTotalsTable(r,title){const T0=totals(r),eb=effBrand(r),rows=needBrand(r)?BRANDS.map(b=>({b,s:T0.surg[b.k],p:T0.pros,t:T0.surg[b.k]+T0.pros,c:cashFor(r,T0.surg[b.k],T0.pros)})):[{b:{k:r.brand,n:'جمع کل درمان'},s:T0.surg[eb],p:T0.pros,t:T0.surg[eb]+T0.pros,c:cashFor(r,T0.surg[eb],T0.pros)}];if(!needBrand(r)&&!title)title='جمع کل درمان';const rh=44,h=44+rh*(rows.length+1)+10;
  return {h,draw(cx,top){drawPdfText(cx,title||'جمع کل درمان به تفکیک برند ایمپلنت',C.R,top+20,{s:23,w:800});const y0=top+44,cols=[C.R,C.R-250,C.R-470,C.R-690,C.R-900,C.L];
    box(cx,C.L,y0,C.R-C.L,rh,'#e6e6e6');['برند ایمپلنت','پارت جراحی','پارت پروتز','جمع کل','پیش‌پرداخت نقد'].forEach((t,i)=>drawPdfText(cx,t,cols[i]-14,y0+rh/2,{s:18,w:800}));
    rows.forEach((x,i)=>{const y=y0+rh*(i+1),on=x.b.k===r.brand;if(on)box(cx,C.L,y,C.R-C.L,rh,FAINT);
      drawPdfText(cx,x.b.n+(on?'  (انتخاب بیمار)':''),cols[0]-14,y+rh/2,{s:19,w:on?800:500});[x.s,x.p,x.t,x.c].forEach((v,j)=>drawPdfText(cx,fa(v),cols[j+1]-14,y+rh/2,{s:j===2?21:19,w:j===2||on?800:400}))});
    box(cx,C.L,y0,C.R-C.L,rh*(rows.length+1),null,RULE,1.2);cols.slice(1,5).forEach(xx=>{cx.fillStyle='#bbb';cx.fillRect(xx,y0,1,rh*(rows.length+1))})}}}
/* two tables: surgery by brand, and prosthesis (the same for every brand) */
function splitTotalsTables(r,title){const T0=totals(r),p=r.pay||{},nb=needBrand(r),eb=effBrand(r),P=T0.pros||0,n1=String(p.opt)==='1'?num(p.n1):1,n3=num(p.n3)||1;
  const brands=nb?BRANDS:[{k:eb,n:(BRANDS.find(b=>b.k===eb)||{}).n||'جمع'}];
  const rows=brands.map(b=>{const S=T0.surg[b.k]||0;return {k:b.k,cells:[b.n+(nb&&b.k===r.brand?'  (انتخاب بیمار)':''),fa(S),fa(pdfCashAmount(r,S,P,'s')),pdfChequeText(r,S,fracS(r),n1,p.opt)]}});
  const t1=pdfPaymentTable(title||(nb?'الف) جراحی — به تفکیک برند ایمپلنت':'الف) جراحی'),['برند ایمپلنت','جمع پارت جراحی','پرداخت نقدی','چک‌ها'],rows,[200,240,240],row=>nb&&row.k===r.brand);
  if(!P)return t1;const S0=nb?(r.brand&&r.brand!=='ref'?T0.surg[r.brand]:Math.min(...BRANDS.map(b=>T0.surg[b.k]))):T0.surg[eb]||0;
  const t2=pdfPaymentTable('ب) پروتز — در همه‌ی برندها یکسان',['جمع پارت پروتز','پرداخت نقدی','چک‌ها'],[{cells:[fa(P),fa(pdfCashAmount(r,S0,P,'p')),pdfChequeText(r,P,fracP(r),n3,'')]}],[300,300],null);
  return {h:t1.h+t2.h+6,draw(cx,top){t1.draw(cx,top);t2.draw(cx,top+t1.h+6)}}}
function totalsBlock(r,title){
  let b=OC3.pdf?{h:0,draw(){}}:brandTotalsTable(r,title); // the PDF for another clinic has no price
  if(b.h){try{b=splitTotalsTables(r,title)}catch(e){b=brandTotalsTable(r,title)}}
  try { if (b && totals(r).pros > 0) { const h0 = b.h, d0 = b.draw; return { h: h0 + 34, draw(cx, top) { d0.call(this, cx, top); drawPdfText(cx, 'قیمت روکش‌ها به قیمت روز محاسبه خواهند شد.', C.R, top + h0 + 14, { s: 18, w: 700 }) } } } } catch (e) { } return b
}
/* the surgical guide and the general discount: both are already inside the amounts */
function addGuideAndDiscountLines(r,L){
  const T=totals(r);
  if(T.sgd)L.push(`گاید جراحی: ${PK1_J[T.sgd.j]} — ${fa(T.sgd.n)} × ${fa(T.sgd.a)} = ${fa(T.sgd.amt)} تومان (در پارت جراحی منظور شده)`);
  if(T.gd)L.push(`تخفیف کلی: ${fa(T.gd.d)} تومان از ${PK1_W[T.gd.w]}${T.gd.dS&&T.gd.dP?` (پارت جراحی ${fa(T.gd.dS)} · پارت پروتز ${fa(T.gd.dP)})`:''}${T.gd.why?' — دلیل: '+T.gd.why:''} (در مبالغ بالا کسر شده)`)}

/* the amounts of the surgery and prosthesis parts; nothing in the other-clinics PDF */
function partPaymentsBlock(r){
  if(OC3.pdf)return {h:0,draw(){}};
  const pt=payText(r),bn=(BRANDS.find(b=>b.k===r.brand)||{n:''}).n,L=[];
  if(pt.surg)L.push(`پارت جراحی${bn&&needBrand(r)?' ('+bn+')':''}: ${pt.surg}`);if(pt.pros)L.push(`پارت پروتز: ${pt.pros}`);if(!L.length)L.push('—');
  if(needBrand(r))L.push(`برای سایر برندها هم پیش‌پرداخت: ${fa(pctS(r))}٪ پارت جراحی + ${fa(pctP(r))}٪ پارت پروتز (ستون آخر جدول).`);
  {const d=payBlockDates(r);if(d)L.push(d)}
  return textBlock('شرایط پرداخت',L)}

/* «شرایط پرداخت» in the PDF. The amounts of the parts are not written here, only the percents, the cheque
   dates, the guide and the discount; an empty amounts block means no payment text at all. */
function payBlock(r){
  let due=partPaymentsBlock(r);
  try{
    const extra=[];addGuideAndDiscountLines(r,extra);
    if(extra.length){const a=due,e=textBlock('',extra);due={h:a.h+e.h,keep:a.keep,draw(cx,top){a.draw(cx,top);e.draw(cx,top+a.h)}}}}catch(e){}
  if(!due||!due.h)return due;
  const L=[];
  try{
    if(needBrand(r))L.push(`برای سایر برندها هم پیش‌پرداخت: ${fa(pctS(r))}٪ پارت جراحی + ${fa(pctP(r))}٪ پارت پروتز (ستون پرداخت نقدی).`);{const d=payBlockDates(r);if(d)L.push(d)}
    addGuideAndDiscountLines(r,L)}catch(e){}
  if(!L.length)return {h:0,draw(){}};
  return textBlock('شرایط پرداخت',L)}
/* PDF block «وضعیت عمومی بیمار»; not printed for «سایر کلینیک‌ها» */
function medBlock(r){if(M19.on)return {h:0,draw(){}};
  const c=mctx(),L=medList(r.med),pad=14,maxW=C.R-C.L-2*pad,lines=[];
  (L.length?L:['مورد خاصی گزارش نشده است.']).forEach(t=>wrap(c,'• '+t,maxW,{s:19,w:L.length?700:400}).forEach(x=>lines.push(x)));
  const h=46+lines.length*30+pad;
  return {h:h+12,draw(cx,top){box(cx,C.L,top,C.R-C.L,40,'#e6e6e6',RULE,1.2);drawPdfText(cx,'وضعیت عمومی بیمار',C.R-pad,top+20,{s:19,w:800});
    box(cx,C.L,top+40,C.R-C.L,h-40,null,RULE,1.2);lines.forEach((ln,i)=>drawPdfText(cx,ln,C.R-pad,top+40+pad+12+i*30,{s:19,w:L.length?700:400,c:L.length?INK:'#555'}))}}}
function bigTitle(t){return {h:70,draw(cx,top){box(cx,C.L,top+10,C.R-C.L,50,'#e9e9e9');drawPdfText(cx,t,PW/2,top+36,{s:28,w:800,a:'center'})}}}

/* the «* قیمت…» line about prices */
function hasPriceNoteLine(lines){return Array.isArray(lines)&&lines.some(l=>/^\* قیمت/.test(String(l)))}

/* a title and wrapped lines; the other-clinics PDF has no price note */
function wrappedTextBlock(title,lines,o={}){
  if(OC3.pdf&&hasPriceNoteLine(lines))return {h:0,draw(){}};
  const c=mctx(),ws=[];lines.forEach(l=>wrap(c,l,C.R-C.L-20,{s:19}).forEach(x=>ws.push(x)));const h=(title?40:8)+ws.length*30+10;
  return {h,draw(cx,top){let y=top;if(title){drawPdfText(cx,title,C.R,top+20,{s:21,w:800});y+=40}ws.forEach((l,i)=>drawPdfText(cx,l,C.R-(o.indent||0),y+15+i*30,{s:19,c:o.c||INK}))}}}

/* plan for another clinic: an empty «جمع کل» box, the surgical guide and the doctor's notes instead of the price note */
function clinicTotalAndNotesBlock(){
  const B = [{ h: 64, draw(cx, top) { const y = top - 24 < M + 70 ? top : top - 24; box(cx, C.L, y, C.R - C.L, 56, '#f4f4f4', RULE, 1.2); cx.fillStyle = RULE; cx.fillRect(C.priceR, y, 1.2, 56); drawPdfText(cx, 'جمع کل (تومان)', C.R - 14, y + 28, { s: 21, w: 800 }) } }];
  const sg=M19.sg,g=sg && Q5_J[sg.j] ? [Q5_J[sg.j], (sg.t || []).length ? 'دندان‌ها: ' + toothTxt(sg.t) : '', sg.note || ''].filter(Boolean).join(' — ') : '';
  if(g)B.push(wrappedTextBlock('سرجیکال گاید',[faD(g)]),{h:8,draw(){}});
  if(M19.note)B.push(wrappedTextBlock('توضیحات پزشک',M19.note.split(/\n/)));
  const h=B.reduce((a,b)=>a+b.h,0);
  return {h,draw(cx,top){let y=top;B.forEach(b=>{b.draw(cx,y);y+=b.h})}}}

function textBlock(title,lines,o){
  if(M19.on&&hasPriceNoteLine(lines))return clinicTotalAndNotesBlock();
  return wrappedTextBlock(title,lines,o)}
/* signature boxes; a plan for another clinic has none */
function signBlock(sig){
  if(M19.on)return {h:0,draw(){}};
  return {h:150,draw(cx,top){const w=(C.R-C.L-30)/2;[['امضای بیمار',C.R],['مهر و امضای کلینیک',C.R-w-30]].forEach(([t,xr],i)=>{box(cx,xr-w,top+20,w,110,null,'#999',1.2);drawPdfText(cx,t,xr-14,top+42,{s:18,c:'#555'});if(!i&&sig){const ih=74,iw=Math.min(w-30,ih*sig.width/sig.height);cx.drawImage(sig,xr-w+14,top+50,iw,iw*sig.height/sig.width)}})}}}
/* signature box of the consent form; a guardian who signs for the patient gets a line above it */
function consentSign(r,sig,meta){const g=r&&r.h&&r.h.guard,byGuardian=!!(g&&g.name);
  return {h:byGuardian?234:200,draw(cx,top){
    if(byGuardian){drawPdfText(cx, 'امضاکننده: ولی / قیم بیمار — ' + g.name + (g.rel ? ' (' + g.rel + ')' : ''), C.R, top + 24, { s: 19, w: 700 });top+=34}
    drawPdfText(cx,'نام و نام خانوادگی بیمار: '+(r.h.name||''),C.R,top+30,{s:20,w:700});drawPdfText(cx,'تاریخ: '+(meta.jalali||''),C.L+200,top+30,{s:20,w:700,a:'left'});const w=420;box(cx,C.R-w,top+56,w,130,null,'#999',1.2);drawPdfText(cx,'امضای بیمار',C.R-14,top+78,{s:18,c:'#555'});if(sig){const ih=96,iw=Math.min(w-30,ih*sig.width/sig.height);cx.drawImage(sig,C.R-w+14,top+86,iw,iw*sig.height/sig.width)}}}}

