/* ---------- m45a (owner, 2026-11-17): surgery sheet —
   (1) «بخیه‌ی این جلسه»: ندارد / جذبی / غیرجذبی (kept with the session; «دو هفته بعد: کشیدن بخیه» follows it);
   (2) «سرجیکال گاید» in the treatment list: jaw + amount, written as a row of «سایر درمان‌ها» (amount from the manager's tariff);
   (3) before a session is saved: a tooth that already got an implant in an earlier session and is recorded as «جدید» again asks for a confirmation;
   (4) before a surgery is finished: a cost far from the plan (more than 30% and more than 5,000,000) asks for a confirmation. ---------- */
(function(){
const JW={U:'فک بالا',L:'فک پایین',B:'هر دو فک'},SUT=m45aSUT,GT=M45A_GT;
const SK=m45aSK; /* moved next to m45aSUT in js/core/001-perf1.js */
/* ---- (1) suture ---- */
const sutUI=m45aSutUI; /* moved next to m45aSUT in js/core/001-perf1.js */
/* openSurg, renderSurg (the suture chips): folded into those functions (js/core/001-perf1.js) */
/* ---- (2) surgical guide ---- */
const gdRow=m45aGdRow;
const gdJaw=o=>{const t=String((o&&o.t)||'');return /هر دو/.test(t)?'B':/پایین/.test(t)?'L':'U'};
const gdTar=()=>{try{return num((((SET&&SET.prices)||{}).arc_sgd||{}).price)}catch(e){return 0}};
let GD={j:'U',amt:''};
function gdDraw(){const s=mkSheet('m45Gd',`<h3>${GT}</h3><p class="note">فکی که گاید برایش ساخته شد را انتخاب کنید. این ردیف در «سایر درمان‌ها»ی همین جلسه نوشته می‌شود.</p>
    <div class="chips" role="group">${Object.keys(JW).map(k=>`<button type="button" class="chip" data-m45j="${k}" aria-pressed="${GD.j===k}">${JW[k]}</button>`).join('')}</div>
    <label class="f">مبلغ (تومان)<input id="m45GdA" class="price" inputmode="numeric" value="${esc(GD.amt?fmtInput(String(GD.amt)):'')}" placeholder="${gdTar()?'':'خالی = تعرفه‌ی مدیر'}"></label>
    <small class="note" id="m45GdN">${gdTar()?'تعرفه‌ی مدیر: '+fa(gdTar())+' تومان برای هر فک':'اگر خالی بماند، مبلغ از تعرفه‌ی سرجیکال گاید در تنظیمات مدیر حساب می‌شود.'}</small>
    <div class="btns"><button type="button" class="btn" id="m45GdOk">ثبت</button>${gdRow()?'<button type="button" class="btn ghost danger" id="m45GdDel">حذف گاید از این جلسه</button>':''}<button type="button" class="btn ghost" id="m45GdNo">بستن</button></div>`);s.hidden=false}
function gdOpen(){const o=gdRow();GD={j:o?gdJaw(o):'U',amt:o?num(o.amt||''):(gdTar()||'')};if(!o&&GD.amt)GD.amt=gdTar();gdDraw()}
function gdSet(del){SURG.oth=(SURG.oth||[]).filter(o=>!String(o.t||'').trim().startsWith(GT)&&(String(o.t||'').trim()||String(o.amt||'').trim()));
  if(!del)SURG.oth.push({t:GT+' — '+JW[GD.j],amt:GD.amt?String(GD.amt):''});SURG.m31oth=SURG.oth.length>0;SURG.dirty=true;try{m31Keep()}catch(e){}$('m45Gd').hidden=true;renderSurg()}
/* ---- (3) the same tooth again ---- */
const dups=m45aDups; /* moved next to m45aSUT in js/core/001-perf1.js */
/* surgSave (the confirmation; the suture goes with the session): folded into surgSave (js/core/001-perf1.js) */
/* ---- (4) cost far from the plan ---- */
{const _a=api;api=function(action,payload,opt){try{if(action==='surgSave'&&payload&&payload.finish&&SURG&&SURG.id===payload.id&&!payload.m45ok){const a=Number(payload.actual),p=Number(payload.planned)||0,d=a-p;
    if(Number.isFinite(a)&&p>0&&Math.abs(d)>Math.max(0.3*p,5e6)){const self=this,args=arguments;
      return uxAsk({title:'هزینه‌ی جراحی با طرح فرق زیادی دارد',msg:`هزینه‌ی طرح ${fa(p)} تومان و هزینه‌ی کارهای انجام‌شده ${fa(a)} تومان است؛ ${fa(Math.abs(d))} تومان ${d>0?'بیشتر':'کمتر'} از طرح. اگر دندان‌ها و درمان‌های ثبت‌شده درست است ثبت کنید؛ اختلاف برای تسویه به مشاور می‌رود.`,ok:'درست است، ثبت شود',cancel:'برمی‌گردم و نگاه می‌کنم'}).then(y=>{if(!y)throw new Error('ثبت نشد؛ برگه را بازبینی کنید.');payload.m45ok=1;return _a.apply(self,args)})}}}catch(e){console.error('m45a amt',e)}
  const pr=_a.apply(this,arguments);try{if(action==='surgSave'&&payload&&payload.id){const id=payload.id;Promise.resolve(pr).then(()=>{try{localStorage.removeItem(SK(id))}catch(e){}}).catch(()=>{})}}catch(e){}return pr}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button');if(!t||!SURG)return;const d=t.dataset;
  if(d.m45sut){SURG.sut=SURG.sut===d.m45sut?'':d.m45sut;SURG.dirty=true;try{if(SURG.sut)localStorage.setItem(SK(SURG.id),JSON.stringify({d:jalali(new Date()).slash,sut:SURG.sut}));else localStorage.removeItem(SK(SURG.id))}catch(x){}
    const c=document.querySelector('#viewSurg [data-fu="suture"]');if(c&&SURG.sut){const want=SURG.sut==='non';if(c.checked!==want){c.checked=want;c.dispatchEvent(new Event('change',{bubbles:true}))}}sutUI();return}
  if(d.m45gd){gdOpen();return}
  if(d.m45j){GD.j=d.m45j;const i=$('m45GdA');GD.amt=i?num(i.value):GD.amt;const T=gdTar();if(T){const o=gdRow();if(!o||num(o.amt||'')===T*(gdJaw(o)==='B'?2:1)||!GD.amt)GD.amt=T*(GD.j==='B'?2:1)}gdDraw();return}
  if(t.id==='m45GdOk'){GD.amt=num($('m45GdA').value);gdSet(false);return}
  if(t.id==='m45GdDel'){gdSet(true);return}
  if(t.id==='m45GdNo'){$('m45Gd').hidden=true;return}});});
/* the patient file shows the suture kind of each session: folded into renderFile (js/core/001-perf1.js) */
window.m45a={dups,gdRow};
})();
