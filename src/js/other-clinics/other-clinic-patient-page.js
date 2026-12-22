/* ---------- oc2: «سایر کلینیک‌ها» — treatment per patient like the surgery day (tooth chart, implant per tooth, sessions, prosthesis stages), priced by the clinic's own tariff ---------- */
const OC2 = { seg: 'tr', pats: [], q: '', pat: null, v: null, f: null, cl: '', impK: '', impSid: '', m: {}, catK: '' };
const oc2PS = () => (OC.d && OC.d.ps) || [], oc2G = () => (OC.d && OC.d.g) || [];
const oc2PSN = s => (oc2PS().find(x => x[0] === s) || [s, s])[1];
const oc2Pr = (c, k) => { const s = (c.svc || []).find(v => v.k === k); return s ? (Number(s.p) || 0) : 0 };
/* seg «درمان بیمار» beside the existing ones (same bar, same style) */


/* ===== list of patients of the chosen clinic ===== */
async function oc2Load__0() { const cl = OC2.cl || (ocMine()[0] || {}).id || ''; OC2.cl = cl; try { const j = await api('oc', { op: 'pats', clinic: cl, q: OC2.q }); OC2.pats = j.pats || [] } catch (e) { OC2.pats = [] } ocRender() }
/* oc2Load layer 1 (was js/other-clinics/014-oc4.js) */
async function oc2Load(){const cl=OC2.cl||(ocMine()[0]||{}).id||'';OC2.cl=cl;const key=cl+'|'+(OC2.q||'');OC2.pc=OC2.pc||{};
    if(OC2.pc[key]&&!OC2.pat){OC2.pats=OC2.pc[key];ocRender()}
    try{const j=await api('oc',{op:'pats',clinic:cl,q:OC2.q});OC2.pats=j.pats||[];OC2.pc[key]=OC2.pats}catch(e){OC2.pats=OC2.pc[key]||[]}
    if(!OC2.pat)ocRender()}
async function oc2Open__0(id) { try { const j = await api('oc', { op: 'pat', id }); OC2.pat = j.pat; OC2.v = j; OC2.f = null; ocRender(); window.scrollTo(0, 0) } catch (e) { alertMsg(e.message) } }
/* oc2Open layer 1 (was js/other-clinics/014-oc4.js) */
async function oc2Open(id){OC2.vc=OC2.vc||{};const c=OC2.vc[id];
    if(c){OC2.pat=c.pat;OC2.v=c;OC2.f=null;ocRender();window.scrollTo(0,0)}
    try{const j=await api('oc',{op:'pat',id});if(!j||!j.ok)throw new Error((j&&j.error)||'خطا');OC2.vc[id]=j;if(OC2.pat&&OC2.pat.id!==id&&c)return;OC2.pat=j.pat;OC2.v=j;if(!c)OC2.f=null;ocRender();if(!c)window.scrollTo(0,0)}
    catch(e){if(!c)alertMsg(e.message)}}
function oc2HTML() {
  const mine = ocMine(); if (!mine.length) return `<div class="card"><p class="note">هیچ کلینیک فعالی انتخاب نشده است.</p><button class="btn" type="button" data-ocseg="cl">انتخاب کلینیک‌ها</button></div>`;
  if (OC2.pat) return oc2PatHTML();
  if (OC2.f) return oc2SesHTML();
  const c = ocCl(OC2.cl);
  return `<div class="card"><h2>درمان بیمار — ${esc(c.name)}</h2>
  <div class="oc-lbl">کلینیک</div><div class="oc-chips">${mine.map(m => `<button type="button" class="chip" data-oc2cl="${esc(m.id)}" aria-pressed="${m.id === OC2.cl}">${esc(m.name)}</button>`).join('')}</div>
  <div class="fields"><label class="f">جست‌وجوی بیمار<input id="oc2q" type="search" value="${esc(OC2.q)}" placeholder="نام بیمار"></label></div>
  <div class="btns"><button class="btn main" type="button" id="oc2New">+ جلسه‌ی تازه (بیمار جدید یا قبلی)</button></div>
  <div class="oc-list oc2-pats">${OC2.pats.length ? OC2.pats.map(p => `<button type="button" class="oc2-pat" data-oc2pat="${esc(p.id)}"><b>${esc(p.name)}</b><small>${fa(p.ns)} جلسه${p.stage ? ' · پروتز: ' + esc(oc2PSN(p.stage)) : ''}</small></button>`).join('') : '<div class="empty">بیماری ثبت نشده. با «جلسه‌ی تازه» اولین بیمار را ثبت کنید.</div>'}</div></div>`
}
/* oc2PatHTML: the redeclaration in other-clinics/009-oc3.js replaced the earlier body here (teeth so far, sessions, prosthesis), dead at run time, folded away */
/* ===== patient page: header + tabs (was other-clinics/009-oc3.js) ===== */
function oc2PatHTML() {
  const v = OC2.v, p = v.pat, c = ocCl(p.clinic);
  const T = [['plan', 'طرح درمان'], ['work', 'انجام کار'], ['pros', 'پروتز']];
  return `<div class="card"><div class="oc2-h"><button class="btn sm ghost" type="button" id="oc2Back">→ فهرست</button><h2>${esc(p.name)} <small>${esc(c.name)}</small></h2></div>
  <div class="seg oc3-tabs" role="tablist">${T.map(([k, l]) => `<button type="button" role="tab" data-oc3tab="${k}" aria-pressed="${OC3.tab === k}">${l}</button>`).join('')}</div>
  <div class="oc2-kpi"><div><small>کارها</small><b>${fa(v.ses.filter(s => s.kind !== 'pros').length)}</b></div><div><small>پروتز</small><b>${fa(v.ses.filter(s => s.kind === 'pros').length)}${v.stage ? ' · ' + esc(oc2PSN(v.stage)) : ''}</b></div><div><small>جمع</small><b>${ocR(v.total)}</b></div><div><small>طرح</small><b>${v.plan ? 'ثبت شده' : '—'}</b></div></div>
  <div id="oc3Body">${OC3.tab === 'plan' ? oc3PlanHTML() : oc3TabHTML(OC3.tab)}</div></div>`
}
