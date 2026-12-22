/* the «count × price = sum» text under every row of the plan form */
function showRowSums(pv){
  SECTIONS.forEach(x=>{const el=document.getElementById('calc_'+x.id);if(!el)return;const s=pv.s[x.id],q=qty(s,x);try{el.closest('.card').classList.toggle('used',!!rowUsed({s:pv.s,brand:'ko',pay:{}},x))}catch(e){}
    if(x.price==='unit'&&q)el.innerHTML=`${fa(q)} ${x.kind==='quad'?'Q':'واحد'} × ${fa(num(s.price))} = <b>${fa(q*num(s.price))}</b>`;
    else if(x.price==='aox'){}
    else if((x.price==='brandUnit'||x.price==='implantBrand')&&q){const rt=rowTotals(pv,x),t=rt.brand;el.innerHTML=`${fa(q)} ${x.price==='implantBrand'?'پایه':'واحد'} · `+BRANDS.map(b=>`${b.n} <b>${fa(t[b.k])}</b>`).join(' · ')+(rt.pros?`<br>روکش روی پایه‌ها (پارت پروتز): ${fa(q)} × ${fa(num(pv.s.crw.price))} = <b>${fa(rt.pros)}</b>`:'')}
    else if(x.kind==='teeth')el.textContent=q?`${fa(q)} واحد`:'';else el.textContent='';
    if(x.price==='aox'){const t=rowTotals(pv,x),L=!!s.isel['t:long'],e3=document.getElementById('pcalc_'+x.id),j=chipSel(s);
      if(L){el.innerHTML='';if(e3)e3.innerHTML=(t.flat||t.pros)?`پایه‌ها <b>${fa(t.flat)}</b> · پروتز <b>${fa(t.pros||0)}</b>`:(q||j?'قیمت لانگ را بنویسید.':'')}
      else{el.innerHTML=q?['U','L'].map(j=>aoxMixTxt(s,j)).filter(Boolean).join(' | ')+` = <b>${fa(t.flat)}</b>`:'';if(e3)e3.innerHTML=j?`پروتز: ${fa(q)} پایه × ${fa(num(s.price))} = <b>${fa(t.pros)}</b>`:''}}
    else if(x.prosJaw){const e3=document.getElementById('pcalc_'+x.id),j=chipSel(s);if(e3)e3.innerHTML=j?`پروتز: ${fa(j)} فک × ${fa(num(s.price))} = <b>${fa(j*num(s.price))}</b>`:''}
    if(x.base){const e4=document.getElementById('bcalc_'+x.id),bq=teethQty(s,x);if(e4)e4.innerHTML=bq?`${fa(bq)} واحد × ${fa(num(s.price))} = <b>${fa(bq*num(s.price))}</b>`:''}
    (x.items||[]).forEach(it=>{const e2=document.getElementById(`icalc_${x.id}_${it.k}`);if(!e2)return;if(regP(x,it)){const P=RQD.filter(q=>itemQ(s,it,q));e2.innerHTML=P.length?P.map(q=>`${q}: ${fa(itemQ(s,it,q))} × ${fa(qPrice(s,it,q))}`).join(' · ')+` = <b>${fa(itemCost(x,s,it))}</b>`:'';return}const iq=itemQty(s,it),u=num(s.ip[it.k]);e2.innerHTML=iq?`${fa(iq)} × ${fa(u)} = <b>${fa(iq*u)}</b>`:''})});}

/* the totals card, the bottom bar and the payment texts */
function showPlanTotals(pv){
    const T=totals(pv),b=F.brand,REF=b==='ref',bn=REF?'ارجاع به مشاور':BRANDS.find(x=>x.k===b).n,mn=Math.min(...BRANDS.map(x=>T.surg[x.k])),mx=Math.max(...BRANDS.map(x=>T.surg[x.k])),rng=(a,c)=>a===c?fa(a):fa(a)+' تا '+fa(c);
    document.getElementById('totTitle').textContent=CUR>=2?'جمع کل طرح '+fa(CUR):'جمع کل درمان';
    const NB=needBrand(F);document.querySelector('#totalsCard .note').hidden=!NB;
    document.getElementById('brandTotals').innerHTML=!NB?`<div class="tot ref" style="cursor:default"><small>جمع کل</small><b>${fa(mn+T.pros)}</b><small>نقد: ${fa(cashFor(pv,mn,T.pros))} · برای این طرح انتخاب برند لازم نیست</small></div>`:BRANDS.map(x=>`<button type="button" class="tot" data-brand="${x.k}" aria-pressed="${x.k===b}"><small>${x.n}</small><b>${fa(T.surg[x.k]+T.pros)}</b><small>نقد: ${fa(cashFor(pv,T.surg[x.k],T.pros))}</small></button>`).join('')+`<button type="button" class="tot ref" data-brand="ref" aria-pressed="${REF}"><small>انتخاب برند</small><b>ارجاع به مشاور</b><small>مشاور برند را انتخاب می‌کند</small></button>`;
    const bn2=NB?' · '+bn:'';
    document.getElementById('t_surg').textContent=(REF?rng(mn,mx):fa(T.surg[b]))+bn2;
    document.getElementById('t_pros').textContent=fa(T.pros);
    document.getElementById('t_all').textContent=REF?rng(mn+T.pros,mx+T.pros):fa(T.surg[b]+T.pros);
    document.getElementById('barTotal').textContent=(REF?rng(mn+T.pros,mx+T.pros):fa(T.surg[b]+T.pros))+' تومان';
    document.getElementById('barLbl').textContent=(CUR>=2?'طرح '+fa(CUR)+' · ':'')+'جمع کل'+bn2;
    const pt=payText(pv);document.getElementById('paySurg').textContent=pt.surg;document.getElementById('payPros').textContent=pt.pros}

function showPayOptionFields(p){
  document.querySelectorAll('#payOpt .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.opt===p.opt));$('p_cs').placeholder=fa(p.opt==='1'?30:50);
  document.getElementById('lblN1').hidden=p.opt!=='1';document.getElementById('lblM2').hidden=p.opt!=='2'}

/* «فقط روکش» on a tooth that gets an implant in the same plan is not charged twice: say so under the crown row */
function showCrownSumWithoutImplantTeeth(){
  if(SURG)return;
  const pv={s:getActiveSections()},d=duplicateCrownTeeth(pv),el=document.getElementById('calc_crw');
  if(!el||!d.length)return;
  const s=pv.s.crw,q=qty(s,SEC.crw),n=Math.max(0,q-d.length),u=num(s.price);
  el.innerHTML=(n?`${fa(n)} واحد × ${fa(u)} = <b>${fa(n*u)}</b><br>`:'')+`<span class="note">${esc(toothTxt(d))}: ایمپلنت همین طرح است و روکشش در «پایه ایمپلنت» حساب شده؛ دوباره حساب نشد.</span>`}

/* keep the amounts of the general discount and of the surgical guide in the plan's payment data */
function storeDiscountAndGuideAmounts(){
  if(!F||!F.pay)return;
  const T=totals({s:getActiveSections(),brand:F.brand,pay:F.pay});
  F.pay.gdAmt=T.gd?String(T.gd.d):'';F.pay.gdS=T.gd?String(T.gd.dS):'';F.pay.gdP=T.gd?String(T.gd.dP):'';
  F.pay.sgdAmt=T.sgd?String(T.sgd.amt):''}

/* implant rows: the uncover cost that is inside the row's sum */
function showUncoverNotes(){
  if(SURG||!F)return;
  M11_UX.forEach(id=>{
    const el=document.getElementById('calc_'+id);if(!el)return;
    el.querySelectorAll('.m11unc').forEach(z=>z.remove());
    const t=formatImplantUncoverCost({s:getActiveSections(),pay:F.pay},SEC[id]);
    if(t)el.insertAdjacentHTML('beforeend',`<div class="m11unc">${esc(t)}</div>`)})}

/* after every change of the plan form: sums, totals, payment part and the local draft */
function recalc(){
  try{if(F&&F.h)markRecordImplantOnly(F)}catch(e){}
  if(SURG)setTimeout(updateNeededTeeth,0);
  const pv={s:getActiveSections(),brand:F.brand,pay:F.pay};
  showRowSums(pv);
  if(!(CUR===2&&F.alt.mode==='text'))showPlanTotals(pv);
  try{cashNoteRender()}catch(e){}
  showPayOptionFields(F.pay);
  try{localStorage.setItem('implantPlanDraft',JSON.stringify(F))}catch(e){}
  try{showCrownSumWithoutImplantTeeth()}catch(e){}
  try{if(document.body.classList.contains('ux2cf'))syncPlanFormFold()}catch(e){}
  try{updatePlanCalcLines()}catch(e){}
  try{updatePlanPaymentMode()}catch(e){}
  try{updateOtherClinicTreatmentSums()}catch(e){}
  try{updatePaymentTermsCard()}catch(e){}
  try{storeDiscountAndGuideAmounts();renderPlanDiscountRows();refreshPlanDiscountGuide()}catch(e){}
  updateBrandPriceSums();
  applyImplantOnlyMode();
  try{updateBrandReferralCard()}catch(e){}
  try{lockBrandsForFullArch();updateUnselectedTreatments(false);showUncoverNotes()}catch(e){}}
