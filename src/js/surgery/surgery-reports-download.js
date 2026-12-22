/* finished surgery: downloads (assistant) and settlement (consultant) */
let SD=null;
function openDone__0(rec,sg,settle){SD={rec,sg};const d=(sg.actual||0)-(sg.planned||0)-(sg.settledDiff||0);
  $('sdTitle').textContent=(settle?'تسویه‌ی اختلاف · ':'جراحی ثبت شد · ')+(rec.h.name||'');
  const imps=[];(sg.sessions||[]).forEach(ss=>Object.keys(ss.imp||{}).forEach(k=>imps.push(toothTxt([k])+' — '+impTxt(ss.imp[k]))));
  $('sdBody').innerHTML=(settle?`<div class="diffbox">هزینه‌ی اعلام‌شده: <b>${fa(sg.planned||0)}</b> تومان<br>هزینه‌ی کارهای انجام‌شده: <b>${fa(sg.actual||0)}</b> تومان<br>${sg.settledDiff?'قبلاً تسویه‌شده: <b>'+fa(sg.settledDiff)+'</b> تومان<br>':''}${d>0?`بیمار باید <b>${fa(d)}</b> تومان بیشتر بپردازد.`:d<0?`<b>${fa(-d)}</b> تومان کمتر از مبلغ اعلام‌شده است؛ بیمار بستانکار است.`:'اختلافی نیست.'}</div>`+(d>0?stFormHTML(d):d<0?rfFormHTML(-d):''):
      `<p class="note">${fa((sg.sessions||[]).length)} جلسه ثبت شد. ${d?'اختلاف هزینه با طرح برای تسویه به کارتابل مشاور رفت.':''}</p>`)+
    (settle?(sg.sessions||[]).map(ss=>{const ll=secLines(secFrom(ss.s||{}));return `<p class="note"><b>جلسه ${fa(ss.n||0)} · ${esc(ss.jalali||'')}</b><br>${ll.map(l=>esc(l.t+': '+l.d)).join('<br>')}</p>`}).join(''):'')+
    (imps.length?`<p class="note"><b>ایمپلنت‌ها:</b><br>${imps.map(esc).join('<br>')}</p>`:'');
  $('sdSettle').textContent=d>0?'ثبت تسویه':'تأیید تسویه';ST={k:'',d,n:1,first:'',bank:''};stRender();
  $('sdRx').hidden=!!settle||!CF_ON||(ROLE!=='surgery'&&ROLE!=='doctor');$('sdSettle').hidden=!settle;$('sdNoteW').hidden=!settle;$('sd_note').value='';$('sdMsg').textContent='';$('sgDone').hidden=false}
/* openDone layer 1 (was js/surgery/079-m31.js) */
function openDone__1(rec,sg,settle){const r=openDone__0.apply(this,arguments);try{const L=[];(sg.sessions||[]).forEach(ss=>(Array.isArray(ss.oth)?ss.oth:[]).forEach(o=>L.push(`<li>جلسه‌ی ${fa(ss.n||0)}: <b>${esc(o.t)}</b>${o.amt?' — '+fa(o.amt)+' تومان':''}</li>`)));const b=$('sdBody');if(L.length&&b&&!b.querySelector('.m31d'))b.insertAdjacentHTML('beforeend',`<div class="m31d"><h4 style="margin:8px 0 2px">سایر درمان‌ها</h4><ul class="rvl">${L.join('')}</ul></div>`)}catch(e){}return r}
/* openDone layer 2 (was js/finance/112-m50a.js) */
function openDone(rec, sg, settle) { M50 = null; const r = openDone__1.apply(this, arguments); try { if (settle && ROLE === 'staff' && ST && ST.d > 0) m50Mount() } catch (e) { console.error('m50a settle', e) } return r }
function openSettle(x){const rec=fromDoc(x.id,x.data||{});if(!rec.h.name)rec.h.name=x.name;openDone(rec,x.surg||{},true)}
async function surgRecord(id){const j=await api('get',{id});const r=fromDoc(id,j.data||{});['status','jalali'].forEach(k=>{if(j[k])r[k]=j[k]});return {r,sg:j.surg||{sessions:[]},settle:j.settle}}

/* PDFs: surgery report and the patient's implant card */
async function docPDF(r,meta,blocks,withMed){
  try{await Promise.race([logoReady,new Promise(z=>setTimeout(z,1500))])}catch(e){}
  try{await Promise.race([Promise.all([document.fonts.load(`400 20px Vazirmatn`),document.fonts.load(`800 20px Vazirmatn`)]),new Promise(z=>setTimeout(z,1500))])}catch(e){}
  const pages=[];let pg,y;const bottom=PH-M-36;
  const start=first=>{const cv=document.createElement('canvas');cv.width=PW;cv.height=PH;const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,PW,PH);pg={cv,cx};pages.push(pg);y=M;
    const hb=first?headerBlock(r,meta):miniHeader(r,meta);hb.draw(cx,y);y+=hb.h};
  start(true);if(withMed){const mb=medBlock(r);mb.draw(pg.cx,y);y+=mb.h}
  blocks.forEach(b=>{if(y+b.h>bottom)start(false);b.draw(pg.cx,y);y+=b.h});
  pages.forEach((p,i)=>T(p.cx,`صفحه ${fa(i+1)} از ${fa(pages.length)}`,PW/2,PH-M+6,{s:16,c:GREY,a:'center'}));
  const urls=pages.map(p=>p.cv.toDataURL('image/jpeg',0.82));const bytes=jpegPDF(urls.map(u=>({jpg:dataUrlBytes(u),w:PW,h:PH})));
  return new Blob([bytes],{type:'application/pdf'})}
function impTable(rows,cols0){const rh=44,cols=cols0||[['دندان',0.22],['برند و سیستم',0.34],['قطر × طول',0.2],['کاور / هیلینگ',0.24]],W=C.R-C.L,h=rh*(rows.length+1)+16;
  return {h,draw(cx,top){let x=C.R;box(cx,C.L,top,W,rh,'#e6e6e6',RULE,1.2);
    cols.forEach(([t,f])=>{T(cx,t,x-12,top+rh/2,{s:18,w:800});x-=W*f});
    rows.forEach((rw,i)=>{const yy=top+rh*(i+1);box(cx,C.L,yy,W,rh,i%2?FAINT:null,'#bbb',1);let xx=C.R;rw.forEach((v,ci)=>{const w=W*cols[ci][1];let fs=19;while(Wd(cx,v,{s:fs})>w-20&&fs>12)fs--;T(cx,v,xx-12,yy+rh/2,{s:fs});xx-=w})})}}}
const impRows=im=>Object.keys(im||{}).sort().map(k=>{const m=im[k];return [toothTxt([k]),[m.b,m.sys].filter(Boolean).join(' '),(m.d?'Ø'+m.d:'')+(m.d&&m.l?' × ':'')+(m.l?m.l:''),m.ht?(({heal:'اباتمنت',chl:'کاستومایز هیلینگ'}[m.ht]||'کاور'))+(m.hs?' '+m.hs:''):'—']});
function surgBlocks__0(sg){const blocks=[];
  (sg.sessions||[]).forEach(ss=>{blocks.push(bigTitle(`جلسه‌ی ${fa(ss.n||0)} جراحی — ${ss.jalali||jd(ss.at||ss.savedAt)||''}`));
    const S0=secFrom(ss.s||{}),ll=SECTIONS.filter(x=>rowUsed({s:S0,brand:'ko',pay:{}},x)).map(x=>{const who=SOLO.includes(x.id)?(ss.by||SURGEON()):((ss.sa||{})[x.id]||ss.asst||ss.by||'');const w2=(ss.sa2||{})[x.id];return [x.t,secDesc(S0,x)||'—',(SOLO.includes(x.id)?'':p5WhoTxt(Object.assign({},ss,{s:S0}),x))||who+(w2?' و '+w2:'')]});
    blocks.push(textBlock('کارهای انجام‌شده',[]));blocks.push(impTable(ll.length?ll:[['—','—','—']],[['کار',0.3],['شرح',0.4],['پزشک انجام‌دهنده',0.3]]));
    const rows=impRows(ss.imp);if(rows.length){blocks.push(textBlock('ایمپلنت‌ها',[]));blocks.push(impTable(rows))}
    const o=[];if(ss.note)o.push('توضیحات: '+ss.note);if(ss.by)o.push('جراح: '+ss.by);if(ss.asst)o.push('دستیار: '+ss.asst);Object.keys(ss.sa||{}).forEach(id=>{if(SEC[id])o.push('دستیار '+SEC[id].t+': '+ss.sa[id])});Object.keys(ss.sa2||{}).forEach(id=>{if(SEC[id])o.push('دستیار دوم '+SEC[id].t+': '+ss.sa2[id])});Object.keys(ss.st||{}).forEach(id=>{if(SEC[id])o.push('تفکیک '+SEC[id].t+': '+p5WhoTxt(Object.assign({},ss,{s:S0}),SEC[id]))});if(o.length)blocks.push(textBlock('',o))});
  if(sg.finished)blocks.push(textBlock('',['درمان جراحی به پایان رسید.']));
  return blocks}
/* surgBlocks layer 1 (was js/surgery/079-m31.js) */
function surgBlocks(sg){const B=surgBlocks__0.apply(this,arguments);try{const L=[];((sg||{}).sessions||[]).forEach(ss=>(Array.isArray(ss.oth)?ss.oth:[]).forEach(o=>L.push(`جلسه‌ی ${fa(ss.n||0)}: ${o.t}${o.amt?' — '+fa(o.amt)+' تومان':''}`)));if(L.length&&Array.isArray(B))B.push(textBlock('سایر درمان‌ها',L))}catch(e){}return B}
async function surgReportPDF(r,sg){const blocks=surgBlocks(sg);
  blocks.push(signBlock());
  return docPDF(r,{title:'گزارش جراحی ایمپلنت',dateLine:'تاریخ آخرین جلسه: '+(((sg.sessions||[]).slice(-1)[0]||{}).jalali||'')},blocks,true)}
async function implantCardPDF(r,sg){const rows=[];(sg.sessions||[]).forEach(ss=>impRows(ss.imp).forEach(rw=>rows.push(rw)));
  const blocks=[textBlock('ایمپلنت‌های کاشته‌شده',rows.length?[]:['ایمپلنتی ثبت نشده است.'])];if(rows.length)blocks.push(impTable(rows));
  blocks.push(textBlock('',['تاریخ جلسه‌ها: '+(sg.sessions||[]).map(ss=>ss.jalali).filter(Boolean).join('، '),'این کارت را نگه دارید و در هر مراجعه به دندانپزشک همراه داشته باشید.']));
  return docPDF(r,{title:'کارت ایمپلنت بیمار',dateLine:'کلینیک: '+(SET.clinic||'')},blocks,false)}
async function surgDownload(kind,r,sg){const b=kind==='card'?await implantCardPDF(r,sg):await surgReportPDF(r,sg);downloadBlob(b,safeName(r.h.name||'بیمار')+(kind==='card'?' - کارت ایمپلنت.pdf':' - گزارش جراحی.pdf'))}

