/* ===== label 70×40 mm: horizontal strips, no barcode; preview before printing ===== */


/* ===== boxes: what is in each box ===== */
function renderLabBoxCards(L){const j=L8.boxJ,A=j.boxes.filter(b=>b.active),full=A.filter(b=>b.works.length),sup=isLabSupervisor(),f=L8.boxF;
  const show=A.filter(b=>f==='all'||(f==='full'?b.works.length:!b.works.length));
  L.innerHTML=`<div class="acts l8bxbar">${sup?'<button type="button" class="btn sm main" id="l5bAdd">＋ افزودن جعبه‌ها</button>':''}<div class="seg l8bxf" role="group" aria-label="نمایش جعبه‌ها">${[['all','همه',A.length],['full','پر',full.length],['empty','خالی',A.length-full.length]].map(([k,l,n])=>`<button type="button" data-l8bf="${k}" aria-pressed="${f===k}">${l} (${fa(n)})</button>`).join('')}</div><input type="search" id="l8bq" placeholder="شماره جعبه، شماره سفارش، بیمار، پزشک" aria-label="جست‌وجوی جعبه" value="${esc(L8.boxQ)}"></div>
    <p class="note">چند کار می‌توانند در یک جعبه باشند. جعبه وقتی خالی است که هیچ کارِ بازِ آن (تا «ارسال به کلینیک») نمانده باشد.</p>
    ${j.orphan.length?`<div class="qwarn">شماره‌ی جعبه‌ی تعریف‌نشده در سفارش‌ها: ${j.orphan.map(o=>fa(o.no)+' ('+o.works.map(w=>'#'+formatLabOrderNumber(w.no)).join('، ')+')').join(' · ')}</div>`:''}
    <div class="l8boxes">${show.map(b=>`<div class="l8bx${b.works.length?' on':''}" data-n="${esc(normalizeLabSearch([b.no,b.note].concat(b.works.flatMap(w=>[w.no,w.name,w.doc,w.acct])).join(' ')))}"><div class="l8bxh"><b>${fa(b.no)}</b><small>${b.works.length?fa(b.works.length)+' کار':'خالی'}</small>${sup?`<button type="button" class="btn sm ghost" data-l5box="${esc(b.no)}" aria-label="ویرایش جعبه ${esc(fa(b.no))}">✎</button>`:''}</div>${b.note?`<div class="meta">${esc(b.note)}</div>`:''}${b.works.map(w=>`<button type="button" class="l8bxw" data-l4open="${esc(w.id)}"><span class="tnum">#${formatLabOrderNumber(w.no)}</span> <b>${esc(w.name)}</b><span class="meta">${esc([w.doc,w.acct&&w.acct!==w.doc?w.acct:''].filter(Boolean).join(' · ')||'—')}</span><span class="meta">${esc(w.cur||LST[w.st]||w.st)}</span></button>`).join('')}</div>`).join('')||'<div class="empty">جعبه‌ای با این شرط نیست.</div>'}</div>`;
  const q=$('l8bq'),flt=()=>{const v=normalizeLabSearch(q.value);L8.boxQ=q.value;L.querySelectorAll('.l8bx').forEach(x=>x.hidden=!!v&&!x.dataset.n.includes(v))};q.oninput=flt;if(L8.boxQ)flt();
  if($('l5bAdd'))$('l5bAdd').onclick=async()=>{const r=await askLabForm('افزودن جعبه‌ها',[{k:'from',l:'از شماره',v:''},{k:'to',l:'تا شماره',v:''}],'افزودن');if(!r)return;try{const x=await api('lab5',{op:'boxAdd',from:parseLabNumber(r.from),to:parseLabNumber(r.to)});toast(fa(x.n)+' جعبه ثبت شد.');renderLabPanel()}catch(e){alertMsg(e.message)}}
  try{if(isLabSupervisor())addEmptyBoxPicker(L)}catch(e){}}

// Supervisor: tick empty boxes and delete the ticked ones.
function addEmptyBoxPicker(L){const bar=L.querySelector('.l8bxbar');if(bar&&!bar.querySelector('[data-m26bd]'))bar.insertAdjacentHTML('beforeend','<button type="button" class="btn sm ghost" data-m26ba="1">انتخاب خالی‌ها</button><button type="button" class="btn sm ghost danger" data-m26bd="1" disabled>حذف انتخاب‌شده‌ها</button>');
  L.querySelectorAll('.l8bx:not(.on)').forEach(x=>{const h=x.querySelector('.l8bxh'),ed=x.querySelector('[data-l5box]');if(!h||!ed||h.querySelector('.m26bc'))return;h.insertAdjacentHTML('afterbegin',`<input type="checkbox" class="m26bc" value="${esc(ed.dataset.l5box)}" aria-label="انتخاب جعبه ${esc(fa(ed.dataset.l5box))}">`)})}




