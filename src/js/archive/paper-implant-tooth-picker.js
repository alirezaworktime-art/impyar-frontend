/* arcb1: (owner, 2026-11-05) paper (archive) file — implant brand and size for each tooth: tapping a tooth opens a small
   window (brand → diameter → length; all three required); the tariff comes from each brand's group (Iranian / Korean /
   Italian / Swiss) and can be changed per group. On save, a mixed session is sent as one line per brand group (server
   unchanged: one tariff per line); on opening, those lines are joined again into one session. */
var ARB={p:null,last:null};
const ARB_GL={ir:'ایرانی',ko:'کره‌ای',it:'ایتالیایی',sw:'سوئیسی',rt:'Root'},ARB_GO=['ir','ko','it','sw','rt'];
const arbLbl=c=>c.sys?c.b+' '+c.sys:c.b;
const arbCat=b=>{b=String(b||'').trim().toLowerCase();if(!b)return null;return (mergedImplantCatalog()||[]).find(c=>arbLbl(c).toLowerCase()===b)||(mergedImplantCatalog()||[]).find(c=>String(c.b).toLowerCase()===b)||null};
const arbG=b=>{const c=arbCat(b);return c&&ARB_GL[c.g]?c.g:getBrandPriceGroup(b)};
const arbDef=g=>{const P=((SET&&SET.prices)||{}).imp||{},bp=P.bp||{};return num(bp[g]||bp.ko)};
const arbPr=(l,g)=>+l.ri>0?(l.gp&&l.gp[g]!=null&&l.gp[g]!==''?num(l.gp[g]):0):l.gp&&l.gp[g]!=null&&l.gp[g]!==''?num(l.gp[g]):arbDef(g);
const arbGroups=l=>{const o={};(l.teeth||[]).forEach(t=>{const m=(l.imp||{})[t]||{};const g=m.b?arbG(m.b):'';(o[g]=o[g]||[]).push(t)});return o};
const arbAmt=l=>{if(typeof fullArchImplantAmount==='function'){const v=fullArchImplantAmount(l);if(v!=null)return v}if(!l||l.k!=='imp')return num(l&&l.n)*num(l&&l.price);let s=0;const G=arbGroups(l),fp=l.fp!=null&&l.fp!==''?num(l.fp):null;for(const g in G)s+=G[g].reduce((a,t)=>a+(fp!==null&&((l.imp||{})[t]||{}).f?fp:(g?arbPr(l,g):0)),0);return s};/* m2: «فیل اولیه» tariff */
const arbMiss=l=>(l.teeth||[]).filter(t=>{const m=(l.imp||{})[t]||{};return !m.b||!m.d||!m.l});

/* the small window */
function openImplantToothPicker(l,t){const m=(l.imp||{})[t]||{},last=ARB.last||{};const b=m.b||last.b||'';const c=arbCat(b);
  ARB.p={lid:l.id,t,had:l.teeth.includes(t),b,c,d:m.d||'',len:m.l||'',ob:c||!b?'':b};renderImplantToothPicker();
  /* m2 (owner 2026-11-10): «فیل اولیه» state of the tooth */ try { if (ARB.p) { ARB.p.f = isFailedImplantTooth(l, t); ARB.p.orig = (l.imp || {})[t]; ARB.p.m3 = 1; renderImplantToothPicker() } } catch (e) {}
  /* m44b (owner 2026-11-17): second fixture after «فیل اولیه» */ try{if(ARB.p&&l&&l.k==='imp'){ARB.p.m44=!!(isFailedImplantTooth(l,t)&&findSecondFixtureLine(l,t));ARB.p.m44l=1;renderImplantToothPicker()}}catch(e){console.error('m44b open',e)}}
/* the brand / diameter / length sheet of one tooth */
function drawImplantSheet(){const P=ARB.p;if(!P)return;const C=mergedImplantCatalog()||[],c=P.c,chip=(on,attr,txt)=>`<button type="button" class="chip" ${attr} aria-pressed="${!!on}">${esc(txt)}</button>`;
  const br=ARB_GO.concat(['']).map(g=>{const L=C.filter(x=>(ARB_GL[x.g]?x.g:'')===g);if(!L.length)return '';return `<div class="arbg"><span>${g?ARB_GL[g]:'سایر'}</span><div class="chips">${L.map(x=>chip(c===x,`data-arbb="${esc(arbLbl(x))}"`,arbLbl(x))).join('')}</div></div>`}).join('');
  const ds=c?c.d:[],ls=c?(catLens(c,P.d)||[]):[];
  const dRow=`<div class="arbg"><span>قطر</span><div class="chips">${ds.map(d=>chip(P.d===d,`data-arbd="${esc(d)}"`,faD(String(d)))).join('')}<input class="arbi" data-arbdi="1" inputmode="decimal" placeholder="سایر" value="${esc(ds.includes(P.d)?'':P.d)}" aria-label="قطر دیگر"></div></div>`;
  const lRow=`<div class="arbg"><span>طول</span><div class="chips">${ls.map(x=>chip(P.len===x,`data-arbl="${esc(x)}"`,faD(String(x)))).join('')}<input class="arbi" data-arbli="1" inputmode="decimal" placeholder="سایر" value="${esc(ls.includes(P.len)?'':P.len)}" aria-label="طول دیگر"></div></div>`;
  const s=mkSheet('arbSh',`<h3>دندان ${esc(toothTxt([P.t]))} — برند و سایز ایمپلنت</h3>${br}<div class="arbg"><span>برند دیگر</span><div class="chips"><input class="arbi w" data-arbbi="1" placeholder="نام برند" value="${esc(P.ob)}"></div></div>
    ${dRow}${lRow}<p class="note">${P.b?'برند: <b>'+esc(P.b)+'</b> · گروه '+(ARB_GL[arbG(P.b)]||'')+' · تعرفه '+fa(arbDef(arbG(P.b)))+' تومان':'برند را انتخاب کنید.'}</p><div class="msg" id="arbMsg" role="alert"></div>
    <div class="btns"><button type="button" class="btn" id="arbOk">ثبت</button>${P.had?'<button type="button" class="btn ghost danger" id="arbDel">برداشتن این دندان</button>':''}<button type="button" class="btn ghost" id="arbNo">انصراف</button></div>`);
  s.hidden=false;s.setAttribute('role','dialog');s.setAttribute('aria-modal','true')}

/* owner 2026-11-10: «کاشت موفق / فیل اولیه» row */
function addPlacementRow(){try { const s = $('arbSh'), P = ARB.p; if (s && P && !s.querySelector('[data-m3f]')) { const m = s.querySelector('#arbMsg');
    if (m) m.insertAdjacentHTML('beforebegin', `<div class="arbg m3row"><span>وضعیت</span><div class="chips"><button type="button" class="chip" data-m3f="0" aria-pressed="${!P.f}">کاشت موفق</button><button type="button" class="chip" data-m3f="1" aria-pressed="${!!P.f}">فیل اولیه</button></div></div>`) } } catch (e) {}}

/* owner 2026-11-17: «فیکسچر دوم» row */
function addSecondFixtureRow(){try{const s=$('arbSh'),P=ARB.p;if(s&&P&&P.m44l&&!s.querySelector('#m44bRow')){const m=s.querySelector('#arbMsg');
    if(m)m.insertAdjacentHTML('beforebegin',`<div class="arbg m44brow" id="m44bRow"${P.f?'':' hidden'}><span>بعد از فیل، روی همین دندان دوباره کاشته شد؟</span><div class="chips"><button type="button" class="chip" data-m44b="0" aria-pressed="${!P.m44}">نه</button><button type="button" class="chip" data-m44b="1" aria-pressed="${!!P.m44}">بله، فیکسچر دوم کاشته شد</button></div><small class="note">با «ثبت»، پنجره‌ی برند و سایز فیکسچر دوم باز می‌شود؛ فیکسچر دوم ردیف جدا با تعرفه‌ی خودش می‌شود.</small></div>`)}}catch(e){}}

function renderImplantToothPicker(){drawImplantSheet();addPlacementRow();addSecondFixtureRow()}
function closeImplantToothPicker(){/* m44b (owner 2026-11-17) */ const P=ARB.p,l=P&&A6?findPaperFileLine(P.lid):null,before=l&&l.imp?l.imp[P.t]:null,saved=!!(l&&before&&before!==P.orig&&(l.teeth||[]).includes(P.t));
  /* m2 (owner 2026-11-10): keep the «فیل اولیه» flag */ try { const P = ARB.p; if (P && P.m3) { const l = findPaperFileLine(P.lid), m = l && l.imp && l.imp[P.t]; if (m && m !== P.orig) { if (P.f) m.f = 1; else delete m.f } } } catch (e) {}
  const s=$('arbSh');if(s)s.hidden=true;ARB.p=null;
  /* m44b: second fixture cancelled / opened */ try{if(l&&l.m44of&&!(l.teeth||[]).length){A6.lines=A6.lines.filter(x=>x!==l);setTimeout(()=>{try{rerenderPaperKeepScroll()}catch(e){}},0)}   /* second fixture cancelled */
    else if(saved&&P.m44l&&P.f&&P.m44&&!findSecondFixtureLine(l,P.t)){setTimeout(()=>{try{const c=addPaperFileLine('imp');Object.assign(c,{day:l.day,dayJ:l.dayJ,doc:l.doc,sut:l.sut||'',teeth:[],imp:{},n:0,m44of:P.t+'|'+l.id});
        if(l.fp==null||l.fp==='')l.fp=0;   /* the failed fixture is not charged unless a tariff is typed */
        A6.dirty=true;rerenderPaperKeepScroll();openImplantToothPicker(c,P.t);const h=$('arbSh')&&$('arbSh').querySelector('h3');if(h)h.textContent='فیکسچر دوم — '+h.textContent}catch(e){console.error('m44b second',e)}},0)}}catch(e){console.error('m44b close',e)}}
function rerenderPaperKeepScroll(){const sc=window.scrollY;renderPaperFile();window.scrollTo(0,sc)}
__onReady(()=>{window.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button');if(!t||!A6)return;const d=t.dataset;
  if(d.a6t||d.arbt){const l=findPaperFileLine(d.l);if(!l||l.k!=='imp')return;e.preventDefault();e.stopImmediatePropagation();openImplantToothPicker(l,d.a6t||d.arbt);return}
  if(d.arbdef){const l=findPaperFileLine(d.l);if(!l)return;e.preventDefault();e.stopImmediatePropagation();l.gp=l.gp||{};delete l.gp[d.arbdef];A6.dirty=true;rerenderPaperKeepScroll();return}
  if(!t.closest('#arbSh'))return;const P=ARB.p;if(!P)return;e.preventDefault();e.stopImmediatePropagation();
  if(d.arbb!==undefined){P.b=d.arbb;P.c=arbCat(P.b);P.ob='';const c=P.c;if(c&&P.d&&!c.d.includes(P.d)){P.d='';P.len=''}if(c&&P.len&&!(catLens(c,P.d)||[]).includes(P.len))P.len='';renderImplantToothPicker();return}
  if(d.arbd!==undefined){P.d=d.arbd;if(P.c&&P.len&&!(catLens(P.c,P.d)||[]).includes(P.len))P.len='';renderImplantToothPicker();return}
  if(d.arbl!==undefined){P.len=d.arbl;renderImplantToothPicker();return}
  if(t.id==='arbNo'){closeImplantToothPicker();return}
  const l=findPaperFileLine(P.lid);if(!l){closeImplantToothPicker();return}
  if(t.id==='arbDel'){l.teeth=l.teeth.filter(x=>x!==P.t);if(l.imp)delete l.imp[P.t];l.n=l.teeth.length;A6.dirty=true;closeImplantToothPicker();rerenderPaperKeepScroll();return}
  if(t.id==='arbOk'){const m=$('arbMsg'),bad=x=>{m.className='msg err';m.textContent=x};const dd=toEn(String(P.d||'')).trim(),ll=toEn(String(P.len||'')).trim();
    if(!P.b)return bad('برند را انتخاب کنید.');if(!/^\d+(\.\d+)?$/.test(dd))return bad('قطر را انتخاب کنید یا درست بنویسید (مثل ۴.۵).');if(!/^\d+(\.\d+)?$/.test(ll))return bad('طول را انتخاب کنید یا درست بنویسید (مثل ۱۰).');
    l.imp=l.imp||{};l.imp[P.t]={b:P.b,d:dd,l:ll};if(!l.teeth.includes(P.t))l.teeth.push(P.t);l.n=l.teeth.length;ARB.last={b:P.b};A6.dirty=true;closeImplantToothPicker();rerenderPaperKeepScroll();return}},true);
document.addEventListener('input',e=>{const i=e.target;if(!i||!i.dataset||!A6)return;const d=i.dataset,P=ARB.p;
  if(d.arbgp){const l=findPaperFileLine(d.l);if(!l)return;if(e.type==='input')i.value=fmtInput(i.value);l.gp=l.gp||{};l.gp[d.arbgp]=num(i.value);A6.dirty=true;const G=arbGroups(l);const x=document.querySelector(`[data-arbga="${l.id}-${d.arbgp}"]`);if(x)x.textContent=fa((G[d.arbgp]||[]).length*num(i.value));const a=document.querySelector(`[data-arbamt="${l.id}"]`);if(a)a.textContent=fa(arbAmt(l));try{refreshPaperFileMoney()}catch(x){}return}
  if(!P)return;if(d.arbbi){P.ob=i.value.trim();P.b=P.ob;P.c=arbCat(P.b);const n=$('arbSh').querySelector('.note');if(n)n.innerHTML=P.b?'برند: <b>'+esc(P.b)+'</b> · گروه '+(ARB_GL[arbG(P.b)]||'')+' · تعرفه '+fa(arbDef(arbG(P.b)))+' تومان':'برند را انتخاب کنید.';$('arbSh').querySelectorAll('[data-arbb]').forEach(b=>b.setAttribute('aria-pressed','false'));return}
  if(d.arbdi){P.d=toEn(i.value.trim());$('arbSh').querySelectorAll('[data-arbd]').forEach(b=>b.setAttribute('aria-pressed','false'));return}
  if(d.arbli){P.len=toEn(i.value.trim());$('arbSh').querySelectorAll('[data-arbl]').forEach(b=>b.setAttribute('aria-pressed','false'));return}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ARB.p){closeImplantToothPicker()}});});
/* save: every implant tooth needs brand and size; a mixed session goes to the server as one line per brand group */
/* file box and PDF: every tooth with its own brand and size */
/* file box and PDF: every tooth with its own brand and size, then the «فیل اولیه» teeth */
function paperImplantBrandText(l,html){
  const I=l.imp||{},T=(l.teeth||[]).filter(t=>I[t]&&I[t].b);let s='';
  if(T.length){const list=T.map(t=>toothTxt([t])+' '+I[t].b+(I[t].d&&I[t].l?' '+faD(String(I[t].d))+'×'+faD(String(I[t].l)):'')).join('، ');s=html?' ('+esc(list)+')':' ('+list+')'}
  try { const F = (l.teeth || []).filter(t => isFailedImplantTooth(l, t));
    if (!F.length || !s) return s;
    const add = ' — فیل اولیه: ' + toothTxt(F);
    return html ? s.replace(/\)$/, esc(add) + ')') : s.replace(/\)$/, add + ')') } catch (e) { return s }
}
