/* the lab order form inside the patient file */


/* ---------- ponly: prosthesis-only patients, abutment/pontic required in the lab order, full patient info for the prosthesis doctor ---------- */
const l4Map=j=>(j&&j.pros&&j.pros.map)||{};
const l4HasA=j=>Object.values(l4Map(j)).includes('a');

/* prosthesis doctor: patient info + abutment/pontic on top of the lab order */
function l4Info(j){const r=fromDoc(PF.id,j.data||{}),h=r.h||{},imp=implantsOf(j),ms=medShort(r.med);let lines=[];try{lines=secLines(r.s||{})}catch(e){}
  const kv=[['نام',h.name],['سن',h.age&&faD(h.age)],['موبایل',h.phone&&faD(h.phone)],['پزشک طرح',h.doc],['پذیرش',h.date]].filter(x=>x[1]);
  return `<section class="l4info"><div class="row1"><b>اطلاعات بیمار</b>${h.pOnly?'<span class="pill wait">فقط پروتز · ایمپلنت در جای دیگر</span>':''}</div>
    <div class="l2info">${kv.map(([k,v])=>`<div><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>
    <div class="meta"><b>سابقه‌ی پزشکی:</b> ${ms?`<span class="late">${esc(ms)}</span>`:'مورد خاصی ثبت نشده'}${r.note?' · '+esc(r.note):''}</div>
    ${lines.length?`<div class="meta"><b>طرح تأییدشده:</b> ${lines.map(l=>esc(l.t)+(l.d&&l.d!=='—'?' ('+esc(l.d)+')':'')).join(' · ')}</div>`:''}
    <div class="meta"><b>ایمپلنت‌ها:</b> ${Object.keys(imp).length?Object.keys(imp).map(k=>esc(toothTxt([k]))+' '+esc(impTxt(imp[k]))).join('؛ '):h.pOnly?'در جای دیگر کاشته شده؛ برند و سیستم را در «سیستم ایمپلنت» بنویسید':'در جلسات جراحی ثبت نشده'}</div></section>`}
/* pfPros layer: folded into pfPros__2 (js/core/001-perf1.js) */
/* loForm layer: folded into loForm__2 (js/core/001-perf1.js) */


/* ---------- lab3: one-click «انجام شد» uses the existing data-l2step handler ---------- */

/* ---------- psess: «جلسه‌ی پروتز» — full read-only file for the prosthesis doctor + work of this session + lab order ---------- */
const L5W={impr:'قالب‌گیری',rscr:'امتحان رزین پیچ‌شونده',rabt:'امتحان رزین اباتمنت',deliv:'تحویل روکش',other:'سایر'};
/* L5: one var; its value at load is the lab5 state object (was set by a second «var L5» at lab5, 2026-10-30; nothing reads L5 in between) */
var L5={sec:'bench',mine:0,boot:null,list:{},led:{},rep:null,fm:{},seenNf:null,notified:{},open:{}},QPSESS=[];
async function l5Open__0(id,name,aid){LOF=[];await openFile(id,name,'pros');if(!PF||PF.id!==id)return;
  if(!PF.j.pros){toast('مرحله‌ی پروتز این بیمار شروع نشده؛ در پرونده «شروع از قالب‌گیری» را بزنید.',1);return}
  L5={id,aid:aid||'',work:'',res:'',note:''};PF.sess=L5;const st=PF.j.pros.stage;L5.work=['heal','tmpd','impr','lab'].includes(st)?'impr':st==='deliv'?'deliv':PR2.TEST&&PR2.TEST.includes(st)?(st==='rabt'?'rabt':'rscr'):'';
  if(L5.work&&!LO)loInit(PF.j);renderFile();try{$('pfSheet').querySelector('.in').scrollTop=0}catch(e){}}
/* l5Open layer 1 (was js/prosthesis/034-pk4.js) */
async function l5Open(){const r=await l5Open__0.apply(this,arguments);try{if(L5&&!L5.pk4){pk4Reset();renderFile()}}catch(e){}return r}
function l5Read(){if(!L5)return;const n=$('ps_note');if(n)L5.note=n.value;try{if(LO)loRead()}catch(e){}}
function l5Hist(j){const sg=j.surg||{},ses=sg.sessions||[],pr=j.pros||{},labs=j.labs||[];let h='';
  h+=`<div class="l5sec"><b>جلسات جراحی</b>${ses.length?`<ul>${ses.map(ss=>{let ll=[];try{ll=secLines(secFrom(ss.s||{}))}catch(e){}const imp=Object.keys(ss.imp||{});return `<li><b>جلسه‌ی ${fa(ss.n||0)}</b><small>${esc(jd(ss.at))}${ss.by?' · '+esc(ss.by):''}</small><div>${esc(ll.map(l=>l.t+(l.d&&l.d!=='—'?' ('+l.d+')':'')).join(' · '))}</div>${imp.length?`<div>ایمپلنت: ${esc(imp.map(k=>toothTxt([k])+' '+impTxt(ss.imp[k])).join('؛ '))}</div>`:''}</li>`}).join('')}</ul>`:'<div class="meta">جلسه‌ی جراحی در این کلینیک ثبت نشده.</div>'}</div>`;
  const S=Array.isArray(pr.sess)?pr.sess:[];if(S.length)h+=`<div class="l5sec"><b>جلسه‌های پروتز قبلی</b><ul>${S.slice().reverse().map(s=>`<li><b>${esc(L5W[s.work]||s.work)}${s.res?(s.res==='ok'?' — تأیید':' — اصلاح'):''}</b><small>${esc(jd(s.at))}${s.by?' · '+esc(s.by):''}</small>${s.note?'<div>'+esc(s.note)+'</div>':''}</li>`).join('')}</ul></div>`;
  if(labs.length)h+=`<div class="l5sec"><b>سفارش‌های لابراتوار</b><ul>${labs.slice().reverse().map(l=>{const d=l.data||{};return `<li><b>${l.no?'#'+esc(faD(l.no))+' · ':''}${esc(LST[l.st]||l.st)}</b><small>${esc(jd(l.created))}</small><div>${esc([LFOR[d.for]||'',d.wt||'',toothTxt(d.teeth||[]),l2CurTxt(d)].filter(Boolean).join(' · '))}</div>${l2Btn(l)}</li>`}).join('')}</ul></div>`;
  if((pr.log||[]).length)h+=`<div class="l5sec"><b>سابقه‌ی مراحل پروتز و آنکاوری</b><ul>${pr.log.slice().reverse().slice(0,25).map(g=>`<li><b>${esc(PSTN[g.k]||pr2Lbl(g.k,pr2T(pr))||g.k)}</b><small>${esc(jt(g.at))}${g.by?' · '+esc(g.by):''}</small>${g.note?'<div>'+esc(g.note)+'</div>':''}</li>`).join('')}</ul></div>`;
  return h}
function l5Render__0(){const {j}=PF,s=L5,name=(fromDoc(PF.id,j.data||{}).h||{}).name||'';$('pfTitle').textContent='جلسه‌ی پروتز · '+name;
  const stg=j.pros?(PSTN[j.pros.stage]||pr2Lbl(j.pros.stage,pr2T(j.pros))||j.pros.stage):'';
  let w=`<section class="l5work"><h3>کار این جلسه</h3><div class="meta">مرحله‌ی فعلی: <b>${esc(stg)}</b></div>
    <div class="chips">${Object.keys(L5W).map(k=>`<button type="button" class="chip" data-l5w="${k}" aria-pressed="${s.work===k}">${L5W[k]}</button>`).join('')}</div>`;
  if(s.work==='rscr'||s.work==='rabt')w+=`<div class="grp"><span>نتیجه‌ی امتحان</span><div class="chips"><button type="button" class="chip" data-l5r="ok" aria-pressed="${s.res==='ok'}">تأیید — مرحله‌ی بعد</button><button type="button" class="chip" data-l5r="redo" aria-pressed="${s.res==='redo'}">اصلاح — برگشت به لابراتوار</button></div></div>`;
  w+=`<label class="f full">توضیح پزشک${s.work==='other'||s.res==='redo'?' (لازم)':' (اختیاری)'}<textarea id="ps_note" rows="2">${esc(s.note||'')}</textarea></label>`;
  if(s.work){if(!LO)loInit(j);let lf='';try{lf=loForm(j)}catch(e){lf=''}lf=lf.replace(/<div class="btns"><button class="btn" type="button" id="loSend">[\s\S]*?<\/div><\/div>$/,'</div>');w+=lf+'<p class="note">سفارش لابراتوار اختیاری است؛ با «ثبت جلسه بدون سفارش» پرونده به کارتابل منشی می‌رود و بعداً از پرونده سفارش ثبت می‌شود.</p>'}
  w+=`<div class="msg" id="l5Msg"></div></section>`;
  $('pfBody').innerHTML=`<p class="l5ro">پرونده فقط برای دیدن است؛ مشخصات و کارهای انجام‌شده از این صفحه تغییر نمی‌کند.</p>`+h9Sum(j)+w;
  const A=[];if(s.work)A.push(`<button class="btn main" type="button" id="l5Lab">ثبت جلسه و ارجاع به لابراتوار</button><button class="btn ghost" type="button" id="l5Save">ثبت جلسه بدون سفارش</button>`);else A.push(`<button class="btn main" type="button" id="l5Save">ثبت جلسه</button>`);
  A.push(`<button class="btn ghost sm" type="button" id="l5Full">پرونده‌ی کامل</button><button class="btn ghost sm" id="pfClose" type="button">بستن</button>`);$('pfActs').innerHTML=A.join('')}
/* l5Render layer 1 (was js/tasks/033-pk3.js) */
function l5Render__1(){const r=l5Render__0.apply(this,arguments);try{const b=$('pfBody');if(b&&PF&&PF.id){const st=PF.j&&PF.j.ntStage||'impr';const ro=b.querySelector('.l5ro');b.insertAdjacentHTML(ro?'afterbegin':'afterbegin',pk3Panel(PF.id,st,{name:$('pfTitle').textContent.replace(/^.*·\s*/,'')}));if(ro)ro.insertAdjacentElement('afterend',b.querySelector('.pk3n'));pk3Fill(b.querySelector('.pk3n'))}}catch(e){}return r}
/* l5Render layer 2 (was js/prosthesis/034-pk4.js) */
function l5Render__2(){const r=l5Render__1.apply(this,arguments);try{if(!L5)return r;if(!L5.pk4)pk4Reset();const w=document.querySelector('#pfBody .l5work');if(!w)return r;const ch=w.querySelector('.chips');if(ch&&!w.querySelector('.pk4b'))ch.insertAdjacentHTML('afterend',pk4Block());if(!document.querySelector('#pfBody .pk4h')){const pv=pk4Prev(PF.j);if(pv)w.insertAdjacentHTML('beforebegin',pv)}}catch(e){}return r}
/* l5Render layer 3 (was js/reception/043-q6.js) */
function l5Render__3(){const r=l5Render__2.apply(this,arguments);try{const b=$('pfBody');if(b&&PF&&PF.id&&PF.j){const w=b.querySelector('.l5work');(w||b).insertAdjacentHTML(w?'afterend':'afterbegin',q6StripHTML(PF.j.files||[],PF.id))}}catch(e){}return r}
/* l5Render layer 4 (was js/prosthesis/109-m47a.js, m47a 2026-11-17) */
function l5Render(){try{if(L5&&L5.m47)m47Fill()}catch(e){}const r=l5Render__3.apply(this,arguments);try{m47Paint()}catch(e){console.error('m47a',e)}return r}

async function l5Submit__0(withLab,b){l5Read();const m=$('l5Msg'),s=L5,j=PF.j,err=t=>{m.className='msg err';m.textContent=t;m.scrollIntoView({block:'center'})};
  if(!s.work)return err('کار این جلسه را انتخاب کنید.');if((s.work==='rscr'||s.work==='rabt')&&!s.res)return err('نتیجه‌ی امتحان را بزنید.');if((s.work==='other'||s.res==='redo')&&!String(s.note).trim())return err('توضیح را بنویسید.');
  const p={id:PF.id,aid:s.aid,work:s.work,result:s.res,note:s.note,by:USERNAME||ROLE_LBL[ROLE]};
  if(s.work==='impr'&&LO)p.imp={meth:LO.meth,shade:LO.shade,abut:LO.abut,ret:LO.ret};
  if(withLab){if(!l4HasA(j))return err('اول «تعیین پایه و پونتیک» را بزنید.');if(!LO.due)return err('تاریخ تحویل را درست وارد کنید.');if(!LO.teeth.length)return err('دندان‌های سفارش را انتخاب کنید.');
    p.lid=uuid();p.due=LO.due;p.order={for:LO.for,meth:LO.meth,teeth:LO.teeth,pon:(LO.pon||[]).filter(k=>LO.teeth.includes(k)),type:LO.type,mat:LO.mat,abut:LO.abut,ret:LO.ret,shade:LO.shade,sys:LO.sys,doc:LO.doc,note:LO.note}}
  if(!b.dataset.sid)b.dataset.sid=uuid();p.sendId=b.dataset.sid;
  b.disabled=true;m.className='msg';m.textContent='در حال ثبت…';const files=withLab?LOF.slice():[];
  try{const r=await api('prosSess',p);let bad='';
    for(let i=0;i<files.length;i++){const f=files[i];try{await l2Upload(r.lid,f,/\.(jpe?g|png|webp|heic)$/i.test(f.name)?'photo':'scan',q=>{m.textContent=`بارگذاری فایل ${fa(i+1)} از ${fa(files.length)}: ${f.name} — ${fa(Math.round(q*100))}٪`})}catch(e){bad=f.name+': '+e.message;break}}
    LO=null;LOF=[];const nm=$('pfTitle').textContent;L5=null;PF.sess=null;$('pfSheet').hidden=true;
    if(bad)alertMsg('جلسه ثبت شد و سفارش به لابراتوار رفت، ولی بارگذاری فایل کامل نشد ('+bad+'). از «مراحل، فایل‌ها و اسکن» دوباره بگذارید.');
    toast(withLab?`جلسه ثبت شد و سفارش${files.length?' با '+fa(files.length)+' فایل':''} به لابراتوار رفت.`:(r.msg||'جلسه ثبت شد؛ پرونده به کارتابل منشی رفت.'));
    pollQ(true);try{if(!$('viewPday').hidden)loadPday()}catch(e){}}
  catch(e){err(e.message)}finally{b.disabled=false}}
/* l5Submit layer 1 (was js/core/001-perf1.js) */
async function l5Submit__1(withLab,b){if(withLab&&LO&&LO.h9){try{loRead();await h9Map()}catch(e){const m=$('l5Msg');if(m){m.className='msg err';m.textContent=e.message}return}
  try{const f=await h9Sheet();LOF=LOF.filter(x=>!/^برگه-دستورکار-/.test(x.name));LOF.unshift(f)}catch(e){}}return l5Submit__0.apply(this,arguments)}
/* l5Submit layer 2 (was js/core/001-perf1.js) */
async function l5Submit__2(withLab,b){if(withLab&&LO&&LO.h9){loRead();if(!LO.h9.base.length){const m=$('l5Msg');if(m){m.className='msg err';m.textContent=H9NEED;m.scrollIntoView({block:'center'})}return}}return l5Submit__1.apply(this,arguments)}
/* l5Submit layer 3 (was js/core/001-perf1.js) */
async function l5Submit__3(withLab,b){if(V9&&V9.on){alertMsg('اول ضبط صدا را تمام کنید.');return}if(withLab&&LO&&LO.h9){const V=v9Files();LOF=LOF.filter(f=>!V9EXT.test(f.name)).concat(V)}return l5Submit__2.apply(this,arguments)}
/* l5Submit layer 4 (was js/core/001-perf1.js) */
async function l5Submit__4(withLab,b){if(withLab&&LO&&!LFOR[LO.for]){const m=$('l5Msg');if(m){m.className='msg err';m.textContent='در برگه‌ی دستورکار «ساخت برای» را انتخاب کنید: رزین پیچ‌شونده، رزین اباتمنت، کار نهایی یا اباتمنت.';m.scrollIntoView({block:'center'})}return}return l5Submit__3.apply(this,arguments)}
/* l5Submit layer 5 (was js/core/001-perf1.js) */
async function l5Submit__5(withLab,b){if(withLab&&LO&&LO.h9&&!l8Check('l5Msg'))return;return l5Submit__4.apply(this,arguments)}
/* l5Submit layer 6 (was js/prosthesis/034-pk4.js) */
async function l5Submit__6(withLab,b){try{l5Read();const s=L5,m=$('l5Msg'),err=t=>{m.className='msg err';m.textContent=t;m.scrollIntoView({block:'center'})};
  if(s&&s.work){if(PK4_TEETH[s.work]&&!Object.keys(s.pt||{}).length)return err('دندان‌های پایه / پونتیک این جلسه را روی شکل بزنید.');if(s.work==='cem'&&!s.cem)return err('نوع چسب را انتخاب کنید (Kerr / GC / PC).');
    if(withLab&&PF&&PF.j&&PF.j.pros&&!l4HasA(PF.j)&&Object.values(s.pt||{}).includes('a'))PF.j.pros.map=Object.assign({},s.pt)}}catch(e){}return l5Submit__5.apply(this,arguments)}
/* l5Submit layer 7 (was js/prosthesis/109-m47a.js) */
async function l5Submit__7(withLab,b){if(withLab&&L5&&L5.m47&&LO&&PF&&PF.sess===L5)return m47Submit(b);return l5Submit__6.apply(this,arguments)}
/* l5Submit layer 8 (was js/lab/126-lb1.js) */
async function l5Submit(withLab, b) { return l5Submit__7.call(this, false, b) }
/* entry points: referral card, prosthesis-day cards, patient name */


__onReady(()=>{document.addEventListener('click',e=>{const nmEl=e.target.closest&&e.target.closest('[data-l5nm]');if(nmEl&&ROLE&&['surgery','doctor'].includes(ROLE)){l5Open(nmEl.dataset.l5nm,nmEl.dataset.l5n,nmEl.dataset.aid||'');return}
  const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.l5){e.stopImmediatePropagation();l5Open(t.dataset.l5,t.dataset.l5n,t.dataset.aid||'');return}
  if(!L5||!PF||PF.sess!==L5)return;
  if(t.dataset.l5w){l5Read();L5.work=t.dataset.l5w;L5.res='';if(L5.work&&!LO)loInit(PF.j);renderFile();return}
  if(t.dataset.l5r){l5Read();L5.res=t.dataset.l5r;renderFile();return}
  if(t.id==='l5Lab'){l5Submit(true,t);return}
  if(t.id==='l5Save'){l5Submit(false,t);return}
  if(t.id==='l5Full'){l5Read();PF.sess=null;L5=null;PF.tab='pros';renderFile();return}},true);
document.addEventListener('input',e=>{if(e.target&&e.target.id==='ps_note'&&L5)L5.note=e.target.value});});
function l5RenderStaff(){if(ROLE!=='staff')return;const pi=$('piList');if(!pi)return;const sec=pi.closest('.rsec');if(!sec)return;let b=$('l5Sec');
  if(!b){b=document.createElement('div');b.className='rsec';b.dataset.tile='pros';b.id='l5Sec';b.innerHTML='<h3 class="rsh k-pr">جلسه‌های پروتز امروز</h3><div class="list" id="l5List"></div>';sec.parentNode.insertBefore(b,sec)}
  const L=$('l5List');b.hidden=!QPSESS.length;L.innerHTML=QPSESS.map(x=>{const lab=x.lid?(x.lno?`سفارش لابراتوار #${faD(x.lno)} رفت`:'سفارش لابراتوار رفت'):x.work==='impr'?'<b class="late">سفارش لابراتوار ثبت نشد</b>':'';
    return `<div class="item"><div class="row1"><div><span class="nm">${esc(x.name)}</span><div class="meta"><b>${esc(L5W[x.work]||x.work||'')}${x.res?(x.res==='ok'?' — تأیید':' — اصلاح'):''}</b> انجام شد${x.by?' · '+esc(x.by):''}${lab?' · '+lab:''}</div>${x.note?`<div class="meta">${esc(x.note)}</div>`:''}</div>${x.next?'<span class="pill done">نوبت بعدی دارد</span>':x.stage==='done'?'<span class="pill done">تحویل شد</span>':'<span class="pill wait">نوبت بعدی لازم</span>'}</div>
      <div class="acts"><button class="btn sm${x.next?' ghost':' main'}" type="button" data-file="${esc(x.id)}" data-fname="${esc(x.name)}" data-ftab="pros">پرونده و نوبت بعدی</button></div></div>`}).join('')}

