/* show (arc: undo the paper-file view): folded into show (js/core/001-perf1.js) */
/* renderSessionImplants (paper file: the implant card follows the list): folded into renderSessionImplants */
/* fixtures the All on X / overdenture count asks for in jaw j of sections S */
const arcAsk=o=>typeof askInDialog==='function'?askInDialog(o):Promise.resolve(window.confirm(o.msg||o.title));
const arcWant=(S,id,j)=>Object.keys(S[id].sel).filter(k=>S[id].sel[k]&&!isTooth(k)&&k.split(':')[0]===(j==='U'?'0':'1')).reduce((a,k)=>a+num(k.split(':')[1]),0);
/* savePaperSurgeryFile: earlier versions replaced by the layer below (dead at run time), folded away */
/* savePaperSurgeryFile layer 1 (was js/core/001-perf1.js) */
async function savePaperSurgeryFile(btn){const A=readPaperFileForm(),m=$('fxaMsg'),err=(t,id)=>{m.className='msg err';m.textContent=t;if(id){const s=document.querySelector(`#surgSecs [data-sec="${id}"]`);if(!s&&SURG.openSecs){SURG.openSecs=new Set([id]);renderSurgeryDay()}const s2=document.querySelector(`#surgSecs [data-sec="${id}"]`);if(s2)s2.scrollIntoView({behavior:'smooth',block:'center'})}};
  if(!A.name){err('نام بیمار را بنویسید.');$('fxa_name').focus();return}
  const day=A.dayJ?parseJalaliDate(A.dayJ):'';if(A.dayJ&&!day)return err('تاریخ اولین مراجعه درست نیست.');const due=A.dueJ?parseJalaliDate(A.dueJ):'';if(A.dueJ&&!due)return err('تاریخ پیگیری درست نیست.');
  const bv=(A.visits||[]).find(x=>(x.dayJ||x.svc||x.cost||x.paid||x.note||x.teeth)&&!x.day);if(bv)return err('تاریخ هر مراجعه را درست وارد کنید.');
  const Z=SURG.arc,c=Z.ses[0],pv={s:c.s,brand:'ko',pay:{}},used=SECTIONS.filter(x=>rowUsed(pv,x)),G={},imps=[];
  for(const x of used){const mt=paperTreatmentMeta(x.id),dd=parseJalaliDate(mt.dayJ||''),solo=SOLO.includes(x.id),who=solo?mt.by:mt.asst;
    if(!dd)return err(x.t+': '+(mt.dayJ?'تاریخ «'+mt.dayJ+'» درست نیست؛ مثل ۱۴۰۲/۰۳/۱۵ بنویسید.':'تاریخ را بنویسید.'),x.id);if(dd>tDay())return err(x.t+': تاریخ نمی‌تواند بعد از امروز باشد.',x.id);
    if(!who)return err(x.t+': '+(solo?'جراح':'پزشک انجام‌دهنده')+' را بنویسید؛ اگر معلوم نیست «'+ARC_DOC+'».',x.id);
    if(x.sgt){const bad=['U','L'].filter(j=>arcWant(c.s,x.id,j)!==teethSel(c.s[x.id],j));if(bad.length)return err(x.t+': تعداد پایه با دندان‌های زده‌شده نمی‌خواند.',x.id)}
    const key=dd+'|'+(solo?mt.by:'');(G[key]=G[key]||{day:dd,by:solo?mt.by:'',ids:[]}).ids.push({x,who})}
  const u=Z.unc||{};let uKey='';if(num(u.n)){const dd=parseJalaliDate(u.dayJ||'');if(!dd)return err('آنکاوری: تاریخ را درست بنویسید.',ARCU);if(dd>tDay())return err('آنکاوری: تاریخ نمی‌تواند بعد از امروز باشد.',ARCU);if(!u.by)return err('آنکاوری: پزشک را بنویسید؛ اگر معلوم نیست «'+ARC_DOC+'».',ARCU);uKey=Object.keys(G).find(k=>G[k].day===dd)||(dd+'|');if(!G[uKey])G[uKey]={day:dd,by:'',ids:[]};G[uKey].unc=num(u.n);G[uKey].uby=u.by}
  /* non-surgeon treatments of a day go with that day's first surgeon group */
  Object.keys(G).forEach(k=>{const g=G[k];if(g.by)return;const o=Object.keys(G).find(k2=>k2!==k&&G[k2].day===g.day&&G[k2].by);if(o){G[o].ids.push(...g.ids);if(g.unc){G[o].unc=g.unc;G[o].uby=g.uby}delete G[k]}});
  const ses=Object.keys(G).sort().map(k=>{const g=G[k],S=blankSections(),imp={},sa={};let asst='';
    g.ids.forEach(({x,who})=>{S[x.id]=c.s[x.id];if(!SOLO.includes(x.id)){if(!asst)asst=who;else if(who!==asst)sa[x.id]=who}
      if(IMPSECS.includes(x.id))Object.keys(c.s[x.id].sel).filter(k2=>c.s[x.id].sel[k2]&&isTooth(k2)).forEach(k2=>{const v=Object.assign({b:'',sys:'',g:'',d:'',l:'',ht:'',hs:'',rs:'new',note:'پرونده‌ی کاغذی'},c.imp[k2]||{});v.g=v.b?arcG(v.b):v.g;imp[k2]=v;imps.push({t:k2,b:v.b,sys:v.sys||'',g:v.g||'',d:v.d||'',l:v.l||'',day:g.day,by:g.by||asst})})});
    return {day:g.day,by:g.by||asst||g.uby||ARC_DOC,asst,sa,sa2:{},st:{},s:sectionsToDoc(S),imp,uncN:g.unc||0}});
  m.textContent='';
  const arc={name:A.name,phone:A.phone,nid:A.nid,age:A.age,city:A.city,doc:A.doc,file:A.file,day,other:A.other,note:A.note,open:!!A.open,type:A.type,stage:A.stage,due,ses,imps,cost:paperSurgeryCostRows().tot,
    visits:(A.visits||[]).filter(x=>x.day).map(x=>({day:x.day,svc:x.svc,teeth:x.teeth,doc:x.doc,cost:x.cost,paid:x.paid,method:x.method,no:x.no,note:x.note}))};
  btn.disabled=true;try{const r=await api('fxArc',{id:A.id||'',arc,by:fxBy()},{timeout:25000});const ed=!!A.id;
    toast(ed?'اطلاعات بایگانی ذخیره شد.':'پرونده‌ی جا مانده ثبت شد؛ اسکن پرونده را در «تصاویر» اضافه کنید.');exitPaperSurgeryPage();try{loadList()}catch(e){}pollQueue(true);openPatientFile(r.id,arc.name,ed?'tl':'img')}
  catch(e){m.className='msg err';m.textContent=e.message}finally{btn.disabled=false}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t||!SURG||!SURG.arc)return;const d=t.dataset;
  const stop=()=>{e.preventDefault();e.stopPropagation();['sgArcMsg','fxaMsg'].forEach(k=>{const el=$(k);if(el&&el.classList.contains('err'))el.textContent=''})};
  if(d.arcses!==undefined){stop();stashPaperSurgerySession();loadPaperSurgerySession(Number(d.arcses));return}
  if(t.id==='arcSesAdd'){stop();stashPaperSurgerySession();const A=SURG.arc;A.ses.push(newPaperSurgerySession(A.ses[A.cur]));loadPaperSurgerySession(A.ses.length-1);$('arc_day').focus();return}
  if(t.id==='arcSesDel'){stop();const A=SURG.arc,n=A.cur;arcAsk({title:'حذف جلسه‌ی '+fa(n+1),msg:'کارها و ایمپلنت‌های این جلسه از این فرم پاک می‌شود.',ok:'حذف جلسه',danger:true}).then(y=>{if(!y||!SURG||SURG.arc!==A)return;A.ses.splice(n,1);loadPaperSurgerySession(Math.max(0,n-1))});return}
  if(d.arcby!==undefined){stop();$('sg_by').value=ARC_DOC;stashPaperSurgerySession();renderSurgeryDay();return}
  if(d.sgas!==undefined){stop();SURG.asst=d.sgas;renderAssistants();renderSurgeryDay();return} /* the archive never changes «today's assistant» of the real surgery day */
  if(t.id==='arcCancel'){stop();const A=SURG.arc;arcAsk({title:'خروج بدون ذخیره',msg:'اطلاعاتی که در این صفحه وارد کرده‌اید ذخیره نمی‌شود.',ok:'خروج',danger:true}).then(y=>{if(y&&SURG&&SURG.arc===A)exitPaperSurgeryPage(true)});return}},true);
document.addEventListener('input',e=>{if(!SURG||!SURG.arc)return;if(e.target.id==='arc_day'){stashPaperSurgerySession();renderPaperSurgerySessionBar()}});
document.addEventListener('change',e=>{if(!SURG||!SURG.arc)return;if(e.target.id==='arc_day'){stashPaperSurgerySession();renderPaperSurgerySessionBar()}if(e.target.id==='sg_by'){stashPaperSurgerySession();renderSurgeryDay()}});});

