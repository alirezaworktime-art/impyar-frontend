let RQF='all';
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-rqf]');if(!t)return;RQF=t.dataset.rqf;renderQueue()});});
const RCF=['name','nid','date','phone','age','asst','city','ref','note'];
function fillReceptionistSelect(v){const el=$('rc_asst');if(!el)return;const L=(SET.recep||[]).filter(Boolean);const cur=v!==undefined?v:el.value;
  el.innerHTML=`<option value="">${L.length?'— انتخاب پذیرنده —':'— فهرست پذیرنده‌ها در تنظیمات وارد نشده —'}</option>`+L.map(n=>`<option${n===cur?' selected':''}>${esc(n)}</option>`).join('')+(cur&&!L.includes(cur)?`<option selected>${esc(cur)}</option>`:'');
  if(!cur){let last='';try{last=localStorage.getItem('implantRecep')||''}catch(e){}if(L.includes(last))el.value=last}}
function resetReceptionForm(){RC_PREV=null;RC_EDIT=null;RC_REOPEN=null;RC_INTAKE='';fillReceptionistSelect();RC_MED=blankMed();renderMed('rc');const keep=$('rc_asst').value;RCF.forEach(k=>$('rc_'+k).value='');$('rc_asst').value=keep;$('rc_date').value=jalali(new Date()).slash;
  $('rcTitle').textContent='پذیرش بیمار';$('rcSend').textContent='ارسال به کارتابل پزشک';$('rcCancel').hidden=true;
  // the «فقط پروتز», «فقط ایمپلنت» and «فقط اوردنچر» boxes
  const c=$('rc_ponly');if(c)c.checked=false;
  try { ['rc_ionly', 'rc_oonly'].forEach(id => { if ($(id)) $(id).checked = false }) } catch (e) { }}
/* reception: send any patient to the doctor's inbox (existing plan is reopened; plan in surgery → new plan) */
async function sendToDoctor(pid,name,phone){
  /* a half-filled reception form is only cleared after a yes */
  try{if(ROLE==='staff'&&!RC_EDIT&&((($('rc_name')||{}).value||'').trim()||(($('rc_phone')||{}).value||'').trim())){const ok=await askInDialog({title:'فرم پذیرش نیمه‌کاره',msg:'فرم پذیرش «'+($('rc_name').value.trim()||$('rc_phone').value.trim())+'» هنوز ارسال نشده و پاک می‌شود. ادامه می‌دهید؟',ok:'بله، پاک شود',cancel:'نه، برگرد',danger:true});if(!ok)return}}catch(e){}
  try{if(ROLE==='staff'&&$('viewRecep').hidden)goTile('plan')}catch(e){}
  if(ROLE!=='staff')return;resetReceptionForm();let note='';
  if(pid){try{const j=await api('get',{id:pid},{timeout:12000});const q=j.queue||'',d=j.data||{},h=d.h||{};
      if(['waiting','reviewing','consult','consulting'].includes(q)){toast((h.name||name||'این بیمار')+' همین الان در کارتابل است.');return}
      RCF.forEach(k=>{if(!['asst','date','note'].includes(k)&&h[k]!=null)$('rc_'+k).value=h[k]});if(!$('rc_name').value)$('rc_name').value=name||'';
      RC_MED=normalizeMedHistory(d.med);renderMed('rc');
      if(isTreatmentFinished(j)&&(j.status==='confirmed'||j.status==='modified')){RC_PREV=pid;RC_REOPEN=null;note='درمان قبلی این بیمار تمام شده است؛ پرونده‌ی تازه (دوره‌ی درمان تازه) با همان مشخصات ساخته و به پرونده‌ی قبلی لینک می‌شود.'}else if(q==='surgery'||q==='surgdone'||q==='surgpart')note='طرح قبلی این بیمار در مرحله‌ی جراحی است؛ یک طرح درمان تازه ساخته می‌شود.';
      else{RC_REOPEN=pid;note=(j.status==='confirmed'||j.status==='modified')?'طرح قبلی بیمار برای پزشک باز می‌شود و بعد از ویرایش دوباره به مشاور می‌رود.':'همان پرونده‌ی قبلی برای پزشک باز می‌شود.'}}
    catch(e){toast(e.message||'خطا');return}}
  else{$('rc_name').value=name||'';$('rc_phone').value=phone||''}
  try{$('pfSheet').hidden=true}catch(e){}
  $('rcTitle').textContent=RC_REOPEN?'ارسال دوباره به کارتابل پزشک':'ارسال به کارتابل پزشک';$('rcSend').textContent='ارسال به کارتابل پزشک';$('rcCancel').hidden=false;
  $('rcMsg').className='msg';$('rcMsg').textContent=note;$('rcSheet').hidden=false}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-todoc]');if(!t)return;e.preventDefault();e.stopPropagation();openSendToDoctorSheet(t.dataset.todoc,t.dataset.tdn,t.dataset.tdp)},true);});
/* edit a queued patient in the reception form */
function editReceptionPatient(id){
  const queued=()=>QITEMS.find(v=>v.id===id),x=queued();
  if(x){RC_EDIT=id;RC_REOPEN=null;RC_MED=normalizeMedHistory(x.med);renderMed('rc');fillReceptionistSelect(x.asst||'');RCF.forEach(k=>{if(k!=='asst')$('rc_'+k).value=x[k]||''});
  $('rcTitle').textContent='ویرایش بیمار در صف';$('rcSend').textContent='ذخیره‌ی تغییرات';$('rcCancel').hidden=false;$('rcMsg').textContent='';$('rcSheet').hidden=false}
  /* the three «only this treatment» checkboxes and the notes panel; also when the patient is no longer in the queue */
  const p=queued(),c=$('rc_ponly');if(c)c.checked=!!(p&&p.pOnly);
  try{const i=queued()||{};if($('rc_ionly'))$('rc_ionly').checked=!!i.iOnly;if($('rc_oonly'))$('rc_oonly').checked=!!i.oOnly}catch(e){}
  try{const m=$('rcMsg');const old=document.querySelector('#rcSheet .pk3n');if(old)old.remove();if(m&&RC_EDIT===id){m.insertAdjacentHTML('beforebegin',stageNotesPanelHtml(id,'reg',{name:($('rc_name')||{}).value||''}));fillStageNotesPanel(document.querySelector('#rcSheet .pk3n'))}}catch(e){}}
async function submitReceptionForm(t) {
  const m = $('rcMsg'), ph = toEn(($('rc_phone') || {}).value || '').replace(/\D/g, ''), np = $('rc_nophone') && $('rc_nophone').checked;
  if (!np && !ID1_PH.test(ph)) { m.className = 'msg err'; m.textContent = 'شماره موبایل بیمار را وارد کنید (۰۹ و ۹ رقم)؛ اگر موبایل ندارد، «موبایل ندارد» را بزنید.'; try { $('rc_phone').focus() } catch (e) { } return }
  if (!RC_EDIT && !RC_REOPEN) { const h = findSameNationalIdPatient(); if (h) { const same = await askInDialog({ title: 'کد ملی تکراری', msg: `«${h.name}»${h.phone ? ' · ' + faD(h.phone) : ''}${h.jalali ? ' · تأیید ' + h.jalali : ''} قبلاً پرونده دارد. همان بیمار است؟`, ok: 'بله، همان بیمار (پرونده‌ی قبلی)', cancel: 'نه، بیمار جدید' });
    if (same) { const nm = $('rc_name').value.trim(), p2 = $('rc_phone').value; await sendToDoctor(h.id, h.name || nm, h.phone || p2); const mm = $('rcMsg'); if (mm) { mm.className = 'msg'; mm.textContent = (mm.textContent ? mm.textContent + ' ' : '') + 'پرونده‌ی قبلی باز شد؛ دوباره «ارسال» را بزنید.' } return } } }
  try{if(t&&!t._uxOk){const nm=($('rc_name')&&$('rc_name').value||'').trim(),ph=toEn(($('rc_phone')&&$('rc_phone').value)||'').replace(/[\s\-()]/g,'');
  if(!nm&&!ph){const ok=await confirmInDialog('نام و شماره‌ی موبایل خالی است. بیمار بدون نام و بدون شماره به کارتابل پزشک فرستاده شود؟','ارسال بدون نام',false,'بیمار بدون نام');if(!ok){$('rc_name').focus();return}}
  else if(ph&&!/^(\+98|0098|98)?0?9\d{9}$/.test(ph)){const ok=await confirmInDialog('شماره‌ی موبایل «'+faD(ph)+'» درست به نظر نمی‌رسد (باید ۱۱ رقم و با ۰۹ شروع شود). با همین شماره ثبت شود؟','ثبت با همین شماره',false,'شماره‌ی موبایل');if(!ok){$('rc_phone').focus();return}}}}catch(e){}
  return savePatientToQueue(t) }

// Saves the reception form: edit, reopen or a new row in the doctor's queue.
async function savePatientToQueue(t){const m=$('rcMsg'),p={};RCF.forEach(k=>p[k]=$('rc_'+k).value.trim());p.med=normalizeMedHistory(RC_MED);p.pOnly=$('rc_ponly')&&$('rc_ponly').checked?1:0;p.nophone=$('rc_nophone')&&$('rc_nophone').checked?1:0;
  if((SET.recep||[]).length&&!p.asst){m.className='msg err';m.textContent='پذیرنده را انتخاب کنید.';return}try{if(p.asst)localStorage.setItem('implantRecep',p.asst)}catch(e){}
  t.disabled=true;m.className='msg';m.textContent='در حال ارسال…';
  try{if(RC_EDIT)await api('queueUpdate',{id:RC_EDIT,patient:p});else if(RC_REOPEN)await api('queueReopen',{id:RC_REOPEN,patient:p});else{if(!t.dataset.nid)t.dataset.nid=uuid();await api('queueAdd',{id:t.dataset.nid,patient:Object.assign({},p,{prev:RC_PREV||''}),intake:RC_INTAKE||''});RC_PREV=null;delete t.dataset.nid;RC_INTAKE=''}
    m.className='msg ok';m.textContent=RC_EDIT?'تغییرات ذخیره شد.':`${p.name||'بیمار بدون نام'} به کارتابل پزشک رفت.`;toast(m.textContent);m.textContent='';resetReceptionForm();$('rcSheet').hidden=true;RTAB='ex';renderReceptionTabBar();pollQueue(true)}
  catch(e){m.className='msg err';m.textContent=e.message}finally{t.disabled=false}}
