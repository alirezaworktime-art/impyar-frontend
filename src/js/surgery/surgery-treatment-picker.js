/* small treatment picker: open only the tables you need */
function renderSurgeryPicker(){
  if(SURG){const P=SURG.plan,S=SURG.s,pv={brand:'ko',pay:{}};
  const L=SURG_SECS().filter(x=>!(EXG.includes(x.id)&&jawBlocked(x.id,'U')&&jawBlocked(x.id,'L'))).map(x=>({x,p:rowUsed(Object.assign({s:P},pv),x)}));
  const btn=({x,p})=>{const on=rowUsed(Object.assign({s:S},pv),x);
    return `<button type="button" class="chip sgc${p?' inplan':''}${on?' marked':''}" data-sgsec="${x.id}" aria-pressed="${SURG.openSecs.has(x.id)}">${x.t}${on?' ✓':''}</button>`};
  const AX=o=>o.x.pros||['cbct','anes','fgg'].includes(o.x.id),A=SURG.arc?L.filter(o=>!AX(o)):L.filter(o=>o.p),B=SURG.arc?L.filter(AX):L.filter(o=>!o.p);
  $('sgPick').innerHTML=(SURG.arc?'<span class="sgh">جراحی‌های این جلسه</span>':'<span class="sgh">درمان‌های طرح</span>')+(A.length?A.map(btn).join(''):'<span class="sgh">—</span>');
  $('sgPick2').innerHTML=(SURG.arc?'<span class="sgh">پروتز و سایر</span>':'<span class="sgh">خارج از طرح</span>')+B.map(btn).join('');
  /* paper file: headings + «آنکاوری» chip */
  if(SURG.arc){const h1=$('sgPick').querySelector('.sgh');if(h1)h1.textContent='جراحی‌ها';const h3=$('sgImpW')&&$('sgImpW').querySelector('h3');if(h3)h3.textContent='ایمپلنت‌ها';const u=SURG.arc.unc||{};$('sgPick2').insertAdjacentHTML('beforeend',`<button type="button" class="chip sgc${num(u.n)?' marked':''}" data-sgsec="${ARCU}" aria-pressed="${!!(SURG.openSecs&&SURG.openSecs.has(ARCU))}">آنکاوری${num(u.n)?' ✓':''}</button>`)}}
  renderExtraSurgeryChips();
  /* «سرجیکال گاید» chip */renderSurgicalGuideChip();
  /* «فیل اولیه» at the top of the out-of-plan list */moveEarlyFailureChip()}
/* m45a (2) (owner, 2026-11-17): the «سرجیکال گاید» chip and its row; js/surgery/suture-and-surgical-guide.js uses them too */
const M45A_GT='سرجیکال گاید';
const findSurgicalGuideRow=()=>((SURG&&SURG.oth)||[]).find(o=>String(o.t||'').trim().startsWith(M45A_GT))||null;
function renderSurgicalGuideChip(){try{if(!SURG||SURG.arc)return;const B=$('sgPick2');if(!B)return;B.querySelectorAll('[data-m45gd]').forEach(e=>e.remove());const on=!!findSurgicalGuideRow(),o=B.querySelector('[data-m31oth]'),h=`<button type="button" class="chip sgc${on?' marked':''}" data-m45gd="1" aria-pressed="${on}">${M45A_GT}${on?' ✓':''}</button>`;if(o)o.insertAdjacentHTML('beforebegin',h);else B.insertAdjacentHTML('beforeend',h)}catch(e){}}
function planViewHTML(S){const pv={s:S,brand:'ko',pay:{}};const used=SECTIONS.filter(x=>rowUsed(pv,x));if(!used.length)return '<p class="note">طرحی ثبت نشده.</p>';
  return used.map(x=>{const st=S[x.id];let mc='';
    if(x.kind==='teeth'||x.n){const row=j=>{let r='';for(let i=x.n;i>=1;i--)r+=`<i class="${st.sel[j+'R'+i]?'on':''}">${i}</i>`;r+='<b></b>';for(let i=1;i<=x.n;i++)r+=`<i class="${st.sel[j+'L'+i]?'on':''}">${i}</i>`;return `<div class="mr">${r}</div>`};
      if(Object.keys(st.sel).some(k=>st.sel[k]&&isTooth(k)))mc=`<div class="mc">${row('U')}${row('L')}</div>`}
    return `<div class="pv-card" data-kind="${x.pros?'pros':'surg'}"><h3>${x.t}</h3>${mc}<p>${esc(describeSection(S,x)||'—')}</p></div>`}).join('')}
