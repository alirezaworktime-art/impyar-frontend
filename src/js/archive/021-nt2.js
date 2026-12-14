/* ---------- nt2: توضیح با تاریخ، نویسنده و گیرنده (درخواست مالک ۱۸ آبان) — پرونده‌ی جا مانده: تاریخ، نویسنده و گیرنده همه دستی (اجباری)؛
   توضیح مرحله‌ها (طرح درمان، جراحی و…): تاریخ خودکار، نویسنده (اجباری) و گیرنده دستی. گیرنده‌ها: جراح، پزشک آنکاوری، پزشک پروتز، لابراتوار، پزشک طرح درمان، مشاور، منشی. ---------- */
['plan', 'cons', 'staff'].forEach(k => { A10T[k] = { plan: 'پزشک طرح درمان', cons: 'مشاور', staff: 'منشی' }[k] });
function nt2Names() { const L = [], seen = new Set(), add = d => { d = String(d || '').trim(); if (d && !seen.has(d)) { seen.add(d); L.push(d) } }; try { (A6D || []).forEach(add) } catch (e) { } try { arcDocs().forEach(add) } catch (e) { } try { (SET.assts || []).forEach(add) } catch (e) { } add(USERNAME); return L }
const nt2DL = () => `<datalist id="nt2Names">${nt2Names().map(n => `<option value="${esc(n)}">`).join('')}</datalist>`;
const nt2To = (to, attr) => Object.keys(A10T).map(k => `<button type="button" class="chip" ${attr}="${k}" aria-pressed="${(to || []).includes(k)}">${A10T[k]}</button>`).join('');
const nt2Day = d => d ? jDay(d) : '';
/* paper file: each note has date + writer + recipients, all by hand */


__onReady(()=>{document.addEventListener('input', e => { const t = e.target; if (!t || !t.dataset || !A6 || !A6.msgs) return; if (t.dataset.a10d != null) { const m = A6.msgs[+t.dataset.a10d]; if (m) { m.dayJ = t.value.trim(); m.day = parseJ(m.dayJ) || ''; A6.dirty = true } } if (t.dataset.a10b != null) { const m = A6.msgs[+t.dataset.a10b]; if (m) { m.by = t.value; A6.dirty = true } } }, true);});
{ const _a = api; api = function (action, payload) {
  if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6 && A6.msgs) {
    const i = A6.msgs.findIndex(m => String(m.t || '').trim() && (!m.day || m.day > tDay() || !String(m.by || '').trim()));
    if (i >= 0) { const m = A6.msgs[i], q = !m.day || m.day > tDay() ? `[data-a10d="${i}"]` : `[data-a10b="${i}"]`, n = document.querySelector(q); if (n) { n.scrollIntoView({ block: 'center' }); try { n.focus() } catch (e) { } }
      return Promise.reject(new Error(!m.day ? 'تاریخ توضیح را درست بنویسید (مثل ' + jDay(tDay()) + ').' : m.day > tDay() ? 'تاریخ توضیح نمی‌تواند بعد از امروز باشد.' : 'نویسنده‌ی توضیح را بنویسید.')) }
  }
  return _a.apply(this, arguments) } }

/* stage notes: date automatic, writer + recipients by hand */
let NT2 = null;

__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-nt2to]'); if (!t || !NT2) return; e.preventDefault(); e.stopPropagation(); const k = t.dataset.nt2to; NT2.to = NT2.to.includes(k) ? NT2.to.filter(x => x !== k) : NT2.to.concat(k); t.setAttribute('aria-pressed', String(NT2.to.includes(k))) }, true);});
{ const _a = api; api = function (action, payload) {
  if (action === 'fxNote' && payload && (payload.op === 'add' || payload.op === 'edit')) { const b = $('nt2By'); payload.author = b ? b.value.trim() : (payload.author || ''); payload.to = NT2 ? NT2.to.slice() : (payload.to || []);
    if (!payload.author) { if (b) b.focus(); return Promise.reject(new Error('نویسنده‌ی توضیح را بنویسید.')) } }
  return _a.apply(this, arguments) } }

