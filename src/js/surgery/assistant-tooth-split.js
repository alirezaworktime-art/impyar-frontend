/* ---------- pa5: assistant per tooth (non-implant sections), implant failure per abutment at uncovering or any prosthesis stage, re-implant months ahead ---------- */
const P5={teeth:[],unc:[],imp:{},plan:'',kind:''};
const p5Units=s=>{if(!s)return [];const on=v=>Array.isArray(v)?v:Object.keys(v||{}).filter(k=>v[k]);return [...on(s.sel),...on(s.isel)]};
function surgeryUnitLabel(x,k){if(isTooth(k))return toothTxt([k]);const it=((x&&x.items)||[]).concat((x&&x.xp)||[]).find(i=>i.k===k);if(it)return it.l;const m=/^([oc])(.)$/.exec(k);if(m&&x&&x.id==='sin')return (m[1]==='o'?'باز ':'بسته ')+(m[2]==='R'?'راست':m[2]==='L'?'چپ':m[2]);return {UR:'بالا راست',UL:'بالا چپ',LR:'پایین راست',LL:'پایین چپ',U:'فک بالا',L:'فک پایین'}[k]||k}
/* who did each unit: {name:[keys]} — from a saved session or the live SURG */
function assistantUnits(ses,id){const S=(ses&&ses.s)||{},s=S[id];if(!s||SOLO.includes(id))return null;const a1=(ses.sa||{})[id]||ses.asst||ses.by||'',st=(ses.st||{})[id]||{},out={};p5Units(s).forEach(k=>{const w=st[k]||a1;if(!w)return;(out[w]=out[w]||[]).push(k)});return out}
function assistantUnitsText(ses,x){const w=assistantUnits(ses,x.id);if(!w)return '';const names=Object.keys(w);if(names.length<=1){const a2=(ses.sa2||{})[x.id];return names.join('')+(a2&&a2!==names[0]?' و '+a2:'')}return names.map(n=>n+': '+w[n].map(k=>surgeryUnitLabel(x,k)).join('، ')).join(' — ')}
/* surgery form: when a second assistant is set for a section, each selected unit is tapped between the two */
/* assistantSplitHtml: earlier versions replaced by the layer below (dead at run time), folded away */
/* who did which tooth in the surgery form: read-only names when the plan already says it, else the buttons to choose */
function assistantSplitHtml(x){
  if(x&&m9On(x.id)){const U=p5Units(SURG.s[x.id]);if(!U.length)return '';const w={};U.forEach(k=>{const n=m9Who(x.id,k)||'—';(w[n]=w[n]||[]).push(surgeryUnitLabel(x,k))});
    return `<div class="m9who">${Object.keys(w).map(n => `<b style="color:${m9Col(n)}">${esc(n)}</b>: ${esc(w[n].join('، '))}`).join(' — ')}</div>`}
  if (!SURG || SURG.arc || SOLO.includes(x.id)) return ''; const s = SURG.s[x.id], U = p5Units(s); if (U.length < 2) return '';
  const a1 = SURG.sa[x.id] || SURG.asst || '', st = (SURG.pl9st || {})[x.id] || {}, B = (SURG.pl9b || {})[x.id] || '';
  return `<div class="p5split pl9pt"><small>پزشک هر دندان: اول پزشک را بزنید، بعد دندان‌هایی که انجام داد (بقیه: ${esc(a1 || 'دستیار این بخش')})</small><div class="chips pl9dr">${PL9D().map(n => `<button type="button" class="chip" data-pl9b="${esc(x.id)}" data-n="${esc(n)}" aria-pressed="${B === n}">${esc(n)}</button>`).join('')}</div>
    <div class="chips">${U.map(k => { const w = st[k] || a1; return `<button type="button" class="chip${st[k] && st[k] !== a1 ? ' p5b' : ' p5a'}" data-pl9u="${esc(x.id)}|${esc(k)}">${esc(surgeryUnitLabel(x, k))} · <b>${esc(w || '—')}</b></button>` }).join('')}</div>${B ? `<div class="p5all"><button type="button" class="btn sm ghost" data-pl9all="${esc(x.id)}">همه با ${esc(B)}</button></div>` : ''}</div>` }

/* the st map that is saved with the session: only units done by the second assistant */
/* secondAssistantUnits: earlier versions replaced by the layer below (dead at run time), folded away */
/* secondAssistantUnits layer 1 (was js/plan/008-pl9.js) */
function secondAssistantUnits(usedX) { const out = {}; if (!SURG) return out; const M = SURG.pl9st || SURG.st || {}; usedX.forEach(x => { if (SOLO.includes(x.id)) return; const a1 = SURG.sa[x.id] || SURG.asst || '', m = M[x.id] || {}, o = {}; p5Units(SURG.s[x.id]).forEach(k => { if (m[k] && m[k] !== a1) o[k] = m[k] }); if (Object.keys(o).length) out[x.id] = o }); return out }
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t||!SURG)return;
  if(t.dataset.p5u){const [id,k]=t.dataset.p5u.split('|'),a1=SURG.sa[id]||SURG.asst,a2=SURG.sa2[id];SURG.st[id]=SURG.st[id]||{};SURG.st[id][k]=(SURG.st[id][k]===a2?a1:a2);SURG.dirty=true;refreshPlanSection(id);return}
  if(t.dataset.p5all){const [id,n]=t.dataset.p5all.split('|'),a1=SURG.sa[id]||SURG.asst,a2=SURG.sa2[id];SURG.st[id]={};if(n==='2')p5Units(SURG.s[id]).forEach(k=>SURG.st[id][k]=a2);else SURG.st[id]={};void a1;SURG.dirty=true;refreshPlanSection(id);return}});});
