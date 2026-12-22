/* priceHTML__0: the base (several return points); priceHTML below adds the m43d layer */
function priceHTML__0(x){const s=AS()[x.id];if(SURG)return '';if(x.price==='aox')return '';
  if(x.price==='brandUnit')return `<div class="grp"><span>قیمت هر واحد به تفکیک برند</span><div class="brands">${BRANDS.map(b=>`<label class="f">${b.n}<input id="bp_${x.id}_${b.k}" class="price" inputmode="numeric" data-bp="${x.id}" data-b="${b.k}" value="${esc(s.bp[b.k])}"><small class="q2sum" data-q2s="${x.id}" data-q2b="${b.k}"></small></label>`).join('')}</div></div>`;
  if(x.price==='implantBrand')return '<p class="note">هزینه: تعداد پایه‌ی انتخاب‌شده × تعرفه‌ی پایه ایمپلنت هر برند (از بخش «پایه ایمپلنت»).</p>'+
    (x.prosJaw?`<label class="f">پروتز هر فک (به پارت پروتز اضافه می‌شود)<input id="pr_${x.id}" class="price" inputmode="numeric" data-pr="${x.id}" value="${esc(s.price)}"></label><div class="calc" id="pcalc_${x.id}"></div>`:'');
  if(!x.price||x.price==='items')return '';
  return `<label class="f">${x.price==='unit'?'قیمت '+(x.ul||'هر واحد'):'قیمت'}<input id="pr_${x.id}" class="price" inputmode="numeric" data-pr="${x.id}" value="${esc(s.price)}"></label>`}
/* priceHTML: base + layer folded (was js/plan/098-m43d.js — m43d (owner, 2026-11-17): «روکش موقت» PMMA per unit, Essix / denture per jaw) */
function priceHTML(x){let h=priceHTML__0.apply(this,arguments);try{if(x&&x.id==='tmp'&&h&&!SURG){const s=AS().tmp;if(m43dNewm(s)){
    h=h.replace('قیمت هر واحد','قیمت PMMA هر واحد');
    h='<div class="m43dp">'+h+`<label class="f">قیمت Essix هر فک<input class="price" inputmode="numeric" data-ip="tmp" data-ik="es" value="${esc(s.ip.es||'')}"></label><label class="f">قیمت دنچر هر فک<input class="price" inputmode="numeric" data-ip="tmp" data-ik="dn" value="${esc(s.ip.dn||'')}"></label></div><div class="calc" id="m43dCalc"></div>`}}}catch(e){console.error('m43d price',e)}return h}
const SURGEON=()=>SET.surgeon||"دکتر آرش نیک‌منش",ASSTS=()=>{const L=(SET.assts&&SET.assts.length?SET.assts:[]);return !L.includes('پزشک کلینیک')?L.concat(['پزشک کلینیک']):L};
const SOLO=['imp','ovd','aox','sub'];
function asstSel__0(x){if(!SURG)return '';if(SOLO.includes(x.id))return `<span class="sgdoc">جراح: ${esc(SURG.arc?($('sg_by').value.trim()||'—'):SURGEON())}</span>`;if(!SURG.asst)return '';const v=SURG.sa[x.id]||SURG.asst,v2=SURG.sa2[x.id];
  const opts=(cur,lbl)=>ASSTS().map(n=>`<option value="${esc(n)}" ${n===cur?'selected':''}>${lbl}${esc(n)}</option>`).join('');
  return `<span class="sgasw"><select class="sgas" data-sgasst="${x.id}" title="پزشک دستیار این بخش">${opts(v,'دستیار: ')}</select>${v2!==undefined?`<select class="sgas" data-sgasst2="${x.id}" title="دستیار دوم"><option value="">✕ حذف دستیار دوم</option>${opts(v2,'دستیار ۲: ')}</select>`:`<button type="button" class="sgadd" data-sga2="${x.id}" title="افزودن دستیار دوم">+</button>`}</span>`}
/* asstSel layer 1 (was js/core/001-perf1.js) */
function asstSel__1(x){if(SURG&&SURG.arc)return arcSecHead(x);return asstSel__0.apply(this,arguments)}
/* asstSel layer 2 (was js/surgery/057-m9.js) */
function asstSel__2(x) { if (x && m9On(x.id)) return ''; return asstSel__1.apply(this, arguments) }
/* asstSel layer 3 (was js/ui/127-dm3.js) */
function asstSel(x) { if (!SURG) return ''; return SOLO.includes(x.id) ? asstSel__2.apply(this, arguments) : '' }
/* renderAsst: earlier versions replaced by the layer below (dead at run time), folded away */
/* renderAsst layer 1 (was js/ui/127-dm3.js) */
function renderAsst() { const i = $('sg_asst'); if (i && document.activeElement !== i) i.value = (SURG && SURG.asst) || '' }
function sectionHTML__0(x){const s=AS()[x.id];
  const tag=x.pros?'<span class="tag p">پروتز</span>':(x.price?'<span class="tag">جراحی</span>':'');const wide=x.kind==='teeth'||(x.kind==='items'&&x.n);
  return `<section class="card" data-sec="${x.id}" data-kind="${x.pros?'pros':x.price?'surg':'info'}"${wide?' data-wide':''}><h2><span class="h2t">${x.t}</span>${SURG?asstSel(x):tag}</h2>${lockNote(x)}${x.kind==='teeth'?chartHTML(x)+(x.groups?chipsHTML(x):'')+cntHTML(x)+needHTML(x):x.kind==='chips'?(x.price==='aox'?'<p class="note">فقط برند ایتالیایی.</p>':'')+chipsHTML(x)+(x.price==='aox'?aoxHTML(x):'')+(SURG&&x.sgt?sgChartHTML(x):''):x.kind==='items'?(x.n?chartHTML(x)+cntHTML(x):'')+(x.base&&!SURG?`<label class="f">قیمت جراحی هر واحد<input id="pr_${x.id}" class="price" inputmode="numeric" data-pr="${x.id}" value="${esc(s.price)}"></label><div class="calc" id="bcalc_${x.id}"></div>`:'')+itemsHTML(x):x.kind==='quad'?quadHTML(x)+(x.id==='cbct'?cbctHTML(x):''):''}${x.id==='imp'?spHTML(x):''}
    ${x.text?`<label class="f">${x.text}<input id="tx_${x.id}" data-tx="${x.id}" value="${esc(s.text)}"></label>`:''}
    ${priceHTML(x)}<div class="calc" id="calc_${x.id}"></div></section>`}
/* sectionHTML layer 1 (was js/core/001-perf1.js) */
function sectionHTML__1(x){let h=sectionHTML__0.apply(this,arguments);try{if(SURG){SURG.st=SURG.st||{};if(SURG.sa2[x.id]===undefined)delete SURG.st[x.id];const sp=p5SplitHTML(x);if(sp){const i=h.indexOf('</h2>');if(i>=0)h=h.slice(0,i+5)+sp+h.slice(i+5)}}}catch(e){}return h}
/* sectionHTML layer 2 (was js/plan/008-pl9.js) */
function sectionHTML__2(x) { let h = sectionHTML__1.apply(this, arguments); try { if (x.id === 'anes') { const s = AS()[x.id]; const on = k => !!Object.keys(s.isel || {}).some(z => s.isel[z] && z.startsWith(k + ':'));
      const ch = `<div class="chips pl9an" role="group" aria-label="نوع">${x.items.map(it => `<button type="button" class="chip" data-pl9an="${it.k}" aria-pressed="${on(it.k)}">${it.l}</button>`).join('')}</div>`;
      const pr = SURG ? '' : `<div class="fields">${x.items.map(it => `<label class="f">قیمت ${it.l}<input class="price" inputmode="numeric" data-ip="anes" data-ik="${it.k}" value="${esc(s.ip[it.k] || '')}"></label>`).join('')}</div>`;
      h = h.replace('</h2>', '</h2>' + ch); if (!SURG) { h = h.replace(/<label class="f">قیمت<input id="pr_anes"[^>]*><\/label>/, m0 => (num(s.price) && !x.items.some(it => on(it.k))) ? m0 : ''); const i = h.lastIndexOf('<div class="calc" id="calc_anes">'); if (i >= 0) h = h.slice(0, i) + pr + h.slice(i) } } } catch (e) { } return h }
/* sectionHTML layer 3 (was js/plan/008-pl9.js) */
function sectionHTML__3(x) { let h = sectionHTML__2.apply(this, arguments); try { if (x.id === 'gbr' && SURG) { const g = pl9GbrHTML(); if (g) { const i = h.lastIndexOf('<div class="calc" id="calc_gbr">'); h = i >= 0 ? h.slice(0, i) + g + h.slice(i) : h.replace('</section>', g + '</section>') } } } catch (e) { } return h }
/* sectionHTML layer 4 (was js/plan/008-pl9.js) */
function sectionHTML__4(x) { try { if (SURG) { SURG.pl9st = SURG.pl9st || {}; if (SURG.st && SURG.st[x.id] && !SURG.pl9st[x.id]) SURG.pl9st[x.id] = Object.assign({}, SURG.st[x.id]) } } catch (e) { }
  const h = sectionHTML__3.apply(this, arguments); try { if (SURG && SURG.pl9st && SURG.pl9st[x.id]) { SURG.st = SURG.st || {}; SURG.st[x.id] = SURG.pl9st[x.id] } } catch (e) { } return h }
/* sectionHTML layer 5 (was js/other-clinics/009-oc3.js) */
function sectionHTML__5(x) { let h = sectionHTML__4.apply(this, arguments); try { if (OC3.mode && OC3.f && (OC3.mode === 'work' || OC3.mode === 'pros')) { const s = oc3Cards(OC3.mode).find(v => v.sec === x.id); if (s) { h = h.replace('<span class="h2t">' + x.t + '</span>', '<span class="h2t">' + esc(s.n) + ' <small class="note">(' + x.t + ')</small></span>'); const i = h.lastIndexOf('</section>'); h = h.slice(0, i) + oc3LineHTML(s, x) + h.slice(i) } /* teeth of the plan show faintly */ const pl = OC2.v && OC2.v.plan && OC2.v.plan.s && OC2.v.plan.s[x.id]; if (pl) (pl.sel || []).forEach(k => { h = h.replace(`class="t" data-sid="${x.id}" data-k="${k}"`, `class="t pl" data-sid="${x.id}" data-k="${k}"`) }) } } catch (e) { } return h }
/* sectionHTML layer 6 (was js/surgery/057-m9.js) */
function sectionHTML(x) { let h = sectionHTML__5.apply(this, arguments); try { if (!x || !m9On(x.id)) return h;
  h = h.replace(/(<button\b[^>]*>)([\s\S]*?)(<\/button>)/g, (m, o, inner, c) => { const sid = /data-(?:sid|isid)="([^"]+)"/.exec(o), k = /data-(?:k|ik)="([^"]+)"/.exec(o); if (!sid || !k || sid[1] !== x.id || !/aria-pressed="true"/.test(o) || / disabled[\s>=]/.test(o)) return m;
    const n = m9Who(x.id, k[1]); if (!n) return m; const col = m9Col(n); return o.replace(/class="/, 'class="m9w ').replace(/^<button\b/, `<button style="--c:${col}"`).replace(/title="[^"]*"/, '') .replace(/>$/, ` title="${esc(n)}">`) + inner + `<i class="m9d">${esc(m9Ini(n))}</i>` + c }) } catch (e) { } return h }
