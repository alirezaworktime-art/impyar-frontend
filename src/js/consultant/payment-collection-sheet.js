let PC=null;
function openPostConfirm__0(snap){if(!snap||!snap.id)return;const c=chqFor(snap);PC={id:snap.id,name:(snap.h||{}).name||'',cash:c.cash,cashS:c.cashS,cashP:c.cashP,chq:c.chq,first:(snap.pay||{}).chq1||'',bank:CPS.get('bank',''),rcash:c.cash,printed:false,k:Date.now().toString(36)};
  const s=mkSheet('pcSheet',`<h3>دریافت نقد و چک‌ها · ${esc(PC.name)}</h3><p class="note">${c.disc?`۱۰۰٪ نقد با ${fa(discPct(snap))}٪ تخفیف (${fa(c.disc)} تومان). `:''}نقد مورد انتظار: <b>${fa(c.cash)}</b> تومان${c.chq.length?` · ${fa(c.chq.length)} چک ماهانه به مبلغ ${fa(c.chq.reduce((a,x)=>a+x.amount,0))} تومان`:''}</p>
    <div class="fields"><label class="f">نقد دریافتی امروز (تومان)<input id="pc_cash" inputmode="numeric" value="${fa(c.cash)}" class="price"></label>${c.chq.length?`<label class="f">تاریخ اولین چک<input id="pc_first" inputmode="numeric" placeholder="۱۴۰۵/۰۹/۰۱" value="${esc(PC.first)}"></label><label class="f">بانک<select id="pc_bank">${BANKS.map(b=>`<option${b===PC.bank?' selected':''}>${b}</option>`).join('')}</select></label>`:''}</div>
    <div class="f" style="margin-top:8px"><span>مبلغ نقد با کدام کارتخوان دریافت شد؟</span><div id="pcPos">${posChips('pcpos',PC.via,{cash:1})}</div></div>
    <div id="pcList"></div><div class="msg" id="pcMsg"></div>
    <div class="btns" style="flex-wrap:wrap"><button class="btn" type="button" id="pcSave">ثبت دریافت‌ها در پرونده</button>${c.chq.length?'<button class="btn ghost" type="button" id="pcPrint">🖨 چاپ چک‌ها</button>':''}<button class="btn ghost" type="button" id="pcClose">بعداً</button></div>`);
  pcRender();s.hidden=false;pcPrevLoad();ensurePos().then(()=>{if(PC&&$('pcPos'))$('pcPos').innerHTML=posChips('pcpos',PC.via,{cash:1})})}
/* openPostConfirm layer 1 (was js/core/001-perf1.js) */
function openPostConfirm__1(snap){const r=openPostConfirm__0.apply(this,arguments);try{if(PC){PC.dep=false;const f=$('pcSheet').querySelector('.fields');if(f&&!$('p4Mode'))f.insertAdjacentHTML('beforebegin','<div class="chips" id="p4Mode" style="margin:6px 0"><button type="button" class="chip" data-p4mode="full" aria-pressed="true">دریافت کامل</button><button type="button" class="chip" data-p4mode="dep" aria-pressed="false">فقط بیعانه</button></div>')}}catch(e){}return r}
/* openPostConfirm layer 2 (was js/core/001-perf1.js) */
function openPostConfirm__2(snap){try{if(snap&&snap.id&&fx6bStaleGet(snap.id))return}catch(e){}return openPostConfirm__1.apply(this,arguments)}
/* openPostConfirm layer 3 (was js/core/001-perf1.js) */
function openPostConfirm__3(){const r=openPostConfirm__2.apply(this,arguments);try{if(PC){PC.acct='';PC.ctype='';PC.payee='';
  const pp=$('pcPos');if(pp&&!document.querySelector('[data-fin1w="pcacct"]'))pp.insertAdjacentHTML('afterend',fin1AcctHTML('pcacct',PC.via==='xfer',''));
  const pl=$('pcList');if(pl&&PC.chq&&PC.chq.length&&!$('fin1PcChq'))pl.insertAdjacentHTML('beforebegin',`<div id="fin1PcChq">${fin1ChqHTML('pc',PC)}</div>`);
  if(ROLE==='consultant'){p4Mode(true);const b=document.querySelector('#p4Mode [data-p4mode="full"]');if(b)b.hidden=true;const c=$('fin1PcChq');if(c)c.hidden=true;
    const m=$('pcMsg');if(m){m.className='msg';m.textContent='مبلغ بیعانه و روش دریافت را مشخص کنید، بعد «ثبت بیعانه» را بزنید. بقیه‌ی پول را پذیرش دریافت می‌کند.'}}}}catch(e){}return r}
/* openPostConfirm layer 4 (was js/plan/008-pl9.js) */
function openPostConfirm__4(snap) { const r = openPostConfirm__3.apply(this, arguments); try { if (PC && $('pcSheet') && !$('pcSheet').hidden) { const h = $('pcSheet').querySelector('h3');
      if (ROLE === 'staff') { if (h) h.textContent = 'تعیین تکلیف مالی · ' + PC.name }
      else { const p = (snap && snap.pay) || {}, a = num(p.rcv); if (a > 0 && (p.rk === 'dep' || p.rk === 'cash')) { if (p.rk === 'dep') p4Mode(true); else PC.rcash = a; const ci = $('pc_cash'); if (ci) ci.value = fa(a); if (p.mt === 'cash' || p.mt === 'xfer') { PC.via = p.mt; const pp = $('pcPos'); if (pp) pp.innerHTML = posChips('pcpos', PC.via, { cash: 1 }) } } } } } catch (e) { } return r }
/* openPostConfirm layer 5 (was js/consultant/011-pl10.js) */
function openPostConfirm__5(snap) {
  if (ROLE === 'consultant' && Date.now() - PL10_P4 > 20000) { pl10Dep(snap); return }
  if (snap && snap.brand === 'ref' && snap.pay && snap.pay.blater && (ROLE === 'staff' || ROLE === 'consultant')) { pl10BrandSheet(snap); return }
  return openPostConfirm__4.apply(this, arguments) }
/* openPostConfirm layer 6 (was js/surgery/058-m10.js) */
function openPostConfirm__6() { const r = openPostConfirm__5.apply(this, arguments); try { if (PC && !PC.first && PC.chq && PC.chq.length) { PC.first = jDay(jAddM(tDay(), 1)); const i = $('pc_first'); if (i) i.value = PC.first; pcRender() }
  if (PC && Date.now() - M10PP < 4000) { M10PP = 0; setTimeout(() => { const b = document.querySelector('#pcSheet [data-pl11pt="p"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click() }, 60) } } catch (e) { } return r }
/* openPostConfirm layer 7 (was js/plan/110-m48a.js) */
function openPostConfirm__7(){const r=openPostConfirm__6.apply(this,arguments);try{setTimeout(()=>{m48Hint($('pc_cash'));document.querySelectorAll('#pcSheet [data-m12a]').forEach(m48Hint)},60)}catch(e){}return r}
/* openPostConfirm layer 8 (was js/consultant/113-m50b.js) */
function openPostConfirm__8(snap) { const r = openPostConfirm__7.apply(this, arguments); try { m50PmMount(snap) } catch (e) { console.error('m50b', e) } return r }
/* openPostConfirm layer 9 (was js/consultant/118-m52a.js) */
function openPostConfirm(snap) { const r = openPostConfirm__8.apply(this, arguments); try { if (PC && snap && PC.id === snap.id) PC.m52r = snap } catch (e) { } return r }
function pcRows__0(){const iso=parseJ(PC.first||'');return PC.chq.map((x,i)=>Object.assign({},x,{due:iso?jAddM(iso,i):'',i}))}
/* pcRows layer 1 (was js/consultant/060-m12.js) */
function pcRows() { const R = pcRows__0.apply(this, arguments); try { const st = m12St(); if (!st) return R; if (!st.L) st.L = R.map(x => ({ o: x, part: x.part || 's', amount: Number(x.amount) || 0, dt: '', man: false })); const iso0 = parseJ(PC.first || '');
  return st.L.map((x, i) => Object.assign({}, x.o, { part: x.part, amount: x.amount, due: x.man ? (parseJ(x.dt) || '') : (iso0 ? jAddM(iso0, i) : ''), i })) } catch (e) { return R } }
/* pcRender: earlier versions replaced by the layer below (dead at run time), folded away */
/* pcRender layer 1 (was js/reception/010-id1.js) */
function pcRender__1() { const R = pcRows(), PN = { s: 'جراحی', p: 'پروتز' }; PC.nos = PC.nos || {}; $('pcList').innerHTML = R.length ? `<table class="cqt"><thead><tr><th>#</th><th>بخش</th><th>مبلغ (تومان)</th><th>سررسید</th><th>شماره چک *</th></tr></thead><tbody>${R.map((x, i) => `<tr><td>${fa(i + 1)}</td><td>${PN[x.part]}</td><td><b>${fa(x.amount)}</b></td><td>${x.due ? esc(jDay(x.due)) : '—'}</td><td><input class="id1no" data-pcno="${i}" inputmode="numeric" value="${esc(PC.nos[i] || '')}" aria-label="شماره چک ${fa(i + 1)}"></td></tr>`).join('')}</tbody></table>` : '' }
/* pcRender layer 2 (was js/consultant/060-m12.js) */
function pcRender() { const r = pcRender__1.apply(this, arguments); try { const st = m12St(), box = $('pcList'); if (!st || !box) return r; const R = pcRows(), tb = box.querySelector('table.cqt');
  if (tb) { const hr = tb.querySelector('thead tr'); if (hr && !hr.querySelector('.m12h')) hr.insertAdjacentHTML('beforeend', '<th class="m12h"></th>');
    tb.querySelectorAll('tbody tr').forEach((tr, i) => { const x = R[i]; if (!x) return; const td = tr.children; if (td[2]) td[2].innerHTML = `<input class="price m12a" data-m12a="${i}" inputmode="numeric" value="${fa(x.amount)}" aria-label="مبلغ چک ${fa(i + 1)}">`;
      if (td[3]) td[3].innerHTML = `<input class="m12d" data-m12d="${i}" inputmode="numeric" placeholder="۱۴۰۵/۰۹/۰۱" value="${x.due ? esc(jDay(x.due)) : esc(st.L[i].dt || '')}" aria-label="سررسید چک ${fa(i + 1)}">`;
      tr.insertAdjacentHTML('beforeend', `<td><button type="button" class="btn sm ghost m12x" data-m12x="${i}" title="حذف این چک">✕</button></td>`) }) }
  if (st.L.length) { try { if (!$('pc_first')) { const f = $('pcSheet').querySelector('.fields'); if (f) f.insertAdjacentHTML('beforeend', `<label class="f">تاریخ اولین چک<input id="pc_first" inputmode="numeric" placeholder="۱۴۰۵/۰۹/۰۱" value="${esc(PC.first || '')}"></label><label class="f">بانک<select id="pc_bank">${BANKS.map(b => `<option${b === PC.bank ? ' selected' : ''}>${b}</option>`).join('')}</select></label>`) }
    if (!$('fin1PcChq') && ROLE !== 'consultant') box.insertAdjacentHTML('beforebegin', `<div id="fin1PcChq">${fin1ChqHTML('pc', PC)}</div>`) } catch (e) { } }
  const parts = [...new Set(st.L.map(x => x.part))]; if (!parts.length) parts.push('s'); const PN = { s: 'جراحی', p: 'پروتز' };
  box.insertAdjacentHTML('beforeend', `<div class="btns m12add">${parts.map(p => `<button type="button" class="btn sm ghost" data-m12add="${p}">+ افزودن چک${parts.length > 1 ? ' ' + PN[p] : ''}</button>`).join('')}</div><div id="m12Sum" class="m12sum"></div>`); m12SumUI() } catch (e) { console.error('m12', e) } return r }
__onReady(()=>{document.addEventListener('input',e=>{const t=e.target;if(!PC||!t)return;if(t.id==='pc_first'){PC.first=t.value;const pos=t.selectionStart;pcRender();try{t.setSelectionRange(pos,pos)}catch(x){}}else if(t.id==='pc_cash')PC.rcash=num(t.value);else if(t.id==='pc_bank'){PC.bank=t.value;CPS.set('bank',t.value)}});
document.addEventListener('change',e=>{const t=e.target;if(PC&&t&&t.id==='pc_bank'){PC.bank=t.value;CPS.set('bank',t.value)}});
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t||!PC)return;
  if(t.id==='pcClose'){$('pcSheet').hidden=true;PC=null;return}
  if(t.id==='pcPrint'){const R=pcRows(),m=$('pcMsg');if(R.some(x=>!x.due)){m.className='msg err';m.textContent='تاریخ اولین چک را بنویسید.';return}if(!CPS.get('to',SET.clinic||'')){m.className='msg err';m.textContent='یک بار از «چاپ چک» در پرونده‌ی بیمار «در وجه» را تنظیم کنید.';return}printHTML(chqDoc(R,'طرح درمان '+PC.name));m.className='msg ok';m.textContent=`${fa(R.length)} چک به پرینتر فرستاده شد.`;PC.printed=true;return}
  if(t.id==='pcSave'){const m=$('pcMsg'),R=pcRows();if(PC.rcash>0&&!PC.via){m.className='msg err';m.textContent='مشخص کنید مبلغ نقد با کدام کارتخوان (یا اسکناس / کارت‌به‌کارت) دریافت شد.';return}if(R.length&&R.some(x=>!x.due)){m.className='msg err';m.textContent='تاریخ اولین چک را بنویسید.';return}
    t.disabled=true;try{let n=0,dn=0;if(PC.rcash>0){const tot=Math.max(1,PC.cashS+PC.cashP),aS=PC.cashP>0?Math.min(PC.rcash,Math.max(0,PC.cashS))/* fix7d B2: surgery first */:PC.rcash,aP=PC.rcash-aS;if(aS>0){const q=await api('payAdd',{id:PC.id,pid:'pc-'+PC.id.slice(0,36)+(PC.again?'-'+PC.k:'')+'-cash-s',pay:{kind:posKind(PC.via),pos:posId(PC.via),acct:PC.via==='xfer'?PC.acct||'':'',part:'s',amount:aS,by:ROLE_LBL[ROLE],note:'نقد روز ثبت نهایی'}});q&&q.dup?dn++:n++}if(aP>0){const q=await api('payAdd',{id:PC.id,pid:'pc-'+PC.id.slice(0,36)+(PC.again?'-'+PC.k:'')+'-cash-p',pay:{kind:posKind(PC.via),pos:posId(PC.via),acct:PC.via==='xfer'?PC.acct||'':'',part:'p',amount:aP,by:ROLE_LBL[ROLE],note:'نقد روز ثبت نهایی (پروتز)'}});q&&q.dup?dn++:n++}}
      for(const x of R){const q=await api('payAdd',{id:PC.id,pid:'cq-'+PC.id.slice(0,36)+'-'+x.part+x.i,pay:{kind:'chq',part:x.part,amount:x.amount,due:x.due,bank:PC.bank||'',ctype:PC.ctype||'',payee:PC.payee||'',by:ROLE_LBL[ROLE],note:'از شرایط پرداخت طرح'}});q&&q.dup?dn++:n++}
      m.className=dn?'msg warn':'msg ok';m.textContent=`${fa(n)} دریافت در پرونده ثبت شد.`+(dn?` ${fa(dn)} مورد قبلاً ثبت شده بود و تکرار نشد.`:'');toast(m.textContent);$('pcSave').disabled=true;if(!R.length){setTimeout(()=>{$('pcSheet').hidden=true;PC=null},800)}}
    catch(err){m.className='msg err';m.textContent=err.message;t.disabled=false}}});});
