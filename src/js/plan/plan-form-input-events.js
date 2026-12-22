/* the doctor types prices in millions: «7» or «7.5» means 7,000,000 / 7,500,000 */
const isMil=i=>ROLE==='doctor'&&(i.classList.contains('mil')||!!i.closest('[data-sec="surg"]'));
function milVal(v){const t=toEn(v).replace(/[,٬\s]/g,'').replace(/[\/٫]/g,'.');const f=parseFloat(t);if(!isFinite(f)||f<=0)return '';return fmtInput(String(Math.round(f<1000?f*MIL:f)))}
__onReady(()=>{document.addEventListener('focusin',e=>{const i=e.target;if(i.tagName==='INPUT'&&i.dataset&&i.dataset.ip&&isMil(i)&&num(i.value)){const n=num(i.value);if(n%1e5===0&&n>=MIL)i.value=String(n/MIL)}});
document.addEventListener('focusout',e=>{const i=e.target;if(i.tagName==='INPUT'&&i.dataset&&i.dataset.ip&&isMil(i))i.value=milVal(i.value)});
document.addEventListener('input',e=>{const i=e.target;if(i.hasAttribute&&i.hasAttribute('data-aoxn')){AS().aox.ip.ln=i.value;touch();e.stopPropagation()}},true);});
/* drag across tooth numbers to select (or clear) a run of teeth */
let DRAG=null,DRAGCLICK=0;
function dragSet(k,v){AS()[DRAG.sid].sel[k]=v;document.querySelectorAll(`.chart .t[data-sid="${DRAG.sid}"][data-k="${k}"]`).forEach(x=>x.setAttribute('aria-pressed',v))} function dragApply(b){const k=b.dataset.k;if(!DRAG||b.disabled||b.dataset.sid!==DRAG.sid)return;const P=DRAG.path,i=P.indexOf(k);if(i>=0&&i===P.length-1)return;if(i>=0){while(P.length-1>i){const x=P.pop();dragSet(x,DRAG.orig[x])}}else{P.push(k);DRAG.orig[k]=!!AS()[DRAG.sid].sel[k];dragSet(k,DRAG.on)}touch();recalc()}
__onReady(()=>{document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.chart .t[data-sid]');if(!b||b.disabled||e.button>0)return;if(SURG&&IMPSECS.includes(b.dataset.sid))return;
  DRAG={sid:b.dataset.sid,on:b.getAttribute('aria-pressed')!=='true',path:[],orig:{}};dragApply(b);DRAGCLICK=Date.now()});
document.addEventListener('pointermove',e=>{if(!DRAG)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){const s0=DRAG.sid;DRAG=null;DRAGCLICK=Date.now();exRefresh(s0);return}const el=document.elementFromPoint(e.clientX,e.clientY),b=el&&el.closest&&el.closest('.chart .t[data-sid]');if(b)dragApply(b)});
['pointerup','pointercancel'].forEach(ev=>document.addEventListener(ev,e=>{if(DRAG){if(e.type==='pointercancel'&&DRAG.path.length===1)dragSet(DRAG.path[0],DRAG.orig[DRAG.path[0]]);DRAGCLICK=Date.now();const sid=DRAG.sid;DRAG=null;exRefresh(sid);if(e.type==='pointercancel'){touch();recalc()}}}));});
function reSec__0(id){const el=document.querySelector(`[data-sec="${id}"]`);if(el)el.outerHTML=sectionHTML(SEC[id]);recalc()}
/* reSec layer 1 (was js/reception/012-pl11.js) */
function reSec__1() { const r = reSec__0.apply(this, arguments); try { pl11Form() } catch (e) { } return r }
/* reSec layer 2 (was js/plan/039-q2.js) */
function reSec__2(){const r=reSec__1.apply(this,arguments);q2Paint();return r}
/* reSec layer 3 (was js/plan/041-q4.js) */
function reSec__3(){const r=reSec__2.apply(this,arguments);q4Apply();return r}
/* reSec layer 4 (was js/surgery/057-m9.js) */
function reSec(id) { const r = reSec__3.apply(this, arguments); try { if (SURG && !$('m9Pen')) m9Bar() } catch (e) { } return r }
__onReady(()=>{document.addEventListener('change',e=>{const i=e.target;if(i.hasAttribute&&i.hasAttribute('data-cspec')){const sx=AS().cbct;if(i.checked)sx.isel['zx:1']=true;else{delete sx.isel['zx:1'];delete sx.isel['z:1'];delete sx.isel['zs:1']}reSec('cbct');touch();return}
  if(i.dataset&&i.dataset.sp!==undefined&&i.tagName==='SELECT'){const r=AS().imp.sp[Number(i.dataset.sp)];if(r){r[i.dataset.spf]=i.value;touch()}return}});
document.addEventListener('input',e=>{const i=e.target;if(i.dataset&&i.dataset.sp!==undefined&&i.tagName==='INPUT'){const r=AS().imp.sp[Number(i.dataset.sp)];if(r){r[i.dataset.spf]=i.dataset.spf==='b'?i.value:toEn(i.value);touch()}e.stopPropagation()}},true);
document.addEventListener('change',e=>{const i=e.target;if(i.tagName!=='SELECT')return;if(i.dataset.sp!==undefined)return;{const pk=i.closest('.pick');if(pk){pk.querySelector('.pv').textContent=num(i.value)?fa(num(i.value)):'—';pk.classList.toggle('on',!!num(i.value))}}
  if(i.dataset.cnt){AS()[i.dataset.cnt].cnt=i.value}else if(i.dataset.jc){const sid=i.dataset.jc,j=i.dataset.j,sc=AS()[sid];sc.jc[j]=i.value;
    if(SEC[sid].cnt){const lk=!!num(i.value);if(lk)Object.keys(sc.sel).forEach(k=>{if(isTooth(k)&&k[0]===j)delete sc.sel[k]});
      document.querySelectorAll(`.t[data-sid="${sid}"][data-k^="${j}"]`).forEach(b=>{b.disabled=lk;if(lk){b.setAttribute('aria-pressed','false');b.title='تعداد کل این فک انتخاب شده'}else b.removeAttribute('title')})}}else if(i.dataset.icnt){AS()[i.dataset.icnt].icnt[i.dataset.ik]=i.value}else return;
  touch();recalc();if(i.dataset.jc)exRefresh(i.dataset.jc)});});
/* big number picker for «تعداد کل» */
let NP=null;
function openPick(pk){const sel=pk.querySelector('select');if(!sel||sel.disabled)return;NP=sel;
  const vals=[...sel.options].map(o=>o.value).filter(Boolean),cur=sel.value;const sec=pk.closest('[data-kind]');
  $('npTitle').textContent=pk.dataset.pick||'تعداد';$('npSub').textContent=sel.dataset.jc?'با انتخاب تعداد کل، دندان‌های همین فک قفل می‌شوند.':'';
  $('npGrid').className='npick'+(sec&&sec.dataset.kind==='pros'?' pros':'');
  $('npGrid').innerHTML=vals.map(v=>`<button type="button" data-npv="${v}" aria-pressed="${v===cur}">${fa(v)}</button>`).join('');
  $('npClear').hidden=!cur;$('npSheet').hidden=false;const b=$('npGrid').querySelector('[aria-pressed="true"]')||$('npGrid').firstChild;b&&b.focus({preventScroll:true})}
function setPick(v){if(!NP)return;NP.value=v;NP.dispatchEvent(new Event('change',{bubbles:true}));NP=null;$('npSheet').hidden=true}
__onReady(()=>{document.addEventListener('click',e=>{const pk=e.target.closest('[data-pick]');if(pk){e.preventDefault();openPick(pk);return}
  const nb=e.target.closest('[data-npv]');if(nb){setPick(nb.dataset.npv);return}
  if(e.target.id==='npClear'){setPick('');return}if(e.target.id==='npClose'||e.target.id==='npSheet'){NP=null;$('npSheet').hidden=true}});
document.addEventListener('keydown',e=>{const pk=e.target.closest&&e.target.closest('[data-pick]');if(pk&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openPick(pk)}
  if(e.key==='Escape'){document.querySelectorAll('.sheet:not([hidden])').forEach(x=>{if(x.id==='npSheet'||x.id==='impSheet'||x.id==='invSheet'||x.id==='invMvSheet'||x.id==='i2Sheet'){x.hidden=true;if(x.id==='invMvSheet'&&INV2.pick){INV2.pick=false;$('inSave').textContent='ثبت ورود'}}})}});
window.addEventListener('beforeunload',e=>{if(dirty||OUTBOX.length){e.preventDefault();e.returnValue=''}});});

