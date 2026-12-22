/* ---------- fix6b: money consistency, versioned saves, surgery difference choice, inventory ↔ surgery catalog ---------- */
const FX6_STALE='این پرونده در این فاصله تغییر کرده است؛ دوباره باز کنید.',FX6_SK='implantStale:';
/* A2: parts stored at confirm = what the signed texts ask for */
function splitConfirmedTotal(r,S0,P0,T){try{if(isCashDiscountOn(r)){const S=Math.max(0,S0-discAmt(r,S0));return {S,P:Math.max(0,T-S)}}}catch(e){}return {S:S0+P0>0?Math.round(S0*T/(S0+P0)):0,P:S0+P0>0?T-Math.round(S0*T/(S0+P0)):0}}


function keepStalePlanCopy(rec,ob){try{if(!rec||!rec.id||!rec.data)return;const d=Object.assign({},rec.data);delete d.sgDiff;
  localStorage.setItem(FX6_SK+rec.id,JSON.stringify({role:ROLE,at:Date.now(),d}));deleteLocalDraft(rec.id);
  if(ob){try{if(PC&&PC.id===rec.id){const s=$('pcSheet');if(s)s.hidden=true;PC=null}}catch(e){}const n=OUTBOX.length;OUTBOX=OUTBOX.filter(o=>!(o.id===rec.id&&(o.kind==='consult'||o.kind==='confirm')));if(OUTBOX.length!==n){saveOutbox();try{SENDING.delete(rec.id)}catch(e){}try{renderOutboxBar()}catch(e){}}}}catch(e){}}
function getStalePlanCopy(id){try{const x=JSON.parse(localStorage.getItem(FX6_SK+id)||'null');return x&&x.role===ROLE&&x.d?x:null}catch(e){return null}}
/* api layer 6: folded into api (js/core/001-perf1.js) */

/* a local draft based on an older version is not restored over the newer file: it is kept aside instead */

function renderStalePlanBar(){let b=$('fx6Stale');if(b)b.remove();if(!F||!F.id)return;const s=getStalePlanCopy(F.id);if(!s)return;
  let when='';try{when=new Date(s.at).toLocaleString('fa-IR',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'})}catch(e){}
  b=document.createElement('div');b.id='fx6Stale';b.className='fx6stale';b.setAttribute('role','status');
  b.innerHTML='<div>تغییرات شما در این پرونده ('+esc(when)+') ثبت نشد، چون پرونده در این فاصله تغییر کرده بود. آن نسخه روی این دستگاه نگه داشته شده است.</div><div class="btns"><button class="btn sm" type="button" data-fx6st="use">بازگرداندن نسخه‌ی من</button><button class="btn sm ghost" type="button" data-fx6st="drop">دور انداختن</button></div>';
  const v=$('viewForm');if(v)v.insertBefore(b,v.firstChild)}

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-fx6st]');if(!t||!F||!F.id)return;const s=getStalePlanCopy(F.id);
  if(t.dataset.fx6st==='use'&&s){const cur=F,r=fromDoc(cur.id,s.d);r._v=cur._v;['status','jalali','emailStatus','pdfName','edits','surg'].forEach(k=>{if(cur[k]!==undefined)r[k]=cur[k]});F=r;CUR=1;renderForm();dirty=true;toast('نسخه‌ی شما بازگردانده شد؛ بررسی و ذخیره کنید.')}
  try{localStorage.removeItem(FX6_SK+F.id)}catch(x){}const b=$('fx6Stale');if(b)b.remove()});});
/* A3: re-confirm of an operated patient — the consultant decides about the earlier surgery difference */
function askSurgeryDifferenceChoice(){return new Promise(async res=>{try{
  if(ROLE!=='consultant'||!F||!F.id||!(F.status==='confirmed'||F.status==='modified')){if(F)delete F._sgd;return res(true)}
  let sg=F.surg||null;if(!sg&&CF_ON){try{const g=await api('get',{id:F.id},{timeout:8000});if(g.surg&&(g.surg.sessions||[]).length){sg=g.surg;F.surg=sg}}catch(e){}}
  const d=sg?Number(sg.diff)||0:0;if(!d){delete F._sgd;return res(true)}
  const s=mkSheet('fx6SgSheet','<h3>اختلاف هزینه‌ی جراحی قبلی</h3><p>هزینه‌ی جراحیِ انجام‌شده‌ی این بیمار <b>'+fa(Math.abs(d))+' تومان '+(d>0?'بیشتر':'کمتر')+'</b> از طرح قبلی بود'+(Number(sg.settledDiff)?' و تسویه شده است':'')+'.</p><p class="note">اگر طرح تازه همان کارهای انجام‌شده را دارد، اختلاف را صفر کنید تا دو بار حساب نشود. اگر طرح تازه فقط کارهای دیگر را دارد، اختلاف بماند.</p><div class="btns" style="flex-wrap:wrap"><button class="btn" type="button" id="fx6SgKeep" style="flex:1 1 200px">اختلاف بماند (جدا از طرح تازه)</button><button class="btn ghost" type="button" id="fx6SgZero" style="flex:1 1 200px">اختلاف صفر شود (در طرح تازه آمده)</button><button class="btn ghost" type="button" id="fx6SgNo">انصراف</button></div>');
  const done=v=>{s.hidden=true;if(v)F._sgd=v;res(!!v)};$('fx6SgKeep').onclick=()=>done('keep');$('fx6SgZero').onclick=()=>done('zero');$('fx6SgNo').onclick=()=>done('');s.hidden=false;setTimeout(()=>{try{$('fx6SgKeep').focus()}catch(e){}},60)}catch(e){res(true)}})}


