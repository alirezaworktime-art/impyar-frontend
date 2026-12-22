/* show (ttl1 login clean): folded into show (js/core/001-perf1.js) */


/* ---------- arc5: paper file — each treatment carries its own date and performer (surgeon for implant / All on X / overdenture /
   subperiosteal, the doctor who did it for the rest); uncovering is a treatment in the left list (count, date, doctor); implants are
   priced by the brand picked for each tooth (JD → Italian, Avita → Iranian, Straumann → Swiss, any other → Korean); no tariff lines
   under the tables. On save the works are grouped into one surgery session per date (and surgeon). ---------- */
const arcG=b=>{b=String(b||'');return /root|روت/i.test(b)?'rt':/jd/i.test(b)?'it':/avita|اویتا|آویتا/i.test(b)?'ir':/stra?uman|اشترومن|استرومن/i.test(b)?'sw':'ko'};
const ARCU='__unc';
function paperTreatmentMeta(id){const A=SURG.arc;A.meta=A.meta||{};if(!A.meta[id])A.meta[id]=Object.assign({dayJ:'',by:'',asst:''},A.last||{});return A.meta[id]}
function paperTreatmentHeadHTML(x){const m=paperTreatmentMeta(x.id),solo=SOLO.includes(x.id);
  const who=solo?`<input class="arcsb" data-arcsb="${x.id}" list="dlSgDoc" placeholder="جراح *" value="${esc(m.by||'')}" aria-label="جراح ${esc(x.t)}">`
    :`<select class="sgas" data-arcsa="${x.id}" aria-label="پزشک انجام‌دهنده ${esc(x.t)}"><option value="">پزشک انجام‌دهنده *</option>${ASSTS().map(n=>`<option value="${esc(n)}"${n===m.asst?' selected':''}>${esc(n)}</option>`).join('')}</select>`;
  return `<span class="arcsh"><input class="arcsd" data-arcsd="${x.id}" placeholder="۱۴۰۲/۰۳/۱۵" value="${esc(m.dayJ||'')}" aria-label="تاریخ ${esc(x.t)}" autocomplete="off">${who}</span>`}

function paperUncoveringCardHTML(){const u=SURG.arc.unc||(SURG.arc.unc={n:'',dayJ:'',by:''});
  return `<section class="card" data-sec="${ARCU}"><h2><span class="h2t">آنکاوری</span><span class="arcsh"><input class="arcsd" data-arcud placeholder="۱۴۰۲/۰۳/۱۵" value="${esc(u.dayJ||'')}" aria-label="تاریخ آنکاوری" autocomplete="off"><input class="arcsb" data-arcub list="dlSgDoc" placeholder="پزشک *" value="${esc(u.by||'')}" aria-label="پزشک آنکاوری"></span></h2>
    <label class="f" style="max-width:220px">تعداد آنکاوری<input data-arcun inputmode="numeric" placeholder="۰" value="${u.n?esc(faD(String(u.n))):''}"></label></section>`}
/* renderSurgeryDay (the «آنکاوری» card): folded into renderSurgeryDay */
/* one working set of all treatments; older paper files (several sessions) are merged, each treatment keeps its session's date */
function mergePaperSurgerySessions(L){const M=blankSections(),meta={};let unc=null;
  L.forEach(c=>{const pv={s:c.s,brand:'ko',pay:{}};SECTIONS.forEach(x=>{if(!rowUsed(pv,x))return;const a=c.s[x.id],t=M[x.id];
      Object.keys(a.sel).forEach(k=>{if(a.sel[k])t.sel[k]=true});Object.keys(a.isel||{}).forEach(k=>{if(a.isel[k])t.isel[k]=true});Object.keys(a.icnt||{}).forEach(k=>{t.icnt[k]=String(num(t.icnt[k])+num(a.icnt[k]))});
      if(num(a.cnt))t.cnt=String(num(t.cnt)+num(a.cnt));['U','L'].forEach(j=>{if(num(a.jc[j]))t.jc[j]=String(num(t.jc[j])+num(a.jc[j]))});if(a.text)t.text=[t.text,a.text].filter(Boolean).join(' · ');
      meta[x.id]={dayJ:c.dayJ,by:SOLO.includes(x.id)?c.by:'',asst:SOLO.includes(x.id)?'':((c.sa||{})[x.id]||c.asst||c.by||'')}});
    if(num(c.uncN))unc={n:num(c.uncN)+(unc?num(unc.n):0),dayJ:c.dayJ,by:c.by}});
  const imp={};L.forEach(c=>Object.assign(imp,c.imp||{}));return {s:M,imp,meta,unc}}

/* remembers the last date / doctor so the next treatment starts with them */
function updatePaperTreatmentMeta(e){const t=e.target,d=t.dataset;if(!SURG||!SURG.arc)return;const A=SURG.arc;A.last=A.last||{};
  if(d.arcsd){paperTreatmentMeta(d.arcsd).dayJ=t.value.trim();A.last.dayJ=t.value.trim()}
  else if(d.arcsb){paperTreatmentMeta(d.arcsb).by=t.value.trim();A.last.by=t.value.trim()}
  else if(d.arcsa){paperTreatmentMeta(d.arcsa).asst=t.value;A.last.asst=t.value}
  else if(d.arcud!==undefined){A.unc.dayJ=t.value.trim();A.last.dayJ=A.unc.dayJ}
  else if(d.arcub!==undefined){A.unc.by=t.value.trim()}
  else if(d.arcun!==undefined){A.unc.n=Math.min(40,num(toEn(t.value)));try{renderSurgeryPicker()}catch(x){}}
  else return;updatePaperSurgeryCost()}
__onReady(()=>{document.addEventListener('input',updatePaperTreatmentMeta);document.addEventListener('change',updatePaperTreatmentMeta);});
/* cost: each treatment by its tariff, each implant by its own brand's tariff, uncovering by the accounting service */
function paperTreatmentCost(id,c){const P=blankSections(),S=blankSections(),src=c.s[id],t=S[id];
  Object.assign(t,JSON.parse(JSON.stringify(src)),{price:P[id].price,bp:{...P[id].bp},ip:{...P[id].ip}});
  if(IMPSECS.includes(id)&&id==='imp'){let v=0;Object.keys(t.sel).filter(k=>t.sel[k]&&isTooth(k)).forEach(k=>{const g=arcG((c.imp[k]||{}).b);v+=num(P.imp.bp[g]||P.imp.bp.ko)});['U','L'].forEach(j=>v+=num(t.jc[j])*num(P.imp.bp.ko));return v}
  const b=id==='aox'?'it':(()=>{const k=Object.keys(t.sel).find(k=>t.sel[k]&&isTooth(k)&&c.imp[k]&&c.imp[k].b);return k?arcG(c.imp[k].b):'ko'})();
  const T=totals({s:S,brand:b,pay:{}});return T.surg[b]+T.pros}


/* save: one session per date (and surgeon) */


/* ttl2: the tiles strip has a display rule that beat its «hidden» attribute, so it stayed on the sign-in page after «خروج» */
/* show (ttl2): folded into show (js/core/001-perf1.js) */
__onReady(()=>{try{if(!ROLE||!$('viewLogin').hidden)document.body.classList.add('ttlout')}catch(e){}});

