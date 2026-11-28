
/* ---------- dm3 (owner, 2026-11-24): demo ---------- */
/* 5 + 6: tiles */
{ const _t = tileList; tileList = function () { return _t.apply(this, arguments).filter(t => !(t.k === 'q' && ROLE !== 'manager') && t.k !== 'lfm' && t.k !== 'lfmr' && t.k !== 'oc') } }
const DM3_HOME = { staff: 1, doctor: 1, surgery: 1 };
function dm3Home() { if (!DM3_HOME[ROLE]) return; TILE = ''; document.body.dataset.tile = ''; document.body.classList.add('dm3home'); try { renderTiles() } catch (e) { } window.scrollTo(0, 0) }
{ const _g = goTile; goTile = function () { document.body.classList.remove('dm3home'); return _g.apply(this, arguments) } }
{ const _s = show; show = function () { if (!window.DM3_IN_HOME) document.body.classList.remove('dm3home'); return _s.apply(this, arguments) } }
{ const _h = home; home = function () { window.DM3_IN_HOME = 1; let r; try { r = _h.apply(this, arguments) } finally { window.DM3_IN_HOME = 0 } try { dm3Home() } catch (e) { console.error('dm3 home', e) } return r } }
try { if (typeof ROLE !== 'undefined' && ROLE && DM3_HOME[ROLE]) dm3Home() } catch (e) { }
/* the header logo / name goes back to the tiles */
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.appbar .brand'); if (b && DM3_HOME[ROLE] && !(typeof dirty !== 'undefined' && dirty)) dm3Home() });
/* 2: one typed assistant for the day */
{ const _a = asstSel; asstSel = function (x) { if (!SURG) return ''; return SOLO.includes(x.id) ? _a.apply(this, arguments) : '' } }
renderAsst = function () { const i = $('sg_asst'); if (i && document.activeElement !== i) i.value = (SURG && SURG.asst) || '' };
document.addEventListener('input', e => { const t = e.target; if (t && t.id === 'sg_asst' && SURG) { SURG.asst = t.value.trim().slice(0, 60); SURG.sa = {}; SURG.sa2 = {}; SURG.st = {} } }, true);
/* 8: a new version of the site */
try { if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { if (!e.data || e.data.dm3 !== 'new' || document.getElementById('dm3Up')) return; const d = document.createElement('div'); d.id = 'dm3Up'; d.className = 'dm3up'; d.innerHTML = '<span>نسخه‌ی تازه‌ی سایت آماده است.</span><span><button type="button" class="btn sm" id="dm3Re">به‌روزرسانی</button> <button type="button" class="btn ghost sm" id="dm3No">بعداً</button></span>'; document.body.appendChild(d);
  d.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; if (b.id === 'dm3Re') location.reload(); else d.remove() } }) } catch (e) { }
