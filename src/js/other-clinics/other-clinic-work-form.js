/* ---- ثبت کار ---- */
function resetOtherClinicWorkForm(keep){const mine=listMyOtherClinics();let last='';try{last=localStorage.getItem('implantOcCl')||''}catch(e){}
  const cl=keep&&OC.f&&mine.some(c=>c.id===OC.f.clinic)?OC.f.clinic:(mine.some(c=>c.id===last)?last:(mine[0]||{}).id||'');
  OC.f={id:'',clinic:cl,day:keep&&OC.f?OC.f.day:tDay(),patient:'',q:{},x:[],note:''}}
function otherClinicWorkFormHTML(){if(!OC.f)resetOtherClinicWorkForm();const f=OC.f,mine=listMyOtherClinics(),c=findOtherClinic(f.clinic),td=tDay();
  if(!mine.length)return `<div class="card"><p class="note">هیچ کلینیک فعالی انتخاب نشده است.</p><button class="btn" type="button" data-ocseg="cl">انتخاب کلینیک‌ها</button></div>`;
  const tw=OC.d.works.filter(w=>w.day===f.day);
  return `<div class="card oc-add"><h2>${f.id?'ویرایش کار ثبت‌شده':'ثبت کار'}</h2>
  <div class="oc-lbl">کلینیک</div><div class="oc-chips">${mine.map(m=>`<button type="button" class="chip" data-occl="${esc(m.id)}" aria-pressed="${m.id===f.clinic}">${esc(m.name)}</button>`).join('')}</div>
  <div class="fields"><label class="f">تاریخ<input id="oc_day" data-jd inputmode="numeric" value="${esc(jDay(f.day))}"></label>
   <label class="f">نام بیمار (اختیاری)<input id="oc_pat" value="${esc(f.patient)}" autocomplete="off" enterkeyhint="next"></label></div>
  <div class="oc-chips oc-qday"><button type="button" class="chip" data-ocday="${td}" aria-pressed="${f.day===td}">امروز</button><button type="button" class="chip" data-ocday="${dAdd(td,-1)}" aria-pressed="${f.day===dAdd(td,-1)}">دیروز</button></div>
  <div class="oc-lbl">کارهای انجام‌شده <small>تعرفه‌ی ${esc(c.name)}</small></div>
  <div class="oc-svc">${c.svc.map(s=>{const q=f.q[s.k]||0;return `<div class="oc-row${q?' on':''}"><div class="oc-sn"><b>${esc(s.n)}</b><small>${s.p?formatRialAmount(s.p):'<span class="oc-warn">تعرفه ثبت نشده</span>'}</small></div>
    <div class="oc-step"><button type="button" data-ocq="${esc(s.k)}" data-d="-1" aria-label="کم کردن ${esc(s.n)}"${q?'':' disabled'}>−</button><output>${fa(q)}</output><button type="button" data-ocq="${esc(s.k)}" data-d="1" aria-label="اضافه کردن ${esc(s.n)}">+</button></div></div>`}).join('')}
   ${f.x.map((x,i)=>`<div class="oc-row on oc-x"><input data-ocx="${i}" data-f="n" placeholder="نام کار (مثلاً زایگوما)" value="${esc(x.n)}"><input data-ocx="${i}" data-f="p" inputmode="numeric" placeholder="مبلغ هر واحد (ریال)" value="${x.p?esc(fa(x.p)):''}">
    <div class="oc-step"><button type="button" data-ocxq="${i}" data-d="-1" aria-label="کم کردن">−</button><output>${fa(x.q)}</output><button type="button" data-ocxq="${i}" data-d="1" aria-label="اضافه کردن">+</button></div></div>`).join('')}
   <button class="btn ghost sm" type="button" id="ocAddX">+ کار دیگر (خارج از تعرفه)</button></div>
  <label class="f">توضیح (اختیاری)<input id="oc_note" value="${esc(f.note)}"></label>
  <div class="oc-bar"><div><small>جمع این بیمار</small><b id="ocSum">—</b></div><div class="btns">${f.id?'<button class="btn ghost" type="button" id="ocCancel">انصراف</button>':''}<button class="btn" type="button" id="ocSave">${f.id?'ذخیره‌ی تغییر':'ثبت کار'}</button></div></div>
  <div class="msg" id="ocMsg"></div></div>
  <div class="card"><h3>کارهای ${f.day===td?'امروز':esc(jDay(f.day))} <small class="note">${fa(tw.length)} مورد · ${formatRialAmount(tw.reduce((a,w)=>a+w.amount,0))}</small></h3>${tw.length?otherClinicWorkListHTML(tw):'<p class="note">هنوز کاری برای این روز ثبت نشده است.</p>'}</div>`}
function updateOtherClinicWorkSum(){const f=OC.f,c=findOtherClinic(f.clinic),el=$('ocSum');if(!el)return;let s=0,z=false;for(const v of c.svc){const q=f.q[v.k]||0;if(q){s+=q*(v.p||0);if(!v.p)z=true}}for(const x of f.x){const p=parseRialAmount(x.p);if(x.q&&p>0)s+=x.q*p}el.textContent=formatRialAmount(s)+(z?' (بعضی کارها تعرفه ندارند)':'')}
function otherClinicWorkListHTML(L){return `<div class="oc-list">${L.map(w=>`<div class="oc-it"><div><b>${esc(w.patient||'بدون نام')}</b> <small>${esc(findOtherClinic(w.clinic).name)} · ${esc(jDay(w.day))}</small><div class="oc-sub">${esc(formatWorkItems(w.items))}${w.note?' · '+esc(w.note):''}</div></div>
  <div class="oc-amt">${formatRialAmount(w.amount)}<span><button type="button" class="lnk" data-ocedit="${esc(w.id)}">ویرایش</button><button type="button" class="lnk bad" data-ocdel="${esc(w.id)}" data-t="work">حذف</button></span></div></div>`).join('')}</div>`}
async function saveOtherClinicWork(){const f=OC.f,c=findOtherClinic(f.clinic),m=$('ocMsg');f.patient=$('oc_pat').value.trim();f.note=$('oc_note').value.trim();const day=parseJalaliDate($('oc_day').value);
  if(!day){m.className='msg err';m.textContent='تاریخ درست نیست (مثلاً ۱۴۰۵/۰۸/۱۳).';return}f.day=day;
  const items=c.svc.filter(s=>f.q[s.k]).map(s=>({k:s.k,q:f.q[s.k]}));
  for(const x of f.x){if(!x.q)continue;const p=parseRialAmount(x.p);if(!x.n.trim()){m.className='msg err';m.textContent='نام «کار دیگر» را بنویسید.';return}if(!(p>0)){m.className='msg err';m.textContent=`مبلغ «${x.n}» را بنویسید.`;return}items.push({k:'x',n:x.n.trim(),p,q:x.q})}
  if(!items.length){m.className='msg err';m.textContent='دست‌کم یک کار را با دکمه‌ی + بزنید.';return}
  const b=$('ocSave');b.disabled=true;try{const id=f.id||createPrefixedId('w');const j=await api('oc',{op:'work',w:{id,clinic:f.clinic,day,patient:f.patient,note:f.note,items}});
    try{localStorage.setItem('implantOcCl',f.clinic)}catch(e){}toast((f.id?'ذخیره شد':'ثبت شد')+': '+formatRialAmount(j.amount)+(j.zero?' — بعضی کارها تعرفه ندارند':''));resetOtherClinicWorkForm(true);await loadOtherClinicData();try{$('oc_pat').focus()}catch(e){}}
  catch(e){m.className='msg err';m.textContent=e.message}finally{if($('ocSave'))$('ocSave').disabled=false}}
