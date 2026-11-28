/* ---------- lb1 (owner, 2026-11-23): demo — no lab cartable, no work-order sheet; reception and manager follow up what is at the lab ---------- */
const LB1 = { d: null, busy: false, ed: '', at: 0 };
const LB1_T = { staff: 1, manager: 1 };
function lb1Bg() { if (!LB1_T[ROLE] || LB1.busy || (LB1.at && Date.now() - LB1.at < 20000)) return; LB1.at = Date.now(); const r0 = ROLE; api('lb', { op: 'list' }, { prio: 'bg' }).then(j => { if (ROLE !== r0) return; LB1.d = j; renderTiles(); if (!$('viewLb').hidden) lb1Render() }).catch(() => { }) }
const lb1Open = () => { const d = LB1.d; if (!d || d.role !== ROLE) { lb1Bg(); return [] } return d.items.filter(x => x.st !== 'ready') };
Object.keys(LB1_T).forEach(r => { const _f = TILES[r]; if (!_f) return; TILES[r] = () => { const L = _f(), i = L.findIndex(t => t.k === 'arch'), O = ROLE === r ? lb1Open() : [], late = O.filter(x => x.due < tDay()).length;
  L.splice(i < 0 ? L.length : i, 0, { k: 'lb', c: 'lab', l: 'پیگیری لابراتوار', s: O.length ? fa(O.length) + ' کار نزد لابراتوار' + (late ? ' · ' + fa(late) + ' عقب‌افتاده' : '') : 'کارهای نزد لابراتوار و موعدشان', n: late, lb: 1 }); return L } });
{ const _s = show; show = function (v) { const r = _s.apply(this, arguments); try { $('viewLb').hidden = v !== 'lb' } catch (e) { } return r } }
{ const _g = goTile; goTile = function (k, opt = {}) { const L = tileList(), t = L.find(x => x.k === k); if (!t || !t.lb) return _g(k, opt);
  if (dirty && !$('viewForm').hidden) return; TILE = t.k; TSAVE[ROLE] = TILE; try { localStorage.setItem('implantTile', JSON.stringify(TSAVE)) } catch (e) { } document.body.dataset.tile = TILE;
  show('lb'); renderTiles(); try { tileEmpty() } catch (e) { } lb1Render(); lb1Load() } }
async function lb1Load() { if (LB1.busy) return; LB1.busy = true; try { LB1.d = await api('lb', { op: 'list' }); LB1.at = Date.now() } catch (e) { toast(e.message, 1) } finally { LB1.busy = false } lb1Render(); try { renderTiles() } catch (e) { } }
const LB1_FOR = { tryin: 'رزین برای تست', rabt: 'رزین اباتمنت', deliv: 'کار نهایی', frame: 'فریم', bite: 'موم و بایت', jig: 'جیگ', abut: 'اباتمنت' };
function lb1Row(x, td) { const n = dDiff(x.due, td), late = x.due < td, ed = LB1.ed === x.id;
  return '<div class="item lb1-r' + (late ? ' late' : '') + '"><div class="lb1-m"><b>' + esc(x.name) + '</b>' + (x.no ? ' <small>سفارش ' + fa(x.no) + '</small>' : '') + '<span class="lb1-s">' + esc(LB1_FOR[x.for] || 'کار لابراتوار') + (x.st === 'redo' ? ' · برگشت برای اصلاح' + (x.redo ? ' (بار ' + fa(x.redo) + ')' : '') : '') + ' · ثبت ' + esc(jDay(String(x.created).slice(0, 10))) + (x.phone ? ' · <a href="tel:' + esc(x.phone) + '">' + esc(faD(x.phone)) + '</a>' : '') + '</span></div>' +
    '<div class="lb1-d"><span class="pill ' + (late ? 'settle' : n <= 2 ? 'wait' : 'done') + '">' + (late ? fa(dDiff(td, x.due)) + ' روز عقب‌افتاده' : n === 0 ? 'موعد امروز' : fa(n) + ' روز مانده') + '</span><small>موعد ' + esc(jDay(x.due)) + '</small></div>' +
    '<div class="lb1-a"><button type="button" class="btn sm" data-lb1ok="' + esc(x.id) + '">رسید</button><button type="button" class="btn sm ghost" data-lb1ed="' + esc(x.id) + '">تغییر موعد</button></div>' +
    (ed ? '<div class="lb1-e"><label class="f">موعد تازه (شمسی)<input id="lb1Due" class="ltr" value="' + esc(toEn(jDay(x.due))) + '"></label><button type="button" class="btn sm" data-lb1save="' + esc(x.id) + '">ذخیره</button><p class="msg" id="lb1Msg" hidden></p></div>' : '') + '</div>' }
function lb1Render() { const el = $('lbRoot'); if (!el || $('viewLb').hidden) return; const d = LB1.d && LB1.d.role === ROLE ? LB1.d : null; if (!d) { el.innerHTML = '<div class="card"><p class="note">در حال بارگذاری…</p></div>'; return }
  const td = d.today, O = d.items.filter(x => x.st !== 'ready'), R = d.items.filter(x => x.st === 'ready').sort((a, b) => a.upd < b.upd ? 1 : -1), late = O.filter(x => x.due < td);
  el.innerHTML = '<div class="card"><h2>پیگیری لابراتوار</h2><p class="note">هر بار پزشک پروتز مرحله‌ای را ثبت کند که کار به لابراتوار می‌رود، این‌جا خودکار با مهلت یک هفته می‌آید. وقتی کار برگشت «رسید» را بزنید تا بیمار برای نوبت بعدی در فهرست منشی بیاید.</p>' +
    '<div class="kpis oc-k"><div class="kpi"><small>نزد لابراتوار</small><b>' + fa(O.length) + '</b></div><div class="kpi"><small>عقب‌افتاده</small><b' + (late.length ? ' style="color:var(--bad)"' : '') + '>' + fa(late.length) + '</b></div><div class="kpi"><small>موعد تا ۲ روز دیگر</small><b>' + fa(O.filter(x => x.due >= td && dDiff(x.due, td) <= 2).length) + '</b></div></div>' +
    (O.length ? '<div class="lb1-l">' + O.map(x => lb1Row(x, td)).join('') + '</div>' : '<p class="note">کاری نزد لابراتوار نیست.</p>') + '</div>' +
    (R.length ? '<details class="card lb1-old"><summary><b>رسیده‌های دو هفته‌ی اخیر</b> <small class="note">' + fa(R.length) + ' مورد</small></summary><ul class="rvl">' + R.map(x => '<li><b>' + esc(x.name) + '</b> — ' + esc(LB1_FOR[x.for] || 'کار لابراتوار') + ' · رسید ' + esc(jDay(String(x.upd).slice(0, 10))) + '</li>').join('') + '</ul></details>' : '') }
document.addEventListener('click', async e => { const t = e.target && e.target.closest && e.target.closest('#viewLb button'); if (!t || !LB1.d) return; const d = t.dataset;
  try {
    if (d.lb1ed) { LB1.ed = LB1.ed === d.lb1ed ? '' : d.lb1ed; lb1Render(); return }
    if (d.lb1save) { const due = parseJ($('lb1Due').value), m = $('lb1Msg'); if (!due) { m.hidden = false; m.className = 'msg err'; m.textContent = 'تاریخ را به شمسی بنویسید؛ مثل ۱۴۰۵/۰۹/۱۵'; return } try { await api('lb', { op: 'due', lid: d.lb1save, due }); toast('موعد عوض شد.'); LB1.ed = ''; await lb1Load() } catch (x) { m.hidden = false; m.className = 'msg err'; m.textContent = x.message } return }
    if (d.lb1ok) { const x = LB1.d.items.find(i => i.id === d.lb1ok), ok = await (typeof uxAsk === 'function' ? uxAsk({ title: 'کار «' + (x ? x.name : '') + '» از لابراتوار رسید؟', msg: 'بیمار برای نوبت مرحله‌ی بعد در فهرست منشی می‌آید.', ok: 'بله، رسید' }) : Promise.resolve(true)); if (!ok) return; t.disabled = true; await api('lb', { op: 'arrived', lid: d.lb1ok }); toast('ثبت شد؛ برای بیمار نوبت مرحله‌ی بعد بدهید.'); await lb1Load(); try { pollQ(true) } catch (x) { } return }
  } catch (x) { toast(x.message, 1) } });
setInterval(() => { try { if (ROLE && LB1_T[ROLE] && !document.hidden) lb1Bg() } catch (e) { } }, 60000);
/* the work-order sheet is gone: a prosthesis session is saved without an order (the server opens the lab item itself) */
{ const _a = api; api = function (action, body) { try { if (action === 'prosSess' && body && typeof body === 'object') { delete body.order; delete body.lid; delete body.due } } catch (e) { } return _a.apply(this, arguments) } }
{ const _l = l5Submit; l5Submit = async function (withLab, b) { return _l.call(this, false, b) } }
