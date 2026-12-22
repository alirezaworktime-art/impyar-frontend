async function l2StepAct(b){const lid=b.dataset.lid,sid=b.dataset.sid,op=b.dataset.l2step;const x=LB.items.find(i=>i.id===lid)||(L2.ord&&L2.ord.order&&Object.assign({},L2.ord.order,{steps:L2.ord.steps}));const s=x&&(x.steps||[]).find(v=>v.id===sid);if(!s)return;
  const p={lid,sid,op};
  if(op==='done'){const r=await l2Ask('تکمیل «'+s.dname+'» — #'+l2No(x.no),[{k:'text',l:'یادداشت (اختیاری)',type:'textarea',full:1}],'تکمیل');if(!r)return;p.text=r.text}
  if(op==='note'){const r=await l2Ask('یادداشت مرحله‌ی «'+s.dname+'»',[{k:'text',l:'یادداشت',type:'textarea',full:1,req:1,v:s.note||''}]);if(!r)return;p.text=r.text}
  if(op==='reopen'){const r=await l2Ask('برگشت به مرحله‌ی «'+s.dname+'»',[{type:'html',html:'<p class="note full">این مرحله و همه‌ی مراحل بعد از آن دوباره باز می‌شوند و برگشت به نام طراح و کارمند مرحله ثبت می‌شود.</p>'},{k:'text',l:'دلیل برگشت',type:'textarea',full:1,req:1}],'برگشت');if(!r)return;p.text=r.text}
  if(op==='skip'){const r=await l2Ask('رد شدن از «'+s.dname+'»',[{k:'text',l:'دلیل (اختیاری)',type:'textarea',full:1}],'رد شدن');if(!r)return;p.text=r.text}
  if(op==='assign'){const D=await l2Defs(),st=D.staff.filter(u=>u.active&&(u.depts||[]).map(Number).includes(Number(s.dept))),other=D.staff.filter(u=>u.active&&!st.includes(u));
    const r=await l2Ask('ارجاع «'+s.dname+'» به شخص مشخص',[{k:'uid',l:'کارمند',type:'select',full:1,v:s.asg||'',opts:[['','— بدون ارجاع (همه‌ی دپارتمان) —']].concat(st.map(u=>[u.id,u.name+' · همین دپارتمان']),other.map(u=>[u.id,u.name]))}],'ثبت');if(!r)return;p.uid=r.uid}
  b.disabled=true;try{const j=await api('labStep',p);toast(op==='accept'?'پذیرش شد.':(op==='done'||op==='quick')?(j.all?'همه‌ی مراحل انجام شد؛ آماده‌ی ارسال.':'تکمیل شد.'):'ثبت شد.');await pollLab(true);if(L2.ord&&L2.ord.order&&L2.ord.order.id===lid)l2Load(lid,true)}
  catch(e){if(/فایل/.test(e.message)&&(op==='done'||op==='quick')){toast(e.message,1);if(!(L2.ord&&L2.ord.order&&L2.ord.order.id===lid))l2Open(lid)}else alertMsg(e.message),toast(e.message,1)}finally{b.disabled=false}}
async function l2Send(lid,b){const x=LB.items.find(i=>i.id===lid);const r=await l2Ask('ارسال به کلینیک — '+(x?x.name:''),[{k:'note',l:'یادداشت برای کلینیک (اختیاری)',type:'textarea',full:1}],'ارسال شد');if(!r)return;
  if(b)b.disabled=true;try{await api('labSet',{lid,st:'ready',note:r.note||'',by:USERNAME||'لابراتوار'});toast('ارسال شد؛ کلینیک باخبر شد.');await pollLab(true);if(L2.ord&&L2.ord.order&&L2.ord.order.id===lid)l2Load(lid,true)}catch(e){alertMsg(e.message);toast(e.message,1)}finally{if(b)b.disabled=false}}

