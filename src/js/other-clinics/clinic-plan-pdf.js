/* ---------- m19 (owner, 2026-11-12): «سایر کلینیک‌ها» › «طرح درمان»: (1) the PDF is the clinic's own sheet — header with only the clinic's name (and its photo when there is one), the doctor line, the patient's name, date and hour; no logo or phone of our clinic, no patient table, no medical box, no signature boxes; the price column and a «جمع کل» row are printed empty so the clinic writes its own prices by hand; only what the doctor chose is printed (unchosen options of a row are left out); the file downloads instead of opening the print window; (2) the form has the doctor form's «سرجیکال گاید» card and a multi-line «توضیحات پزشک»; both are printed. Client only: the guide travels inside the plan's note. ---------- */
const M19 = { on: false, c: null, img: null, when: '', note: '', doc: 'دکتر آرش نیک‌منش', TAG: '\n##sg:' };
const M19_LOGO = {};
const splitSurgicalGuideNote = n => { n = String(n || ''); const i = n.lastIndexOf(M19.TAG.trim()); if (i < 0) return { note: n.trim(), sg: null }; let sg = null; try { const g = JSON.parse(n.slice(i + M19.TAG.trim().length)); if (g && Q5_J[g.j]) sg = { j: g.j, t: Array.isArray(g.t) ? g.t.filter(k => /^[UL][RL][1-8]$/.test(k)).slice(0, 28) : [], note: String(g.note || '').slice(0, 60) } } catch (e) { } return { note: n.slice(0, i).trim(), sg } };
const joinSurgicalGuideNote = (note, g) => { note = String(note || '').trim().slice(0, 200); if (!g || !Q5_J[g.j]) return note; let tail = M19.TAG + JSON.stringify({ j: g.j, t: (g.t || []).slice(0, 28), note: String(g.note || '').slice(0, 60) }); if (tail.length > 395) tail = M19.TAG + JSON.stringify({ j: g.j, t: [], note: '' }); return note.slice(0, Math.max(0, 398 - tail.length)) + tail };
const isEditingOtherClinicPlan = () => typeof OC3 !== 'undefined' && OC3.mode === 'plan' && !!OC3.f && typeof ROLE !== 'undefined' && (ROLE === 'oclin' || ROLE === 'accountant');

/* form: guide card + notes */

/* the guide card redraws itself in place (mountSurgicalGuideCard needs #q5Card); keep what was typed in the note */
/* PDF */
const loadImageOrNull = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src });
const formatClinicTitle = n => /^(کلینیک|مطب|درمانگاه|بیمارستان)/.test(String(n || '').trim()) ? String(n).trim() : 'کلینیک ' + String(n || '').trim();




/* guide + notes take the place of the price remarks */

async function downloadOtherClinicPlanPdf() { const v = OC2.v, c = findOtherClinic(v.pat.clinic), pl = v.plan; if (!pl) return; const d = splitSurgicalGuideNote(pl.note), r = blankForm(); r.s = sectionsFromDoc(pl.s); r.brand = 'ko';
  const now = new Date(), j = jalali(now), hm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0'); r.h = Object.assign(r.h, { name: v.pat.name, date: j.slash, doc: '' });
  if (!SECTIONS.some(x => rowUsed(getPlanView(r, 1), x)) && !d.sg && !d.note) { toast('طرح درمان خالی است؛ اول درمان‌ها را علامت بزنید و ذخیره کنید.', 1); return }
  const keep = SET.clinic, k3 = OC3.pdf;
  M19.c = c; M19.when = faD(j.slash) + ' — ' + faD(hm); M19.note = d.note; M19.sg = d.sg; M19.img = M19_LOGO[c.id] ? await loadImageOrNull(M19_LOGO[c.id]) : null;
  try { M19.on = true; OC3.pdf = true; SET.clinic = c.name;
    const o = await buildPDF(r, { title: 'طرح درمان', quote: true, dateLine: M19.when }); downloadBlob(o.blob, `${safeName(v.pat.name)} - ${safeName(formatClinicTitle(c.name))} - ${j.dash}.pdf`); toast('PDF طرح درمان دانلود شد.') }
  catch (e) { toast('PDF ساخته نشد: ' + (e && e.message || e), 1) }
  finally { M19.on = false; OC3.pdf = k3; SET.clinic = keep } }
__onReady(()=>{window.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#oc3PlanPdf'); if (!t) return; e.preventDefault(); e.stopImmediatePropagation(); if (t.disabled || t.dataset.busy) return; t.dataset.busy = '1'; downloadOtherClinicPlanPdf().finally(() => { delete t.dataset.busy }) }, true);});
