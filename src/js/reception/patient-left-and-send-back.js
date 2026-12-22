/* ---- fix7a: patient journey (reception «بیمار رفت», consultant «برگشت به پزشک طرح درمان», nameless booking, surgery-booking warnings) ---- */
async function askMissingPatientName(id,msg){const v=await askInDialog({title:'نام بیمار',msg:msg||'این بیمار نام ندارد. برای گرفتن نوبت، نام بیمار لازم است؛ نام در پرونده هم ثبت می‌شود.',fields:[{k:'name',l:'نام و نام خانوادگی بیمار',req:true}],ok:'ثبت نام در پرونده'});
  if(!v||!v.name)return '';const j=await api('fx7aName',{id,name:v.name});toast('نام بیمار در پرونده ثبت شد.');return (j&&j.name)||v.name}
/* api layer 8: folded into api (js/core/001-perf1.js) */
/* R8: the plan doctor sees why the consultant sent the plan back */

/* R4: reception «بیمار رفت» on a patient in the plan doctor's / consultant's cartable */
__onReady(()=>{document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-fx7left]');if(!t)return;e.preventDefault();e.stopPropagation();
  const id=t.dataset.fx7left,x=(typeof QITEMS!=='undefined'?QITEMS:[]).find(v=>v.id===id)||{},where=['consult','consulting'].includes(x.queue)?'کارتابل مشاور':'کارتابل پزشک طرح درمان';
  const v=await askInDialog({title:'بیمار رفت',who:x.name||'',msg:'بیمار از '+where+' برداشته می‌شود و به «پیگیری مردد» می‌رود؛ فردا در «پیگیری‌ها» با او تماس بگیرید.',fields:[{k:'note',l:'توضیح (اختیاری)',type:'textarea',full:1}],ok:'ثبت «بیمار رفت»'});
  if(!v)return;t.disabled=true;try{await api('fx7aLeft',{id,note:v.note||'',by:USERNAME||ROLE_LBL[ROLE]});toast('ثبت شد؛ بیمار به پیگیری مردد رفت.');await pollQueue(true)}catch(err){toast(err.message,true)}finally{t.disabled=false}},true);});
/* R8: consultant «برگشت به پزشک طرح درمان» (required note) */
function toggleSendBackToDoctor(){const b=$('fx7Back');if(!b)return;let on=false;try{const x=ROLE==='consultant'&&F&&F.id?(QITEMS||[]).find(v=>v.id===F.id):null;on=!!x&&['consult','consulting'].includes(x.queue)}catch(e){}b.hidden=!on}
__onReady(()=>{document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('#fx7Back');if(!t)return;e.preventDefault();e.stopPropagation();if(!F||!F.id)return;
  const v=await askInDialog({title:'برگشت به پزشک طرح درمان',who:(F.h&&F.h.name)||'',msg:'طرح به کارتابل پزشک طرح درمان برمی‌گردد و توضیح شما روی کارت بیمار دیده می‌شود.'+(dirty?' تغییرهای ذخیره‌نشده‌ی این فرم ثبت نمی‌شود.':''),fields:[{k:'note',l:'توضیح برای پزشک طرح درمان (الزامی)',type:'textarea',req:true,full:1}],ok:'برگرداندن به پزشک'});
  if(!v||!v.note)return;if(v.note.trim().length<3){toast('توضیح را کامل‌تر بنویسید.',true);return}
  t.disabled=true;try{await api('fx7aBack',{id:F.id,note:v.note,by:USERNAME||ROLE_LBL[ROLE]});leaveForm('طرح به پزشک طرح درمان برگشت.');pollQueue(true)}catch(err){toast(err.message,true)}finally{t.disabled=false}},true);});
