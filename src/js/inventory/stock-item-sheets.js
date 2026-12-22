/* item sheet: one existing item (or an empty fixture size from the catalog) */
function openStockItemSheet(item,spec){INV.cur=item?{id:item.id}:{spec};try{$('ivBy').value=localStorage.getItem('implantInvBy')||''}catch(e){}INV.mvType='in';$('ivN').value='1';$('ivNote').value='';$('ivMsg').textContent='';refreshStockItemSheet();$('invSheet').hidden=false}
function refreshStockItemSheet(){const c=INV.cur;if(!c)return;const i=c.id?INV.items.find(x=>x.id===c.id):INV.items.find(x=>x.kind==='fix'&&c.spec&&sysKey(x.b,x.sys)===sysKey(c.spec.b,c.spec.sys)&&normalizeImplantSize(x.d)===normalizeImplantSize(c.spec.d)&&normalizeImplantSize(x.l)===normalizeImplantSize(c.spec.l));
  if(i){c.id=i.id}const lbl=i?stockItemLabel(i):stockItemLabel(Object.assign({kind:'fix'},c.spec));const q=i?Number(i.qty)||0:0,st=i?stockItemState(i):'out';
  $('ivTitle').textContent=lbl;$('ivQty').textContent=fa(q);$('ivQty').style.color=st==='ok'?'var(--ok)':st==='low'?'var(--warn)':'var(--bad)';
  $('ivUnit').textContent=(i&&i.unit)||'عدد';$('ivState').textContent=st==='ok'?'موجود':st==='low'?'رو به اتمام':q<0?'کسری (بیشتر از موجودی مصرف شده)':'تمام شده';
  const ed=invCanEdit();$('ivEdit').hidden=!ed;$('ivMinW').hidden=!ed||!i;if(i)$('ivMin').value=Number(i.min)||'';
  document.querySelectorAll('[data-ivt]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ivt===INV.mvType));
  $('ivNLbl').textContent=INV.mvType==='adj'?'تعداد شمارش‌شده در قفسه':INV.mvType==='in'?'تعداد ورودی':'تعداد خروجی';renderStockMoveDetails(i);
  const U=stockUsageByItem();const mv=i?INV.moves.filter(m=>m.item===i.id).slice(0,12):[];
  $('ivHist').innerHTML=(i&&U[i.id]?`<p class="note">مصرف ۳۰ روز اخیر: ${fa(U[i.id])}</p>`:'')+(mv.length?mv.map(m=>{const d=Number(m.delta)||0;return `<div class="mv"><span class="ic ${m.type==='in'?'in':m.type==='adj'?'adj':'use'}">${m.type==='in'?'+':m.type==='adj'?'≈':'−'}</span><div><b>${m.type==='in'?'ورود':m.type==='adj'?'شمارش':m.type==='use'?'مصرف در جراحی':'خروج'}${m.refName?'، '+esc(m.refName):''}</b><small>${esc(stockMoveTime(m.at))}${m.note?'، '+invNote(m.note):''}${m.by?'، '+esc(m.by):''}</small></div><span class="d ${d>0?'p':'m'}">${d>0?'+':'−'}${fa(Math.abs(d))}</span></div>`}).join(''):'<p class="note">هنوز ورود یا خروجی برای این قلم ثبت نشده.</p>')}
async function saveStockMove(t){const c=INV.cur;if(!c)return;const m=$('ivMsg');const n=parseInt(toEn($('ivN').value),10);
  if(!(n>=0)||(INV.mvType!=='adj'&&!n)){m.className='msg err';m.textContent='تعداد را وارد کنید.';return}
  const by=stockMoveUserName();t.disabled=true;m.className='msg';m.textContent='در حال ثبت…';
  try{const p=Object.assign({type:INV.mvType,n,note:$('ivNote').value.trim(),by,sendId:uuid()},readStockMoveDetails());if(c.id)p.item=c.id;else p.spec=Object.assign({kind:'fix'},c.spec);
    const j=await api('invMove',p,{timeout:10000,tries:2});c.id=j.id;
    const mn=$('ivMin').value.trim();const it=INV.items.find(x=>x.id===j.id);if(!$('ivMinW').hidden&&it&&String(num(mn))!==String(Number(it.min)||0))await api('invItem',{id:j.id,min:num(mn)});
    toast(INV.mvType==='in'?`${fa(n)} عدد وارد انبار شد.`:INV.mvType==='out'?`${fa(n)} عدد از انبار خارج شد.`:INV.mvType==='ret'?`${fa(n)} عدد به تأمین‌کننده برگشت داده شد.`:INV.mvType==='waste'?`${fa(n)} عدد ضایعات ثبت شد.`:'موجودی اصلاح شد.');INV.mvType='in';$('ivN').value='1';$('ivNote').value='';m.textContent='';await pollInventory(true);refreshStockItemSheet()}
  catch(e){m.className='msg err';m.textContent=e.message}finally{t.disabled=false}}
async function saveStockMinimum(t){const c=INV.cur;if(!c||!c.id)return;t.disabled=true;try{await api('invItem',{id:c.id,min:num($('ivMin').value)});toast('حداقل موجودی ذخیره شد.');await pollInventory(true)}catch(e){$('ivMsg').className='msg err';$('ivMsg').textContent=e.message}finally{t.disabled=false}}
function stockMoveUserName(){const v=$('ivBy')?$('ivBy').value.trim():'';try{if(v)localStorage.setItem('implantInvBy',v)}catch(e){}return v||(()=>{try{return localStorage.getItem('implantInvBy')||''}catch(e){return ''}})()}
/* new stock sheet */
function openNewStockSheet(){INV.kind='fix';$('inMsg').textContent='';$('in_n').value='1';$('in_note').value='';['in_b','in_sys','in_d','in_l','in_hs','in_name'].forEach(id=>$(id).value='');$('in_unit').value='عدد';
  $('in_cat').innerHTML=(mergedImplantCatalog().length?'<option value="">— انتخاب کنید —</option>'+mergedImplantCatalog().map((c,i)=>`<option value="${i}">${esc(c.b+(c.sys?' '+c.sys:''))}</option>`).join(''):'')+'<option value="m">سایر (نوشتن دستی)</option>';
  $('in_cat').value=mergedImplantCatalog().length?'':'m';$('in_sug').innerHTML=INV_SUG.map(s=>`<button type="button" class="chip" data-isug="${esc(s)}">${esc(s)}</button>`).join('');
  try{$('in_by').value=localStorage.getItem('implantInvBy')||''}catch(e){}syncNewStockForm();$('invMvSheet').hidden=false}
function syncNewStockForm(){const k=INV.kind,c=mergedImplantCatalog()[$('in_cat').value];document.querySelectorAll('[data-ikind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ikind===k));
  $('in_catW').hidden=k==='other';$('in_manW').hidden=k==='other'||!!c;$('in_fixW').hidden=k!=='fix';$('in_hsW').hidden=k==='fix'||k==='other';$('in_othW').hidden=k!=='other';
  const fill=(S,I,vals)=>{const has=c&&vals&&vals.length;S.hidden=!has;I.hidden=!!has;if(has){const v=S.value;S.innerHTML='<option value="">—</option>'+vals.map(x=>`<option${v===x?' selected':''}>${esc(x)}</option>`).join('')}};
  fill($('in_dS'),$('in_d'),c&&c.d);const idv=$('in_dS').hidden?toEn($('in_d').value).trim():$('in_dS').value;fill($('in_lS'),$('in_l'),catLens(c,idv));fill($('in_hS'),$('in_hs'),c&&c.h)}
async function saveNewStockItem(t){const m=$('inMsg'),k=INV.kind,c=mergedImplantCatalog()[$('in_cat').value];const pv=(S,I)=>S.hidden?toEn(I.value).trim():S.value;
  const spec={kind:k,b:c?c.b:$('in_b').value.trim(),sys:c?c.sys:$('in_sys').value.trim(),d:k==='fix'?pv($('in_dS'),$('in_d')):pv($('in_hS'),$('in_hs')),l:pv($('in_lS'),$('in_l')),name:$('in_name').value.trim(),unit:$('in_unit').value.trim()};
  const n=parseInt(toEn($('in_n').value),10);
  const err=k==='other'?(!spec.name&&'نام قلم را بنویسید.'):(!spec.b?'برند را انتخاب کنید.':k==='fix'&&(!spec.d||!spec.l)?'قطر و طول فیکسچر را انتخاب کنید.':k!=='fix'&&!spec.d?'سایز را وارد کنید.':'');
  if(err){m.className='msg err';m.textContent=err;return}if(!(n>0)){m.className='msg err';m.textContent='تعداد را وارد کنید.';return}
  const by=$('in_by').value.trim();try{localStorage.setItem('implantInvBy',by)}catch(e){}
  t.disabled=true;m.className='msg';m.textContent='در حال ثبت…';
  try{await api('invMove',{type:'in',n,spec,note:$('in_note').value.trim(),by,sendId:uuid()},{timeout:10000,tries:2});
    toast(`${fa(n)} عدد ${stockItemLabel(Object.assign({},spec))} وارد انبار شد.`);$('invMvSheet').hidden=true;INV.seg=k==='fix'?'fix':'acc';await pollInventory(true)}
  catch(e){m.className='msg err';m.textContent=e.message}finally{t.disabled=false}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.id==='tabInv'){if(dirty&&!t.dataset.armed){t.dataset.armed='1';alertMsg('تغییرات این فرم ذخیره نشده. برای رفتن به انبار دوباره بزنید.');setTimeout(()=>delete t.dataset.armed,4000);return}delete t.dataset.armed;show('inv');renderInventoryPage();pollInventory(true);return}
  if(t.dataset.iseg){INV.seg=t.dataset.iseg;renderInventoryPage();return}
  if(t.id==='invLow'||t.dataset.ikpi){INV.low=!INV.low;if(INV.low&&INV.seg==='log')INV.seg='fix';renderInventoryPage();return}
  if(t.dataset.icell){const [b,sys,d,l]=t.dataset.icell.split('|');const s=inventoryImplantSystems().find(x=>sysKey(x.b,x.sys)===sysKey(b,sys));const i=s&&s.items[normalizeImplantSize(d)+'x'+normalizeImplantSize(l)];openStockItemSheet(i||null,i?null:{b,sys,d,l});return}
  if(t.dataset.iitem){openStockItemSheet(INV.items.find(x=>x.id===t.dataset.iitem),null);return}
  if(t.dataset.ivt){INV.mvType=t.dataset.ivt;if(INV.mvType==='adj'){const i=INV.items.find(x=>INV.cur&&x.id===INV.cur.id);$('ivN').value=i?Math.max(0,Number(i.qty)||0):0}else $('ivN').value='1';refreshStockItemSheet();return}
  if(t.dataset.ivs){const v=(parseInt(toEn($('ivN').value),10)||0)+Number(t.dataset.ivs);$('ivN').value=Math.max(0,v);return}
  if(t.dataset.ins){const v=(parseInt(toEn($('in_n').value),10)||0)+Number(t.dataset.ins);$('in_n').value=Math.max(1,v);return}
  if(t.id==='ivSave'){saveStockMove(t);return}if(t.id==='ivMinSave'){saveStockMinimum(t);return}if(t.id==='ivClose'){INV.cur=null;$('invSheet').hidden=true;return}
  if(t.id==='invAdd'){openReceiptForm();return}if(t.id==='inClose'){$('invMvSheet').hidden=true;return}if(t.id==='inSave'){saveNewStockItem(t);return}
  if(t.dataset.ikind){INV.kind=t.dataset.ikind;syncNewStockForm();return}
  if(t.dataset.isug){$('in_name').value=t.dataset.isug;return}});
document.addEventListener('change',e=>{if(e.target.id==='in_cat')syncNewStockForm()});
document.addEventListener('input',e=>{if(e.target.id==='invQ')renderInventoryPage()});
setInterval(()=>{if(ROLE&&CF_ON&&(!$('viewInv').hidden||ROLE==='inventory'))pollInventory(false)},4000);});

