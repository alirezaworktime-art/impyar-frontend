
/* ---------- dm4 (owner, 2026-11-24): one «مالی» section with one side menu; layout only ---------- */
const DM4 = { chq: false };
const DM4_HIDE = ['fin', 'acc', 'xl', 'chq', 'dr', 'm43', 'm1more'];
const DM4_VIEWS = ['viewM1', 'viewDr', 'viewFin', 'viewAcc', 'viewDm6'];
const dm4On = () => ROLE === 'manager' || ROLE === 'accountant';
/* dm4Menu: base + layer folded (was finance/128-dm4.js, start-guide/131-dm9.js); dm9Grp exists only once start-guide/131-dm9.js has run */
function dm4Menu() { const mg = ROLE === 'manager';
  const M = { main: [
    ['مرور', [['m1:rcv', 'خلاصه و دریافتی‌ها'], ['f:dash', 'داشبورد مالی']]],
    ['بیماران', [['f:inv', 'صورتحساب‌ها'], ['f:rcv', 'دریافت‌ها و چک‌ها'], ['chq7', 'چک‌های سررسید'], ['m1:debt', 'بدهی بیماران']]],
    ['هزینه و پرداخت', [['acc', 'صندوق روزانه و هزینه‌ها'], ['f:pay', 'پرداخت و خرید'], ['f:chq', 'چک‌های پرداختنی'], ['f:bank', 'بانک و صندوق']].filter(Boolean)],
    ['کنترل و تأیید', [['x:auto', 'خلاصه‌ی روز و یادآورها' + dm6Badge('rem')], ['x:req', 'درخواست‌های پرداخت' + dm6Badge('req')], ['x:rec', 'هزینه‌های تکراری'], ['x:petty', 'تنخواه'], ['x:hand', 'تحویل صندوق' + dm6Badge('hand')], ['x:doc', 'بایگانی مدارک']]],
    ['پزشکان و پرسنل', [mg && ['dr', 'کارکرد و تسویه‌ی پزشکان'], ['m1:docs', 'سهم پزشکان (خلاصه)'], ['f:doc', 'سهم پزشکان (ریز)'], mg && ['m43', 'تعرفه و سهم پزشکان'], ['f:emp', 'حقوق پرسنل']].filter(Boolean)],
    ['گزارش‌ها', [['m1:pl', 'سود و زیان'], ['f:prof', 'سود بیمار و پزشک'], ['f:fs', 'صورت‌های مالی'], ['f:xl', 'گزارش‌های اکسل']]]],
    xl: XLSEC.filter(x => x[0] !== 'xl').map(([k, l]) => ['f:' + k, l]),
    adv: [['f:jrn', 'اسناد حسابداری'], ['f:led', 'دفاتر و تراز'], ['f:bud', 'بودجه'], ['f:tax', 'مالیات و بیمه'], ['f:set', 'تنظیمات مالی']] };
  /* dm9 (owner, 2026-11-25): each group is ONE menu item (was start-guide/131-dm9.js) */ if (typeof dm9Grp === 'function') { const fix = L => L.filter(([k]) => { const g = dm9Grp(k); return !g || g[0] === k }).map(([k, l]) => { const g = dm9Grp(k); return g ? [k, g[1]] : [k, l] });
    M.main = M.main.map(([t, L]) => [t, fix(L)]) } return M }
function dm4View() { if (!dm4On()) return null; for (const id of DM4_VIEWS) { const e = $(id); if (e && !e.hidden) return e } return null }
/* dm4Cur: base + layer folded (was finance/128-dm4.js, start-guide/131-dm9.js); the raw base stays as dm4CurBase (dm9Raw in start-guide/131-dm9.js is it); dm9Grp exists only once that file has run */
function dm4Cur() { const k = dm4CurBase.apply(this, arguments), g = k && typeof dm9Grp === 'function' && dm9Grp(k); return g ? g[0] : k }
function dm4CurBase() { const v = dm4View(); if (!v) return '';
  if (v.id === 'viewM1') return 'm1:' + (M1.sec || 'rcv'); if (v.id === 'viewDr') return 'dr'; if (v.id === 'viewAcc') return 'acc'; if (v.id === 'viewDm6') return 'x:' + DM6.sec;
  return DM4.chq && FIN.sec === 'rcv' ? 'chq7' : 'f:' + FIN.sec }
function dm4Draw__0() { const v = dm4View(); let N = $('dm4Nav');
  document.querySelectorAll('.dm4sh').forEach(e => { if (e !== v) e.classList.remove('dm4sh') });
  if (!v) { if (N) N.remove(); return }
  if (!N) { N = document.createElement('nav'); N.id = 'dm4Nav'; N.className = 'fnav'; N.setAttribute('aria-label', 'بخش‌های مالی') }
  if (N.parentNode !== v || v.firstElementChild !== N) v.insertBefore(N, v.firstChild); v.classList.add('dm4sh');
  const M = dm4Menu(), cur = dm4Cur(); let curL = '';
  const b = ([k, l]) => { if (k === cur) curL = l; return '<button type="button" class="fnb" data-dm4="' + k + '" aria-current="' + (k === cur) + '">' + esc(l) + '</button>' };
  const main = M.main.map(([g, L]) => '<div class="dm4g">' + esc(g) + '</div>' + L.map(b).join('')).join('');
  const det = (t, L, id) => '<details data-dm4d="' + id + '"' + (L.some(x => x[0] === cur) || DM4['o' + id] ? ' open' : '') + '><summary>' + t + '</summary><div>' + L.map(b).join('') + '</div></details>';
  const h = main + det('دفتر اکسل', M.xl, 'x') + det('حسابداری پیشرفته', M.adv, 'a');
  N.innerHTML = '<div class="dm4hd">مالی</div><button type="button" class="dm4tg" data-dm4tg="1"><span>بخش‌های مالی <small>· ' + esc(curL) + '</small></span><span aria-hidden="true">☰</span></button><div class="dm4bd">' + h + '</div>' }
/* dm4Draw layer 1 (was js/start-guide/131-dm9.js, dm9 2026-11-25) */
function dm4Draw() { const r = dm4Draw__0.apply(this, arguments); try { const v = dm4View(), k = v ? dm9Raw() : '', g = k && dm9Grp(k); let T = $('dm9Tabs');
    if (!g) { if (T) T.remove(); return r }
    if (!T) { T = document.createElement('div'); T.id = 'dm9Tabs' } const N = $('dm4Nav'); if (T.parentNode !== v || T.previousElementSibling !== N) v.insertBefore(T, N ? N.nextSibling : v.firstChild);
    const L = g[2].filter(t => dm9Has(t[0])), cur = L.find(t => t[0] === k) || L[0];
    T.innerHTML = '<div class="seg" role="tablist" aria-label="' + esc(g[1]) + '">' + L.map(t => '<button type="button" role="tab" data-dm4="' + t[0] + '" aria-current="' + (t[0] === k) + '" aria-pressed="' + (t[0] === k) + '">' + esc(t[1]) + '</button>').join('') + '</div>' + (cur[2] ? '<p class="note">' + esc(cur[2]) + '</p>' : '') } catch (e) { } return r }
function dm4Go(k) { DM4.chq = false; const N = $('dm4Nav'); if (N) N.classList.remove('open');
  if (k.slice(0, 2) === 'x:') { dm6Open(k.slice(2)); return }
  if (k === 'acc' && ROLE === 'accountant') { $('tabAcc').click(); if (!$('viewAcc').hidden) { TILE = 'm1'; TSAVE[ROLE] = TILE; document.body.dataset.tile = TILE; renderTiles(); window.scrollTo(0, 0) } return }
  if (k === 'm43' || k === 'dr' || k === 'acc') { goTile(k); return }
  if (k.slice(0, 3) === 'm1:') { M1.sec = k.slice(3); if ($('viewM1').hidden) goTile('m1'); else { m1Render(); window.scrollTo(0, 0) } return }
  const sec = k === 'chq7' ? 'rcv' : k.slice(2); FIN.sec = sec; FIN.due7 = DM4.chq = k === 'chq7';
  if ($('viewFin').hidden) { $('tabFin').click(); if ($('viewFin').hidden) return; TILE = 'fin'; TSAVE[ROLE] = TILE; try { localStorage.setItem('implantTile', JSON.stringify(TSAVE)) } catch (e) { } document.body.dataset.tile = TILE; renderTiles() }
  else finRender(); window.scrollTo(0, 0) }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target && e.target.closest && e.target.closest('[data-dm4],[data-dm4tg]'); if (!t) return;
  if (t.dataset.dm4tg) { $('dm4Nav').classList.toggle('open'); return } dm4Go(t.dataset.dm4) });
document.addEventListener('toggle', e => { const d = e.target; if (d && d.dataset && d.dataset.dm4d) DM4['o' + d.dataset.dm4d] = d.open }, true);});
/* the old finance tiles stay in the list (so every old path keeps working) but are not drawn; «داشبورد و گزارش‌ها» sits beside «مالی» */
{ const _t = tileList; tileList = function () { if (dm4On()) { try { M1.more = true } catch (e) { } } let L = _t.apply(this, arguments); if (!dm4On()) return L;
    const d = L.findIndex(t => t.k === 'dash'), m = L.findIndex(t => t.k === 'm1'); if (d >= 0 && m >= 0 && d !== m + 1) { const [x] = L.splice(d, 1); L.splice(L.findIndex(t => t.k === 'm1') + 1, 0, x) } return L } }
{ const _r = renderTiles; renderTiles = function () { const r = _r.apply(this, arguments); try { const el = $('tiles'); if (el && dm4On()) {
      DM4_HIDE.forEach(k => { const b = el.querySelector('[data-tile="' + k + '"]'); if (b) b.remove() }); el.dataset.n = el.querySelectorAll('.htile').length;
      const m = el.querySelector('[data-tile="m1"]'); if (m) { if (dm4View()) m.setAttribute('aria-current', 'true'); const s = m.querySelector('.ts'); if (s) s.textContent = 'دریافت و چک، هزینه و صندوق، پزشکان، گزارش‌ها' } } } catch (e) { console.error('dm4 tiles', e) } return r } }
{ const _s = show; show = function () { const r = _s.apply(this, arguments); try { dm4Draw(); if (dm4On()) renderTiles() } catch (e) { console.error('dm4 show', e) } return r } }
{ const _f = finRender; finRender = function () { if (FIN.due7) DM4.chq = true; if (FIN.sec !== 'rcv') DM4.chq = false; try { dm4Draw() } catch (e) { } return _f.apply(this, arguments) } }

__onReady(()=>{try { dm4Draw(); if (dm4On()) renderTiles() } catch (e) { }});
