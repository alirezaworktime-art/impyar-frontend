/* ---- save ---- */
/* checks every line, the money and the dates, sends the file and opens it; the first problem is shown and nothing is sent.
   ack holds the answers to the server questions (same patient, same file number, changed total) */
async function validateAndSendPaperFile(btn,ack){
  /* save: rules of the kind; every base has brand and size (unless «فقط پروتز») */
  try { syncFullArchImplantLines(); const S = A6, o = getPaperFileOnlyPart(), m = $('a6Msg'), err = (t, sel) => { m.className = 'msg err'; m.textContent = t; const n = sel && document.querySelector(sel); if (n) n.scrollIntoView({ behavior: 'smooth', block: 'center' }) };
    if (o) { const N = o === 'i' ? M2_NO_I : M2_NO_P, bad = S.lines.filter(l => !l.ax && N[l.k]); if (bad.length) return err(M2_ONLY[o] + ': «' + paperFileLineLabel(bad[0]) + '» در این نوع درمان نیست؛ آن را حذف کنید یا نوع درمان را عوض کنید.', `.a6l[data-l="${bad[0].id}"]`) }
    for (const l of S.lines.filter(x => M2_AX[x.k])) { if (!l.teeth.length && !num(l.n)) return err(paperFileLineLabel(l) + ': دندان‌های پایه را بزنید.', `.a6l[data-l="${l.id}"]`);
      if (o !== 'p') { const miss = arbMiss(l); if (miss.length) return err(paperFileLineLabel(l) + ': برای پایه‌ی ' + toothTxt(miss) + ' برند، قطر و طول را انتخاب کنید (روی دندان بزنید).', `[data-arbt="${miss[0]}"][data-l="${l.id}"]`) } } } catch (e) {}
  /* «مراحل پروتز» checks */
  try{const m=$('a6Msg'),bad=(t,l)=>{m.className='msg err';m.textContent=t;const n=document.querySelector(`.a6l[data-l="${l.id}"]`);if(n)n.scrollIntoView({behavior:'smooth',block:'center'})};
  for(const l of (A6&&A6.lines||[])){if(l.k!=='pros')continue;if(!A13_TN[l.ty])return bad('مراحل پروتز: نوع کار را انتخاب کنید.',l);
    if(A13_TEETH[l.ty]&&!l.teeth.length)return bad('مراحل پروتز ('+A13_TN[l.ty]+'): شماره‌ی پایه و پونتیک را روی شکل دندان‌ها بزنید.',l);
    if(l.ty==='cem'&&!A13_CEM[l.cem])return bad('مراحل پروتز (چسب مجدد): نوع چسب را انتخاب کنید.',l)}}catch(e){}
  /* every re-implanted tooth needs brand and size */
  try{for(const l of (A6&&A6.lines||[])){if(l.k!=='reimp')continue;const miss=arbMiss(l);if(miss.length){const m=$('a6Msg');m.className='msg err';m.textContent='ایمپلنت مجدد: برای دندان '+toothTxt(miss)+' برند، قطر و طول را انتخاب کنید (روی دندان بزنید).';const n=document.querySelector(`[data-arbt="${miss[0]}"][data-l="${l.id}"]`);if(n)n.scrollIntoView({behavior:'smooth',block:'center'});return}}}catch(e){}
  /* no «پزشک پرونده»: the file doctor is the doctor of the first treatment */
  try { if (A6) { const f = A6.lines.slice().sort((a, b) => String(a.day).localeCompare(String(b.day)))[0]; A6.doc = (f && f.doc) || A6.doc || '' } } catch (e) { }
  /* the type is chosen for the stage */
  try{if(A6)A6.type=A7_TYPE[A6.stage]||'fix'}catch(e){}
  /* every implant tooth needs brand and size */
  try{for(const l of (A6&&A6.lines||[])){if(l.k!=='imp')continue;const miss=arbMiss(l);if(miss.length){const m=$('a6Msg');m.className='msg err';m.textContent='پایه ایمپلنت: برای دندان '+toothTxt(miss)+' برند، قطر و طول را انتخاب کنید (روی دندان بزنید).';const n=document.querySelector(`[data-arbt="${miss[0]}"][data-l="${l.id}"]`);if(n)n.scrollIntoView({behavior:'smooth',block:'center'});return}}}catch(e){}
  /* one suture field for the paper file */
  try{if(A6)A6.lines.forEach(l=>{l.sut=A6.sut||''})}catch(e){}
  const S=A6,m=$('a6Msg'),td=tDay();ack=ack||{};
  const err=(t,sel)=>{m.className='msg err';m.textContent=t;if(sel){const n=document.querySelector(sel);if(n){n.scrollIntoView({behavior:'smooth',block:'center'});try{n.focus({preventScroll:true})}catch(x){}}}};
  if(!S.name)return err('نام بیمار را بنویسید.','[data-a6h="name"]');
  for(const l of S.lines){const c=A6C[l.k],L=paperFileLineLabel(l)+': ',q=`[data-l="${l.id}"]`;
    if(!S.op.has(l.k)||(c.g&&!S.op.has(c.g))){S.op.add(c.g||l.k);S.op.add(l.k);renderPaperFile()}
    if(l.k==='oth'&&!l.txt)return err(L+'نام درمان را بنویسید.',`[data-a6f="txt"]${q}`);
    if(!l.day)return err(L+(l.dayJ?'تاریخ «'+l.dayJ+'» درست نیست؛ مثل ۱۴۰۲/۰۳/۱۵ بنویسید.':'تاریخ را بزنید.'),`[data-a6f="dayJ"]${q}`);
    if(l.day>td)return err(L+'تاریخ نمی‌تواند بعد از امروز باشد.',`[data-a6f="dayJ"]${q}`);
    if(!l.doc)return err(L+'پزشک را انتخاب کنید؛ اگر معلوم نیست «'+ARC_DOC+'».',`[data-a6f="doc"]${q}`);
    if(!num(l.n))return err(L+(c.m==='t'?'دندان‌ها را بزنید.':'تعداد را بنویسید.'),c.m==='t'?`.a6l${q}`:`[data-a6f="n"]${q}`)}
  const C=calcPaperFileTotals();if(C.dc+C.dd>C.cost)return err('جمع تخفیف از هزینه‌ی کل بیشتر است.','#a6Money');
  if(S.settled&&S.rem!=='')return err('«حساب تسویه است» و «مانده‌ی بدهی طبق پرونده» با هم نمی‌شوند.','#a6Rem');
  for(const p of S.pays){const q=`[data-p="${p.id}"]`;if(!num(p.amount))return err('مبلغ پرداخت را بنویسید.',`[data-a6pf="amount"]${q}`);if(!p.day)return err('تاریخ پرداخت را درست بزنید.',`[data-a6pf="dayJ"]${q}`);
    if(p.day>=td)return err('پرداخت این بخش باید قبل از امروز باشد؛ پرداخت امروز را در «مالی بیماران» ثبت کنید.',`[data-a6pf="dayJ"]${q}`);
    if((p.nw||p.ed)&&p.meth==='xfer'&&!p.acct)return err('حساب مقصد کارت‌به‌کارت را انتخاب کنید.',`[data-a6pf="acct"]${q}`);if((p.nw||p.ed)&&p.meth==='pos'&&!p.pos)return err('کارتخوان را انتخاب کنید.',`[data-a6pf="pos"]${q}`)}
  let due='';if(!S.id&&S.open&&['unc','imprw','sut','impw'].includes(S.stage)){due=parseJalaliDate(S.dueJ||'');if(!due)return err('تاریخ پیگیری را درست بزنید.','#a6Due');if(due<td)return err('تاریخ پیگیری نمی‌تواند گذشته باشد.','#a6Due')}
  const arc={v6:1,name:S.name,phone:S.phone,nid:S.nid,age:S.age,city:S.city,doc:S.doc,pfile:S.pfile,other:S.other,note:S.note,
    lines:S.lines.map(l=>({id:l.id,k:l.k,day:l.day,doc:l.doc,teeth:l.teeth,n:num(l.n),price:num(l.price),sut:l.sut||'',txt:l.txt||'',note:l.note||'',imp:(l.k==='imp'||l.k==='sub'||l.k==='reimp')?Object.fromEntries(l.teeth.map(t=>[t,{b:l.b||'',d:((l.imp||{})[t]||{}).d||'',l:((l.imp||{})[t]||{}).l||''}])):{}})),
    disc:{c:{m:S.disc.c.m,v:S.disc.c.v||0},d:{m:S.disc.d.m,v:S.disc.d.v||0}},settled:S.settled,rem:S.rem,
    pays:S.pays.map(p=>({id:p.id,day:p.day,amount:num(p.amount),meth:p.meth,pos:p.pos,acct:p.acct,bank:p.bank,no:p.no,due:p.due,note:p.note})),
    open:S.open,type:S.type,stage:S.stage,due};
  m.className='msg';m.textContent='در حال ذخیره…';btn.disabled=true;
  try{const r=await api('fxArc',Object.assign({id:S.id||'',arc,by:getRecorderName(),sendId:uuid()},ack),{timeout:30000});
    toast(S.id?'اطلاعات پرونده‌ی جا مانده ذخیره شد.':'پرونده‌ی جا مانده ثبت شد؛ اسکن پرونده را در «تصاویر» اضافه کنید.');
    const ed=!!S.id,b=S.back||'list';A6=null;show(b);try{loadList()}catch(x){}pollQueue(true);openPatientFile(r.id,arc.name,ed?'tl':'img')}
  catch(x){const s=String(x.message||'');btn.disabled=false;m.textContent='';
    if(s.startsWith('A6DUP|')){if(await askInDialog({title:'بیمار مشابه',msg:'بیمار با همین نام، موبایل یا کد ملی قبلاً ثبت شده است: '+s.slice(6)+'. اگر همان بیمار است، از بایگانی همان پرونده را باز کنید. باز هم پرونده‌ی تازه ثبت شود؟',ok:'بله، پرونده‌ی تازه',cancel:'نه'}))return savePaperFileForm(btn,Object.assign(ack,{ackDup:1}));return}
    if(s.startsWith('A6FILE|')){const p=s.split('|');if(await askInDialog({title:'شماره پرونده‌ی تکراری',msg:'شماره پرونده‌ی کاغذی '+faD(p[1])+' قبلاً برای «'+(p[2]||'بیمار دیگر')+'» ثبت شده است. باز هم ثبت شود؟',ok:'بله، ثبت شود',cancel:'نه، اصلاح می‌کنم'}))return savePaperFileForm(btn,Object.assign(ack,{ackFile:1}));return}
    if(s.startsWith('A6TOT|')){const p=s.split('|');if(await askInDialog({title:'تغییر مبلغ بیمار',msg:'با این تغییرها هزینه‌ی خالص بیمار از '+fa(num(p[1]))+' به '+fa(num(p[2]))+' تومان تغییر می‌کند. ذخیره شود؟',ok:'بله، ذخیره شود',cancel:'نه'}))return savePaperFileForm(btn,Object.assign(ack,{ackTotal:num(p[2])}));return}
    m.className='msg err';m.textContent=s}}
/* the save button: the checks that change or redraw the form, then validateAndSendPaperFile, then the device draft is dropped if the file was saved */
async function savePaperFileForm(btn,ack){
  /* the Essix step needs its jaw */
  {const JW=M43D_JW;try{const m=$('a6Msg');for(const l of (A6&&A6.lines||[])){if(l.k==='pros'&&l.ty==='essix'&&l.m43new&&!JW[l.scan]){m.className='msg err';m.textContent='مراحل پروتز (قالب‌گیری Essix): فک را انتخاب کنید.';const n=document.querySelector(`.a6l[data-l="${l.id}"]`);if(n)n.scrollIntoView({behavior:'smooth',block:'center'});return}}}catch(e){}}
  /* an empty tab next to a filled one is dropped; the error for an empty tab opens that tab */
  try { if (A6) { const G = {}; A6.lines.filter(x => x.k === 'imp' && !x.ax).forEach(x => (G[getImplantGroupId(x)] = G[getImplantGroupId(x)] || []).push(x));
    for (const g of Object.keys(G)) { const L = G[g]; if (L.length > 1 && L.some(x => (x.teeth || []).length)) { const drop = L.filter(x => !(x.teeth || []).length); if (drop.length) { A6.lines = A6.lines.filter(x => !drop.includes(x)); if (drop.some(x => (+x.ri || 0) === M34A[g])) delete M34A[g] } }
      const empty = (G[g] || []).find(x => A6.lines.includes(x) && !(x.teeth || []).length); if (empty) M34A[g] = +empty.ri || 0 }
    renderPaperFile() } } catch (e) {}
  /* the date of «معاینه» / «پیگیری» */
  try{const S=A6;if(S){S.m29due=undefined;if(S.open&&M29_SUB[S.stage]){const m=$('a6Msg'),nm=M29_SUB[S.stage],due=parseJalaliDate(S.dueJ||''),bad=t=>{m.className='msg err';m.textContent=t;const n=$('a6Due');if(n){n.scrollIntoView({behavior:'smooth',block:'center'});try{n.focus({preventScroll:true})}catch(x){}}};
  if(!due)return bad('تاریخ '+nm+' را درست بزنید.');if(due<tDay()&&due!==S.m29due0)return bad('تاریخ '+nm+' نمی‌تواند گذشته باشد.');S.m29due=due}}}catch(e){}
  /* paper file: the device draft goes once the file is saved */
  const S = A6; const r = await validateAndSendPaperFile(btn, ack); try { if (S && (!A6 || A6 !== S || !isElementShown('viewArc6'))) deletePaperFileDraft(S) } catch (e) {} return r }
/* ---- patient file: the paper-file box ---- */

/* the accountant edits the money of a paper file from its file too */
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-fxarced]');if(!t||ROLE!=='accountant')return;e.preventDefault();e.stopPropagation();if(PF&&PF.j&&PF.id===t.dataset.fxarced)openPaperFileForm(PF.j)},true);
/* ---- «مالی بیماران» / payments tab: payment date (an earlier date is an earlier payment, not today's cash box) ---- */

document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#pyAdd');if(!t)return;const i=$('py_day');A6PD='';if(!i)return;const v=i.value.trim(),d=v?parseJalaliDate(v):tDay(),m=$('pyMsg');
  if(!d||d>tDay()){e.preventDefault();e.stopImmediatePropagation();if(m){m.className='msg err';m.textContent=!d?'تاریخ پرداخت درست نیست.':'تاریخ پرداخت نمی‌تواند بعد از امروز باشد.'}return}if(d<tDay()){A6PD=d;setTimeout(()=>{A6PD=''},0)}},true);
document.addEventListener('input',e=>{if(e.target&&e.target.id==='py_day')A6PDV=e.target.value.trim()});});
