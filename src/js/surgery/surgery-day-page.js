/* openSurgeryDay: final version, layers folded in run order — m50d's check of a same-day draft, m38's gate, the base and the post-steps of
   arc9, arc10, pk3, q5, q6, m10, m31 (skipped when m38 stops the opening, as before), then m45a, m46c, m50d, m54a (these always run) */
function openSurgeryDay(x){/* m50d (owner, 2026-11-18, was js/surgery/115-m50d.js): was a draft of this patient kept today? */const draft0 = (() => { try { return !!localStorage.getItem(SGDK(x && x.id)) } catch (e) { return false } })();
  /* m38 (owner, 2026-11-17, was js/surgery/085-m38.js): a session of this patient still waits on this device to be sent → no new session */
  if(x&&m38.q().some(o=>o.id===x.id)){try{alertMsg('جلسه‌ی جراحی این بیمار روی همین دستگاه منتظر ارسال است. تا ثبت نشده، جلسه‌ی تازه باز نمی‌شود.')}catch(e){}}else{
  const d=x.data||{};const rec=fromDoc(x.id,d);if(!rec.h.name)Object.assign(rec.h,{name:x.name,nid:x.nid,phone:x.phone,age:x.age});
  const sg=x.surg||{sessions:[]},prev=sg.sessions||[];
  F=blankForm();const st0=sessionStart(rec.s,prev);SURG={id:x.id,rec,prev,plan:rec.s,s:st0.R,need:st0.need,imp:{},sid:uuid(),asst:'',sa:{},sa2:{},st:{},unc:3,uncT:false};
  try{const a=JSON.parse(localStorage.getItem('implantAsst')||'{}');if(a.d===jalali(new Date()).slash&&ASSTS().includes(a.n))SURG.asst=a.n}catch(e){}
  $('sgName').textContent=(rec.h.name||'')+` · جلسه‌ی ${fa(prev.length+1)} جراحی · ${jalali(new Date()).slash}`;
  $('sgMeta').textContent=[rec.h.nid?'کد ملی '+faD(rec.h.nid):'',rec.h.age?'سن '+faD(rec.h.age):'',rec.h.phone?faD(rec.h.phone):'',rec.brand&&rec.brand!=='ref'?'برند طرح: '+BRANDS.find(b=>b.k===rec.brand).n:'',rec.jalali?'تأیید طرح '+rec.jalali:''].filter(Boolean).join(' · ');
  const ms=medShort(rec.med);$('sgMed').hidden=!ms;$('sgMed').textContent=ms?'⚠ '+ms:'';
  $('sgPlan').innerHTML=planViewHTML(rec.s);
  const ph=$('sgPhoto');ph.hidden=true;ph.removeAttribute('src');if(x.photo){ph.src=x.photo;ph.hidden=false}else if(CF_ON)api('get',{id:x.id},{prio:'bg'}).then(j=>{if(j.photo&&SURG&&SURG.id===x.id){ph.src=j.photo;ph.hidden=false}}).catch(()=>{});
  document.querySelectorAll('[data-fu]').forEach(c=>c.checked=true);
  const nd=Object.keys(SURG.need);
  $('sgPrev').innerHTML=nd.length?`<p class="note">این موارد در طرح با «تعداد کل» آمده‌اند؛ امروز شماره‌ی دندان‌ها را بزنید: ${nd.map(id=>esc(SEC[id].t)+' ('+['U','L'].filter(j=>SURG.need[id][j]).map(j=>(j==='U'?'بالا ':'پایین ')+fa(SURG.need[id][j])).concat(SURG.need[id].B?['مجموع دو فک '+fa(SURG.need[id].B)]:[]).join('، ')+')').join('؛ ')}</p>`:'';
  $('dlSgDoc').innerHTML=(SET.docs||[]).map(d=>`<option value="${esc(d)}">`).join('');$('sg_fin').checked=false;if($('sg_tmp'))$('sg_tmp').checked=false;$('sgMsg').textContent='';$('sg_by').value=SURGEON();renderAssistants();$('sg_unc').checked=false;$('sgUncM').hidden=true;document.querySelectorAll('[data-unc]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.unc==='3'));
  loadSurgeryDraft();$('sections').innerHTML='';renderSurgeryDay();show('surg');if(CF_ON)pollInventory(true);SURG&&(SURG.open=true);
  /* arc9 (was js/archive/016-arc9.js): surgery day: the same button next to the patient's name */
  try { const old = document.querySelector('#sgMeta ~ .a9b, #sgMed ~ .a9b'); if (old) old.remove(); api('get', { id: x.id }, { prio: 'bg' }).then(j => { if (!SURG || SURG.id !== x.id) return; SURG.files = j.files || []; const b = a9Btn(SURG.files); if (b) $('sgMed').insertAdjacentHTML('afterend', b) }).catch(() => { }) } catch (e) { }
  /* arc10 (was js/archive/017-arc10.js): the paper-file notes for the surgeon */
  try { const o = $('sgA10'); if (o) o.remove(); const put = d => { const b = paperNotesBoxHtml(a10Of(d), ['surg', 'unc']); if (b && SURG && SURG.id === x.id) $('sgMed').insertAdjacentHTML('beforebegin', b.replace('class="a10box ', 'id="sgA10" class="a10box ')) };
    const d = x.data || {}; if (d.arc) put(d); else if ((d.h || {}).arc) api('get', { id: x.id }, { prio: 'bg' }).then(j => put(j.data)).catch(() => { }) } catch (e) { }
  /* pk3 (was js/tasks/033-pk3.js): notes panel */
  try{const m=$('sgMed');if(m&&x&&x.id){const old=document.querySelector('#sgMed ~ .pk3n');if(old)old.remove();m.insertAdjacentHTML('afterend',stageNotesPanelHtml(x.id,'surg',{name:x.name||''}));fillStageNotesPanel(document.querySelector('#sgMed ~ .pk3n'))}}catch(e){}
  /* q5 (was js/plan/042-q5.js): the surgical guide of the plan */
  try{const h=((x&&x.data)||{}).h||{},t=surgicalGuideText(h),m=$('sgMeta');if(t&&m&&!/سرجیکال گاید/.test(m.textContent))m.textContent+=(m.textContent?' · ':'')+'سرجیکال گاید: '+t}catch(e){}
  /* q6 (was js/reception/043-q6.js): radiographs and photos strip */
  try{const m=$('sgMed');if(m&&x&&x.id){document.querySelectorAll('#viewSurg .q6strip').forEach(e=>e.remove());loadPatientImages(x.id).then(files=>{const m2=$('sgMed');if(m2&&!document.querySelector('#viewSurg .q6strip'))m2.insertAdjacentHTML('afterend',patientImageStripHtml(files,x.id))})}}catch(e){}
  /* m10 (6) (owner, 2026-11-11, was js/surgery/058-m10.js): prosthesis rows are not part of a surgery session */
  try { if (SURG && !SURG.arc) { let ch = 0; SECTIONS.filter(x => x.pros).forEach(x => { const s = SURG.s && SURG.s[x.id]; if (!s) return;
  ['sel', 'isel'].forEach(f => { if (s[f] && typeof s[f] === 'object') Object.keys(s[f]).forEach(k => { if (s[f][k]) { s[f][k] = false; ch = 1 } }) }); if (s.jc) { if (s.jc.U || s.jc.L) ch = 1; s.jc = { U: '', L: '' } } if (s.cnt) { s.cnt = ''; ch = 1 }
  if (SURG.need) delete SURG.need[x.id]; if (SURG.openSecs) SURG.openSecs.delete(x.id) }); if (ch) renderSurgeryDay() } } catch (e) { }
  /* m31 (owner, 2026-11-16, was js/surgery/079-m31.js): «سایر درمان‌ها» of today come back */
  try{if(SURG){SURG.oth=[];const d=JSON.parse(localStorage.getItem(M31K(SURG.id))||'null');if(d&&d.d===jalali(new Date()).slash&&Array.isArray(d.oth)){SURG.oth=d.oth.slice(0,20).map(o=>({t:String(o.t||''),amt:String(o.amt||'')}));SURG.m31oth=SURG.oth.length>0}renderSurgeryDay()}}catch(e){}}
  /* m45a (1) (owner, 2026-11-17, was js/surgery/104-m45a.js): suture of this session */
  try{if(SURG){SURG.sut='';SURG.m45ack='';const d=JSON.parse(localStorage.getItem(m45aSK(SURG.id))||'null');if(d&&d.d===jalali(new Date()).slash&&m45aSUT[d.sut])SURG.sut=d.sut;renderSutureChoice();renderSurgicalGuideChip()}}catch(e){console.error('m45a open',e)}
  /* m46c (owner, 2026-11-17, was js/surgery/108-m46c.js): extras typed today come back when the same session is opened again on this tablet (draft, same-day edit) */
  try{if(SURG&&Array.isArray(SURG.oth)){const d=JSON.parse(localStorage.getItem(m46cXK(SURG.id))||'null');if(d&&d.d===jalali(new Date()).slash&&d.m)SURG.oth.forEach(o=>{const k=String(o.t||'').trim();const e0=!o.x||(!(o.x.teeth||[]).length&&!o.x.n&&!o.x.doc);if(k&&d.m[k]&&e0)o.x={teeth:(d.m[k].teeth||[]).slice(),n:d.m[k].n||'',doc:d.m[k].doc||''}});try{renderExtraSurgeryCards()}catch(e){}}}catch(e){}
  /* m50d (owner, 2026-11-18, was js/surgery/115-m50d.js): «این آخرین جلسه است» starts ticked, «فردا: چک بی‌حسی» starts unticked (a draft of the same day keeps its own ticks) */
  try { if (SURG && !SURG.arc) { const f = $('sg_fin'); if (f && !f.disabled) f.checked = true; if (!(draft0 && SURG.dirty)) { const n = document.querySelector('#viewSurg [data-fu="numb"]'); if (n && !n.disabled) n.checked = false } } } catch (e) { console.error('m50d', e) }
  /* m54a (owner, 2026-11-18, was js/reception/121-m54a.js): «ثبت تکمیلی جراحی» and the medical alerts */
  try { removeExtraDetailButtons(); const w = $('m54SgW'), b = $('m54SgB'); if (w) { w.hidden = true; w.textContent = '' } if (b) b.textContent = 'ثبت تکمیلی جراحی';
  setTimeout(async () => { try { const id = SURG && SURG.id; if (!id) return; if (M54.sx && M54.sx.id !== id) M54.sx = null; const D = await loadPatientExtraDetails(id, true); if (!SURG || SURG.id !== id) return; const A = Object.keys(M54_AL).filter(k => (D.p || {})[k]).map(k => M54_AL[k]); const w2 = $('m54SgW'); if (w2 && A.length) { w2.textContent = '⚠ ' + A.join(' · '); w2.hidden = false } } catch (e) { } }, 900) } catch (e) { } }
/* surgery-day draft: kept in this browser until the session is saved, restored on reopen the same day */
const SGDK=id=>'implantSurgDraft:'+id;
function saveSurgeryDraft(){if(!SURG||SURG.arc||!SURG.dirty||$('viewSurg').hidden)return;try{localStorage.setItem(SGDK(SURG.id),JSON.stringify({d:jalali(new Date()).slash,n:SURG.prev.length,s:sectionsToDoc(SURG.s),imp:SURG.imp,asst:SURG.asst,sa:SURG.sa,sa2:SURG.sa2,st:SURG.st,unc:SURG.unc,uncT:SURG.uncT,uc:$('sg_unc').checked,off:[...document.querySelectorAll('[data-fu]')].filter(c=>!c.checked).map(c=>c.dataset.fu),by:$('sg_by').value}))}catch(e){}}
function loadSurgeryDraft(){let dr=null;try{dr=JSON.parse(localStorage.getItem(SGDK(SURG.id))||'null')}catch(e){}
  if(!dr)return;if(dr.d!==jalali(new Date()).slash||dr.n!==SURG.prev.length){try{localStorage.removeItem(SGDK(SURG.id))}catch(e){}return}
  SURG.s=sectionsFromDoc(dr.s||{});SURG.imp=dr.imp||{};if(dr.asst)SURG.asst=dr.asst;SURG.sa=dr.sa||{};SURG.sa2=dr.sa2||{};SURG.st=dr.st||{};SURG.unc=dr.unc||3;SURG.uncT=!!dr.uncT;SURG.dirty=true;
  if(SURG.uncT){$('sg_unc').checked=!!dr.uc;$('sgUncM').hidden=!dr.uc}document.querySelectorAll('[data-unc]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.unc)===SURG.unc));
  document.querySelectorAll('[data-fu]').forEach(c=>c.checked=c.disabled||!(dr.off||[]).includes(c.dataset.fu));if(dr.by)$('sg_by').value=dr.by;renderAssistants();
  toast('کارهای علامت‌خورده‌ی قبلی این جلسه (ذخیره‌نشده) بازیابی شد.')}
__onReady(()=>{setInterval(saveSurgeryDraft,3000);
try{new IntersectionObserver(es=>{$('sgGo').hidden=es[0].isIntersecting}).observe($('sgSave'))}catch(e){}
document.addEventListener('click',e=>{if(SURG&&e.target.closest&&e.target.closest('#viewSurg,#impSheet'))SURG.dirty=true},true);
document.addEventListener('change',e=>{if(SURG&&e.target.closest&&e.target.closest('#viewSurg,#impSheet'))SURG.dirty=true},true);});
const SURG_SECS=()=>SECTIONS.filter(x=>(x.price||x.kind!=='none')&&x.id!=='cons'&&!(x.id==='crw'&&SURG&&!SURG.arc));
/* renderSurgeryDay: final version, layers folded in run order — the base (when a session is open), then the post-steps, which always ran */
function renderSurgeryDay(){if(SURG){SURG.openSecs=SURG.openSecs||new Set();renderSurgeryPicker();
  $('surgSecs').innerHTML=SURG_SECS().filter(x=>SURG.openSecs.has(x.id)).map(sectionHTML).join('');renderSessionImplants()}
  /* surgery-day lists (was js/core/001-perf1.js) */placeSurgeryPickLists();
  /* arc5 «آنکاوری» card of the paper file (was js/core/001-perf1.js) */if(SURG&&SURG.arc&&SURG.openSecs&&SURG.openSecs.has(ARCU))$('surgSecs').insertAdjacentHTML('afterbegin',paperUncoveringCardHTML());
  /* m9 (was js/surgery/057-m9.js): the pen row */try { renderDoctorPenBar() } catch (e) { }
  /* m31 (was js/surgery/079-m31.js) */renderExtraSurgeryCards();
  /* m45a (1) (2026-11-17, was js/surgery/104-m45a.js): suture */try{renderSutureChoice()}catch(e){}
  /* m46a (2) (2026-11-17, was js/reception/106-m46a.js): the brand of the patient */try{const el=$('sgPlan');if(el&&SURG&&!SURG.arc){const old=el.querySelector('.m46b');if(old)old.remove();const t=implantBrandLineHtml(SURG.rec);if(t)el.insertAdjacentHTML('afterbegin',`<p class="m46b">${esc(t)}</p>`)}}catch(e){console.error('m46a brand',e)}}
