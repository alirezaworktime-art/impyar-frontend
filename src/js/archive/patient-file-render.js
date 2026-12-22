/* renderPatientFile: final version, layers folded in run order — pre-checks, the base (renderPatientFileBase), then the post-steps (the value is always undefined, as before) */
function renderPatientFile(){
  l4n:{ /* l4n (was js/core/001-perf1.js): the l4n sheet is open → it renders instead of the file */
    const s=$('l4nSheet');if(L4N&&s&&!s.hidden){renderNewLabOrder();break l4n}
    /* v9 (was js/core/001-perf1.js): stop a recording if the sheet closes */
    if(V9&&V9.on&&!document.getElementById('v9Rec')&&!(LO&&LO.h9))stopVoiceRecording();
    /* l5 (was js/core/001-perf1.js): a prosthesis session shows its own sheet */
    if(PF&&PF.sess&&L5&&PF.sess===L5){try{renderProsthesisSession()}catch(e){console.error(e);PF.sess=null;renderPatientFileBase()}}else renderPatientFileBase()}
  /* fx1 (was js/core/001-perf1.js): patient file: file number, notes section, path-bar note buttons, archive box */
  try{addPatientFileExtras()}catch(e){console.error('fx1',e)}
  /* ex1 (2026-11-16, was js/surgery/015-ex1.js): previous / next course links (and «دوره‌ی درمان تازه») in the file head */
  ex1:try { if (!PF || !PF.j) break ex1; const d = PF.j.data || {}, h = d.h || {}, kv = document.querySelector('#pfSheet .pf-head .kv'); if (!kv) break ex1;
    const L = []; if (h.prev) L.push(`<span>دوره‌ی قبلی</span><span><button type="button" class="btn sm ghost" data-ex1open="${esc(h.prev)}">پرونده‌ی قبلی${h.prevJ ? ' (' + esc(h.prevJ) + ')' : ''}</button></span>`);
    (Array.isArray(d.next) ? d.next : []).forEach((id, i) => L.push(`<span>دوره‌ی بعدی</span><span><button type="button" class="btn sm ghost" data-ex1open="${esc(id)}">پرونده‌ی بعدی${d.next.length > 1 ? ' ' + fa(i + 1) : ''}</button></span>`));
    if (ROLE === 'staff' && ex1Done(PF.j) && !(Array.isArray(d.next) && d.next.length)) L.push(`<span>درمان تازه</span><span><button type="button" class="btn sm" data-ex1new="1">دوره‌ی درمان تازه</button></span>`);
    if (L.length) kv.insertAdjacentHTML('beforeend', L.join('')) } catch (e) { }
  /* arc9 (2026-11-17, was js/archive/016-arc9.js): «OPG / CBCT» button in the file head */
  a9:try { if (!PF || !PF.j) break a9; const kv = document.querySelector('#pfSheet .pf-head .kv'); const b = a9Btn(PF.j.files); if (kv && b && !kv.querySelector('[data-a9pick]')) kv.insertAdjacentHTML('beforeend', `<span>گرافی</span><span>${b}</span>`) } catch (e) { }
  /* arc10 (2026-11-18, was js/archive/017-arc10.js): the paper-file notes box */
  a10:try { if (!PF || !PF.j) break a10; const sh = $('pfSheet'); if (!sh) break a10; sh.querySelectorAll('.a10box').forEach(x => x.remove()); const M = a10Of(PF.j.data);
    const l5 = sh.querySelector('.l5work'); if (l5) { const b = paperNotesBoxHtml(M, ['pros', 'lab']); if (b) l5.insertAdjacentHTML('beforebegin', b) } else { const hd = sh.querySelector('.pf-head'), b = paperNotesBoxHtml(M, Object.keys(A10T)); if (hd && b) hd.insertAdjacentHTML('afterend', b) } } catch (e) { }
  /* up2 (2026-11-18, was js/lab/018-up2.js): intraoral scan box */
  try { mountPatientScans() } catch (e) { }
  /* q5 (was js/plan/042-q5.js): «سرجیکال گاید» in the file head */
  try{const h=fromDoc(PF.id,PF.j.data||{}).h,t=surgicalGuideText(h),kv=document.querySelector('#pfBody .pf-head .kv');if(t&&kv&&!kv.querySelector('[data-q5]'))kv.insertAdjacentHTML('beforeend',`<span data-q5="1">سرجیکال گاید</span><span class="q5kv">${esc(t)}</span>`)}catch(e){}
  /* m33 (2026-11-16, was js/archive/081-m33.js): manager «حذف کامل پرونده» button */
  try { if (ROLE === 'manager' && PF && PF.id && !(PF.sess)) { const A = $('pfActs'); if (A && !A.querySelector('[data-m33del]')) { const c = A.querySelector('#pfClose'); const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm ghost danger'; b.dataset.m33del = PF.id; b.textContent = 'حذف کامل پرونده'; A.insertBefore(b, c || null) } } } catch (e) {}
  /* m35 (2026-11-16, was js/finance/083-m35.js): discharge drug tracking code box */
  m35:try { const sg = PF && PF.j && PF.j.surg, dis = sg && sg.dis; const A = $('pfActs'); if (!dis || !A || document.getElementById('m35Rx')) break m35;
    const can = ROLE === 'staff' || ROLE === 'manager' || ROLE === 'surgery';
    const box = document.createElement('div'); box.id = 'm35Rx'; box.className = 'm35rx'; box.innerHTML = `<span>ترخیص ${esc(jDay(String(dis.at || '').slice(0, 10)))}${dis.by ? ' · ' + esc(dis.by) : ''} — کد رهگیری دارو: <b>${dis.rxc ? esc(faD(dis.rxc)) : '—'}</b></span>${can ? '<button type="button" class="btn sm ghost" data-m35rx="1">' + (dis.rxc ? 'ویرایش کد' : 'ثبت کد') + '</button>' : ''}`;
    A.insertAdjacentElement('beforebegin', box) } catch (e) {}
  /* m42b (2026-11-17, was js/reception/091-m42b.js): the treatment-plan setConfirmStep in «سیر درمان» before the final approval */
  try{if(PF&&PF.j&&(PF.tab||'tl')==='tl'){const j=PF.j,box=document.querySelector('#pfBody .tl');
    if(box&&!j.jalali&&!box.querySelector('.m42bp')){const r=fromDoc(PF.id,j.data||{}),h=r.h||{};
      if(m42bHasPlan(j)){const price=m42bFIN()||ROLE==='accountant';const at=m42bPlanAt(j);
        const st=j.queue==='undecided'?'مشاوره شد؛ بیمار هنوز تصمیم نگرفته':j.queue==='lost'?'بیمار انصراف داد':['consult','consulting'].includes(j.queue)?'در انتظار مشاوره':'هنوز تأیید نهایی نشده';
        const el=document.createElement('div');el.className='tl-i m42bp';el.innerHTML=`<i></i><div><b>طرح درمان نوشته شد</b><small>${esc(jt(at))}</small><p>${esc([h.doc?'پزشک: '+h.doc:'',price&&Number(j.total)?'جمع '+fa(Number(j.total))+' تومان':'',st].filter(Boolean).join(' · '))}</p></div>`;
        const first=[...box.querySelectorAll('.tl-i')].find(x=>(x.querySelector('b')||{}).textContent==='پذیرش');if(first)first.after(el);else box.prepend(el)}}}}catch(e){console.error('m42b tl',e)}
  /* m43b (2026-11-17, was js/surgery/096-m43b.js): manager «اصلاح جلسه‌ی جراحی» button */
  try{if(ROLE==='manager'&&PF&&PF.j){const S=((PF.j.surg||{}).sessions)||[],a=$('pfActs');
    if(S.length&&!(PF.j.surg||{}).arc&&a&&!a.querySelector('[data-m43bfix]')){const c=a.querySelector('#pfClose'),h=`<button class="btn sm ghost" type="button" data-m43bfix="${esc(PF.id)}">اصلاح جلسه‌ی جراحی</button>`;if(c)c.insertAdjacentHTML('beforebegin',h);else a.insertAdjacentHTML('beforeend',h)}}}catch(e){console.error('m43b btn',e)}
  /* m43g (2026-11-17, was js/plan/103-m43g.js): implant cost split by brand in «سیر درمان» */
  try{if(PF&&PF.j&&(PF.tab||'tl')==='tl'&&m43gCanSee()&&!((PF.j.surg||{}).arc)){const j=PF.j,r=fromDoc(PF.id,j.data||{}),box=document.querySelector('#pfBody .tl');
    if(box){const items=[...box.querySelectorAll('.tl-i')],find=t=>items.find(x=>{const b=x.querySelector('b');return b&&b.textContent.trim()===t}),add=(el,label,t)=>{if(el&&t&&!el.querySelector('.m43g'))el.querySelector('div').insertAdjacentHTML('beforeend',`<p class="m43g">${esc(label)}: <bdi dir="ltr">${esc(t)}</bdi></p>`)};
      const G=splitPlanImplantsByBrand(r);if(G)add(find('تأیید طرح درمان'),'ایمپلنت در طرح به تفکیک برند',m43gTxt(G));
      ((j.surg||{}).sessions||[]).forEach(ss=>{const o=splitSessionImplantsByBrand(r,ss);if(!o)return;const t=m43gTxt(o.G);add(find(`جلسه‌ی ${fa(ss.n||0)} جراحی`),'ایمپلنت‌های کاشته‌شده به تفکیک برند',t+(o.redo?(t?' · ':'')+`کاشت مجدد ${fa(o.redo)} (رایگان)`:''))})}}}catch(e){console.error('m43g',e)}
  /* m45a (2026-11-17, was js/surgery/104-m45a.js): the suture kind of each session */
  try{if(PF&&PF.j&&(PF.tab||'tl')==='tl'){const box=document.querySelector('#pfBody .tl');if(box){const items=[...box.querySelectorAll('.tl-i')];
    (((PF.j.surg||{}).sessions)||[]).forEach(ss=>{if(!m45aSUT[ss.sut])return;const el=items.find(x=>{const b=x.querySelector('b');return b&&b.textContent.trim()===`جلسه‌ی ${fa(ss.n||0)} جراحی`});if(el&&!el.querySelector('.m45s'))el.querySelector('div').insertAdjacentHTML('beforeend',`<p class="m45s">${m45aSUT[ss.sut]}</p>`)})}}}catch(e){}
  /* m46a (2026-11-17, was js/reception/106-m46a.js): the implant brand under «تأیید طرح درمان» */
  try{if(PF&&PF.j&&(PF.tab||'tl')==='tl'&&!((PF.j.surg||{}).arc)){const box=document.querySelector('#pfBody .tl');if(box&&!box.querySelector('.m46b')){const el=[...box.querySelectorAll('.tl-i')].find(x=>{const b=x.querySelector('b');return b&&b.textContent.trim()==='تأیید طرح درمان'});
    const t=el&&implantBrandLineHtml(fromDoc(PF.id,PF.j.data||{}));if(el&&t)el.querySelector('div').insertAdjacentHTML('beforeend',`<p class="m46b">${esc(t)}</p>`)}}}catch(e){}
  /* m46c (2026-11-17, was js/surgery/108-m46c.js): the other services of every session */
  try{if(PF&&PF.j&&(PF.tab||'tl')==='tl'){const box=document.querySelector('#pfBody .tl');if(box){const items=[...box.querySelectorAll('.tl-i')],price=['consultant','staff','manager','accountant'].includes(ROLE);
    (((PF.j.surg||{}).sessions)||[]).forEach(ss=>{const O=Array.isArray(ss.oth)?ss.oth:[];if(!O.length)return;const el=items.find(x=>{const b=x.querySelector('b');return b&&b.textContent.trim()===`جلسه‌ی ${fa(ss.n||0)} جراحی`});if(!el||el.querySelector('.m46o'))return;
      el.querySelector('div').insertAdjacentHTML('beforeend',`<p class="m46o">${m46cLBL}: ${O.map((o,i)=>{const tx=m46cXTxt((ss.othx||[])[i]);return esc(o.t)+(tx?' ('+esc(tx)+')':'')+(price&&o.amt?' — '+fa(o.amt)+' تومان':'')}).join('؛ ')}</p>`)})}}}catch(e){}
  /* m48a (2026-11-18, was js/plan/110-m48a.js): banner + comments tab (5) */
  try{addFileBannerAndPenNotes()}catch(e){console.error('m48a file',e)}
  /* m54a (2026-11-18, was js/reception/121-m54a.js): the «مشخصات تکمیلی» card */
  try { renderFileCloseCard() } catch (e) { console.error('m54a', e) }
}

