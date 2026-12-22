function a6Teeth(l){const q=(p,o)=>`<div class="a6q"><span>${p==='UR'?'بالا راست':p==='UL'?'بالا چپ':p==='LR'?'پایین راست':'پایین چپ'}</span><div>${o.map(i=>{const t=p+i,on=l.teeth.includes(t);return `<button type="button" class="a6t" data-a6t="${t}" data-l="${l.id}" aria-pressed="${on}">${i}</button>`}).join('')}</div></div>`;
  const R=[8,7,6,5,4,3,2,1],F=[1,2,3,4,5,6,7,8];return `<div class="a6tc" dir="ltr">${q('UR',R)}${q('UL',F)}${q('LR',R)}${q('LL',F)}</div>`}
/* a6Line layer 0: the base session line (layers 1..17 below were wrappers in later files) */
function a6Line__0(l,i,n){const c=A6C[l.k],money=a6Money0(),doc=a6Docs(l.doc);
  const who=`<label class="f">${A6SOLO[l.k]?'جراح':'پزشک انجام‌دهنده'} *<select data-a6f="doc" data-l="${l.id}"><option value="">انتخاب کنید</option>${doc.map(d=>`<option${d===l.doc?' selected':''}>${esc(d)}</option>`).join('')}</select></label>`;
  const cnt=c.m==='t'?`<p class="note a6tn">${l.teeth.length?'دندان‌ها: '+esc(toothTxt(l.teeth))+' · تعداد '+fa(l.teeth.length):'دندان‌ها را بزنید'}</p>`:`<label class="f a6n">تعداد${c.u?' ('+c.u+')':''} *<input data-a6f="n" data-l="${l.id}" inputmode="numeric" value="${esc(l.n?faD(String(l.n)):'')}" placeholder="۰"></label>`;
  const imp=l.k==='imp'||l.k==='sub'||l.k==='reimp'?`<label class="f">برند<input data-a6f="b" data-l="${l.id}" list="a6Br" value="${esc(l.b||'')}" placeholder="مثلاً JD یا Avita"></label>`:'';
  const dl=(l.k==='imp'||l.k==='sub'||l.k==='reimp')&&l.teeth.length?`<div class="a6dl">${l.teeth.map(t=>{const m=(l.imp||{})[t]||{};return `<span><b>${esc(toothTxt([t]))}</b><input data-a6f="d" data-t="${t}" data-l="${l.id}" inputmode="decimal" placeholder="قطر" value="${esc(m.d||'')}" aria-label="قطر ${esc(t)}"><input data-a6f="ll" data-t="${t}" data-l="${l.id}" inputmode="decimal" placeholder="طول" value="${esc(m.l||'')}" aria-label="طول ${esc(t)}"></span>`}).join('')}</div>`:'';
  return `<div class="a6l" data-l="${l.id}"><div class="a6lh"><b>${n>1?'جلسه‌ی '+fa(i+1):'جلسه'}</b>${n>1||A6.lines.filter(x=>x.k===l.k).length>1?`<button type="button" class="btn sm ghost danger" data-a6del="${l.id}">حذف این جلسه</button>`:`<button type="button" class="btn sm ghost danger" data-a6del="${l.id}">حذف</button>`}</div>
   <div class="a6g2">${l.k==='oth'?`<label class="f">نام درمان *<input data-a6f="txt" data-l="${l.id}" value="${esc(l.txt||'')}"></label>`:''}<label class="f">تاریخ *<input data-a6f="dayJ" data-l="${l.id}" data-jd="1" data-anc="${esc(A6.last.day||'')}" placeholder="۱۴۰۲/۰۳/۱۵" value="${esc(l.dayJ||'')}" autocomplete="off"></label>${who}${imp}${cnt}
   ${money?`<label class="f">تعرفه‌ی هر واحد (تومان)<input data-a6f="price" data-l="${l.id}" inputmode="numeric" class="price" value="${esc(l.price?fmtInput(String(l.price)):'0')}"><small class="a6def">پیش‌فرض ${fa(c.p(l)||0)}${num(l.price)!==(c.p(l)||0)?' · <button type="button" class="lnk" data-a6defp="'+l.id+'">برگرداندن</button>':''}</small></label><div class="a6amt"><span>مبلغ</span><b data-a6amt="${l.id}">${fa(a6Amt(l))}</b></div>`:''}</div>
   ${c.m==='t'?a6Teeth(l):''}${dl}
   <div class="a6sut"><span>بخیه</span><div class="chips">${['no','abs','non'].map(s=>`<button type="button" class="chip" data-a6sut="${s}" data-l="${l.id}" aria-pressed="${l.sut===s}">${A6SUT[s]}</button>`).join('')}</div></div></div>`}
/* m43d (owner, 2026-11-17) jaw chips for the Essix / denture line (was local in js/plan/098-m43d.js) */
const m43dChips=(l,v)=>`<div class="chips" role="group">${['U','L','B'].map(s=>`<button type="button" class="chip" data-m43scan="${s}" data-l="${l.id}" aria-pressed="${v===s}">${M43D_JW[s]}</button>`).join('')}</div>`;
/* m44b (owner, 2026-11-17) helpers (were local in js/archive/102-m44b.js; that file uses the same instances) */
const m44bSame=(a,b)=>a.day===b.day&&a.doc===b.doc;
/* the row that holds the fixture placed after the failed one of row l, tooth t */
const m44bComp=(l,t)=>(A6&&A6.lines||[]).find(x=>x!==l&&x.k==='imp'&&m44bSame(x,l)&&!(+x.ri>0)&&((x.teeth||[]).includes(t)||x.m44of===t+'|'+l.id)&&!(((x.imp||{})[t]||{}).f))||null;
/* teeth of row l that are the second fixture of a failed tooth in another row */
const m44bTwins=l=>(l.teeth||[]).filter(t=>!(((l.imp||{})[t]||{}).f)&&(A6.lines||[]).some(x=>x!==l&&x.k==='imp'&&m44bSame(x,l)&&(((x.imp||{})[t]||{}).f)));
/* a6Line layer 1 (was archive/005-arcb1.js) — arcb1 (owner, 2026-11-05): the implant session: per-tooth brand/size chips and one tariff box per brand group */
function a6Line__1(l) {let h=a6Line__0.apply(this, arguments);if(l.k!=='imp')return h;try{
  h=h.replace(/<label class="f">برند<input data-a6f="b"[^>]*><\/label>/,'');
  h=h.replace(/<div class="a6dl">[\s\S]*?<\/span><\/div>/,'');
  const miss=arbMiss(l),G=arbGroups(l),money=a6Money0();
  const chips=l.teeth.length?`<div class="arbl">${l.teeth.map(t=>{const m=(l.imp||{})[t]||{},ok=m.b&&m.d&&m.l;return `<button type="button" class="arbc${ok?'':' bad'}" data-arbt="${t}" data-l="${l.id}"><b>${esc(toothTxt([t]))}</b> ${ok?esc(m.b)+' · '+faD(String(m.d))+'×'+faD(String(m.l)):'برند و سایز را بزنید'}</button>`}).join('')}</div>`:'';
  const pr=money?`<div class="arbp">${Object.keys(G).filter(Boolean).sort((a,b)=>ARB_GO.indexOf(a)-ARB_GO.indexOf(b)).map(g=>{const p=arbPr(l,g),d=arbDef(g);return `<label class="f">تعرفه‌ی ایمپلنت ${ARB_GL[g]} (هر عدد، تومان)<input data-arbgp="${g}" data-l="${l.id}" inputmode="numeric" class="price" value="${esc(fmtInput(String(p)))}"><small class="a6def">${fa(G[g].length)} عدد = <b data-arbga="${l.id}-${g}">${fa(G[g].length*p)}</b>${p!==d?' · پیش‌فرض '+fa(d)+' <button type="button" class="lnk" data-arbdef="'+g+'" data-l="'+l.id+'">برگرداندن</button>':''}</small></label>`}).join('')}<div class="a6amt"><span>مبلغ</span><b data-arbamt="${l.id}">${fa(arbAmt(l))}</b></div></div>`:'';
  h=h.replace(/<label class="f">تعرفه‌ی هر واحد \(تومان\)[\s\S]*?<\/b><\/div>/,'');
  h=h.replace('<div class="a6sut">',`${chips}${miss.length&&l.teeth.length?'<p class="note arbm">برای '+fa(miss.length)+' دندان برند و سایز ثبت نشده؛ روی آن بزنید.</p>':''}${pr}<div class="a6sut">`);
  h=h.replace('دندان‌ها را بزنید','روی هر دندان بزنید و برند و سایزش را انتخاب کنید')}catch(e){}return h}
/* a6Line layer 2 (was archive/007-arc8.js) — arc8 (1): discount per treatment line */
function a6Line__2(l) { let h = a6Line__1.apply(this, arguments); try { const blk = a8LineHTML(l); if (blk) { const i = h.lastIndexOf('</div>'); h = h.slice(0, i) + blk + h.slice(i) } } catch (e) { } return h }
/* a6Line layer 3 (was archive/016-arc9.js) — arc9 (3): surgical guide as a treatment — scan jaw chips */
function a6Line__3(l) { let h = a6Line__2.apply(this, arguments); if (!l || l.k !== 'sgd') return h;
  try { h = h.replace(/<p class="note a6tn">[\s\S]*?<\/p>/, m => `<p class="note a6tn">${l.teeth.length ? 'محل ایمپلنت‌ها روی گاید: ' + esc(toothTxt(l.teeth)) : 'دندان‌های محل ایمپلنت را بزنید (اختیاری)'} · مبلغ برای ${fa(a9Jaws(l))} فک</p><div class="grp a9scan"><span>اسکن کدام فک انجام شد</span><div class="chips" role="group">${['U', 'L', 'B'].map(s => `<button type="button" class="chip" data-a9scan="${s}" data-l="${l.id}" aria-pressed="${(l.scan || 'U') === s}">${A9.scan[s]}</button>`).join('')}</div></div>`) } catch (e) { } return h }
/* a6Line layer 4 (was archive/017-arc10.js) — arc10 (4): pontic + uncover: «پزشک کلینیک» only */
function a6Line__4(l) { if (l && A10_LOCK[l.k]) l.doc = ARC_DOC; let h = a6Line__3.apply(this, arguments); if (!l || !A10_LOCK[l.k]) return h;
  try { h = h.replace(/<select data-a6f="doc"[^>]*>[\s\S]*?<\/select>/, `<select data-a6f="doc" data-l="${l.id}" disabled title="فقط پزشک کلینیک"><option selected>${esc(ARC_DOC)}</option></select>`) } catch (e) { } return h }
/* a6Line layer 5 (was archive/024-arc12.js) — arc12: re-implant picks tooth + brand + diameter + length in the same window as «پایه ایمپلنت» */
function a6Line__5(l) {let h=a6Line__4.apply(this, arguments);if(!l||l.k!=='reimp')return h;try{
  h=h.replace(/<label class="f">برند<input data-a6f="b"[^>]*><\/label>/,'');
  h=h.replace(/<div class="a6dl">[\s\S]*?<\/span><\/div>/,'');
  const miss=arbMiss(l);
  const chips=l.teeth.length?`<div class="arbl">${l.teeth.map(t=>{const m=(l.imp||{})[t]||{},ok=m.b&&m.d&&m.l;return `<button type="button" class="arbc${ok?'':' bad'}" data-arbt="${t}" data-l="${l.id}"><b>${esc(toothTxt([t]))}</b> ${ok?esc(m.b)+' · '+faD(String(m.d))+'×'+faD(String(m.l)):'برند و سایز را بزنید'}</button>`}).join('')}</div>`:'';
  h=h.replace('<div class="a6sut">',`${chips}${miss.length&&l.teeth.length?'<p class="note arbm">برای '+fa(miss.length)+' دندان برند و سایز ثبت نشده؛ روی آن بزنید.</p>':''}<div class="a6sut">`);
  h=h.replace('دندان‌ها را بزنید','روی دندانی که دوباره کاشته شده بزنید و برند و سایزش را انتخاب کنید')}catch(e){}return h}
/* a6Line layer 6 (was archive/025-arc13.js) — arc13: one session line («مراحل پروتز» / جدید یا کاشت مجدد) */
function a6Line__6(l) {let h=a6Line__5.apply(this, arguments);if(!l||(l.k!=='pros'&&l.k!=='imp'))return h;try{
  if(l.k==='imp'){const ri=+l.ri||0;
    const ch=`<div class="a13ri"><span>این جلسه</span><div class="chips" role="radiogroup" aria-label="جدید یا کاشت مجدد">${[0,1,2].map(v=>`<button type="button" class="chip" role="radio" data-a13ri="${v}" data-l="${l.id}" aria-pressed="${ri===v}" aria-checked="${ri===v}">${A13_RI[v]}</button>`).join('')}</div>${ri?'<small>کاشت مجدد رایگان است؛ مبلغ این جلسه صفر.</small>':''}</div>`;
    h=h.replace('<div class="a6g2">',ch+'<div class="a6g2">');if(ri)h=h.replace('<div class="a6l" data-l=','<div class="a6l a13free" data-l=');return h}
  const tt=!!A13_TEETH[l.ty],free=a13Free(l);
  const top=`<div class="a13top"><label class="f">نوع کار *<select data-a13ty="${l.id}"><option value="">انتخاب کنید</option>${A13_TY.map(([k,n])=>`<option value="${k}"${l.ty===k?' selected':''}>${n}</option>`).join('')}</select></label>
    ${tt?`<div class="a13g"><span>مجدد بوده؟</span><div class="chips"><button type="button" class="chip" data-a13redo="0" data-l="${l.id}" aria-pressed="${!l.redo}">نه</button><button type="button" class="chip" data-a13redo="1" data-l="${l.id}" aria-pressed="${!!l.redo}">بله، ${esc(A13_TN[l.ty])} مجدد (رایگان)</button></div></div>`:''}
    ${l.ty==='cem'?`<div class="a13g"><span>نوع چسب *</span><div class="chips">${Object.keys(A13_CEM).map(k=>`<button type="button" class="chip" data-a13cem="${k}" data-l="${l.id}" aria-pressed="${l.cem===k}">${A13_CEM[k]}</button>`).join('')}</div></div>`:''}</div>`;
  h=h.replace('<div class="a6g2">',top+'<div class="a6g2">');
  h=h.replace('<div class="a6l" data-l=',`<div class="a6l a13p${tt?'':' a13nt'}${free?' a13free':''}" data-l=`);
  h=h.replace('تعرفه‌ی هر واحد (تومان)','مبلغ این جلسه (تومان)');
  if(free)h=h.replace(`data-a6f="price" data-l="${l.id}"`,`data-a6f="price" data-l="${l.id}" disabled`);
  if(tt)h=h.replace('<div class="a6sut">',`<div class="a13ch"><p class="note">روی دندان بزنید: یک بار = <b class="a13ka">پایه</b> · دو بار = <b class="a13kp">پونتیک</b> · سه بار = برداشتن${l.teeth.length?' — '+esc(a13Roles(l)):''}</p>${a6Teeth(l)}</div><div class="a6sut">`)}catch(e){}return h}
/* a6Line layer 7 (was archive/029-arc15.js) — arc15: «مراحل پروتز» — a notes box per session */
function a6Line__7(l) {let h=a6Line__6.apply(this, arguments);if(!l||l.k!=='pros')return h;try{
  h=h.replace('<div class="a6sut">',`<div class="fields a15n"><label class="f">توضیحات<textarea data-a15n="${l.id}" rows="2" maxlength="1000" placeholder="اختیاری">${esc(l.note||'')}</textarea></label></div><div class="a6sut">`)}catch(e){}return h}
/* a6Line layer 8 (was archive/030-arc16.js) — arc16: «کاشت مجدد اول/دوم» has a tariff again — per implant, one box per brand group */
function a6Line__8(l) {let h=a6Line__7.apply(this, arguments);if(!l||l.k!=='imp'||!(+l.ri>0))return h;try{
  h=h.replace('<div class="a6l a13free" data-l=','<div class="a6l" data-l=');
  h=h.replace('<small>کاشت مجدد رایگان است؛ مبلغ این جلسه صفر.</small>','<small>تعرفه‌ی هر ایمپلنت کاشت مجدد را پایین وارد کنید (پیش‌فرض صفر).</small>');
  h=h.replace(/ · پیش‌فرض [^<]*<button type="button" class="lnk" data-arbdef="[^"]*" data-l="[^"]*">برگرداندن<\/button>/g,'');
  h=h.replace(/تعرفه‌ی ایمپلنت ([^<(]+?) \(هر عدد، تومان\)/g,'تعرفه‌ی کاشت مجدد $1 (هر عدد، تومان)')}catch(e){}return h}
/* a6Line layer 9 (was archive/051-m2.js) — m2: one All on X / overdenture session */
function a6Line__9(l) { if (!l || !M2_AX[l.k]) return a6Line__8.apply(this, arguments); try { m2Sync() } catch (e) {} let h = a6Line__8.apply(this, arguments); try {
  const o = m2Only(), money = a6Money0(), G = arbGroups(l), miss = o === 'p' ? [] : arbMiss(l), u = m2Units(l), uL = l.k === 'aox' ? 'پایه' : 'فک';
  h = h.replace(/<p class="note a6tn">[\s\S]*?<\/p>/, `<p class="note a6tn">${l.teeth.length ? 'پایه‌ها: ' + esc(toothTxt(l.teeth)) + ' · ' + fa(l.teeth.length) + ' ایمپلنت' + (l.k === 'ovd' ? ' · ' + fa(u) + ' فک' : '') : 'دندان‌های پایه را بزنید'}</p>`);
  const chips = l.teeth.length && o !== 'p' ? `<div class="arbl">${l.teeth.map(t => { const m = (l.imp || {})[t] || {}, ok = m.b && m.d && m.l; return `<button type="button" class="arbc${ok ? '' : ' bad'}" data-arbt="${t}" data-l="${l.id}"><b>${esc(toothTxt([t]))}</b> ${ok ? esc(m.b) + ' · ' + faD(String(m.d)) + '×' + faD(String(m.l)) : 'برند و سایز را بزنید'}</button>` }).join('')}</div>${miss.length ? '<p class="note arbm">برای ' + fa(miss.length) + ' پایه برند و سایز ثبت نشده؛ روی آن بزنید.</p>' : ''}` : '';
  const ip = money && o !== 'p' ? Object.keys(G).filter(Boolean).sort((a, b) => ARB_GO.indexOf(a) - ARB_GO.indexOf(b)).map(g => { const p = arbPr(l, g), d = arbDef(g); return `<label class="f">تعرفه‌ی ایمپلنت ${ARB_GL[g]} (هر عدد، تومان)<input data-arbgp="${g}" data-l="${l.id}" inputmode="numeric" class="price" value="${esc(fmtInput(String(p)))}"><small class="a6def">${fa(G[g].length)} عدد = <b data-arbga="${l.id}-${g}">${fa(G[g].length * p)}</b>${p !== d ? ' · پیش‌فرض ' + fa(d) + ' <button type="button" class="lnk" data-arbdef="' + g + '" data-l="' + l.id + '">برگرداندن</button>' : ''}</small></label>` }).join('') : '';
  if (o === 'i') h = h.replace(/<label class="f">تعرفه‌ی هر واحد \(تومان\)[\s\S]*?<\/b><\/div>/, '');
  else h = h.replace('تعرفه‌ی هر واحد (تومان)', 'تعرفه‌ی پروتز هر ' + uL + ' (تومان)').replace(/(<div class="a6amt"><span>)مبلغ(<\/span>)/, '$1پروتز (' + fa(u) + ' ' + uL + ')$2');
  const tot = money ? `<div class="m2tot"><span>ایمپلنت‌ها <b data-m2ia="${l.id}">${fa(m2ImpAmt(l))}</b></span><span>پروتز <b data-m2pa="${l.id}">${fa(o === 'i' ? 0 : a6Amt(l))}</b></span><span>مبلغ این جلسه <b data-m2ta="${l.id}">${fa(m2ImpAmt(l) + (o === 'i' ? 0 : a6Amt(l)))}</b></span></div>` : '';
  h = h.replace('<div class="a6sut">', `${chips}${ip ? '<div class="arbp">' + ip + '</div>' : ''}${tot}<div class="a6sut">`);
  } catch (e) {} return h }
/* a6Line layer 10 (was archive/051-m2.js) — m2: tooth buttons say «فیل اولیه»; a tariff box for the failed ones */
function a6Line__10(l) { let h = a6Line__9.apply(this, arguments); if (!l || !(l.k === 'imp' || M2_AX[l.k])) return h; try {
  (l.teeth || []).filter(t => m3F(l, t)).forEach(t => { h = h.replace(new RegExp(`(<button type="button" class="arbc[^"]*" data-arbt="${t}" data-l="${l.id}">[\\s\\S]*?)</button>`), '$1 <i class="m3f">فیل اولیه</i></button>') });
  const nf = m3Nf(l); if (nf && a6Money0() && !(M2_AX[l.k] && m2Only() === 'p')) { const box = `<label class="f m3fp">تعرفه‌ی ایمپلنت فیل اولیه (هر عدد، تومان)<input data-m3fp="${l.id}" inputmode="numeric" class="price" placeholder="مثل تعرفه‌ی برند" value="${l.fp != null && l.fp !== '' ? (+l.fp === 0 ? '0' : esc(fmtInput(String(l.fp)))) : ''}"><small class="a6def">${fa(nf)} عدد فیل اولیه${l.fp != null && l.fp !== '' ? '' : ' — خالی = همان تعرفه‌ی برند'}</small></label>`;
    if (h.includes('<div class="a6amt"><span>مبلغ</span><b data-arbamt')) h = h.replace('<div class="a6amt"><span>مبلغ</span><b data-arbamt', box + '<div class="a6amt"><span>مبلغ</span><b data-arbamt'); else h = h.replace('<div class="m2tot">', box + '<div class="m2tot">') } } catch (e) {} return h }
/* a6Line layer 11 (was plan/063-m15.js) — m15: the All on X session: the implant tariffs by kind instead of by brand group */
function a6Line__11(l) { let h = a6Line__10.apply(this, arguments); if (!l || l.k !== 'aox' || m2Only() === 'p') return h; try { const G = m15Groups(l);
  const sum = `<div class="m15ty"><b>ایمپلنت‌ها (پارت جراحی)</b>${Object.keys(G).length ? Object.keys(G).map(k => `<div class="a6def">${M15_TY[k]}: ${fa(G[k].length)} × ${fa(m15Pr(k))} = <b>${fa(G[k].length * m15Pr(k))}</b></div>`).join('') : '<div class="a6def">پایه‌ها را بزنید</div>'}<small class="note">نوع پایه از نام برند / سیستم شناخته می‌شود (زایگوما، تریگوئید، نازال؛ بقیه پلاس). تعرفه‌ها از تنظیمات «All on X · هر پایه …».</small></div>`;
  let first = true; h = h.replace(/<label class="f">تعرفه‌ی ایمپلنت [\s\S]*?<\/label>/g, () => { if (first) { first = false; return sum } return '' }); if (first) h = h.replace('<div class="a6amt">', sum + '<div class="a6amt">') } catch (e) { } return h }
/* a6Line layer 12 (was archive/064-m16.js) — m16: session panel by kind and tariff */
function a6Line__12(l) { let h = a6Line__11.apply(this, arguments); if (!l || l.k !== 'aox' || m2Only() === 'p') return h; try { const G = m16Groups(l, l);
  const rows = G.length ? G.map(g => `<div class="a6def">${M15_TY[g.ty]}: ${fa(g.T.length)} × ${fa(g.pr)} = <b>${fa(g.T.length * g.pr)}</b>${l.tp && g.T.every(t => l.tp[t] && l.tp[t].ty === g.ty) && g.pr !== m15Pr(g.ty) ? ' <small>(تعرفه‌ی ثبت‌شده)</small>' : ''}</div>`).join('') : '<div class="a6def">پایه‌ها را بزنید</div>';
  h = h.replace(/(<div class="m15ty"><b>[^<]*<\/b>)[\s\S]*?(<small class="note">)/, '$1' + rows + '$2') } catch (e) { } return h }
/* a6Line layer 13 (was prosthesis/070-m22.js) — m22: «تحویل مجدد روکش نهایی» has no redo; «بستن هیلینگ مجدد» note */
function a6Line__13(l) { try { if (l && l.k === 'pros' && l.ty === 'deliv2') l.redo = false } catch (e) { } let h = a6Line__12.apply(this, arguments); try { if (l && l.k === 'pros' && l.ty === 'deliv2') { h = m22NoRedo(h) } if (l && l.k === 'heal2') h = h.replace('<div class="a6g2">', '<p class="note">هیلینگ بیمار باز شده و دوباره بسته شد. مبلغ اختیاری است (پیش‌فرض صفر).</p><div class="a6g2">') } catch (e) { } return h }
/* a6Line layer 14 (was archive/077-m29.js) — m29: failed implant line: re-implant month instead of tariff, no suture/discount */
function a6Line__14(l) {let h=a6Line__13.apply(this, arguments);if(!l||l.k!=='ifail')return h;try{
  const rm=`<label class="f m29rm">کاشت مجدد<select data-m29rm="${l.id}"><option value="">بدون نوبت خودکار</option>${M29_RM.map(n=>`<option value="${n}"${Number(l.rm)===n?' selected':''}>${fa(n)} ماه بعد</option>`).join('')}</select><small class="a6def" data-m29h="${l.id}">${esc(m29Due(l))}</small></label>`;
  h=h.replace(/<label class="f">تعرفه‌ی هر واحد[\s\S]*?<\/label><div class="a6amt">[\s\S]*?<\/div>/,rm);
  h=h.replace(/<div class="a6sut">[\s\S]*?<\/div><\/div>/,'');
  const i=h.indexOf('<div class="a8ds"');if(i>=0)h=h.slice(0,i)+'</div>';
  const w=m29Was(l);h=h.replace(/<p class="note a6tn">[\s\S]*?<\/p>/,`<p class="note a6tn">${l.teeth.length?'ایمپلنت شکست‌خورده: '+esc(toothTxt(l.teeth))+(w?'<br><span class="m29was">'+esc(w)+'</span>':''):'دندانِ ایمپلنتی که شکست خورده را بزنید'} · بدون هزینه</p>`)}catch(e){}return h}
/* a6Line layer 15 (was archive/082-m34.js) — m34: implant sessions as tabs (new / re-implant 1 / 2) */
function a6Line__15(l) { let h = a6Line__14.apply(this, arguments); if (!l || l.k !== 'imp' || l.ax || !A6) return h;
  try { const sib = m34Sib(l), act = m34Act(l), mine = +l.ri || 0;
    const cnt = v => { const x = sib.find(s => (+s.ri || 0) === v); return x && x.teeth && x.teeth.length ? ' (' + fa(x.teeth.length) + ')' : '' };
    h = h.replace(/(<button type="button" class="chip" role="radio" data-a13ri="(\d)" data-l="[^"]*" aria-pressed=")(true|false)(" aria-checked=")(true|false)(">)([^<]*)(<\/button>)/g,
      (m, a, v, p1, b, p2, c, t, e) => (a + (+v === act) + b + (+v === act) + c + t + cnt(+v) + e).replace('data-a13ri=', 'data-m34ri='));
    h = h.replace('<div class="a13ri"><span>این جلسه</span>', '<div class="a13ri"><span>این جلسه (هر کدام جدا)</span>');
    { const gs = [...new Set(A6.lines.filter(x => x.k === 'imp' && !x.ax).map(m34G))], gi = gs.indexOf(m34G(l));
      h = h.replace(/<div class="a6lh"><b>[^<]*<\/b>/, '<div class="a6lh"><b>' + (gs.length > 1 ? 'جلسه‌ی ' + fa(gi + 1) : 'جلسه') + ' · ' + esc(A13_RI[mine] || '') + '</b>');
      if (sib.length > 1) h = h.replace(/(data-a6del="[^"]*">)حذف این جلسه(<\/button>)/, '$1حذف «' + esc(A13_RI[mine] || '') + '»$2') }
    if (mine !== act) h = h.replace(/^(\s*)<div class="a6l/, '$1<div hidden class="m34off a6l'); } catch (e) {}
  return h }
/* a6Line layer 16 (was plan/098-m43d.js) — m43d (owner, 2026-11-17): Essix / denture by jaw; Essix step of «مراحل پروتز» asks the jaw */
function a6Line__16(l) {let h=a6Line__15.apply(this, arguments);try{
  if(m43dIsJ(l))h=h.replace(/<label class="f a6n">[\s\S]*?<\/label>/,`<div class="grp m43jw"><span>کدام فک * — مبلغ برای ${fa(m43dJn(l))} فک</span>${m43dChips(l,l.scan||'U')}</div>`).replace('تعرفه‌ی هر واحد (تومان)','تعرفه‌ی هر فک (تومان)');
  else if(l&&l.k==='pros'&&l.ty==='essix')h=h.replace('<div class="a6sut">',`<div class="grp m43jw"><span>Essix برای کدام فک${l.m43new?' *':''}</span>${m43dChips(l,l.scan||'')}</div><div class="a6sut">`)}catch(e){console.error('m43d line',e)}return h}
/* a6Line layer 17 (was archive/102-m44b.js) — m44b (owner, 2026-11-17): second fixture after «فیل اولیه» noted on the implant line */
function a6Line(l) {let h=a6Line__16.apply(this, arguments);try{if(l&&l.k==='imp'&&A6){const T=m44bTwins(l);
    if(T.length)h=h.replace('<div class="a6g2">',`<p class="note m44bn">فیکسچر دوم پس از «فیل اولیه»: ${esc(toothTxt(T))} — فیکسچرِ فیل‌شده در جلسه‌ی دیگرِ همین تاریخ ثبت است.</p><div class="a6g2">`);
    (l.teeth||[]).filter(t=>m3F(l,t)&&m44bComp(l,t)).forEach(t=>{h=h.replace(new RegExp(`(<button type="button" class="arbc[^"]*" data-arbt="${t}" data-l="${l.id}">[\\s\\S]*?)</button>`),'$1 <i class="m3f">+ فیکسچر دوم</i></button>')})}}catch(e){}return h}
