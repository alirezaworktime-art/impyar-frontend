/* ---------- m19 (owner, 2026-11-12): «سایر کلینیک‌ها» › «طرح درمان»: (1) the PDF is the clinic's own sheet — header with only the clinic's name (and its photo when there is one), the doctor line, the patient's name, date and hour; no logo or phone of our clinic, no patient table, no medical box, no signature boxes; the price column and a «جمع کل» row are printed empty so the clinic writes its own prices by hand; only what the doctor chose is printed (unchosen options of a row are left out); the file downloads instead of opening the print window; (2) the form has the doctor form's «سرجیکال گاید» card and a multi-line «توضیحات پزشک»; both are printed. Client only: the guide travels inside the plan's note. ---------- */
const M19 = { on: false, c: null, img: null, when: '', note: '', doc: 'دکتر آرش نیک‌منش', TAG: '\n##sg:' };
const M19_LOGO = {};
const m19Split = n => { n = String(n || ''); const i = n.lastIndexOf(M19.TAG.trim()); if (i < 0) return { note: n.trim(), sg: null }; let sg = null; try { const g = JSON.parse(n.slice(i + M19.TAG.trim().length)); if (g && Q5_J[g.j]) sg = { j: g.j, t: Array.isArray(g.t) ? g.t.filter(k => /^[UL][RL][1-8]$/.test(k)).slice(0, 28) : [], note: String(g.note || '').slice(0, 60) } } catch (e) { } return { note: n.slice(0, i).trim(), sg } };
const m19Join = (note, g) => { note = String(note || '').trim().slice(0, 200); if (!g || !Q5_J[g.j]) return note; let tail = M19.TAG + JSON.stringify({ j: g.j, t: (g.t || []).slice(0, 28), note: String(g.note || '').slice(0, 60) }); if (tail.length > 395) tail = M19.TAG + JSON.stringify({ j: g.j, t: [], note: '' }); return note.slice(0, Math.max(0, 398 - tail.length)) + tail };
const m19Plan = () => typeof OC3 !== 'undefined' && OC3.mode === 'plan' && !!OC3.f && typeof ROLE !== 'undefined' && (ROLE === 'oclin' || ROLE === 'accountant');
{ const _c = q5Can; q5Can = function () { return m19Plan() || _c.apply(this, arguments) } }
/* form: guide card + notes */
{ const _ph = oc3PlanHTML; oc3PlanHTML = function () { const fresh = OC3.mode !== 'plan'; let h = _ph.apply(this, arguments);
  try { if (fresh) { const pl = OC2.v.plan, d = m19Split(pl ? pl.note : ''); OC3.f.note = d.note; OC3.f.h = OC3.f.h || {}; if (d.sg) OC3.f.h.sgd = d.sg; else delete OC3.f.h.sgd }
    document.querySelectorAll('#q5Card').forEach(x => { if (!x.closest('#viewOc')) x.remove() }); /* one guide card on the page */
    const g = q5Block().replace(/؛ مبلغ گاید را مشاور در «شرایط پرداخت» می‌نویسد\./, '.').replace('<span class="tag">برای روز جراحی</span>', '');
    const a = '<div class="fields"><label class="f">توضیح<input id="oc3note"', i = h.indexOf(a), j = i < 0 ? -1 : h.indexOf('</label></div>', i);
    if (j > 0) h = h.slice(0, i) + g + `<div class="fields"><label class="f">توضیحات پزشک<textarea id="oc3note" rows="3" maxlength="200" placeholder="هر توضیحی که باید به کلینیک و بیمار گفته شود">${esc(OC3.f.note || '')}</textarea></label></div>` + h.slice(j + '</label></div>'.length);
    h = h.replace('>PDF برای کلینیک<', '>دانلود PDF برای کلینیک<') } catch (e) { }
  return h } }
/* the guide card redraws itself in place (q5Mount needs #q5Card); keep what was typed in the note */
{ const _a = api; api = function (action, payload) { try { if (action === 'oc' && payload && payload.op === 'plan3' && payload.x && m19Plan()) payload.x.note = m19Join(payload.x.note, OC3.f.h && OC3.f.h.sgd) } catch (e) { } return _a.apply(this, arguments) } }
/* PDF */
const m19Img = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src });
const m19Cl = n => /^(کلینیک|مطب|درمانگاه|بیمارستان)/.test(String(n || '').trim()) ? String(n).trim() : 'کلینیک ' + String(n || '').trim();
{ const _h = headerBlock; headerBlock = function (r, meta) { if (!M19.on) return _h.apply(this, arguments); return { h: 318, draw(cx, top) { const D = 132;
    if (M19.img) { cx.save(); cx.beginPath(); cx.arc(C.L + D / 2, top + D / 2, D / 2, 0, 2 * Math.PI); cx.clip(); cx.drawImage(M19.img, C.L, top, D, D); cx.restore(); cx.strokeStyle = '#888'; cx.lineWidth = 2; cx.beginPath(); cx.arc(C.L + D / 2, top + D / 2, D / 2, 0, 2 * Math.PI); cx.stroke() }
    T(cx, m19Cl(M19.c.name), C.R, top + 34, { s: 36, w: 800 }); T(cx, 'طرح درمان', PW / 2, top + 108, { s: 44, w: 800, a: 'center' });
    const y0 = top + 166, rh = 58, W = C.R - C.L; box(cx, C.L, y0, W, rh * 2, null, RULE, 1.2); cx.fillStyle = '#bbb'; cx.fillRect(C.L, y0 + rh, W, 1); cx.fillRect(C.L + W * 0.42, y0, 1, rh);
    const kv = (k, v, xr, y, maxW) => { T(cx, k + ':', xr, y, { s: 18, c: '#555' }); const kw = Wd(cx, k + ':', { s: 18 }); let vs = 24; while (Wd(cx, v, { s: vs, w: 800 }) > maxW - kw - 30 && vs > 14) vs--; T(cx, v, xr - kw - 10, y, { s: vs, w: 800 }) };
    kv('نام بیمار', faD(r.h.name || '—'), C.R - 14, y0 + rh / 2, W * 0.58); kv('تاریخ و ساعت', M19.when, C.L + W * 0.42 - 14, y0 + rh / 2, W * 0.42); kv('پزشک', M19.doc, C.R - 14, y0 + rh + rh / 2, W) } } } }
{ const _m = miniHeader; miniHeader = function (r, meta) { if (!M19.on) return _m.apply(this, arguments); return { h: 60, draw(cx, top) { T(cx, 'طرح درمان · ' + (r.h.name || ''), C.R, top + 20, { s: 22, w: 800 }); T(cx, m19Cl(M19.c.name) + ' · ' + M19.when, C.L, top + 20, { s: 18, a: 'left', c: '#444' }) } } } }
{ const _m = medBlock; medBlock = function () { return M19.on ? { h: 0, draw() { } } : _m.apply(this, arguments) } }
{ const _s = signBlock; signBlock = function () { return M19.on ? { h: 0, draw() { } } : _s.apply(this, arguments) } }
{ const _T = T; T = function (c, str, X, Y, o) { if (M19.on && str === '—' && o && o.c === '#bbb') return; return _T.apply(this, arguments) } }
/* only the chosen options of a row */
{ const _d = drawChipLines; drawChipLines = function (draws, lines, mh) { if (!M19.on) return _d.apply(this, arguments);
  const L = []; (lines || []).forEach(ln => { const k = (ln || []).filter(it => it.label || (it.note ? !/:\s*—\s*$/.test(it.note) : it.on)); if (k.some(it => !it.label)) L.push(k) }); return _d.call(this, draws, L, mh) } }
{ const _r = sectionRow; sectionRow = function (r, x) { const b = _r.apply(this, arguments); if (!M19.on) return b;
  try { if (x.id === 'anes' || (x.n && !teethSel(r.s[x.id]) && !((r.s[x.id].sp || []).length))) { /* no tooth marked in this row: the chart is left out, the choices are written */ const d = String(secDesc(r.s, x) || '').trim(); if (d && d !== '—') { const c = mctx(), pad = 14, ws = wrap(c, d, C.midW - 2 * pad, { s: 20, w: 700 }), lab = wrap(c, x.t, C.labW - 2 * pad, { s: 21, w: 800 }), h = Math.max(52, ws.length * 30 + 2 * pad, lab.length * 30 + 2 * pad);
      return { h, table: true, draw(cx, top) { box(cx, C.L, top, C.R - C.L, h, null, RULE, 1.2); cx.fillStyle = RULE; cx.fillRect(C.labL, top, 1.2, h); cx.fillRect(C.priceR, top, 1.2, h); const ly = top + h / 2 - lab.length * 15; lab.forEach((ln, i) => T(cx, ln, C.R - pad, ly + 15 + i * 30, { s: 21, w: 800 })); const wy = top + h / 2 - ws.length * 15; ws.forEach((ln, i) => T(cx, ln, C.midR - pad, wy + 15 + i * 30, { s: 20, w: 700 })) } } } } } catch (e) { }
  return b } }
/* guide + notes take the place of the price remarks */
{ const _x = textBlock; textBlock = function (t, lines) { if (!(M19.on && Array.isArray(lines) && lines.some(l => /^\* قیمت/.test(String(l))))) return _x.apply(this, arguments);
  const B = [{ h: 64, draw(cx, top) { const y = top - 24 < M + 70 ? top : top - 24; box(cx, C.L, y, C.R - C.L, 56, '#f4f4f4', RULE, 1.2); cx.fillStyle = RULE; cx.fillRect(C.priceR, y, 1.2, 56); T(cx, 'جمع کل (تومان)', C.R - 14, y + 28, { s: 21, w: 800 }) } }], sg = M19.sg, g = sg && Q5_J[sg.j] ? [Q5_J[sg.j], (sg.t || []).length ? 'دندان‌ها: ' + toothTxt(sg.t) : '', sg.note || ''].filter(Boolean).join(' — ') : ''; if (g) B.push(_x.call(this, 'سرجیکال گاید', [faD(g)]), { h: 8, draw() { } }); if (M19.note) B.push(_x.call(this, 'توضیحات پزشک', M19.note.split(/\n/)));
  const h = B.reduce((a, b) => a + b.h, 0); return { h, draw(cx, top) { let y = top; B.forEach(b => { b.draw(cx, y); y += b.h }) } } } }
async function m19Pdf() { const v = OC2.v, c = ocCl(v.pat.clinic), pl = v.plan; if (!pl) return; const d = m19Split(pl.note), r = blankForm(); r.s = secFrom(pl.s); r.brand = 'ko';
  const now = new Date(), j = jalali(now), hm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0'); r.h = Object.assign(r.h, { name: v.pat.name, date: j.slash, doc: '' });
  if (!SECTIONS.some(x => rowUsed(PV(r, 1), x)) && !d.sg && !d.note) { toast('طرح درمان خالی است؛ اول درمان‌ها را علامت بزنید و ذخیره کنید.', 1); return }
  const keep = SET.clinic, k3 = OC3.pdf;
  M19.c = c; M19.when = faD(j.slash) + ' — ' + faD(hm); M19.note = d.note; M19.sg = d.sg; M19.img = M19_LOGO[c.id] ? await m19Img(M19_LOGO[c.id]) : null;
  try { M19.on = true; OC3.pdf = true; SET.clinic = c.name;
    const o = await buildPDF(r, { title: 'طرح درمان', quote: true, dateLine: M19.when }); downloadBlob(o.blob, `${safeName(v.pat.name)} - ${safeName(m19Cl(c.name))} - ${j.dash}.pdf`); toast('PDF طرح درمان دانلود شد.') }
  catch (e) { toast('PDF ساخته نشد: ' + (e && e.message || e), 1) }
  finally { M19.on = false; OC3.pdf = k3; SET.clinic = keep } }
window.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#oc3PlanPdf'); if (!t) return; e.preventDefault(); e.stopImmediatePropagation(); if (t.disabled || t.dataset.busy) return; t.dataset.busy = '1'; m19Pdf().finally(() => { delete t.dataset.busy }) }, true);
