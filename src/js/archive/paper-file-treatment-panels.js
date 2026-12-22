function a6Panel__0(k){const c=A6C[k],L=A6.lines.filter(l=>l.k===k);
  return `<section class="card a6p" data-a6p="${k}"><h3>${esc(c.t)} <small>تعرفه ${fa(c.p({})||0)} تومان${c.m==='t'?' برای هر دندان':' برای هر واحد'}</small></h3>${L.map((l,i)=>a6Line(l,i,L.length)).join('')}
   <div class="btns"><button type="button" class="btn sm ghost" data-a6add="${k}">+ جلسه‌ی دیگر (تاریخ یا پزشک دیگر)</button></div></section>`}
/* a6Panel layer 1 (was js/archive/023-arc11.js) */
function a6Panel__1(k){if(k==='reimp')return '';let h=a6Panel__0.apply(this,arguments);if(k!=='imp')return h;
  const L=A6.lines.filter(l=>l.k==='reimp');
  const box=`<div class="a11re"><h4>ایمپلنت مجدد <small>دندانی که دوباره کاشته شده؛ مبلغ را کلینیک وارد می‌کند</small></h4>${L.map((l,i)=>a6Line(l,i,L.length)).join('')}
   <div class="btns"><button type="button" class="btn sm ghost" data-a11re="1">+ ایمپلنت مجدد</button></div></div>`;
  const i=h.lastIndexOf('</section>');return i>=0?h.slice(0,i)+box+h.slice(i):h+box}
/* a6Panel layer 2 (was js/archive/051-m2.js) */
function a6Panel__2(k) { if (k !== 'imp' || !A6) return a6Panel__1.apply(this, arguments); const keep = A6.lines; const own = keep.filter(l => !l.ax);
  if (!own.some(l => l.k === 'imp' || l.k === 'reimp')) return ''; A6.lines = own; try { return a6Panel__1.apply(this, arguments) } finally { A6.lines = keep } }
/* a6Panel layer 3 (was js/archive/051-m2.js) */
function a6Panel__3(k) { let h = a6Panel__2.apply(this, arguments); if (!M2_AX[k]) return h;
  return h.replace(/(<h3>[^<]*<small>)[^<]*(<\/small>)/, `$1تعرفه‌ی پروتز ${fa((A6C[k].p({}) || 0))} تومان ${k === 'aox' ? 'برای هر پایه' : 'برای هر فک'} + ایمپلنت‌ها با تعرفه‌ی برندشان$2`) }
/* a6Panel layer 4 (was js/archive/077-m29.js, m29 2026-11-14) */
function a6Panel__4(k){let h=a6Panel__3.apply(this,arguments);try{if(k==='ifail')h=h.replace(/(<h3>[^<]*<small>)[^<]*(<\/small>)/,'$1بدون هزینه؛ برای کاشت مجدد می‌توانید نوبت خودکار بگذارید$2')}catch(e){}return h}
/* a6Panel layer 5 (was js/plan/098-m43d.js, m43d 2026-11-17) */
function a6Panel(k){let h=a6Panel__4.apply(this,arguments);try{if(k==='esx'||k==='dnt')h=h.replace(' برای هر واحد</small>',' برای هر فک</small>');if(k==='pros')h=h.replace(/ <small>تعرفه [^<]*<\/small>/,' <small>مبلغ پیش‌فرض هر مرحله از تعرفه‌های مدیر می‌آید و قابل تغییر است</small>')}catch(e){}return h}
function a6Group(g){const K=A6CAT.filter(x=>x.g===g);
  return `<section class="card a6p a6grp" data-a6p="${g}"><h3>${esc(A6G[g])}</h3><div class="chips" role="group" aria-label="${esc(A6G[g])}">${K.map(x=>{const n=A6.lines.filter(l=>l.k===x.k).length;return `<button type="button" class="chip" data-a6lv="${x.k}" aria-pressed="${A6.op.has(x.k)}">${esc(x.t)}${n?' ✓':''}</button>`}).join('')}</div>
   ${K.filter(x=>A6.op.has(x.k)).map(x=>a6Panel(x.k)).join('')}</section>`}
const a6Money0=()=>['staff','consultant','accountant','manager'].includes(ROLE);
