/* ---- کارکرد و درآمد ---- */
function filterByOtherClinic(L){return OC.cl==='all'?L:L.filter(x=>x.clinic===OC.cl)}
function otherClinicServiceColumns(W){const m=new Map();for(const w of W)for(const it of w.items){const k=it.k==='x'?'x':it.n;if(!m.has(k))m.set(k,it.k==='x'?'کار دیگر':it.n)}return [...m.entries()]}
function otherClinicServiceQty(w,k){return w.items.filter(it=>(it.k==='x'?'x':it.n)===k).reduce((a,it)=>a+it.q,0)}
function otherClinicPeriodBarHTML(){return `<div class="oc-chips">${[['d0','امروز'],['d1','دیروز'],['m0','این ماه'],['m1','ماه قبل'],['m3','سه ماه اخیر'],['y0','امسال'],['cu','بازه‌ی دلخواه']].map(([k,l])=>`<button type="button" class="chip" data-ocper="${k}" aria-pressed="${OC.per===k}">${l}</button>`).join('')}</div>
  ${OC.per==='cu'?`<div class="fields oc-cu"><label class="f">از<input id="oc_from" data-jd inputmode="numeric" value="${esc(jDay(OC.from))}"></label><label class="f">تا<input id="oc_to" data-jd inputmode="numeric" value="${esc(jDay(OC.to))}"></label><div class="btns"><button class="btn sm" type="button" id="ocGo">نمایش</button></div></div>`:''}
  <div class="oc-chips"><button type="button" class="chip" data-occf="all" aria-pressed="${OC.cl==='all'}">همه‌ی کلینیک‌ها</button>${OC.d.clinics.filter(c=>c.active||OC.d.works.some(w=>w.clinic===c.id)).map(c=>`<button type="button" class="chip" data-occf="${esc(c.id)}" aria-pressed="${OC.cl===c.id}">${esc(c.name)}</button>`).join('')}</div>`}
function otherClinicBalancesHTML(){const B=OC.d.bal.filter(b=>OC.cl==='all'||b.id===OC.cl).filter(b=>b.ob||b.work||b.paid||ocCl(b.id).active);const T=k=>B.reduce((a,b)=>a+b[k],0);
  return `<div class="oc-tw"><table class="tbl oc-t"><thead><tr><th>کلینیک</th><th>مانده‌ی اول دوره</th><th>کل کارکرد</th><th>کل دریافتی</th><th>چک در انتظار</th><th>مانده‌ی طلب</th></tr></thead><tbody>${B.map(b=>`<tr><td><b>${esc(ocCl(b.id).name)}</b></td><td>${fa(b.ob)}</td><td>${fa(b.work)}</td><td>${fa(b.paid)}</td><td>${fa(b.wait)}</td><td class="${b.bal<0?'oc-neg':'oc-pos'}"><b>${fa(b.bal)}</b></td></tr>`).join('')}</tbody>
  ${B.length>1?`<tfoot><tr><th>جمع</th><th>${fa(T('ob'))}</th><th>${fa(T('work'))}</th><th>${fa(T('paid'))}</th><th>${fa(T('wait'))}</th><th>${fa(T('bal'))}</th></tr></tfoot>`:''}</table></div><p class="note">مبالغ به ریال. مانده = مانده‌ی اول دوره + کارکرد − دریافتی (چک برگشتی دریافتی حساب نمی‌شود؛ چک در انتظار دریافتی حساب می‌شود و جدا هم نشان داده شده).</p>`}
function groupOtherClinicIncome(W,P,keyOf){const m=new Map();const g=k=>{if(!m.has(k))m.set(k,{k,W:[],amt:0,rcv:0});return m.get(k)};for(const w of W){const x=g(keyOf(w));x.W.push(w);x.amt+=w.amount}for(const p of P){if(p.kind==='chq'&&p.cst==='back')continue;g(keyOf(p)).rcv+=p.amount}return [...m.values()].sort((a,b)=>a.k<b.k?1:-1)}
const ocMonthKey=r=>{const P=jParts(r.day);return P[0]+'-'+String(P[1]).padStart(2,'0')};
const ocMonthLbl=k=>{const [y,mo]=k.split('-');return JMN[+mo-1]+' '+faD(y)};
function otherClinicReportHTML(){const W=filterByOtherClinic(OC.d.works),P=filterByOtherClinic(OC.d.pays),cols=otherClinicServiceColumns(W),amt=W.reduce((a,w)=>a+w.amount,0),rcv=P.filter(p=>!(p.kind==='chq'&&p.cst==='back')).reduce((a,p)=>a+p.amount,0);
  const B=OC.d.bal.filter(b=>OC.cl==='all'||b.id===OC.cl),bal=B.reduce((a,b)=>a+b.bal,0),wait=B.reduce((a,b)=>a+b.wait,0),pats=W.length;
  const M=groupOtherClinicIncome(W,P,ocMonthKey),D=groupOtherClinicIncome(W,P,r=>r.day);
  const head=`<th>تعداد بیمار</th>${cols.map(([,l])=>`<th>${esc(l)}</th>`).join('')}<th>کارکرد</th><th>دریافتی</th>`;
  const cells=x=>`<td>${fa(x.W.length)}</td>${cols.map(([k])=>`<td>${fa(x.W.reduce((a,w)=>a+otherClinicServiceQty(w,k),0))||''}</td>`).join('')}<td><b>${fa(x.amt)}</b></td><td>${x.rcv?fa(x.rcv):''}</td>`;
  return `<div class="card"><h2>کارکرد و درآمد <small class="note">${esc(jDay(OC.from))} تا ${esc(jDay(OC.to))}</small></h2>${otherClinicPeriodBarHTML()}
  <div class="kpis oc-k"><div class="kpi"><small>کارکرد در این بازه</small><b>${ocR(amt)}</b><small>${fa(pats)} بیمار</small></div><div class="kpi"><small>دریافتی در این بازه</small><b>${ocR(rcv)}</b></div>
   <div class="kpi"><small>مانده‌ی طلب (تا امروز)</small><b class="${bal<0?'oc-neg':'oc-pos'}">${ocR(bal)}</b></div><div class="kpi"><small>چک در انتظار وصول</small><b>${ocR(wait)}</b></div></div>
  <div class="btns"><button class="btn ghost sm" type="button" id="ocXls">⬇ اکسل</button></div></div>
  <div class="card"><h3>مانده‌ی هر کلینیک</h3>${otherClinicBalancesHTML()}</div>
  <div class="card"><h3>ماهانه</h3>${M.length?`<div class="oc-tw"><table class="tbl oc-t"><thead><tr><th>ماه</th>${head}</tr></thead><tbody>${M.map(x=>`<tr><td><b>${esc(ocMonthLbl(x.k))}</b></td>${cells(x)}</tr>`).join('')}</tbody></table></div>`:'<p class="note">در این بازه چیزی ثبت نشده است.</p>'}</div>
  <div class="card"><h3>روزانه</h3>${D.length?`<div class="oc-tw"><table class="tbl oc-t"><thead><tr><th>روز</th>${head}</tr></thead><tbody>${D.map(x=>`<tr><td><b>${esc(jDay(x.k))}</b></td>${cells(x)}</tr>`).join('')}</tbody></table></div>`:'<p class="note">در این بازه چیزی ثبت نشده است.</p>'}</div>
  <div class="card"><h3>ریز کارها <small class="note">${fa(W.length)} مورد</small></h3>${W.length?otherClinicWorkListHTML(W):'<p class="note">در این بازه کاری ثبت نشده است.</p>'}</div>`}
function exportOtherClinicReport(){const W=filterByOtherClinic(OC.d.works),P=filterByOtherClinic(OC.d.pays),cols=otherClinicServiceColumns(W),rng=jDay(OC.from)+' تا '+jDay(OC.to),cl=OC.cl==='all'?'همه‌ی کلینیک‌ها':ocCl(OC.cl).name,sub=cl+' · '+rng+' · مبالغ به ریال';
  const row=(lbl,x)=>[lbl,x.W.length,...cols.map(([k])=>x.W.reduce((a,w)=>a+otherClinicServiceQty(w,k),0)),x.amt,x.rcv],hd=['تعداد بیمار',...cols.map(([,l])=>l),'کارکرد','دریافتی'];
  const B=OC.d.bal.filter(b=>OC.cl==='all'||b.id===OC.cl);
  exportExcelFile([{name:'مانده',title:'مانده‌ی هر کلینیک (تا امروز)',sub:'مبالغ به ریال',head:['کلینیک','مانده‌ی اول دوره','کل کارکرد','کل دریافتی','چک در انتظار','مانده‌ی طلب'],rows:B.map(b=>[ocCl(b.id).name,b.ob,b.work,b.paid,b.wait,b.bal])},
    {name:'ماهانه',title:'کارکرد ماهانه',sub,head:['ماه',...hd],rows:groupOtherClinicIncome(W,P,ocMonthKey).map(x=>row(ocMonthLbl(x.k),x))},
    {name:'روزانه',title:'کارکرد روزانه',sub,head:['روز',...hd],rows:groupOtherClinicIncome(W,P,r=>r.day).map(x=>row(jDay(x.k),x))},
    {name:'ریز کارها',title:'ریز کارها',sub,head:['تاریخ','کلینیک','بیمار','کارها','مبلغ','توضیح'],rows:W.map(w=>[jDay(w.day),ocCl(w.clinic).name,w.patient||'',ocItemsTxt(w.items),w.amount,w.note||''])},
    {name:'دریافتی‌ها',title:'دریافتی‌ها',sub,head:['تاریخ','کلینیک','نوع','مبلغ','سررسید چک','شماره چک','بانک','وضعیت چک','توضیح'],rows:P.map(p=>[jDay(p.day),ocCl(p.clinic).name,OC.d.kinds[p.kind]||p.kind,p.amount,p.due?jDay(p.due):'',p.no||'',p.bank||'',p.kind==='chq'?({wait:'در انتظار',ok:'وصول شد',back:'برگشتی'}[p.cst||'wait']):'',p.note||''])}],
    'سایر-کلینیک‌ها-'+toEn(jDay(OC.from)).replace(/\//g,'-')+'.xlsx')}
