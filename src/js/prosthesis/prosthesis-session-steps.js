
/* ---------- pk4: «جلسه‌ی پروتز» (login «پزشک») = the 12 step types of the paper file («مراحل پروتز», arc13/arc14): type, abutment / pontic teeth on the chart,
   «مجدد» (free), cement brand for «چسب مجدد», an amount for accounting (empty = the accounting catalog tariff), note, optional lab order. Replaces the old 5-chip list. ---------- */
const PK4_TY=[['impr','قالب‌گیری ایمپلنت'],['crimpr','قالب‌گیری روکش دندانی'],['rscr','امتحان رزین پیچ‌شونده'],['rabt','امتحان رزین اباتمنت'],['deliv','تحویل روکش'],['cem','چسب مجدد'],['fix','اصلاح روکش'],['ng','قالب‌گیری نایت‌گارد'],['essix','قالب‌گیری Essix'],['pmma','قالب‌گیری PMMA'],['sgd','قالب‌گیری سرجیکال گاید'],['pmmail','قالب‌گیری PMMA ایمدیت لود'],['deliv2','تحویل مجدد روکش نهایی']];
const PK4_TN=Object.fromEntries(PK4_TY),PK4_TEETH={impr:1,crimpr:1,rscr:1,rabt:1,deliv:1,deliv2:1},PK4_CEM={kerr:'Kerr',gc:'GC',pc:'PC'};
const PK4_Q=[['UR',[8,7,6,5,4,3,2,1]],['UL',[1,2,3,4,5,6,7,8]],['LR',[8,7,6,5,4,3,2,1]],['LL',[1,2,3,4,5,6,7,8]]];
const L5W=Object.fromEntries(PK4_TY);
const parsePositiveAmount=v=>{const n=Math.round(Number(toEn(String(v==null?'':v)).replace(/[^\d.]/g,'')));return isFinite(n)&&n>0?n:0};
const formatAbutmentPonticTeeth=pt=>{const a=Object.keys(pt).filter(t=>pt[t]==='a'),p=Object.keys(pt).filter(t=>pt[t]==='p');return (a.length?'پایه: '+toothTxt(a):'')+(a.length&&p.length?' · ':'')+(p.length?'پونتیک: '+toothTxt(p):'')};
function resetProsthesisStep(){if(!L5)return;L5.pt={};L5.redo=false;L5.cem='';L5.amt='';L5.pk4=1;try{const m=getAbutmentMap(PF&&PF.j);Object.keys(m||{}).forEach(k=>{if(m[k]==='a'||m[k]==='p')L5.pt[k]=m[k]})}catch(e){}}

/* What the doctor registers for the chosen work of a prosthesis session: teeth, redo, cement and the amount. */
function prosthesisStepFormHTML(){
  /* the second delivery of the final crown is never a free redo */
  try{if(L5&&L5.work==='deliv2')L5.redo=false}catch(e){}
  const s=L5,w=s.work;if(!w)return '';const tt=!!PK4_TEETH[w],free=tt&&s.redo;
  let h='<div class="pk4b">';
  if(tt)h+=sessionTeethHTML(s,w);
  if(w==='cem')h+=`<div class="grp"><span>نوع چسب *</span><div class="chips">${Object.keys(PK4_CEM).map(k=>`<button type="button" class="chip" data-pk4cem="${k}" aria-pressed="${s.cem===k}">${PK4_CEM[k]}</button>`).join('')}</div></div>`;
  h+=`<label class="f">مبلغ این جلسه برای حسابداری (تومان) — خالی = تعرفه‌ی فهرست حسابداری<input id="pk4_amt" class="price" inputmode="numeric" value="${free?'۰':esc(s.amt?fmtInput(String(s.amt)):'')}"${free?' disabled':''} placeholder="تومان"></label>${free?'<p class="note">مرحله‌ی مجدد رایگان است؛ مبلغ صفر.</p>':''}</div>`;
  try { if (L5 && L5.work === 'deliv2') { h = removeRedoQuestionHtml(h).replace('<div class="pk4b">', '<div class="pk4b"><p class="note">روکش نهایی برای بار دوم (یا بیشتر) به بیمار تحویل شد. مبلغ اختیاری است؛ اگر خالی بماند چیزی به حساب بیمار اضافه نمی‌شود.</p>') } } catch (e) { } return h }

function sessionTeethHTML(s,w){return `<div class="pk4ch"><p class="note">روی دندان بزنید: یک بار = <b class="a13ka">پایه</b> · دو بار = <b class="a13kp">پونتیک</b> · سه بار = برداشتن${Object.keys(s.pt).length?' — '+esc(formatAbutmentPonticTeeth(s.pt)):''}</p><div class="pk4teeth">${PK4_Q.map(([q,L])=>`<div class="pk4q"><small>${QNAME[q]}</small>${L.map(n=>{const k=q+n,r=s.pt[k]||'';return `<button type="button" class="t${r==='a'?' a13pa':r==='p'?' a13pp':''}" data-pk4t="${k}" aria-pressed="${!!r}">${fa(n)}</button>`}).join('')}</div>`).join('')}</div>
    <div class="grp"><span>مجدد بوده؟</span><div class="chips"><button type="button" class="chip" data-pk4redo="0" aria-pressed="${!s.redo}">نه</button><button type="button" class="chip" data-pk4redo="1" aria-pressed="${!!s.redo}">بله، ${esc(PK4_TN[w])} مجدد (رایگان)</button></div></div></div>`}
const formatProsthesisStepDetails=s=>[s.pt&&Object.keys(s.pt).length?formatAbutmentPonticTeeth(s.pt):'',s.redo?(s.re2?'بار دوم به بعد':'مجدد (رایگان)'):'',s.cem?'چسب '+(PK4_CEM[s.cem]||s.cem):'',s.amt?'مبلغ '+fa(s.amt)+' تومان':''].filter(Boolean).join(' · ');
function previousProsthesisSessionsHTML(j){const S=Array.isArray((j.pros||{}).sess)?j.pros.sess:[];if(!S.length)return '';return `<div class="l5sec pk4h"><b>جلسه‌های پروتز قبلی</b><ul>${S.slice().reverse().slice(0,8).map(s=>`<li><b>${esc(L5W[s.work]||s.work)}${s.res?(s.res==='ok'?' — تأیید':' — اصلاح'):''}</b><small>${esc(formatJalaliDate(s.at))}${s.by?' · '+esc(s.by):''}</small>${s.ty&&formatProsthesisStepDetails(s)?`<div class="meta pk4x">${esc(formatProsthesisStepDetails(s))}</div>`:''}${s.note?'<div>'+esc(s.note)+'</div>':''}</li>`).join('')}</ul></div>`}

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-pk4t],[data-pk4redo],[data-pk4cem]');if(!t||!L5||!PF||PF.sess!==L5)return;e.preventDefault();e.stopImmediatePropagation();readProsthesisSession();
  if(t.dataset.pk4t){const k=t.dataset.pk4t,r=L5.pt[k]||'';if(!r)L5.pt[k]='a';else if(r==='a')L5.pt[k]='p';else delete L5.pt[k]}
  else if(t.dataset.pk4redo!==undefined){L5.redo=t.dataset.pk4redo==='1';if(L5.redo)L5.amt=''}else L5.cem=t.dataset.pk4cem;
  renderPatientFile()},true);
document.addEventListener('input',e=>{const i=e.target;if(!i||i.id!=='pk4_amt'||!L5)return;const v=fmtInput(i.value);if(v!==i.value)i.value=v;L5.amt=parsePositiveAmount(i.value)||''},true);
/* a new work type: the redo / cement choices start over (teeth stay) */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-l5w]');if(!t||!L5||!PF||PF.sess!==L5)return;L5.redo=false;L5.cem='';L5.amt='';setTimeout(()=>{try{if(L5&&PF&&PF.sess===L5)renderPatientFile()}catch(x){}},0)},true);});
/* checks + the extra fields go with the session */

/* the lab order after the session no longer needs a separate «تعیین پایه و پونتیک» when the teeth were marked here (the server stores the map from the session) */
