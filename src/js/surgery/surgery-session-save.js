/* surgery day: check the session, show it for one review, then save */
let SGP=null;
/* reviewSurgerySessionBase: the base of reviewSurgerySession (it returns early on every check; the post-steps in reviewSurgerySession still run, as before) */
function reviewSurgerySessionBase(t){if(!SURG)return;const m=$('sgMsg');m.className='msg err';
  const by=$('sg_by').value.trim();if(!by){m.textContent='نام جراح را بنویسید.';$('sg_by').focus();return}
  const needA=SECTIONS.some(x=>!SOLO.includes(x.id)&&rowUsed({s:SURG.s,brand:'ko',pay:{}},x));
  if(false){m.textContent='پزشک دستیار امروز را از بالای صفحه انتخاب کنید.';$('sgAsst').scrollIntoView({behavior:'smooth',block:'center'});return}
  const keys=sessionImplantTeeth(),sel=keys.map(o=>o.k);
  const miss=sel.filter(k=>!(SURG.imp[k]&&SURG.imp[k].b&&SURG.imp[k].d&&SURG.imp[k].l));
  if(miss.length){m.textContent='برند و سایز ایمپلنتِ این دندان‌ها ثبت نشده: '+toothTxt(miss);return}
  /* tooth counts: plan «total count» and All on X / overdenture fixtures must match the teeth picked */
  const bad=[];SECTIONS.forEach(x=>{const st=SURG.s[x.id];['U','L'].forEach(j=>{const want=countNeededTeeth(x.id,j),got=teethSel(st,j),jl=j==='U'?'فک بالا':'فک پایین';
    if(x.sgt){if(want!==got)bad.push(`${x.t} ${jl}: ${fa(want)} پایه، ولی ${fa(got)} دندان زده شده`)}
    else if(want&&got>want)bad.push(`${x.t} ${jl}: در طرح ${fa(want)} عدد، ولی ${fa(got)} دندان زده شده`)})});
  if(bad.length){m.innerHTML='تعداد دندان‌ها با طرح نمی‌خواند:<br>'+bad.map(esc).join('<br>');return}
  const used=SECTIONS.some(x=>rowUsed({s:SURG.s,brand:'ko',pay:{}},x));
  if(!used&&!(typeof m31OthAny==='function'&&m31OthAny())){m.textContent='هیچ کاری برای این جلسه علامت نخورده. از فهرست‌های کناری درمان انجام‌شده را باز کنید و علامت بزنید.';return}
  m.textContent='';
  const imp={};sel.forEach(k=>imp[k]=SURG.imp[k]);
  const fu=[...document.querySelectorAll('[data-fu]')].filter(c=>c.checked).map(c=>c.dataset.fu);
  const usedX=SECTIONS.filter(x=>rowUsed({s:SURG.s,brand:'ko',pay:{}},x)),sa={},sa2={};usedX.forEach(x=>{if(SOLO.includes(x.id))return;if(SURG.sa[x.id]&&SURG.sa[x.id]!==SURG.asst)sa[x.id]=SURG.sa[x.id];if(SURG.sa2[x.id])sa2[x.id]=SURG.sa2[x.id]});
  const unc=$('sg_unc').checked?SURG.unc:0;
  const ses={fu,n:SURG.prev.length+1,at:new Date().toISOString(),jalali:jalali(new Date()).slash,by,asst:needA?SURG.asst:'',sa,sa2,st:secondAssistantUnits(usedX),unc,tmp:($('sg_tmp')&&$('sg_tmp').checked)?1:0,note:'',s:sectionsToDoc(SURG.s),imp};
  const fin=$('sg_fin').checked,all=SURG.prev.concat([ses]);
  const left=fin?describeUsedSections(remainingSections(SURG.plan,all)):[];
  SGP={ses,fin,all};
  const FUN={numb:'فردا: چک بی‌حسی',week:'یک هفته بعد: چکاپ',suture:'دو هفته بعد: کشیدن بخیه'};
  $('srBody').innerHTML=`<p class="note"><b>${esc(SURG.rec.h.name||'')}</b> · جلسه‌ی ${fa(ses.n)} · ${esc(ses.jalali)} · جراح: ${esc(by)}${needA?' · دستیار: '+esc(SURG.asst):''}</p>`+
    `<h4 style="margin:6px 0 2px">کارهای این جلسه</h4><ul class="rvl">${usedX.map(x=>`<li><b>${esc(x.t)}:</b> ${esc(describeSection(SURG.s,x)||'—')}${SOLO.includes(x.id)?` <i>(جراح: ${esc(by)})</i>`:` <i>(دستیار: ${esc(assistantUnitsText({s:SURG.s,sa,sa2,st:secondAssistantUnits(usedX),asst:SURG.asst,by},x)||[sa[x.id]||SURG.asst,sa2[x.id]].filter(Boolean).join('، '))})</i>`}</li>`).join('')}</ul>`+
    (keys.length?`<h4 style="margin:6px 0 2px">ایمپلنت‌ها (${fa(keys.length)} عدد)</h4><ul class="rvl">${keys.map(({k,id})=>`<li>${esc(toothTxt([k]))}${id!=='imp'?' ('+esc(SEC[id].t)+')':''} — ${esc(impTxt(SURG.imp[k]))}</li>`).join('')}</ul>`:'')+
    `<h4 style="margin:6px 0 2px">پیگیری‌ها</h4><p class="note" style="margin:0">${fu.length||unc?fu.map(k=>FUN[k]).concat(unc?[(unc===4?'چهار':'سه')+' ماه بعد: آنکاوری']:[]).join('، '):'بدون پیگیری'}</p>`+
    (!unc&&keys.some(({k})=>SURG.imp[k].ht==='cover')?`<div class="banner" style="margin-top:6px"><span class="rvbad">ایمپلنت با کاور اسکرو ثبت شده ولی نوبت آنکاوری زده نشده.</span></div>`:'')+
    (fin?`<p class="note" style="margin-top:8px"><b>این آخرین جلسه است؛ درمان جراحی بسته می‌شود.</b></p>`+(left.length?`<div class="banner" style="margin-top:6px"><span class="rvbad">این موارد طرح هنوز انجام نشده:</span><ul class="rvl">${left.map(l=>`<li>${esc(l.t)}: ${esc(l.d)}</li>`).join('')}</ul>اگر عمداً انجام نمی‌شوند تأیید کنید؛ وگرنه «این آخرین جلسه است» را بردارید.</div>`:''):'');
  $('srOk').textContent=fin&&left.length?'با وجود موارد باقی‌مانده، ثبت و پایان جراحی':'تأیید و ثبت جلسه';
  $('srMsg').textContent='';$('sgRev').hidden=false}
/* reviewSurgerySession: final version, layers folded in run order — m45a's pre-check (stops at m45a: m46c still runs), m31's pre-check (stops at m31: m45a and
   m46c still run), the base (reviewSurgerySessionBase), then the post-steps of m31, m45a, m46c */
function reviewSurgerySession(t){let r;
  m45a:{ /* m45a (3) (owner, 2026-11-17, was js/surgery/104-m45a.js): a tooth that already got an implant in an earlier session and is recorded as «جدید» again asks for a confirmation */
  try{if(SURG&&!SURG.arc){const D=repeatedImplantTeeth(),key=D.map(d=>d.k).sort().join();
    if(D.length&&SURG.m45ack!==key){askInDialog({title:'این دندان قبلاً ایمپلنت گرفته است',msg:D.map(d=>toothTxt([d.k])+' در جلسه‌ی '+fa(d.n)).join('؛ ')+' ایمپلنت گرفته و حالا دوباره «جدید» ثبت شده است. اگر ایمپلنت قبلی فیل شده، روی دندان بزنید و دلیل را «کاشت مجدد» بگذارید (فیکسچر رایگان حساب می‌شود). همین‌طور «جدید» ثبت شود؟',ok:'بله، «جدید» ثبت شود',cancel:'برمی‌گردم و اصلاح می‌کنم'}).then(y=>{if(y&&SURG){SURG.m45ack=key;reviewSurgerySession(t)}});break m45a}}}catch(e){console.error('m45a dup',e)}
  m31:{ /* m31 (owner, 2026-11-16, was js/surgery/079-m31.js): the session, the review and the money of «سایر درمان‌ها» */const m=$('sgMsg');try{if(SURG){const bad=m31OthList().find(o=>!o.t);if(bad){m.className='msg err';m.textContent='در «سایر درمان‌ها» برای مبلغ '+fa(bad.amt)+' نام درمان نوشته نشده است.';SURG.m31oth=true;renderSurgeryDay();const c=$('m31Oth');if(c)c.scrollIntoView({behavior:'smooth',block:'center'});break m31}}}catch(e){}
  r=reviewSurgerySessionBase.apply(this,arguments);try{if(SURG&&SGP&&SGP.ses){const L=m31OthList().filter(o=>o.t);if(L.length){SGP.ses.oth=L;const b=$('srBody');if(b)b.insertAdjacentHTML('beforeend',`<h4 style="margin:6px 0 2px">سایر درمان‌ها</h4><ul class="rvl">${L.map(o=>`<li><b>${esc(o.t)}</b>${o.amt?' — '+fa(o.amt)+' تومان':' — بدون مبلغ'}</li>`).join('')}</ul>`)}else delete SGP.ses.oth}}catch(e){} }
  /* m45a (1): the suture goes with the session and the review */try{if(SURG&&typeof SGP!=='undefined'&&SGP&&SGP.ses){if(m45aSUT[SURG.sut]){SGP.ses.sut=SURG.sut;const b=$('srBody');if(b&&!b.querySelector('.m45r'))b.insertAdjacentHTML('beforeend',`<p class="m45r" style="margin:6px 0 0"><b>بخیه:</b> ${m45aSUT[SURG.sut]}</p>`)}else delete SGP.ses.sut}}catch(e){} }
  /* m46c (owner, 2026-11-17, was js/surgery/108-m46c.js): teeth, count and doctor of «سایر خدمات» go with the session and the review */
  try{if(SURG&&typeof SGP!=='undefined'&&SGP&&SGP.ses){const R=m46cRows(),L=R.map(o=>{const x=o.x||{};return {teeth:(x.teeth||[]).slice(),n:Number(x.n)||0,doc:x.doc||''}});
    if(Array.isArray(SGP.ses.oth)&&SGP.ses.oth.length===L.length&&L.some(x=>x.teeth.length||x.n||x.doc)){SGP.ses.othx=L;m46cStash();
      const b=$('srBody');if(b){const h4=[...b.querySelectorAll('h4')].find(h=>/سایر درمان‌ها|سایر خدمات/.test(h.textContent));if(h4){h4.textContent=m46cLBL;const ul=h4.nextElementSibling;if(ul)[...ul.querySelectorAll('li')].forEach((li,i)=>{const tx=m46cXTxt(L[i]);if(tx&&!li.querySelector('.m46r'))li.insertAdjacentHTML('beforeend',` <small class="m46r">(${esc(tx)})</small>`)})}}}
    else delete SGP.ses.othx}}catch(e){console.error('m46c save',e)}return r}
/* commitSurgerySessionBase: the base of commitSurgerySession (m38 in commitSurgerySession awaits it, then looks at what happened) */
async function commitSurgerySessionBase(t){if(!SURG||!SGP)return;const m=$('srMsg');const {ses,fin,all}=SGP;
  const a0=surgeryActualCost(SURG.rec,all),actual=(typeof isCashDiscountOn==='function'&&isCashDiscountOn(SURG.rec))?a0-discAmt(SURG.rec,a0):a0,planned=planTotal(SURG.rec);
  t.disabled=true;m.className='msg';m.textContent='در حال ثبت…';
  try{await api('surgSave',{id:SURG.id,session:ses,finish:fin,actual,planned,brand:SURG.rec.brand,sendId:SURG.sid},{timeout:12000,tries:3});
    try{localStorage.removeItem(SGDK(SURG.id))}catch(e){}SURG.dirty=false;
    const RXID=SURG.id,rec=SURG.rec,sg={sessions:all,finished:fin,actual,planned,diff:actual-planned};SGP=null;$('sgRev').hidden=true;
    toast(fin?`جراحی ${rec.h.name} ثبت شد و درمان جراحی به پایان رسید.`:`جلسه‌ی ${fa(all.length)} جراحی ${rec.h.name} ثبت شد.`);
    show('queue');pollQueue(true);if(fin){openSurgeryDoneSheet(rec,sg,false);SD.pid=RXID}}
  catch(e){m.className='msg err';m.textContent=e.message}finally{t.disabled=false}}
/* commitSurgerySession: final version — m38 (owner, 2026-11-17, was js/surgery/085-m38.js): a surgery session that cannot reach the server (no internet) is kept
   on this device and sent by itself when the connection is back (the queue, JUST, save and bar live in the m38 IIFE: window.m38) */
async function commitSurgerySession(t){m38.setJust(null);const id=SURG&&SURG.id,nm=SURG&&SURG.rec&&SURG.rec.h&&SURG.rec.h.name||'';
  await commitSurgerySessionBase.apply(this,arguments);
  if(!m38.just())return;const o=m38.just();m38.setJust(null);o.name=nm;m38.save();
  try{localStorage.removeItem(SGDK(id))}catch(e){}try{localStorage.removeItem(M31K(id))}catch(e){}
  try{if(SURG)SURG.dirty=false;SGP=null;$('sgRev').hidden=true;$('srMsg').textContent=''}catch(e){}
  try{show('queue')}catch(e){}m38.bar();
  try{toast('اینترنت قطع است. جلسه‌ی جراحی '+nm+' روی این دستگاه نگه داشته شد و با وصل شدن اینترنت خودکار ثبت می‌شود.',true)}catch(e){}}

