/* the tariff fields of one row by its way of pricing */
function tariffFieldsHTML(x){
  const s=AS()[x.id];if(SURG)return '';if(x.price==='aox')return '';
  if(x.price==='brandUnit')return `<div class="grp"><span>قیمت هر واحد به تفکیک برند</span><div class="brands">${BRANDS.map(b=>`<label class="f">${b.n}<input id="bp_${x.id}_${b.k}" class="price" inputmode="numeric" data-bp="${x.id}" data-b="${b.k}" value="${esc(s.bp[b.k])}"><small class="q2sum" data-q2s="${x.id}" data-q2b="${b.k}"></small></label>`).join('')}</div></div>`;
  if(x.price==='implantBrand')return '<p class="note">هزینه: تعداد پایه‌ی انتخاب‌شده × تعرفه‌ی پایه ایمپلنت هر برند (از بخش «پایه ایمپلنت»).</p>'+
    (x.prosJaw?`<label class="f">پروتز هر فک (به پارت پروتز اضافه می‌شود)<input id="pr_${x.id}" class="price" inputmode="numeric" data-pr="${x.id}" value="${esc(s.price)}"></label><div class="calc" id="pcalc_${x.id}"></div>`:'');
  if(!x.price||x.price==='items')return '';
  return `<label class="f">${x.price==='unit'?'قیمت '+(x.ul||'هر واحد'):'قیمت'}<input id="pr_${x.id}" class="price" inputmode="numeric" data-pr="${x.id}" value="${esc(s.price)}"></label>`}

/* owner, 2026-11-17: «روکش موقت» has PMMA per unit, Essix / denture per jaw */
function priceHTML(x){
  let h=tariffFieldsHTML(x);
  try{if(x&&x.id==='tmp'&&h&&!SURG){const s=AS().tmp;if(m43dNewm(s)){
    h=h.replace('قیمت هر واحد','قیمت PMMA هر واحد');
    h='<div class="m43dp">'+h+`<label class="f">قیمت Essix هر فک<input class="price" inputmode="numeric" data-ip="tmp" data-ik="es" value="${esc(s.ip.es||'')}"></label><label class="f">قیمت دنچر هر فک<input class="price" inputmode="numeric" data-ip="tmp" data-ik="dn" value="${esc(s.ip.dn||'')}"></label></div><div class="calc" id="m43dCalc"></div>`}}}catch(e){console.error('m43d price',e)}
  return h}
const SURGEON=()=>SET.surgeon||"دکتر آرش نیک‌منش",ASSTS=()=>{const L=(SET.assts&&SET.assts.length?SET.assts:[]);return !L.includes('پزشک کلینیک')?L.concat(['پزشک کلینیک']):L};
const SOLO=['imp','ovd','aox','sub','pon'];
/* who did this section, in its heading on the surgery day: only the surgeon's own sections show it */
function assistantSelectHTML(x){
  if(!SURG||!SOLO.includes(x.id))return '';
  if(SURG.arc)return paperTreatmentHeadHTML(x);
  return `<span class="sgdoc">جراح: ${esc(SURGEON())}</span>`}
/* renderAssistants: earlier versions replaced by the layer below (dead at run time), folded away */
/* renderAssistants layer 1 (was js/ui/127-dm3.js) */
function renderAssistants() { const i = $('sg_asst'); if (i && document.activeElement !== i) i.value = (SURG && SURG.asst) || '' }
/* One section card of the form (plan, surgery day or shared-clinic work). */
function sectionHTML(x){
  /* the helper split of the surgery day must survive the drawing of the card */
  try{if(SURG){SURG.pl9st=SURG.pl9st||{};if(SURG.st&&SURG.st[x.id]&&!SURG.pl9st[x.id])SURG.pl9st[x.id]=Object.assign({},SURG.st[x.id])}}catch(e){}
  let h=sectionCardHTML(x);
  h=withAssistantSplit(h,x);
  h=withAnesthesiaChips(h,x);
  h=withGbrCounts(h,x);
  try{if(SURG&&SURG.pl9st&&SURG.pl9st[x.id]){SURG.st=SURG.st||{};SURG.st[x.id]=SURG.pl9st[x.id]}}catch(e){}
  h=asSharedClinicWork(h,x);
  return withDoctorColours(h,x)}

function sectionCardHTML(x){const s=AS()[x.id];
  const tag=x.pros?'<span class="tag p">پروتز</span>':(x.price?'<span class="tag">جراحی</span>':'');const wide=x.kind==='teeth'||(x.kind==='items'&&x.n);
  return `<section class="card" data-sec="${x.id}" data-kind="${x.pros?'pros':x.price?'surg':'info'}"${wide?' data-wide':''}><h2><span class="h2t">${x.t}</span>${SURG?assistantSelectHTML(x):tag}</h2>${lockNote(x)}${sectionInputsHTML(x,s)}${x.id==='imp'?specialCasesHTML(x):''}
    ${x.text?`<label class="f">${x.text}<input id="tx_${x.id}" data-tx="${x.id}" value="${esc(s.text)}"></label>`:''}
    ${priceHTML(x)}<div class="calc" id="calc_${x.id}"></div></section>`}

function sectionInputsHTML(x,s){
  return x.kind==='teeth'?chartHTML(x)+(x.groups?chipsHTML(x):'')+totalCountHTML(x)+neededTeethHTML(x)
    :x.kind==='chips'?(x.price==='aox'?'<p class="note">فقط برند ایتالیایی.</p>':'')+chipsHTML(x)+(x.price==='aox'?aoxHTML(x):'')+(SURG&&x.sgt?surgeryTeethChartHTML(x):'')
    :x.kind==='items'?(x.n?chartHTML(x)+totalCountHTML(x):'')+(x.base&&!SURG?`<label class="f">قیمت جراحی هر واحد<input id="pr_${x.id}" class="price" inputmode="numeric" data-pr="${x.id}" value="${esc(s.price)}"></label><div class="calc" id="bcalc_${x.id}"></div>`:'')+itemsHTML(x)
    :x.kind==='quad'?quadHTML(x)+(x.id==='cbct'?cbctHTML(x):''):''}

function withAssistantSplit(h,x){try{if(SURG){SURG.st=SURG.st||{};if(SURG.sa2[x.id]===undefined)delete SURG.st[x.id];const sp=assistantSplitHtml(x);if(sp){const i=h.indexOf('</h2>');if(i>=0)h=h.slice(0,i+5)+sp+h.slice(i+5)}}}catch(e){}return h}

// Anesthesia: the kind is chosen with chips; each kind has its own price.
function withAnesthesiaChips(h, x) { try { if (x.id === 'anes') { const s = AS()[x.id]; const on = k => !!Object.keys(s.isel || {}).some(z => s.isel[z] && z.startsWith(k + ':'));
      const ch = `<div class="chips pl9an" role="group" aria-label="نوع">${x.items.map(it => `<button type="button" class="chip" data-pl9an="${it.k}" aria-pressed="${on(it.k)}">${it.l}</button>`).join('')}</div>`;
      const pr = SURG ? '' : `<div class="fields">${x.items.map(it => `<label class="f">قیمت ${it.l}<input class="price" inputmode="numeric" data-ip="anes" data-ik="${it.k}" value="${esc(s.ip[it.k] || '')}"></label>`).join('')}</div>`;
      h = h.replace('</h2>', '</h2>' + ch); if (!SURG) { h = h.replace(/<label class="f">قیمت<input id="pr_anes"[^>]*><\/label>/, m0 => (num(s.price) && !x.items.some(it => on(it.k))) ? m0 : ''); const i = h.lastIndexOf('<div class="calc" id="calc_anes">'); if (i >= 0) h = h.slice(0, i) + pr + h.slice(i) } } } catch (e) { } return h }

function withGbrCounts(h, x) { try { if (x.id === 'gbr' && SURG) { const g = gbrUnitsPerToothHTML(); if (g) { const i = h.lastIndexOf('<div class="calc" id="calc_gbr">'); h = i >= 0 ? h.slice(0, i) + g + h.slice(i) : h.replace('</section>', g + '</section>') } } } catch (e) { } return h }

// Work of another clinic: the name and price line of that clinic, and its planned teeth shown faintly.
function asSharedClinicWork(h, x) { try { if (OC3.mode && OC3.f && (OC3.mode === 'work' || OC3.mode === 'pros')) { const s = otherClinicTreatmentCards(OC3.mode).find(v => v.sec === x.id); if (s) { h = h.replace('<span class="h2t">' + x.t + '</span>', '<span class="h2t">' + esc(s.n) + ' <small class="note">(' + x.t + ')</small></span>'); const i = h.lastIndexOf('</section>'); h = h.slice(0, i) + otherClinicTreatmentLineHTML(s, x) + h.slice(i) } /* teeth of the plan show faintly */ const pl = OC2.v && OC2.v.plan && OC2.v.plan.s && OC2.v.plan.s[x.id]; if (pl) (pl.sel || []).forEach(k => { h = h.replace(`class="t" data-sid="${x.id}" data-k="${k}"`, `class="t pl" data-sid="${x.id}" data-k="${k}"`) }) } } catch (e) { } return h }

// Every chosen tooth / option carries the colour and initials of the doctor who does it.
function withDoctorColours(h, x) { try { if (!x || !m9On(x.id)) return h;
  h = h.replace(/(<button\b[^>]*>)([\s\S]*?)(<\/button>)/g, (m, o, inner, c) => { const sid = /data-(?:sid|isid)="([^"]+)"/.exec(o), k = /data-(?:k|ik)="([^"]+)"/.exec(o); if (!sid || !k || sid[1] !== x.id || !/aria-pressed="true"/.test(o) || / disabled[\s>=]/.test(o)) return m;
    const n = m9Who(x.id, k[1]); if (!n) return m; const col = m9Col(n); return o.replace(/class="/, 'class="m9w ').replace(/^<button\b/, `<button style="--c:${col}"`).replace(/title="[^"]*"/, '') .replace(/>$/, ` title="${esc(n)}">`) + inner + `<i class="m9d">${esc(m9Ini(n))}</i>` + c }) } catch (e) { } return h }
