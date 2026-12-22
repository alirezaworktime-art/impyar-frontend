function rowUsed(r,x){const s=r.s[x.id];return !!(qty(s,x)||teethSel(s)||(x.cnt&&(num(s.jc.U)||num(s.jc.L)))||s.text||(x.items&&x.items.some(it=>itemQty(s,it))))}

/* ---------- form render ---------- */
const pickHTML=(attrs,max,v,lbl)=>`<span class="pick${num(v)?' on':''}" role="button" tabindex="0" data-pick="${esc(lbl||'')}"><span class="pv">${num(v)?fa(num(v)):'—'}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg><select ${attrs} tabindex="-1">${opts(max,v)}</select></span>`;
const opts=(max,v,from=1)=>`<option value="">—</option>`+Array.from({length:max-from+1},(_,i)=>i+from).map(n=>`<option value="${n}" ${String(v)===String(n)?'selected':''}>${fa(n)}</option>`).join('');
const jawLocked=(x,j)=>!!x.cnt&&!!num(getActiveSections()[x.id].jc[j]);
const EXG=['imp','aox','ovd'],IMPSECS=EXG;
/* is this jaw (U/L) used by section id in sections S? implant: teeth or total count; All on X / overdenture: the jaw's chip (or, on surgery day, its teeth) */
function isJawUsedBy(S,id,j){const s=S&&S[id];if(!s)return false;if(id==='imp')return !!(teethSel(s,j)||num((s.jc||{})[j]));const gi=j==='U'?'0':'1';
  return Object.keys(s.sel||{}).some(k=>s.sel[k]&&(isTooth(k)?k[0]===j:k.split(':')[0]===gi))}
const jawChip=(s,j)=>Object.keys(s.sel).some(k=>s.sel[k]&&!isTooth(k)&&k.split(':')[0]===(j==='U'?'0':'1'));
/* name of the other treatment that already holds this jaw (plan and surgery day), or '' */
function findJawConflict(id,j){if(SURG)return '';const S=getActiveSections();if(!S)return '';
  if(id==='crw'){if(S.aox&&jawChip(S.aox,j))return 'All on X';if(S.imp&&teethSel(S.imp,j)+num(S.imp.jc[j])>6)return 'پایه ایمپلنت (فول)';if(S.ext&&num(S.ext.jc[j]))return 'Full EXT'}
  if(id==='aox'&&S.sub&&(teethSel(S.sub,j)||num(S.sub.jc[j])))return SEC.sub.t;
  if(id==='sub'&&S.aox&&jawChip(S.aox,j))return 'All on X';return ''}
function enforceLocks(){if(SURG)return;const c=getActiveSections().crw;if(!c)return;let ch=[];['U','L'].forEach(j=>{if(!findJawConflict('crw',j))return;let x=false;Object.keys(c.sel).forEach(k=>{if(isTooth(k)&&k[0]===j&&c.sel[k]){delete c.sel[k];x=true}});if(num(c.jc[j])){c.jc[j]='';x=true}if(x)ch.push(j==='U'?'بالا':'پایین')});
  if(ch.length)toast('«فقط روکش» فک '+ch.join(' و ')+' پاک شد؛ این فک درمان کامل دارد.')}
function jawBlocked(id,j){const xb=findJawConflict(id,j);if(xb)return xb;if(!EXG.includes(id))return '';const Ss=SURG?[SURG.s,SURG.plan]:[getActiveSections()];if(Ss.some(S=>isJawUsedBy(S,id,j)))return '';for(const o of EXG){if(o!==id&&Ss.some(S=>isJawUsedBy(S,o,j)))return SEC[o].t}return ''}
/* redraw the sections that depend on section sid */
function refreshLinkedSections(sid){
  if(!SURG&&SEC[sid]&&(SEC[sid].cnt||sid==='aox'))refreshPlanSection(sid);if(EXG.includes(sid))EXG.forEach(o=>{if(o!==sid)refreshPlanSection(o)});
  if(!SURG){const D={imp:['crw'],aox:['crw','sub'],ext:['crw'],sub:['aox']}[sid];if(D){enforceLocks();D.forEach(o=>{if(SEC[o])refreshPlanSection(o)})}}
  /* implant and pontic exclude each other */
  try { const o = sid === 'imp' ? 'pon' : sid === 'pon' ? 'imp' : ''; if (o && document.querySelector(`[data-sec="${o}"]`)) refreshPlanSection(o) } catch (e) { }}
/* one tooth of a chart */
function toothBtn(sid,key,label){
  const bl=jawBlocked(sid,key[0]),nc=SURG&&(sid==='aox'||sid==='ovd')&&!jawChip(getActiveSections()[sid],key[0]);if(bl||nc)return `<button type="button" class="t" data-sid="${sid}" data-k="${key}" aria-pressed="false" disabled title="${bl?'در این فک '+esc(bl)+' انتخاب شده':'اول تعداد پایه‌ی این فک را بزنید'}">${label}</button>`;
  const lk=jawLocked(SEC[sid]||{},key[0]);const pl=SURG&&SURG.plan[sid]&&SURG.plan[sid].sel[key],hi=SURG&&sid==='imp'&&SURG.imp[key];
  let h=`<button type="button" class="t${pl?' pl':''}${hi?' hasimp':''}" data-sid="${sid}" data-k="${key}" aria-pressed="${!lk&&!!getActiveSections()[sid].sel[key]}"${lk?' disabled title="تعداد کل این فک انتخاب شده"':''}>${label}</button>`;
  /* a tooth is either an implant or a pontic (owner 2026-11-05) */
  try { const o = sid === 'imp' ? 'pon' : sid === 'pon' ? 'imp' : ''; if (o && !/\sdisabled[\s>]/.test(h)) { const S = getActiveSections(); if (S && S[o] && S[o].sel && S[o].sel[key] && !(S[sid] && S[sid].sel && S[sid].sel[key])) h = h.replace('<button ', '<button disabled title="' + (o === 'imp' ? 'این دندان پایه‌ی ایمپلنت است' : 'این دندان پونتیک است') + '" ').replace('class="t', 'class="t pl9x') } } catch (e) { } return h }
function jawCountHTML(x,j){if(x.cnt!=='jaw'&&x.cnt!=='jaws')return '';if(SURG&&!(SURG.arc&&x.id==='gbr'))return '';const s=getActiveSections()[x.id];
  if(jawBlocked(x.id,j))return `<div class="jcnt"><small>${x.cnt==='jaw'?'Full EXT':'تعداد کل'}</small><span class="pick" style="opacity:.35;cursor:not-allowed">—</span></div>`;
  if(teethSel(s,j))return `<div class="jcnt" title="شماره‌ی دندان انتخاب شده؛ تعداد کل خاموش است"><small>${x.cnt==='jaw'?'Full EXT':'تعداد کل'}</small><span class="pick off" style="opacity:.35;cursor:not-allowed">✕</span></div>`;
  const L=(x.cnt==='jaw'?'Full EXT':'تعداد کل')+' فک '+(j==='U'?'بالا':'پایین');return `<div class="jcnt"><small>${x.cnt==='jaw'?'Full EXT':'تعداد کل'}</small>${pickHTML(`data-jc="${x.id}" data-j="${j}" aria-label="${L}"`,x.jmax,s.jc[j],x.t+'، '+L)}</div>`}
function chartHTML(x){const hc=(x.cnt==='jaw'||x.cnt==='jaws')&&(!SURG||(SURG.arc&&x.id==='gbr'));let h=`<div class="chart"><div class="chart-in${hc?' hascnt':''}" style="--n:${x.n}">`;
  [['U','بالا'],['L','پایین']].forEach(([j,l])=>{let r='',lf='';for(let i=x.n;i>=1;i--)r+=toothBtn(x.id,j+'R'+i,i);for(let i=1;i<=x.n;i++)lf+=toothBtn(x.id,j+'L'+i,i);
    h+=`<div class="jaw"><span class="jlabel">${l}</span><div class="half">${r}</div><span class="mid"></span><div class="half">${lf}</div>${jawCountHTML(x,j)}</div>`});
  if(x.both&&hc){const s=getActiveSections()[x.id];h+=`<div class="jaw jboth"><span class="jlabel">مجموع دو فک</span><div class="jcnt"><small>مجموع GBR دو فک</small>${pickHTML(`data-cnt="${x.id}" aria-label="مجموع GBR دو فک"`,28,s.cnt,x.t+'، مجموع دو فک')}</div></div>`}
  return h+'<div class="sides"><span>راست بیمار</span><span>چپ بیمار</span></div></div></div>'}
function lockNote(x){if(SURG||!['crw','sub','aox'].includes(x.id))return '';const L=['U','L'].map(j=>[j,findJawConflict(x.id,j)]).filter(a=>a[1]);return L.length?`<p class="lockn">🔒 ${L.map(([j,r])=>`فک ${j==='U'?'بالا':'پایین'}: به خاطر «${esc(r)}» قفل است`).join(' · ')}</p>`:''}
function totalCountHTML(x){const s=getActiveSections()[x.id];if(SURG&&x.id==='imp')return '<p class="note">روی شماره‌ی دندان بزنید و برند و سایز فیکسچر را انتخاب کنید.</p>';
  if(x.cnt==='one')return `<div class="fields"><div class="f"><span>تعداد کل (به جای انتخاب تک‌تک دندان‌ها)</span>${pickHTML(`data-cnt="${x.id}"`,x.max,s.cnt,x.t+'، تعداد کل')}</div></div>`;
  return ''}
function chipGroupsHTML(x){return x.groups.map((g,gi)=>{const bl=EXG.includes(x.id)&&g.single?jawBlocked(x.id,gi===0?'U':'L'):'';
  return `<div class="grp">${g.l?`<span>${g.l}${bl?` <small style="color:var(--warn)">(در این فک «${esc(bl)}» انتخاب شده)</small>`:''}</span>`:''}<div class="chips">${g.o.map(o=>{const k=gi+':'+o;return `<button type="button" class="chip" data-sid="${x.id}" data-k="${esc(k)}" data-g="${gi}" ${g.single?'data-single="1"':''} aria-pressed="${!bl&&!!getActiveSections()[x.id].sel[k]}"${bl?' disabled':''}>${o}</button>`}).join('')}</div></div>`}).join('')}
/* owner 2026-11-17: «روکش موقت» — PMMA by tooth, Essix and denture by jaw */
function chipsHTML(x){try{if(x&&x.id==='tmp'&&x.groups&&x.groups.length===3){const s=getActiveSections().tmp;
    if(!usesNewTemporaryTariff(s))return chipGroupsHTML(Object.assign({},x,{groups:[x.groups[0]]}));
    const h=chipGroupsHTML(x),i=h.indexOf('<div class="grp">',5);return '<p class="note">PMMA: دندان‌ها را روی شکل بزنید (دندان‌به‌دندان). Essix و دنچر: فک را انتخاب کنید.</p>'+(i>0?h.slice(i):h)}
  }catch(e){console.error('m43d chips',e)}
  return chipGroupsHTML(x)}
/* m43d: a plan on the new temporary-crown prices */
const usesNewTemporaryTariff=s=>!!(s&&s.ip&&s.ip.m43d);
/* surgery day: where the All on X / overdenture fixtures went */
function surgeryTeethChartHTML(x){return `<p class="note">شماره‌ی دندانِ محل هر پایه را بزنید و برند و سایز را ثبت کنید.</p>`+chartHTML(Object.assign({},x,{n:x.sgt,cnt:''}))+`<p class="need" data-need="${x.id}"></p>`}
/* surgery day: plan used «total count»; the teeth have to be picked now */
function neededTeethHTML(x){return SURG&&SURG.need&&SURG.need[x.id]?`<p class="need" data-need="${x.id}"></p>`:''}
function updateNeededTeeth(){if(!SURG)return;document.querySelectorAll('[data-need]').forEach(el=>{const id=el.dataset.need,x=SEC[id],s=SURG.s[id];const parts=[];let ok=true;
  ['U','L'].forEach(j=>{const want=countNeededTeeth(id,j);if(!want)return;const got=teethSel(s,j);if(got!==want)ok=false;parts.push(`فک ${j==='U'?'بالا':'پایین'}: ${fa(want)} عدد — زده‌شده ${fa(got)}`)});
  const wb=num(((SURG.need||{})[id]||{}).B);if(wb){const got=teethSel(s);if(got!==wb)ok=false;parts.push(`مجموع دو فک: ${fa(wb)} عدد — زده‌شده ${fa(got)}`)}
  el.hidden=!parts.length;el.classList.toggle('ok',ok);el.textContent=parts.length?(x.sgt?'تعداد پایه‌ها ':'در طرح «تعداد کل» آمده؛ شماره‌ی دندان‌ها را بزنید. ')+parts.join(' · '):''})}
/* how many teeth must be picked on surgery day in jaw j: total count from the plan, or the All on X / overdenture fixture count */
function countNeededTeeth(id,j){const x=SEC[id];if(x.sgt){const s=SURG.s[id];return Object.keys(s.sel).filter(k=>s.sel[k]&&!isTooth(k)&&k.split(':')[0]===(j==='U'?'0':'1')).reduce((a,k)=>a+num(k.split(':')[1]),0)}
  return num(((SURG.need||{})[id]||{})[j])}
const IQUADS=[['UR','بالا · راست بیمار'],['UL','بالا · چپ بیمار'],['LR','پایین · راست بیمار'],['LL','پایین · چپ بیمار']];
const QUADS=[['q1','بالا · راست بیمار'],['q2','بالا · چپ بیمار'],['q4','پایین · راست بیمار'],['q3','پایین · چپ بیمار']];
function quadHTML(x){const s=getActiveSections()[x.id];return `<div class="quad">${QUADS.map(([k,t])=>`<button type="button" class="qd" data-sid="${x.id}" data-k="${k}" title="${t}" aria-pressed="${!!s.sel[k]}">Q</button>`).join('')}</div><div class="sides quad-sides"><span>راست بیمار</span><span>چپ بیمار</span></div>`}
