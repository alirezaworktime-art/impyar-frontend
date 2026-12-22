/* ===== «میز کار»: one row per order from registration until «ارسال به کلینیک» ===== */
const L8_OPEN=['new','recv','making','redo'];
try{L6TABS.splice(1,0,['wait','ثبت‌شده / برگشتی'],['ready','آماده‌ی ارسال'])}catch(e){}

try{const w=l6BF.find(b=>b[0]==='wt');if(w)w[2]=r=>{const d=r.x.data||{};return (d.parts||[]).length?d.parts.map(p=>p.label+' '+p.wt).join(' '):d.wt||''};const c=l6BF.find(b=>b[0]==='cust');if(c)c[2]=r=>[(r.x.data||{}).acctName,r.x.doc,(r.x.data||{}).doc,(r.x.data||{}).clinic].join(' ')}catch(e){}

const L8_STATE={wait:['wait','ثبت‌شده — دریافت‌نشده'],redo:['bad','برگشتی برای اصلاح'],making:['rev','در حال ساخت'],ready:['done','آماده‌ی ارسال']};
/* labWorkbenchHTML (lab8 version): replaced by the m36 version (dead at run time), folded away */

/* ===== department change after acceptance ===== */
function addLabStepDeptButtons(){const J=L2.ord,el=$('l2In');if(!J||!el||ROLE!=='lab'||!l8Rec())return;const o=J.order,steps=J.steps||[];if(o.st!=='making')return;const rows=el.querySelectorAll('table.l2st tbody tr');
  steps.forEach((s,i)=>{if(!(s.st==='acc'||(s.st==='pend'&&isLabStepAvailable(steps,s))))return;const a=rows[i]&&rows[i].querySelector('.acts');if(a&&!a.querySelector('[data-l8dc]'))a.insertAdjacentHTML('beforeend',`<button class="btn sm ghost" type="button" data-l8dc="${esc(s.id)}" data-lid="${esc(o.id)}">تغییر دپارتمان</button>`)})}

async function openLabStepDeptChange(lid,sid){let j,D;try{j=await fetchLabOrder(lid);D=await loadLabDefinitions(true)}catch(e){alertMsg(e.message);return}const o=j.order,steps=j.steps||[],s=steps.find(x=>x.id===sid);if(!s){alertMsg('این مرحله پیدا نشد.');return}
  const later=steps.filter(x=>(x.part||'')===(s.part||'')&&x.idx>s.idx&&x.st==='pend');
  const sh=mkSheet('l8DcSh',`<h3>تغییر دپارتمان — #${l2No(o.no)} ${esc(o.name)}</h3><p class="note">مرحله‌ی فعلی: <b>${esc(s.dname)}</b> (${esc(L2_STL[s.st]||s.st)}${s.acc_name?' · '+esc(s.acc_name):''}).${s.st==='acc'?' پذیرش فعلی برداشته می‌شود و مرحله دوباره در نوبت پذیرش می‌آید.':''}</p>
    <div class="fields"><label class="f full">دپارتمان تازه<select id="l8dcDept"><option value="">— انتخاب —</option>${D.depts.filter(d=>d.active).map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select></label>
    <div class="grp full"><span>ادامه‌ی کار</span><div class="l8dcm">
      <label class="chk"><input type="radio" name="l8dcm" value="next" checked> جایگزین «${esc(s.dname)}» شود؛ بعد از آن، کار از مرحله‌ی بعد ادامه پیدا کند</label>
      ${later.length?`<label class="chk"><input type="radio" name="l8dcm" value="cont"> جایگزین شود و بعد از آن از این مرحله ادامه پیدا کند (مراحل بین رد می‌شوند):</label><select id="l8dcCont" aria-label="ادامه از مرحله">${later.map(x=>`<option value="${x.idx}">${fa(x.idx+1)}. ${esc(x.dname)}</option>`).join('')}</select>`:''}
      <label class="chk"><input type="radio" name="l8dcm" value="insert"> مرحله‌ی اضافه پیش از «${esc(s.dname)}»؛ بعد همین مرحله ادامه پیدا کند</label></div></div>
    <label class="f full">توضیح (اختیاری)<input id="l8dcN"></label></div><div class="msg" id="l8dcM" role="alert"></div><div class="btns"><button class="btn" type="button" id="l8dcOk">ثبت تغییر</button><button class="btn ghost" type="button" id="l8dcX">انصراف</button></div>`);
  sh.style.zIndex=67;sh.hidden=false;$('l8dcX').onclick=()=>sh.hidden=true;const c=$('l8dcCont');if(c)c.addEventListener('change',()=>{const r=sh.querySelector('input[value="cont"]');if(r)r.checked=true});
  $('l8dcOk').onclick=async()=>{const B=$('l8dcOk'),M=$('l8dcM'),m=(sh.querySelector('input[name="l8dcm"]:checked')||{}).value||'next',dept=$('l8dcDept').value;if(!dept){M.className='msg err';M.textContent='دپارتمان تازه را انتخاب کنید.';return}
    B.disabled=true;try{await api('lab5',{op:'deptChange',lid,sid,dept,mode:m==='insert'?'insert':'replace',cont:m==='cont'&&c?c.value:'',note:$('l8dcN').value.trim()});sh.hidden=true;try{const k=$('l6MenuSh');if(k)k.hidden=true}catch(e){}l6Done('دپارتمان عوض شد.')}catch(e){M.className='msg err';M.textContent=e.message}finally{B.disabled=false}}}

