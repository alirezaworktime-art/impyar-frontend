/* order sheet: title, info table, specs and the start / send / print buttons */
function orderSheetHeadHtml(J){const o=J.order,d=o.data||{},me=L2.me||{},lab=ROLE==='lab',steps=J.steps||[],rec=lab&&(me.recep||me.sup);
  const info=[['پزشک',d.doc||o.doc],['نوع کار',d.wt],['پروسه',d.procName],['طراح',d.designer&&d.designer.name],['جعبه',d.box&&faD(d.box)],['تحویل',jDay(o.due)],['ثبت',formatJalaliDate(o.created)],['رنگ',d.shade],['اولویت',d.prio==='urgent'?'فوری':'']].filter(r=>r[1]);
  const xo=Object.assign({},o,{steps});
  return `<div class="row1"><h3 style="margin:0">${esc(o.name)} <span class="meta tnum">#${formatLabOrderNumber(o.no)}</span></h3>${o.st==='making'&&areAllStepsFinished(xo)?'<span class="pill done">آماده‌ی ارسال</span>':`<span class="pill ${LSTC[o.st]||''}">${esc(LST[o.st]||o.st)}</span>`}</div>
    <div class="l2info">${info.map(([k,v])=>`<div><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>
    <div class="meta">دندان‌ها (FDI): <b class="tnum">${esc(formatSortedFdiTeeth(d.teeth)||'—')}</b>${d.teeth&&d.teeth.length?' · '+esc(toothTxt(d.teeth)):''}</div>
    <div class="labcard"><div class="spec">${labSpecs(d)}</div></div>${d.note?`<div class="meta">${esc(d.note)}</div>`:''}${d.redoNote?`<div class="meta late">آخرین اصلاح: ${esc(d.redoNote)}</div>`:''}
    <div class="acts" style="margin:8px 0">${lab&&L2_SEG.new(xo)&&rec?`<button class="btn sm main" type="button" data-l2start="${esc(o.id)}">${o.st==='redo'&&steps.length?'شروع اصلاح':'دریافت و شروع کار'}</button>`:''}${lab&&L2_SEG.send(xo)&&rec?`<button class="btn sm main" type="button" data-l2send="${esc(o.id)}">ارسال به کلینیک</button>`:''}<button class="btn sm ghost" type="button" data-l2prt="${esc(o.id)}">چاپ برگه‌ی سفارش</button><button class="btn sm ghost" type="button" data-l2lbl="${esc(o.id)}">چاپ برچسب</button></div>`}

/* order sheet: table of the making steps */
function orderStepsHtml(J){const o=J.order,me=L2.me||{},lab=ROLE==='lab',steps=J.steps||[],xo=Object.assign({},o,{steps});
  return `<h3 class="pf-h">مراحل ساخت</h3>`+(steps.length?`<div class="ftsc"><table class="tbl ftbl l2st"><thead><tr><th>#</th><th>مرحله</th><th>وضعیت</th><th>کارمند</th><th>زمان</th><th></th></tr></thead><tbody>${steps.map(s=>{const av=s.st==='pend'&&isLabStepAvailable(steps,s)&&o.st==='making',mine=lab&&isLabStepMine(s),f=getLabDepartment(s.dept).flags||{},late=o.st==='making'&&isLabStepLate(xo,s);const B=[];
      if(mine&&av)B.push(`<button class="btn sm main" type="button" data-l2step="accept" data-lid="${esc(o.id)}" data-sid="${esc(s.id)}">${f.single?'پذیرش و تکمیل':'پذیرش'}</button>${f.single?'':`<button class="btn sm" type="button" data-l2step="quick" data-lid="${esc(o.id)}" data-sid="${esc(s.id)}">انجام شد</button>`}`);
      if(mine&&s.st==='acc'&&(s.acc_by===me.id||me.sup))B.push(`<button class="btn sm main" type="button" data-l2step="done" data-lid="${esc(o.id)}" data-sid="${esc(s.id)}">تکمیل</button>`);
      if(lab&&(mine||me.sup))B.push(`<button class="btn sm ghost" type="button" data-l2step="note" data-lid="${esc(o.id)}" data-sid="${esc(s.id)}">یادداشت</button>`);
      if(lab&&me.sup&&o.st==='making'){if(!isLabStepFinished(s))B.push(`<button class="btn sm ghost" type="button" data-l2step="assign" data-lid="${esc(o.id)}" data-sid="${esc(s.id)}">ارجاع</button>`,`<button class="btn sm ghost" type="button" data-l2step="skip" data-lid="${esc(o.id)}" data-sid="${esc(s.id)}">رد شدن</button>`);if(s.st!=='pend')B.push(`<button class="btn sm ghost danger" type="button" data-l2step="reopen" data-lid="${esc(o.id)}" data-sid="${esc(s.id)}">برگشت به این مرحله</button>`)}
      return `<tr class="${av?'l2av':''}${late?' l2late':''}"><td class="tnum">${fa(s.idx+1)}${s.grp?'<small> ∥</small>':''}</td><td><b>${esc(s.dname)}</b>${f.upload?' <small class="meta">(فایل)</small>':''}${s.note?`<div class="meta">${esc(s.note)}</div>`:''}</td><td><span class="pill ${L2_STC[s.st]}">${av?'نوبت این مرحله':L2_STL[s.st]}</span>${late?' <b class="late">دیر</b>':''}</td>
        <td class="meta">${esc(s.done_name||s.acc_name||'')}${s.asg_name?`<div>ارجاع: ${esc(s.asg_name)}</div>`:''}</td><td class="meta">${s.done_at?esc(formatJalaliDateTime(s.done_at)):s.acc_at?'از '+esc(formatJalaliDateTime(s.acc_at)):''}</td><td><div class="acts">${B.join('')}</div></td></tr>`}).join('')}</tbody></table></div>`:`<div class="empty">${lab?'هنوز کار شروع نشده؛ «دریافت و شروع کار» را بزنید تا مراحل از پروسه‌ی نوع کار ساخته شود.':'لابراتوار هنوز کار را شروع نکرده است.'}</div>`)}

/* order sheet: uploaded files and the upload box */
function orderFilesHtml(J){const o=J.order,lab=ROLE==='lab';
  const F=J.files||[],canUp=ROLE!=='manager'&&!['done','cancel'].includes(o.st);
  return `<h3 class="pf-h">فایل‌ها (اسکن، طرح، عکس)</h3>${F.length?`<div class="list">${F.map(f=>{const ext=(f.name.match(/\.([a-z0-9]+)$/i)||[])[1]||'',m3=/^(stl|ply)$/i.test(ext),img=/^(jpg|jpeg|png|webp)$/i.test(ext);
      return `<div class="item l2f"><div class="row1"><div><b dir="ltr">${esc(f.name)}</b><div class="meta">${esc(L2_FKL[f.kind]||'')} · ${formatFileSize(f.size)} · ${esc(f.by||'')} · ${esc(formatJalaliDateTime(f.at))}${f.done?'':' · <b class="late">ناقص</b>'}</div></div>
        <div class="acts">${f.done&&m3?`<button class="btn sm main" type="button" data-l2v3="${esc(f.id)}">نمایش سه‌بعدی</button>`:''}${f.done&&/\.(webm|ogg|oga|m4a|mp3|wav|aac)$/i.test(f.name)?`<button class="btn sm main" type="button" data-l2aud="${esc(f.id)}">▶ پخش صدا</button>`:''}${f.done&&img?`<button class="btn sm ghost" type="button" data-l2img="${esc(f.id)}">دیدن</button>`:''}${f.done?`<button class="btn sm ghost" type="button" data-l2dl="${esc(f.id)}">دانلود</button>`:''}${ROLE!=='manager'?`<button class="btn sm ghost danger" type="button" data-l2fdel="${esc(f.id)}">حذف</button>`:''}</div></div></div>`}).join('')}</div>${F.filter(f=>f.done&&/\.(stl|ply)$/i.test(f.name)).length>1?`<div class="acts"><button class="btn sm ghost" type="button" data-l2v3="all">نمایش همه‌ی اسکن‌ها با هم</button></div>`:''}`:'<div class="empty">فایلی گذاشته نشده.</div>'}
    ${canUp?`<div class="l2up"><select id="l2fk">${Object.entries(L2_FKL).map(([k,l])=>`<option value="${k}"${(lab?'design':'scan')===k?' selected':''}>${l}</option>`).join('')}</select><label class="btn sm">افزودن فایل<input type="file" id="l2file" multiple hidden accept=".webm,.ogg,.m4a,.mp3,.wav,.aac,.stl,.ply,.obj,.zip,.rar,.7z,.dcm,.3oxz,.constructioninfo,.jpg,.jpeg,.jfif,.png,.webp,.heic,.heif,.gif,.bmp,.tif,.tiff,.pdf,.mp4,.mov,.html,.htm,.txt"></label><span class="meta" id="l2upM"></span></div>`:''}`}

/* order sheet: returns and corrections */
function orderReturnsHtml(J){let h='';
  const R=J.rets||[];if(R.length)h+=`<h3 class="pf-h">برگشت‌ها و اصلاح‌ها</h3><ul class="llog">${R.map(r=>`<li><b>${esc(L2_RK[r.kind]||r.kind)}</b>${r.dname?' · مرحله‌ی '+esc(r.dname):''}${r.designer?' · طراح: '+esc(r.designer):''}${r.suser?' · کارمند مرحله: '+esc(r.suser):''}${r.reason?' — '+esc(r.reason):''}<small>${esc(formatJalaliDateTime(r.at))}${r.by?' · '+esc(r.by):''}</small></li>`).join('')}</ul>`;
  return h}

/* the current stage and the clinic, above the info table */
function addOrderStageLine(){try{const box=$('l2In'),o=L2.ord.order,d=o.data||{};const p=box&&box.querySelector('.l2info');
  if(p&&!box.querySelector('.l4st'))p.insertAdjacentHTML('beforebegin',`<div class="meta l4st">مرحله: <b>${esc(getLabStageLabel(getOrderStage(o)))}</b>${d.clinic?' · کلینیک <b>'+esc(d.clinic)+'</b>':''}</div>`)}catch(e){}}

/* owner 2026-11-03: parts, typed notes, brands, test, notes, banner of a deleted order */
function addOrderDetails(){try{const box=$('l2In'),J=L2.ord,o=J.order,d=o.data||{},steps=J.steps||[],P=d.parts||[],lab=ROLE==='lab',sup=lab&&isLabSupervisor();if(!box)return;
  const rows=box.querySelectorAll('.l2st tbody tr');if(P.length)rows.forEach((tr,i)=>{const s=steps[i],c=tr.children[1];if(s&&s.part&&c){const p=P.find(q=>q.p===s.part);if(p)c.insertAdjacentHTML('afterbegin',`<small class="l6pt">${escapeHtmlOrBlank(p.label)}</small> `)}});
  let h='';if(d.del)h+=`<div class="qwarn">این سفارش حذف شده: ${escapeHtmlOrBlank(d.del.reason)} · ${escapeHtmlOrBlank(d.del.by)} · ${escapeHtmlOrBlank(formatJalaliDateTime(d.del.at))}${sup?` <button type="button" class="btn sm main" data-l6a="undel" data-lid="${escapeHtmlOrBlank(o.id)}">برگرداندن</button>`:''}</div>`;
  if(d.test)h+=`<div class="qwarn l6tw">در حال تست (${escapeHtmlOrBlank(formatJalaliDateTime(d.test.at))}): ${escapeHtmlOrBlank(d.test.items.join('، '))}${d.test.note?' — '+escapeHtmlOrBlank(d.test.note):''}</div>`;
  if(d.txt)h+=`<div class="l6blk"><b>توضیحات تایپ‌شده</b><div>${escapeHtmlOrBlank(d.txt)}</div></div>`;
  if(d.tbrand&&Object.keys(d.tbrand).length)h+=`<div class="l6blk"><b>برند هر دندان</b><div>${Object.keys(d.tbrand).map(k=>`<span class="pill" dir="ltr">${convertToothKeyToFdi(k)}: ${escapeHtmlOrBlank(d.tbrand[k])}</span>`).join(' ')}</div></div>`;
  if((d.notes||[]).length)h+=`<div class="l6blk"><b>یادداشت‌ها</b><ul class="llog">${d.notes.slice().reverse().map(n=>`<li>${escapeHtmlOrBlank(n.t)}<small>${escapeHtmlOrBlank(formatJalaliDateTime(n.at))} · ${escapeHtmlOrBlank(n.by)}</small></li>`).join('')}</ul></div>`;
  if(P.length)h+=`<div class="l6blk"><b>بخش‌های سفارش</b><div class="l5tw"><table class="tbl l5t"><thead><tr><th>بخش</th><th>دندان</th><th>نوع کار</th><th>پروسه</th><th>مرحله‌ی فعلی</th><th></th></tr></thead><tbody>${P.map(p=>{const ss=steps.filter(s=>s.part===p.p),c=ss.find(s=>s.st==='acc')||ss.find(s=>s.st==='pend'&&isLabStepAvailable(steps,s));
      return `<tr><td><b>${escapeHtmlOrBlank(p.label)}</b></td><td>${toothCrossHTML(p.teeth)}</td><td>${escapeHtmlOrBlank(p.wt)}</td><td>${escapeHtmlOrBlank(p.procName||'')}</td><td>${c?escapeHtmlOrBlank(c.dname)+' <span class="meta">('+escapeHtmlOrBlank(L2_STL[c.st])+')</span>':(ss.length&&ss.every(isLabStepFinished)?'<span class="pill done">تمام</span>':'—')}</td><td>${lab&&o.st==='making'?`<button type="button" class="btn sm ghost" data-l6a="reproc" data-lid="${escapeHtmlOrBlank(o.id)}" data-part="${escapeHtmlOrBlank(p.p)}">تغییر پروسه از این مرحله</button>`:''}</td></tr>`}).join('')}</tbody></table></div></div>`;
  else if(lab&&o.st==='making'&&steps.length&&(me=>me.sup||me.recep)(L2.me||{}))h+=`<div class="acts"><button type="button" class="btn sm ghost" data-l6a="reproc" data-lid="${escapeHtmlOrBlank(o.id)}">تغییر پروسه از این مرحله</button>${sup?`<button type="button" class="btn sm ghost" data-l6a="finish" data-lid="${escapeHtmlOrBlank(o.id)}">تکمیل همه مراحل</button>`:''}<button type="button" class="btn sm ghost" data-l6a="test" data-lid="${escapeHtmlOrBlank(o.id)}">موارد کنترل مشتری (تست)</button><button type="button" class="btn sm ghost" data-l6a="note" data-lid="${escapeHtmlOrBlank(o.id)}">یادداشت</button></div>`;
  if(h){const hd=[...box.querySelectorAll('h3.pf-h')].find(x=>x.textContent==='مراحل ساخت');if(hd)hd.insertAdjacentHTML('beforebegin',`<div class="l6det">${h}</div>`);else box.insertAdjacentHTML('beforeend',`<div class="l6det">${h}</div>`)}}catch(e){}}

/* implant fields in the info table */
function addOrderImplantInfo(){const d=((L2.ord||{}).order||{}).data||{},el=$('l2In');if(el&&(d.implant||(d.ctype||[]).length)){const i=el.querySelector('.l2info');if(i)i.insertAdjacentHTML('beforeend',`<div><small>ایمپلنت</small><b>${esc(d.implant||'—')}</b></div><div><small>روکش ایمپلنت</small><b dir="auto">${esc([(d.ctype||[]).join('، '),(d.cmat||[]).join('، ')].filter(Boolean).join(' · ')||'—')}</b></div>`)}}

/* archive messages to the lab, under the specs card */
function addOrderArchiveMessages() { try { const J = L2.ord, o = J && J.order, M = o && o.arcMsg; const w = $('l2In'); if (w && M && M.length) { const b = paperNotesBoxHtml(M.map(t => ({ t, to: ['lab'] })), ['lab']), c = w.querySelector('.labcard'); if (b && c && !w.querySelector('.a10box')) c.insertAdjacentHTML('afterend', b) } } catch (e) { } }

/* plan notes panel */
function addOrderPlanNotes(){try{const o=L2&&L2.ord&&L2.ord.order;const box=$('l2In');if(o&&o.plan&&box){const old=box.querySelector('.pk3n');if(old)old.remove();const row=box.querySelector('.row1');(row||box).insertAdjacentHTML(row?'afterend':'afterbegin',stageNotesPanelHtml(o.plan,'lab',{name:o.name||'',lab:ROLE==='lab'}));fillStageNotesPanel(box.querySelector('.pk3n'))}}catch(e){}}

/* owner 2026-11-16: the buttons and state pills of the step table follow the workbench rules */
function applyWorkbenchStepRules() {
  try { const J = L2.ord, box = $('l2In'); if (!J || !box || ROLE !== 'lab') return; const o = J.order, d = o.data || {}, me = L2.me || {}, rec = canDoLabReception(), sup = isLabSupervisor(), S = (J.steps || []).slice().sort((a, b) => a.idx - b.idx), id = esc(o.id);
    const tb = box.querySelector('table.l2st'); if (!tb) return; const rows = [...tb.querySelectorAll('tbody tr')]; if (rows.length !== S.length) return;
    S.forEach((s, i) => { const tr = rows[i], acts = tr.querySelector('.acts'); if (!acts) return; const a = `data-lid="${id}" data-sid="${esc(s.id)}"`, av = s.st === 'pend' && isLabStepAvailable(S, s) && o.st === 'making', cur = av || s.st === 'acc', B = [], fin = isFinalDispatchStep(s);
      const mP = me.id && av && s.asg === me.id, mA = me.id && s.st === 'acc' && s.acc_by === me.id;
      if (!fin && o.st === 'making') {
        if (mP) B.push(`<button class="btn sm main" type="button" data-m36="acc" ${a}>شروع کار</button>`);
        if (mA) B.push(`<button class="btn sm main" type="button" data-m36="done" ${a}>پایان و فرستادن به نفر بعد</button>`);
        if (mP || mA) B.push(`<button class="btn sm ghost" type="button" data-m36="back" ${a}>برگشت به پذیرش</button>`);
        if (sup && !mP && av && s.asg) B.push(`<button class="btn sm ghost" type="button" data-m36="accfor" ${a}>شروع به نام ${esc(s.asg_name || '')}</button>`);
        if (sup && !mA && s.st === 'acc') B.push(`<button class="btn sm ghost" type="button" data-m36="done" ${a}>ثبت پایان</button>`);
        if (rec && !isLabStepFinished(s)) B.push(`<button class="btn sm ${cur && !s.asg ? 'main' : 'ghost'}" type="button" data-m36="ref" ${a}>${s.asg ? 'تغییر انجام‌دهنده' : 'ارجاع'}</button>`);
        if (mP || mA || sup) B.push(`<button class="btn sm ghost" type="button" data-l2step="note" ${a}>یادداشت</button>`);
        if (sup && !isLabStepFinished(s)) B.push(`<button class="btn sm ghost" type="button" data-l2step="skip" ${a}>رد شدن</button>`);
        if (sup && s.st !== 'pend') B.push(`<button class="btn sm ghost danger" type="button" data-l2step="reopen" ${a}>باز کردن دوباره از این مرحله</button>`) }
      const keep = [...acts.querySelectorAll('[data-l8dc]')].map(x => x.outerHTML).join('');
      acts.innerHTML = B.join('') + keep;
      const pill = tr.querySelector('td:nth-child(3) .pill'); if (pill && s.st === 'pend') { if (fin) pill.textContent = 'با پذیرش'; else if (av && !s.asg) { pill.textContent = 'منتظر ارجاع'; pill.className = 'pill wait' } else if (av) pill.textContent = 'ارجاع به ' + (s.asg_name || '') } });
    if (d.back && !box.querySelector('.m36bk')) { const h3 = [...box.querySelectorAll('h3')].find(h => /مراحل ساخت/.test(h.textContent)); if (h3) h3.insertAdjacentHTML('afterend', `<div class="m36bk"><b>برگشت از ${esc(d.back.from || '')} (${esc(d.back.dname || '')}):</b> ${esc(d.back.text || '')}</div>`) }
  } catch (e) { console.error('m36 sheet', e) } }

function renderLabOrderDetail(){const J=L2.ord,o=J.order;
  let h=orderSheetHeadHtml(J);
  h+=orderStepsHtml(J);
  h+=orderFilesHtml(J);
  h+=orderReturnsHtml(J);
  h+=`<h3 class="pf-h">پیام‌ها و سابقه</h3>${labOrderLogHtml((o.log||[]).slice().reverse().slice(0,40).reverse())||'<div class="empty">—</div>'}`;
  $('l2In').innerHTML=h;const fi=$('l2file');if(fi)fi.onchange=()=>uploadLabOrderFiles(o.id,[...fi.files]);
  addOrderStageLine();
  addOrderDetails();
  /* owner 2026-11-03: actions plain staff cannot do are not shown */
  try{hideLabSupervisorActions($('l2In'))}catch(e){}
  try{addOrderImplantInfo();addLabStepDeptButtons()}catch(e){}
  addOrderArchiveMessages();
  addOrderPlanNotes();
  applyWorkbenchStepRules()}
async function uploadLabOrderFiles(lid, files) { const M = $('l2upM'), k = $('l2fk') ? $('l2fk').value : 'other'; let ok = 0; const bad = [];
  for (const f of files) { try { await uploadLabFile(lid, f, k, p => { if (M) M.textContent = f.name + ' — ' + fa(Math.round(p * 100)) + '٪' }); ok++ } catch (e) { bad.push(f.name + ': ' + e.message) } }
  if (M) M.textContent = ''; if (ok) toast(fa(ok) + ' فایل بارگذاری شد.'); if (bad.length) alertMsg('بارگذاری نشد:\n' + bad.join('\n')); loadLabOrderSheet(lid, true); if (ROLE === 'lab') pollLabOrders(true) }
