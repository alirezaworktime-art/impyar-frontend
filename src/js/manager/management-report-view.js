/* ---------- mgr2: management reports (manager only; counts and sums, no patient names) ---------- */
const MRS={rep:'funnel',per:null,pk:'m',f:{},p:{},res:null,docs:[],chart:null};
const MRR=[
 ['بیمار و فروش',[['funnel','مسیر بیماران (قیف تبدیل)','r',['doc','brand']],['conv','نرخ تأیید طرح به تفکیک','r',['doc','brand'],['g']],['lost','دلیل تأیید نکردن و بازگشت بیماران','r',['doc','brand']],['times','زمان بین مراحل درمان','r',['doc','brand']],['monthly','روند ماهانه‌ی کلینیک','r',['doc','brand']],['svc','خدمات طرح‌های تأییدشده','r',['doc','brand']]]],
 ['مالی',[['rev','درآمد و دریافتی ماهانه','r',['doc','brand']],['paym','روش پرداخت و کارتخوان‌ها','r',[]],['ar','طلب از بیماران و سن بدهی','none',['doc','brand']],['chq','چک‌های دریافتی به تفکیک سررسید','r',[]],['refund','برگشت وجه','r',[]],['settle','اختلاف هزینه‌ی جراحی با طرح','r',['doc','brand']],['pl','هزینه در برابر درآمد','r',[]],['svcrev','درآمد به تفکیک خدمت و پزشک','r',[]],['disc','تخفیف‌ها','r',[]]]],
 ['درمان و کیفیت',[['imp','ایمپلنت‌های کاشته‌شده','r',['doc','brand'],['ig']],['fail','نرخ شکست ایمپلنت','r',['doc'],['fg']],['prost','مدت مراحل پروتز و اصلاحات','r',['doc','brand']],['prosnow','وضعیت فعلی پروتزها','none',['doc','brand']],['lab','عملکرد لابراتوار','r',[]],['rpr','مشکلات بعد از تحویل پروتز','r',['doc','brand']]]],
 ['نوبت‌ها و پرسنل',[['appt','نوبت‌ها و نیامدن بیمار','r',['doc'],['ag']],['heat','شلوغی روزها و ساعت‌ها','r',['doc']],['task','پیگیری‌ها و تماس‌ها','r',[]],['perf','عملکرد افراد','r',[]],['att','حضور و ساعت کار','r',[]],['asst','کار دستیاران به تفکیک دندان','r',[]]]]];
const MRD={};MRR.forEach(([g,L])=>L.forEach(([k,t,rg,f,p])=>{MRD[k]={k,t,g,rg,f,p:p||[]}}));
const MRG={g:[['doc','پزشک'],['ref','معرف'],['city','شهر'],['brand','برند'],['age','گروه سنی'],['cby','تأییدکننده (مشاور)'],['asst','پزشک دستیار']],ig:[['mon','ماه'],['doc','جراح'],['b','برند'],['sys','سیستم'],['size','قطر و طول']],
  fg:[['b','برند'],['sys','سیستم'],['size','قطر و طول'],['doc','پزشک'],['sup','تأمین‌کننده']],ag:[['kind','نوع نوبت'],['doc','پزشک'],['wd','روز هفته'],['mon','ماه']]};
const MRPL={g:'تفکیک',ig:'تفکیک',fg:'تفکیک',ag:'تفکیک'};
const MRBR={ir:'ایرانی',ko:'کره‌ای',it:'ایتالیایی',sw:'سوئیسی',rt:'Root'};
const MRWD=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
const MRPK={cash:'نقد',card:'کارت',chq:'چک',arc:'قبلی'};
let MRTB=[];
const mrOn=()=>ROLE==='manager'&&TILE==='mrep';
const mrPct=(a,b)=>b?Math.round(a/b*1000)/10:null;
const mrDy=v=>v===null||v===undefined||v===''?'—':faD(String(v));
const mrHM=m=>m===null||m===undefined?'—':faD(String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'));
/* the manager dashboard page; its «گزارش‌های مدیریتی» segment shows the reports as if their own tile were open */
function applyManagementReports(){if(ROLE==='manager'&&TILE==='dash'&&UX6.mr){const t0=TILE;TILE='mrep';try{showReportsOrDashboard()}finally{TILE=t0}}else showReportsOrDashboard();try{renderDashboardReportSwitch()}catch(e){}}
/* shows the reports or the dashboard, as the open tile (TILE) says */
function showReportsOrDashboard(){const v=$('viewDash');if(!v||v.hidden)return;const on=mrOn();let B=$('mrBody');if(!B){B=document.createElement('div');B.id='mrBody';B.hidden=true;$('dBody').after(B)}
  $('dPer').hidden=on;$('dBody').hidden=on;$('dAt').hidden=on;B.hidden=!on;const h=v.querySelector('.dhead h2');if(h)h.textContent=on?'گزارش‌های مدیریتی':'داشبورد مدیریت';if(on)renderManagementReports()}
function managementReportMonths(from,to){return jalaliMonthsBetween(from,to)}
/* days → Jalali months (all months of the range, empty ones included) */
function groupRowsByMonth(rows,from,to,fields){const M={};rows.forEach(r=>{const k=getJalaliMonthKey(r.day),x=M[k]||(M[k]={mon:k});fields.forEach(f=>{x[f]=(x[f]||0)+(Number(r[f])||0)})});
  return managementReportMonths(from,to).map(m=>Object.assign({mon:m.k},Object.fromEntries(fields.map(f=>[f,0])),M[m.k]||{}))}
const cMon=()=>({k:'mon',l:'ماه',v:r=>formatJalaliMonthKey(r.mon)});
function managementFilterHtml(d){const f=MRS.f,p=MRS.p,H=[];
  if(d.rg==='r'){const r=MRS.per;H.push(`<div class="i2dates"><label class="f">از<input id="mrFrom" inputmode="numeric" value="${esc(jDay(r.from))}"></label><label class="f">تا<input id="mrTo" inputmode="numeric" value="${esc(jDay(r.to))}"></label>
    <span class="chips">${I2PRE.map(([k,l])=>`<button type="button" class="chip" data-mrpre="${k}" aria-pressed="${MRS.pk===k}">${l}</button>`).join('')}<button type="button" class="chip" data-mrpre="c" aria-pressed="${MRS.pk==='c'}">دلخواه از / تا</button></span></div>`)}
  const S=[];
  if(d.f.includes('doc'))S.push(`<label class="f">پزشک<input id="mrf_doc" list="mrdlDoc" value="${esc(f.doc||'')}" placeholder="همه"></label>`);
  if(d.f.includes('brand'))S.push(`<label class="f">برند طرح<select id="mrf_brand">${selectOptionsHtml(Object.entries(MRBR),f.brand)}</select></label>`);
  d.p.forEach(k=>{const L=MRG[k];S.push(`<label class="f">${MRPL[k]}<select id="mrp_${k}">${L.map(([v,l])=>`<option value="${v}"${(p[k]||L[0][0])===v?' selected':''}>${l}</option>`).join('')}</select></label>`)});
  return H.join('')+(S.length?`<div class="fields i2flt">${S.join('')}</div>`:'')+`<datalist id="mrdlDoc">${(MRS.docs||[]).map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`+
    `<div class="btns i2go"><button class="btn" type="button" id="mrGo">نمایش گزارش</button><span class="i2x"><button type="button" class="btn ghost sm" data-mrx="x">⬇ اکسل</button><button type="button" class="btn ghost sm" data-mrx="pdf">📄 PDF</button><button type="button" class="btn ghost sm" data-mrx="p">🖨 چاپ</button></span></div>`}
function readManagementFilter(){const d=MRD[MRS.rep],g=id=>{const e=$(id);return e?String(e.value).trim():undefined};['doc','brand'].forEach(k=>{const v=g('mrf_'+k);if(v!==undefined)MRS.f[k]=v});
  d.p.forEach(k=>{const v=g('mrp_'+k);if(v!==undefined)MRS.p[k]=v});
  if($('mrTo')&&$('mrFrom')){const t=parseJalaliDate($('mrTo').value),fr=parseJalaliDate($('mrFrom').value);if(!t||!fr)return 'تاریخ را درست بنویسید (مثل ۱۴۰۵/۰۸/۰۱).';if(fr>t)return 'تاریخ «از» بعد از «تا» است.';MRS.per={from:fr,to:t}}return ''}
function managementFilterSummary(){const d=MRD[MRS.rep],f=MRS.f,L=[];if(d.f.includes('doc')&&f.doc)L.push('پزشک: '+f.doc);if(d.f.includes('brand')&&f.brand)L.push('برند طرح: '+MRBR[f.brand]);
  d.p.forEach(k=>{const v=MRS.p[k]||MRG[k][0][0],x=MRG[k].find(z=>z[0]===v);if(x)L.push('تفکیک: '+x[1])});return L.join(' · ')||'بدون فیلتر'}
function managementRangeText(j){const d=MRD[MRS.rep];if(d.rg==='none')return 'وضعیت امروز '+jDay(tDay());return 'از '+jDay(j?j.from:MRS.per.from)+' تا '+jDay(j?j.to:MRS.per.to)}
function renderManagementReports(){const B=$('mrBody');if(!B)return;if(!MRS.per){MRS.per=inventoryDateRange('m');MRS.pk='m'}const d=MRD[MRS.rep],has=MRS.res&&MRS.res.kind===d.k;
  B.innerHTML=`<div class="i2rep mrrep"><aside class="i2nav">${MRR.map(([g,L])=>`<div class="i2grp"><b>${esc(g)}</b>${L.map(([k,t])=>`<button type="button" class="i2card" data-mrrep="${k}" aria-current="${k===MRS.rep}">${esc(t)}</button>`).join('')}</div>`).join('')}</aside>
    <section class="i2main"><label class="f i2sel">گزارش<select id="mrSel">${MRR.map(([g,L])=>`<optgroup label="${esc(g)}">${L.map(([k,t])=>`<option value="${k}"${k===MRS.rep?' selected':''}>${esc(t)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <div class="i2hd"><h3>${esc(d.t)}</h3><small class="note" id="mrRng">${esc(managementRangeText(has?MRS.res:null))}</small></div><div class="i2bar mrbar">${managementFilterHtml(d)}</div><div class="msg" id="mrMsg"></div>
    <div id="mrOut">${has?'':'<div class="empty">بازه و فیلترها را انتخاب کنید و «نمایش گزارش» را بزنید.</div>'}</div><p class="note">در این گزارش‌ها نام، تلفن و کد ملی بیماران نمی‌آید؛ فقط تعداد و جمع.</p></section></div>`;
  if(has)showManagementReport(MRS.res)}
async function runManagementReport(){const d=MRD[MRS.rep],m=$('mrMsg'),e=readManagementFilter();if(e){m.className='msg err';m.textContent=e;return}
  const f={};d.f.forEach(k=>{if(MRS.f[k])f[k]=MRS.f[k]});const p={};d.p.forEach(k=>{p.g=MRS.p[k]||MRG[k][0][0]});
  m.className='msg';m.textContent='در حال ساختن گزارش…';
  try{const j=await api('mgrReport',{kind:d.k,from:MRS.per.from,to:MRS.per.to,f,p},{timeout:30000});MRS.res=j;MRS.res.g=p.g;if(j.docs)MRS.docs=j.docs;m.textContent='';showManagementReport(j);const dl=$('mrdlDoc');if(dl)dl.innerHTML=MRS.docs.map(x=>`<option value="${esc(x)}">`).join('')}
  catch(err){m.className='msg err';m.textContent=err.message}}
function selectManagementReport(k){MRS.rep=k;renderManagementReports()}
function showManagementReport(j){const O=$('mrOut');if(!O)return;const r=$('mrRng');if(r)r.textContent=managementRangeText(j);MRTB=[];MRS.chart=null;
  const T=(id,title,cols,rows,o={})=>{MRTB.push(id);return financeTableHtml('mr'+id,title,cols,rows,Object.assign({cap:500},o))};
  O.innerHTML=(MRV[j.kind]||(()=>''))(j,T)+(MRS.chart?reportChartHtml(MRS.chart):'');
  const info='بازه: '+managementRangeText(j)+' · فیلترها: '+managementFilterSummary();MRTB.forEach((id,i)=>{const x=FTD['mr'+id];if(x&&!i)x.sub=info+(x.sub?' · '+x.sub:'')})}
