/* staff: the surgery-day discharge list */
let SDNX_C=null,SDNX_T=null;const SDNX=()=>{if(SDNX_T!==TASKS){SDNX_T=TASKS;SDNX_C=new Set(TASKS.filter(t=>!t.done&&(t.kind==='suture'||t.kind==='week')).map(t=>t.plan))}return SDNX_C};
function renderSd__0(){const L=$('sdList');if(!L)return;const ae=document.activeElement;if(ae&&L.contains(ae)&&ae.dataset&&(ae.dataset.sdnote||ae.dataset.fxsdin))return;const R0=sdItems(),td=tDay();L.dataset.n=R0.length;SD_TOT=R0.length;const R=R0.slice(0,SDCAP);
  L.innerHTML=R.length?R.map(x=>{const sg=x.sg||{},rx=!!sg.rxAt&&tDay(new Date(sg.rxAt))>=(sg.lastDay||td),st=x.settle==='pending',nx=SDNX().has(x.id),cont=x.queue==='surgpart',care=(SDC[x.id]||{}).care!==false;
    const row=(ok,tx,sub,act)=>`<div class="sdr${ok?' ok':''}"><span class="ck">${ok?'✓':''}</span><div class="tx">${tx}${sub?`<small>${sub}</small>`:''}</div>${act||''}</div>`;
    return `<div class="item sdone" data-sd="${esc(x.id)}"><div class="row1"><div><span class="nm">${esc(x.name)}</span><div class="meta">${x.phone?esc(faD(x.phone))+' · ':''}${fa(x.surgN||0)} جلسه · ${cont?'<b class="late">جراحی ناتمام؛ جلسه‌ی بعد لازم است</b>':'پایان درمان جراحی'}</div></div><span class="pill ${cont?'cont':'done'}">${cont?'ادامه دارد':'جراحی انجام شد'}</span></div>
      <div class="sdc">
      ${row(care,'مراقبت‌ها شفاهی توضیح داده شد',`<label class="pwshow" style="margin:0"><input type="checkbox" data-sdcare="${esc(x.id)}"${care?' checked':''}> توضیح دادم</label>`)}
      ${row(!st,st?'تسویه‌ی اختلاف هزینه مانده است':'حساب جراحی تسویه است',st?'در روز جراحی کاری بیشتر یا کمتر از طرح انجام شده.':'',st?`<button class="btn sm" type="button" data-settle="${esc(x.id)}">تعیین تکلیف</button>`:'')}
      ${row(nx||cont,cont?'جلسه‌ی بعدی جراحی: در «نوبت جراحی» نوبت بدهید':nx?'نوبت چکاپ و کشیدن بخیه ساخته شد':'نوبت چکاپ یا بخیه ثبت نشده',nx&&!cont?'ساعتش را از «چکاپ و بخیه» در روز موعد تعیین کنید.':'',!nx&&!cont?`<button class="btn sm" type="button" data-sdbk="${esc(x.id)}" data-sdn="${esc(x.name)}" data-sdp="${esc(x.phone||'')}">+ نوبت بخیه</button>`:'')}
      </div>
      ${fxSdRow(x)}
      <label class="f full">توضیحات ترخیص<input data-sdnote="${esc(x.id)}" value="${esc((SDC[x.id]||{}).note||'')}" placeholder="مثلاً: همراه دارد، داروها تحویل شد"></label>
      <div class="acts"><button class="btn" type="button" data-sdgo="${esc(x.id)}"${(care&&!st&&x.fno)?'':' disabled'}>ترخیص</button>${x.phone?`<a class="btn sm ghost" href="tel:${esc(toEn(x.phone))}">تماس</a>`:''}<button class="btn sm ghost" type="button" data-file="${esc(x.id)}" data-fname="${esc(x.name)}">پرونده</button></div></div>`}).join(''):'<div class="empty">امروز بیماری جراحی نشده.</div>';
  try{tidySecs()}catch(e){}}
/* renderSd: base + layers folded (was core/001-perf1.js perf1, finance/083-m35.js, finance/112-m50a.js) */
function renderSd(){/* perf1: capped work lists */SD_TOT=0;let r;try{r=renderSd__0.apply(this,arguments)}finally{const L=$('sdList');if(L&&SD_TOT>SDCAP&&!L.querySelector('.capmore')){L.dataset.n=SD_TOT;L.insertAdjacentHTML('beforeend',capBtn('sd',SD_TOT,SDCAP))}}
  /* m35: drug tracking code at discharge (one code for the whole prescription; optional) (was finance/083-m35.js) */try { document.querySelectorAll('#sdList [data-sd]').forEach(it => { if (it.querySelector('[data-sdrxc]')) return; const id = it.dataset.sd, n = it.querySelector('[data-sdnote]'); if (!n) return;
  const lb = document.createElement('label'); lb.className = 'f full'; lb.innerHTML = `کد رهگیری دارو (اختیاری)<input data-sdrxc="${esc(id)}" inputmode="numeric" maxlength="60" value="${esc((SDC[id] || {}).rxc || '')}" placeholder="کد رهگیری نسخه">`; n.closest('label').insertAdjacentElement('afterend', lb) }) } catch (e) {}
  /* m50a (owner, 2026-11-18) (B): the patient's remaining balance on the discharge card (was finance/112-m50a.js) */try { m50Sd() } catch (e) { console.error('m50a sd', e) } return r }
const SDC={};
__onReady(()=>{document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.sdcare){SDC[t.dataset.sdcare]=Object.assign(SDC[t.dataset.sdcare]||{},{care:t.checked});renderSd()}});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.sdnote)SDC[t.dataset.sdnote]=Object.assign(SDC[t.dataset.sdnote]||{},{note:t.value})});
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t||ROLE!=='staff')return;
  if(t.dataset.sdrx){rxOpen(t.dataset.sdrx,t.dataset.sdn);return}
  if(t.dataset.sdbk){openAppt({plan:t.dataset.sdbk,name:t.dataset.sdn,phone:t.dataset.sdp,kind:'suture',day:dAdd(tDay(),10),lock:1});return}
  if(t.dataset.sdgo){t.disabled=true;try{const c=SDC[t.dataset.sdgo]||{};await api('discharge',{id:t.dataset.sdgo,care:c.care!==false,note:c.note||'',by:$('rc_asst').value||''});toast('بیمار ترخیص شد.');delete SDC[t.dataset.sdgo];pollQ(true)}catch(err){toast(err.message);t.disabled=false}return}});});
/* after a prescription is printed from the discharge list, refresh so the row turns green */
const _rxOpen=rxOpen__0;
