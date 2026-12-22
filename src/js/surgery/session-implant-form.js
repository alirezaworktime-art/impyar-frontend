/* every fixture of this session: implant, All on X and overdenture teeth */
function sessionImplantTeeth(){return IMPSECS.flatMap(id=>Object.keys(SURG.s[id].sel).filter(k=>SURG.s[id].sel[k]&&isTooth(k)).sort().map(k=>({k,id})))}
/* renderSessionImplants: final version, layers folded in run order — the base (when a session is open), then the post-steps, which always ran */
function renderSessionImplants(){if(SURG){try{renderSurgeryPicker()}catch(e){}const keys=sessionImplantTeeth();
  $('sgImpW').hidden=!keys.length;
  if(!SURG.uncT){const cov=keys.some(({k})=>SURG.imp[k]&&SURG.imp[k].ht==='cover');$('sg_unc').checked=cov;$('sgUncM').hidden=!cov}
  $('sgImps').innerHTML=keys.length?keys.map(({k,id})=>{const m=SURG.imp[k];return `<button type="button" data-impedit="${k}" data-impsid="${id}">${esc(toothTxt([k]))}${id!=='imp'?' ('+esc(SEC[id].t)+')':''} — ${m&&m.b&&m.d&&m.l?esc(impTxt(m)):'<span class="miss">برند و سایز ثبت نشده؛ بزنید</span>'}</button>`}).join(''):'<p class="note">ایمپلنتی برای این جلسه علامت نخورده. در بخش «پایه ایمپلنت»، All on X یا اوردنچر روی شماره‌ی دندان بزنید.</p>';
  IMPSECS.forEach(id=>{const s=SURG.s[id];document.querySelectorAll(`#surgSecs .t[data-sid="${id}"]`).forEach(b=>{b.classList.toggle('hasimp',!!SURG.imp[b.dataset.k]);b.setAttribute('aria-pressed',!!s.sel[b.dataset.k])})});updateNeededTeeth()}
  /* paper file (was js/core/001-perf1.js): the implant card follows the list */if(SURG&&SURG.arc){const c=$('sgImpW').closest('section');if(c)c.hidden=$('sgImpW').hidden}
  /* pl9 (10) (owner 2026-11-05, was js/plan/008-pl9.js): uncover 3 months, Korean 4, until the assistant picks one */try { if (SURG && !SURG.arc && !SURG.pl9um) { const ko = Object.values(SURG.imp || {}).some(m => m && m.ht === 'cover' && pl9G(m) === 'ko'); SURG.unc = ko ? 4 : 3; updateUncoverMonthChips() } } catch (e) { }
  /* ex1 e, f (was js/surgery/015-ex1.js): loan / early failure tags */try { document.querySelectorAll('#sgImps [data-impedit]').forEach(b => { const m = SURG && SURG.imp[b.dataset.impedit]; const t = ex1ImpTag(m); if (t && m && m.b && m.d && m.l) b.insertAdjacentHTML('beforeend', '<small class="ex1tag">' + esc(t) + '</small>') }) } catch (e) { }
  /* pk2 (was js/surgery/032-pk2.js): re-implant tag */try{document.querySelectorAll('#sgImps [data-impedit]').forEach(b=>{const m=SURG&&SURG.imp[b.dataset.impedit];const t=pk2Tag(m);if(t&&m&&m.b&&m.d&&m.l&&!b.querySelector('.pk2tag'))b.insertAdjacentHTML('beforeend','<small class="ex1tag pk2tag">'+esc(t)+'</small>')})}catch(e){}
  /* m31 (was js/surgery/079-m31.js): «فیل اولیه» card */try{if(SURG&&SURG.m31pf){const e=$('m31Pf');if(e)e.outerHTML=earlyFailureCardHtml();else renderExtraSurgeryCards()}}catch(e){}
  /* m44a (owner, 2026-11-17, was js/surgery/099-m44a.js): the second fixture */try{document.querySelectorAll('#sgImps [data-impedit],#m31Pf [data-m31t]').forEach(b=>{const m=SURG&&SURG.imp[b.dataset.impedit||b.dataset.m31t];if(m&&m.f2&&m.f2.b&&!b.querySelector('.m44t'))b.insertAdjacentHTML('beforeend','<small class="ex1tag m44t"> · فیکسچر دوم: '+esc(m44aF2Txt(m.f2))+'</small>')})}catch(e){}}
let IMPK=null,IMPH='',IMPSID='imp';
function implantCatalogOptions(){return mergedImplantCatalog().map((c,i)=>`<option value="${i}">${esc(c.b+(c.sys?' · '+c.sys:''))}${GRPN[c.g]?' ('+GRPN[c.g]+')':''}</option>`).join('')}
function syncImplantForm(){const ci=$('imp_cat').value,c=mergedImplantCatalog()[ci];const man=!c;$('impManW').hidden=!man;
  const sel=(S,I,vals,v)=>{const has=c&&vals&&vals.length;S.hidden=!has;I.hidden=!!has;if(has){S.innerHTML='<option value="">—</option>'+vals.map(x=>`<option ${String(v)===String(x)?'selected':''}>${esc(x)}</option>`).join('')+'<option value="__">سایر…</option>';if(v&&!vals.includes(v)){S.value='__';I.hidden=false}}const bx=$(S.id+'C');if(bx){bx.hidden=!has;bx.innerHTML=has?vals.map(x=>`<button type="button" class="chip rc" data-rcs="${S.id}" data-v="${esc(x)}" aria-pressed="${S.value===String(x)}">${esc(x)}</button>`).join('')+`<button type="button" class="chip rc" data-rcs="${S.id}" data-v="__" aria-pressed="${S.value==='__'}" style="font-size:.72rem">سایر</button>`:''}};
  sel($('imp_dS'),$('imp_d'),c&&c.d,$('imp_d').value);const dv=implantFieldValue($('imp_dS'),$('imp_d')),LL=catLens(c,dv);if(c&&LL&&$('imp_l').value&&!LL.includes($('imp_l').value))$('imp_l').value='';sel($('imp_lS'),$('imp_l'),LL,$('imp_l').value);sel($('imp_hS'),$('imp_hs'),c&&c.h,$('imp_hs').value);renderImplantStockHint()}
function renderImplantStockHint(){showImplantStock();try{renderImplantExceptionFields()}catch(e){}}

// How many of the chosen size are left in the store.
function showImplantStock(){const el=$('impStock');if(!el)return;const ci=$('imp_cat').value,c=mergedImplantCatalog()[ci];const b=c?c.b:$('imp_b').value,sys=c?c.sys:$('imp_sys').value,d=implantFieldValue($('imp_dS'),$('imp_d')),l=implantFieldValue($('imp_lS'),$('imp_l'));
  if(!INV.loaded||!b||!d||!l){el.hidden=true;return}const i=INV.items.find(x=>x.kind==='fix'&&sysKey(x.b,x.sys)===sysKey(b,sys)&&nk(x.d)===nk(d)&&nk(x.l)===nk(l));const q=i?Number(i.qty)||0:0;
  el.hidden=false;el.style.color=q>0?'':'var(--bad)';el.textContent=q>0?`موجودی انبار برای این سایز: ${fa(q)} عدد (با ثبت جلسه یکی کم می‌شود)`:'این سایز در انبار موجود نیست؛ با ثبت جلسه موجودی منفی می‌شود و انباردار باخبر می‌شود.'}
/* openImplantForm: final version, layers folded in run order — m50e lends the last brand to a tooth without one while the window opens, the base and the
   post-steps of ex1, pk2, m44a run, then m50e takes the loan back (finally) */
function openImplantForm(k,sid){/* m50e (owner, 2026-11-18, was js/surgery/116-m50e.js): a tooth without a brand opens on the last brand picked in this session */let tmp = false, had = false, old;
  try { if (SURG && !(SURG.imp[k] && SURG.imp[k].b)) { const c = lastUsedImplantBrand(); if (c && ((sid || 'imp') !== 'aox' || c.g === 'it')) { had = Object.prototype.hasOwnProperty.call(SURG.imp, k); old = SURG.imp[k]; SURG.imp[k] = Object.assign({}, old || {}, { b: c.b, sys: c.sys }); tmp = true } } } catch (e) { tmp = false }
  try {
  IMPK=k;IMPSID=sid||'imp';const m=Object.assign({},SURG.imp[k]||{});const cat=mergedImplantCatalog();
  /* default brand: the plan's brand group (All on X is always Italian); the last brand picked in this session if it is in that group */
  if(!m.b){const g=IMPSID==='aox'?'it':(GRPN[SURG.rec.brand]?SURG.rec.brand:'');const lc=cat[SURG.lastCat];
    const plus=g==='it'&&cat.find(c=>sysKey(c.b,c.sys)==='jd|plus');
    if(plus){m.b=plus.b;m.sys=plus.sys}else if(lc&&(!g||lc.g===g)){m.b=lc.b;m.sys=lc.sys}else if(g){const c=cat.find(c=>c.g===g);if(c){m.b=c.b;m.sys=c.sys}else if(!cat.length)m.b=GRPN[g]}}
  $('impTitle').textContent='ایمپلنت · '+toothTxt([k]);$('impMsg').textContent='';
  $('imp_cat').innerHTML=(cat.length?'<option value="">— انتخاب کنید —</option>'+implantCatalogOptions():'')+'<option value="m">سایر (نوشتن دستی)</option>';
  const ci=cat.findIndex(c=>c.b===m.b&&c.sys===m.sys);$('imp_cat').value=ci>=0?String(ci):(m.b?'m':(cat.length?'':'m'));$('impCatW').hidden=false;
  $('imp_b').value=m.b||'';$('imp_sys').value=m.sys||'';$('imp_d').value=m.d||'';$('imp_l').value=m.l||'';$('imp_hs').value=m.hs||'';IMPH=m.ht!==undefined?m.ht:'cover';IMPRS=XL_RS[m.rs]?m.rs:'new';updateImplantReasonButtons();
  document.querySelectorAll('#impSheet [data-ht]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ht===IMPH));
  syncImplantForm();$('impDel').hidden=!SURG.s[IMPSID].sel[k];$('impSheet').hidden=false;
  /* ex1 e, f (was js/surgery/015-ex1.js): loan fixture / early failure */try { const m = (SURG && SURG.imp[k]) || {}; EX1_IMP.loan = m.src === 'loan'; EX1_IMP.rep = m.rep === undefined ? 1 : Number(m.rep); renderImplantExceptionFields() } catch (e) { }
  /* pk2 (was js/surgery/032-pk2.js): «کاشت مجدد» first / second and its tariff */try{const m=(SURG&&SURG.imp[k])||{};PK2.ri=Number(m.ri)===2?2:1;PK2.rp=pk2N(m.rp)||'';renderReimplantFields()}catch(e){}
  /* m44a (owner, 2026-11-17, was js/surgery/099-m44a.js): the second fixture */try{const m=(SURG&&SURG.imp[k])||{},f=m.f2;M44A.ci='';M44A.b='';M44A.sys='';M44A.d='';M44A.l='';
  if(f&&f.b){const i=m44aCat().findIndex(c=>c.b===f.b&&(c.sys||'')===(f.sys||''));M44A.ci=i>=0?String(i):'m';M44A.b=f.b;M44A.sys=f.sys||'';M44A.d=f.d||'';M44A.l=f.l||''}renderSecondFixtureForm()}catch(e){console.error('m44a open',e)}
  } finally { if (tmp) { if (had) SURG.imp[k] = old; else delete SURG.imp[k] } } }
function implantFieldValue(S,I){return S.hidden||S.value==='__'?toEn(I.value).trim():S.value}
/* saveSessionImplantBase: the base of saveSessionImplant (it returns early on a missing brand / size; the post-steps below still run, as before) */
function saveSessionImplantBase(){const ci=$('imp_cat').value,c=mergedImplantCatalog()[ci];
  const m={b:c?c.b:$('imp_b').value.trim(),sys:c?c.sys:$('imp_sys').value.trim(),g:c?c.g:'',d:implantFieldValue($('imp_dS'),$('imp_d')),l:implantFieldValue($('imp_lS'),$('imp_l')),ht:IMPH,hs:'',rs:IMPRS||'new'};
  if(!m.b){$('impMsg').className='msg err';$('impMsg').textContent='برند را انتخاب کنید.';return}
  if(!m.d||!m.l){$('impMsg').className='msg err';$('impMsg').textContent='قطر و طول فیکسچر را وارد کنید.';return}
  if(c)SURG.lastCat=Number(ci);
  SURG.imp[IMPK]=m;SURG.s[IMPSID].sel[IMPK]=true;$('impSheet').hidden=true;if(IMPSID!=='imp')refreshPlanSection(IMPSID);renderSessionImplants();refreshLinkedSections(IMPSID)}
/* saveSessionImplant: final version, layers folded in run order — m44a's check of the second fixture, the base (saveSessionImplantBase), then the post-steps of ex1, pk2, m44a */
function saveSessionImplant(){/* m44a (owner, 2026-11-17, was js/surgery/099-m44a.js): the second fixture must have a brand and a size */let f=null;try{if(SURG&&IMPRS==='fail'&&Number(EX1_IMP.rep)===1){f=m44aSpec();if(f&&(!f.b||!f.d||!f.l)){const m=$('impMsg');m.className='msg err';m.textContent=!f.b?'برند فیکسچر دوم را بنویسید.':'قطر و طول فیکسچر دوم را وارد کنید (یا «همان برند و سایز فیکسچر اول»).';return}}}catch(e){f=null}
  const k=IMPK,r=saveSessionImplantBase.apply(this,arguments);
  /* ex1 e, f (was js/surgery/015-ex1.js): loan fixture / second fixture of an early failure */try { if (SURG && $('impSheet').hidden && SURG.imp[IMPK]) { const m = SURG.imp[IMPK]; if (EX1_IMP.loan) m.src = 'loan'; else delete m.src; if (m.rs === 'fail') m.rep = EX1_IMP.rep ? 1 : 0; else delete m.rep; renderSessionImplants() } } catch (e) { }
  /* pk2 (was js/surgery/032-pk2.js): «کاشت مجدد» first / second and its tariff */try{if(SURG&&$('impSheet').hidden&&SURG.imp[IMPK]){const m=SURG.imp[IMPK];if(m.rs==='redo'){m.ri=PK2.ri===2?2:1;m.rp=pk2N(PK2.rp)}else{delete m.ri;delete m.rp}renderSessionImplants()}}catch(e){}
  /* m44a */try{const m=SURG&&SURG.imp[k];if(m&&$('impSheet').hidden){if(f&&m.rs==='fail'&&Number(m.rep)){m.f2=f;if(f.g){m.g1=m.g||'';m.g=f.g}}else{delete m.f2;delete m.g1}renderSessionImplants()}}catch(e){console.error('m44a save',e)}return r}
function deleteSessionImplant(){delete SURG.imp[IMPK];SURG.s[IMPSID].sel[IMPK]=false;$('impSheet').hidden=true;if(IMPSID!=='imp')refreshPlanSection(IMPSID);renderSessionImplants();refreshLinkedSections(IMPSID)}
