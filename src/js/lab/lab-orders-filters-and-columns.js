/* ===== orders list like Hani ===== */
const L6ST=[['','همه'],['wait','در انتظار پذیرش'],['doing','در حال انجام'],['staffdone','تکمیل شده کارمند'],['done','تکمیل شده کار (ارسال‌شده)'],['deliv','تحویل‌شده'],['redo','برگشت برای اصلاح'],['cancelInv','کنسل شده با فاکتور'],['cancelNo','کنسل شده بدون فاکتور'],['mrj','مرجوعی']];
function labMultiSelectHTML(id,label,opts,sel){sel=(sel||[]).map(String);const names=opts.filter(([v])=>sel.includes(String(v))).map(([,l])=>l);
  return `<div class="f l6msf"><span>${escapeHtmlOrBlank(label)}</span><details class="l6ms" id="${id}"><summary class="l8mss">${names.length?escapeHtmlOrBlank(names.join('، ')):'همه'}</summary><div class="l6msb"><input type="search" class="l6mq" placeholder="جست‌وجو" aria-label="جست‌وجو در ${escapeHtmlOrBlank(label)}">${opts.map(([v,l])=>`<label><input type="checkbox" value="${escapeHtmlOrBlank(v)}"${sel.includes(String(v))?' checked':''}> ${escapeHtmlOrBlank(l)}</label>`).join('')||'<small class="meta">—</small>'}</div></details></div>`}
const readCheckedFilterValues=id=>[...document.querySelectorAll('#'+id+' input[type=checkbox]:checked')].map(i=>i.value);
__onReady(()=>{document.addEventListener('input',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('l6mq')){const v=t.value.trim();t.closest('.l6msb').querySelectorAll('label').forEach(l=>l.hidden=!!v&&!l.textContent.includes(v))}});
document.addEventListener('change',e=>{const t=e.target;const d=t&&t.closest&&t.closest('details.l6ms');if(d){const n=d.querySelectorAll('input[type=checkbox]:checked').length;d.querySelector('summary').textContent=n?fa(n)+' مورد':'همه'}});
document.addEventListener('click',e=>{document.querySelectorAll('details.l6ms[open],details.l6cc[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});});
const orderWorkTypesHTML=x=>{const d=x.data||{};return (d.parts||[]).length?d.parts.map(p=>`<div><small class="l6pt">${escapeHtmlOrBlank(p.label)}</small> ${escapeHtmlOrBlank(p.wt)}</div>`).join(''):escapeHtmlOrBlank(d.wt||getLabStageLabel(getOrderStage(x))||'—')};
const L6C=[
  ['row','ردیف',1,(x,i)=>fa(i+1)],
  ['no','شماره',1,x=>`<b class="tnum">${formatLabOrderNumber(x.no)}</b>`],
  ['name','بیمار',1,x=>`<b>${escapeHtmlOrBlank(x.name)}</b>${labOrderBadgesHTML(x)?'<div class="l5bds">'+labOrderBadgesHTML(x)+'</div>':''}${(x.data||{}).test?'<div class="l5bds"><span class="l5bd warn">در حال تست</span></div>':''}${(x.data||{}).del?`<div class="meta late">حذف: ${escapeHtmlOrBlank(x.data.del.reason)} · ${escapeHtmlOrBlank(x.data.del.by)} · ${escapeHtmlOrBlank(formatJalaliDate(x.data.del.at))}</div>`:''}`],
  ['acct','مشتری',1,x=>escapeHtmlOrBlank(x.acctName||(x.data||{}).acctName||'—')],
  ['doc','پزشک',1,x=>escapeHtmlOrBlank(x.doc||'—')],
  ['wt','نوع کار',1,orderWorkTypesHTML],
  ['teeth','دندان‌ها',1,x=>toothCrossHTML((x.data||{}).teeth)],
  ['dept','مرحله‌ی فعلی',1,x=>x.st==='making'?escapeHtmlOrBlank(x.cur||'—'):'<span class="meta">—</span>'],
  ['st','وضعیت',1,x=>`<span class="pill ${LSTC[x.st]||''}">${escapeHtmlOrBlank((x.data||{}).del?'حذف‌شده':LST[x.st]||x.st)}</span>${x.nsteps?`<div class="meta">${fa(x.ndone)} از ${fa(x.nsteps)} مرحله</div>`:''}${(x.data||{}).redo?`<div class="meta late">اصلاح ${fa(x.data.redo)}</div>`:''}`],
  ['due','تحویل',1,x=>{const late=x.due&&x.due<tDay()&&!['ready','done','cancel'].includes(x.st);return `<span class="${late?'late':''}">${escapeHtmlOrBlank(jDay(x.due)||'—')}</span>`}],
  ['enter','ورود',1,x=>escapeHtmlOrBlank(formatJalaliDate(x.created))],
  ['box','جعبه',1,x=>(x.data||{}).box?`<span class="l6box">${escapeHtmlOrBlank(faD(x.data.box))}</span>`:'—'],
  ['color','رنگ',1,x=>escapeHtmlOrBlank([(x.data||{}).shade].concat((x.data||{}).colors||[]).filter(Boolean).join('، ')||'—')],
  ['stage','مرحله‌ی کار',1,x=>escapeHtmlOrBlank(getLabStageLabel(getOrderStage(x)))],
  ['inv','صورت‌حساب',1,x=>x.inv?`<button type="button" class="btn sm ghost" data-l5inv="${escapeHtmlOrBlank(x.inv.id)}">${formatLabMoney(x.inv.total)}${x.inv.fac?' · صادرشده':''}</button>`:(isLabSupervisor()&&['making','ready','done'].includes(x.st)&&!(x.data||{}).del?`<button type="button" class="btn sm ghost" data-l5mkinv="${escapeHtmlOrBlank(x.id)}">صدور</button>`:'—')],
  ['code','کد مشتری',0,x=>escapeHtmlOrBlank(faD(x.acctCode||''))],
  ['wo','شماره دستورکار',0,x=>`<span class="tnum">${formatLabOrderNumber(x.no)}</span>`],
  ['note','توضیح',0,x=>{const d=x.data||{};return `<div class="l6note">${escapeHtmlOrBlank(d.txt||d.note||'')}</div>`}],
  ['created','ثبت در سایت',0,x=>escapeHtmlOrBlank(formatJalaliDateTime(x.created))],
  ['last','آخرین مرحله‌ی انجام‌شده',0,x=>x.lastAt?`${escapeHtmlOrBlank(formatJalaliDateTime(x.lastAt))}<div class="meta">${escapeHtmlOrBlank(x.lastDept)}</div>`:'—'],
  ['time','مدت',0,x=>{const dd=Math.max(0,Math.round((Date.now()-Date.parse(x.created))/864e5));return fa(dd)+' روز از ورود'}],
  ['file','شماره پرونده',0,x=>escapeHtmlOrBlank(faD((x.data||{}).file||''))||'—'],
  ['sys','سیستم ایمپلنت',0,x=>escapeHtmlOrBlank((x.data||{}).sys||'—')],
  ['act','کارها',1,x=>`<div class="acts"><button type="button" class="btn sm ghost" data-l6menu="${escapeHtmlOrBlank(x.id)}" aria-label="عملیات">☰</button><button type="button" class="btn sm ghost" data-l4open="${escapeHtmlOrBlank(x.id)}">مشاهده</button></div>`]];
const listVisibleOrderColumns=()=>{const p=accessLabPreference('cols');return L6C.filter(c=>p&&p[c[0]]!==undefined?p[c[0]]:c[2])};
function labColumnPickerHTML(){const p=accessLabPreference('cols')||{};return `<details class="l6cc"><summary class="btn sm ghost">ستون‌ها</summary><div class="l6msb">${L6C.map(c=>`<label><input type="checkbox" data-l6col="${c[0]}"${(p[c[0]]!==undefined?p[c[0]]:c[2])?' checked':''}> ${escapeHtmlOrBlank(c[1])}</label>`).join('')}</div></details>`}
__onReady(()=>{document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.l6col){const p=accessLabPreference('cols')||{};p[t.dataset.l6col]=t.checked;accessLabPreference('cols',p);const v=L5.sec.slice(2),F=L5.list[v];const box=$('l5ol');if(box&&F&&F.items)box.innerHTML=labOrdersTableHTML(F.items,v)+(F.items.length<F.total?`<div class="acts"><button type="button" class="btn sm ghost" id="l5more">بیشتر (${fa(F.total-F.items.length)})</button></div>`:'')}});});
async function loadLabFilterOptions(){if(L6.opts)return L6.opts;try{L6.opts=await api('lab5',{op:'opts'})}catch(e){L6.opts={docs:[],shades:[]}}return L6.opts}
function labOrdersFilterHTML(F){const D=L2.defs||{},O=L6.opts||{},A=((L5.boot||{}).accts||[]);
  const colors=[...new Set((O.shades||[]).concat(((D.colors||[]).map(c=>c.name||c)).filter(Boolean)))];const open=matchMedia('(min-width:700px)').matches||F.open;
  return `<details class="l6fp" id="l6fp"${open?' open':''}><summary>فیلترها${F.n?` <span class="l5c">${fa(F.n)}</span>`:''}</summary><div class="l6fg">
    ${labMultiSelectHTML('l6fa','پزشک (طرف حساب)',A.map(a=>[a.id,a.name]),F.accts)}${labMultiSelectHTML('l6fd','درخواست کننده',(O.docs||[]).map(d=>[d,d]),F.docs)}${labMultiSelectHTML('l6fw','نوع کار',(D.wts||[]).filter(w=>w.active).map(w=>[w.id,w.name]),F.wts)}
    <label class="f">دپارتمان<select id="l6fdep"><option value="">همه</option>${(D.depts||[]).filter(d=>d.active).map(d=>`<option value="${d.id}"${String(d.id)===String(F.dept||'')?' selected':''}>${escapeHtmlOrBlank(d.name)}</option>`).join('')}</select></label>
    <label class="f">از تاریخ<input id="l6ff" inputmode="numeric" placeholder="۱۴۰۵/۰۸/۰۱" value="${escapeHtmlOrBlank(formatJalaliDayOrBlank(F.from))}"></label><label class="f">تا تاریخ<input id="l6ft" inputmode="numeric" value="${escapeHtmlOrBlank(formatJalaliDayOrBlank(F.to))}"></label>
    <label class="f">بر اساس<select id="l6fdm"><option value="">تاریخ ورود به لابراتوار</option><option value="end"${F.dm==='end'?' selected':''}>تاریخ اتمام کار</option></select></label>
    <label class="f">از تاریخ آخرین دپارتمان<input id="l6flf" inputmode="numeric" value="${escapeHtmlOrBlank(formatJalaliDayOrBlank(F.lfrom))}"></label><label class="f">تا تاریخ آخرین دپارتمان<input id="l6flt" inputmode="numeric" value="${escapeHtmlOrBlank(formatJalaliDayOrBlank(F.lto))}"></label>
    ${labMultiSelectHTML('l6fc','رنگ',colors.map(c=>[c,c]),F.colors)}<label class="f">نام بیمار<input id="l6fn" value="${escapeHtmlOrBlank(F.name||'')}"></label><label class="f">عنوان / جست‌وجو<input id="l6fq" type="search" value="${escapeHtmlOrBlank(F.q||'')}"></label>
    <label class="f">شماره سفارش<input id="l6fno" inputmode="numeric" value="${escapeHtmlOrBlank(F.no||'')}"></label><label class="f">شماره جعبه<input id="l6fbox" inputmode="numeric" value="${escapeHtmlOrBlank(F.box||'')}"></label><label class="f">شماره پرونده<input id="l6ffile" value="${escapeHtmlOrBlank(F.file||'')}"></label>
    <label class="f">وضعیت سفارش<select id="l6fst">${L6ST.map(([v,l])=>`<option value="${v}"${v===(F.stat||'')?' selected':''}>${l}</option>`).join('')}</select></label>
    ${labMultiSelectHTML('l6fs','کارمند',(D.staff||[]).filter(s=>s.active).map(s=>[s.id,s.name]),F.staff)}</div>
    <div class="acts l6fa"><button type="button" class="btn sm main" id="l5go">فیلتر</button><button type="button" class="btn sm ghost" id="l6clr">پاک کردن</button><button type="button" class="btn sm ghost" id="l6prt">پرینت</button><button type="button" class="btn sm ghost" id="l5xl">اکسل</button>${labColumnPickerHTML()}</div></details>`}
function readLabOrdersFilter(F){const v=id=>(($(id)||{}).value||'').trim();F.accts=readCheckedFilterValues('l6fa');F.docs=readCheckedFilterValues('l6fd');F.wts=readCheckedFilterValues('l6fw');F.colors=readCheckedFilterValues('l6fc');F.staff=readCheckedFilterValues('l6fs');F.dept=v('l6fdep');F.from=parseJalaliDate(v('l6ff'))||'';F.to=parseJalaliDate(v('l6ft'))||'';F.dm=v('l6fdm');
  F.lfrom=parseJalaliDate(v('l6flf'))||'';F.lto=parseJalaliDate(v('l6flt'))||'';F.name=v('l6fn');F.q=v('l6fq');F.no=toEn(v('l6fno'));F.box=toEn(v('l6fbox'));F.file=toEn(v('l6ffile'));F.stat=v('l6fst');
  F.n=['accts','docs','wts','colors','staff'].reduce((s,k)=>s+(F[k].length?1:0),0)+['dept','from','to','lfrom','lto','name','q','no','box','file','stat'].reduce((s,k)=>s+(F[k]?1:0),0)}

function printLabHtml(title,html,extraCss){const w=window.open('','_blank');if(!w)return alertMsg('پنجره‌ی چاپ باز نشد؛ اجازه‌ی پاپ‌آپ را بدهید.');
  w.document.write(`<html dir="rtl"><head><meta charset="utf-8"><title>${escapeHtmlOrBlank(title)}</title><style>body{font-family:Vazirmatn,Tahoma,sans-serif;padding:18px;font-size:12px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #999;padding:4px;vertical-align:top}button,.acts,input[type=checkbox],details{display:none!important}.l6x{display:inline-flex;gap:4px;align-items:center}.l6xg{display:inline-grid;grid-template-columns:auto auto;border:1px solid #333}.l6xg i{font-style:normal;padding:0 3px;min-width:14px;font-size:10px}.l6xg i:nth-child(1),.l6xg i:nth-child(3){border-left:1px solid #333}.l6xg i:nth-child(1),.l6xg i:nth-child(2){border-bottom:1px solid #333}input{border:0;font:inherit;width:auto}${extraCss||''}</style></head><body><h2>${escapeHtmlOrBlank(title)}</h2>${html}</body></html>`);w.document.close();setTimeout(()=>w.print(),350)}
