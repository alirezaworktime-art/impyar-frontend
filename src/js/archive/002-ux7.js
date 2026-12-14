/* ux7: one suture field for the paper file */
(function(){
{const _n=a6NewLine;a6NewLine=function(){const l=_n.apply(this,arguments);try{if(A6)l.sut=A6.sut||''}catch(e){}return l}}
document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('[data-a6sutf]');if(!t||!A6)return;e.preventDefault();e.stopPropagation();const v=t.dataset.a6sutf;A6.sut=A6.sut===v?'':v;A6.lines.forEach(l=>{l.sut=A6.sut});A6.dirty=true;
  t.closest('.chips').querySelectorAll('[data-a6sutf]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.a6sutf===A6.sut)))},true);
window.UX7_SUT=S=>`<div class="grp a6sutf"><span>بخیه (برای کل پرونده)</span><div class="chips" role="group">${['no','abs','non'].map(s=>`<button type="button" class="chip" data-a6sutf="${s}" aria-pressed="${S.sut===s}">${A6SUT[s]}</button>`).join('')}</div></div>`;
})();