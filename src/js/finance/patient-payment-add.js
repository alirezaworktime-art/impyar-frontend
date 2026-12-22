function readPaymentForm(){const g=id=>($(id)||{}).value;['amount','note','due','no','bank','repl'].forEach(k=>{const v=g('py_'+k);if(v!==undefined)PYF[k]=v})}
function showPaymentDueHint(){const v=$('py_due').value.trim(),iso=parseJalaliDate(v),h=$('py_dueH');h.className='dhint'+(v&&!iso?' bad':'');h.textContent=v?(iso?dayHint(iso):'تاریخ را به شکل ۱۴۰۵/۰۹/۱۵ بنویسید.'):''}
/* save a new payment (cash, card, cheque) of the open patient file */
async function addPatientPayment(t){
  const i=$('py_amount');if(i&&isInvalidAmountInput(i)){markAmountInputValidity(i,true);const m=$('pyMsg');if(m){m.className='msg err';m.textContent=FX7_AMT_MSG}return}
  readPaymentForm();const m=$('pyMsg'),amount=num(PYF.amount);if(!amount){m.className='msg err';m.textContent='مبلغ را وارد کنید.';return}
  const due=PYF.kind==='chq'?parseJalaliDate(PYF.due||''):'';if(PYF.kind==='chq'&&!due){m.className='msg err';m.textContent='تاریخ سررسید چک را درست وارد کنید.';return}
  if(PYF.kind==='card'&&!PYF.pos){m.className='msg err';m.textContent='کارتخوان (یا کارت‌به‌کارت) را انتخاب کنید.';return}if(PYF.kind==='card'&&PYF.pos==='xfer'&&!PYF.acct){m.className='msg err';m.textContent='حساب مقصد کارت‌به‌کارت را انتخاب کنید.';return}if(PYF.kind==='chq'&&(!PYF.ctype||!PYF.payee)){m.className='msg err';m.textContent='نوع چک (صیادی / دیجیتال) و «در وجه» را انتخاب کنید.';return}
  t.disabled=true;if(!t.dataset.sid)t.dataset.sid=uuid();
  try{await api('payAdd',{id:PF.id,pay:{kind:PYF.kind,part:PYF.part,amount,due,no:PYF.no||'',bank:PYF.bank||'',note:((PYF.kind==='chq'&&(PYF.repl||'').trim())?'جایگزین چک شماره‌ی '+faD((PYF.repl||'').trim())+(PYF.note?' — ':''):'')+(PYF.note||''),pos:PYF.kind==='card'?posId(PYF.pos):'',acct:PYF.kind==='card'&&PYF.pos==='xfer'?PYF.acct||'':'',ctype:PYF.kind==='chq'?PYF.ctype||'':'',payee:PYF.kind==='chq'?PYF.payee||'':''},sendId:t.dataset.sid});delete t.dataset.sid;
    toast(`${PAY_K[PYF.kind]} ${fa(amount)} تومان ثبت شد.`);PYF={kind:PYF.kind,part:PYF.part,bank:PYF.kind==='chq'?PYF.bank:'',ctype:PYF.kind==='chq'?PYF.ctype:'',payee:PYF.kind==='chq'?PYF.payee:''};refreshPatientFile();pollQueue(true)}
  catch(e){m.className='msg err';m.textContent=e.message;t.disabled=false}}
