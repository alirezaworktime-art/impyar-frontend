let RQF='all';
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-rqf]');if(!t)return;RQF=t.dataset.rqf;renderQ()});});
const RCF=['name','nid','date','phone','age','asst','city','ref','note'];
function fillRecep(v){const el=$('rc_asst');if(!el)return;const L=(SET.recep||[]).filter(Boolean);const cur=v!==undefined?v:el.value;
  el.innerHTML=`<option value="">${L.length?'— انتخاب پذیرنده —':'— فهرست پذیرنده‌ها در تنظیمات وارد نشده —'}</option>`+L.map(n=>`<option${n===cur?' selected':''}>${esc(n)}</option>`).join('')+(cur&&!L.includes(cur)?`<option selected>${esc(cur)}</option>`:'');
  if(!cur){let last='';try{last=localStorage.getItem('implantRecep')||''}catch(e){}if(L.includes(last))el.value=last}}
function rcReset__0(){RC_EDIT=null;RC_REOPEN=null;RC_INTAKE='';fillRecep();RC_MED=blankMed();renderMed('rc');const keep=$('rc_asst').value;RCF.forEach(k=>$('rc_'+k).value='');$('rc_asst').value=keep;$('rc_date').value=jalali(new Date()).slash;
  $('rcTitle').textContent='پذیرش بیمار';$('rcSend').textContent='ارسال به کارتابل پزشک';$('rcCancel').hidden=true;
  /* reception: the prosthesis-only box */const c=$('rc_ponly');if(c)c.checked=false;
  /* pl11 (owner 2026-11-05): the «فقط ایمپلنت» / «فقط اوردنچر» boxes */ try { ['rc_ionly', 'rc_oonly'].forEach(id => { if ($(id)) $(id).checked = false }) } catch (e) { }}
/* rcReset: final version (base rcReset__0 + layer folded; load-time switch removed) — layer 1 (was js/surgery/015-ex1.js): a finished patient who comes back — the link to the previous file is cleared */
function rcReset(){RC_PREV = null; return rcReset__0.apply(this, arguments)}
/* reception: send any patient to the doctor's inbox (existing plan is reopened; plan in surgery → new plan) */
async function sendToDoctor__0(pid,name,phone){if(ROLE!=='staff')return;rcReset();let note='';
  if(pid){try{const j=await api('get',{id:pid},{timeout:12000});const q=j.queue||'',d=j.data||{},h=d.h||{};
      if(['waiting','reviewing','consult','consulting'].includes(q)){toast((h.name||name||'این بیمار')+' همین الان در کارتابل است.');return}
      RCF.forEach(k=>{if(!['asst','date','note'].includes(k)&&h[k]!=null)$('rc_'+k).value=h[k]});if(!$('rc_name').value)$('rc_name').value=name||'';
      RC_MED=medNorm(d.med);renderMed('rc');
      if(ex1Done(j)&&(j.status==='confirmed'||j.status==='modified')){RC_PREV=pid;RC_REOPEN=null;note='درمان قبلی این بیمار تمام شده است؛ پرونده‌ی تازه (دوره‌ی درمان تازه) با همان مشخصات ساخته و به پرونده‌ی قبلی لینک می‌شود.'}else if(q==='surgery'||q==='surgdone'||q==='surgpart')note='طرح قبلی این بیمار در مرحله‌ی جراحی است؛ یک طرح درمان تازه ساخته می‌شود.';
      else{RC_REOPEN=pid;note=(j.status==='confirmed'||j.status==='modified')?'طرح قبلی بیمار برای پزشک باز می‌شود و بعد از ویرایش دوباره به مشاور می‌رود.':'همان پرونده‌ی قبلی برای پزشک باز می‌شود.'}}
    catch(e){toast(e.message||'خطا');return}}
  else{$('rc_name').value=name||'';$('rc_phone').value=phone||''}
  try{$('pfSheet').hidden=true}catch(e){}
  $('rcTitle').textContent=RC_REOPEN?'ارسال دوباره به کارتابل پزشک':'ارسال به کارتابل پزشک';$('rcSend').textContent='ارسال به کارتابل پزشک';$('rcCancel').hidden=false;
  $('rcMsg').className='msg';$('rcMsg').textContent=note;$('rcSheet').hidden=false}
/* sendToDoctor layer 1 (was js/core/001-perf1.js) */
function sendToDoctor__1(){try{if(ROLE==='staff'&&$('viewRecep').hidden)goTile('plan')}catch(e){}return sendToDoctor__0.apply(this,arguments)}
/* sendToDoctor layer 2 (was js/ui/003-ux8.js) */
async function sendToDoctor(){try{if(ROLE==='staff'&&!RC_EDIT&&((($('rc_name')||{}).value||'').trim()||(($('rc_phone')||{}).value||'').trim())){const ok=await uxAsk({title:'فرم پذیرش نیمه‌کاره',msg:'فرم پذیرش «'+($('rc_name').value.trim()||$('rc_phone').value.trim())+'» هنوز ارسال نشده و پاک می‌شود. ادامه می‌دهید؟',ok:'بله، پاک شود',cancel:'نه، برگرد',danger:true});if(!ok)return}}catch(e){}return sendToDoctor__1.apply(this,arguments)}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-todoc]');if(!t)return;e.preventDefault();e.stopPropagation();sdOpen(t.dataset.todoc,t.dataset.tdn,t.dataset.tdp)},true);});
function rcEdit__0(id){const x=QITEMS.find(v=>v.id===id);if(!x)return;RC_EDIT=id;RC_REOPEN=null;RC_MED=medNorm(x.med);renderMed('rc');fillRecep(x.asst||'');RCF.forEach(k=>{if(k!=='asst')$('rc_'+k).value=x[k]||''});
  $('rcTitle').textContent='ویرایش بیمار در صف';$('rcSend').textContent='ذخیره‌ی تغییرات';$('rcCancel').hidden=false;$('rcMsg').textContent='';$('rcSheet').hidden=false}
/* rcEdit layer 1 (was js/core/001-perf1.js) */
function rcEdit__1(id){const r=rcEdit__0.apply(this,arguments);const x=QITEMS.find(v=>v.id===id),c=$('rc_ponly');if(c)c.checked=!!(x&&x.pOnly);return r}
/* rcEdit layer 2 (was js/reception/012-pl11.js) */
function rcEdit__2(id) { const r = rcEdit__1.apply(this, arguments); try { const x = QITEMS.find(v => v.id === id) || {}; if ($('rc_ionly')) $('rc_ionly').checked = !!x.iOnly; if ($('rc_oonly')) $('rc_oonly').checked = !!x.oOnly } catch (e) { } return r }
/* rcEdit layer 3 (was js/tasks/033-pk3.js) */
function rcEdit(id){const r=rcEdit__2.apply(this,arguments);try{const m=$('rcMsg');const old=document.querySelector('#rcSheet .pk3n');if(old)old.remove();if(m&&RC_EDIT===id){m.insertAdjacentHTML('beforebegin',pk3Panel(id,'reg',{name:($('rc_name')||{}).value||''}));pk3Fill(document.querySelector('#rcSheet .pk3n'))}}catch(e){}return r}
async function rcSend__0(t){const m=$('rcMsg'),p={};RCF.forEach(k=>p[k]=$('rc_'+k).value.trim());p.med=medNorm(RC_MED);p.pOnly=$('rc_ponly')&&$('rc_ponly').checked?1:0;p.nophone=$('rc_nophone')&&$('rc_nophone').checked?1:0;
  if((SET.recep||[]).length&&!p.asst){m.className='msg err';m.textContent='پذیرنده را انتخاب کنید.';return}try{if(p.asst)localStorage.setItem('implantRecep',p.asst)}catch(e){}
  t.disabled=true;m.className='msg';m.textContent='در حال ارسال…';
  try{if(RC_EDIT)await api('queueUpdate',{id:RC_EDIT,patient:p});else if(RC_REOPEN)await api('queueReopen',{id:RC_REOPEN,patient:p});else{if(!t.dataset.nid)t.dataset.nid=uuid();await api('queueAdd',{id:t.dataset.nid,patient:Object.assign({},p,{prev:RC_PREV||''}),intake:RC_INTAKE||''});RC_PREV=null;delete t.dataset.nid;RC_INTAKE=''}
    m.className='msg ok';m.textContent=RC_EDIT?'تغییرات ذخیره شد.':`${p.name||'بیمار بدون نام'} به کارتابل پزشک رفت.`;toast(m.textContent);m.textContent='';rcReset();$('rcSheet').hidden=true;RTAB='ex';renderRecepBar();pollQ(true)}
  catch(e){m.className='msg err';m.textContent=e.message}finally{t.disabled=false}}
/* rcSend layer 1 (was js/core/001-perf1.js) */
async function rcSend__1(t){try{if(t&&!t._uxOk){const nm=($('rc_name')&&$('rc_name').value||'').trim(),ph=toEn(($('rc_phone')&&$('rc_phone').value)||'').replace(/[\s\-()]/g,'');
  if(!nm&&!ph){const ok=await uxConfirm('نام و شماره‌ی موبایل خالی است. بیمار بدون نام و بدون شماره به کارتابل پزشک فرستاده شود؟','ارسال بدون نام',false,'بیمار بدون نام');if(!ok){$('rc_name').focus();return}}
  else if(ph&&!/^(\+98|0098|98)?0?9\d{9}$/.test(ph)){const ok=await uxConfirm('شماره‌ی موبایل «'+faD(ph)+'» درست به نظر نمی‌رسد (باید ۱۱ رقم و با ۰۹ شروع شود). با همین شماره ثبت شود؟','ثبت با همین شماره',false,'شماره‌ی موبایل');if(!ok){$('rc_phone').focus();return}}}}catch(e){}
  return rcSend__0.apply(this,arguments)}
/* rcSend layer 2 (was js/reception/010-id1.js) */
async function rcSend(t) {
  const m = $('rcMsg'), ph = toEn(($('rc_phone') || {}).value || '').replace(/\D/g, ''), np = $('rc_nophone') && $('rc_nophone').checked;
  if (!np && !ID1_PH.test(ph)) { m.className = 'msg err'; m.textContent = 'شماره موبایل بیمار را وارد کنید (۰۹ و ۹ رقم)؛ اگر موبایل ندارد، «موبایل ندارد» را بزنید.'; try { $('rc_phone').focus() } catch (e) { } return }
  if (!RC_EDIT && !RC_REOPEN) { const h = id1Hit(); if (h) { const same = await uxAsk({ title: 'کد ملی تکراری', msg: `«${h.name}»${h.phone ? ' · ' + faD(h.phone) : ''}${h.jalali ? ' · تأیید ' + h.jalali : ''} قبلاً پرونده دارد. همان بیمار است؟`, ok: 'بله، همان بیمار (پرونده‌ی قبلی)', cancel: 'نه، بیمار جدید' });
    if (same) { const nm = $('rc_name').value.trim(), p2 = $('rc_phone').value; await sendToDoctor(h.id, h.name || nm, h.phone || p2); const mm = $('rcMsg'); if (mm) { mm.className = 'msg'; mm.textContent = (mm.textContent ? mm.textContent + ' ' : '') + 'پرونده‌ی قبلی باز شد؛ دوباره «ارسال» را بزنید.' } return } } }
  return rcSend__1.apply(this, arguments) }
