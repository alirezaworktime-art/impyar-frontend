/* ===== definitions: search, click a card to edit, delete a process ===== */

function enhanceLabDefinitions(L){if(!L)return;const seg=L2.dseg;
  if(['dept','proc','wt'].includes(seg)&&!L.querySelector('.l8dq')){const a=L.querySelector('.acts');if(a){a.insertAdjacentHTML('beforeend',`<input type="search" class="l8dq" placeholder="جست‌وجو در ${seg==='dept'?'دپارتمان‌ها':seg==='proc'?'پروسه‌ها':'نوع کارها'}" aria-label="جست‌وجو">`);
    L.querySelector('.l8dq').oninput=e=>{const v=normalizeLabSearch(e.target.value);L.querySelectorAll('.list>.item').forEach(it=>it.hidden=!!v&&!normalizeLabSearch(it.textContent).includes(v))}}}
  L.querySelectorAll('.list>.item').forEach(it=>{const b=it.querySelector('[data-l2de]');if(!b)return;it.classList.add('l8click');it.tabIndex=0;it.setAttribute('aria-label','ویرایش '+((it.querySelector('b')||{}).textContent||''))});
  if(seg==='proc'&&(isLabSupervisor()||ROLE==='manager'))L.querySelectorAll('[data-l2de="proc"]').forEach(b=>{const id=Number(b.dataset.id);if(!id||b.parentElement.querySelector('[data-l8pdel],.l8pb'))return;
    if(id===990001){b.insertAdjacentHTML('beforebegin','<small class="meta l8pb">پروسه‌ی پایه‌ی رزین؛ حذف نمی‌شود</small>');return}b.insertAdjacentHTML('afterend',`<button class="btn sm ghost danger" type="button" data-l8pdel="${id}">حذف</button>`)})}
async function deleteLabProcess(id){let u,D;try{u=await api('lab5',{op:'procUse',id});D=await loadLabDefinitions()}catch(e){alertMsg(e.message);return}const p=(D.procs||[]).find(x=>x.id===id)||{name:''};
  if(u.builtin){await askInDialog({title:'حذف پروسه',msg:'«'+p.name+'» پروسه‌ی پایه‌ی کارهای رزین است و حذف نمی‌شود؛ مراحلش را می‌توانید ویرایش کنید.',ok:'باشه',cancel:'بستن'});return}
  const used=u.wts.length||u.orders,msg=used?`«${p.name}» ${u.wts.length?'پروسه‌ی پیش‌فرض این نوع کارهاست: '+u.wts.map(w=>w.name).join('، ')+'. ':''}${u.orders?'در '+fa(u.orders)+' سفارش به کار رفته است. ':''}حذف کامل ممکن نیست؛ از نوع کارها برداشته و غیرفعال می‌شود. سفارش‌های قبلی دست نمی‌خورند.`:`«${p.name}» جایی استفاده نشده و کامل حذف می‌شود.`;
  if(!await confirmInDialog(msg,used?'برداشتن و غیرفعال کردن':'حذف کامل',true,'حذف پروسه'))return;
  try{const j=await api('lab5',{op:'procDel',id,force:used?1:0});toast(j.hard?'پروسه حذف شد.':'پروسه غیرفعال شد'+(j.wts?' و از '+fa(j.wts)+' نوع کار برداشته شد.':'.'));await loadLabDefinitions(true);const L=ROLE==='lab'?$('lbList'):$('l2DefIn');if(L)renderLabDefinitions(L)}catch(e){alertMsg(e.message)}}

