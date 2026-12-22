/* ---------- archive filters ---------- */
let LFILT='all';
const statusKey=d=>d.queue==='undecided'?'und':d.queue==='lost'?'lost':d.settle==='pending'?'settle':d.queue==='surgery'?'surg':d.queue==='surgdone'?'sdone':(d.status==='queued'||['waiting','reviewing','consult','consulting'].includes(d.queue))?'wait':d.status==='draft'?'draft':'conf';
const FILTS=[['all','همه'],['wait','در انتظار'],['conf','تأییدشده'],['surg','در جراحی'],['sdone','جراحی‌شده'],['settle','منتظر تسویه'],['und','تصمیم‌نگرفته'],['lost','انصراف'],['draft','پیش‌نویس']];
/* renderArchiveFilters: earlier versions replaced by the layer below (dead at run time), folded away */
/* renderArchiveFilters layer 1 (was js/core/001-perf1.js) */
function renderArchiveFilters(){const el=$('lFilt');if(!el)return;const n={};ARCHIVE.forEach(d=>{const k=archiveStageKey(d);n[k]=(n[k]||0)+1});n.all=ARCHIVE.length;if(LFILT!=='all'&&!n[LFILT])LFILT='all';
  el.innerHTML=FX2F.filter(([k])=>k==='all'||n[k]).map(([k,l])=>`<button type="button" class="chip" data-lfilt="${k}" aria-pressed="${LFILT===k}">${l} <span class="cnt">${fa(n[k]||0)}</span></button>`).join('')}

/* ---------- reception: duplicate check + national id ---------- */
let DUP_T=null;
function checkDuplicatePatient(){clearTimeout(DUP_T);DUP_T=setTimeout(()=>{const el=$('rcDup');if(!el)return;const nid=toEn($('rc_nid').value).replace(/\D/g,''),ph=toEn($('rc_phone').value).replace(/\D/g,''),nm=$('rc_name').value.trim();
    $('rcNidW').hidden=true;
    if(!nid){el.hidden=true;return}
    const hits=[...ARCHIVE.map(d=>({id:d.id,name:d.name,nid:d.nid,jalali:d.jalali,st:statusKey(d)})),...QITEMS.filter(x=>!ARCHIVE.some(a=>a.id===x.id)).map(x=>({id:x.id,name:x.name,nid:x.nid,phone:x.phone,st:'wait'}))]
      .filter(x=>(RC_EDIT!==x.id)&&(nid&&toEn(x.nid||'')===nid));
    if(!hits.length){el.hidden=true;return}
    const x=hits[0];el.hidden=false;el.innerHTML=`این بیمار قبلاً پرونده دارد: <b>${esc(x.name)}</b>${x.jalali?' · تأیید '+esc(x.jalali):''} <button class="btn sm ghost" type="button" data-file="${esc(x.id)}" data-fname="${esc(x.name)}">دیدن پرونده</button>`},350)}

/* ---------- overview strip ---------- */
function renderOverviewStrip(){const el=ROLE==='staff'?$('kpiStripR'):$('kpiStrip');if(!el)return;if(ROLE==='staff'){el.hidden=true;return}const K=[];const td=tDay();
  if(ROLE==='staff'){K.push(['پذیرش امروز',QITEMS.filter(x=>x.queue!=='surgery'&&(x.queuedAt||'').slice(0,10)===new Date().toISOString().slice(0,10)).length]);K.push(['در جراحی',QITEMS.filter(x=>x.queue==='surgery').length]);
    K.push(['پیگیری امروز',TASKS.filter(t=>!t.done&&t.kind!=='uncover'&&dDiff(t.due,td)<=0).length,'warn']);K.push(['آنکاوری ۱۴ روز',TASKS.filter(t=>!t.done&&t.kind==='uncover'&&dDiff(t.due,td)<=14).length]);if(CF_ON)K.push(['نوبت امروز',QAPPT.filter(a=>a.day===td&&a.st!=='cancel').length])}
  else if(ROLE==='doctor'){K.push(['منتظر پزشک',QITEMS.filter(x=>x.queue==='waiting'||x.queue==='reviewing').length,'warn']);K.push(['منتظر مشاور',QITEMS.filter(x=>x.queue==='consult'||x.queue==='consulting').length]);K.push(['در جراحی',QITEMS.filter(x=>x.queue==='surgery').length])}
  else if(ROLE==='consultant'){K.push(['منتظر مشاور',QITEMS.filter(x=>x.queue==='consult').length,'warn']);K.push(['نزد مشاور',QITEMS.filter(x=>x.queue==='consulting').length]);if(CF_ON){K.push(['چک سررسید',QCHQ.length,'warn']);K.push(['پیگیری طرح امروز',TASKS.filter(t=>!t.done&&(t.kind==='fol1'||t.kind==='fol4')&&dDiff(t.due,td)<=0).length,'warn'])}
    if(INV.loaded){const low=INV.items.filter(i=>['low','out','neg'].includes(stockItemState(i))&&(Number(i.min)||Number(i.qty)<0)).length;K.push(['کم‌موجودی انبار',low,low?'warn':''])}}
  else if(ROLE==='surgery'){K.push(['امروز در جراحی',QITEMS.filter(x=>x.queue==='surgery').length,'warn']);if(CF_ON)K.push(['نوبت جراحی امروز',QAPPT.filter(a=>SG_K.includes(a.kind)).length]);if(CF_ON)K.push(['چکاپ و انکاوری امروز',QAPPT.filter(a=>CK_K.includes(a.kind)||a.kind==='uncover').length])}
  el.hidden=!K.length;el.innerHTML=K.map(([l,n,c])=>`<div class="kpi mini${c&&n?' '+c:''}"><b>${fa(n)}</b><span>${l}</span></div>`).join('')}

/* ---------- consultant: plain-language summary for the patient ---------- */
function patientSummary(){const r=F,pv=PV(r,1),T=totals(pv),b=effBrand(r),bn=needBrand(r)?(BRANDS.find(x=>x.k===b)||{}).n:'',lines=describeUsedSections(r.s);const pt=payText(pv,b);
  const L=[`${r.h.name?r.h.name+' عزیز':'بیمار عزیز'}، سلام. خلاصه‌ی طرح درمان شما در ${SET.clinic||'کلینیک'}:`];
  lines.forEach(l=>L.push('• '+l.t+': '+l.d));
  L.push(`جمع کل${bn?' (برند '+bn+')':''}: ${fa(T.surg[b]+T.pros)} تومان`+(T.pros?` (جراحی ${fa(T.surg[b])} + پروتز ${fa(T.pros)})`:''));
  if(pt.surg)L.push('پرداخت پارت جراحی: '+pt.surg);if(pt.pros)L.push('پرداخت پارت پروتز: '+pt.pros);
  L.push('قیمت‌ها تقریبی است.');if(SET.phone)L.push('هماهنگی: '+SET.phone);let t=L.join('\n');
  /* m43g (owner, 2026-11-17, was js/plan/103-m43g.js): implant cost split by brand on its own line before «جمع کل» */try{const G=splitPlanImplantsByBrand(F);if(G&&Object.keys(G).filter(g=>G[g].n>0).length>1){const L=t.split('\n'),i=L.findIndex(x=>x.startsWith('جمع کل'));if(i>=0){L.splice(i,0,'ایمپلنت به تفکیک برند: '+m43gTxt(G));t=L.join('\n')}}}catch(e){}return t}

__onReady(()=>{document.addEventListener('click',async e=>{const t=e.target.closest('button,a');if(!t)return;
  if(t.id==='themeBtn'){nextTheme();return}
  if(t.dataset.file!==undefined){openPatientFile(t.dataset.file,t.dataset.fname,t.dataset.ftab,t.dataset.flab);return}
  if(t.id==='pfClose'){$('pfSheet').hidden=true;return}
  if(t.hasAttribute('data-pfclose')){$('pfSheet').hidden=true;return}
  if(t.dataset.lfilt){LFILT=t.dataset.lfilt;renderArchiveFilters();renderList();return}
  if(t.id==='sumCopy'){const s=patientSummary();try{await navigator.clipboard.writeText(s);toast('خلاصه‌ی طرح کپی شد؛ در واتس‌اپ یا پیامک بفرستید.')}catch(err){$('sumBox').hidden=false;$('sumTxt').value=s;$('sumTxt').select()}return}
  if(t.id==='sumWa'){const w=waLink(F.h.phone,patientSummary());if(!w){alertMsg('شماره موبایل بیمار وارد نشده.');return}window.open(w,'_blank');return}});
document.addEventListener('input',e=>{if(['rc_nid','rc_phone','rc_name'].includes(e.target.id))checkDuplicatePatient()});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const sh=[...document.querySelectorAll('.sheet:not([hidden])')].pop();if(sh&&sh.id!=='cSheet'&&!busy)sh.hidden=true});});

