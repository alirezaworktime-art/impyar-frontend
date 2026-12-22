/* new work */
/* new lab work: the empty order and its sheet; drawn again when the lists arrive (kept copy, then fresh) */
function openNewLabOrder(){LOF=[];L4N={pid:'',mode:'site',pq:'',res:[],clinic:'',n:0,t:null};
  LO={teeth:[],all:[],pon:[],type:'',mat:'',abut:'',ret:'',shade:'',meth:'',sys:'',doc:'',note:'',due:dAdd(tDay(),10),for:'',F:L4T.map(t=>t[0])};
  LO.h9={doc:'',brand:'',asst:'',name:'',file:'',day:jDay(tDay()),shade:'',age:'',photo:'',crown:[],imp:[],itype:[],imat:[],base:[],pon:[],draw:'',drawN:0};
  const s=mkSheet('l4nSheet','<h3>ایجاد کار جدید</h3><div id="l4nBody"></div><div class="msg" id="l4nMsg"></div><div class="btns"><button class="btn" type="button" id="l4nSave">ثبت کار</button><button class="btn ghost" type="button" id="l4nX">انصراف</button></div>');
  s.classList.add('l4nsheet');s.hidden=false;$('l4nX').onclick=()=>{s.hidden=true;L4N=null;LO=null;LOF=[]};$('l4nSave').onclick=e=>saveNewLabOrder(e.currentTarget);renderNewLabOrder();
  loadLabStartData().then(()=>{if(L4N)renderNewLabOrder()}).catch(()=>{});
  loadLabStartData(true).then(()=>{if(L4N)renderNewLabOrder()}).catch(()=>{})}
function readNewLabOrder(){if(!L4N)return;const c=$('l4cl');if(c)L4N.clinic=c.value;const q=$('l4pq');if(q)L4N.pq=q.value}
function newLabOrderPatientsHTML(){if(!L4N||!L4N.res.length)return L4N&&L4N.pq.trim().length>1?'<div class="meta">بیماری با این نام پیدا نشد.</div>':'';return L4N.res.map((p,i)=>`<button type="button" class="btn sm ghost l4pp" data-l4pick="${i}">${esc(p.name)}${p.age?' · '+esc(faD(p.age)):''}${p.doc?' · '+esc(p.doc):''}</button>`).join('')}
/* the new-order form itself: stage chips, patient, order sheet, files */
function drawNewOrderForm(fresh){const body=$('l4nBody');if(!body||!L4N||!LO)return;readNewLabOrder();if(!fresh)try{readWorkOrderSheet()}catch(e){}const sc=body.closest('.in'),top=sc?sc.scrollTop:0,N=L4N,H=LO.h9;
  const pat=N.mode==='site'?(N.pid?`<div class="l4pick"><b>${esc(H.name)}</b> <small class="meta">بیمار پرونده‌دار سایت</small> <button type="button" class="btn sm ghost" data-l4unpick>تغییر بیمار</button></div>`
      :`<input id="l4pq" autocomplete="off" placeholder="نام یا کد ملی بیمار را بنویسید" value="${esc(N.pq)}"><div class="l4pr" id="l4pr">${newLabOrderPatientsHTML()}</div>`)
    :`<label class="f">نام کلینیک<input id="l4cl" value="${esc(N.clinic)}" placeholder="نام کلینیک"></label><small class="note">نام بیمار و پزشک را در برگه‌ی پایین بنویسید.</small>`;
  let sheet=workOrderSheetHTML({data:{},pros:{},surg:{}}).replace(/<span>ساخت برای:<\/span>[\s\S]*?(?=<span>روش قالب‌گیری:)/,'');
  const files=`<div class="h9drop" id="h9Drop" role="button" tabindex="0" aria-label="انتخاب فایل اسکن یا عکس" data-l8d="1"><b>بارگذاری فایل اسکن / عکس</b><span>برای انتخاب فایل اینجا بزنید، یا فایل را بکشید و اینجا رها کنید</span></div><div class="grp l3files"><span>STL، PLY، OBJ، ZIP، عکس، PDF (اختیاری)</span><label class="btn sm ghost" style="width:fit-content">📎 انتخاب فایل یا عکس<input type="file" id="lo_files" multiple hidden accept=".stl,.ply,.obj,.zip,.rar,.7z,.dcm,.3oxz,.constructioninfo,.jpg,.jpeg,.jfif,.png,.webp,.heic,.heif,.gif,.bmp,.tif,.tiff,.pdf,.mp4,.mov"></label>${LOF.length?`<ul class="l3fl">${LOF.map((f,i)=>`<li><span dir="ltr">${esc(f.name)}</span> <small>${formatFileSize(f.size)}</small><button class="btn sm ghost" type="button" data-lofx="${i}" aria-label="حذف">×</button></li>`).join('')}</ul>`:''}</div>`;
  body.innerHTML=`<div class="grp l4stage"><span>مرحله‌ی کار <small class="note">(کار در همین تب می‌نشیند)</small></span><div class="chips">${L4T.map(([k,l])=>`<button type="button" class="chip" data-lofor="${k}" aria-pressed="${LO.for===k}">${l}</button>`).join('')}</div></div>
    <div class="grp"><span>بیمار</span><div class="seg l4mode"><button type="button" data-l4m="site" aria-pressed="${N.mode==='site'}">بیمار پرونده‌دار سایت</button><button type="button" data-l4m="ext" aria-pressed="${N.mode==='ext'}">بیمار کلینیک دیگر</button></div>${pat}</div>
    <div class="payform h9form">${sheet}${files}</div>`;
  const q=$('l4pq');if(q)q.oninput=()=>{N.pq=q.value;clearTimeout(N.t);N.t=setTimeout(async()=>{const n=++N.n,v=convertDigitsToLatin(N.pq).trim();if(v.length<2){N.res=[];const r=$('l4pr');if(r)r.innerHTML='';return}
    try{const j=await api('lab4Pats',{q:v});if(n!==N.n||!L4N)return;N.res=j.items||[];const r=$('l4pr');if(r)r.innerHTML=newLabOrderPatientsHTML()}catch(e){}},300)};
  if(sc)sc.scrollTop=top}

/* lab only: which account the order is charged to */
function addNewOrderAccount(){try{if(!L4N||ROLE!=='lab')return;const body=$('l4nBody');if(!body||body.querySelector('#l5nac'))return;
  const g=body.querySelector('.l4mode');if(g)g.closest('.grp').insertAdjacentHTML('afterend',`<div class="grp"><span>طرف حساب</span><select id="l5nac"><option value="">${L4N.mode==='site'?'— طرف حساب کلینیک خودمان —':'— انتخاب طرف حساب —'}</option>${labAccountOptionsHTML(L4N.acct||'')}</select></div>`);
  const s=$('l5nac');if(s)s.onchange=()=>{L4N.acct=s.value;const a=findLabAccount(s.value);const c=$('l4cl');if(a&&c&&!c.value)c.value=a.clinic||a.name}}catch(e){}}

/* stage chips move into the order sheet; the due date is hidden for another clinic's patient; photo kind; note that nothing is required */
function arrangeNewOrderForm() {
  try { const body = $('l4nBody'); if (!body || !L4N || !LO) return; const ext = L4N.mode === 'ext', form = body.querySelector('.h9form');
    const st = body.querySelector('.l4stage'), mt = form && [...form.querySelectorAll('span')].find(s => /روش قالب‌گیری/.test(s.textContent));
    if (st && mt && mt.parentElement && !form.contains(st)) { const lab = st.querySelector('span'); if (lab) lab.innerHTML = 'مرحله‌ی کار:'; st.classList.add('m36stage'); mt.parentElement.insertAdjacentElement('beforebegin', st) }
    const due = form && form.querySelector('#lo_due'), sch = due && due.closest('.h9sch'); if (sch) sch.hidden = ext;
    body.querySelectorAll('[data-lometh]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lometh === LO.meth));
    const fl = body.querySelector('.l3files'); if (fl && !body.querySelector('#m36pk')) { const k = L4N.m36pk || 'ophoto'; fl.insertAdjacentHTML('afterend', `<div class="grp" id="m36pk"><span>عکس‌هایی که بارگذاری می‌کنید چه هستند؟</span><div class="seg"><button type="button" data-m36pk="ophoto" aria-pressed="${k === 'ophoto'}">عکس دستورکار</button><button type="button" data-m36pk="pphoto" aria-pressed="${k === 'pphoto'}">عکس بیمار</button></div></div>`) }
    if (ext) { const n = body.querySelector('.l4mode ~ small.note, .l4mode ~ .note'); const c = $('l4cl'); if (c && !body.querySelector('#m36free')) c.closest('label').insertAdjacentHTML('afterend', '<small class="note" id="m36free">هیچ خانه‌ای الزامی نیست؛ هر چه دارید پر کنید.</small>') }
  } catch (e) { console.error('m36 l4n', e) } }

function renderNewLabOrder(fresh) {
  /* another clinic's patient: the impression method starts as «scan» (set once) */
  try { if (L4N && LO && L4N.mode === 'ext' && !L4N.m36m) { L4N.m36m = 1; if (!LO.meth) LO.meth = 'scan' } } catch (e) { }
  drawNewOrderForm(fresh);
  addNewOrderAccount();
  try { if (L4N && ROLE === 'lab') setupLabOrderCenter() } catch (e) { console.error('lab8 l4n', e) }
  arrangeNewOrderForm() }
function pickNewLabOrderPatient(p){const H=LO.h9,M=p.map||{},K=Object.keys(M);L4N.pid=p.id;H.name=p.name||'';H.age=p.age||'';if(p.doc&&!H.doc)H.doc=p.doc;if(p.brand)H.brand=p.brand;
  H.base=(K.length?K.filter(k=>M[k]==='a'):(p.imp||[])).filter(isTooth);H.pon=K.filter(k=>M[k]==='p').filter(isTooth);try{applyWorkOrderSheet()}catch(e){}renderNewLabOrder(true)}
async function registerLabOrder(b){
  const S=(L5.boot||{}).set||{};if(L4N){const s=$('l5nac');if(s)L4N.acct=s.value;if(L4N.mode==='ext'&&L4N.acct&&!String(L4N.clinic||'').trim()){const a=findLabAccount(L4N.acct),c=$('l4cl');if(a&&c){c.value=a.clinic||a.name}}}
  if(Number(S.color_required)&&LO&&LO.h9){try{readWorkOrderSheet()}catch(e){}if(!String(LO.h9.shade||'').trim()){const m=$('l4nMsg');if(m){m.className='msg err';m.textContent='رنگ کار را انتخاب کنید (در تنظیمات الزامی است).'}return}}
  const m=$('l4nMsg'),err=t=>{m.className='msg err';m.textContent=t;m.scrollIntoView({block:'center'})};if(!L4N||!LO)return;
  if(V9&&V9.on)return err('اول ضبط صدا را تمام کنید.');
  readNewLabOrder();try{readWorkOrderSheet();applyWorkOrderSheet()}catch(e){}const H=LO.h9,N=L4N;
  if(!LFOR[LO.for]||!getLabStageLabel(LO.for))return err('مرحله‌ی کار را انتخاب کنید.');
  if(N.mode==='site'&&!N.pid)return err('بیمار را جست‌وجو و انتخاب کنید، یا «بیمار کلینیک دیگر» را بزنید.');
  if(N.mode==='ext'){if(!String(H.name||'').trim())return err('نام بیمار را در برگه بنویسید.');if(!String(N.clinic||'').trim())return err('نام کلینیک را بنویسید.')}
  if(!LO.due)return err('تاریخ تحویل را درست وارد کنید.');
  if(!LO.teeth.length&&!H.draw&&!listVoiceFiles().length)return err('دندان‌ها (پایه/پونتیک) را روی برگه بزنید یا توضیح بنویسید.');
  b.disabled=true;if(!b.dataset.sid)b.dataset.sid=uuid();if(!b.dataset.lid)b.dataset.lid=uuid();const lid=b.dataset.lid,f0=LO.for;
  let files=LOF.slice();try{const sh=await drawWorkOrderSheetImage();files.unshift(sh)}catch(e){}files=files.concat(listVoiceFiles());
  m.className='msg';m.textContent='در حال ثبت…';
  try{const r=await api('lab4New',{id:N.mode==='site'?N.pid:'',name:H.name,clinic:N.mode==='ext'?N.clinic:'',lid,due:LO.due,sendId:b.dataset.sid,
      order:{for:LO.for,meth:LO.meth,teeth:LO.teeth,pon:(LO.pon||[]).filter(k=>LO.teeth.includes(k)),type:LO.type,mat:LO.mat,abut:LO.abut,ret:LO.ret,shade:LO.shade,sys:LO.sys,doc:LO.doc||H.doc,note:LO.note,by:USERNAME||'لابراتوار'}});
    let bad='';for(let i=0;i<files.length;i++){const f=files[i];try{await uploadLabFile(lid,f,/\.(jpe?g|png|webp|heic)$/i.test(f.name)?'photo':'scan',q=>{m.textContent=`بارگذاری فایل ${fa(i+1)} از ${fa(files.length)}: ${f.name} — ${fa(Math.round(q*100))}٪`})}catch(e){bad=f.name+': '+e.message;break}}
    $('l4nSheet').hidden=true;L4N=null;LO=null;LOF=[];LB.seg='s_'+f0;TILE='s_'+f0;
    if(bad)alertMsg('کار ثبت شد ولی بارگذاری فایل کامل نشد ('+bad+'). از «جزئیات و فایل‌ها» دوباره بگذارید.');
    toast(`کار #${formatLabOrderNumber(r.no)} در تب «${getLabStageLabel(f0)}» ثبت شد.`);pollLabOrders(true)}
  catch(e){err(e.message);b.disabled=false}}
/* check, register, then let the stage filter follow the new order */
async function submitLabOrder(b){
  if(L4N&&LO&&!checkLabOrderRequired('l4nMsg'))return;
  const seg=LB.seg;
  await registerLabOrder(b);
  try{if(LB.seg!==seg&&/^s_/.test(LB.seg)&&L7.stage!=='all')L7.stage=LB.seg.slice(2)}catch(e){}
}
async function saveNewLabOrder(b){
  if(L4N&&LO&&L4N.mode==='ext')return saveOutsideLabOrder(b);
  M36.upk=(L4N&&L4N.m36pk)||'ophoto';
  try{await submitLabOrder(b)}finally{M36.upk=''}
}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-l4new],[data-l4find],[data-l4ready],[data-l4open],[data-l4m],[data-l4pick],[data-l4unpick]');if(!t)return;
  if(t.hasAttribute('data-l4new')){openNewLabOrder();return}
  if(t.hasAttribute('data-l4find')){openLabOrderSearch();return}
  if(t.dataset.l4ready){e.stopPropagation();markLabOrderReady(t.dataset.l4ready,t);return}
  if(t.dataset.l4open){const q=$('l4sSheet');if(q)q.hidden=true;openLabOrderSheet(t.dataset.l4open);return}
  if(!L4N)return;
  if(t.dataset.l4m){readNewLabOrder();L4N.mode=t.dataset.l4m;renderNewLabOrder();return}
  if(t.dataset.l4pick!==undefined){const p=L4N.res[Number(t.dataset.l4pick)];if(p)pickNewLabOrderPatient(p);return}
  if(t.hasAttribute('data-l4unpick')){L4N.pid='';L4N.res=[];L4N.pq='';LO.h9.name='';LO.h9.age='';LO.h9.base=[];LO.h9.pon=[];renderNewLabOrder(true);return}});});
