__onReady(()=>{document.addEventListener('input',e=>{const i=e.target;if(i.id==='ap_q'){searchAppointmentPatient();return}if(i.id==='ap_day'){showAppointmentDayHint();return}if(i.id==='ap_time'||i.id==='ap_dur'||i.id==='ap_doc'){checkAppointmentConflicts();return}
  if(i.id==='py_amount'){i.value=fmtInput(i.value);return}if(i.id==='py_due'){showPaymentDueHint();return}
  if(i.id==='lo_due'){const iso=parseJalaliDate(i.value),h=$('lo_dueH');h.className='dhint'+(i.value&&!iso?' bad':'');h.textContent=iso?dayHint(iso):'تاریخ را به شکل ۱۴۰۵/۰۸/۱۵ بنویسید.';return}
  if(i.id==='prQ'){renderProsthesisBoard();return}});
document.addEventListener('change',e=>{if(['ap_time','ap_dur','ap_doc'].includes(e.target.id))checkAppointmentConflicts()});
/* settings: extra fields */
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||t.id!=='tabSet')return;
  $('set_docs').value=(SET.docs||[]).join('\n');$('set_surgeon').value=SET.surgeon||'';if($('set_prosdoc'))$('set_prosdoc').value=SET.prosDoc||'';$('set_assts').value=(SET.assts||[]).join('\n');$('set_cap').value=SET.cap?String(SET.cap):'';$('set_consent').value=SET.consent||DEFAULT_CONSENT;{const w=$('set_cons2');if(w){const C=Object.assign({},CONS2_DEF,SET.cons2||{});w.innerHTML='<p class="note">بندهای تکمیلی رضایت‌نامه — هر بند فقط وقتی به متن امضا اضافه می‌شود که خدمت مربوط در طرح باشد:</p>'+Object.keys(CONS2_DEF).map(k=>`<label class="f">${esc(CONS2_L[k])}<textarea data-cons2="${k}" rows="3">${esc(C[k]||'')}</textarea></label>`).join('')}}$('set_labpw').value='';$('set_mgrpw').value='';
  $('set_labpwN').textContent=SET.labPwSet?'رمز لابراتوار تعیین شده است؛ برای عوض کردن رمز تازه بنویسید.':'هنوز رمزی برای لابراتوار تعیین نشده (حداقل ۴ حرف، متفاوت با رمزهای دیگر).';
  $('set_mgrpwN').textContent=SET.mgrPwSet?'رمز مدیر تعیین شده است؛ برای عوض کردن رمز تازه بنویسید.':'هنوز رمزی برای مدیر تعیین نشده (حداقل ۴ حرف، متفاوت با رمزهای دیگر).'});

/* ---------- install as app (Android / iPhone) ---------- */
(function(){const el=$('appGet');if(!el)return;const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&'ontouchend' in document),and=/Android/.test(ua);
  const standalone=window.matchMedia&&matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
  if(IN_APP||standalone){el.hidden=true;return}
  let deferred=null;const parts=[];
  
  if(ios)parts.push('<span>نصب روی آیفون: در Safari دکمه‌ی اشتراک‌گذاری <b>⎋</b> ← «Add to Home Screen» را بزنید.</span>');
  el.innerHTML=parts.join('')+'<button type="button" id="pwaInstall" hidden>نصب روی همین دستگاه</button>';el.hidden=!parts.length;
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;const b=$('pwaInstall');b.hidden=false;el.hidden=false});
  el.addEventListener('click',e=>{if(e.target.id==='pwaInstall'&&deferred){deferred.prompt();deferred.userChoice.finally(()=>{deferred=null;e.target.hidden=true})}})})();});

