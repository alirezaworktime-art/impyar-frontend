/* ---------- flow4: partial surgery — patient does not continue ---------- */
__onReady(()=>{document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button[data-surgstop]');if(!t)return;
  if(!arm2(t,'جراحی بسته شود؟ دوباره بزنید'))return;t.disabled=true;
  try{const j=await api('surgStop',{id:t.dataset.surgstop,by:($('rc_asst')||{}).value||ROLE_LBL[ROLE]||''});toast(j.settle==='pending'?'جراحی بسته شد؛ تسویه‌ی اختلاف هزینه را تعیین تکلیف کنید.':'جراحی بسته شد.');pollQueue(true)}catch(err){toast(err.message,1);t.disabled=false}},true);

/* ---------- fix5: manager changes the shared manager password from «کاربران» ---------- */
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('#uaMgrPw');if(!t)return;const m=$('uaMgrMsg'),v=$('ua_mgrpw').value;
  if(v.length<8){m.className='msg err';m.textContent='رمز مدیر حداقل ۸ حرف باشد.';return}
  t.disabled=true;try{await api('settings',{settings:{mgrPw:v}});$('ua_mgrpw').value='';m.className='msg ok';m.textContent='رمز مشترک مدیر عوض شد. از این به بعد با رمز تازه وارد شوید.'}catch(err){m.className='msg err';m.textContent=err.message}finally{t.disabled=false}},true);});

