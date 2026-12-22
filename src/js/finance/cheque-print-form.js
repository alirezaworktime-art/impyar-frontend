/* cheque printing */
function numberToPersianWords(n){n=Math.floor(Math.abs(+n||0));if(!n)return 'صفر';const O=['','یک','دو','سه','چهار','پنج','شش','هفت','هشت','نه'],T=['ده','یازده','دوازده','سیزده','چهارده','پانزده','شانزده','هفده','هجده','نوزده'],D=['','','بیست','سی','چهل','پنجاه','شصت','هفتاد','هشتاد','نود'],H=['','یکصد','دویست','سیصد','چهارصد','پانصد','ششصد','هفتصد','هشتصد','نهصد'],S=['','هزار','میلیون','میلیارد','هزار میلیارد'];
  const three=x=>{const h=Math.floor(x/100),r=x%100,p=[];if(h)p.push(H[h]);if(r>=10&&r<20)p.push(T[r-10]);else{const d=Math.floor(r/10),o=r%10;if(d)p.push(D[d]);if(o)p.push(O[o])}return p.join(' و ')};
  const parts=[];let i=0;while(n>0){const c=n%1000;if(c)parts.unshift(three(c)+(S[i]?' '+S[i]:''));n=Math.floor(n/1000);i++}return parts.join(' و ')}
function ordinalToPersianWords(n){const w=numberToPersianWords(n);return n===1?'یکم':w.endsWith('سه')?w.slice(0,-2)+'سوم':w.endsWith('سی')?w+'‌ام':w+'م'}
function jalaliDateInWords(iso){const p=toEn(jDay(iso)).split('/').map(Number);return `${ordinalToPersianWords(p[2])} ${JMN[p[1]-1]} ${numberToPersianWords(p[0])}`}
const CPS={get(k,d){try{const v=localStorage.getItem('implantChq_'+k);return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('implantChq_'+k,v)}catch(e){}}};
let CP={unit:'r'};
function openChequePrintForm(o={}){CP=Object.assign({unit:CPS.get('unit','r')},o);$('cp_to').value=o.to||CPS.get('to',SET.clinic||'');$('cp_nid').value=CPS.get('nid','');$('cp_amt').value=o.amount?fa(o.amount):'';$('cp_day').value=o.due?jDay(o.due):'';$('cp_for').value=o.for||'';
  $('cp_dx').value=CPS.get('dx','0');$('cp_dy').value=CPS.get('dy','0');$('cpMsg').textContent='';updateChequePrintHints();$('cpSheet').hidden=false}
function updateChequePrintHints(){const a=parseInt(toEn($('cp_amt').value).replace(/[^\d]/g,''),10)||0,u=CP.unit||'r',v=u==='r'?a*10:a;
  $('cp_amtH').textContent=a?`روی چک: ${numberToPersianWords(v)} ${u==='r'?'ریال':'تومان'}`:'';const iso=parseJalaliDate($('cp_day').value.trim());$('cp_dayH').textContent=iso?jalaliDateInWords(iso):'';
  document.querySelectorAll('[data-cpu]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cpu===u))}
function printHtmlDocument(html){const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0;left:-9999px';document.body.appendChild(f);const d=f.contentDocument;d.open();d.write(html);d.close();
  setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){alertMsg('چاپ در این دستگاه پشتیبانی نمی‌شود؛ از کامپیوتر چاپ کنید.')}setTimeout(()=>f.remove(),60000)},400)}
/* printChequeForm: earlier versions replaced by the layer below (dead at run time), folded away */
/* printChequeForm layer 1 (was js/consultant/055-m7.js) */
function printChequeForm() { const o = readChequePrintForm(false); if (!o) return; printHtmlDocument(clinicChequePrintHtml(o, false)); const m = $('cpMsg'); m.className = 'msg ok'; m.textContent = 'به پرینتر فرستاده شد. در پنجره‌ی چاپ اندازه را «۱۰۰٪ / Actual size» بگذارید.' }
function printChequeReceipt(){if(!PF||!PF.j)return;const r=fromDoc(PF.id,PF.j.data||{}),h=r.h||{},C=(PF.j.pays||[]).filter(p=>p.kind==='chq').sort((a,b)=>(a.due||'').localeCompare(b.due||'')),tot=C.reduce((x,p)=>x+(Number(p.amount)||0),0);
  if(!C.length){alertMsg('چکی برای این بیمار ثبت نشده.');return}const E=x=>esc(String(x??''));
  printHtmlDocument(`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>رسید چک‌ها</title><style>@page{size:A5;margin:12mm}body{font-family:Vazirmatn,Tahoma,sans-serif;font-size:10.5pt;color:#000}h1{font-size:14pt;margin:0 0 2mm;text-align:center}.sub{text-align:center;margin:0 0 6mm;color:#333}table{width:100%;border-collapse:collapse;margin:4mm 0}th,td{border:1px solid #555;padding:2mm;text-align:center}th{background:#eee}.tot{font-weight:700}.sig{display:flex;justify-content:space-between;margin-top:16mm}.sig div{width:45%;border-top:1px solid #000;padding-top:2mm;text-align:center}</style></head><body>
<h1>${E(SET.clinic||'کلینیک')}</h1><p class="sub">رسید دریافت چک — تاریخ ${E(faD(toEn(jDay(tDay()))))}</p>
<p>بیمار: <b>${E(h.name||'')}</b>${h.nid?' — کد ملی '+E(faD(h.nid)):''}${h.phone?' — موبایل '+E(faD(h.phone)):''}</p>
<table><thead><tr><th>ردیف</th><th>شماره چک</th><th>بانک</th><th>سررسید</th><th>مبلغ (تومان)</th><th>وضعیت</th></tr></thead><tbody>${C.map((p,i)=>`<tr><td>${fa(i+1)}</td><td>${E(faD(p.no||'—'))}</td><td>${E(p.bank||'—')}</td><td>${E(faD(toEn(jDay(p.due))))}</td><td>${fa(p.amount)}</td><td>${E((PAY_ST[p.st]||['',p.st||''])[1])}</td></tr>`).join('')}
<tr class="tot"><td colspan="4">جمع (${fa(C.length)} چک)</td><td colspan="2">${fa(tot)}</td></tr></tbody></table>
<p>جمع به حروف: <b>${E(numberToPersianWords(tot))} تومان</b></p><div class="sig"><div>امضای بیمار</div><div>امضای مشاور / کلینیک</div></div></body></html>`)}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.id==='cpOpen'){openChequePrintForm();return}
  if(t.dataset.chqp!==undefined){const id=t.dataset.chqp,P=[...QCHQ,...((PF&&PF.j&&PF.j.pays)||[])].find(x=>x.id===id);let nm='';try{nm=P&&P.name||(PF?fromDoc(PF.id,PF.j.data||{}).h.name:'')}catch(x){}openChequePrintForm(P?{amount:P.amount,due:P.due,for:nm?'طرح درمان '+nm:''}:{for:nm?'طرح درمان '+nm:''});return}
  if(t.hasAttribute('data-chqr')){printChequeReceipt();return}
  if(t.dataset.cpu){CP.unit=t.dataset.cpu;updateChequePrintHints();return}
  if(t.id==='cpGo'){printChequeForm();return}
  if(t.id==='cpClose'){$('cpSheet').hidden=true;return}});
document.addEventListener('input',e=>{if(e.target&&(e.target.id==='cp_amt'||e.target.id==='cp_day'))updateChequePrintHints()});});
