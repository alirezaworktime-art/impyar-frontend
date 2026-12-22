/* ---------- patient file (timeline) ---------- */
let PF=null;
/* open the patient file sheet; the reception card of the file is added when its data arrives */
function openPatientFile(id,name,tab,lab){
  const opened=openFileWithSavedOrder(id,name,tab,lab);
  try{if(id)loadPatientExtraDetails(id,true).then(()=>{if(PF&&PF.id===id)renderFileCloseCard()})}catch(e){}
  return opened}
/* fresh file sheet (tags, selection and lab view reset); a half-done lab order of the last 3 hours comes back */
async function openFileWithSavedOrder(id,name,tab,lab){
  PK3.tag={st:'',t:[]};PK3.filt='';UP2.sel.clear();
  if(tab==='pay'&&id)UX6.pay[id]=Object.assign({},UX6.pay[id],{open:true});
  L5=null;
  await loadPatientFile(id,name,tab,lab);
  const d=BD.lo.get(id);
  if(d&&PF&&PF.id===id&&!LO&&Date.now()-d.at<3*3600e3){BD.lo.delete(id);LO=d.LO;if(typeof LOF!=='undefined')LOF=d.LOF;PF.tab='pros';renderPatientFile();toast('دستور کار نیمه‌کاره‌ی لابراتوار برگردانده شد.')}}
async function loadPatientFile(id,name,tab,lab){EVF='all';setTimeout(()=>{if(PF&&PF.id===id){PF.ev=null;loadFileHistory()}},50);if(['consultant','staff','manager','accountant'].includes(ROLE))loadCardReaders();LO=null;PYF={kind:'cash',part:'s'};const sh=$('pfSheet');$('pfTitle').textContent='پرونده‌ی '+(name||'بیمار');$('pfBody').innerHTML='<div class="empty">در حال بارگذاری…</div>';$('pfActs').innerHTML='';sh.hidden=false;
  try{const j=await api('get',{id},{timeout:12000});PF={id,j,tab:tab||'tl'};if(lab&&canLab()&&j.pros&&j.pros.stage==='impr')initLabOrderForm(j);renderPatientFile()}catch(e){$('pfBody').innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
/* writes the patient file sheet: head, path bar, tabs with the open tab, and the action buttons (called from renderPatientFile) */
function drawPatientFileSheet(){if(!PF)return;const {id,j}=PF,r=fromDoc(id,j.data||{}),h=r.h||{},sg=j.surg||{},ses=sg.sessions||[],tasks=j.tasks||[],price=ROLE==='consultant'||ROLE==='staff'||ROLE==='manager'||ROLE==='accountant';
  $('pfTitle').textContent='پرونده‌ی '+(h.name||'بیمار');
  const head=`<div class="pf-head">${j.photo?`<img class="sgphoto" src="${esc(j.photo)}" alt="">`:'<div class="sgphoto pf-noimg">بدون عکس</div>'}<div class="kv">
    ${h.nid?`<span>کد ملی</span><span>${esc(faD(h.nid))}</span>`:''}${h.phone?`<span>موبایل</span><span>${esc(faD(h.phone))}</span>`:''}${h.age?`<span>سن</span><span>${esc(faD(h.age))}</span>`:''}${h.city?`<span>شهر</span><span>${esc(h.city)}</span>`:''}${h.ref?`<span>معرف</span><span>${esc(h.ref)}</span>`:''}${h.asst?`<span>پذیرنده</span><span>${esc(h.asst)}</span>`:''}${h.doc?`<span>پزشک</span><span>${esc(h.doc)}</span>`:''}
    <span>وضعیت</span><span>${statusPill(Object.assign({},j,{name:h.name}))}</span></div></div>`;
  const ms=medShort(r.med);
  const tl=[];tl.push({d:j.createdAt,t:'پذیرش',s:h.asst?'توسط '+h.asst:''});
  if(j.jalali)tl.push({d:j.doneAt||j.updatedAt,t:'تأیید طرح درمان',s:(price?'جمع '+fa(Number(j.total)||0)+' تومان':'')+(r.brand&&r.brand!=='ref'?' · برند '+(BRANDS.find(b=>b.k===r.brand)||{}).n:''),j:j.jalali});
  ses.forEach(ss=>{const S=sectionsFromDoc(ss.s||{}),ll=describeUsedSections(S);tl.push({d:ss.at,t:`جلسه‌ی ${fa(ss.n||0)} جراحی`,s:ll.map(l=>l.t+': '+l.d).join(' · ')+(Object.keys(ss.imp||{}).length?' · ایمپلنت: '+Object.keys(ss.imp).map(k=>toothTxt([k])+' '+impTxt(ss.imp[k])).join('؛ '):'')+(Array.isArray(ss.oth)&&ss.oth.length?' · سایر درمان‌ها: '+ss.oth.map(o=>o.t+(o.amt?' ('+fa(o.amt)+' تومان)':'')).join('؛ '):'')+(ss.by?' · جراح: '+ss.by:'')+(ss.asst?' · دستیار: '+ss.asst:'')+(ss.st&&Object.keys(ss.st).length?' · '+SECTIONS.filter(x=>ss.st[x.id]).map(x=>x.t+' — '+assistantUnitsText(Object.assign({},ss,{s:S}),x)).join(' · '):'')})});
  if(sg.finished)tl.push({d:sg.finishedAt,t:'پایان درمان جراحی',s:price&&sg.diff?'اختلاف هزینه '+(sg.diff>0?'+':'−')+fa(Math.abs(sg.diff)):''});
  if(j.settle==='pending')tl.push({d:sg.finishedAt,t:'منتظر تسویه‌ی اختلاف',s:'',w:1});if(j.settle==='done')tl.push({d:sg.settledAt,t:'تسویه شد',s:sg.settleNote||''});
  tasks.forEach(t=>{const L=TLBL[t.kind]||[t.kind,''];tl.push({d:t.due+'T08:00:00Z',j:formatJalaliDate(t.due+'T12:00:00Z'),t:L[0],s:t.done?'انجام شد':(dDiff(t.due,tDay())<0?'عقب‌افتاده':'برنامه‌ریزی‌شده'),fut:!t.done,w:!t.done&&dDiff(t.due,tDay())<0})});
  if(j.lost&&j.lost.at)tl.push({d:j.lost.at,t:'بیمار تصمیم نگرفت',s:(j.lost.r||'')+(j.lost.note?' — '+j.lost.note:''),w:1});if(j.lost&&j.lost.closed)tl.push({d:j.lost.closed,t:'انصراف قطعی',s:j.lost.cr||'',w:1});
  if(j.pros)(j.pros.log||[]).forEach(g=>tl.push({d:g.at,t:'پروتز: '+(PSTN[g.k]||g.k)+(g.rep?' (تکرار)':''),s:g.note||''}));
  (j.appts||[]).filter(a=>a.st!=='cancel').forEach(a=>tl.push({d:a.day+'T'+(a.time||'08:00')+':00',j:jDay(a.day)+' '+faD(a.time),t:'نوبت '+(AKL[a.kind]||''),s:a.st==='done'?'انجام شد':a.st==='noshow'?'نیامد':'',fut:a.st==='set'&&a.day>=tDay(),w:a.st==='noshow'}));
  (j.notes||[]).forEach(n=>tl.push({d:n.at,t:'توضیح · '+(FXST[n.stage]||'سایر'),s:(n.kind==='pen'?'(نوشته‌ی دستی) ':'')+(n.text||'')+(n.by?' — '+n.by:'')}));
  tl.sort((a,b)=>String(a.d||'').localeCompare(String(b.d||'')));
  const tlHTML=(ms?`<div class="qwarn">⚠ ${esc(ms)}</div>`:'')+`<h3 class="pf-h">طرح درمان</h3><div class="pview">${planViewHTML(r.s)}</div>`+(r.alt&&r.alt.mode==='text'&&(r.alt.text||'').trim()?`<p class="note">طرح دوم: ${esc(r.alt.text)}</p>`:'')+
    `<h3 class="pf-h">سیر درمان</h3><div class="tl">${tl.map(x=>`<div class="tl-i${x.fut?' fut':''}${x.w?' warn':''}"><i></i><div><b>${esc(x.t)}</b><small>${esc(x.j||formatJalaliDateTime(x.d))}</small>${x.s?`<p>${esc(x.s)}</p>`:''}</div></div>`).join('')}</div>`;
  $('pfBody').innerHTML=head+patientPathBarHtml(j)+(PF.ev&&PF.ev.length?`<div class="evlast">آخرین تغییر: ${evFa(PF.ev[0].title)} · ${esc(formatJalaliDateTime(PF.ev[0].at))}${PF.ev[0].who?' · '+esc(PF.ev[0].who):''}</div>`:'')+fileTabsBarHtml(j)+'<div id="pfTab">'+(PF.tab==='tl'?tlHTML:fileTabContentHtml(PF.tab,j,r))+'</div>';
  const A=[`<button class="btn sm" data-pdfall="${esc(id)}" data-pdfn="${esc(h.name||'')}" type="button">📄 PDF کامل پرونده</button>`];if(ROLE==='staff')A.push(`<button class="btn sm" data-todoc="${esc(id)}" data-tdn="${esc(h.name||'')}" data-tdp="${esc(h.phone||'')}" type="button">ارجاع به پزشک…</button>`);if(['staff','surgery','consultant'].includes(ROLE)&&j.queue==='surgery')A.push(`<button class="btn sm ghost" data-fx5sc="${esc(id)}" type="button">امروز جراحی نشد</button>`);if(ROLE==='doctor'||ROLE==='consultant')A.push(`<button class="btn sm" data-open="${esc(id)}" data-pfclose type="button">باز کردن / ویرایش</button>`);
  if(j.status!=='draft'&&j.status!=='queued'&&ROLE!=='surgery')A.push(`<button class="btn sm ghost" data-pdf="${esc(id)}" type="button">PDF طرح</button>`);
  if(ses.length)A.push(`<button class="btn sm ghost" data-srep="${esc(id)}" type="button">گزارش جراحی</button><button class="btn sm ghost" data-scard="${esc(id)}" type="button">کارت ایمپلنت</button>`);
  if(h.phone){A.push(`<a class="btn sm ghost" href="tel:${esc(toEn(h.phone))}">تماس</a>`);const w=waLink(h.phone,'');if(w)A.push(`<a class="btn sm ghost" href="${w}" target="_blank" rel="noopener">واتس‌اپ</a>`)}
  if(CF_ON&&(ROLE==='consultant'||ROLE==='staff')&&(j.status==='confirmed'||j.status==='modified'))A.push(`<button class="btn sm ghost" id="pfLink" type="button">${j.link?'لینک بیمار':'ساخت لینک بیمار'}</button>`);
  if(CF_ON&&['staff','accountant','consultant','surgery'].includes(ROLE))A.unshift(`<button class="btn sm ghost" data-xlwork="${esc(id)}" data-xwn="${esc(h.name||'')}" type="button">کار امروز</button>`);if(CF_ON&&['staff','accountant','consultant'].includes(ROLE))A.unshift(`<button class="btn sm" data-finv="${esc(id)}" type="button">فرم ثبت</button>`);$('pfActs').innerHTML=A.join('')+`<button class="btn ghost sm" id="pfClose" type="button">بستن</button>`}
/* m42b: who sees the money comments */
const canSeePatientFinance=()=>['manager','consultant','staff'].includes(ROLE);
/* m43g (owner, 2026-11-17): the patient file shows the implant cost split by brand — «count × tariff» for every brand group — in «سیر درمان»:
   under «تأیید طرح درمان» (the plan: plan brand + the special teeth of other brands) and under every surgery session (the fixtures that were really
   placed). Before, only one brand name stood beside the total. Only for the roles that see prices. The totals themselves are not changed. */
const brandGroupName=g=>{const b=BRANDS.find(x=>x.k===g);return b?b.n:g};
const canSeeBrandBreakdown=()=>['consultant','staff','manager','accountant'].includes(ROLE);
const formatBrandBreakdownText=G=>{const K=Object.keys(G).filter(g=>G[g].n>0).sort((a,b)=>BRANDS.findIndex(x=>x.k===a)-BRANDS.findIndex(x=>x.k===b));if(!K.length)return '';const sum=K.reduce((a,g)=>a+G[g].n*G[g].p,0);
  return K.map(g=>`${brandGroupName(g)} ${fa(G[g].n)} × ${fa(G[g].p)}`).join(' + ')+(K.length>1?' = '+fa(sum):'')};
function splitPlanImplantsByBrand(r){try{const s=r&&r.s&&r.s.imp;if(!s||!r.brand||r.brand==='ref')return null;const q=qty(s,SEC.imp);if(!q)return null;const b=effBrand(r),M=(window.m43a&&window.m43a.mix(s))||{n:0,by:{}},G={};
  if(q-M.n>0)G[b]={n:q-M.n,p:num(s.bp[b])};Object.keys(M.by||{}).forEach(g=>{G[g]=G[g]||{n:0,p:num(s.bp[g])};G[g].n+=M.by[g]});return G}catch(e){return null}}
function splitSessionImplantsByBrand(r,ss){try{const b=effBrand(r),P=r.s,S=sectionsFromDoc(ss.s||{}),im=ss.imp||{},G={};let redo=0;
  Object.keys(S.imp.sel).filter(k=>S.imp.sel[k]&&isTooth(k)).forEach(k=>{const m=im[k]||{};if(m.rs==='redo'){redo++;return}const g=m.g&&num(P.imp.bp[m.g])?m.g:b;G[g]=G[g]||{n:0,p:num(P.imp.bp[g])};G[g].n++});
  const jc=['U','L'].reduce((a,j)=>a+num(S.imp.jc[j]),0);if(jc){G[b]=G[b]||{n:0,p:num(P.imp.bp[b])};G[b].n+=jc}return {G,redo}}catch(e){return null}}
window.m43g={planSplit:splitPlanImplantsByBrand,sesSplit:splitSessionImplantsByBrand,txt:formatBrandBreakdownText};
