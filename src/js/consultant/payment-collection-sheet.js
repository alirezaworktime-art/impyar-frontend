let PC=null;
/* the sheet itself: expected cash, cheques, card reader */
function drawReceiptSheet(snap){
  const c=planCashAndCheques(snap);PC={id:snap.id,name:(snap.h||{}).name||'',cash:c.cash,cashS:c.cashS,cashP:c.cashP,chq:c.chq,first:(snap.pay||{}).chq1||'',bank:CPS.get('bank',''),rcash:c.cash,printed:false,k:Date.now().toString(36)};
  const s=mkSheet('pcSheet',`<h3>دریافت نقد و چک‌ها · ${esc(PC.name)}</h3><p class="note">${c.disc?`۱۰۰٪ نقد با ${fa(cashDiscountPercent(snap))}٪ تخفیف (${fa(c.disc)} تومان). `:''}نقد مورد انتظار: <b>${fa(c.cash)}</b> تومان${c.chq.length?` · ${fa(c.chq.length)} چک ماهانه به مبلغ ${fa(c.chq.reduce((a,x)=>a+x.amount,0))} تومان`:''}</p>
    <div class="fields"><label class="f">نقد دریافتی امروز (تومان)<input id="pc_cash" inputmode="numeric" value="${fa(c.cash)}" class="price"></label>${c.chq.length?`<label class="f">تاریخ اولین چک<input id="pc_first" inputmode="numeric" placeholder="۱۴۰۵/۰۹/۰۱" value="${esc(PC.first)}"></label><label class="f">بانک<select id="pc_bank">${BANKS.map(b=>`<option${b===PC.bank?' selected':''}>${b}</option>`).join('')}</select></label>`:''}</div>
    <div class="f" style="margin-top:8px"><span>مبلغ نقد با کدام کارتخوان دریافت شد؟</span><div id="pcPos">${cardReaderChips('pcpos',PC.via,{cash:1})}</div></div>
    <div id="pcList"></div><div class="msg" id="pcMsg"></div>
    <div class="btns" style="flex-wrap:wrap"><button class="btn" type="button" id="pcSave">ثبت دریافت‌ها در پرونده</button>${c.chq.length?'<button class="btn ghost" type="button" id="pcPrint">🖨 چاپ چک‌ها</button>':''}<button class="btn ghost" type="button" id="pcClose">بعداً</button></div>`);
  renderCollectionCheques();s.hidden=false;loadCollectionPrevious();loadCardReaders().then(()=>{if(PC&&$('pcPos'))$('pcPos').innerHTML=cardReaderChips('pcpos',PC.via,{cash:1})})}

/* full payment or deposit only */
function addDepositChoice(){
  if(!PC)return;
  PC.dep=false;const f=$('pcSheet').querySelector('.fields');
  if(f&&!$('p4Mode'))f.insertAdjacentHTML('beforebegin','<div class="chips" id="p4Mode" style="margin:6px 0"><button type="button" class="chip" data-p4mode="full" aria-pressed="true">دریافت کامل</button><button type="button" class="chip" data-p4mode="dep" aria-pressed="false">فقط بیعانه</button></div>')}

/* receiving account and cheque details; the consultant takes the deposit only, reception takes the rest */
function addAccountAndChequeFields(){
  if(!PC)return;
  PC.acct='';PC.ctype='';PC.payee='';
  const pp=$('pcPos');if(pp&&!document.querySelector('[data-fin1w="pcacct"]'))pp.insertAdjacentHTML('afterend',transferAccountChoiceHTML('pcacct',PC.via==='xfer',''));
  const pl=$('pcList');if(pl&&PC.chq&&PC.chq.length&&!$('fin1PcChq'))pl.insertAdjacentHTML('beforebegin',`<div id="fin1PcChq">${chequeKindPayeeHTML('pc',PC)}</div>`);
  if(ROLE!=='consultant')return;
  setDepositOnlyMode(true);const b=document.querySelector('#p4Mode [data-p4mode="full"]');if(b)b.hidden=true;const c=$('fin1PcChq');if(c)c.hidden=true;
  const m=$('pcMsg');if(m){m.className='msg';m.textContent='مبلغ بیعانه و روش دریافت را مشخص کنید، بعد «ثبت بیعانه» را بزنید. بقیه‌ی پول را پذیرش دریافت می‌کند.'}}

/* reception: the sheet's title; others: start from the amount and method already written in the plan */
function prefillFromPlanPayment(snap){
  if(!(PC&&$('pcSheet')&&!$('pcSheet').hidden))return;
  const h=$('pcSheet').querySelector('h3');
  if(ROLE==='staff'){if(h)h.textContent='تعیین تکلیف مالی · '+PC.name;return}
  const p=(snap&&snap.pay)||{},a=num(p.rcv);
  if(!(a>0&&(p.rk==='dep'||p.rk==='cash')))return;
  if(p.rk==='dep')setDepositOnlyMode(true);else PC.rcash=a;
  const ci=$('pc_cash');if(ci)ci.value=fa(a);
  if(p.mt==='cash'||p.mt==='xfer'){PC.via=p.mt;const pp=$('pcPos');if(pp)pp.innerHTML=cardReaderChips('pcpos',PC.via,{cash:1})}}

function openReceiptSheet(snap){
  let stale=false;try{stale=!!(snap&&snap.id&&getStalePlanCopy(snap.id))}catch(e){}
  if(!stale){
    if(snap&&snap.id)drawReceiptSheet(snap);
    try{addDepositChoice()}catch(e){}}
  try{addAccountAndChequeFields()}catch(e){}
  try{prefillFromPlanPayment(snap)}catch(e){}}

/* first cheque: one month from today when the plan has no date; then the «پارت پروتز» choice asked for by the caller */
function prefillFirstChequeAndPart(){
  if(PC&&!PC.first&&PC.chq&&PC.chq.length){PC.first=jDay(addMonthsKeepJalaliDay(tDay(),1));const i=$('pc_first');if(i)i.value=PC.first;renderCollectionCheques()}
  if(PC&&Date.now()-M10PP<4000){M10PP=0;setTimeout(()=>{const b=document.querySelector('#pcSheet [data-pl11pt="p"]');if(b&&b.getAttribute('aria-pressed')!=='true')b.click()},60)}}

/* after the plan is confirmed: receive the cash and the cheques */
function openCollectionSheet(snap){
  if(ROLE==='consultant'&&Date.now()-PL10_P4>20000)saveConsultantDeposit(snap);
  else if(snap&&snap.brand==='ref'&&snap.pay&&snap.pay.blater&&(ROLE==='staff'||ROLE==='consultant'))openBrandChoiceSheet(snap);
  else openReceiptSheet(snap);
  try{prefillFirstChequeAndPart()}catch(e){}
  try{setTimeout(()=>{showMoneyInWords($('pc_cash'));document.querySelectorAll('#pcSheet [data-m12a]').forEach(showMoneyInWords)},60)}catch(e){}
  try{mountPaymentModeSwitch(snap)}catch(e){console.error('m50b',e)}
  try{if(PC&&snap&&PC.id===snap.id)PC.m52r=snap}catch(e){}}
/* the cheques of the receipt sheet with their due dates (monthly from the first one); the user may have changed part, amount or date of a row */
function collectionChequeRows(){
  const iso=parseJalaliDate(PC.first||''),R=PC.chq.map((x,i)=>Object.assign({},x,{due:iso?addMonthsKeepJalaliDay(iso,i):'',i}));
  try{
    const st=m12St();if(!st)return R;
    if(!st.L)st.L=R.map(x=>({o:x,part:x.part||'s',amount:Number(x.amount)||0,dt:'',man:false}));
    const iso0=parseJalaliDate(PC.first||'');
    return st.L.map((x,i)=>Object.assign({},x.o,{part:x.part,amount:x.amount,due:x.man?(parseJalaliDate(x.dt)||''):(iso0?addMonthsKeepJalaliDay(iso0,i):''),i}))}catch(e){return R}}
/* renderCollectionCheques: earlier versions replaced by the layer below (dead at run time), folded away */
// The cheque list of the collection sheet; for cheque plans the rows are editable and can be added or removed.
function renderCollectionCheques(){
  const R = collectionChequeRows(), PN = { s: 'جراحی', p: 'پروتز' }; PC.nos = PC.nos || {}; $('pcList').innerHTML = R.length ? `<table class="cqt"><thead><tr><th>#</th><th>بخش</th><th>مبلغ (تومان)</th><th>سررسید</th><th>شماره چک *</th></tr></thead><tbody>${R.map((x, i) => `<tr><td>${fa(i + 1)}</td><td>${PN[x.part]}</td><td><b>${fa(x.amount)}</b></td><td>${x.due ? esc(jDay(x.due)) : '—'}</td><td><input class="id1no" data-pcno="${i}" inputmode="numeric" value="${esc(PC.nos[i] || '')}" aria-label="شماره چک ${fa(i + 1)}"></td></tr>`).join('')}</tbody></table>` : ''
  try { const st = m12St(), box = $('pcList'); if (!st || !box) return; const R = collectionChequeRows(), tb = box.querySelector('table.cqt');
    if (tb) makeChequeRowsEditable(tb, R, st);
    if (st.L.length) addChequeSheetFields(box);
    const parts = [...new Set(st.L.map(x => x.part))]; if (!parts.length) parts.push('s');
    box.insertAdjacentHTML('beforeend', `<div class="btns m12add">${parts.map(p => `<button type="button" class="btn sm ghost" data-m12add="${p}">+ افزودن چک${parts.length > 1 ? ' ' + PN[p] : ''}</button>`).join('')}</div><div id="m12Sum" class="m12sum"></div>`); updateCollectionChequeSum() } catch (e) { console.error('m12', e) } }

function makeChequeRowsEditable(tb, R, st) {
  const hr = tb.querySelector('thead tr'); if (hr && !hr.querySelector('.m12h')) hr.insertAdjacentHTML('beforeend', '<th class="m12h"></th>');
    tb.querySelectorAll('tbody tr').forEach((tr, i) => { const x = R[i]; if (!x) return; const td = tr.children; if (td[2]) td[2].innerHTML = `<input class="price m12a" data-m12a="${i}" inputmode="numeric" value="${fa(x.amount)}" aria-label="مبلغ چک ${fa(i + 1)}">`;
      if (td[3]) td[3].innerHTML = `<input class="m12d" data-m12d="${i}" inputmode="numeric" placeholder="۱۴۰۵/۰۹/۰۱" value="${x.due ? esc(jDay(x.due)) : esc(st.L[i].dt || '')}" aria-label="سررسید چک ${fa(i + 1)}">`;
      tr.insertAdjacentHTML('beforeend', `<td><button type="button" class="btn sm ghost m12x" data-m12x="${i}" title="حذف این چک">✕</button></td>`) }) }

// First cheque date, bank, and (not for the consultant) the cheque details block.
function addChequeSheetFields(box) {
  try { if (!$('pc_first')) { const f = $('pcSheet').querySelector('.fields'); if (f) f.insertAdjacentHTML('beforeend', `<label class="f">تاریخ اولین چک<input id="pc_first" inputmode="numeric" placeholder="۱۴۰۵/۰۹/۰۱" value="${esc(PC.first || '')}"></label><label class="f">بانک<select id="pc_bank">${BANKS.map(b => `<option${b === PC.bank ? ' selected' : ''}>${b}</option>`).join('')}</select></label>`) }
    if (!$('fin1PcChq') && ROLE !== 'consultant') box.insertAdjacentHTML('beforebegin', `<div id="fin1PcChq">${chequeKindPayeeHTML('pc', PC)}</div>`) } catch (e) { } }
__onReady(()=>{document.addEventListener('input',e=>{const t=e.target;if(!PC||!t)return;if(t.id==='pc_first'){PC.first=t.value;const pos=t.selectionStart;renderCollectionCheques();try{t.setSelectionRange(pos,pos)}catch(x){}}else if(t.id==='pc_cash')PC.rcash=num(t.value);else if(t.id==='pc_bank'){PC.bank=t.value;CPS.set('bank',t.value)}});
document.addEventListener('change',e=>{const t=e.target;if(PC&&t&&t.id==='pc_bank'){PC.bank=t.value;CPS.set('bank',t.value)}});
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t||!PC)return;
  if(t.id==='pcClose'){$('pcSheet').hidden=true;PC=null;return}
  if(t.id==='pcPrint'){const R=collectionChequeRows(),m=$('pcMsg');if(R.some(x=>!x.due)){m.className='msg err';m.textContent='تاریخ اولین چک را بنویسید.';return}if(!CPS.get('to',SET.clinic||'')){m.className='msg err';m.textContent='یک بار از «چاپ چک» در پرونده‌ی بیمار «در وجه» را تنظیم کنید.';return}printHtmlDocument(chequePrintDocument(R,'طرح درمان '+PC.name));m.className='msg ok';m.textContent=`${fa(R.length)} چک به پرینتر فرستاده شد.`;PC.printed=true;return}
  if(t.id==='pcSave'){const m=$('pcMsg'),R=collectionChequeRows();if(PC.rcash>0&&!PC.via){m.className='msg err';m.textContent='مشخص کنید مبلغ نقد با کدام کارتخوان (یا اسکناس / کارت‌به‌کارت) دریافت شد.';return}if(R.length&&R.some(x=>!x.due)){m.className='msg err';m.textContent='تاریخ اولین چک را بنویسید.';return}
    t.disabled=true;try{let n=0,dn=0;if(PC.rcash>0){const tot=Math.max(1,PC.cashS+PC.cashP),aS=PC.cashP>0?Math.min(PC.rcash,Math.max(0,PC.cashS))/* fix7d B2: surgery first */:PC.rcash,aP=PC.rcash-aS;if(aS>0){const q=await api('payAdd',{id:PC.id,pid:'pc-'+PC.id.slice(0,36)+(PC.again?'-'+PC.k:'')+'-cash-s',pay:{kind:posKind(PC.via),pos:posId(PC.via),acct:PC.via==='xfer'?PC.acct||'':'',part:'s',amount:aS,by:ROLE_LBL[ROLE],note:'نقد روز ثبت نهایی'}});q&&q.dup?dn++:n++}if(aP>0){const q=await api('payAdd',{id:PC.id,pid:'pc-'+PC.id.slice(0,36)+(PC.again?'-'+PC.k:'')+'-cash-p',pay:{kind:posKind(PC.via),pos:posId(PC.via),acct:PC.via==='xfer'?PC.acct||'':'',part:'p',amount:aP,by:ROLE_LBL[ROLE],note:'نقد روز ثبت نهایی (پروتز)'}});q&&q.dup?dn++:n++}}
      for(const x of R){const q=await api('payAdd',{id:PC.id,pid:'cq-'+PC.id.slice(0,36)+'-'+x.part+x.i,pay:{kind:'chq',part:x.part,amount:x.amount,due:x.due,bank:PC.bank||'',ctype:PC.ctype||'',payee:PC.payee||'',by:ROLE_LBL[ROLE],note:'از شرایط پرداخت طرح'}});q&&q.dup?dn++:n++}
      m.className=dn?'msg warn':'msg ok';m.textContent=`${fa(n)} دریافت در پرونده ثبت شد.`+(dn?` ${fa(dn)} مورد قبلاً ثبت شده بود و تکرار نشد.`:'');toast(m.textContent);$('pcSave').disabled=true;if(!R.length){setTimeout(()=>{$('pcSheet').hidden=true;PC=null},800)}}
    catch(err){m.className='msg err';m.textContent=err.message;t.disabled=false}}});});
