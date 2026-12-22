/* definitions: accounts */
/* renderLabAccounts: earlier versions replaced by the layer below (dead at run time), folded away */
/* renderLabAccounts layer 1 (was js/core/001-perf1.js) */
async function renderLabAccounts(L){await loadLabStartData(true).catch(e=>{L.innerHTML=`<div class="empty">${esc(e.message)}</div>`});const B=L5.boot;if(!B)return;const pl=id=>(B.plists.find(p=>p.id===id)||{}).name||'',sup=l5Sup(),A=l8Acc();
  const C=A.filter(a=>!a.parent&&(L8.showHid||!a.hid)).sort((a,b)=>String(a.name).localeCompare(String(b.name),'fa'));
  const row=(a,kid)=>{const n=kid?0:l8KidsOf(a.id,1).filter(k=>L8.showHid||!k.hid).length,st=a.hid?'<small class="meta l8tag">پنهان</small>':a.active?'':'<small class="meta l8tag">غیرفعال</small>';
    return `<tr class="${l8On(a)?'':'off '}${kid?'l8kid':'l8cen'}" data-l8row="${esc(a.id)}" data-l5an="${esc([a.name,a.clinic,a.phone,a.code,kid?(l5Acct(a.parent)||{}).name:''].join(' '))}" data-par="${esc(kid?a.parent:a.id)}" tabindex="0" aria-label="ویرایش ${esc(a.name)}">
      <td>${kid?'<span class="l8tr" aria-hidden="true">↳</span>':''}<b>${esc(a.name)}</b> ${st}</td><td>${kid?'پزشک (درخواست کننده)':a.kind==='clinic'?'مرکز / کلینیک':'پزشک مستقل'}</td><td>${kid?esc((l5Acct(a.parent)||{}).name||''):n?fa(n)+' پزشک':'—'}</td><td class="ltr">${esc(faD(a.phone||''))}</td><td>${kid?'':esc(pl(a.plist)||'—')}</td>
      <td><div class="acts">${kid?'':`<button type="button" class="btn sm ghost" data-l8kid="${esc(a.id)}">＋ پزشک</button>`}<button type="button" class="btn sm ghost" data-l8ac="${esc(a.id)}">ویرایش</button><button type="button" class="btn sm ghost" data-l5led="${esc(a.id)}">دفتر معین</button>${sup?(a.hid?`<button type="button" class="btn sm ghost" data-l8show="${esc(a.id)}">برگرداندن</button>`:`<button type="button" class="btn sm ghost danger" data-l8del="${esc(a.id)}">حذف</button>`):''}</div></td></tr>`};
  const orph=A.filter(a=>a.parent&&!A.some(c=>c.id===a.parent));
  L.innerHTML=`<div class="acts l8acbar">${sup?'<button type="button" class="btn sm main" data-l8ac="">＋ مرکز / طرف حساب تازه</button>':''}<input type="search" id="l5aq" placeholder="جست‌وجوی مرکز، پزشک، تلفن" aria-label="جست‌وجوی طرف حساب"><label class="chk"><input type="checkbox" id="l8hid"${L8.showHid?' checked':''}> نمایش غیرفعال و پنهان‌ها</label>${sup?'<button type="button" class="btn sm ghost" id="l8mig">پیوند پزشکان به مراکز</button>':''}</div>
    <p class="note">«طرف حساب» مرکزی است که فاکتور و دفتر معین به نام آن است. پزشک‌های هر مرکز فقط «درخواست کننده» هستند؛ با انتخاب مرکز در ثبت سفارش، فقط پزشک‌های همان مرکز پیشنهاد می‌شوند.</p>
    <div class="l5tw"><table class="tbl l5t l8act"><thead><tr><th>نام</th><th>نوع</th><th>پزشک‌ها / مرکز</th><th>تلفن</th><th>لیست قیمت</th><th></th></tr></thead><tbody>${C.map(c=>row(c,0)+l8KidsOf(c.id,1).filter(k=>L8.showHid||!k.hid).map(k=>row(k,1)).join('')).join('')}${orph.map(k=>row(k,1)).join('')}</tbody></table></div>`;
  $('l5aq').oninput=e=>{const q=l8N(e.target.value);const R=[...L.querySelectorAll('[data-l8row]')];const hit=new Set(R.filter(r=>!q||l8N(r.dataset.l5an).includes(q)).map(r=>r.dataset.par));R.forEach(r=>r.hidden=!!q&&!l8N(r.dataset.l5an).includes(q)&&!(r.classList.contains('l8cen')&&hit.has(r.dataset.par)))};
  $('l8hid').onchange=e=>{L8.showHid=e.target.checked?1:0;renderLabAccounts(L)};if($('l8mig'))$('l8mig').onclick=openLabDoctorLinking}
/* editLabAccount: earlier versions replaced by the layer below (dead at run time), folded away */
// Edit or add a lab account. While the form is open M26_AC holds its id and errors show as a toast, so the form stays usable.
async function editLabAccount(id,parent){M26_AC={id:id||''};const showAlert=alertMsg;alertMsg=function(m){toast(m,1)};
  try{await askAndSaveLabAccount(id,parent)}finally{M26_AC=null;alertMsg=showAlert}}

// A doctor inside a centre has a shorter form than a centre or an independent doctor.
async function askAndSaveLabAccount(id,parent){const B=await loadLabStartData(),a=B.accts.find(x=>x.id===id)||{active:1,kind:'clinic',parent:parent||''};const kid=!!(a.parent||parent);
  const cen=l8Centers(a.parent||parent).filter(c=>c.id!==a.id&&!c.parent).map(c=>[c.id,c.name]);
  const F=kid?[{k:'name',l:'نام پزشک',v:a.name,req:1,full:1},{k:'parent',l:'مرکز',type:'select',v:a.parent||parent||'',opts:cen,full:1},{k:'phone',l:'تلفن',v:a.phone},{k:'active',l:'وضعیت',type:'select',v:a.active?'1':'0',opts:[['1','فعال'],['0','غیرفعال']]},{k:'note',l:'یادداشت',v:a.note,full:1}]
    :[{k:'name',l:'نام',v:a.name,req:1,full:1},{k:'kind',l:'نوع',type:'select',v:a.kind,opts:[['clinic','مرکز / کلینیک'],['doctor','پزشک مستقل (بدون مرکز)']]},{k:'phone',l:'تلفن',v:a.phone},{k:'code',l:'کد',v:a.code},{k:'plist',l:'لیست قیمت',type:'select',v:a.plist||'',opts:[['','— ندارد —']].concat(B.plists.map(p=>[p.id,p.name]))},{k:'active',l:'وضعیت',type:'select',v:a.active?'1':'0',opts:[['1','فعال'],['0','غیرفعال']]},{k:'note',l:'یادداشت',v:a.note,full:1}];
  const r=await askLabForm(kid?(a.id?'ویرایش پزشک':'پزشک تازه'+(parent?' — '+((l5Acct(parent)||{}).name||''):'')):(a.id?'ویرایش طرف حساب':'مرکز / طرف حساب تازه'),F,'ذخیره');if(!r)return;
  const x=kid?{id:a.id||'',name:r.name,kind:'doctor',parent:r.parent,clinic:(l5Acct(r.parent)||{}).name||'',phone:r.phone,code:a.code||'',plist:a.plist||'',active:r.active,note:r.note}:Object.assign({id:a.id||'',clinic:a.clinic||''},r);
  try{await api('lab5',{op:'acctSave',x});toast('ذخیره شد.');await loadLabStartData(true);renderLabPanel()}catch(e){alertMsg(e.message)}}
