/* ===== new order (lab): center → its doctors, requester auto-filled, box ===== */
function l8BoxOpts(sel){const B=((L5.boot||{}).boxes||[]).filter(b=>b.active||String(b.no)===String(sel));
  return '<option value="">— بدون جعبه —</option>'+B.map(b=>{const w=b.works||[];return `<option value="${esc(b.no)}"${String(b.no)===String(sel)?' selected':''}>${fa(b.no)} — ${w.length?'پر ('+fa(w.length)+'): '+esc(w.map(x=>'#'+l2No(x.no)+' '+x.name).join('، ')):'خالی'}${b.note?' · '+esc(b.note):''}</option>`}).join('')}
function l8DocInp(){return document.querySelector('#l4nSheet [data-h9f="doc"]')}
function l8DocAuto(){const N=L4N;if(!N||!LO||!LO.h9)return;const i=l8DocInp(),a=l5Acct(N.acct),K=a?l8KidsOf(a.id):[],v=(i?i.value:LO.h9.doc||'').trim();
  if(a&&!K.length){if(!v||v===N.autoDoc){LO.h9.doc=a.name;N.autoDoc=a.name;if(i)i.value=a.name}}else if(N.autoDoc&&v===N.autoDoc){LO.h9.doc='';N.autoDoc='';if(i)i.value=''}
  l8DocUI()}
function l8DocUI(){const N=L4N;if(!N)return;const a=l5Acct(N.acct),K=a?l8KidsOf(a.id):[],dl=$('h9Docs');
  if(dl)dl.innerHTML=(K.length?K.map(k=>k.name):docList().concat([SURGEON()])).map(x=>`<option value="${esc(x)}">`).join('');
  const h=$('l8acH');if(h)h.innerHTML=!a?(N.mode==='site'?'سفارش کلینیک خودمان؛ پزشک در «نام پزشک» برگه.':'مرکز / طرف حساب را انتخاب کنید.'):K.length?`پزشک‌های «${esc(a.name)}» (برای «نام پزشک»):<span class="l8docs">${K.map(k=>`<button type="button" class="chip" data-l8doc="${esc(k.name)}">${esc(k.name)}</button>`).join('')}</span>`:`«${esc(a.name)}» پزشک تعریف‌شده ندارد؛ نام مرکز «درخواست کننده» است.`}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-l8doc]');if(!t||!LO||!LO.h9)return;const i=l8DocInp();LO.h9.doc=t.dataset.l8doc;if(i)i.value=t.dataset.l8doc;if(L4N)L4N.autoDoc=''});});
function l8L4n(){const N=L4N,s=$('l5nac');if(!N||!s)return;const cur=N.acct||'';
  s.innerHTML=`<option value="">${N.mode==='site'?'— طرف حساب کلینیک خودمان —':'— انتخاب مرکز / طرف حساب —'}</option>`+l8Centers(cur).map(a=>{const k=l8KidsOf(a.id).length;return `<option value="${esc(a.id)}"${a.id===cur?' selected':''}>${esc(a.name)}${a.kind==='clinic'?'':' (پزشک)'}${k?' · '+fa(k)+' پزشک':''}</option>`}).join('');s.value=cur;
  const g=s.closest('.grp');if(g){const sp=g.querySelector(':scope>span');if(sp)sp.textContent='مرکز / طرف حساب';if(!$('l8acH'))g.insertAdjacentHTML('beforeend','<small class="note l8hint" id="l8acH"></small>');
    if(!$('l8box'))g.insertAdjacentHTML('afterend',`<div class="grp l8boxg"><span>شماره جعبه <small class="meta">(چند کار می‌توانند در یک جعبه باشند)</small></span><select id="l8box" aria-label="شماره جعبه">${l8BoxOpts(N.box||'')}</select></div>`)}
  const b=$('l8box');if(b)b.onchange=()=>{N.box=b.value};
  s.onchange=()=>{N.acct=s.value;const a=l5Acct(s.value),c=$('l4cl');if(a&&c&&!c.value)c.value=a.kind==='clinic'?a.name:(a.clinic||a.name);l8DocAuto()};
  const i=l8DocInp();if(i&&!i.dataset.l8)i.dataset.l8='1',i.addEventListener('input',()=>{if(L4N)L4N.autoDoc=''});
  l8DocUI();if(!(LO.h9.doc||'').trim())l8DocAuto()}



/* ===== work-order sheet: «ایمپلنت» (one) and «روکش ایمپلنت» Type + material are required ===== */
__onReady(()=>{window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-h9o]');if(!t||!LO||!LO.h9)return;if(t.dataset.h9o==='imp'&&!(LO.h9.imp||[]).includes(t.dataset.v))LO.h9.imp=[];const g=t.closest('[data-l8g]');if(g)g.classList.remove('l8miss')},true);});
function l8Miss(H){const m=[];if(!(H.imp||[]).length)m.push({g:'imp',l:'«ایمپلنت»'});if(!(H.itype||[]).length)m.push({g:'ic',l:'«روکش ایمپلنت — Type»'});if(!(H.imat||[]).length)m.push({g:'ic',l:'«روکش ایمپلنت — material»'});return m}
function l8MissMsg(m){return 'در برگه‌ی دستور کار '+m.map(x=>x.l).join('، ')+' را انتخاب کنید (الزامی است).'}
function l8Mark(m){document.querySelectorAll('[data-l8g]').forEach(g=>g.classList.toggle('l8miss',m.some(x=>x.g===g.dataset.l8g)));const f=document.querySelector('.l8miss');if(f)f.scrollIntoView({block:'center',behavior:'smooth'})}
function l8Check(msgId){try{if(typeof h9Read==='function')h9Read()}catch(e){}const H=LO&&LO.h9;if(!H)return true;const m=l8Miss(H);if(!m.length)return true;l8Mark(m);const el=$(msgId);if(el){el.className='msg err';el.textContent=l8MissMsg(m)}else alertMsg(l8MissMsg(m));return false}


/* api layer 11: folded into api__11 (js/core/001-perf1.js) */
/* the fields in the order detail */
/* l2Render layer: folded into l2Render__4 (js/core/001-perf1.js) */

/* ===== files in «دستور کار»: clickable drop box, allowed types checked first, per-file progress and retry ===== */
const L8_OKX=/\.(stl|ply|obj|zip|rar|7z|dcm|3oxz|constructioninfo|jpg|jpeg|jfif|png|webp|heic|heif|gif|bmp|tif|tiff|pdf|mp4|mov|html|htm|txt|webm|ogg|oga|m4a|mp3|wav|aac)$/i;
