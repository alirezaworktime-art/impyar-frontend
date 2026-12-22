/* ---- item lists for pickers (existing items + catalog sizes not yet in stock) ---- */
function inventoryItemCandidates(){const C=[],seen=new Set();(INV.items||[]).forEach(i=>{const l=getStockItemLabel(i);if(seen.has(l))return;seen.add(l);C.push({l,item:i.id})});
  mergedImplantCatalog().forEach(c=>{(c.d||[]).forEach(d=>(catLens(c,d)||[]).forEach(l=>{const spec={kind:'fix',b:c.b,sys:c.sys||'',d,l},lb=stockItemLabel(spec);if(!seen.has(lb)){seen.add(lb);C.push({l:lb,spec})}}));
    (c.h||[]).forEach(h=>['heal','cover'].forEach(k=>{const spec={kind:k,b:c.b,sys:c.sys||'',d:h},lb=stockItemLabel(spec);if(!seen.has(lb)){seen.add(lb);C.push({l:lb,spec})}}))});
  return C.sort((a,b)=>a.l.localeCompare(b.l,'fa'))}
function ensureInventorySheet(){let s=$('i2Sheet');if(!s){s=document.createElement('div');s.className='sheet';s.id='i2Sheet';s.hidden=true;s.innerHTML='<div class="in" id="i2In"></div>';document.body.appendChild(s)}return s}
function closeInventorySheet(){const s=$('i2Sheet');if(s)s.hidden=true;INV2.mode='';INV2.recv=null}
const supplierOptionsHTML=sel=>`<option value="">— بدون تأمین‌کننده —</option>`+(INV.sups||[]).filter(s=>s.act!==0||s.id===sel).map(s=>`<option value="${esc(s.id)}"${s.id===sel?' selected':''}>${esc(s.name)}</option>`).join('');
function receiptLinesHtml(){const R=INV2.recv,cand=inventoryItemCandidates();return `<datalist id="i2dlItem">${cand.map(c=>`<option value="${esc(c.l)}">`).join('')}</datalist><div class="ftsc"><table class="tbl ftbl i2lines"><thead><tr><th>قلم</th><th class="num">تعداد</th><th class="num">قیمت واحد (تومان)</th><th class="num">جمع</th><th></th></tr></thead><tbody>${R.lines.map((l,i)=>`<tr><td><input data-i2l="${i}:l" list="i2dlItem" value="${esc(l.l||'')}" placeholder="جستجوی قلم" style="min-width:220px"></td><td><input data-i2l="${i}:n" inputmode="numeric" value="${esc(l.n?faD(l.n):'')}" style="min-width:60px;width:70px"></td><td><input data-i2l="${i}:p" inputmode="numeric" class="mny" value="${l.p?fa(l.p):''}" style="min-width:110px"></td><td class="num" data-i2tot="${i}">${l.n&&l.p?fa(l.n*l.p):''}</td><td><button type="button" class="btn sm ghost" data-i2ldel="${i}" aria-label="حذف ردیف">✕</button></td></tr>`).join('')}</tbody>
  <tfoot><tr><td>جمع</td><td class="num" id="i2SumN">${fa(R.lines.reduce((a,l)=>a+(l.n||0),0))}</td><td></td><td class="num" id="i2SumV">${fa(R.lines.reduce((a,l)=>a+(l.n||0)*(l.p||0),0))}</td><td></td></tr></tfoot></table></div>
  <div class="btns" style="justify-content:flex-start"><button type="button" class="btn sm ghost" id="i2LAdd">+ ردیف</button><button type="button" class="btn sm ghost" id="i2LNew">+ قلم جدید (از کاتالوگ)</button></div>`}
function updateReceiptTotals(){const R=INV2.recv;if(!R)return;R.lines.forEach((l,i)=>{const e=document.querySelector(`[data-i2tot="${i}"]`);if(e)e.textContent=l.n&&l.p?fa(l.n*l.p):''});const a=$('i2SumN'),b=$('i2SumV');if(a)a.textContent=fa(R.lines.reduce((x,l)=>x+(l.n||0),0));if(b)b.textContent=fa(R.lines.reduce((x,l)=>x+(l.n||0)*(l.p||0),0))}
/* receipt (multi-line invoice) and purchase order — same line editor */
function openReceiptForm(pre){const by=(()=>{try{return localStorage.getItem('implantInvBy')||''}catch(e){return ''}})();INV2.mode=pre&&pre.mode==='po'?'po':'recv';
  INV2.recv=Object.assign({sup:'',inv:'',day:tDay(),due:'',note:'',by,po:'',lines:[{}]},pre||{});renderReceiptForm()}
function renderReceiptForm(){const R=INV2.recv,po=INV2.mode==='po',s=ensureInventorySheet();
  $('i2In').innerHTML=`<h3>${po?'سفارش خرید جدید':R.po?'رسید خرید از سفارش شماره '+fa(R.poNo||0):'رسید خرید (ورود کالا)'}</h3>
   <div class="fields"><label class="f">تأمین‌کننده<select id="i2Sup"${R.po?' disabled':''}>${supplierOptionsHTML(R.sup)}</select></label><div class="f" style="justify-content:flex-end"><button type="button" class="btn sm ghost" id="i2SupNew">+ تأمین‌کننده‌ی جدید</button></div></div>
   <div class="fields" id="i2SupW" hidden><label class="f">نام تأمین‌کننده<input id="i2SupName"></label><label class="f">تلفن<input id="i2SupPh" class="ltr" inputmode="tel"></label><div class="f" style="justify-content:flex-end"><button type="button" class="btn sm" id="i2SupSave">افزودن</button></div></div>
   <div class="fields">${po?'':`<label class="f">شماره فاکتور<input id="i2Inv" value="${esc(R.inv)}" maxlength="40"></label>`}<label class="f">${po?'تاریخ سفارش':'تاریخ رسید (تا ۳۰ روز قبل)'}<input id="i2Day" inputmode="numeric" value="${esc(jDay(R.day))}"></label>${po?`<label class="f">موعد تحویل<input id="i2Due" inputmode="numeric" value="${esc(R.due?jDay(R.due):'')}" placeholder="مثلاً ۱۴۰۵/۰۹/۱۰"></label>`:''}</div>
   ${receiptLinesHtml()}
   <div class="banner" id="i2Warn" hidden></div>
   <div class="fields"><label class="f">توضیح<input id="i2Note" value="${esc(R.note)}"></label><label class="f">ثبت‌کننده<input id="i2By" value="${esc(R.by)}"></label></div>
   <div class="msg" id="i2RMsg"></div>
   <div class="btns"><button class="btn" type="button" id="i2RSave" style="flex:1">${po?'ثبت سفارش':'ثبت رسید'}</button><button class="btn ghost" type="button" id="i2RClose">بستن</button></div>`;s.hidden=false}
function readReceiptForm(){const R=INV2.recv;if(!R)return;if($('i2Sup'))R.sup=$('i2Sup').value;if($('i2Inv'))R.inv=$('i2Inv').value.trim();if($('i2Note'))R.note=$('i2Note').value.trim();if($('i2By'))R.by=$('i2By').value.trim();
  if($('i2Day'))R.dayTxt=$('i2Day').value.trim();if($('i2Due'))R.dueTxt=$('i2Due').value.trim()}
async function saveReceiptForm(t,again){const R=INV2.recv,m=$('i2RMsg'),po=INV2.mode==='po';readReceiptForm();const day=parseJalaliDate(R.dayTxt||'');
  if(!day){m.className='msg err';m.textContent='تاریخ را درست بنویسید (مثل ۱۴۰۵/۰۸/۰۱).';return}
  const due=po&&R.dueTxt?parseJalaliDate(R.dueTxt):'';if(po&&R.dueTxt&&!due){m.className='msg err';m.textContent='موعد تحویل را درست بنویسید.';return}
  const cand=inventoryItemCandidates(),L=[];for(const [i,l] of R.lines.entries()){if(!l.l&&!l.n&&!l.p&&!l.item&&!l.spec)continue;const c=l.item||l.spec?l:cand.find(x=>x.l===l.l);
    if(!c||!(c.item||c.spec)){m.className='msg err';m.textContent=`ردیف ${fa(i+1)}: قلم را از فهرست انتخاب کنید یا «+ قلم جدید» را بزنید.`;return}
    if(!(l.n>0)){m.className='msg err';m.textContent=`ردیف ${fa(i+1)}: تعداد را وارد کنید.`;return}L.push(Object.assign(c.item?{item:c.item}:{spec:c.spec},{n:l.n,price:l.p||''}))}
  if(!L.length){m.className='msg err';m.textContent='حداقل یک ردیف وارد کنید.';return}
  if(po&&!R.sup){m.className='msg err';m.textContent='تأمین‌کننده را انتخاب کنید.';return}
  const noP=L.filter(x=>!x.price).length;if(!po&&noP&&!R.okNoPrice){R.okNoPrice=1;const w=$('i2Warn');w.hidden=false;w.textContent=`قیمت ${fa(noP)} ردیف وارد نشده؛ ارزش انبار برای این ردیف‌ها از میانگین قبلی یا تخمینی حساب می‌شود. برای ثبت بدون قیمت دوباره «ثبت رسید» را بزنید.`;return}
  try{localStorage.setItem('implantInvBy',R.by)}catch(e){}
  t.disabled=true;m.className='msg';m.textContent='در حال ثبت…';R.sid=R.sid||uuid();
  try{if(po){const j=await api('invPo',{op:'new',po:{sup:R.sup,day,due,note:R.note,lines:L},by:R.by,sendId:R.sid},{timeout:15000,tries:2});toast('سفارش خرید شماره '+fa(j.no)+' ثبت شد.');closeInventorySheet();INV2.po=null;await pollInventory(true);if(INV.seg==='po')renderInventoryView($('invBody'),true)}
    else{const j=await api('invRecv',{r:{sup:R.sup,inv:R.inv,day,note:R.note,po:R.po||'',lines:L,again:again?1:0},by:R.by,sendId:R.sid+(again?'a':'')},{timeout:15000,tries:2});toast(`رسید ثبت شد: ${fa(j.n)} ردیف، ${fa(j.total)} تومان.`);closeInventorySheet();INV2.po=null;await pollInventory(true);if(INV.seg==='po')renderInventoryView($('invBody'),true)}}
  catch(e){m.className='msg err';m.textContent=e.message;if(/قبلاً ثبت شده/.test(e.message)){m.innerHTML=esc(e.message)+' <button type="button" class="btn sm" id="i2Again">ثبت دوباره</button>'}}finally{t.disabled=false}}
/* item sheet: receipt details for «ورود», supplier for «برگشت», reason for «ضایعات» */
function renderStockMoveDetails(i){const x=$('ivX');if(!x)return;const t=INV.mvType,P=!!INV.price;
  if(P&&i&&i.avg!=null){const st=$('ivState');if(st&&!st.dataset.i2)st.textContent+=' · میانگین بها '+fa(i.avg)+' تومان · ارزش '+fa(Math.round(i.avg*(Number(i.qty)||0)))}
  if(t==='in'){x.hidden=false;x.innerHTML=`<label class="f">تأمین‌کننده<select id="ivSup">${supplierOptionsHTML('')}</select></label><label class="f">شماره فاکتور<input id="ivInv" maxlength="40"></label><label class="f">قیمت واحد (تومان)<input id="ivPrice" class="mny" inputmode="numeric"></label><label class="f">تاریخ رسید<input id="ivDay" inputmode="numeric" value="${esc(jDay(tDay()))}"></label>`}
  else if(t==='ret'){x.hidden=false;x.innerHTML=`<label class="f">تأمین‌کننده<select id="ivSup">${supplierOptionsHTML('')}</select></label><label class="f">شماره فاکتور برگشت<input id="ivInv" maxlength="40"></label>`}
  else{x.hidden=true;x.innerHTML=''}
  const nl=$('ivNLbl');if(nl&&t==='ret')nl.textContent='تعداد برگشتی';if(nl&&t==='waste')nl.textContent='تعداد ضایعات';const no=$('ivNote');if(no)no.placeholder=t==='waste'?'دلیل ضایعات (الزامی): شکسته، آلوده، تاریخ گذشته…':'توضیح'}
function readStockMoveDetails(){const o={},g=id=>$(id)?$(id).value.trim():'';if(INV.mvType==='in'||INV.mvType==='ret'){o.sup=g('ivSup');o.inv=g('ivInv')}
  if(INV.mvType==='in'){o.price=g('ivPrice')?mnum(g('ivPrice')):'';const d=g('ivDay');o.day=d?(parseJalaliDate(d)||'bad'):''}return o}
