/* ---------- nt2: توضیح با تاریخ، نویسنده و گیرنده (درخواست مالک ۱۸ آبان) — پرونده‌ی جا مانده: تاریخ، نویسنده و گیرنده همه دستی (اجباری)؛
   توضیح مرحله‌ها (طرح درمان، جراحی و…): تاریخ خودکار، نویسنده (اجباری) و گیرنده دستی. گیرنده‌ها: جراح، پزشک آنکاوری، پزشک پروتز، لابراتوار، پزشک طرح درمان، مشاور، منشی. ---------- */
['plan', 'cons', 'staff'].forEach(k => { A10T[k] = { plan: 'پزشک طرح درمان', cons: 'مشاور', staff: 'منشی' }[k] });
function noteWriterNames() { const L = [], seen = new Set(), add = d => { d = String(d || '').trim(); if (d && !seen.has(d)) { seen.add(d); L.push(d) } }; try { (A6D || []).forEach(add) } catch (e) { } try { paperFileDoctorNames().forEach(add) } catch (e) { } try { (SET.assts || []).forEach(add) } catch (e) { } add(USERNAME); return L }
const nt2DL = () => `<datalist id="nt2Names">${noteWriterNames().map(n => `<option value="${esc(n)}">`).join('')}</datalist>`;
const nt2To = (to, attr) => Object.keys(A10T).map(k => `<button type="button" class="chip" ${attr}="${k}" aria-pressed="${(to || []).includes(k)}">${A10T[k]}</button>`).join('');
const nt2Day = d => d ? jDay(d) : '';
/* paper file: each note has date + writer + recipients, all by hand */


__onReady(()=>{document.addEventListener('input', e => { const t = e.target; if (!t || !t.dataset || !A6 || !A6.msgs) return; if (t.dataset.a10d != null) { const m = A6.msgs[+t.dataset.a10d]; if (m) { m.dayJ = t.value.trim(); m.day = parseJalaliDate(m.dayJ) || ''; A6.dirty = true } } if (t.dataset.a10b != null) { const m = A6.msgs[+t.dataset.a10b]; if (m) { m.by = t.value; A6.dirty = true } } }, true);});
/* api layer 26: folded into api (js/core/001-perf1.js) */

/* stage notes: date automatic, writer + recipients by hand */
let NT2 = null;

__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-nt2to]'); if (!t || !NT2) return; e.preventDefault(); e.stopPropagation(); const k = t.dataset.nt2to; NT2.to = NT2.to.includes(k) ? NT2.to.filter(x => x !== k) : NT2.to.concat(k); t.setAttribute('aria-pressed', String(NT2.to.includes(k))) }, true);});
/* api layer 27: folded into api (js/core/001-perf1.js) */

