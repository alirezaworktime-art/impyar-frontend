/* ===== multi-part start ===== */

/* client-side availability per part */

/* order detail: parts, typed notes, brands, test, notes, deleted banner */
/* renderLabOrderDetail layer: folded into renderLabOrderDetail (js/core/001-perf1.js) */
/* ===== میز کار like Hani ===== */
const L6TABS=[['all','همه موارد'],['wait','ثبت‌شده / برگشتی'],['ready','آماده‌ی ارسال'],['test','فقط تست‌ها'],['doneLate','سفارشات که زمان تکمیل گذشته'],['accLate','سفارشاتی که زمان پذیرش گذشته']];
/* listLabWorkbenchRows: earlier versions replaced by the layer below (dead at run time), folded away */
/* listLabWorkbenchRows layer 1 (was js/core/001-perf1.js) */
function listLabWorkbenchRows(){const out=[];LB.items.filter(x=>L8_OPEN.includes(x.st)&&!(x.data||{}).del).forEach(x=>{const S=x.steps||[],d=x.data||{},cur=S.filter(s=>s.st==='acc'||(s.st==='pend'&&isLabStepAvailable(S,s))),all=x.st==='making'&&S.length>0&&S.every(s=>s.st==='done'||s.st==='skip');
    const state=x.st==='new'||x.st==='recv'?'wait':x.st==='redo'?'redo':all||(x.st==='making'&&!cur.length&&S.length)?'ready':'making',L=cur.map(s=>({s,l:isLabStepLate(x,s)}));
    out.push({x,s:cur[0]||null,ss:cur,state,accLate:L.some(o=>o.s.st==='pend'&&o.l),doneLate:L.some(o=>o.s.st==='acc'&&o.l),dueLate:!!x.due&&x.due<tDay(),test:!!d.test,renew:(Number(d.renew)||0)+(Number(d.rets)||0)+(Number(d.redo)||0)>0})});
  const O={redo:0,wait:1,making:2,ready:3};return out.sort((a,b)=>(b.test-a.test)||(b.doneLate-a.doneLate)||(b.accLate-a.accLate)||(O[a.state]-O[b.state])||String(a.x.due||'9').localeCompare(String(b.x.due||'9'))||(a.x.no-b.x.no))}
const l6Pt=(x,s)=>{const p=((x.data||{}).parts||[]).find(q=>q.p===s.part);return p};
const l6BF=[['no','ش سفارش',r=>String(r.x.no||'')],['wo','ش دستور',r=>String((r.x.data||{}).file||'')],['cust','نام مشتری',r=>[(r.x.data||{}).acctName,r.x.doc,(r.x.data||{}).doc,(r.x.data||{}).clinic].join(' ')],['pat','نام بیمار',r=>r.x.name],['created','تاریخ ساخت',r=>jd(r.x.created)],['due','تاریخ تحویل',r=>jDay(r.x.due)],['wt','نام کار',r=>{const d=r.x.data||{};return (d.parts||[]).length?d.parts.map(p=>p.label+' '+p.wt).join(' '):d.wt||''}],['dept','دپارتمان',r=>String(r.s.dept)],['color','رنگ',r=>[(r.x.data||{}).shade,(r.x.data||{}).box].join(' ')]];
/* filterLabWorkbenchRows: earlier versions replaced by the layer below (dead at run time), folded away */
/* filterLabWorkbenchRows layer 1 (was js/core/001-perf1.js) */
function filterLabWorkbenchRows(R){const F=L6.bf;return R.filter(r=>{if(L6.bt==='test'&&!r.test)return false;if(L6.bt==='doneLate'&&!r.doneLate)return false;if(L6.bt==='accLate'&&!r.accLate)return false;if(L6.bt==='wait'&&!(r.state==='wait'||r.state==='redo'))return false;if(L6.bt==='ready'&&r.state!=='ready')return false;
  return l6BF.every(([k,,fn])=>{const v=String(F[k]||'').trim();if(!v)return true;if(k==='dept')return r.ss.some(s=>String(s.dept)===v);return toEn(fn(r)||'').toLowerCase().includes(toEn(v).toLowerCase())})})}
async function loadLabStats(){if(L6.stats&&Date.now()-L6.statsAt<60000)return;L6.statsAt=Date.now();try{const j=jDay(tDay()).split('/');const mf=parseJalaliDate(j[0]+'/'+j[1]+'/01');L6.stats=await api('lab5',{op:'bstats',mfrom:mf||''});const b=$('l6stats');if(b)b.outerHTML=labStatsHTML()}catch(e){}}
function labStatsHTML(){const S=L6.stats;if(!S)return '<div class="l5kpi" id="l6stats"><div><small>آمار</small><b>…</b></div></div>';
  return `<div class="l5kpi l6kpi" id="l6stats"><div><small>سفارش امروز</small><b>${fa(S.today)}</b></div><div><small>سفارش ماه</small><b>${fa(S.month)}</b></div><div><small>کل سفارشات</small><b>${fa(S.all)}</b></div><div><small>سفارشات ثبت‌شده توسط پزشکان</small><b>${fa(S.docs)}</b></div><div><small>طرف حساب‌ها</small><b>${fa(S.accts)}</b></div></div>`}
/* labWorkbenchHTML: the lab6 version, the lab8 replacement and the pk3 / m23 / m24 wraps were replaced by the m36 version (dead at run time), folded away */
// Lab bench: a plain lab employee sees only his own work (owner, 2026-11-17); everybody else sees counter tiles and one card per order.
function labWorkbenchHTML(){return m40Plain()?ownLabWorkHTML():labOrdersBenchHTML()}

function ownLabWorkHTML(){
  const R=labWorkbenchRows().filter(M36_F.mine),me=L2.me||{},n={m_new:R.filter(M36_F.m_new).length,m_do:R.filter(M36_F.m_do).length,m_done:M40.done?M40.done.length:null};
  if(M40.done===null&&!M40.busy)setTimeout(()=>loadMyDoneLabSteps(30),0);
  const tile=M40T[M40.tile]?M40.tile:(n.m_new?'m_new':n.m_do?'m_do':'m_new');
  const q=toEn(String(M36.q||'').trim()).toLowerCase(),hit=(no,name)=>toEn([l2No(no),no,name].join(' ')).toLowerCase().includes(q);
  const tiles=Object.keys(M40T).map(k=>{const[l,s,c]=M40T[k],on=tile===k,sub=k==='m_done'?(M40.days?fa(M40.days)+' روز اخیر':'همه'):s;return `<button type="button" class="m36tile m36c-${c}${on?' on':''}" data-m40tile="${k}" aria-pressed="${on}"><span class="m36n">${n[k]===null?'…':fa(n[k])}</span><span class="m36l">${l}</span><span class="m36s">${sub}</span></button>`}).join('');
  let body='',cnt=0;
  if(tile==='m_done'){const D=(M40.done||[]).filter(x=>!q||hit(x.no,x.name));cnt=D.length;
    body=(M40.err?`<div class="qwarn">${l6Esc(M40.err)}</div>`:'')+(D.slice(0,400).map(doneLabStepCardHTML).join('')||`<div class="empty m36empty">${M40.done===null||M40.busy?'در حال خواندن…':'در این بازه کاری را تمام نکرده‌اید.'}</div>`)+(M40.days?`<div class="m40more"><button type="button" class="btn ghost" data-m40old="1"${M40.busy?' disabled':''}>نمایش قدیمی‌ترها</button></div>`:'')}
  else{const P=R.filter(M36_F[tile]).filter(r=>!q||hit(r.x.no,r.x.name));cnt=P.length;body=P.slice(0,200).map(labWorkbenchCardHTML).join('')||`<div class="empty m36empty">${tile==='m_new'?'کار تازه‌ای به شما ارجاع نشده است.':'کار نیمه‌تمامی ندارید.'}</div>`}
  const late=R.filter(M36_F.m_late).length;
  return `<div class="m36"><div class="m36top"><div><h2 class="m36h">کارهای من</h2><div class="meta">${l6Esc(me.name||'')} · فقط کارهایی که به شما ارجاع شده${late?` · <b style="color:var(--bad)">${fa(late)} کار از مهلت گذشته</b>`:''}</div></div>
    <div class="m36tools"><input id="m36q" value="${l6Esc(M36.q||'')}" placeholder="جست‌وجو در کارهای من: شماره یا نام بیمار" aria-label="جست‌وجو در کارهای من"></div></div>
    <div class="m36tiles">${tiles}</div><h3 class="m36sec">${l6Esc(q?'نتیجه‌ی جست‌وجو در «'+M40T[tile][0]+'»':M40T[tile][0])} <span class="meta">— ${fa(cnt)} کار</span></h3>${body}</div>`}

function labOrdersBenchHTML(){const R = labWorkbenchRows(), me = L2.me || {}, rec = l8Rec(), anyMine = R.some(M36_F.mine);
  const K = rec ? ['new', 'ref', 'hands', 'back', 'ready'].concat(anyMine ? ['mine'] : []) : ['m_new', 'm_do', 'm_late'];
  const n = k => R.filter(M36_F[k]).length;
  if (!K.includes(M36.tile) && M36.tile !== 'all') M36.tile = '';
  const tile = M36.tile || (rec ? (['ref', 'new', 'ready', 'hands'].find(k => n(k)) || 'ref') : 'mine_all');
  const q = toEn(String(M36.q || '').trim()).toLowerCase();
  const base = rec ? R : R.filter(M36_F.mine);
  let P = q ? R.filter(r => toEn([l2No(r.x.no), r.x.no, r.x.name, (r.x.data || {}).acctName, (r.x.data || {}).clinic, r.x.doc, (r.x.data || {}).doc, (r.x.data || {}).box].join(' ')).toLowerCase().includes(q)) : (tile === 'mine_all' ? base : R.filter(M36_F[tile] || (() => true)));
  const ttl = q ? 'نتیجه‌ی جست‌وجو' : tile === 'mine_all' ? 'همه‌ی کارهای من' : (M36_T[tile] || [''])[0];
  const tiles = K.map(k => { const [l, s, c] = M36_T[k], on = !q && tile === k; return `<button type="button" class="m36tile m36c-${c}${on ? ' on' : ''}" data-m36tile="${k}" aria-pressed="${on}"><span class="m36n">${fa(n(k))}</span><span class="m36l">${l}</span><span class="m36s">${s}</span></button>` }).join('');
  const head = `<div class="m36top"><div>${rec ? '' : '<h2 class="m36h">کارهای من</h2>'}<div class="meta">${rec ? 'هر سفارش یک کارت؛ دکمه‌ی رنگی کار بعدی را می‌گوید.' : l6Esc(me.name || '') + ' · فقط کارهایی که به شما ارجاع شده'}</div></div>
    <div class="m36tools"><input id="m36q" value="${l6Esc(M36.q || '')}" placeholder="جست‌وجو: شماره سفارش یا نام بیمار" aria-label="جست‌وجوی سفارش">${rec ? `<button type="button" class="btn" data-l5sec="o/new">+ کار تازه</button>` : ''}</div></div>`;
  const warn = me.id ? '' : '<div class="qwarn">با رمز مشترک لابراتوار وارد شده‌اید. هر مرحله باید به یک کارمند ارجاع شود؛ با این حساب می‌توانید به نام او شروع و پایان را ثبت کنید.</div>';
  return `<div class="m36">${head}${warn}<div class="m36tiles">${tiles}</div><h3 class="m36sec">${l6Esc(ttl)} <span class="meta">— ${fa(P.length)} سفارش</span>${!q && tile !== 'all' && rec ? ` <button type="button" class="btn sm ghost" data-m36tile="all">نمایش همه</button>` : ''}</h3>${P.slice(0, 200).map(labWorkbenchCardHTML).join('') || '<div class="empty m36empty">موردی نیست.</div>'}</div>`}

/* labWorkbenchSegmentsHTML: earlier versions replaced by the layer below (dead at run time), folded away */
/* labWorkbenchSegmentsHTML layer 2 (was js/lab/084-m36.js) */
function labWorkbenchSegmentsHTML() { return '' }
/* renderLabPanel layer: folded into renderLabPanel (js/core/001-perf1.js) */
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#tiles [data-tile]');if(t&&ROLE==='lab'&&L5.sec==='bench'&&L6.bv==='tbl'){L6.bv='cards';L5.mine=0}},true);});
function findLabOrderByNumber(no){no=Number(toEn(String(no||'')).replace(/\D/g,''));return LB.items.find(x=>Number(x.no)===no)}
async function openLabProductionDetails(lid){let j;try{j=await fetchLabOrder(lid)}catch(e){alertMsg(e.message);return}const o=j.order,d=o.data||{},P=d.parts||[];const T=p=>Math.max(1,((p?p.teeth:d.teeth)||[]).length);
  const dur=(a,b)=>{if(!a||!b)return '—';const m=Math.max(0,Math.round((Date.parse(b)-Date.parse(a))/6e4));return m<60?fa(m)+' دقیقه':m<1440?fa(Math.round(m/60))+' ساعت':fa(Math.round(m/1440))+' روز'};
  const s=mkSheet('l6ProdSh',`<h3>جزییات تولید — #${l2No(o.no)} ${l6Esc(o.name)}</h3><div class="l5tw"><table class="tbl l5t"><thead><tr><th>ردیف</th><th>دپارتمان</th><th>کارمند</th><th>مقدار کل / کار شده</th><th>وضعیت</th><th>پذیرش تا تکمیل</th></tr></thead><tbody>${j.steps.map((x,i)=>{const p=P.find(q=>q.p===x.part);
    return `<tr><td>${fa(i+1)}</td><td>${p?`<small class="l6pt">${l6Esc(p.label)}</small> `:''}${l6Esc(x.dname)}</td><td>${l6Esc(x.done_name||x.acc_name||x.asg_name||'—')}</td><td>${fa(T(p))} / ${fa(l2Done(x)?T(p):(x.dc||0))}</td><td><span class="pill ${L2_STC[x.st]||''}">${l6Esc(L2_STL[x.st]||x.st)}</span></td><td>${x.acc_at?l6Esc(jt(x.acc_at)):'—'}${x.done_at?' ← '+l6Esc(jt(x.done_at)):''}<div class="meta">${dur(x.acc_at,x.done_at)}</div></td></tr>`}).join('')}</tbody></table></div><div class="btns"><button class="btn ghost" type="button" id="l6ProdX">بستن</button></div>`);
  s.style.zIndex=64;s.hidden=false;$('l6ProdX').onclick=()=>s.hidden=true}
