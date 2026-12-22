/* ---------- m22 (owner, 2026-11-13): (1) implant «Root» = a fifth price group (default 21,000,000) · (2) «تحویل مجدد روکش نهایی» in the prosthesis session and in the paper file, «بستن هیلینگ مجدد» in the paper file — amount optional · (3) «واگذاری پروتز به پزشک دیگر» in the prosthesis file · (4) lab order: a second open order for the same setConfirmStep asks first ---------- */
const m22NoRedo = h => String(h).replace(/<div class="(?:grp|a13g)"><span>مجدد بوده؟<\/span><div class="chips">[\s\S]*?<\/div><\/div>/, '');

/* 3: hand the prosthesis over to another doctor */
const m22Doc = j => { const pr = (j && j.pros) || {}; return (pr.pdoc && pr.pdoc.name) || ((j && j.data && j.data.h) || (j && j.h) || {}).doc || '' };
/* fileProsthesisTabHtml layer: folded into fileProsthesisTabHtml (js/core/001-perf1.js) */
function openProsthesisHandoverSheet() { if (!PF || !PF.j) return; const cur = m22Doc(PF.j); let L = []; try { L = paperFileDoctorNames() } catch (e) { L = (SET.docs || []).slice() } L = [...new Set(L.filter(x => x && x !== cur && x !== (typeof ARC_DOC !== 'undefined' ? ARC_DOC : '')))];
  openHtmlSheet('m22DocSh', `<h3>واگذاری ادامه‌ی پروتز به پزشک دیگر</h3><p class="note">بیمار: <b>${esc(PF.name || '')}</b> · پزشک فعلی پروتز: <b>${esc(cur || '—')}</b>. جلسه‌ها و مرحله‌های قبلی به نام پزشک قبلی می‌ماند؛ از این به بعد بیمار در فهرست پروتز با نام پزشک تازه دیده می‌شود.</p>
  <label class="f">پزشک تازه *<select id="m22DocSel"><option value="">انتخاب کنید</option>${L.map(n => `<option>${esc(n)}</option>`).join('')}<option value="__o">پزشک دیگر (نام را بنویسید)</option></select></label>
  <label class="f" id="m22DocOW" hidden>نام پزشک<input id="m22DocO" maxlength="80"></label>
  <label class="f">دلیل واگذاری *<input id="m22DocWhy" maxlength="200" placeholder="مثلاً مرخصی پزشک، درخواست بیمار"></label>
  <div class="msg" id="m22DocMsg"></div><div class="btns"><button class="btn" type="button" id="m22DocGo">ثبت واگذاری</button><button class="btn ghost" type="button" id="m22DocNo">انصراف</button></div>`) }
__onReady(()=>{document.addEventListener('change', e => { const t = e.target; if (t && t.id === 'm22DocSel') { const w = $('m22DocOW'); if (w) w.hidden = t.value !== '__o' } });
document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('button'); if (!t) return;
  if (t.dataset.m22doc) { e.preventDefault(); openProsthesisHandoverSheet(); return }
  if (t.id === 'm22DocNo') { closeHtmlSheet('m22DocSh'); return }
  if (t.id === 'm22DocGo') { const m = $('m22DocMsg'), sel = $('m22DocSel').value, doc = (sel === '__o' ? $('m22DocO').value : sel).trim(), why = $('m22DocWhy').value.trim(); const err = x => { m.className = 'msg err'; m.textContent = x };
    if (doc.length < 2) return err('پزشک تازه را انتخاب کنید.'); if (why.length < 3) return err('دلیل واگذاری را بنویسید.');
    t.disabled = true; try { const r = await api('prosAct', { id: PF.id, op: 'doc', doc, note: why, by: (typeof USERNAME !== 'undefined' && USERNAME) || ROLE_LBL[ROLE] }); closeHtmlSheet('m22DocSh'); toast(r && r.evt ? r.evt[0] : 'واگذاری ثبت شد.'); try { if (PF && !$('pfSheet').hidden) refreshPatientFile() } catch (z) { } try { if (!$('viewPros').hidden) loadProsthesisBoard() } catch (z) { } try { pollQueue(true) } catch (z) { } }
    catch (x) { err(x.message || 'ثبت نشد.') } finally { t.disabled = false } } });});
/* 4: a second open lab order for the same setConfirmStep asks first */
/* api layer 44: folded into api (js/core/001-perf1.js) */
