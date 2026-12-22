/* (1) tiles fold into a strip after a section is chosen; a tap on the open section (or «همه‌ی بخش‌ها») unfolds them */
const UX2={tc:false,role:''};
function syncTileStrip(){if(UX2.role!==ROLE){UX2.role=ROLE;UX2.tc=false}const el=$('tiles');const on=!!(UX2.tc&&ROLE&&el&&!el.hidden&&TILE);document.body.classList.toggle('ux2tc',on);
  if(el){el.querySelectorAll('.htile').forEach(b=>{const l=(b.querySelector('.hl,.tl')||{}).textContent||'',n=(b.querySelector('.hn,.tn')||{}).textContent||'';b.setAttribute('aria-label',l+(n&&n!=='—'?' ('+n+')':''));if(on)b.title=l+(n&&n!=='—'?' — '+n+' مورد':'')});
    let tt=$('ux2TT');if(!tt){tt=document.createElement('button');tt.type='button';tt.id='ux2TT';tt.textContent='همه‌ی بخش‌ها ▾';tt.setAttribute('aria-expanded','false')}if(tt.parentElement!==el)el.appendChild(tt)}}

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('#tiles [data-tile],#ux2TT');if(!t)return;
  if(t.id==='ux2TT'||(document.body.classList.contains('ux2tc')&&t.dataset.tile===TILE)){e.preventDefault();e.stopImmediatePropagation();UX2.tc=false;syncTileStrip();return}
  UX2.tc=true;setTimeout(syncTileStrip,0)},true);});

/* (3) compact plan form for the plan doctor and the consultant: used sections open, the rest are one-line headers */
const UXCF={all:false};
function syncPlanFormFold(){const on=false;/* ux7: plan form fully open */document.body.classList.toggle('ux2cf',on);const sec=$('sections');if(!sec)return;
  let bar=$('ux2FormAll');if(!bar){bar=document.createElement('div');bar.id='ux2FormAll';bar.innerHTML='<span>بخش‌های بی‌استفاده جمع شده‌اند؛ روی نام هر بخش بزنید تا باز شود.</span><button type="button" data-ux2fa="1">نمایش همه‌ی بخش‌ها</button>';sec.parentElement.insertBefore(bar,sec)}
  sec.querySelectorAll(':scope>.card[data-sec]>h2').forEach(h=>{if(!h.querySelector('.ux2fold')){const s=document.createElement('span');s.className='ux2fold';s.setAttribute('aria-hidden','true');h.appendChild(s)}const c=h.parentElement,open=c.classList.contains('used')||c.classList.contains('ux2open');if(on){h.setAttribute('role','button');h.tabIndex=0;h.setAttribute('aria-expanded',open?'true':'false')}else{h.removeAttribute('role');h.removeAttribute('tabindex');h.removeAttribute('aria-expanded')}})}


__onReady(()=>{document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;if(t.closest('[data-ux2fa]')){UXCF.all=true;syncPlanFormFold();return}
  if(!document.body.classList.contains('ux2cf'))return;const h=t.closest('#sections>.card[data-sec]>h2');const c=h?h.parentElement:t.closest('#sections>.card[data-sec]:not(.used):not(.ux2open)');if(!c)return;
  if(h&&t.closest('select,input,button:not(.ux2fold),a'))return;
  if(c.classList.contains('used')&&h)return;
  e.preventDefault();c.classList.toggle('ux2open',!c.classList.contains('ux2open')||!h);syncPlanFormFold();if(c.classList.contains('ux2open'))try{c.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(x){}},true);
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.matches&&e.target.matches('body.ux2cf #sections>.card[data-sec]>h2')){e.preventDefault();e.target.click()}});});

