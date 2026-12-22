/* ---- events ---- */
__onReady(()=>{document.addEventListener('click',e=>{const R=$('a6Root');if(!A6||!R||!R.contains(e.target))return;const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.a6k){const k=d.a6k;if(A6.op.has(k))A6.op.delete(k);else{A6.op.add(k);if(!A6G[k]&&!A6.lines.some(l=>l.k===k)){addPaperFileLine(k);A6.dirty=true}}renderPaperFile();if(A6.op.has(k)){const s=R.querySelector(`[data-a6p="${k}"]`);if(s)s.scrollIntoView({behavior:'smooth',block:'nearest'})}return}
  if(d.a6lv){const k=d.a6lv;if(A6.op.has(k))A6.op.delete(k);else{A6.op.add(k);if(!A6.lines.some(l=>l.k===k)){addPaperFileLine(k);A6.dirty=true}}renderPaperFile();return}
  if(d.a6add){const l=addPaperFileLine(d.a6add);A6.dirty=true;renderPaperFile();const n=R.querySelector(`[data-a6f="dayJ"][data-l="${l.id}"]`);if(n)n.scrollIntoView({block:'center'});return}
  if(d.a6del){const l=findPaperFileLine(d.a6del);if(!l)return;askInDialog({title:'حذف '+paperFileLineLabel(l),msg:'این جلسه'+(l.dayJ?' ('+l.dayJ+')':'')+' از پرونده حذف می‌شود.',ok:'حذف',danger:true}).then(y=>{if(!y||!A6)return;A6.lines=A6.lines.filter(x=>x!==l);A6.dirty=true;renderPaperFile()});return}
  if(d.a6t){const l=findPaperFileLine(d.l);if(!l)return;const i=l.teeth.indexOf(d.a6t);if(i>=0)l.teeth.splice(i,1);else l.teeth.push(d.a6t);l.n=l.k==='sgd'?getGuideJawCount(l):l.teeth.length;A6.dirty=true;const sc=window.scrollY;renderPaperFile();window.scrollTo(0,sc);return}
  if(d.a6sut){const l=findPaperFileLine(d.l);if(!l)return;l.sut=l.sut===d.a6sut?'':d.a6sut;A6.dirty=true;t.closest('.chips').querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a6sut===l.sut));return}
  if(d.a6defp){const l=findPaperFileLine(d.a6defp);if(!l)return;l.price=A6C[l.k].p(l)||0;A6.dirty=true;const sc=window.scrollY;renderPaperFile();window.scrollTo(0,sc);return}
  if(d.a6dm){A6.disc[d.a6dm]={m:d.m,v:''};A6.dirty=true;renderPaperFileMoney();return}
  if(t.id==='a6PAdd'){const p={id:createPaperFileItemId('a6p-'),dayJ:'',day:'',amount:'',meth:'cash',pos:'',acct:'',bank:'',no:'',due:'',dueJ:'',note:'',nw:1};A6.pays.push(p);A6.dirty=true;renderPaperFileMoney();const n=document.querySelector(`[data-a6pf="dayJ"][data-p="${p.id}"]`);if(n)n.scrollIntoView({block:'center'});return}
  if(d.a6pdel){const p=findPaperFilePayment(d.a6pdel);if(!p)return;askInDialog({title:'حذف پرداخت',msg:'پرداخت '+fa(num(p.amount))+' تومان'+(p.dayJ?' ('+p.dayJ+')':'')+' حذف می‌شود.',ok:'حذف',danger:true}).then(y=>{if(!y||!A6)return;A6.pays=A6.pays.filter(x=>x!==p);A6.dirty=true;renderPaperFileMoney()});return}
  if(d.a6pm){const p=findPaperFilePayment(d.p);if(!p)return;p.meth=d.a6pm;p.ed=1;A6.dirty=true;renderPaperFileMoney();return}
  if(d.a6open!==undefined){A6.open=d.a6open==='1';A6.dirty=true;renderPaperFile();return}
  if(t.id==='a6Cancel'){const go=()=>{const b=A6&&A6.back||'list',j=A6&&A6.j;A6=null;show(b);if(b==='list')try{renderList()}catch(x){}if(j&&j.id)openPatientFile(j.id,(j.data&&j.data.h||{}).name||'','tl')};if(!A6.dirty){go();return}askInDialog({title:'خروج بدون ذخیره',msg:'اطلاعاتی که در این صفحه وارد کرده‌اید ذخیره نمی‌شود.',ok:'خروج',danger:true}).then(y=>{if(y)go()});return}
  if(t.id==='a6Save'){savePaperFileForm(t);return}});});
function handlePaperFileInput(e){const R=$('a6Root'),i=e.target;if(!A6||!R||!R.contains(i))return;const d=i.dataset;
  if(d.a6h){A6[d.a6h]=i.value.trim();A6.dirty=true;return}
  if(d.a6f){const l=findPaperFileLine(d.l);if(!l)return;A6.dirty=true;const f=d.a6f;
    if(f==='dayJ'){l.dayJ=i.value.trim();l.day=parseJalaliDate(l.dayJ)||'';if(l.day){A6.last.day=l.day;A6.last.dayJ=l.dayJ}updatePaperFileDueDate()}
    else if(f==='doc'){l.doc=i.value;A6.last.doc=l.doc}
    else if(f==='n'){l.n=num(i.value)}
    else if(f==='price'){if(e.type==='input')i.value=fmtInput(i.value);l.price=num(i.value)}
    else if(f==='b'){l.b=i.value.trim();Object.keys(l.imp||{}).forEach(t=>l.imp[t].b=l.b);if(!l.pTouched){l.price=A6C[l.k].p(l)||0;const pi=document.querySelector(`[data-a6f="price"][data-l="${l.id}"]`);if(pi){pi.value=fmtInput(String(l.price));const df=pi.parentNode.querySelector('.a6def');if(df)df.textContent='پیش‌فرض '+fa(l.price)}}}
    else if(f==='d'||f==='ll'){l.imp=l.imp||{};const m=l.imp[d.t]=l.imp[d.t]||{};m[f==='d'?'d':'l']=toEn(i.value.trim())}
    else if(f==='txt'){l.txt=i.value.trim()}
    if(f==='price')l.pTouched=1;
    const a=document.querySelector(`[data-a6amt="${l.id}"]`);if(a)a.textContent=fa(getLineBaseAmount(l));if(['n','price','dayJ','b','txt'].includes(f))refreshPaperFileMoney();return}
  if(d.a6pf){const p=findPaperFilePayment(d.p);if(!p)return;A6.dirty=true;p.ed=1;const f=d.a6pf;if(f==='amount'&&e.type==='input')i.value=fmtInput(i.value);p[f]=f==='amount'?String(num(i.value)):i.value.trim();if(f==='dayJ'){p.day=parseJalaliDate(p.dayJ)||'';if(p.day){A6.last.day=p.day;A6.last.dayJ=p.dayJ}}if(f==='dueJ')p.due=parseJalaliDate(p.dueJ)||'';refreshPaperFileMoney();return}
  if(d.a6dv){const w=d.a6dv,p=A6.disc[w];if(p.m!=='p'&&e.type==='input')i.value=fmtInput(i.value);p.v=p.m==='p'?toEn(i.value).replace(/[^\d.]/g,''):String(num(i.value));A6.dirty=true;refreshPaperFileMoney();return}
  if(i.id==='a6Set'){if(e.type!=='change')return;A6.settled=i.checked;if(i.checked)A6.rem='';A6.dirty=true;const r=$('a6Rem');if(r){r.disabled=i.checked;if(i.checked)r.value=''}refreshPaperFileMoney();return}
  if(i.id==='a6Rem'){if(e.type==='input')i.value=fmtInput(i.value);A6.rem=i.value.trim()===''?'':String(num(i.value));A6.dirty=true;refreshPaperFileMoney();return}
  if(i.id==='a6Type'){A6.type=i.value;const s=$('a6Stage');if(s)s.innerHTML=paperFileStageOptionsHTML();A6.stage=s?s.value:A6.stage;A6.dirty=true;if(e.type==='change')renderPaperFile();return}
  if(i.id==='a6Stage'){A6.stage=i.value;A6.dirty=true;if(e.type==='change')renderPaperFile();return}
  if(i.id==='a6Due'){A6.dueJ=i.value.trim();A6.dueTouched=true;A6.dirty=true;return}}
/* light refresh of the money summary while typing (keeps the focused field) */
function refreshPaperFileMoney(){const m=$('a6Money');
  if(m){const C=calcPaperFileTotals();m.querySelectorAll('.a6sum b,.a6dr b').forEach(()=>{});
  const tb=$('a6Tab');if(tb)tb.innerHTML=paperFileCostTableHTML(C);
  const dr=m.querySelectorAll('.a6disc .a6dr b');if(dr[0])dr[0].textContent=fa(C.dc);if(dr[1])dr[1].textContent=fa(C.dd);if(dr[2])dr[2].textContent=fa(C.dc+C.dd);
  const sm=m.querySelectorAll('.a6sum b');if(sm[0])sm[0].textContent=fa(C.net)+' تومان';if(sm[1])sm[1].textContent=fa(C.paid);const im=m.querySelector('.a6sum.imp b');if(im){im.textContent=fa(C.imp);im.parentNode.hidden=!C.imp}const big=m.querySelector('.a6sum.big b');if(big)big.textContent=fa(Math.max(0,C.bal))+' تومان'+(C.bal<0?' · بستانکار '+fa(-C.bal):'')}
  /* guide amount */try { const o = $('a9gdo'); if (o) o.textContent = fa(paperFileDiscountAmount()) } catch (e) { }}
__onReady(()=>{document.addEventListener('input',handlePaperFileInput);document.addEventListener('change',handlePaperFileInput);});
