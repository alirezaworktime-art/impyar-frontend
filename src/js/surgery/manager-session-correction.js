/* ---------- m43b (owner, 2026-11-17): the manager opens the surgery sheet of a recorded session from the patient file («اصلاح جلسه‌ی جراحی») on any
   later day. What was recorded is replaced; the store and the surgery amount follow. Follow-ups, appointments and the «last session» mark stay. ---------- */
const M43BH=(function(){
const MM={edit:null,busy:false};
/* api layer 54: folded into api (js/core/001-perf1.js) */
/* show (m43b): folded into show (js/core/001-perf1.js) */
/* logout (m43b): folded into logout (js/core/001-perf1.js) */
/* the button in the patient file: folded into renderPatientFile (js/core/001-perf1.js) */
async function pick(id){if(MM.busy)return;MM.busy=true;try{
  const j=await api('get',{id},{timeout:12000}),sg=j.surg||{},S=sg.sessions||[];if(!S.length){toast('برای این بیمار جلسه‌ی جراحی ثبت نشده است.',1);return}
  let n=S.length;if(S.length>1){const v=await askInDialog({title:'اصلاح کدام جلسه؟',msg:'جلسه‌ای را که باید اصلاح شود انتخاب کنید.',ok:'باز کردن برگه',fields:[{k:'n',l:'جلسه',type:'select',v:String(S.length),opts:S.map((s,i)=>[String(i+1),'جلسه‌ی '+fa(i+1)+' · '+(s.jalali||'')+(s.by?' · '+s.by:'')])}]});if(!v)return;n=Number(v.n)||S.length}
  const ses=S[n-1],h=(j.data||{}).h||{},today=jalali(new Date()).slash;
  try{localStorage.setItem(SGDK(id),JSON.stringify({d:today,n:n-1,s:ses.s||{},imp:ses.imp||{},asst:ses.asst||'',sa:ses.sa||{},sa2:ses.sa2||{},st:ses.st||{},unc:Number(ses.unc)||3,uncT:true,uc:!!Number(ses.unc),off:['numb','week','suture'].filter(k=>!(ses.fu||[]).includes(k)),by:ses.by||''}))}catch(e){toast('حافظه‌ی این دستگاه پر است؛ برگه باز نشد.',1);return}
  try{if(typeof M31K==='function'){if(Array.isArray(ses.oth)&&ses.oth.length)localStorage.setItem(M31K(id),JSON.stringify({d:today,oth:ses.oth}));else localStorage.removeItem(M31K(id))}}catch(e){}
  try{$('pfSheet').hidden=true}catch(e){}
  MM.edit={id,n,name:h.name||'',after:S.slice(n),old:ses,recorded:sg.actual==null||sg.actual===''?NaN:Number(sg.actual)};
  openSurgeryDay({id,name:h.name||'',nid:h.nid||'',phone:h.phone||'',age:h.age||'',data:j.data,surg:Object.assign({},sg,{sessions:S.slice(0,n-1),finished:false}),photo:j.photo||''});
  if(!SURG||SURG.id!==id){MM.edit=null;return}
  try{const f=$('sg_fin');f.checked=false;f.disabled=true;document.querySelectorAll('[data-fu]').forEach(c=>{c.disabled=true});
    $('sgName').textContent=(h.name||'')+' · جلسه‌ی '+fa(n)+' جراحی · '+(ses.jalali||'')+' · اصلاح مدیر';const old=$('m43bBan');if(old)old.remove();const d=document.createElement('div');d.id='m43bBan';d.className='banner info';d.setAttribute('role','status');
    d.textContent='اصلاح جلسه‌ی '+fa(n)+' ('+(ses.jalali||'')+') توسط مدیر. ایمپلنت‌ها، فیکسچرها، مواد و پزشک‌ها را درست کنید و «ثبت جلسه» را بزنید: انبار به اندازه‌ی تفاوت اصلاح می‌شود و مبلغ جراحی دوباره حساب می‌شود. پیگیری‌ها، نوبت‌ها و «آخرین جلسه» همان می‌مانند.';
    const v=$('viewSurg');v.insertBefore(d,v.firstChild);const t=$('toast');if(t)t.hidden=true}catch(e){}
  }catch(e){toast(e.message,1)}finally{MM.busy=false}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-m43bfix]');if(!t)return;e.preventDefault();pick(t.dataset.m43bfix)});});
try{if(typeof ACT_L==='object')Object.assign(ACT_L,{surgFix:'اصلاح جلسه‌ی جراحی (مدیر)'})}catch(e){}
window.m43b={pick,state:()=>MM};
/* shared with show / logout (js/core/001-perf1.js) */return {MM};
})();
