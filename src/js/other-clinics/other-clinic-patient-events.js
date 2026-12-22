__onReady(()=>{document.addEventListener('click', async e => {
  const t = e.target.closest && e.target.closest('[data-ocseg="tr"],[data-oc2cl],[data-oc2pat],#oc2New,#oc2Back,#oc2SesNew,#oc2SesBack,#oc2SesBack2,[data-oc2t],[data-oc2q],#oc2SesSave,[data-oc2sed],[data-oc2sdel],#oc2ProsGo,[data-oc2pdel],[data-oc2m],#oc2ImpOk,#oc2ImpRm,#oc2ImpX'); if (!t) return;
  const d = t.dataset;
  if (d.ocseg === 'tr') { OC.seg = 'tr'; OC2.pat = null; OC2.f = null; e.stopImmediatePropagation(); await loadOtherClinicPatients(); return }
  if (d.oc2cl) { OC2.cl = d.oc2cl; OC2.pat = null; OC2.f = null; await loadOtherClinicPatients(); return }
  if (d.oc2pat) { await openOtherClinicPatient(d.oc2pat); return }
  if (t.id === 'oc2New') { openOtherClinicNewPatient(null); return }
  if (t.id === 'oc2Back') { OC2.pat = null; OC2.v = null; await loadOtherClinicPatients(); return }
  if (t.id === 'oc2SesNew') { if (OC2.v && OC2.v.last && !(await confirmInDialog('برای این بیمار «آخرین جلسه» ثبت شده. جلسه‌ی دیگری اضافه شود؟', 'بله، اضافه شود', false, 'جلسه‌ی تازه'))) return; openOtherClinicNewPatient(OC2.pat); return }
  if (t.id === 'oc2SesBack' || t.id === 'oc2SesBack2') { if (OC2.f && (Object.keys(OC2.f.imp).length || Object.values(OC2.f.q).some(Boolean)) && !(await confirmInDialog('این جلسه ثبت نشده و پاک می‌شود. برگردید؟', 'بله، برگرد', true, 'جلسه‌ی ثبت‌نشده'))) return; OC2.f = null; if (OC2.pat) await openOtherClinicPatient(OC2.pat.id); else renderOtherClinics(); return }
  if (d.oc2t !== undefined && OC2.f && !t.closest('.sheet')) { openOtherClinicImplantSheet(d.oc2t); return }
  if (d.oc2q && OC2.f) { const q = Math.max(0, Math.min(999, (OC2.f.q[d.oc2q] || 0) + Number(d.d))); OC2.f.q[d.oc2q] = q; readOtherClinicSessionForm(); renderOtherClinics(); return }
  if (d.oc2m !== undefined) { const m = OC2.m, key = d.oc2m, v = d.v; if (v === '__other') { const i = document.querySelector(`[data-oc2oth="${key}"]`); if (i) i.focus(); return } if (key === 'g') { m.g = v; m.b = ''; m.d = ''; m.l = '' } else if (key === 'b') { m.b = v; m.d = ''; m.l = '' } else if (key === 'd') { m.d = v; m.l = '' } else m[key] = v; redrawOtherClinicImplantSheet(); return }
  if (t.id === 'oc2ImpOk') { const m = OC2.m; document.querySelectorAll('#oc2ImpSh [data-oc2oth]').forEach(i => { if (i.value.trim()) m[i.dataset.oc2oth] = i.value.trim() }); const msg = $('oc2ImpMsg'); if (!m.g) { msg.className = 'msg err'; msg.textContent = 'گروه برند را انتخاب کنید.'; return } OC2.f.imp[OC2.impK] = { g: m.g, b: m.b || '', d: m.d || '', l: m.l || '' }; $('oc2ImpSh').hidden = true; readOtherClinicSessionForm(); renderOtherClinics(); return }
  if (t.id === 'oc2ImpRm') { delete OC2.f.imp[OC2.impK]; $('oc2ImpSh').hidden = true; readOtherClinicSessionForm(); renderOtherClinics(); return }
  if (t.id === 'oc2ImpX') { $('oc2ImpSh').hidden = true; return }
  if (t.id === 'oc2SesSave') { await saveOtherClinicSession(t); return }
  if (d.oc2sed) { const s = OC2.v.ses.find(x => x.id === d.oc2sed); if (!s) return; OC2.f = { id: s.id, pat: OC2.pat.id, name: OC2.pat.name, clinic: s.clinic, day: s.day, imp: JSON.parse(JSON.stringify(s.imp)), q: Object.fromEntries(s.items.map(i => [i.k, i.q])), last: !!s.last, note: s.note || '' }; renderOtherClinics(); return }
  if (d.oc2sdel) { if (!(await confirmInDialog('این جلسه و مبلغش از کارکرد حذف شود؟', 'بله، حذف شود', true, 'حذف جلسه'))) return; try { await api('oc', { op: 'sesDel', id: d.oc2sdel }); toast('جلسه حذف شد.'); OC.d = null; await loadOtherClinicData(); await openOtherClinicPatient(OC2.pat.id) } catch (err) { alertMsg(err.message) } return }
  if (t.id === 'oc2ProsGo') { t.disabled = true; const m = $('oc2Msg'); try { const r = await api('oc', { op: 'pros', x: { pat: OC2.pat.id, stage: d.stage, day: parseJalaliDate(($('oc2pday') || {}).value || '') || tDay(), note: ($('oc2pnote') || {}).value || '' } }); toast('مرحله ثبت شد.' + (r.zero ? ' (تعرفه‌ی این مرحله صفر است)' : '')); OC.d = null; await loadOtherClinicData(); await openOtherClinicPatient(OC2.pat.id) } catch (err) { m.className = 'msg err'; m.textContent = err.message; t.disabled = false } return }
  if (d.oc2pdel) { if (!(await confirmInDialog('آخرین مرحله‌ی پروتز برداشته شود؟', 'بله، بردار', true, 'برداشتن مرحله'))) return; try { await api('oc', { op: 'prosDel', id: d.oc2pdel }); OC.d = null; await loadOtherClinicData(); await openOtherClinicPatient(OC2.pat.id) } catch (err) { alertMsg(err.message) } return }
}, true);});
function readOtherClinicSessionForm() { const f = OC2.f; if (!f) return; const n = $('oc2name'), dy = $('oc2day'), nt = $('oc2note'), ls = $('oc2last'); if (n && !f.pat) f.name = n.value; if (dy) { const v = parseJalaliDate(dy.value.trim()); if (v) f.day = v } if (nt) f.note = nt.value; if (ls) f.last = ls.checked }
__onReady(()=>{document.addEventListener('input', e => { const i = e.target; if (!OC2.f || !i || !i.id) return; if (['oc2name', 'oc2day', 'oc2note'].includes(i.id)) readOtherClinicSessionForm(); if (i.id === 'oc2last') readOtherClinicSessionForm() }, true);});
async function saveOtherClinicSession(bt) {
  readOtherClinicSessionForm(); const f = OC2.f, m = $('oc2Msg'); if (!f.pat && !f.name.trim()) { m.className = 'msg err'; m.textContent = 'نام بیمار را بنویسید.'; return }
  if (!Object.keys(f.imp).length && !Object.values(f.q).some(Boolean)) { m.className = 'msg err'; m.textContent = 'دست‌کم یک دندان ایمپلنت یا یک خدمت ثبت کنید.'; return }
  const c = findOtherClinic(f.clinic); if (!f.sid) f.sid = createPrefixedId('s');
  bt.disabled = true; m.className = 'msg'; m.textContent = 'در حال ثبت…';
  try { const r = await api('oc', { op: 'session', s: { id: f.id || f.sid, clinic: f.clinic, pat: f.pat, name: f.name, day: f.day, imp: f.imp, items: Object.entries(f.q).filter(([, q]) => q).map(([k, q]) => ({ k, q })), last: f.last, note: f.note } });
    toast('جلسه‌ی ' + fa(r.n) + ' ثبت شد — ' + formatRialAmount(r.amount) + (r.zero && r.zero.length ? ' (تعرفه‌ی ' + r.zero.join('، ') + ' صفر است)' : '')); OC2.f = null; OC.d = null; await loadOtherClinicData(); await openOtherClinicPatient(r.pat) }
  catch (err) { m.className = 'msg err'; m.textContent = err.message; bt.disabled = false }
}
/* ===== tariff form: the fixed rows (brand groups + prosthesis stages) are shown but their name is not editable ===== */
/* fixed tariff rows (brand groups / prosthesis stages): name read-only, no delete; the price stays editable */
function lockFixedTariffRows(){document.querySelectorAll('.oc-clc').forEach(card=>{const id=card.dataset.ocid,e=OC.edit[id];const svc=e?e.svc:(findOtherClinic(id).svc||[]);card.querySelectorAll('[data-ocsv][data-f="n"]').forEach(i=>{const s=svc[+i.dataset.ocsv];if(!s||!/^(bp_|ps_)/.test(s.k))return;i.readOnly=true;i.title='ردیف ثابت — فقط تعرفه را عوض کنید';const row=i.closest('div');if(row){row.dataset.fixed='1';const del=row.querySelector('[data-ocsvdel]');if(del)del.remove()}})})}


