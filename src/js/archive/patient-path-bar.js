/* 2. patient path bar */
/* a18: paper files — stages before the chosen «مرحله‌ی فعلی» and the paper lines (آنکاوری) count as done; the «مرحله‌ی بعدی» marker follows the chosen stage */
const A18_R = { sut: 0, unc: 1, heal: 1, imprw: 2, impr: 2, lab: 3, rabt: 3, frame: 3, jig: 3, bite: 3, tryin: 3, deliv: 4, done: 5 };
/* m42b (owner, 2026-11-17): the treatment-plan step counts as soon as a plan was written (it was missing until the consultant's final approval,
   e.g. for undecided patients in reception's follow-up). Is there a written plan, and since when: used by the path bar and «سیر درمان» */
const hasRecordedPlan=j=>{try{if(['consult','consulting','undecided'].includes(j.queue))return true;if(j.queue!=='lost')return false;const r=fromDoc(j.id||(PF&&PF.id)||'',j.data||{});return !/طرحی ثبت نشده/.test(planViewHTML(r.s))}catch(e){return false}};
const getPlanRecordedAt=j=>{let at=j.updatedAt||j.queuedAt||j.createdAt;if(j.lost&&j.lost.at&&String(at)>String(j.lost.at))at=j.lost.at;if(String(at)<String(j.createdAt||''))at=j.createdAt;return at};
/* the bar itself; S = [label, date] of every station */
function pathStationsHtml(j,S){let cur=S.length;for(let i=0;i<S.length;i++){if(!S[i][1]){cur=i;break}}
  const lost=j.queue==='lost'||j.queue==='undecided';
  return `<div class="pbar${lost?' lost':''}">${S.map(([l,d],i)=>`<span class="ps${d?' ok':''}${i===cur?' cur':''}"><i></i><b>${l}</b><small>${d?esc(formatJalaliDate(d)):i===cur?(lost?(j.queue==='lost'?'انصراف':'مردد'):'مرحله‌ی بعدی'):''}</small></span>`).join('')}</div>`}

/* path bar from the visits, sessions and prosthesis log of the file */
function livePathBar(j){const sg=j.surg||{},ses=sg.sessions||[],pr=j.pros||{},log=pr.log||[],ap=j.appts||[],td=tDay();
  const lg=k=>{const g=log.filter(x=>x.k===k);return g.length?g[g.length-1].at:''};const apDone=ks=>{const a=ap.filter(x=>ks.includes(x.kind)&&x.st==='done').sort((a,b)=>a.day<b.day?1:-1)[0];return a?a.day+'T12:00:00Z':''};
  const S=[['پذیرش',j.createdAt],['طرح درمان',j.consultAt||((j.status==='confirmed'||j.status==='modified')?j.doneAt:'')],['مشاوره',(j.status==='confirmed'||j.status==='modified')?(j.doneAt||j.updatedAt):''],['جراحی',ses.length?(ses[0].savedAt||ses[0].at):''],['بخیه',apDone(['suture'])],['انکاوری',apDone(['uncover'])||lg('impr')],['قالب',lg('impr')],['لابراتوار',lg('lab')||lg('tryin')],['تحویل',pr.stage==='done'?lg('done'):'']];
  return pathStationsHtml(j,S)}

/* path bar of a patient brought in from the archive; null when the file has no archive stage */
function archivePathBar(j) {
  const a = j && j.data && j.data.arc; if (!a) return null;
    const pr = j.pros || {}, sg = j.surg || {}, ses = sg.sessions || [], ap = j.appts || [], log = pr.log || [];
    const closed = a.open === false || pr.stage === 'done'; const st = closed ? 'done' : (a.stage && A18_R[a.stage] !== undefined ? a.stage : (pr.stage || ''));
    const rank = A18_R[st]; if (rank === undefined) return null;
    const lines = Array.isArray(a.lines) ? a.lines : [], lday = k => { const d = lines.filter(l => l && l.k === k && l.day).map(l => l.day).sort().pop(); return d ? d + 'T12:00:00Z' : '' };
    const lg = k => { const g = log.filter(x => x.k === k); return g.length ? g[g.length - 1].at : '' };
    const apDone = ks => { const x = ap.filter(y => ks.includes(y.kind) && y.st === 'done').sort((p, q) => p.day < q.day ? 1 : -1)[0]; return x ? x.day + 'T12:00:00Z' : '' };
    const ent = a.at || j.createdAt || '', first = lines.map(l => l && l.day).filter(Boolean).sort()[0]; const surgD = first ? first + 'T12:00:00Z' : (ses.length ? (ses[0].savedAt || ses[0].at) : '');
    const dn = (need, own) => own || (rank > need ? (lday('unc') && need >= 1 ? lday('unc') : ent) : '');
    const S = [['پذیرش', j.createdAt || ent], ['طرح درمان', ent], ['مشاوره', ent], ['جراحی', surgD || ent],
      ['بخیه', dn(0, apDone(['suture']))], ['انکاوری', lday('unc') || apDone(['uncover']) || (rank > 1 ? ent : '')], ['قالب', lg('impr') || (rank > 2 ? ent : '')], ['لابراتوار', lg('lab') || lg('tryin') || (rank > 3 ? ent : '')], ['تحویل', closed ? (lg('done') || ent) : '']];
  return pathStationsHtml(j, S) }

function filePathBar(j){const html=livePathBar(j);try{return archivePathBar(j)||html}catch(e){return html}}

/* patient path bar on top of the file.
   owner 2026-11-17: «طرح درمان» is done once the plan was given to the patient */
function patientPathBarHtml(j){try{if(j&&!j.consultAt&&!(j.status==='confirmed'||j.status==='modified')&&hasRecordedPlan(j))return filePathBar(Object.assign({},j,{consultAt:getPlanRecordedAt(j)}))}catch(e){console.error('m42b bar',e)}return filePathBar(j)}
