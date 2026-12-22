/* ---------- hani: the lab work-order sheet («لابراتوار تخصصی حانی») replaces the lab order form; drop zone for scans;
   «توضیحات» = full white page for the tablet pen; the filled sheet goes to the lab as an image with the order ---------- */
const H9={crown:['post','PFM','Zirconia'],imp:['بیس و وکس','رزین پترن','رزین پیچ شونده','pmma','essix'],
  itype:['Implant (zirconia)','Implant (PFM)','سمان شونده','پیچ شونده','اسکروسمنت'],imat:['مونولیتیک','پرسلن']};
const H9N=[8,7,6,5,4,3,2,1];
function listPatientImplantBrands(j){const imp=placedImplantsOf(j);return [...new Set(Object.keys(imp).map(k=>imp[k].b).filter(Boolean))]}
/* The lab-order sheet starts filled from the patient's file. */
function initWorkOrderSheet(j){if(!LO)return;if(LO.h9)return LO.h9;const r=fromDoc(PF.id,j.data||{}),h=r.h||{},M=(j.pros||{}).map||{},imp=placedImplantsOf(j);
  const base=Object.keys(M).length?Object.keys(M).filter(k=>M[k]==='a'):Object.keys(imp),pon=Object.keys(M).filter(k=>M[k]==='p');
  const ses=((j.surg||{}).sessions||[]),asst=(ses.length&&ses[ses.length-1].asst)||'';
  LO.h9={doc:PROSDOC()||USERNAME||LO.doc||'',brand:listPatientImplantBrands(j).join('، ')||LO.sys||'',asst,name:h.name||'',file:'',day:jDay(tDay()),shade:LO.shade||'',age:h.age||'',
    photo:'',crown:[],imp:[],itype:[],imat:[],base:base.filter(k=>isTooth(k)),pon:pon.filter(k=>isTooth(k)),draw:'',drawN:0};
  /* file number: the patient's own, else the paper file */
  const f=LO.h9;try{if(f&&PF){const p=fromDoc(PF.id,(j&&j.data)||{}).h||{};f.file=String(p.file||p.pfile||'')}}catch(e){}
  return f}
function workOrderToothChartHTML(g,sel){const row=j=>`<div class="h9row" dir="ltr">${H9N.map(n=>workOrderToothButtonHTML(g,j+'R'+n,n,sel)).join('')}<b class="h9mid"></b>${H9N.slice().reverse().map(n=>workOrderToothButtonHTML(g,j+'L'+n,n,sel)).join('')}</div>`;
  return `<div class="h9chart"><div class="h9ct">${g==='base'?'پایه':'پونتیک'}</div>${row('U')}<div class="h9line"></div>${row('L')}</div>`}
function workOrderToothButtonHTML(g,k,n,sel){return `<button type="button" class="h9t" data-h9t="${g}" data-k="${k}" aria-pressed="${sel.includes(k)}">${n}</button>`}
function workOrderOptionHTML(g,v){const on=(LO.h9[g]||[]).includes(v);return `<button type="button" class="h9o" data-h9o="${g}" data-v="${esc(v)}" aria-pressed="${on}"><i></i><span dir="auto">${esc(v)}</span></button>`}
// One field of the lab order header: doctor, brand, assistant and shade are lists (not for the lab itself), the rest is free text.
function workOrderFieldHTML(k,l,o){if(!['doc','brand','asst','shade'].includes(k)||ROLE==='lab')return `<label class="h9f"><span>${l}</span><input data-h9f="${k}" value="${esc(LO.h9[k]||'')}"${o||''}></label>`;
  const v=LO.h9[k]||'',L=listWorkOrderOptions(k);if(v&&!L.includes(v))L.unshift(v);
  return `<label class="h9f"><span>${l}</span><select data-h9f="${k}"${k==='shade'?' class="ltr"':''}><option value="">—</option>${L.map(x=>`<option value="${esc(x)}"${x===v?' selected':''}>${esc(x)}</option>`).join('')}</select></label>`}
/* workOrderSheetHTML: fix7c «ساخت برای» limited to the allowed pieces (withAllowedLabPurposes) around the sheet; then «ایمپلنت» / «روکش ایمپلنت» required marks (work-order sheet, l8) */
function workOrderSheetHTML(){let h=withAllowedLabPurposes(workOrderSheetBaseHTML).apply(this,arguments);const st='<b class="l8req" aria-hidden="true">*</b>';
  h=h.replace('<div class="h9box"><span class="h9bl">ایمپلنت :</span>',`<div class="h9box" data-l8g="imp"><span class="h9bl">ایمپلنت : ${st}<small class="l8rq">یک گزینه</small></span>`)
    .replace('<div class="h9box h9ic"><span class="h9bl">روکش ایمپلنت :</span>',`<div class="h9box h9ic" data-l8g="ic"><span class="h9bl">روکش ایمپلنت : ${st}</span>`)
    .replace('<b dir="ltr">Type</b>',`<b dir="ltr">Type</b>${st}`).replace('<b dir="ltr">material</b>',`<b dir="ltr">material</b>${st}`);return h}
function workOrderSheetBaseHTML(j){const H=initWorkOrderSheet(j);
  let h=`<div class="h9sheet"><div class="h9hd"><div class="h9no">شماره: <b>—</b><small>(بعد از ارسال، شماره‌ی لابراتوار)</small></div><div class="h9tt">لابراتوار تخصصی حانی</div></div>
    <div class="h9grid">${workOrderFieldHTML('doc','نام پزشک :',' list="h9Docs"')}${workOrderFieldHTML('brand','برند :')}${workOrderFieldHTML('asst','نام دستیار :',' list="h9Assts"')}${workOrderFieldHTML('name','نام بیمار:')}${workOrderFieldHTML('file','شماره پرونده :')}${workOrderFieldHTML('day','تاریخ :',' inputmode="numeric"')}${workOrderFieldHTML('shade','رنگ کار :',' class="ltr" list="h9Shades"')}${workOrderFieldHTML('age','سن بیمار :',' inputmode="numeric"')}</div>
    <datalist id="h9Docs">${clinicDoctorNames().concat([SURGEON()]).map(x=>`<option value="${esc(x)}">`).join('')}</datalist><datalist id="h9Assts">${ASSTS().map(x=>`<option value="${esc(x)}">`).join('')}</datalist><datalist id="h9Shades">${(PR2.SHADES||[]).map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
    <div class="h9photo"><span>عکس دهانی :</span><button type="button" class="h9o" data-h9p="yes" aria-pressed="${H.photo==='yes'}"><i></i><span>دارد</span></button><button type="button" class="h9o" data-h9p="no" aria-pressed="${H.photo==='no'}"><i></i><span>ندارد</span></button></div>
    <div class="h9box"><span class="h9bl">روکش دندانی :</span>${H9.crown.map(v=>workOrderOptionHTML('crown',v)).join('')}</div>
    <div class="h9box"><span class="h9bl">ایمپلنت :</span>${H9.imp.map(v=>workOrderOptionHTML('imp',v)).join('')}</div>
    <div class="h9box h9ic"><span class="h9bl">روکش ایمپلنت :</span><div class="h9col"><b dir="ltr">Type</b>${H9.itype.map(v=>workOrderOptionHTML('itype',v)).join('')}</div><div class="h9col"><b dir="ltr">material</b>${H9.imat.map(v=>workOrderOptionHTML('imat',v)).join('')}</div></div>
    <div class="h9charts">${workOrderToothChartHTML('base',H.base)}${workOrderToothChartHTML('pon',H.pon)}</div>
    <div class="h9notes"><span>توضیحات :</span><button type="button" class="h9draw" id="h9Draw">${H.draw?`<img src="${H.draw}" alt="توضیحات">`:'<em>برای نوشتن با قلم تبلت بزنید</em>'}</button></div>
    <div class="h9sch"><span>تحویل از لابراتوار:</span><input id="lo_due" inputmode="numeric" value="${esc(jDay(LO.due))}"><small class="dhint" id="lo_dueH">${esc(dayHint(LO.due))}</small>
      <span>ساخت برای:</span>${Object.keys(LFOR).map(k=>`<button type="button" class="chip" data-lofor="${k}" aria-pressed="${LO.for===k}">${LFOR[k]}</button>`).join('')}
      <span>روش قالب‌گیری:</span>${Object.keys(PR2.METH||{}).map(k=>`<button type="button" class="chip" data-lometh="${k}" aria-pressed="${LO.meth===k}">${PR2.METH[k]}</button>`).join('')}</div></div>`;
  /* v9: voice notes block */h=h.replace('<div class="h9sch">',voiceNotesHTML()+'<div class="h9sch">');
  /* work-order sheet: typed notes next to the pen, brand per tooth */{const H=LO&&LO.h9;if(!H)return h;
  h=h.replace('<div class="h9notes"><span>توضیحات :</span>',`<div class="h9notes h6n"><span>توضیحات :</span><textarea class="h6txt" data-h9f="txt" rows="4" placeholder="توضیحات را اینجا تایپ کنید">${l6Esc(H.txt||'')}</textarea>`);
  return h.replace('<div class="h9notes',toothBrandsHTML(H)+'<div class="h9notes')}}
/* the whole order form = the sheet + scans (drop zone) + the existing message / buttons */
/* labOrderFormHtml layer: folded into labOrderFormHtml (js/core/001-perf1.js) */
/* sheet → order fields the lab system already understands */
function fillOrderFromSheet(){
  const H=LO&&LO.h9;if(!H)return;const base=H.base.filter(isTooth),pon=H.pon.filter(isTooth),all=[...new Set(base.concat(pon))];
  LO.teeth=all;LO.all=[...new Set((LO.all||[]).concat(all))];LO.pon=pon;LO.shade=H.shade;LO.sys=H.brand;LO.doc=H.doc;
  const has=(g,v)=>(H[g]||[]).includes(v);LO.mat=has('itype','Implant (zirconia)')||has('crown','Zirconia')?'زیرکونیا':has('itype','Implant (PFM)')||has('crown','PFM')?'PFM':LO.mat;
  LO.ret=has('itype','پیچ شونده')||has('itype','اسکروسمنت')?'پیچی':has('itype','سمان شونده')?'سمانی':LO.ret;LO.type=pon.length?'بریج':all.length===1?'روکش تک':LO.type;
  const L=[['عکس دهانی',H.photo==='yes'?'دارد':H.photo==='no'?'ندارد':''],['روکش دندانی',H.crown.join('، ')],['ایمپلنت',H.imp.join('، ')],['روکش ایمپلنت',H.itype.concat(H.imat).join('، ')],['نام دستیار',H.asst],['شماره پرونده',H.file],['سن بیمار',H.age]].filter(x=>x[1]).map(x=>x[0]+': '+x[1]);
  LO.note=('برگه‌ی دستورکار — '+L.join(' · ')+(H.draw?' · توضیحات دست‌نویس در تصویر برگه':'')).slice(0,990)}

function addVoiceNoteCount(){
  const n=listVoiceFiles().length;
  if(n&&LO&&!/توضیح صوتی/.test(LO.note))LO.note=(LO.note+' · '+fa(n)+' توضیح صوتی پیوست است').slice(0,1000)}

/* brand of every tooth and the free text of the sheet */
function addToothBrandsAndText(){
  const H=LO&&LO.h9;if(!H)return;const X=readWorkOrderExtras(H),k=Object.keys(X.tbrand),ex=[];LO.tbrand=X.tbrand;LO.txt=X.txt;
    if(k.length){LO.sys=[...new Set(Object.values(X.tbrand))].join('، ');ex.push('برند هر دندان: '+k.map(t=>l6Fdi(t)+' '+X.tbrand[t]).join('، '))}
    if(X.txt)ex.push('توضیحات: '+X.txt);if(ex.length)LO.note=(String(LO.note||'')+' · '+ex.join(' · ')).slice(0,1000)}

function applyWorkOrderSheet(){
  fillOrderFromSheet();
  try{addVoiceNoteCount()}catch(e){}
  try{addToothBrandsAndText()}catch(e){}}
function readWorkOrderSheet(){if(!LO||!LO.h9)return;document.querySelectorAll('[data-h9f]').forEach(i=>{LO.h9[i.dataset.h9f]=i.value});const d=$('lo_due');if(d){const iso=parseJalaliDate(d.value);LO.dueTxt=d.value;LO.due=iso||''}}

/* the base / pontic chart is the prosthesis map: save it before the order (the server refuses an order without it) */
async function saveWorkOrderToothMap(){const H=LO&&LO.h9;if(!H||!PF)return;const M={};H.base.forEach(k=>M[k]='a');H.pon.forEach(k=>M[k]='p');if(!Object.keys(M).length)return;
  const cur=(PF.j.pros||{}).map||{};if(JSON.stringify(Object.keys(cur).sort().map(k=>k+cur[k]))===JSON.stringify(Object.keys(M).sort().map(k=>k+M[k])))return;
  const r=await api('prosMap',{id:PF.id,map:M,note:'',by:USERNAME||ROLE_LBL[ROLE]||''});if(r&&r.pros&&PF.j)PF.j.pros=Object.assign(PF.j.pros||{},{map:r.pros.map})}
