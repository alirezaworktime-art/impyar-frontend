/* lab order form: impression details and the work types' steps */
/* loForm layer 0 (base) */
function loForm__0(j){const o=LO,ch=(g,l)=>`<div class="grp"><span>${l}</span><div class="chips">${LO_OPT[g].map(v=>`<button type="button" class="chip" data-lo="${g}" data-lov="${esc(v)}" aria-pressed="${o[g]===v}">${esc(v)}</button>`).join('')}</div></div>`,F=o.F||Object.keys(LFOR),t=pr2T(j.pros);
  const oth=o.shade&&!PR2.SHADES.includes(o.shade);
  return `<div class="payform"><b>دستور کار تازه برای لابراتوار</b>
    <div class="grp"><span>این دستور کار برای ساخت</span><div class="chips">${F.map(k=>`<button type="button" class="chip" data-lofor="${k}" aria-pressed="${o.for===k}">${esc(LFOR[k]||pr2Lbl(k,t))}</button>`).join('')}</div><small class="note">بعد از «آماده» شدن کار در لابراتوار، بیمار به همین مرحله می‌رود.${(PR2.OPT[t]||[]).length?' تست اباتمنت و تست فریم اختیاری است.':''}</small></div>
    <div class="grp"><span>دندان‌ها${o.all.length?'':' (ایمپلنتی در جلسات جراحی ثبت نشده؛ در توضیح بنویسید)'}</span><div class="chips">${o.all.map(k=>`<button type="button" class="chip" data-lot="${k}" aria-pressed="${o.teeth.includes(k)}">${esc(toothTxt([k]))}${(o.pon||[]).includes(k)?' · پونتیک':''}</button>`).join('')}</div></div>
    <div class="grp"><span>روش قالب‌گیری</span><div class="chips">${Object.keys(PR2.METH).map(k=>`<button type="button" class="chip" data-lometh="${k}" aria-pressed="${o.meth===k}">${PR2.METH[k]}</button>`).join('')}</div></div>
    ${ch('type','نوع کار')}${ch('mat','جنس')}${ch('abut','اباتمنت')}${ch('ret','نوع اتصال')}
    <div class="grp"><span>رنگ (Shade)</span><div class="chips">${PR2.SHADES.map(s=>`<button type="button" class="chip" data-losh="${s}" aria-pressed="${o.shade===s}">${s}</button>`).join('')}<button type="button" class="chip" data-losh="*" aria-pressed="${!!(oth||o.shOth)}">سایر</button></div></div>
    <div class="fields"><label class="f">رنگ (Shade)<input id="lo_shade" class="ltr" placeholder="A2" value="${esc(o.shade)}"></label><label class="f">سیستم ایمپلنت<input id="lo_sys" value="${esc(o.sys)}"></label>
      <label class="f">تاریخ تحویل از لابراتوار<input id="lo_due" inputmode="numeric" value="${esc(jDay(o.due))}"><small class="dhint" id="lo_dueH">${esc(dayHint(o.due))}</small></label><label class="f">پزشک<input id="lo_doc" value="${esc(o.doc)}"></label></div>
    <label class="f">توضیح برای لابراتوار<textarea id="lo_note" rows="2">${esc(o.note)}</textarea></label>
    <div class="msg" id="loMsg"></div><div class="btns"><button class="btn" type="button" id="loSend">ارسال سفارش به لابراتوار</button><button class="btn ghost" type="button" id="loCancel">انصراف</button></div></div>`}
/* loForm layer 1 (was js/core/001-perf1.js, pref): scans + one button */
function loForm__1(j){let h=loForm__0.apply(this,arguments);
  const files=`<div class="grp l3files"><span>فایل اسکن و عکس (اختیاری) — STL، PLY، OBJ، ZIP، عکس، PDF</span><label class="btn sm ghost" style="width:fit-content">📎 انتخاب فایل یا عکس<input type="file" id="lo_files" multiple hidden accept=".webm,.ogg,.m4a,.mp3,.wav,.aac,.stl,.ply,.obj,.zip,.rar,.7z,.dcm,.3oxz,.constructioninfo,.jpg,.jpeg,.jfif,.png,.webp,.heic,.heif,.gif,.bmp,.tif,.tiff,.pdf,.mp4,.mov"></label>${LOF.length?`<ul class="l3fl">${LOF.map((f,i)=>`<li><span dir="ltr">${esc(f.name)}</span> <small>${l2Size(f.size)}</small><button class="btn sm ghost" type="button" data-lofx="${i}" aria-label="حذف">×</button></li>`).join('')}</ul>`:''}</div>`;
  h=h.replace('<div class="msg" id="loMsg"></div>',files+'<div class="msg" id="loMsg"></div>').replace('>ارسال سفارش به لابراتوار</button>','>ارجاع به لابراتوار</button>');return h}
/* loForm layer 2 (was js/core/001-perf1.js, ponly): abutment / pontic required */
function loForm__2(j){const M=l4Map(j),K=Object.keys(M);
    if(K.length){LO.all=K;LO.pon=K.filter(k=>M[k]==='p');if(!LO.teeth.length||LO.teeth.some(k=>!K.includes(k)))LO.teeth=K.slice()}else{LO.all=[];LO.teeth=[];LO.pon=[]}
    let h=loForm__1.apply(this,arguments);const A=K.filter(k=>M[k]==='a'),P=K.filter(k=>M[k]==='p');
    const blk=`<div class="l4map${A.length?'':' l4need'}"><div><b>پایه و پونتیک</b> <small class="note">(اجباری؛ پزشک روی چارت دندان تعیین می‌کند)</small><div class="meta">${A.length?'پایه‌ها: <b>'+esc(toothTxt(A))+'</b>'+(P.length?' · پونتیک: <b>'+esc(toothTxt(P))+'</b>':''):'<b class="late">هنوز تعیین نشده</b>'}</div></div><button class="btn sm${A.length?' ghost':' main'}" type="button" data-pmap="${esc(PF.id)}" data-pmn="${esc((fromDoc(PF.id,j.data||{}).h||{}).name||'')}">🦷 ${A.length?'ویرایش پایه و پونتیک':'تعیین پایه و پونتیک'}</button></div>`;
    h=h.replace('<div class="grp"><span>دندان‌ها',blk+'<div class="grp"><span>دندان‌های این سفارش').replace(' (ایمپلنتی در جلسات جراحی ثبت نشده؛ در توضیح بنویسید)',' (اول پایه و پونتیک را تعیین کنید)');return h}
/* loForm layer 3 (was js/core/001-perf1.js, hani): the whole order form = the sheet + scans (drop zone) + message / buttons */
function loForm__3(j){const base=loForm__2.apply(this,arguments);if(!LO)return base;
  const i=base.indexOf('<div class="grp l3files">');const tail=i>=0?base.slice(i):base.slice(base.indexOf('<div class="msg" id="loMsg"></div>'));
  const drop=`<div class="h9drop" id="h9Drop" role="button" tabindex="0" aria-label="انتخاب فایل اسکن یا عکس" data-l8d="1"><b>بارگذاری فایل اسکن / عکس</b><span>برای انتخاب فایل اینجا بزنید، یا فایل را بکشید و اینجا رها کنید</span></div>`;
  return `<div class="payform h9form">${h9HTML(j)}${drop}${tail.replace('<span>فایل اسکن و عکس (اختیاری) — STL، PLY، OBJ، ZIP، عکس، PDF</span>','<span>STL، PLY، OBJ، ZIP، عکس، PDF (اختیاری)</span>')}`}
/* loForm layer 4 (was js/core/001-perf1.js, fix7c): «ساخت برای» limited to the allowed pieces (f7cLF) */
function loForm__4(j){return f7cLF(loForm__3).apply(this,arguments)}
/* loForm layer 5 (was js/lab/018-up2.js, up2): tick the file's scans for the order */
function loForm(j) { let h = loForm__4.apply(this, arguments); try { const pid = PF && PF.id, F = pid && UP2.c[pid] ? UP2.c[pid].files : [];
    if (pid && !UP2.c[pid]) up2Load(pid).then(f => { if (f.length && PF && PF.id === pid && LO) { try { loRead() } catch (x) { } renderFile() } }).catch(() => { });
    if (F.length) h = h.replace('<div class="msg" id="loMsg"></div>', `<div class="grp up2pick"><span>اسکن‌های پرونده برای این سفارش (بدون بارگذاری دوباره)</span><div class="chips">${F.map(f => `<button type="button" class="chip" data-up2a="${esc(f.id)}" aria-pressed="${UP2.sel.has(f.id)}" dir="ltr">${esc(f.name)}</button>`).join('')}</div></div><div class="msg" id="loMsg"></div>`) } catch (e) { } return h }
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t||!LO)return;
  if(t.dataset.lometh){loRead();LO.meth=LO.meth===t.dataset.lometh?'':t.dataset.lometh;document.querySelectorAll('[data-lometh]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lometh===LO.meth));return}
  if(t.dataset.losh){loRead();if(t.dataset.losh==='*'){LO.shOth=true;LO.shade='';renderFile();const i=$('lo_shade');if(i)i.focus();return}LO.shOth=false;LO.shade=LO.shade===t.dataset.losh?'':t.dataset.losh;renderFile();return}});});

