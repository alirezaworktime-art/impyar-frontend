/* ---------- arc4: paper file — uncovering and GBR by count, cost of the chosen works by the tariffs, payments only when editing;
   surgery-day treatment lists stay below the header / tiles while scrolling ---------- */
let ARC_UNC=null;
function loadUncoveringPrice(){if(ARC_UNC!==null)return Promise.resolve(ARC_UNC);return api('finCatalog').then(j=>{const s=(j.svc||[]).find(x=>x.active!==0&&/آ?نکاوری/.test(x.name||''));ARC_UNC=s?Number(s.price)||0:0;return ARC_UNC}).catch(()=>{ARC_UNC=0;return 0})}
function paperSurgerySessionCost(c){const P=blankSections(),S=sectionsFromDoc(sectionsToDoc(c.s)),b='ko';SECTIONS.forEach(x=>{S[x.id].price=P[x.id].price;S[x.id].bp={...P[x.id].bp};S[x.id].ip={...P[x.id].ip}});
  const T=totals({s:S,brand:b,pay:{}}),impRow=rowTotals({s:S,brand:b},SEC.imp).brand[b];let imp=0;
  Object.keys(S.imp.sel).filter(k=>S.imp.sel[k]&&isTooth(k)).forEach(k=>{const g=(c.imp[k]&&c.imp[k].g)||b;imp+=num(P.imp.bp[g]||P.imp.bp[b])});
  ['U','L'].forEach(j=>imp+=num(S.imp.jc[j])*num(P.imp.bp[b]));
  const work=T.surg[b]+T.pros-impRow+imp,unc=num(c.uncN)*(ARC_UNC||0);return {work,unc,all:work+unc}}
/* paperSurgeryCostRows: earlier versions replaced by the layer below (dead at run time), folded away */
/* paperSurgeryCostRows layer 1 (was js/core/001-perf1.js) */
function paperSurgeryCostRows(){const A=SURG&&SURG.arc;if(!A)return {rows:[],tot:0};const c=A.ses[0],pv={s:c.s,brand:'ko',pay:{}},rows=[];
  SECTIONS.forEach(x=>{if(!rowUsed(pv,x))return;const m=(A.meta||{})[x.id]||{};rows.push({t:x.t,d:m.dayJ,v:paperTreatmentCost(x.id,c)})});
  const u=A.unc||{};if(num(u.n))rows.push({t:'آنکاوری '+fa(num(u.n))+' عدد'+(ARC_UNC?' × '+fa(ARC_UNC):' (تعرفه‌ی آنکاوری در خدمات حسابداری تعریف نشده)'),d:u.dayJ,v:num(u.n)*(ARC_UNC||0)});
  return {rows,tot:rows.reduce((a,r)=>a+r.v,0)}}
/* updatePaperSurgeryCost: earlier versions replaced by the layer below (dead at run time), folded away */
/* updatePaperSurgeryCost layer 1 (was js/core/001-perf1.js) */
function updatePaperSurgeryCost(){const el=$('arcCost');if(!el||!SURG||!SURG.arc)return;const {rows,tot}=paperSurgeryCostRows();
  el.innerHTML=`<h3>هزینه‌ی کل بیمار (بر اساس تعرفه‌ها و کارهای انتخاب‌شده)</h3>${rows.length?`<table class="arcct"><tbody>${rows.map(r=>`<tr><td>${esc(r.t)}${r.d?' · '+esc(faD(r.d)):''}</td><td>${fa(r.v)}</td></tr>`).join('')}</tbody><tfoot><tr><td>جمع کل</td><td>${fa(tot)} تومان</td></tr></tfoot></table>`:'<p class="note">هنوز کاری علامت نخورده.</p>'}
  <p class="note">${FXA&&FXA.id?'پرداخت‌ها را پایین همین صفحه یا در «مالی بیماران» اصلاح کنید.':'پرداخت‌های بیمار را بعد از ثبت، در «مالی بیماران» یا با «ویرایش» همین پرونده وارد کنید.'}</p>`}



__onReady(()=>{['click','change','input'].forEach(ev=>document.addEventListener(ev,e=>{if(SURG&&SURG.arc&&e.target.closest&&e.target.closest('#viewSurg,#impSheet'))setTimeout(()=>{if(e.target.id==='arc_unc'){const A=SURG.arc,c=A.ses[A.cur];if(c)c.uncN=Math.min(40,num(toEn(e.target.value)))}updatePaperSurgeryCost()},0)}));});
