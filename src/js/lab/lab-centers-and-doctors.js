/* ===== centers (طرف حساب) and their doctors ===== */
const getLoadedLabAccounts=()=>((L5.boot||{}).accts||[]);
const isLabAccountActive=a=>a&&a.active&&!a.hid;
const listLabCenters=sel=>getLoadedLabAccounts().filter(a=>!a.parent&&(isLabAccountActive(a)||a.id===sel)).sort((a,b)=>String(a.name).localeCompare(String(b.name),'fa'));
const listCenterDoctors=(id,all)=>getLoadedLabAccounts().filter(a=>a.parent===id&&(all||isLabAccountActive(a))).sort((a,b)=>String(a.name).localeCompare(String(b.name),'fa'));


async function deleteLabAccount(id){let u;try{u=await api('lab5',{op:'acctUse',id})}catch(e){alertMsg(e.message);return}
  const P=[u.orders&&fa(u.orders)+' سفارش',u.inv&&fa(u.inv)+' ردیف دفتر معین',u.pay&&fa(u.pay)+' دریافتی',u.fac&&fa(u.fac)+' فاکتور',u.kids&&fa(u.kids)+' پزشک زیرمجموعه',u.def&&'طرف حساب پیش‌فرض سفارش‌های کلینیک'].filter(Boolean);
  const msg=u.used?`«${u.name}» استفاده شده است (${P.join('، ')}). حذف کامل ممکن نیست؛ غیرفعال و از فهرست‌ها پنهان می‌شود. سوابق و دفتر معین آن می‌ماند و از «نمایش غیرفعال و پنهان‌ها» برمی‌گردد.`:`«${u.name}» هیچ سفارش، فاکتور، پرداخت یا پزشکی ندارد و کامل حذف می‌شود.`;
  if(!await confirmInDialog(msg,u.used?'غیرفعال و پنهان':'حذف کامل',true,'حذف طرف حساب'))return;
  try{const j=await api('lab5',{op:'acctDel',id});toast(j.hard?'حذف شد.':'غیرفعال و پنهان شد.');await loadLabStartData(true);renderLabPanel()}catch(e){alertMsg(e.message)}}
async function openLabDoctorLinking(){let j;try{j=await api('lab5',{op:'migProp'})}catch(e){alertMsg(e.message);return}
  const sh=mkSheet('l8MigSh',`<h3>پیوند پزشکان به مراکز</h3><p class="note">پزشک‌هایی که نام کلینیکِ ثبت‌شده‌ی آن‌ها با یک مرکز یکی است. با «اعمال» زیر همان مرکز می‌روند و از آن پس فقط «درخواست کننده» هستند. سفارش‌ها، فاکتورها و دفتر معین گذشته‌ی آن‌ها روی حساب خودشان می‌ماند.</p>
    ${j.pairs.length?`<div class="l5tw"><table class="tbl l5t"><thead><tr><th><input type="checkbox" id="l8mAll" checked aria-label="انتخاب همه"></th><th>پزشک</th><th>کلینیک (متن)</th><th>مرکز</th></tr></thead><tbody>${j.pairs.map(p=>`<tr><td><input type="checkbox" data-l8mp="${esc(p.id)}" data-par="${esc(p.parent)}" checked aria-label="${esc(p.name)}"></td><td>${esc(p.name)}</td><td>${esc(p.clinic)}</td><td><b>${esc(p.parentName)}</b>${p.how==='exact'?'':' <small class="meta">(نام نزدیک)</small>'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">موردی برای پیوند نمانده است.</div>'}
    ${j.unmatched.length?`<p class="note">مرکز هم‌نام پیدا نشد (${fa(j.unmatched.length)}): ${esc(j.unmatched.map(u=>u.name+' — '+u.clinic).join('، '))}</p>`:''}<div class="msg" id="l8mM"></div>
    <div class="btns">${j.pairs.length?'<button class="btn" type="button" id="l8mOk">اعمال</button>':''}<button class="btn ghost" type="button" id="l8mX">بستن</button></div>`);
  sh.style.zIndex=66;sh.hidden=false;$('l8mX').onclick=()=>sh.hidden=true;if($('l8mAll'))$('l8mAll').onchange=e=>sh.querySelectorAll('[data-l8mp]').forEach(c=>c.checked=e.target.checked);
  if($('l8mOk'))$('l8mOk').onclick=async()=>{const pairs=[...sh.querySelectorAll('[data-l8mp]:checked')].map(c=>({id:c.dataset.l8mp,parent:c.dataset.par}));if(!pairs.length)return;
    if(!await confirmInDialog(fa(pairs.length)+' پزشک زیر مرکز خودشان می‌روند. ادامه می‌دهید؟','اعمال',false,'پیوند پزشکان'))return;
    try{const r=await api('lab5',{op:'migRun',pairs});sh.hidden=true;toast(fa(r.n)+' پزشک به مرکز پیوند خورد.');await loadLabStartData(true);renderLabPanel()}catch(e){$('l8mM').className='msg err';$('l8mM').textContent=e.message}}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-l8ac],[data-l8kid],[data-l8del],[data-l8show],[data-l8pdel],[data-l8dc],[data-l8bf]');if(!t)return;
  if(t.dataset.l8ac!==undefined){e.stopPropagation();editLabAccount(t.dataset.l8ac);return}
  if(t.dataset.l8kid){editLabAccount('',t.dataset.l8kid);return}
  if(t.dataset.l8del){deleteLabAccount(t.dataset.l8del);return}
  if(t.dataset.l8show){api('lab5',{op:'acctShow',id:t.dataset.l8show}).then(()=>loadLabStartData(true)).then(()=>{toast('برگردانده شد.');renderLabPanel()}).catch(x=>alertMsg(x.message));return}
  if(t.dataset.l8pdel){deleteLabProcess(Number(t.dataset.l8pdel));return}
  if(t.dataset.l8dc){openLabStepDeptChange(t.dataset.lid,t.dataset.l8dc);return}
  if(t.dataset.l8bf){L8.boxF=t.dataset.l8bf;const L=$('lbList');if(L&&L8.boxJ)renderLabBoxCards(L);return}});
/* a click on a definition card / account row opens its edit page */
document.addEventListener('click',e=>{const it=e.target.closest&&e.target.closest('.item.l8click,[data-l8row]');if(!it||e.target.closest('button,a,input,select,label,textarea,summary'))return;const b=it.querySelector('[data-l2de],[data-l8ac]');if(b)b.click()});
document.addEventListener('keydown',e=>{const t=e.target;if(!t||!t.matches||!(e.key==='Enter'||e.key===' '))return;
  if(t.matches('.item.l8click,[data-l8row]')){e.preventDefault();const b=t.querySelector('[data-l2de],[data-l8ac]');if(b)b.click()}
  else if(t.matches('.h9drop,.l8bx')){e.preventDefault();t.click()}});});

