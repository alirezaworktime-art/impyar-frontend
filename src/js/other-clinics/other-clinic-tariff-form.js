/* ---- کلینیک‌ها و تعرفه‌ها ---- */
function otherClinicTariffsHTML(){const d=OC.d;return otherClinicTabsAlias()+otherClinicChoiceHTML(false)+d.clinics.map(c=>{const e=OC.edit[c.id];const S=e?e.svc:c.svc;
  return `<div class="card oc-clc${c.active?'':' off'}" data-ocid="${esc(c.id)}"><div class="oc-clh"><h3>${esc(c.name)}${c.active?'':' <small class="note">(غیرفعال)</small>'}</h3>${e?'':`<button class="btn ghost sm" type="button" data-ocedcl="${esc(c.id)}">ویرایش تعرفه و مانده</button>`}</div>
   ${e?`<div class="fields"><label class="f">نام کلینیک<input data-occf2="name" value="${esc(e.name)}"></label><label class="f">مانده‌ی اول دوره (ریال؛ طلب از کلینیک)<input data-occf2="ob" inputmode="numeric" value="${esc(fa(e.ob||0))}"></label><label class="f">تاریخ مانده<input data-occf2="obDay" data-jd inputmode="numeric" value="${e.obDay?esc(jDay(e.obDay)):''}"></label></div>
   <div class="oc-svc">${S.map((s,i)=>`<div class="oc-row on"><input data-ocsv="${i}" data-f="n" value="${esc(s.n)}" aria-label="نام خدمت"><input data-ocsv="${i}" data-f="p" inputmode="numeric" value="${s.p?esc(fa(s.p)):''}" placeholder="تعرفه (ریال)" aria-label="تعرفه‌ی ${esc(s.n)}"><button type="button" class="lnk bad" data-ocsvdel="${i}">حذف</button></div>`).join('')}
    <button class="btn ghost sm" type="button" data-ocsvadd="${esc(c.id)}">+ خدمت</button></div>
   <label class="oc-act"><input type="checkbox" data-occf2="active"${e.active?' checked':''}> فعال (در ثبت کار نشان داده شود)</label>
   <div class="btns"><button class="btn ghost" type="button" data-occancel="${esc(c.id)}">انصراف</button><button class="btn" type="button" data-ocsavecl="${esc(c.id)}">ذخیره</button></div><div class="msg" data-ocmsg="${esc(c.id)}"></div>`
   :`<div class="oc-tariff">${c.svc.map(s=>`<span><b>${esc(s.n)}</b> ${s.p?fa(s.p):'<i class="oc-warn">بدون تعرفه</i>'}</span>`).join('')}</div><p class="note">مانده‌ی اول دوره: ${formatRialAmount(c.ob)}${c.obDay?' (از '+esc(jDay(c.obDay))+')':''}</p>`}</div>`}).join('')+
  `<div class="card"><div class="btns"><button class="btn ghost" type="button" id="ocNewCl">+ کلینیک تازه</button></div></div>`}
function otherClinicTabsAlias(){return otherClinicTabsHTML()}
function readOtherClinicTariffForm(id){const card=document.querySelector(`.oc-clc[data-ocid="${CSS.escape(id)}"]`),e=OC.edit[id];if(!card||!e)return;card.querySelectorAll('[data-ocsv]').forEach(i=>{const s=e.svc[+i.dataset.ocsv];if(s)s[i.dataset.f]=i.dataset.f==='p'?i.value:i.value});
  card.querySelectorAll('[data-occf2]').forEach(i=>{const k=i.dataset.occf2;e[k]=k==='active'?i.checked:i.value})}
