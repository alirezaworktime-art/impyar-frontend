/* ---- events ---- */
__onReady(()=>{document.addEventListener('click',async ev=>{const t=ev.target.closest&&ev.target.closest('#viewOc button, #viewOc [data-ocpick]');if(!t)return;const d=OC.d;
  if(t.dataset.ocseg){OC.seg=t.dataset.ocseg;renderOtherClinics();if(t.dataset.ocseg==='rep'||t.dataset.ocseg==='pay')loadOtherClinicsIfStale();return}
  if(t.dataset.ocpick){const on=t.getAttribute('aria-pressed')!=='true';t.setAttribute('aria-pressed',on);return}
  if(t.id==='ocPickSave'){const ids=[...document.querySelectorAll('#viewOc [data-ocpick][aria-pressed="true"]')].map(b=>b.dataset.ocpick),m=$('ocPickMsg');t.disabled=true;
    try{const j=await api('oc',{op:'sel',ids});d.sel=j.sel;OC.f=null;toast('کلینیک‌های شما ذخیره شد.');if(OC.seg==='cl'&&ROLE==='oclin'&&!ev.target.closest('.oc-clc'))renderOtherClinics();else renderOtherClinics()}catch(e){m.className='msg err';m.textContent=e.message}finally{t.disabled=false}return}
  if(t.dataset.occl){OC.f.clinic=t.dataset.occl;OC.f.q={};renderOtherClinics();return}
  if(t.dataset.ocday){OC.f.day=t.dataset.ocday;OC.f.patient=$('oc_pat').value;OC.f.note=$('oc_note').value;renderOtherClinics();return}
  if(t.dataset.ocq){const k=t.dataset.ocq;OC.f.patient=$('oc_pat').value;OC.f.note=$('oc_note').value;OC.f.q[k]=Math.max(0,Math.min(99,(OC.f.q[k]||0)+Number(t.dataset.d)));const row=t.closest('.oc-row');row.querySelector('output').textContent=fa(OC.f.q[k]);row.classList.toggle('on',!!OC.f.q[k]);row.querySelector('[data-d="-1"]').disabled=!OC.f.q[k];updateOtherClinicWorkSum();return}
  if(t.dataset.ocxq!==undefined){const x=OC.f.x[+t.dataset.ocxq];x.q=Math.max(0,Math.min(99,x.q+Number(t.dataset.d)));t.closest('.oc-row').querySelector('output').textContent=fa(x.q);updateOtherClinicWorkSum();return}
  if(t.id==='ocAddX'){OC.f.patient=$('oc_pat').value;OC.f.note=$('oc_note').value;OC.f.x.push({n:'',p:'',q:1});renderOtherClinics();const L=document.querySelectorAll('#viewOc [data-ocx][data-f="n"]');if(L.length)L[L.length-1].focus();return}
  if(t.id==='ocSave'){saveOtherClinicWork();return}
  if(t.id==='ocCancel'){resetOtherClinicWorkForm(true);renderOtherClinics();return}
  if(t.dataset.ocedit){const w=d.works.find(x=>x.id===t.dataset.ocedit);if(!w)return;const c=findOtherClinic(w.clinic);OC.seg='add';OC.f={id:w.id,clinic:w.clinic,day:w.day,patient:w.patient||'',note:w.note||'',q:Object.fromEntries(w.items.filter(i=>i.k!=='x'&&c.svc.some(s=>s.k===i.k)).map(i=>[i.k,i.q])),x:w.items.filter(i=>i.k==='x').map(i=>({n:i.n,p:i.p,q:i.q}))};
    if(ROLE==='oclin'){TILE='add';renderTiles()}renderOtherClinics();window.scrollTo(0,0);return}
  if(t.dataset.ocdel){const id=t.dataset.ocdel,tp=t.dataset.t;t.disabled=true;try{await api('oc',{op:'del',t:tp,id});await loadOtherClinicData();toastUndo(tp==='pay'?'دریافتی حذف شد.':'کار حذف شد.',async()=>{await api('oc',{op:'undel',t:tp,id});await loadOtherClinicData()})}catch(e){toast(e.message,1);t.disabled=false}return}
  if(t.dataset.ocper){OC.per=t.dataset.ocper;if(OC.per!=='cu')loadOtherClinicData();else renderOtherClinics();return}
  if(t.id==='ocGo'){const f=parseJalaliDate($('oc_from').value),to=parseJalaliDate($('oc_to').value);if(!f||!to||f>to){toast('بازه‌ی تاریخ درست نیست.',1);return}OC.from=f;OC.to=to;loadOtherClinicData();return}
  if(t.dataset.occf){OC.cl=t.dataset.occf;renderOtherClinics();return}
  if(t.id==='ocXls'){exportOtherClinicReport();return}
  if(t.dataset.ocpcl){OC.p.clinic=t.dataset.ocpcl;keepOtherClinicReceiptForm();renderOtherClinics();return}
  if(t.dataset.ocpk){OC.p.kind=t.dataset.ocpk;keepOtherClinicReceiptForm();renderOtherClinics();return}
  if(t.id==='ocpSave'){saveOtherClinicReceipt();return}
  if(t.id==='ocpCancel'){OC.p=null;renderOtherClinics();return}
  if(t.dataset.ocpedit){const x=d.pays.find(p=>p.id===t.dataset.ocpedit);if(!x)return;OC.p={id:x.id,clinic:x.clinic,day:x.day,kind:x.kind,amount:x.amount,due:x.due||'',no:x.no||'',bank:x.bank||'',note:x.note||''};renderOtherClinics();window.scrollTo(0,0);return}
  if(t.dataset.occhq){t.disabled=true;try{await api('oc',{op:'chq',id:t.dataset.occhq,cst:t.dataset.st});toast({ok:'چک وصول شد.',back:'چک برگشتی ثبت شد؛ مبلغ دوباره به طلب اضافه شد.',wait:'چک به «در انتظار» برگشت.'}[t.dataset.st]);await loadOtherClinicData()}catch(e){toast(e.message,1);t.disabled=false}return}
  if(t.dataset.ocedcl){const c=d.clinics.find(x=>x.id===t.dataset.ocedcl);OC.edit[c.id]={name:c.name,ob:c.ob,obDay:c.obDay||'',active:!!c.active,svc:c.svc.map(s=>({k:s.k,n:s.n,p:s.p}))};renderOtherClinics();return}
  if(t.dataset.occancel){delete OC.edit[t.dataset.occancel];renderOtherClinics();return}
  if(t.dataset.ocsvadd){readOtherClinicTariffForm(t.dataset.ocsvadd);OC.edit[t.dataset.ocsvadd].svc.push({k:'',n:'',p:''});renderOtherClinics();return}
  if(t.dataset.ocsvdel!==undefined){const id=t.closest('.oc-clc').dataset.ocid;readOtherClinicTariffForm(id);OC.edit[id].svc.splice(+t.dataset.ocsvdel,1);renderOtherClinics();return}
  if(t.dataset.ocsavecl){const id=t.dataset.ocsavecl,m=document.querySelector(`[data-ocmsg="${CSS.escape(id)}"]`);readOtherClinicTariffForm(id);const e=OC.edit[id];const obDay=e.obDay?parseJalaliDate(e.obDay):'';
    if(e.obDay&&!obDay){m.className='msg err';m.textContent='تاریخ مانده درست نیست.';return}
    const svc=e.svc.filter(s=>String(s.n||'').trim()).map(s=>({k:s.k,n:String(s.n).trim(),p:parseRialAmount(s.p)}));if(svc.some(s=>!Number.isFinite(s.p)||s.p<0)){m.className='msg err';m.textContent='تعرفه‌ها را فقط با عدد بنویسید.';return}
    const ob=parseRialAmount(e.ob);if(!Number.isFinite(ob)){m.className='msg err';m.textContent='مانده‌ی اول دوره را با عدد بنویسید.';return}
    t.disabled=true;try{await api('oc',{op:'clinic',c:{id:id.startsWith('new')?'':id,name:e.name,ob,obDay,active:e.active?1:0,svc}});delete OC.edit[id];toast('ذخیره شد.');await loadOtherClinicData()}catch(er){m.className='msg err';m.textContent=er.message;t.disabled=false}return}
  if(t.id==='ocNewCl'){const id='new'+Date.now();d.clinics.push({id,name:'',ord:999,active:1,svc:OC_SVC_DEF(),ob:0,obDay:''});OC.edit[id]={name:'',ob:0,obDay:'',active:true,svc:OC_SVC_DEF()};renderOtherClinics();const el=document.querySelector(`.oc-clc[data-ocid="${id}"] [data-occf2="name"]`);if(el){el.focus();el.scrollIntoView({block:'center'})}return}
});});
const OC_SVC_DEF=()=>[['imp','IMP'],['gbr','GBR'],['hard','نسج سخت'],['ext','ext عقل'],['ridge','ریج اسپلیت'],['open','OPEN'],['close','CLOSE']].map(([k,n])=>({k,n,p:''}));
function keepOtherClinicReceiptForm(){const p=OC.p;if(!p||!$('ocp_amt'))return;p.amount=parseRialAmount($('ocp_amt').value)||'';p.day=parseJalaliDate($('ocp_day').value)||p.day;p.note=$('ocp_note').value;if($('ocp_due')){p.due=parseJalaliDate($('ocp_due').value)||'';p.no=$('ocp_no').value;p.bank=$('ocp_bank').value}}
__onReady(()=>{document.addEventListener('input',e=>{const t=e.target;if(!t.closest||!t.closest('#viewOc'))return;
  if(t.dataset.ocx!==undefined){const x=OC.f.x[+t.dataset.ocx];if(x){x[t.dataset.f]=t.dataset.f==='p'?parseRialAmount(t.value)||'':t.value;updateOtherClinicWorkSum()}}
  if(t.id==='ocp_amt'){const n=parseRialAmount(t.value),h=$('ocp_hint');if(h)h.textContent=n>0?formatRialAmount(n)+(n>=1e7?' = '+fa(n/1e7)+' میلیون تومان':''):''}
  if(t.inputMode==='numeric'&&!t.dataset.jd&&t.id!=='ocp_no'){const n=parseRialAmount(t.value);if(Number.isFinite(n)&&n>0){const pos=t.value.length-t.selectionStart;t.value=fa(n);try{t.setSelectionRange(t.value.length-pos,t.value.length-pos)}catch(x){}}}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||!e.target.closest||!e.target.closest('#viewOc')||e.target.tagName!=='INPUT')return;if(e.target.id==='oc_pat'||e.target.id==='oc_note'){e.preventDefault();saveOtherClinicWork()}else if(e.target.closest('.oc-add')&&$('ocpSave')){e.preventDefault();saveOtherClinicReceipt()}});});

