/* payments */
function patientPaymentTotals(j){
  // the server's balance, when it sends one, is the only source
  if(j&&j.bal&&typeof j.bal==='object'){const b=j.bal;return {total:b.total,got:b.paid,wait:b.wait,bounce:b.bounce,rest:b.rest,credit:b.credit,rfOpen:b.rfOpen,waived:b.waived}}
  const P=j.pays||[],sg=j.surg||{},sum=f=>P.filter(f).reduce((a,p)=>a+(Number(p.amount)||0),0);
  const total=(Number(j.total)||0)+(j.settle&&sg.diff?Number(sg.diff):0),got=sum(p=>p.st==='ok')-(j.refunds||[]).filter(x=>x.st==='paid').reduce((a,x)=>a+(Number(x.amount)||0),0),wait=sum(p=>p.kind==='chq'&&p.st==='wait'),bounce=sum(p=>p.st==='bounce');return {total,got,wait,bounce,rest:total-got-wait}
}
function suggestedPatientPayments(r){const out=[];try{const pv=getPlanView(r,1),T=totals(pv),b=effBrand(r),S=T.surg[b],P=T.pros;
  if(S){const n=r.pay.opt==='1'?num(r.pay.n1)||1:1,x=splitPay(S,fracS(r),n);out.push(['cash','s',isCashDiscountOn(r)?S-discAmt(r,S):x.c,isCashDiscountOn(r)?'نقد جراحی با تخفیف':'پیش‌پرداخت نقد جراحی']);if(x.rest)out.push(['chq','s',x.per,n>1?'هر چک جراحی':'چک جراحی'])}
  if(P){const n=num(r.pay.n3)||1,x=splitPay(P,fracP(r),n);out.push(['cash','p',isCashDiscountOn(r)?P-(discAmt(r,S+P)-discAmt(r,S)):x.c,isCashDiscountOn(r)?'نقد پروتز با تخفیف':'پیش‌پرداخت نقد پروتز']);if(x.rest)out.push(['chq','p',x.per,n>1?'هر چک پروتز':'چک پروتز'])}}catch(e){}return out.filter(s=>s[2]>0)}
let PYF={kind:'cash',part:'s'};
/* the payments tab of a patient file: totals, terms, payments, refunds, buttons and the new-payment form */
function filePaymentsTabHtml(j,r){const N=patientPaymentTotals(j),P=(j.pays||[]).filter(p=>p.st!=='del'),ed=ROLE==='consultant'||ROLE==='accountant'||ROLE==='staff',td=tDay();let pt={};try{pt=payText(getPlanView(r,1),effBrand(r))}catch(e){}
  const k=(l,v,c)=>`<div class="kpi mini${c?' '+c:''}"><b>${fa(v)}<small class="cur">تومان</small></b><span>${l}</span></div>`;
  let dsc=0;try{const T0=totals(getPlanView(r,1)),gross=(r.brand==='ref'?Math.min(...BRANDS.map(b=>T0.surg[b.k])):T0.surg[r.brand])+T0.pros;dsc=discAmt(r,gross)}catch(e){}
  let h=`<div class="paysum">${k(dsc?'مبلغ کل طرح (پس از تخفیف)':'مبلغ کل طرح',N.total)}${dsc?k('تخفیف نقدی '+fa(cashDiscountPercent(r))+'٪',dsc):''}${k('دریافت‌شده',N.got)}${k('چک در جریان',N.wait)}${k('مانده',Math.max(0,N.rest),N.rest>0?'warn':'')}</div>`;
  if(N.bounce)h+=`<div class="banner">چک برگشتی: ${money(N.bounce)}</div>`;if(N.rest<0)h+=`<div class="banner info">بیمار ${money(-N.rest)} بستانکار است (دریافتی‌ها بیشتر از مبلغ نهایی طرح).</div>`;
  if(pt.surg||pt.pros)h+=`<p class="note">شرایط پرداخت طرح: ${pt.surg?'جراحی — '+esc(pt.surg):''}${pt.pros?'<br>پروتز — '+esc(pt.pros):''}</p>`;
  h+=P.length?P.map(p=>paymentRowHTML(p,ed,td)).join(''):'<div class="empty">هنوز پرداختی ثبت نشده.</div>';
  (j.refunds||[]).forEach(x=>{h+=refundRowHTML(x)});
  if(ed&&P.some(p=>p.kind==='chq'))h+=`<div class="btns"><button class="btn sm ghost" type="button" data-chqr>🖨 چاپ رسید چک‌های بیمار</button><button class="btn sm ghost" type="button" data-chqp="">🖨 چاپ چک تازه</button></div>`;
  if((ROLE==='consultant'||ROLE==='staff')&&(r.status==='confirmed'||r.status==='modified')&&N.rest>0)h+=`<div class="btns"><button class="btn sm main" type="button" data-p4rest="${esc(j.id||r.id||'')}">${ROLE==='staff'?'تعیین تکلیف مالی':'دریافت مانده‌ی نقد و چک‌ها'}</button></div>`;
  h+=`<div class="btns"><button class="btn sm" type="button" data-chqplan="1">🖨 چک‌های این بیمار (مبلغ و تاریخ خودکار)</button></div>`;
  if(ed)h+=newPaymentForm(r,N);
  try{h=wrapPaymentEntryBox(h,j,r)}catch(e){console.error('ux6 pay',e)}
  try { if ((ROLE === 'consultant' || ROLE === 'manager') && r && (r.status === 'confirmed' || r.status === 'modified') && patientPaymentTotals(j).rest > 0) h += `<div class="btns pl10al"><button class="btn sm ghost" type="button" data-pl10allow="${esc(j.id || r.id || '')}">اجازه‌ی ارجاع به جراح بدون تسویه…</button></div>` } catch (e) { }
  try { const id = (j && j.id) || (r && r.id); if (id && M12[id]) h = `<div class="banner warn m12b">${chequeMismatchPillHtml(M12[id])} جمع چک‌ها و پرداخت‌ها با مبلغ طرح یکی نیست؛ تا تسویه این پیام می‌ماند.</div>` + h } catch (e) { }
  return h}
function paymentRowHTML(p,ed,td){const s=PAY_ST[p.st]||['',p.st],late=p.kind==='chq'&&p.st==='wait'&&p.due&&p.due<td;
    return `<div class="prow"><div><span class="amt">${fa(p.amount)}</span> <span class="note">${PAY_K[p.kind]||p.kind}${p.part?' · '+(p.part==='s'?'پارت جراحی':'پارت پروتز'):''}</span>
      <div class="meta">${p.kind==='chq'?`سررسید <span class="${late?'late':''}">${esc(jDay(p.due))}</span>${p.no?' · شماره '+esc(faD(p.no)):''}${p.bank?' · '+esc(p.bank):''}`:'ثبت '+esc(formatJalaliDate(p.at))+(p.pos?' · کارتخوان '+esc(posName(p.pos)||'؟'):'')}${p.note?' · '+esc(p.note):''}</div></div>
      <div class="acts"><span class="pill ${s[0]}">${s[1]}${late?' (گذشته)':''}</span>${ed&&p.kind==='chq'&&p.st!=='ok'?`<button class="btn sm" type="button" data-pyst="ok" data-pid="${esc(p.id)}">وصول شد</button>`:''}${ed&&p.kind==='chq'&&p.st==='wait'?`<button class="btn sm ghost" type="button" data-pyst="bounce" data-pid="${esc(p.id)}">برگشت خورد</button>`:''}${ed&&p.kind==='chq'?`<button class="btn sm ghost" type="button" data-chqp="${esc(p.id)}">🖨 چاپ چک</button>`:''}${ed?`<button class="btn sm ghost danger" type="button" data-pyst="del" data-pid="${esc(p.id)}">حذف</button>`:''}</div></div>`}
function refundRowHTML(x){return `<div class="prow"><div><span class="amt">${fa(x.amount)}</span> <span class="note">استرداد به بیمار</span><div class="meta">${x.st==='paid'?'پرداخت شد '+esc(formatJalaliDateTime(x.paidAt))+' · '+(RF_M[x.method]||'')+(x.paidBy?' · '+esc(x.paidBy):''):'ثبت '+esc(formatJalaliDateTime(x.at))+(x.by?' · '+esc(x.by):'')}${x.note?' · '+esc(x.note):''}</div></div><div class="acts">${x.st==='paid'?'<span class="pill done">پرداخت شد</span>':(ROLE==='consultant'||ROLE==='accountant')?rfBtns(x.id):'<span class="pill wait">در انتظار پرداخت</span>'}</div></div>`}
/* new payment + the instalment helper; the payment date may be in the past (then it is not in today's cash) */
function newPaymentForm(r,N){const sug=suggestedPatientPayments(r),td=tDay();
    const fields=`<div class="payform"><b>ثبت پرداخت تازه</b>
      ${sug.length?`<div class="chips">${sug.map(s=>`<button type="button" class="chip" data-pysug="${s[0]}|${s[1]}|${s[2]}">${s[3]}: ${fa(s[2])}</button>`).join('')}</div>`:''}
      <div class="seg" role="group" aria-label="نوع پرداخت">${Object.keys(PAY_K).map(x=>`<button type="button" data-pyk="${x}" aria-pressed="${PYF.kind===x}">${PAY_K[x]}</button>`).join('')}</div>
      ${PYF.kind==='card'?`<div class="f"><span>کدام کارتخوان؟</span>${cardReaderChips('pypos',PYF.pos,{})}</div>`+transferAccountChoiceHTML('pyacct',PYF.pos==='xfer',PYF.acct):''}
      <div class="seg" role="group" aria-label="بابت">${[['s','پارت جراحی'],['p','پارت پروتز'],['','سایر']].map(([x,l])=>`<button type="button" data-pyp="${x}" aria-pressed="${PYF.part===x}">${l}</button>`).join('')}</div>
      <div class="fields"><label class="f">مبلغ (تومان)<input id="py_amount" class="price" inputmode="numeric" value="${esc(PYF.amount||'')}"></label><label class="f">توضیح<input id="py_note" value="${esc(PYF.note||'')}"></label></div>
      <div id="pyChq" ${PYF.kind==='chq'?'':'hidden'}><div class="fields"><label class="f">تاریخ سررسید (شمسی)<input id="py_due" inputmode="numeric" placeholder="۱۴۰۵/۰۹/۱۵" value="${esc(PYF.due||'')}"><small class="dhint" id="py_dueH"></small></label><label class="f">شماره چک<input id="py_no" inputmode="numeric" value="${esc(PYF.no||'')}"></label><label class="f">بانک<input id="py_bank" value="${esc(PYF.bank||'')}"></label></div><div class="fields"><label class="f">جایگزین چک شماره‌ی … (فقط برای چک برگشتی یا تعویض‌شده)<input id="py_repl" inputmode="numeric" value="${esc(PYF.repl||'')}"></label></div>
        ${chequeKindPayeeHTML('py',PYF)}<div class="chips">${[1,2,3,4,5,6].map(n=>`<button type="button" class="chip" data-pydq="${mAdd(td,n)}">${fa(n)} ماه بعد</button>`).join('')}</div></div>
      `;
  const end=`<div class="msg" id="pyMsg"></div><div class="btns"><button class="btn" type="button" id="pyAdd">ثبت پرداخت</button></div></div>`;
  const instalments=installmentFormHtml(Math.max(0,N.rest-N.wait));
  const day=`<div class="fields"><label class="f">تاریخ پرداخت<input id="py_day" data-jd="1" placeholder="${esc(jDay(tDay()))}" value="${esc(A6PDV||jDay(tDay()))}" autocomplete="off"><small class="dhint">امروز = صندوق امروز. تاریخ گذشته = پرداخت قبلی (در صندوق امروز نمی‌آید).</small></label></div>`;
  return fields+day+end+instalments}
