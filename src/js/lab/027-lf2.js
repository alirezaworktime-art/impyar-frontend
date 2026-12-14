
/* ---------- lf2: «تعامل لابراتوار و پزشک» — doctor: tap a tooth once = abutment, twice = pontic, three times = off; lab: cause «سایر» must be typed ---------- */
/* (also fixes lf1: fa() on a list of teeth printed «ناعدد»; faD converts digits only) */
const lf2Pt=c=>{const pt=c.pt||{},T=c.teeth||[];if(!c.pt)return faD(T.join('، '));const a=T.filter(t=>pt[t]!=='p'),p=T.filter(t=>pt[t]==='p');return [a.length?'پایه '+faD(a.join('، ')):'',p.length?'پونتیک '+faD(p.join('، ')):''].filter(Boolean).join(' · ')};
/* form: the three-tap cycle */
__onReady(()=>{window.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('[data-lft]');if(!t||!LF.f||!$('lfRoot')||!$('lfRoot').contains(t))return;e.preventDefault();e.stopImmediatePropagation();
  const f=LF.f,n=+t.dataset.lft;f.pt=f.pt||{};if(!f.teeth.includes(n)){f.teeth=f.teeth.concat(n);f.pt[n]='a'}else if(f.pt[n]!=='p')f.pt[n]='p';else{f.teeth=f.teeth.filter(x=>x!==n);delete f.pt[n]}lfTeethPaint()},true);


/* list, case and copy: abutments and pontics apart */




/* lab: «سایر» needs the cause typed */

document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-lfch="cause"] [data-lfc]');if(!t||!LF.a||!LF.open)return;const sc=window.scrollY;lfRender();window.scrollTo(0,sc);if(LF.a.cause==='سایر'){const i=$('lf2Cause');if(i)i.focus()}});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='lf2Cause'&&LF.a)LF.a.causeTxt=e.target.value});});

{const _a=api;api=function(action,payload,opt){try{if(action==='lf'&&payload&&payload.op==='act'&&LF.a&&LF.a.cause==='سایر')payload.causeTxt=String(LF.a.causeTxt||'').trim()}catch(e){}return _a.apply(this,arguments)}}
/* history: the typed cause next to «سایر» */

