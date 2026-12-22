/* ---- 2. notes ---- */
function createPenPad(cv){const cx=cv.getContext('2d');let dn=false,last=null,dirty=false;const ink='#14213d';
  const reset=()=>{cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);dirty=false};reset();cx.lineCap='round';cx.lineJoin='round';
  const pt=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
  const seg=(a,b,w)=>{cx.strokeStyle=ink;cx.lineWidth=w;cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke()};
  cv.onpointerdown=e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}dn=true;last=pt(e);cx.fillStyle=ink;cx.beginPath();cx.arc(last[0],last[1],1.8,0,7);cx.fill();dirty=true};
  cv.onpointermove=e=>{if(!dn)return;e.preventDefault();const L=e.getCoalescedEvents?e.getCoalescedEvents():[e];(L.length?L:[e]).forEach(ev=>{const p=pt(ev),w=ev.pointerType==='pen'&&ev.pressure?1.6+ev.pressure*4:3.4;seg(last,p,w);last=p});dirty=true};
  cv.onpointerup=cv.onpointercancel=cv.onpointerleave=()=>{dn=false};
  return {clear:reset,dirty:()=>dirty,load(src){if(!src)return;const im=new Image();im.onload=()=>{cx.drawImage(im,0,0,cv.width,cv.height);dirty=true};im.src=src},
    data(){let u=cv.toDataURL('image/png');if(u.length>600000)u=cv.toDataURL('image/jpeg',.8);return u}}}
/* new / edit note sheet of a patient file. The steps after the sheet run also for a role that may not open it */
async function openStageNote(plan,o={}){
  await openNoteForm(plan,o);
  try { const n = o.note || null, st = $('fxNtSt'); if (st && NT) addNoteWriterFields(n, st) } catch (e) { }
  /* the lab writes only lab notes */
  try{if(ROLE==='lab'){const s=$('fxNtSt');if(s){s.value='lab';s.disabled=true}}}catch(e){}
  try { if (ROLE === 'doctor' && !(o && o.note)) { const b = $('nt2By'); if (b) b.value = "دکتر آرش نیک‌منش" } } catch (e) { } }
/* the sheet itself: stage, typed text or pen */
async function openNoteForm(plan,o){if(!FXW[ROLE])return;let stage=o.stage||'',note=o.note||null;
  if(!stage&&!note){if(PF&&PF.id===plan&&PF.j&&PF.j.ntStage)stage=PF.j.ntStage;else{try{const r=await api('fxNote',{op:'list',id:plan});stage=r.stage||''}catch(e){}}}
  if(note)stage=note.stage;NT={plan,nid:note?note.id:'',kind:note?note.kind:(o.kind||'text')};
  const opts=Object.keys(FXST).map(k=>`<option value="${k}"${k===(stage||'other')?' selected':''}>${FXST[k]}</option>`).join('');
  openHtmlSheet('fxNtSheet',`<h3>${note?'ویرایش توضیح':'توضیح تازه'}${o.name?' · '+esc(o.name):''}</h3>
  <label class="f">مرحله<select id="fxNtSt">${opts}</select></label>
  <div class="chips" role="group" aria-label="نوع توضیح"><button class="chip" type="button" data-fxnk="text">⌨ تایپی</button><button class="chip" type="button" data-fxnk="pen">✎ با قلم</button></div>
  <label class="f" id="fxNtTxW">متن توضیح<textarea id="fxNtTx" rows="5" maxlength="4000">${esc(note&&note.kind==='text'?note.text||'':'')}</textarea></label>
  <div id="fxNtPenW" hidden><div class="sigpad fxpad"><canvas id="fxNtCv" width="1000" height="560" aria-label="محل نوشتن با قلم"></canvas><span>با قلم یا انگشت اینجا بنویسید</span></div>
   <div class="btns"><button class="btn sm ghost" type="button" id="fxNtClr">پاک کردن نوشته</button></div>
   <label class="f">توضیح کوتاه تایپی (اختیاری)<input id="fxNtCap" maxlength="300" value="${esc(note&&note.kind==='pen'?note.text||'':'')}"></label></div>
  <div class="msg" id="fxNtMsg"></div>
  <div class="btns" style="flex-wrap:wrap"><button class="btn" type="button" id="fxNtGo" style="flex:1">ذخیره</button>${note?'<button class="btn ghost danger" type="button" id="fxNtDel">حذف</button>':''}<button class="btn ghost" type="button" data-fxclose="fxNtSheet">انصراف</button></div>`);
  FXPAD=createPenPad($('fxNtCv'));if(note&&note.kind==='pen')FXPAD.load(note.img);setStageNoteKind(NT.kind);setTimeout(()=>{try{if(NT.kind==='text')$('fxNtTx').focus()}catch(e){}},80)}
/* date, writer and receivers */
function addNoteWriterFields(n, st) {
    NT2 = { to: n && n.tos ? (() => { try { return JSON.parse(n.tos) } catch (e) { return [] } })() : [] };
    st.closest('label').insertAdjacentHTML('afterend', `${noteWriterDatalistHtml()}<div class="nt2r"><label class="f">تاریخ<input value="${esc(n ? formatJalaliDateTime(n.at) : 'امروز — خودکار')}" disabled></label><label class="f">نویسنده *<input id="nt2By" list="nt2Names" maxlength="60" value="${esc(n ? (n.author || n.by || '') : '')}" placeholder="نام نویسنده" autocomplete="off"></label></div>
      <div class="grp"><span>برای (گیرنده)</span><div class="chips" role="group">${noteRecipientChipsHtml(NT2.to, 'data-nt2to')}</div></div>`) }
function setStageNoteKind(k){NT.kind=k;document.querySelectorAll('[data-fxnk]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fxnk===k)));$('fxNtTxW').hidden=k!=='text';$('fxNtPenW').hidden=k!=='pen'}
async function saveStageNote(btn){if(!NT)return;const m=$('fxNtMsg'),stage=$('fxNtSt').value,b={op:NT.nid?'edit':'add',id:NT.plan,nid:NT.nid,stage,kind:NT.kind,by:getRecorderName()};
  if(NT.kind==='text'){b.text=$('fxNtTx').value.trim();if(!b.text){m.className='msg err';m.textContent='متن توضیح خالی است.';return}}
  else{if(!FXPAD||!FXPAD.dirty()){m.className='msg err';m.textContent='چیزی با قلم نوشته نشده.';return}b.img=FXPAD.data();b.text=$('fxNtCap').value.trim()}
  btn.disabled=true;try{await api('fxNote',b,{timeout:20000});closeHtmlSheet('fxNtSheet');toast(NT.nid?'توضیح ویرایش شد.':'توضیح ثبت شد.');const p=NT.plan;NT=null;if(PF&&PF.id===p&&!$('pfSheet').hidden)refreshPatientFile()}
  catch(e){m.className='msg err';m.textContent=e.message}finally{btn.disabled=false}}
async function deleteStageNote(btn){if(!NT||!NT.nid)return;if(!btn.dataset.armed){btn.dataset.armed='1';btn.textContent='برای حذف دوباره بزنید';setTimeout(()=>{if(btn.isConnected){delete btn.dataset.armed;btn.textContent='حذف'}},4000);return}
  btn.disabled=true;try{await api('fxNote',{op:'del',id:NT.plan,nid:NT.nid,by:getRecorderName()});closeHtmlSheet('fxNtSheet');toast('توضیح حذف شد.');const p=NT.plan;NT=null;if(PF&&PF.id===p)refreshPatientFile()}catch(e){$('fxNtMsg').className='msg err';$('fxNtMsg').textContent=e.message;btn.disabled=false}}
function stageNoteHTML(n) { const can = FXW[ROLE]; let to = []; try { to = JSON.parse(n.tos || '[]') } catch (e) { }
  return `<div class="fxn"><div class="fxn-h"><b>${esc(FXST[n.stage] || 'سایر')}</b><small>${esc(formatJalaliDateTime(n.at))} · نویسنده: ${esc(n.author || n.by || ROLE_LBL[n.role] || '')}${to.length ? ' · برای ' + esc(to.map(k => A10T[k] || k).join('، ')) : ''}${n.upd ? ' · ویرایش ' + esc(formatJalaliDateTime(n.upd)) + (n.updBy ? ' (' + esc(n.updBy) + ')' : '') : ''}</small>${can ? `<button class="btn sm ghost" type="button" data-fxnedit="${esc(n.id)}">ویرایش</button>` : ''}</div>${n.kind === 'pen' && n.img ? `<img class="fxn-img" src="${esc(n.img)}" alt="نوشته‌ی دستی ${esc(FXST[n.stage] || '')}">` : ''}${n.text ? `<p>${esc(n.text)}</p>` : ''}</div>` }
function stageNotesSectionHTML(id,j){const N=(j.notes||[]).slice().reverse(),all=PF&&PF.ntAll,show=all?N:N.slice(0,3);
  return `<section class="fxnotes" aria-label="توضیحات"><div class="fxn-top"><h3 class="pf-h">توضیحات${N.length?' <small>('+fa(N.length)+')</small>':''}</h3>${FXW[ROLE]?`<button class="btn sm" type="button" data-ntadd="${esc(id)}">+ توضیح</button>`:''}</div>
   ${N.length?show.map(stageNoteHTML).join(''):'<p class="note">هنوز توضیحی ثبت نشده.'+(FXW[ROLE]?' برای هر مرحله (روی نام مرحله در نوار بالا بزنید) می‌توانید تایپی یا با قلم توضیح بنویسید.':'')+'</p>'}
   ${N.length>3&&!all?`<button class="btn ghost sm" type="button" data-ntall="1" style="width:100%;margin-top:6px">نمایش همه‌ی توضیحات (${fa(N.length)})</button>`:''}</section>`}
async function stageNotesPdfBlocks(j){const N=j.notes||[];if(!N.length)return [];const out=[ffTitle('توضیحات پرونده')];
  for(const n of N){const hd=formatJalaliDateTime(n.at)+' · '+(FXST[n.stage]||'سایر')+' · '+(n.by||ROLE_LBL[n.role]||'')+(n.upd?' · ویرایش‌شده '+formatJalaliDateTime(n.upd):'');
    if(n.kind==='pen'&&n.img){const im=await new Promise(z=>{const i=new Image();i.onload=()=>z(i);i.onerror=()=>z(null);i.src=n.img});
      if(im){const w=Math.min(C.R-C.L-20,760),h=Math.round(w*im.height/im.width);out.push({h:h+56,keep:true,draw(cx,top){drawPdfText(cx,hd,C.R,top+18,{s:18,w:700,c:'#333'});cx.drawImage(im,C.R-w,top+38,w,h);box(cx,C.R-w,top+38,w,h,null,'#bbb',1)}})}
      else out.push(textBlock(hd,['(نوشته‌ی دستی نمایش داده نشد)']));
      if(n.text)out.push(textBlock('',String(n.text).split('\n')))}
    else out.push(textBlock(hd,String(n.text||'').split('\n')))}
  return out}
