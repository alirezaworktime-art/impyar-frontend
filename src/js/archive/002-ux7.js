/* ux7: one suture field for the paper file */
(function(){
{const _n=a6NewLine;a6NewLine=function(){const l=_n.apply(this,arguments);try{if(A6)l.sut=A6.sut||''}catch(e){}return l}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('[data-a6sutf]');if(!t||!A6)return;e.preventDefault();e.stopPropagation();const v=t.dataset.a6sutf;A6.sut=A6.sut===v?'':v;A6.lines.forEach(l=>{l.sut=A6.sut});A6.dirty=true;
  t.closest('.chips').querySelectorAll('[data-a6sutf]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.a6sutf===A6.sut)))},true);});
/* UX7_SUT: arc9 (5) — suture: has / has not, then absorbable / not (was js/archive/016-arc9.js) */
window.UX7_SUT = S => { const has = S.sut === 'abs' || S.sut === 'non'; return `<div class="grp a6sutf"><span>بخیه</span><div class="chips" role="group"><button type="button" class="chip" data-a6sutf="no" aria-pressed="${S.sut === 'no'}">بخیه ندارد</button><button type="button" class="chip" data-a9has="1" aria-pressed="${has}">بخیه دارد</button></div>${has ? `<div class="chips a9sut2" role="group"><button type="button" class="chip" data-a6sutf="abs" aria-pressed="${S.sut === 'abs'}">جذبی</button><button type="button" class="chip" data-a6sutf="non" aria-pressed="${S.sut === 'non'}">غیرجذبی</button></div>` : ''}</div>` };
})();