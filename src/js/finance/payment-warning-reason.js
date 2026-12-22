Object.assign(PAY_K,{arc:'پرداخت قبلی (پرونده‌ی کاغذی)'});try{Object.assign(PAYM,{arc:'پرداخت قبلی'});Object.assign(MRPK,{arc:'قبلی'})}catch(e){}

/* ---------- fx3: payment warning with a reason · collection tasks · consultant price quote · photos (camera / gallery / scanner, before–after) ---------- */
/* ---- 1. payment warning: the server asks for a reason; the call is repeated with it ---- */
const FX3SL={surg:'ارجاع به جراحی',dis:'ترخیص',deliv:'تحویل پروتز'};
function askPaymentWarningReason(short,step,msg){return new Promise(res=>{const s=openHtmlSheet('fx3AckSheet',`<h3>⚠ پرداخت بیمار کامل نیست</h3>
  <p><b>${esc(FX3SL[step]||'')}</b>: ${esc(msg)}${short?` <b>${fa(short)} تومان</b> طبق قرار پرداخت هنوز دریافت یا با چک تعهد نشده.`:''}</p>
  <p class="note">اگر با وجود این ادامه می‌دهید، دلیل را بنویسید. دلیل و نام شما در تاریخچه‌ی پرونده ثبت می‌شود و برای پذیرش کار «وصول مانده» ساخته می‌شود.</p>
  <label class="f">دلیل ادامه (الزامی)<textarea id="fx3AckR" rows="3" maxlength="300" placeholder="مثلاً: بیمار فردا مانده را واریز می‌کند؛ هماهنگ با مدیر"></textarea></label><div class="msg" id="fx3AckM"></div>
  <div class="btns"><button class="btn" type="button" id="fx3AckGo" style="flex:1">ثبت دلیل و ادامه</button><button class="btn ghost" type="button" id="fx3AckNo">انصراف</button></div>`);
  const done=v=>{s.hidden=true;res(v)};$('fx3AckGo').onclick=()=>{const v=$('fx3AckR').value.trim();if(v.length<3){$('fx3AckM').className='msg err';$('fx3AckM').textContent='دلیل را بنویسید.';return}done(v)};$('fx3AckNo').onclick=()=>done('');setTimeout(()=>{try{$('fx3AckR').focus()}catch(e){}},60)})}
/* api layer 2: folded into api (js/core/001-perf1.js) */
Object.assign(TLBL,{collect:['وصول مانده‌ی پرداخت','درمان با پرداخت ناقص ادامه یافت یا تسویه به بعد موکول شد؛ تماس بگیرید و مانده را وصول کنید.'],paylost:['تعیین تکلیف پرداختی بیمار انصرافی','بیمار انصراف داده ولی پول یا چک داده است؛ با مشاور و حسابداری درباره‌ی استرداد یا برگرداندن چک‌ها تصمیم بگیرید.']});
Object.assign(TGRP,{collect:'fl',paylost:'fl'});
/* daily form: part (surgery / prosthesis) and card reader of each payment */
function paymentExtraFieldsHTML(p,i){const L=(POSL||[]).filter(x=>Number(x.active));if(!POSL)loadCardReaders().then(()=>{try{renderInvoiceForm()}catch(e){}});
  return `<label class="f">بخش<select data-fip="part" data-i="${i}"><option value="s"${(p.part||'s')==='s'?' selected':''}>جراحی</option><option value="p"${p.part==='p'?' selected':''}>پروتز</option></select></label>${p.kind==='card'&&L.length?`<label class="f">کارتخوان<select data-fip="pos" data-i="${i}"><option value="">انتخاب کنید</option>${L.map(x=>`<option value="${esc(x.id)}"${p.pos===x.id?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label>`:''}`}
