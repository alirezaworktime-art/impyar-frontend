__onReady(()=>{document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.lrole){LROLE=t.dataset.lrole;document.querySelectorAll('[data-lrole]').forEach(b=>b.setAttribute('aria-pressed',b===t));$('lgPwLbl').textContent='رمز ورود '+(ROLE_LBL[LROLE]||'');prefillSavedPassword();$('lg_pw').focus();return}
  if(t.id==='tabOut'){if(dirty&&!t.dataset.armed){t.dataset.armed='1';alertMsg('تغییرات این فرم ذخیره نشده. برای خروج دوباره بزنید.');setTimeout(()=>delete t.dataset.armed,4000);return}delete t.dataset.armed;logout();return}
  if(t.id==='tabQueue'){if(dirty&&!t.dataset.armed){t.dataset.armed='1';alertMsg('تغییرات این فرم ذخیره نشده. برای رفتن به کارتابل دوباره بزنید.');setTimeout(()=>delete t.dataset.armed,4000);return}
    delete t.dataset.armed;dirty=false;show('queue');pollQueue(true);return}
  if(t.id==='tabRecep'){show('recep');pollQueue(true);return}
  if(t.dataset.qopen){openQueueItem(t);return}
  if(t.id==='rcSend'){submitReceptionForm(t);return}
  if(t.id==='rcCancel'){resetReceptionForm();$('rcMsg').textContent='';$('rcSheet').hidden=true;return}
  if(t.dataset.qedit){editReceptionPatient(t.dataset.qedit);return}
  if(t.dataset.qdel){if(!t.dataset.armed){t.dataset.armed='1';t.textContent='مطمئنید؟ دوباره بزنید';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent='حذف از صف'}},4000);return}
    t.disabled=true;try{await api('queueDelete',{id:t.dataset.qdel});if(RC_EDIT===t.dataset.qdel)resetReceptionForm();pollQueue(true)}catch(err){$('rcMsg').className='msg err';$('rcMsg').textContent=err.message;t.disabled=false}return}
  if(t.id==='tabList'){if(dirty&&!t.dataset.armed){t.dataset.armed='1';alertMsg('تغییرات این فرم ذخیره نشده. برای رفتن به بایگانی دوباره بزنید.');setTimeout(()=>delete t.dataset.armed,4000);return}
    delete t.dataset.armed;show('list');loadList();return}
  if(t.id==='tabNew'){openForm(blankForm());return}
  if(t.id==='tabSet'){$('set_recep').value=(SET.recep||[]).join('\n');try{$('set_hol').value=(SET.holidays||[]).map(d=>jDay(d+'T12:00:00Z')).join('\n')}catch(e){}$('setPriceW').hidden=ROLE==='doctor';$('set_invpw').value='';$('set_invpwN').textContent=SET.invPwSet?'رمز انباردار تعیین شده است. برای عوض کردنش رمز تازه را بنویسید؛ خالی بماند عوض نمی‌شود.':'هنوز رمزی برای انباردار تعیین نشده. یک رمز (حداقل ۴ حرف، متفاوت با رمزهای دیگر) بنویسید و ذخیره کنید.';$('set_surgpw').value='';$('set_surgpwN').textContent=SET.surgPwSet?'رمز دستیار جراحی تعیین شده است. برای عوض کردنش رمز تازه را بنویسید؛ خالی بماند عوض نمی‌شود.':'هنوز رمزی برای دستیار جراحی تعیین نشده. یک رمز (حداقل ۴ حرف، متفاوت با رمزهای دیگر) بنویسید و ذخیره کنید.';$('set_cat').value=implantCatalogToText(SET.catalog||[]);$('set_to').value=SET.recipient||'';$('set_clinic').value=SET.clinic||'';$('set_doctor').value=SET.doctor||'';$('set_phone').value=SET.phone||'';renderPriceSettings();$('sMsg').textContent='';$('sSheet').hidden=false;return}
  if(t.id==='sClose'){$('sSheet').hidden=true;return}
  if(t.id==='sOut'){$('sSheet').hidden=true;logout();return}
  if(t.id==='sSave'){const to=$('set_to').value.trim(),m=$('sMsg');
    if(to&&!validEmail(to)){m.className='msg err';m.textContent='ایمیل گیرنده درست نیست.';return}
    const s={recipient:to,clinic:$('set_clinic').value.trim(),doctor:$('set_doctor').value.trim(),phone:$('set_phone').value.trim(),prices:readPriceSettings(),recep:$('set_recep').value.split(/\n+/).map(x=>x.trim()).filter(Boolean).slice(0,30),holidays:$('set_hol').value.split(/\n+/).map(x=>parseJalaliDate(x.trim())).filter(Boolean).slice(0,60)};
    const cat=implantCatalogFromText($('set_cat').value);if(cat.err){m.className='msg err';m.textContent=cat.err;return}const s2=Object.assign({},s,{catalog:cat.list});s2.docs=$('set_docs').value.split(/\n+/).map(x=>x.trim()).filter(Boolean).slice(0,30);s2.surgeon=$('set_surgeon').value.trim();{const o={};document.querySelectorAll('[data-cons2]').forEach(t=>{o[t.dataset.cons2]=t.value.trim()});s2.cons2=o}s2.prosDoc=($('set_prosdoc')||{value:''}).value.trim();s2.assts=$('set_assts').value.split(/\n+/).map(x=>x.trim()).filter(Boolean).slice(0,20);s2.cap=$('set_cap').value.trim();s2.consent=$('set_consent').value.trim()===DEFAULT_CONSENT.trim()?'':$('set_consent').value.trim();const lpw=$('set_labpw').value;if(lpw)s2.labPw=lpw;const mpw=$('set_mgrpw').value;if(mpw)s2.mgrPw=mpw;
    t.disabled=true;try{const j=await api('settings',{settings:CF_ON?s2:s});applySettings(j.settings||s);$('set_surgpw').value='';$('set_invpw').value='';$('set_labpw').value='';$('set_mgrpw').value='';if(GAS_URL&&(FS_ON||CF_ON))api('gasSettings',{settings:s},{prio:'bg'}).catch(()=>{});m.className='msg ok';m.textContent='ذخیره شد. روی هر دو لپ‌تاپ اعمال می‌شود.'}
    catch(err){m.className='msg err';m.textContent='ذخیره نشد: '+err.message}finally{t.disabled=false}return}
  if(t.id==='saveBtn'){
    t.disabled=true;try{if(F.status==='new')F.status='draft';await saveRecord(F);t.textContent='ذخیره شد';setTimeout(()=>t.textContent='ذخیره پیش‌نویس',1600)}catch(err){alertMsg('ذخیره نشد: '+err.message)}finally{t.disabled=false}return}
  if(t.dataset.pick){const n=Number(t.dataset.pick),b=PK.btn;PK.undo={s:F.s,s2:F.s2,sx:F.sx,alt:F.alt,status:F.status,_dirty:dirty};if(n>=2){if(F.alt.mode!=='full'||!F.sx||!F.sx[n-2]){$('pkMsg').className='msg err';$('pkMsg').textContent='این طرح فقط توضیحی است؛ پزشک باید آن را به‌صورت طرح کامل (جای طرح ۱) بنویسد.';return}F.s=F.sx[n-2]}
    archiveOtherPlans(n);CUR=1;touch();renderForm();$('pkSheet').hidden=true;if(b){b.dataset.picked='1';b.click();delete b.dataset.picked}return}
  if(t.id==='pkClose'){$('pkSheet').hidden=true;delete F._next;return}
  if(t.id==='confirmBtn'&&ROLE==='consultant'&&CF_ON&&!F._next&&!(F.status==='confirmed'||F.status==='modified')){$('outSheet').hidden=false;return}
  if(t.id==='outClose'){$('outSheet').hidden=true;return}
  if(t.dataset.out){const o=t.dataset.out;$('outSheet').hidden=true;if(o==='lost'||o==='think'){openUndecidedSheet(o==='lost'?'lost':'');return}F._next=o;$('confirmBtn').click();return}
  if(t.id==='confirmBtn'&&ROLE!=='doctor'&&F.alt&&F.alt.mode!=='none'&&!t.dataset.picked&&!t.dataset.signed){PK.btn=t;$('pkMsg').textContent='';renderPlanPicker();$('pkSheet').hidden=false;return}
  if(t.id==='confirmBtn'){if(ROLE==='doctor')sendToConsult(t);else if(ROLE==='consultant'&&CF_ON&&!t.dataset.signed)openConsentSignature(t);else finalize(t);return}
  if(t.id==='cGo'){doConfirm();return}
  if(t.id==='cDl'){if(lastPDF)downloadBlob(lastPDF.blob,lastPDF.name);return}
  if(t.id==='cPrint'){if(lastPDF)openForPrint(lastPDF.blob);return}
  if(t.id==='cClose'){$('cSheet').hidden=true;if(BACK_TO_Q&&ROLE==='doctor'){BACK_TO_Q=false;show('queue');pollQueue(true)}return}
  if(t.dataset.open){t.disabled=true;try{openForm(await fetchRecord(t.dataset.open))}catch(err){alertMsg('باز نشد: '+err.message)}finally{t.disabled=false}return}
  if(t.dataset.pdf){t.disabled=true;const old=t.textContent;t.textContent='در حال ساخت…';
    try{const r=await fetchRecord(t.dataset.pdf);const p=await buildPDF(r,{jalali:r.jalali});downloadBlob(p.blob,r.pdfName||(safeName(r.h.name)+'.pdf'))}
    catch(err){alertMsg('PDF ساخته نشد: '+err.message)}finally{t.disabled=false;t.textContent=old}return}
  if(t.dataset.resend){if(!t.dataset.armed){t.dataset.armed='1';t.textContent='ارسال به '+(SET.recipient||'؟')+'؟ دوباره بزنید';setTimeout(()=>{if(t.dataset.armed){delete t.dataset.armed;t.textContent='ارسال دوباره'}},4000);return}
    delete t.dataset.armed;if(!validEmail(SET.recipient)){alertMsg('ایمیل گیرنده تعیین نشده.');return}
    t.disabled=true;t.textContent='در حال ارسال…';
    try{const r=await fetchRecord(t.dataset.resend);const j=await api('resend',{id:r.id,mail:mailFor(r)});t.textContent=j.emailStatus==='sent'?'ارسال شد':'ارسال نشد';if(CF_ON)await api('setFile',{id:r.id,emailStatus:j.emailStatus||'',emailError:j.emailError||''},{prio:'bg'}).catch(()=>{})}
    catch(err){t.textContent='ارسال نشد';alertMsg(err.message)}finally{t.disabled=false;loadList()}return}
  if(SURG&&IMPSECS.includes(t.dataset.sid)&&isTooth(t.dataset.k||'')){if(!t.disabled)openImplantForm(t.dataset.k,t.dataset.sid);return}
  if(t.classList.contains('t')&&Date.now()-DRAGCLICK<700)return;
  if(t.dataset.sid&&t.dataset.k){if(t.disabled)return;const s=getActiveSections()[t.dataset.sid],k=t.dataset.k,on=!s.sel[k];
    if(t.dataset.single){Object.keys(s.sel).forEach(o=>{if(!isTooth(o)&&o.split(':')[0]===t.dataset.g)s.sel[o]=false});document.querySelectorAll(`.chip[data-sid="${t.dataset.sid}"][data-g="${t.dataset.g}"]`).forEach(c=>c.setAttribute('aria-pressed','false'))}
    s.sel[k]=on;t.setAttribute('aria-pressed',on);
    if(SURG&&SEC[t.dataset.sid].sgt&&!isTooth(k)){const j=t.dataset.g==='0'?'U':'L';if(!jawChip(s,j))Object.keys(s.sel).forEach(o=>{if(isTooth(o)&&o[0]===j){delete s.sel[o];delete SURG.imp[o]}});refreshPlanSection(t.dataset.sid);renderSessionImplants()}
    touch();recalc();refreshLinkedSections(t.dataset.sid);return}
  if(t.dataset.aot!==undefined){const sx=getActiveSections().aox;if(t.dataset.aot)sx.isel['t:long']=true;else delete sx.isel['t:long'];refreshPlanSection('aox');touch();recalc();return}
  if(t.dataset.cmode!==undefined){const sx=getActiveSections().cbct;if(t.dataset.cmode){sx.isel['m:ct']=true;['q1','q2','q3','q4'].forEach(q=>sx.sel[q]=true)}else if(sx.isel['m:ct']){delete sx.isel['m:ct'];['q1','q2','q3','q4'].forEach(q=>sx.sel[q]=false)}refreshPlanSection('cbct');touch();recalc();return}
  if(t.hasAttribute('data-spadd')){const sx=getActiveSections().imp;sx.sp=sx.sp||[];sx.sp.push({k:'',b:'',d:'',l:''});refreshPlanSection('imp');touch();const r=document.querySelectorAll('[data-sec="imp"] .sp-row');if(r.length)r[r.length-1].querySelector('select').focus();return}
  if(t.dataset.spdel){getActiveSections().imp.sp.splice(Number(t.dataset.spdel),1);refreshPlanSection('imp');touch();return}
  if(t.dataset.isid){if(t.disabled)return;const x=SEC[t.dataset.isid],s=getActiveSections()[t.dataset.isid],k=t.dataset.ik,on=!s.isel[k];s.isel[k]=on;t.setAttribute('aria-pressed',on);
    if(x.id==='cbct'&&on&&(k==='z:1'||k==='zs:1')){const o=k==='z:1'?'zs:1':'z:1';delete s.isel[o];const ob=document.querySelector(`[data-isid="cbct"][data-ik="${o}"]`);if(ob)ob.setAttribute('aria-pressed','false')}
    const ti=(x.items||[]).find(it=>it.tn&&k.startsWith(it.k+':'));if(ti){if(!on){const q=k.split(':')[1];Object.keys(s.isel).forEach(z=>{if(z.startsWith(ti.k+'n:'+q))delete s.isel[z]})}refreshPlanSection(x.id);touch();return}
    const tq=(x.items||[]).find(it=>it.tn&&k.startsWith(it.k+'n:'));if(tq){const q=k.split(':')[1].slice(0,2);if(on&&!s.isel[tq.k+':'+q])s.isel[tq.k+':'+q]=true;touch();recalc();return}
    const qi=(x.items||[]).find(it=>it.qn&&k.startsWith(it.k+':'));if(qi){if(on&&!num(s.icnt[k]))s.icnt[k]='1';if(!on)delete s.icnt[k];refreshPlanSection(x.id);touch();return}
    if((x.items||[]).some(it=>regP(x,it)&&k.startsWith(it.k+':'))){refreshPlanSection(x.id);touch();return}
    if(x.excl&&x.excl[k]){const o=x.excl[k];if(on)s.isel[o]=false;const ob=document.querySelector(`[data-isid="${x.id}"][data-ik="${o}"]`);if(ob){ob.disabled=on;if(on)ob.setAttribute('aria-pressed','false')}}touch();recalc();return}
  if(t.dataset.plan){CUR=Number(t.dataset.plan);renderForm();window.scrollTo(0,0);return}
  if(t.id==='altAdd'){if(F.alt.mode==='full'){F.sx=F.sx||[];F.sx.push(copyPlanSections(F.s));F.s2=F.sx[0];CUR=F.sx.length+1;touch();renderForm();window.scrollTo(0,0);return}$('aSheet').hidden=false;return}
  if(t.dataset.alt){$('aSheet').hidden=true;F.alt.mode=t.dataset.alt;if(F.alt.mode==='full'){F.sx=[copyPlanSections(F.s)];F.s2=F.sx[0]}CUR=2;touch();renderForm();window.scrollTo(0,0);return}
  if(t.id==='aClose'){$('aSheet').hidden=true;return}
  if(t.id==='altDel'){if(!t.dataset.armed){t.dataset.armed='1';t.textContent='مطمئنید؟ دوباره بزنید';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent='حذف این طرح'}},4000);return}
    if(F.alt.mode==='full'&&F.sx&&F.sx.length>1){F.sx.splice(CUR-2,1);F.s2=F.sx[0];CUR=1;touch();renderForm();return}
    F.alt={mode:'none',text:''};F.s2=null;F.sx=[];CUR=1;touch();renderForm();return}
  if(t.dataset.brand){F.brand=t.dataset.brand;touch();recalc();return}
  if(t.dataset.opt){F.pay.opt=t.dataset.opt;touch();recalc();return}
});
['cSheet','sSheet','aSheet'].forEach(id=>$(id).addEventListener('click',e=>{if(e.target.id===id&&!busy)e.target.hidden=true}));
$('q').addEventListener('input',drawArchiveList);$('qS').addEventListener('input',()=>{if(ROLE==='surgery')renderSurgeryQueue()});
$('lgForm').addEventListener('submit',e=>{e.preventDefault();login()});
$('lgSave').addEventListener('change',e=>{try{localStorage.setItem('implantPwOn',e.target.checked?'1':'0')}catch(x){}if(!e.target.checked){const sv=PWS();delete sv[LROLE];try{localStorage.setItem('implantPw',JSON.stringify(sv))}catch(x){}}});
prefillSavedPassword();
renderMed('rc');
$('lgShow').addEventListener('change',e=>{$('lg_pw').type=e.target.checked?'text':'password'});
/* medical-history yes/no, details, other */
document.addEventListener('click',e=>{const b=e.target.closest('[data-mhb]');if(!b)return;const bx=b.closest('[data-medbox]');if(!bx)return;const box=bx.dataset.medbox,m=medOf(box);if(m.y.hba){delete m.y.hba;delete m.t.hba}else m.y.hba=1;if(box==='f')dirty=true;renderMed(box)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-ms]');if(!b)return;const bx=b.closest('[data-medbox]');if(!bx)return;const box=bx.dataset.medbox,m=medOf(box),k=b.dataset.ms,v=b.dataset.msv;
  m.t[k]=m.t[k]===v?'':v;if(box==='f')dirty=true;bx.querySelectorAll(`[data-ms="${k}"]`).forEach(c=>c.setAttribute('aria-pressed',m.t[k]===c.dataset.msv))});
document.addEventListener('click',e=>{const b=e.target.closest('[data-mk]');if(!b)return;const box=b.closest('[data-medbox]').dataset.medbox,m=medOf(box),k=b.dataset.mk;
  const on=b.dataset.mv==='1';if(!!m.y[k]===on)return;if(on)m.y[k]=1;else{delete m.y[k];delete m.t[k];if(k==='diab'){delete m.y.hba;delete m.t.hba}}if(box==='f')dirty=true;renderMed(box);if(on&&box&&MED_Q.some(q=>q[0]===k)){const i=document.querySelector(`#${box==='rc'?'rcMed':'fMed'} [data-mt="${k}"]`);if(i)i.focus()}});
document.addEventListener('input',e=>{const t=e.target,bx=t.closest&&t.closest('[data-medbox]');if(!bx)return;const m=medOf(bx.dataset.medbox);
  if(t.dataset.mt)m.t[t.dataset.mt]=t.value;else if(t.hasAttribute('data-mo'))m.other=t.value;else return;if(bx.dataset.medbox==='f')dirty=true;e.stopPropagation()},true);
document.addEventListener('input',e=>{const i=e.target;if(i.dataset.tp){i.value=fmtInput(i.value);return}if(i.closest('#sSheet')||i.closest('#viewLogin')||i.closest('#viewRecep')||i.closest('#viewInv')||i.closest('#invSheet')||i.closest('#invMvSheet')||i.id==='q')return;
  if(i.dataset.h){F.h[i.dataset.h]=i.value;touch();recalc();return}
  if(i.id==='altText'){F.alt.text=i.value;touch();return}
  if(i.dataset.tx){getActiveSections()[i.dataset.tx].text=i.value;touch();recalc();return}
  if(i.dataset.ip&&isMil(i)){getActiveSections()[i.dataset.ip].ip[i.dataset.ik]=millionsToPrice(i.value);touch();recalc();return}
  if(i.dataset.ip){i.value=fmtInput(i.value);getActiveSections()[i.dataset.ip].ip[i.dataset.ik]=i.value;touch();recalc();return}
  if(i.dataset.pr||i.dataset.bp){i.value=fmtInput(i.value);if(i.dataset.pr)getActiveSections()[i.dataset.pr].price=i.value;else getActiveSections()[i.dataset.bp].bp[i.dataset.b]=i.value;touch();recalc();return}
  if(i.id==='p_cash'){i.value=fmtInput(i.value);F.pay.cash=i.value;touch();recalc();return}
  if(i.id==='p_cs'||i.id==='p_cp'){F.pay.cash='';const c=$('p_cash');if(c)c.value=''}
  if(i.id&&i.id.startsWith('p_')){F.pay[i.id.slice(2)]=i.value;touch();recalc()}});});
