/* ---------- m19 (owner, 2026-11-12): «سایر کلینیک‌ها» › «طرح درمان»: (1) the PDF is the clinic's own sheet — header with only the clinic's name (and its photo when there is one), the doctor line, the patient's name, date and hour; no logo or phone of our clinic, no patient table, no medical box, no signature boxes; the price column and a «جمع کل» row are printed empty so the clinic writes its own prices by hand; only what the doctor chose is printed (unchosen options of a row are left out); the file downloads instead of opening the print window; (2) the form has the doctor form's «سرجیکال گاید» card and a multi-line «توضیحات پزشک»; both are printed. Client only: the guide travels inside the plan's note. ---------- */
const M19 = { on: false, c: null, img: null, when: '', note: '', doc: 'دکتر آرش نیک‌منش', TAG: '\n##sg:' };
const M19_LOGO = {};
const m19Split = n => { n = String(n || ''); const i = n.lastIndexOf(M19.TAG.trim()); if (i < 0) return { note: n.trim(), sg: null }; let sg = null; try { const g = JSON.parse(n.slice(i + M19.TAG.trim().length)); if (g && Q5_J[g.j]) sg = { j: g.j, t: Array.isArray(g.t) ? g.t.filter(k => /^[UL][RL][1-8]$/.test(k)).slice(0, 28) : [], note: String(g.note || '').slice(0, 60) } } catch (e) { } return { note: n.slice(0, i).trim(), sg } };
const m19Join = (note, g) => { note = String(note || '').trim().slice(0, 200); if (!g || !Q5_J[g.j]) return note; let tail = M19.TAG + JSON.stringify({ j: g.j, t: (g.t || []).slice(0, 28), note: String(g.note || '').slice(0, 60) }); if (tail.length > 395) tail = M19.TAG + JSON.stringify({ j: g.j, t: [], note: '' }); return note.slice(0, Math.max(0, 398 - tail.length)) + tail };
const m19Plan = () => typeof OC3 !== 'undefined' && OC3.mode === 'plan' && !!OC3.f && typeof ROLE !== 'undefined' && (ROLE === 'oclin' || ROLE === 'accountant');
{ const _c = q5Can; q5Can = function () { return m19Plan() || _c.apply(this, arguments) } }
/* form: guide card + notes */

/* the guide card redraws itself in place (q5Mount needs #q5Card); keep what was typed in the note */
{ const _a = api; api = function (action, payload) { try { if (action === 'oc' && payload && payload.op === 'plan3' && payload.x && m19Plan()) payload.x.note = m19Join(payload.x.note, OC3.f.h && OC3.f.h.sgd) } catch (e) { } return _a.apply(this, arguments) } }
/* PDF */
const m19Img = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src });
const m19Cl = n => /^(کلینیک|مطب|درمانگاه|بیمارستان)/.test(String(n || '').trim()) ? String(n).trim() : 'کلینیک ' + String(n || '').trim();




{ const _T = T; T = function (c, str, X, Y, o) { if (M19.on && str === '—' && o && o.c === '#bbb') return; return _T.apply(this, arguments) } }
/* only the chosen options of a row */

{ const _r = sectionRow; sectionRow = function (r, x) { const b = _r.apply(this, arguments); if (!M19.on) return b;
  try { if (x.id === 'anes' || (x.n && !teethSel(r.s[x.id]) && !((r.s[x.id].sp || []).length))) { /* no tooth marked in this row: the chart is left out, the choices are written */ const d = String(secDesc(r.s, x) || '').trim(); if (d && d !== '—') { const c = mctx(), pad = 14, ws = wrap(c, d, C.midW - 2 * pad, { s: 20, w: 700 }), lab = wrap(c, x.t, C.labW - 2 * pad, { s: 21, w: 800 }), h = Math.max(52, ws.length * 30 + 2 * pad, lab.length * 30 + 2 * pad);
      return { h, table: true, draw(cx, top) { box(cx, C.L, top, C.R - C.L, h, null, RULE, 1.2); cx.fillStyle = RULE; cx.fillRect(C.labL, top, 1.2, h); cx.fillRect(C.priceR, top, 1.2, h); const ly = top + h / 2 - lab.length * 15; lab.forEach((ln, i) => T(cx, ln, C.R - pad, ly + 15 + i * 30, { s: 21, w: 800 })); const wy = top + h / 2 - ws.length * 15; ws.forEach((ln, i) => T(cx, ln, C.midR - pad, wy + 15 + i * 30, { s: 20, w: 700 })) } } } } } catch (e) { }
  return b } }
/* guide + notes take the place of the price remarks */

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
