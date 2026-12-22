/* 2. patient path bar */
function pathBar__0(j){const sg=j.surg||{},ses=sg.sessions||[],pr=j.pros||{},log=pr.log||[],ap=j.appts||[],td=tDay();
  const lg=k=>{const g=log.filter(x=>x.k===k);return g.length?g[g.length-1].at:''};const apDone=ks=>{const a=ap.filter(x=>ks.includes(x.kind)&&x.st==='done').sort((a,b)=>a.day<b.day?1:-1)[0];return a?a.day+'T12:00:00Z':''};
  const S=[['پذیرش',j.createdAt],['طرح درمان',j.consultAt||((j.status==='confirmed'||j.status==='modified')?j.doneAt:'')],['مشاوره',(j.status==='confirmed'||j.status==='modified')?(j.doneAt||j.updatedAt):''],['جراحی',ses.length?(ses[0].savedAt||ses[0].at):''],['بخیه',apDone(['suture'])],['انکاوری',apDone(['uncover'])||lg('impr')],['قالب',lg('impr')],['لابراتوار',lg('lab')||lg('tryin')],['تحویل',pr.stage==='done'?lg('done'):'']];
  let cur=S.length;for(let i=0;i<S.length;i++){if(!S[i][1]){cur=i;break}}
  const lost=j.queue==='lost'||j.queue==='undecided';
  return `<div class="pbar${lost?' lost':''}">${S.map(([l,d],i)=>`<span class="ps${d?' ok':''}${i===cur?' cur':''}"><i></i><b>${l}</b><small>${d?esc(jd(d)):i===cur?(lost?(j.queue==='lost'?'انصراف':'مردد'):'مرحله‌ی بعدی'):''}</small></span>`).join('')}</div>`}
/* pathBar layer 1 (was js/archive/049-a18.js; a18): paper files — stages before the chosen «مرحله‌ی فعلی» and the paper lines (آنکاوری) count as done; the «مرحله‌ی بعدی» marker follows the chosen stage */
const A18_R = { sut: 0, unc: 1, heal: 1, imprw: 2, impr: 2, lab: 3, rabt: 3, frame: 3, jig: 3, bite: 3, tryin: 3, deliv: 4, done: 5 };
function pathBar__1(j) { const html = pathBar__0.apply(this, arguments); try {
    const a = j && j.data && j.data.arc; if (!a) return html;
    const pr = j.pros || {}, sg = j.surg || {}, ses = sg.sessions || [], ap = j.appts || [], log = pr.log || [];
    const closed = a.open === false || pr.stage === 'done'; const st = closed ? 'done' : (a.stage && A18_R[a.stage] !== undefined ? a.stage : (pr.stage || ''));
    const rank = A18_R[st]; if (rank === undefined) return html;
    const lines = Array.isArray(a.lines) ? a.lines : [], lday = k => { const d = lines.filter(l => l && l.k === k && l.day).map(l => l.day).sort().pop(); return d ? d + 'T12:00:00Z' : '' };
    const lg = k => { const g = log.filter(x => x.k === k); return g.length ? g[g.length - 1].at : '' };
    const apDone = ks => { const x = ap.filter(y => ks.includes(y.kind) && y.st === 'done').sort((p, q) => p.day < q.day ? 1 : -1)[0]; return x ? x.day + 'T12:00:00Z' : '' };
    const ent = a.at || j.createdAt || '', first = lines.map(l => l && l.day).filter(Boolean).sort()[0]; const surgD = first ? first + 'T12:00:00Z' : (ses.length ? (ses[0].savedAt || ses[0].at) : '');
    const dn = (need, own) => own || (rank > need ? (lday('unc') && need >= 1 ? lday('unc') : ent) : '');
    const S = [['پذیرش', j.createdAt || ent], ['طرح درمان', ent], ['مشاوره', ent], ['جراحی', surgD || ent],
      ['بخیه', dn(0, apDone(['suture']))], ['انکاوری', lday('unc') || apDone(['uncover']) || (rank > 1 ? ent : '')], ['قالب', lg('impr') || (rank > 2 ? ent : '')], ['لابراتوار', lg('lab') || lg('tryin') || (rank > 3 ? ent : '')], ['تحویل', closed ? (lg('done') || ent) : '']];
    let cur = S.length; for (let i = 0; i < S.length; i++) { if (!S[i][1]) { cur = i; break } }
    const lost = j.queue === 'lost' || j.queue === 'undecided';
    return `<div class="pbar${lost ? ' lost' : ''}">${S.map(([l, d], i) => `<span class="ps${d ? ' ok' : ''}${i === cur ? ' cur' : ''}"><i></i><b>${l}</b><small>${d ? esc(jd(d)) : i === cur ? (lost ? (j.queue === 'lost' ? 'انصراف' : 'مردد') : 'مرحله‌ی بعدی') : ''}</small></span>`).join('')}</div>`;
  } catch (e) { return html } }
/* m42b (2026-11-17): helpers of the pathBar layer below, shared with the m42b block in js/reception/091-m42b.js */
const m42bHasPlan=j=>{try{if(['consult','consulting','undecided'].includes(j.queue))return true;if(j.queue!=='lost')return false;const r=fromDoc(j.id||(PF&&PF.id)||'',j.data||{});return !/طرحی ثبت نشده/.test(planViewHTML(r.s))}catch(e){return false}};
const m42bPlanAt=j=>{let at=j.updatedAt||j.queuedAt||j.createdAt;if(j.lost&&j.lost.at&&String(at)>String(j.lost.at))at=j.lost.at;if(String(at)<String(j.createdAt||''))at=j.createdAt;return at};
/* pathBar layer 2 (was js/reception/091-m42b.js, m42b 2026-11-17): the path bar on top of the file: «طرح درمان» is done once the plan was given to the patient */
function pathBar(j){try{if(j&&!j.consultAt&&!(j.status==='confirmed'||j.status==='modified')&&m42bHasPlan(j))return pathBar__1.call(this,Object.assign({},j,{consultAt:m42bPlanAt(j)}))}catch(e){console.error('m42b bar',e)}return pathBar__1.apply(this,arguments)}
