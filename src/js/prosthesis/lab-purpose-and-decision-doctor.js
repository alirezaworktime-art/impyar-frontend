/* fix7b: «امروز جراحی نشد» — the patient goes back where he came from (booking / continue surgery / operated) */


/* ---------- fix7c: prosthesis and lab flow — order purposes by path (W9) incl. «پروتز موقت» (A2), doctor's name for clinical decisions by reception / consultant (R6),
   confirmation for a delivery with no lab order (R7) ---------- */
const F7C_L={tryin:'رزین پیچ‌شونده',rabt:'رزین اباتمنت',deliv:'کار نهایی',abut:'اباتمنت',frame:'فریم (برای تست)',bite:'موم و بایت',jig:'جیگ (برای تست)',tmp:'پروتز موقت'};
const F7C_FOR={fix:['tryin','rabt','deliv','abut'],tmp1:['tryin','rabt','deliv','abut'],aox:['frame','tryin','deliv'],ovd:['bite','tryin','deliv']};
['tmp','frame','bite','jig'].forEach(k=>{if(!LFOR[k])LFOR[k]=F7C_L[k]});LFOR_DEF.tmpx='tmp';
function allowedLabPurposes(j){const pr=(j&&j.pros)||{};if(!pr.stage)return ['tryin','rabt','deliv','abut'];const t=pr2T(pr),a=(F7C_FOR[t]||F7C_FOR.fix).slice();return pr.stage==='tmpx'?['tmp']:pr.stage==='tmpd'?['tmp'].concat(a):a}
function withAllowedLabPurposes(fn){return function(j){const keep=Object.assign({},LFOR),al=allowedLabPurposes(j);try{Object.keys(LFOR).forEach(k=>delete LFOR[k]);al.forEach(k=>{LFOR[k]=keep[k]||F7C_L[k]||k});return fn.apply(this,arguments)}finally{Object.keys(LFOR).forEach(k=>delete LFOR[k]);Object.assign(LFOR,keep)}}}
/* labOrderFormHtml layer: folded into labOrderFormHtml (js/core/001-perf1.js) */
function decisionDoctorNames(){const n=v=>String(v||'').replace('سید مجتبی ','').trim();return [PROSDOC(),SURGEON(),...ASSTS(),...clinicDoctorNames()].filter((v,i,a)=>v&&a.findIndex(x=>n(x)===n(v))===i)}
function askDecisionDoctor(){return new Promise(res=>{const docs=decisionDoctorNames();let pick='';
  const s=openHtmlSheet('f7cDocSheet',`<h3>کدام پزشک این تصمیم را گرفت؟</h3><p class="note">«تأیید»، «اصلاح» و «شکست ایمپلنت» با ورود منشی یا مشاور فقط با نام پزشک ثبت می‌شود.</p><div class="chips">${docs.map(d=>`<button type="button" class="chip" data-f7cd="${esc(d)}" aria-pressed="false">${esc(d)}</button>`).join('')}</div><label class="f">پزشک دیگر<input id="f7cDocOther" placeholder="نام پزشک" autocomplete="off"></label><div class="msg" id="f7cDocMsg"></div><div class="btns"><button class="btn" type="button" id="f7cDocGo" style="flex:1">ثبت</button><button class="btn ghost" type="button" id="f7cDocNo">انصراف</button></div>`);
  let over=false;const done=v=>{if(over)return;over=true;s.hidden=true;res(v)};
  s.querySelectorAll('[data-f7cd]').forEach(b=>b.onclick=()=>{pick=b.dataset.f7cd;s.querySelectorAll('[data-f7cd]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('f7cDocOther').value=''});
  $('f7cDocGo').onclick=()=>{const v=($('f7cDocOther').value||'').trim()||pick;if(v.length<2){const m=$('f7cDocMsg');m.className='msg err';m.textContent='نام پزشک را انتخاب کنید.';return}done(v)};
  $('f7cDocNo').onclick=()=>done('');s.addEventListener('click',e=>{if(e.target===s)done('')});
  new MutationObserver((ms,ob)=>{if(s.hidden){ob.disconnect();done('')}}).observe(s,{attributes:true,attributeFilter:['hidden']})})}
function confirmDeliveryWithoutLabOrder(msg){return new Promise(res=>{const s=openHtmlSheet('f7cNoLabSheet',`<h3>⚠ سفارش لابراتوار ثبت نشده</h3><p>${esc(msg)}</p><div class="btns"><button class="btn" type="button" id="f7cNlGo" style="flex:1">بله، تحویل شد</button><button class="btn ghost" type="button" id="f7cNlNo">انصراف</button></div>`);
  let over=false;const done=v=>{if(over)return;over=true;s.hidden=true;res(v)};$('f7cNlGo').onclick=()=>done(true);$('f7cNlNo').onclick=()=>done(false);
  new MutationObserver((ms,ob)=>{if(s.hidden){ob.disconnect();done(false)}}).observe(s,{attributes:true,attributeFilter:['hidden']})})}
