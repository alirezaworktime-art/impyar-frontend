/* small treatment picker: open only the tables you need */
function renderPick__0(){if(!SURG)return;const P=SURG.plan,S=SURG.s,pv={brand:'ko',pay:{}};
  const L=SURG_SECS().filter(x=>!(EXG.includes(x.id)&&jawBlocked(x.id,'U')&&jawBlocked(x.id,'L'))).map(x=>({x,p:rowUsed(Object.assign({s:P},pv),x)}));
  const btn=({x,p})=>{const on=rowUsed(Object.assign({s:S},pv),x);
    return `<button type="button" class="chip sgc${p?' inplan':''}${on?' marked':''}" data-sgsec="${x.id}" aria-pressed="${SURG.openSecs.has(x.id)}">${x.t}${on?' ✓':''}</button>`};
  const AX=o=>o.x.pros||['cbct','anes','fgg'].includes(o.x.id),A=SURG.arc?L.filter(o=>!AX(o)):L.filter(o=>o.p),B=SURG.arc?L.filter(AX):L.filter(o=>!o.p);
  $('sgPick').innerHTML=(SURG.arc?'<span class="sgh">جراحی‌های این جلسه</span>':'<span class="sgh">درمان‌های طرح</span>')+(A.length?A.map(btn).join(''):'<span class="sgh">—</span>');
  $('sgPick2').innerHTML=(SURG.arc?'<span class="sgh">پروتز و سایر</span>':'<span class="sgh">خارج از طرح</span>')+B.map(btn).join('')}
function renderPick(){const r=renderPick__0.apply(this,arguments);
  /* paper file (was js/core/001-perf1.js): headings + «آنکاوری» chip */if(SURG&&SURG.arc){const h1=$('sgPick').querySelector('.sgh');if(h1)h1.textContent='جراحی‌ها';const h3=$('sgImpW')&&$('sgImpW').querySelector('h3');if(h3)h3.textContent='ایمپلنت‌ها';const u=SURG.arc.unc||{};$('sgPick2').insertAdjacentHTML('beforeend',`<button type="button" class="chip sgc${num(u.n)?' marked':''}" data-sgsec="${ARCU}" aria-pressed="${!!(SURG.openSecs&&SURG.openSecs.has(ARCU))}">آنکاوری${num(u.n)?' ✓':''}</button>`)}
  /* m31 (was js/surgery/079-m31.js) */m31Chips();
  /* m45a (2) (2026-11-17, was js/surgery/104-m45a.js): «سرجیکال گاید» chip */m45aGdChip();
  /* m50c (2026-11-18, was js/surgery/114-m50c.js): «فیل اولیه» at the top of the out-of-plan list */m50cPf();return r}
/* m45a (2) surgical guide: chip helpers (the m45a IIFE uses the same GT / gdRow) */
const M45A_GT='سرجیکال گاید';
const m45aGdRow=()=>((SURG&&SURG.oth)||[]).find(o=>String(o.t||'').trim().startsWith(M45A_GT))||null;
function m45aGdChip(){try{if(!SURG||SURG.arc)return;const B=$('sgPick2');if(!B)return;B.querySelectorAll('[data-m45gd]').forEach(e=>e.remove());const on=!!m45aGdRow(),o=B.querySelector('[data-m31oth]'),h=`<button type="button" class="chip sgc${on?' marked':''}" data-m45gd="1" aria-pressed="${on}">${M45A_GT}${on?' ✓':''}</button>`;if(o)o.insertAdjacentHTML('beforebegin',h);else B.insertAdjacentHTML('beforeend',h)}catch(e){}}
function planViewHTML(S){const pv={s:S,brand:'ko',pay:{}};const used=SECTIONS.filter(x=>rowUsed(pv,x));if(!used.length)return '<p class="note">طرحی ثبت نشده.</p>';
  return used.map(x=>{const st=S[x.id];let mc='';
    if(x.kind==='teeth'||x.n){const row=j=>{let r='';for(let i=x.n;i>=1;i--)r+=`<i class="${st.sel[j+'R'+i]?'on':''}">${i}</i>`;r+='<b></b>';for(let i=1;i<=x.n;i++)r+=`<i class="${st.sel[j+'L'+i]?'on':''}">${i}</i>`;return `<div class="mr">${r}</div>`};
      if(Object.keys(st.sel).some(k=>st.sel[k]&&isTooth(k)))mc=`<div class="mc">${row('U')}${row('L')}</div>`}
    return `<div class="pv-card" data-kind="${x.pros?'pros':'surg'}"><h3>${x.t}</h3>${mc}<p>${esc(secDesc(S,x)||'—')}</p></div>`}).join('')}
