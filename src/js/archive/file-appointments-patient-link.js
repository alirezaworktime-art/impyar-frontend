/* appointments in the file */
function fileAppointmentsTabHtml(j){const A=(j.appts||[]).slice().sort((a,b)=>(b.day+b.time).localeCompare(a.day+a.time)),td=tDay(),C=a=>appointmentCardHtml(a,{date:1,nofile:1});
  const part=(L,ttl,g,bk,bl)=>{const up=L.filter(a=>a.day>=td&&a.st==='set').reverse(),past=L.filter(a=>!(a.day>=td&&a.st==='set'));if(!L.length&&!bk)return '';
    return `<h3 class="pf-h"><span class="kdot k-${g}"></span>${ttl}</h3>`+(bk&&canAppt()?`<div class="btns"><button class="btn sm ghost" type="button" data-book="${bk}">${bl}</button></div>`:'')+
      (up.length?up.map(C).join(''):'<div class="empty">نوبت آینده‌ای ثبت نشده.</div>')+(past.length?`<div class="note" style="margin:8px 0 4px">گذشته</div>`+past.map(C).join(''):'')};
  return part(A.filter(a=>apG(a.kind)==='sg'),'نوبت‌های جراحی','sg','surg','+ نوبت جراحی تازه')+part(A.filter(a=>apG(a.kind)==='pr'),'نوبت‌های پروتز','pr','impr','+ نوبت پروتز تازه')+part(A.filter(a=>!apG(a.kind)),'سایر نوبت‌ها','ot','','')}
function bookFromFile(kind){const j=PF.j||{},h=((j.data||{}).h)||{};openAppointmentForm({plan:PF.id,name:h.name||'',phone:h.phone||'',kind:kind||'surg',lock:1,grp:kind?'':'all'})}

/* ---------- patient link ---------- */
let PL=null;
function patientLinkSnapshot(r){const pv=getPlanView(r,1),T=totals(pv),b=effBrand(r),bn=needBrand(r)?(BRANDS.find(x=>x.k===b)||{}).n:'';let pt={};try{pt=payText(pv,b)}catch(e){}
  return {lines:describeUsedSections(r.s).map(l=>({t:l.t,d:l.d})),total:T.surg[b]+T.pros,surg:T.surg[b],pros:T.pros,brand:bn,pay:pt,doc:r.h.doc||''}}
const linkUrl=tok=>(CF_URL||(location.origin+'/'))+'p#'+tok;
async function openPatientLink(renew){if(!PF)return;const m=$('plMsg');$('plSheet').hidden=false;m.className='msg';m.textContent='در حال ساخت لینک…';$('pl_url').value='';
  try{const r=fromDoc(PF.id,PF.j.data||{});const j=await api('patLink',{id:PF.id,snap:patientLinkSnapshot(r),renew:!!renew});PL={tok:j.tok,phone:r.h.phone||'',name:r.h.name||''};const u=linkUrl(j.tok);$('pl_url').value=u;
    const txt=`${PL.name?PL.name+' عزیز':'بیمار عزیز'}، سلام. پرونده‌ی درمان شما در ${SET.clinic||'کلینیک'} (طرح درمان، نوبت‌ها و پرداخت‌ها) از این لینک قابل مشاهده است:\n${u}`;
    const w=waLink(PL.phone,txt),s=smsLink(PL.phone,txt);$('plWa').href=w||('https://wa.me/?text='+encodeURIComponent(txt));$('plSms').href=s||('sms:?body='+encodeURIComponent(txt));
    m.className='msg ok';m.textContent=renew?'لینک تازه ساخته شد؛ لینک قبلی دیگر کار نمی‌کند.':'لینک آماده است.';PF.j.link=true}
  catch(e){m.className='msg err';m.textContent=e.message}}

