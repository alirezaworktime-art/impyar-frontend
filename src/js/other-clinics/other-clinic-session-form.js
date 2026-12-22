/* ===== session form: tooth chart (same classes as the surgery day) + implant sheet + services ===== */
/* oc2NewSes: earlier versions replaced by the layer below (dead at run time), folded away */
/* oc2NewSes layer 2 (was js/reception/010-id1.js) */
function oc2NewSes() { const c = ocCl(OC2.cl); const s = mkSheet('oc3NewSh', `<h3>بیمار جدید — ${esc(c.name)}</h3><div class="fields"><label class="f">نام و نام خانوادگی *<input id="oc3nm" list="oc2names"><datalist id="oc2names">${OC2.pats.map(p => `<option value="${esc(p.name)}">`).join('')}</datalist></label><label class="f">موبایل یا شماره‌ی پرونده (اختیاری)<input id="oc3ph" inputmode="tel" class="ltr"></label></div><div class="msg" id="oc3nmMsg"></div><div class="btns"><button class="btn main" type="button" id="oc3nmOk">ادامه</button><button class="btn ghost" type="button" id="oc3nmX">انصراف</button></div>`); s.hidden = false; setTimeout(() => { try { $('oc3nm').focus() } catch (x) { } }, 50);
  const go = async (b, pick, same) => { const nm = $('oc3nm').value.trim(), m = $('oc3nmMsg'); if (!nm) { m.className = 'msg err'; m.textContent = 'نام بیمار را بنویسید.'; return } b.disabled = true;
    try { const r = await api('oc', { op: 'patNew', clinic: OC2.cl, name: nm, phone: ($('oc3ph') || {}).value || '', pick: pick || '', same: same || '' }); const d = r.dup; if (d && d.length) { b.disabled = false; m.className = 'msg warn'; m.innerHTML = `بیماری با همین نام هست: ${d.map(x => `<b>${esc(x.name)}</b>${x.phone ? ' (' + esc(faD(x.phone)) + ')' : ''}`).join('، ')}. همان بیمار است؟ <span class="btns" style="display:inline-flex;gap:6px"><button class="btn sm" type="button" data-id1same="${esc(d[0].id)}">بله، همان بیمار</button><button class="btn sm ghost" type="button" data-id1new="1">نه، بیمار جدید</button></span>`; return } s.hidden = true; oc3Unmount(); OC3.tab = 'plan'; await oc2Open(r.id) }
    catch (err) { b.disabled = false; m.className = 'msg err'; m.textContent = err.message } };
  s.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; if (b.id === 'oc3nmX') { s.hidden = true; return } if (b.id === 'oc3nmOk') go(b, '', ''); else if (b.dataset.id1same) go(b, 'same', b.dataset.id1same); else if (b.dataset.id1new) go(b, 'new', '') } }
function oc2Tooth(k) { const m = OC2.f.imp[k]; return `<button type="button" class="t${m ? ' on' : ''}" data-oc2t="${k}" aria-pressed="${!!m}" title="${m ? esc(GRPN[m.g] + (m.b ? ' ' + m.b : '') + (m.d ? ' ' + m.d + '×' + m.l : '')) : ''}">${fa(k.slice(2))}${m ? `<i class="oc2-dot g-${m.g}"></i>` : ''}</button>` }
function oc2Chart() { let h = '<div class="chart"><div class="chart-in" style="--n:8">'; [['U', 'بالا'], ['L', 'پایین']].forEach(([j, l]) => { let r = '', lf = ''; for (let i = 8; i >= 1; i--) r += oc2Tooth(j + 'R' + i); for (let i = 1; i <= 8; i++) lf += oc2Tooth(j + 'L' + i); h += `<div class="jaw"><span class="jlabel">${l}</span><div class="half">${r}</div><span class="mid"></span><div class="half">${lf}</div></div>` }); return h + '<div class="sides"><span>راست بیمار</span><span>چپ بیمار</span></div></div></div>' }
function oc2SesAmt() { const f = OC2.f, c = ocCl(f.clinic); let a = 0; Object.keys(f.imp).forEach(k => a += oc2Pr(c, 'bp_' + f.imp[k].g)); (c.svc || []).filter(s => !s.fixed).forEach(s => a += (f.q[s.k] || 0) * (Number(s.p) || 0)); return a }
function oc2SesHTML() {
  const f = OC2.f, c = ocCl(f.clinic), svc = (c.svc || []).filter(s => !s.fixed && !/^imp$/i.test(s.k) && !/^(imp|implant|ایمپلنت)$/i.test(String(s.n || '').trim())), imps = Object.keys(f.imp).sort();
  const zero = [...new Set(imps.map(k => f.imp[k].g).filter(g => !oc2Pr(c, 'bp_' + g)))];
  return `<div class="card oc-add"><div class="oc2-h"><button class="btn sm ghost" type="button" id="oc2SesBack">→ برگشت</button><h2>${f.id ? 'ویرایش جلسه' : 'جلسه‌ی تازه'} <small>${esc(c.name)}</small></h2></div>
  <div class="fields"><label class="f">بیمار${f.pat ? '' : ' *'}<input id="oc2name" value="${esc(f.name)}" ${f.pat ? 'readonly' : 'placeholder="نام و نام خانوادگی"'} list="oc2names"><datalist id="oc2names">${OC2.pats.map(p => `<option value="${esc(p.name)}">`).join('')}</datalist></label><label class="f">تاریخ<input id="oc2day" data-jd inputmode="numeric" value="${esc(jDay(f.day))}"></label></div>
  <div class="oc-lbl">ایمپلنت — روی دندان بزنید</div>${oc2Chart()}
  ${imps.length ? `<div class="oc2-teeth">${imps.map(k => `<span class="oc2-t" data-oc2t="${k}"><b>${esc(k)}</b> ${esc(GRPN[f.imp[k].g] || '')}${f.imp[k].b ? ' · ' + esc(f.imp[k].b) : ''}${f.imp[k].d ? ' · ' + esc(f.imp[k].d) + '×' + esc(f.imp[k].l) : ''} <small>${ocR(oc2Pr(c, 'bp_' + f.imp[k].g))}</small></span>`).join('')}</div>` : ''}
  ${zero.length ? `<p class="oc-warn">تعرفه‌ی ایمپلنت ${zero.map(g => GRPN[g]).join('، ')} برای ${esc(c.name)} صفر است؛ در «کلینیک‌ها و تعرفه‌ها» پر کنید.</p>` : ''}
  <div class="oc-lbl">کارهای دیگر این جلسه <small class="note">(ایمپلنت از روی دندان‌ها حساب می‌شود)</small></div><div class="oc-svc oc2-svc">${svc.map(s => { const q = f.q[s.k] || 0; return `<div class="oc-row${q ? ' on' : ''}"><div class="oc-sn"><b>${esc(s.n)}</b><small>${ocR(s.p)}</small></div><div class="oc-cc"><button type="button" class="oc-k" data-oc2q="${esc(s.k)}" data-d="-1" aria-label="کمتر">−</button><b>${fa(q)}</b><button type="button" class="oc-k" data-oc2q="${esc(s.k)}" data-d="1" aria-label="بیشتر">+</button></div></div>` }).join('') || '<div class="empty">این کلینیک خدمت تعریف‌شده ندارد.</div>'}</div>
  <div class="fields"><label class="f">توضیح<input id="oc2note" maxlength="400" value="${esc(f.note)}"></label></div>
  <label class="chk"><input type="checkbox" id="oc2last" ${f.last ? 'checked' : ''}> این آخرین جلسه است (پایان جراحی)</label>
  <div class="oc-sub">جمع این جلسه: <b id="oc2Sum">${ocR(oc2SesAmt())}</b></div>
  <div class="msg" id="oc2Msg" role="alert"></div>
  <div class="btns"><button class="btn main" type="button" id="oc2SesSave">ثبت جلسه</button><button class="btn ghost" type="button" id="oc2SesBack2">انصراف</button></div></div>`
}
/* ===== implant sheet for one tooth: brand group → brand (clinic catalog) → diameter / length chips, like the surgery day ===== */
function oc2ImpSheet(k, keep) {
  /* a redraw after a chip click keeps the choices made so far (OC2.m); only the first open seeds from the saved tooth */
  OC2.impK = k; const f = OC2.f, m = keep && OC2.m ? OC2.m : Object.assign({ g: '', b: '', d: '', l: '' }, f.imp[k] || {}); OC2.m = m;
  const cat = (OC.d.catalog || []), G = oc2G(), bl = cat.filter(x => x.g === m.g), cur = bl.find(x => x.b === m.b) || bl[0] || null;
  if (cur && !m.b) m.b = cur.b;
  const ds = cur ? [...new Set(cur.d || [])] : [], ls = cur ? [...new Set((cur.dl && cur.dl[m.d]) || cur.l || [])] : [];
  const chips = (arr, key, val) => arr.map(x => `<button type="button" class="chip" data-oc2m="${key}" data-v="${esc(x)}" aria-pressed="${String(x) === String(val)}">${esc(String(x))}</button>`).join('') + `<button type="button" class="chip" data-oc2m="${key}" data-v="__other" aria-pressed="false">سایر</button>`;
  const s = mkSheet('oc2ImpSh', `<h3>ایمپلنت دندان ${esc(k)}</h3>
   <div class="grp"><span>گروه برند *</span><div class="chips">${G.map(([g, n]) => `<button type="button" class="chip" data-oc2m="g" data-v="${g}" aria-pressed="${g === m.g}">${esc(n)}</button>`).join('')}</div></div>
   ${m.g ? `<div class="grp"><span>برند</span><div class="chips">${bl.length ? bl.map(x => `<button type="button" class="chip" data-oc2m="b" data-v="${esc(x.b)}" aria-pressed="${x.b === m.b}">${esc(x.b)}${x.sys ? ' · ' + esc(x.sys) : ''}</button>`).join('') : '<small class="note">برندی در فهرست این گروه نیست؛ دستی بنویسید.</small>'}<input class="oc2-oth" data-oc2oth="b" placeholder="برند دیگر" value="${bl.some(x => x.b === m.b) ? '' : esc(m.b)}"></div></div>
   <div class="grp"><span>قطر</span><div class="chips rcs">${chips(ds, 'd', m.d)}</div><input class="oc2-oth ltr" data-oc2oth="d" inputmode="decimal" placeholder="قطر" value="${ds.map(String).includes(String(m.d)) ? '' : esc(m.d)}"></div>
   <div class="grp"><span>طول</span><div class="chips rcs">${chips(ls, 'l', m.l)}</div><input class="oc2-oth ltr" data-oc2oth="l" inputmode="decimal" placeholder="طول" value="${ls.map(String).includes(String(m.l)) ? '' : esc(m.l)}"></div>` : ''}
   <div class="msg" id="oc2ImpMsg" role="alert"></div>
   <div class="btns"><button class="btn main" type="button" id="oc2ImpOk">ثبت</button>${f.imp[k] ? '<button class="btn ghost danger" type="button" id="oc2ImpRm">برداشتن این دندان</button>' : ''}<button class="btn ghost" type="button" id="oc2ImpX">انصراف</button></div>`);
  s.hidden = false;
}
function oc2ImpRedraw() { const sh = $('oc2ImpSh'); if (sh && !sh.hidden) oc2ImpSheet(OC2.impK, true) }
/* ===== post-render + events ===== */
function oc2Post() { const q = $('oc2q'); if (q) q.oninput = e => { OC2.q = e.target.value.trim(); clearTimeout(OC2._t); OC2._t = setTimeout(oc2Load, 250) } }
