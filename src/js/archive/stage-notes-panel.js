
/* ---------- pk3: (1) notes (date · author · recipient) on every stage screen — reception edit sheet, plan form (doctor / consultant), surgery day,
   prosthesis session, the patient file and the lab's order card; each screen shows «+ توضیح» with the stage preset and the notes addressed to this login first.
   (2) patient images carry a stage + teeth tag (stored in the file's note as [st=…;t=…]), with a stage filter in «تصاویر». ---------- */
var PK3={cache:{},tag:{st:'',t:[]},filt:''};
const PK3_TO={doctor:['plan'],surgery:['surg','unc','pros'],consultant:['cons'],staff:['staff'],lab:['lab']};
const PK3_STAGE={doctor:'plan',consultant:'cons',surgery:'surg',staff:'reg',lab:'lab'};
if(typeof FXW!=='undefined')FXW.lab=1;
const pk3Tos=n=>{try{return JSON.parse(n.tos||'[]')}catch(e){return []}};
const pk3Mine=n=>{const T=PK3_TO[ROLE]||[];return pk3Tos(n).some(k=>T.includes(k))};
async function loadPlanStageNotes(plan,force){const c=PK3.cache[plan];if(!force&&c&&Date.now()-c.at<45000)return c.n;try{const r=await api('fxNote',{op:'list',id:plan},{prio:'bg',timeout:12000});const n=(r.notes||[]).slice();PK3.cache[plan]={n,at:Date.now(),stage:r.stage||''};return n}catch(e){return c?c.n:[]}}
function stageNotePanelItemHtml(n,mine){let h=stageNoteHTML(n).replace('<div class="fxn">',`<div class="fxn${mine?' pk3mine':''}">`).split('data-fxnedit=').join('data-pk3ed=');if(ROLE==='lab'&&n.role!=='lab')h=h.replace(/<button class="btn sm ghost" type="button" data-pk3ed="[^"]*">ویرایش<\/button>/,'');return h}
function stageNotesPanelHtml(plan,stage,o={}){if(!plan)return '';const can=typeof FXW!=='undefined'&&FXW[ROLE];
  return `<section class="pk3n" data-pk3plan="${esc(plan)}" data-pk3st="${esc(stage||'')}"><div class="pk3h"><b>توضیح‌ها${o.lab?' برای لابراتوار':''}</b><small class="note" data-pk3n></small>${can?`<button class="btn sm" type="button" data-pk3add="${esc(plan)}" data-pk3n2="${esc(o.name||'')}">+ توضیح</button>`:''}</div><div class="pk3l" data-pk3l><p class="note">در حال خواندن…</p></div></section>`}
async function fillStageNotesPanel(sec,force){const plan=sec.dataset.pk3plan;if(!plan)return;let N=await loadPlanStageNotes(plan,force);if(ROLE==='lab')N=N.filter(n=>pk3Mine(n)||n.role==='lab');if(!sec.isConnected)return;const box=sec.querySelector('[data-pk3l]'),cnt=sec.querySelector('[data-pk3n]');
  const mine=N.filter(pk3Mine).reverse(),rest=N.filter(n=>!pk3Mine(n)).reverse(),open=sec.dataset.pk3open==='1',show=open?rest:rest.slice(0,2);
  if(cnt)cnt.textContent=N.length?`${fa(N.length)} توضیح${mine.length?' · '+fa(mine.length)+' برای شما':''}`:'';
  box.innerHTML=(mine.length?`<div class="pk3mh">برای شما</div>`+mine.map(n=>stageNotePanelItemHtml(n,true)).join(''):'')+(show.length?(mine.length?'<div class="pk3mh">سایر</div>':'')+show.map(n=>stageNotePanelItemHtml(n,false)).join(''):'')+(rest.length>2&&!open?`<button class="btn ghost sm" type="button" data-pk3more="1" style="width:100%">نمایش همه‌ی توضیح‌ها (${fa(N.length)})</button>`:'')+(!N.length?'<p class="note">هنوز توضیحی ثبت نشده.</p>':'')}
function mountStageNotesPanel(host,plan,stage,o={},where){if(!host||!plan)return;const old=host.querySelector(':scope > .pk3n, :scope .pk3n[data-pk3plan]');if(old&&old.dataset.pk3plan===plan){old.dataset.pk3st=stage||old.dataset.pk3st;fillStageNotesPanel(old);return}if(old)old.remove();host.insertAdjacentHTML(where||'afterbegin',stageNotesPanelHtml(plan,stage,o));const s=host.querySelector('.pk3n[data-pk3plan]');if(s)fillStageNotesPanel(s)}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-pk3add],[data-pk3more],[data-pk3ed]');if(!t)return;e.preventDefault();e.stopPropagation();const sec=t.closest('.pk3n');
  if(t.dataset.pk3more){sec.dataset.pk3open='1';fillStageNotesPanel(sec);return}
  if(t.dataset.pk3ed){const c=PK3.cache[sec.dataset.pk3plan];const n=c&&c.n.find(x=>x.id===t.dataset.pk3ed);if(n)openStageNote(sec.dataset.pk3plan,{note:n});return}
  openStageNote(t.dataset.pk3add,{stage:sec.dataset.pk3st||PK3_STAGE[ROLE]||'',name:t.dataset.pk3n2||''})},true);});
/* after a note is saved / edited / deleted: refresh every panel of that plan */
/* api layer 31: folded into api (js/core/001-perf1.js) */
/* (b) surgery day */
/* openSurgeryDay (surgery-day notes panel): folded into openSurgeryDay (js/core/001-perf1.js) */
/* (c) prosthesis session («جلسه‌ی پروتز») + the «پزشک» login's file: the notes block near the top */

/* (d) reception: editing a queued patient */

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#rcClose,#rcCancel,#rcSend');if(!t)return;setTimeout(()=>{const old=document.querySelector('#rcSheet .pk3n');if(old&&!RC_EDIT)old.remove()},400)});});
/* (e) the lab: notes addressed to the lab ride with the order list (server) → a badge in the work table; the order detail shows the panel; «+ توضیح» = stage «لابراتوار» */
/* labWorkbenchHTML layer (note badge in the work table): its version was replaced by the m36 workbench (dead at run time), folded away */

/* renderLabOrderDetail layer: folded into renderLabOrderDetail (js/core/001-perf1.js) */
/* the lab's note sheet: stage fixed, recipients default = doctor of the work */

/* ---------- (2) image tags ---------- */
const PK3_Q=[['UR',[8,7,6,5,4,3,2,1]],['UL',[1,2,3,4,5,6,7,8]],['LR',[8,7,6,5,4,3,2,1]],['LL',[1,2,3,4,5,6,7,8]]];
const pk3Tag=f=>{const m=/\[st=([a-z]*);t=([A-Z0-9,]*)\]/.exec(String(f&&f.note||''));return m?{st:m[1],t:m[2]?m[2].split(','):[]}:{st:'',t:[]}};
const pk3TagStr=t=>t&&(t.st||(t.t||[]).length)?`[st=${t.st||''};t=${(t.t||[]).join(',')}]`:'';
const pk3TagTxt=t=>[t.st?FXST[t.st]||'':'',t.t&&t.t.length?toothTxt(t.t):''].filter(Boolean).join(' · ');
/* imageTagFormHtml: earlier versions replaced by the layer below (dead at run time), folded away */
/* imageTagFormHtml layer 1 (was js/archive/049-a18.js; a18 owner 2026-11-10): no per-image stage/tooth tagging — images are only grouped before/after implant (q6); the «مرحله‌ی این تصویر / دندان» block is gone */
function imageTagFormHtml() { return '' }

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-pk3t],[data-pk3f]');if(!t)return;e.preventDefault();e.stopPropagation();
  if(t.dataset.pk3t){const k=t.dataset.pk3t,i=PK3.tag.t.indexOf(k);if(i>=0)PK3.tag.t.splice(i,1);else PK3.tag.t.push(k);t.setAttribute('aria-pressed',String(i<0));return}
  PK3.filt=t.dataset.pk3f||'';if(PF&&!$('pfSheet').hidden)renderPatientFile()},true);
document.addEventListener('change',e=>{if(e.target&&e.target.id==='pk3St')PK3.tag.st=e.target.value},true);});
/* api layer 32: folded into api (js/core/001-perf1.js) */

