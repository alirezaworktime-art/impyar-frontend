/* ---- events ---- */
__onReady(()=>{document.addEventListener('click',e=>{if(!INV2.pick)return;const t=e.target.closest&&e.target.closest('#inSave,#inClose');if(!t)return;e.stopImmediatePropagation();e.preventDefault();
  if(t.id==='inClose'){INV2.pick=false;$('invMvSheet').hidden=true;$('inSave').textContent='ثبت ورود';return}
  const m=$('inMsg'),k=INV.kind,c=mergedImplantCatalog()[$('in_cat').value],pv=(S,I)=>S.hidden?toEn(I.value).trim():S.value;
  const spec={kind:k,b:c?c.b:$('in_b').value.trim(),sys:c?c.sys:$('in_sys').value.trim(),d:k==='fix'?pv($('in_dS'),$('in_d')):pv($('in_hS'),$('in_hs')),l:pv($('in_lS'),$('in_l')),name:$('in_name').value.trim(),unit:$('in_unit').value.trim()};
  const err=k==='other'?(!spec.name&&'نام قلم را بنویسید.'):(!spec.b?'برند را انتخاب کنید.':k==='fix'&&(!spec.d||!spec.l)?'قطر و طول فیکسچر را انتخاب کنید.':k!=='fix'&&!spec.d?'سایز را وارد کنید.':'');
  if(err){m.className='msg err';m.textContent=err;return}const n=parseInt(toEn($('in_n').value),10)||1;
  const R=INV2.recv;if(R){readReceiptForm();const ex=R.lines.findIndex(l=>!l.l&&!l.item&&!l.spec);const ln={l:stockItemLabel(spec),spec,n};if(ex>=0)R.lines[ex]=ln;else R.lines.push(ln);}
  INV2.pick=false;$('invMvSheet').hidden=true;$('inSave').textContent='ثبت ورود';$('i2Sheet').hidden=false;renderReceiptForm()},true);
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.i2rep){selectInventoryReport(t.dataset.i2rep);return}
  if(t.dataset.i2pre){const k=t.dataset.i2pre;INV2.pk=k;if(k!=='c'){readInventoryFilter();INV2.per=Object.assign(INV2.per||{},inventoryDateRange(k));renderInventoryView($('invBody'),true);runInventoryReport()}else{document.querySelectorAll('[data-i2pre]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i2pre==='c'));const f=$('i2From')||$('i2To');if(f)f.focus()}return}
  if(t.id==='i2Go'){runInventoryReport();return}
  if(t.dataset.i2x){if(!INV2.res||INV2.res.kind!==INV2.rep){toast('اول «نمایش گزارش» را بزنید.',1);return}const k=t.dataset.i2x;t.disabled=true;try{if(k==='x')exportInventoryExcel();else if(k==='p')printInventoryReport();else await exportInventoryPdf()}catch(err){toast('خروجی ساخته نشد: '+err.message,1)}finally{t.disabled=false}return}
  if(t.id==='i2bSave'){const a=mnum($('i2bAmt').value);t.disabled=true;try{await api('invBudget',{rows:[{month:$('i2bMon').value,grp:$('i2bGrp').value,amount:a}]});toast('بودجه ذخیره شد.');runInventoryReport()}catch(err){toast(err.message,1)}finally{t.disabled=false}return}
  if(t.id==='i2LAdd'){readReceiptForm();INV2.recv.lines.push({});renderReceiptForm();return}
  if(t.dataset.i2ldel!==undefined){readReceiptForm();INV2.recv.lines.splice(+t.dataset.i2ldel,1);if(!INV2.recv.lines.length)INV2.recv.lines.push({});renderReceiptForm();return}
  if(t.id==='i2LNew'){readReceiptForm();INV2.pick=true;$('i2Sheet').hidden=true;openNewStockSheet();$('inSave').textContent='افزودن به '+(INV2.mode==='po'?'سفارش':'رسید');return}
  if(t.id==='i2SupNew'){$('i2SupW').hidden=!$('i2SupW').hidden;if(!$('i2SupW').hidden)$('i2SupName').focus();return}
  if(t.id==='i2SupSave'){const name=$('i2SupName').value.trim(),m=$('i2RMsg');if(!name){m.className='msg err';m.textContent='نام تأمین‌کننده را بنویسید.';return}t.disabled=true;
    try{const j=await api('invSup',{s:{name,phone:$('i2SupPh').value.trim()}});await pollInventory(true);readReceiptForm();INV2.recv.sup=j.id;renderReceiptForm();toast('تأمین‌کننده اضافه شد.')}catch(err){m.className='msg err';m.textContent=err.message}finally{t.disabled=false}return}
  if(t.id==='i2RSave'){saveReceiptForm(t,false);return}if(t.id==='i2Again'){saveReceiptForm($('i2RSave'),true);return}if(t.id==='i2RClose'){closeInventorySheet();return}
  if(t.dataset.i2ck!==undefined){INV2.cntK=t.dataset.i2ck;renderInventoryView($('invBody'),true);return}
  if(t.id==='i2CntSave'){saveStockCount(t);return}if(t.id==='i2CntClr'){INV2.cnt={};renderInventoryView($('invBody'),true);return}
  if(t.id==='i2PoNew'){openReceiptForm({mode:'po'});return}
  if(t.id==='i2PoPrint'){if(INV2.poCur)printHtmlDocument(purchaseOrderPrintHtml(INV2.poCur));return}if(t.id==='i2PoPdf'){t.disabled=true;try{await exportPurchaseOrderPdf()}finally{t.disabled=false}return}
  if(t.dataset.i2po){const [k,id]=t.dataset.i2po.split(':');
    if(k==='v'){try{await openPurchaseOrder(id)}catch(err){toast(err.message,1)}return}
    if(k==='c'){if(!t.dataset.armed){t.dataset.armed='1';t.textContent='لغو؟ دوباره بزنید';setTimeout(()=>{delete t.dataset.armed;t.textContent='لغو'},4000);return}try{await api('invPo',{op:'cancel',id});toast('سفارش لغو شد.');INV2.po=null;renderInventoryView($('invBody'),true)}catch(err){toast(err.message,1)}return}
    if(k==='r'){try{const j=await api('invPo',{op:'get',id}),it=x=>(INV.items||[]).find(i=>i.id===x);const lines=j.lines.filter(l=>l.qty>l.got).map(l=>({l:getStockItemLabel(it(l.item)),item:l.item,n:l.qty-l.got,p:l.price||0}));
      openReceiptForm({po:j.po.id,poNo:j.po.no,sup:j.po.sup,lines:lines.length?lines:[{}]})}catch(err){toast(err.message,1)}return}}});
document.addEventListener('input',e=>{const t=e.target;
  if(t.dataset&&t.dataset.i2l){const [i,k]=t.dataset.i2l.split(':'),l=INV2.recv&&INV2.recv.lines[+i];if(!l)return;if(k==='l'){l.l=t.value;delete l.item;delete l.spec}else if(k==='n')l.n=num(t.value);else{l.p=mnum(t.value);t.value=l.p?fa(l.p):''}updateReceiptTotals();return}
  if(t.dataset&&t.dataset.i2c){const v=toEn(t.value).trim();if(v==='')delete INV2.cnt[t.dataset.i2c];else{const n=parseInt(v.replace(/[^\d]/g,''),10);if(isFinite(n))INV2.cnt[t.dataset.i2c]=n}updateStockCountDiff();return}
  if(t.id==='i2CntQ'){INV2.cntQ=t.value;const pos=t.selectionStart;renderInventoryView($('invBody'),true);const q=$('i2CntQ');if(q){q.focus();try{q.setSelectionRange(pos,pos)}catch(err){}}return}
  if(t.id==='i2bAmt'||t.id==='ivPrice'){const n=mnum(t.value);t.value=n?fa(n):''}
  if(t.id==='i2From'||t.id==='i2To'){INV2.pk='c';document.querySelectorAll('[data-i2pre]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i2pre==='c'))}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.closest&&e.target.closest('.i2bar')){e.preventDefault();runInventoryReport()}});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='i2Sel')selectInventoryReport(e.target.value)});});

