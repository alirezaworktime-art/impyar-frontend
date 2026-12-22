/* ---------- inventory (انبار) ---------- */
const INV={ver:'',items:[],moves:[],usage:[],loaded:false,seg:'fix',low:false,busy:false,cur:null,kind:'fix',mvType:'in'};
const INV_SUG=['پودر استخوان','ممبران','نخ بخیه','تگ','کیت CGF','کارپول بی‌حسی','تیغ بیستوری','سرنگ','گاز استریل','اباتمنت'];
const KLBL={fix:'فیکسچر',heal:'هیلینگ',cover:'کاور',other:'مواد مصرفی'};
const invCanEdit=()=>ROLE==='inventory';
const invNote=t=>esc(t||'').replace(/دندان (UR|UL|LR|LL)(\d)/g,(m,q,n)=>'دندان '+toothTxt([q+n]));
const normalizeImplantSize=v=>{const t=toEn(v).trim().replace(/[\/٫,]/g,'.');const f=parseFloat(t);return isFinite(f)&&/^[\d.]+$/.test(t)?String(f):t.toLowerCase().replace(/[×*]/g,'x').replace(/\s/g,'')};
const sysKey=(b,s)=>String(b||'').trim().toLowerCase()+'|'+String(s||'').trim().toLowerCase();
/* settings catalog merged by brand + system (a system may span several rows, e.g. JD Plus Ø6 has an extra 6 mm length); dl = lengths of each diameter */
let CATM_SRC=null,CATM_V=[];
function mergedImplantCatalog(){const c=SET.catalog||[];if(c===CATM_SRC)return CATM_V;const m=new Map(),srt=a=>a.sort((x,y)=>parseFloat(x)-parseFloat(y)||String(x).localeCompare(y)),put=(a,v)=>{if(!a.includes(v))a.push(v)};
  c.forEach(x=>{const k=sysKey(x.b,x.sys);let o=m.get(k);if(!o){o={g:x.g,b:x.b,sys:x.sys,d:[],l:[],h:[],dl:{}};m.set(k,o)}
    (x.d||[]).forEach(d=>{put(o.d,d);const L=o.dl[d]=o.dl[d]||[];(x.l||[]).forEach(l=>put(L,l))});(x.l||[]).forEach(l=>put(o.l,l));(x.h||[]).forEach(h=>put(o.h,h))});
  CATM_V=[...m.values()].map(o=>{srt(o.d);srt(o.l);Object.values(o.dl).forEach(srt);return o});CATM_SRC=c;return CATM_V}
const catLens=(c,d)=>c?((d&&c.dl[d])||c.l):null;
function stockItemState(i){const q=Number(i.qty)||0,mn=Number(i.min)||0;return q<0?'neg':q===0?'out':(mn&&q<=mn)?'low':'ok'}
function stockItemLabel(i){if(!i)return '';if(i.kind==='other'||i.kind==='gen')return i.name;const bs=[i.b,i.sys].filter(Boolean).join(' ');
  return i.kind==='fix'?`${bs}، Ø${i.d} × ${i.l}`:`${KLBL[i.kind]} ${bs}، ${i.d}`}
function stockUsageByItem(){const m={};(INV.usage||[]).forEach(u=>m[u.item]=Number(u.n)||0);return m}
async function pollInventory(force){if(!ROLE||INV.busy||!CF_ON)return;if(!force&&document.hidden)return;INV.busy=true;
  try{const j=await api('invGet',{ver:force?'':INV.ver},{prio:'poll'});showInventoryLive(true);if(j&&!j.same&&j.items){Object.assign(INV,{ver:j.ver,items:j.items,moves:j.moves||[],usage:j.usage||[],sups:j.sups||[],price:!!j.price,loaded:true});renderInventoryPage();if(INV.cur)refreshStockItemSheet()}}
  catch(e){if(e.message!=='aborted')showInventoryLive(false)}finally{INV.busy=false}}
function showInventoryLive(ok){const el=$('iLive');if(!el)return;el.classList.toggle('off',!ok);el.textContent=ok?'زنده':'اتصال قطع است؛ دوباره تلاش می‌شود…'}
function renderInventoryBadge(){const n=INV.items.filter(i=>{const s=stockItemState(i);return s==='low'||s==='out'||s==='neg'}).filter(i=>Number(i.min)||Number(i.qty)<0).length;const b=$('invBadge');b.hidden=!n||!['inventory','consultant','manager'].includes(ROLE);b.textContent=fa(n)}
function inventoryImplantSystems(){const map=new Map();const add=(M,v)=>{const k=normalizeImplantSize(v);if(k&&!M.has(k))M.set(k,toEn(v).trim())};
  (SET.catalog||[]).forEach(c=>{const k=sysKey(c.b,c.sys);if(!map.has(k))map.set(k,{b:c.b,sys:c.sys,d:new Map(),l:new Map(),items:{},ok:new Set()});const s=map.get(k);(c.d||[]).forEach(v=>add(s.d,v));(c.l||[]).forEach(v=>add(s.l,v));(c.d||[]).forEach(d=>(c.l||[]).forEach(l=>s.ok.add(normalizeImplantSize(d)+'x'+normalizeImplantSize(l))))});
  INV.items.filter(i=>i.kind==='fix').forEach(i=>{const k=sysKey(i.b,i.sys);if(!map.has(k))map.set(k,{b:i.b,sys:i.sys,d:new Map(),l:new Map(),items:{}});const s=map.get(k);add(s.d,i.d);add(s.l,i.l);s.items[normalizeImplantSize(i.d)+'x'+normalizeImplantSize(i.l)]=i});
  const srt=M=>[...M.values()].sort((x,y)=>parseFloat(x)-parseFloat(y)||String(x).localeCompare(y));
  return [...map.values()].map(s=>({...s,d:srt(s.d),l:srt(s.l)}))}
function renderInventoryPage(){if($('viewInv').hidden&&ROLE!=='inventory'){renderInventoryBadge();return}renderInventoryBadge();updateInventorySegments();
  const U=stockUsageByItem(),it=INV.items;
  const fixQ=it.filter(i=>i.kind==='fix').reduce((a,i)=>a+Math.max(0,Number(i.qty)||0),0);
  const low=it.filter(i=>stockItemState(i)==='low').length,out=it.filter(i=>(stockItemState(i)==='out'&&Number(i.min))||stockItemState(i)==='neg').length;
  const used=Object.values(U).reduce((a,n)=>a+n,0);
  $('invKpis').innerHTML=`<div class="kpi"><b>${fa(fixQ)}</b><span>فیکسچر در انبار</span></div>
    <button type="button" class="kpi low" data-ikpi="low" aria-pressed="${INV.low}"><b>${fa(low)}</b><span>رو به اتمام</span></button>
    <button type="button" class="kpi out" data-ikpi="low" aria-pressed="${INV.low}"><b>${fa(out)}</b><span>تمام‌شده</span></button>
    <div class="kpi"><b>${fa(used)}</b><span>مصرف ۳۰ روز اخیر</span></div>${INV.price?`<div class="kpi"><b>${fa(it.reduce((a,i)=>a+(i.avg!=null?Math.round(i.avg*Math.max(0,(Number(i.qty)||0)-(Number(i.cq)||0))):0),0))}</b><span>ارزش انبار (تومان)</span></div>`:''}`;
  document.querySelectorAll('[data-iseg]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.iseg===INV.seg));$('invLow').setAttribute('aria-pressed',INV.low);
  $('invTools').hidden=INV.seg==='log'||!!INV3S[INV.seg];$('invAdd').hidden=!invCanEdit()||$('viewInv').hidden;
  const q=toEn($('invQ').value.trim()).toLowerCase(),match=s=>!q||toEn(s).toLowerCase().includes(q);
  const B=$('invBody');
  if(!INV.loaded){B.innerHTML='<div class="empty">در حال بارگذاری انبار…</div>';return}
  if(INV3S[INV.seg]){renderInventoryExtraTab(B);return}if(['rep','cnt','po','ifin','icat'].includes(INV.seg)){renderInventoryView(B);return}
  if(INV.seg==='fix'){const sys=inventoryImplantSystems().filter(s=>match(s.b+' '+s.sys));
    if(!sys.length){B.innerHTML=`<div class="empty">${q?'نتیجه‌ای پیدا نشد.':'هنوز فیکسچری ثبت نشده.'+(invCanEdit()?' با «ورود کالا» اولین فیکسچرها را وارد کنید.':'')}${!(SET.catalog||[]).length?'<br>برای دیدن جدول کامل سایزها، برندها و سایزها را در «تنظیمات» وارد کنید.':''}</div>`;return}
    const top=it.filter(i=>U[i.id]).sort((a,b)=>U[b.id]-U[a.id]).slice(0,8),mx=top.length?U[top[0].id]:1;
    B.innerHTML=sys.map(s=>{const tot=Object.values(s.items).reduce((a,i)=>a+(Number(i.qty)||0),0);
      let rows=s.d.map(d=>{const cells=s.l.map(l=>{const i=s.items[normalizeImplantSize(d)+'x'+normalizeImplantSize(l)];if(!i&&s.ok&&s.ok.size&&!s.ok.has(normalizeImplantSize(d)+'x'+normalizeImplantSize(l)))return '<td></td>';if(INV.low&&!(i&&['low','out','neg'].includes(stockItemState(i))))return `<td><span class="cell none" aria-hidden="true"></span></td>`;
        const st=i?stockItemState(i):'none';return `<td><button type="button" class="cell ${st}" data-icell="${esc(s.b)}|${esc(s.sys)}|${esc(d)}|${esc(l)}" title="Ø${esc(d)} × ${esc(l)}">${i?fa(Number(i.qty)||0):'·'}</button></td>`}).join('');
        return `<tr><th class="r">Ø${esc(d)}</th>${cells}</tr>`}).join('');
      return `<section class="sys"><div class="sys-h"><div><b>${esc(s.b)}</b> <small>${esc(s.sys||'')}</small></div><span class="tot">${fa(tot)} عدد</span></div>
        <div class="mx"><table><thead><tr><th title="قطر / طول">Ø \\ L</th>${s.l.map(l=>`<th class="c">${esc(l)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></section>`}).join('')+
      `<div class="mxlegend"><span><i style="background:var(--ok-soft);border:1px solid var(--ok)"></i>موجود</span><span><i style="background:var(--warn-soft);border:1px solid var(--warn)"></i>رو به اتمام (کمتر از حداقل)</span><span><i style="background:var(--bad-soft);border:1px solid var(--bad)"></i>تمام شده</span><span>ردیف‌ها قطر و ستون‌ها طول فیکسچر (mm)</span></div>`+
      (top.length?`<section class="sys"><div class="sys-h"><b>پرمصرف‌ترین‌ها در ۳۰ روز اخیر</b></div><div class="usage">${top.map(i=>`<div class="ubar"><span>${esc(stockItemLabel(i))}</span><i style="width:${Math.max(4,U[i.id]/mx*100)}%"></i><b>${fa(U[i.id])}</b></div>`).join('')}</div></section>`:'');
    return}
  if(INV.seg==='acc'){const list=it.filter(i=>i.kind!=='fix'&&match(stockItemLabel(i))&&(!INV.low||['low','out','neg'].includes(stockItemState(i))));
    const grp=[['heal','هیلینگ و کاور',x=>x.kind==='heal'||x.kind==='cover'],['other','مواد مصرفی',x=>x.kind==='other']];
    const html=grp.map(([k,t,f])=>{const g=list.filter(f).sort((a,b)=>stockItemLabel(a).localeCompare(stockItemLabel(b),'fa'));if(!g.length)return '';
      return `<section class="sys"><div class="sys-h"><b>${t}</b><span class="tot">${fa(g.length)} قلم</span></div>${g.map(i=>{const st=stockItemState(i);
        return `<button type="button" class="irow" data-iitem="${esc(i.id)}"><span class="nm"><b>${esc(stockItemLabel(i))}</b><small>${Number(i.min)?'حداقل موجودی '+fa(i.min):'حداقل موجودی تعیین نشده'}${U[i.id]?'، مصرف ۳۰ روز: '+fa(U[i.id]):''}${INV.price&&i.avg!=null?'، میانگین بها: '+fa(i.avg)+' تومان':''}</small></span><span class="qty ${st==='neg'?'out':st}">${fa(Number(i.qty)||0)}<small>${esc(i.unit||'عدد')}</small></span></button>`}).join('')}</section>`}).join('');
    B.innerHTML=html||`<div class="empty">${q||INV.low?'موردی پیدا نشد.':'هنوز قلمی ثبت نشده.'+(invCanEdit()?' با «ورود کالا» هیلینگ، کاور یا مواد مصرفی را اضافه کنید.':'')}</div>`;return}
  const byId=Object.fromEntries(it.map(i=>[i.id,i]));
  B.innerHTML=INV.moves.length?`<section class="sys">${INV.moves.slice(0,200).map(m=>{const i=byId[m.item],d=Number(m.delta)||0;
    const ic=m.type==='in'?['in','+']:m.type==='adj'?['adj','≈']:m.type==='use'?['use','−']:['out','−'];
    const what=(I2T[m.type]||'خروج')+(INV.price&&m.type==='in'&&m.price!=null?' · '+fa(m.price)+' تومان':'')+(INV.price&&m.sup?' · '+getSupplierName(m.sup):'')+(INV.price&&m.inv?' · فاکتور '+m.inv:'');
    return `<div class="mv"><span class="ic ${ic[0]}">${ic[1]}</span><div><b>${esc(stockItemLabel(i)||'قلم حذف‌شده')}</b><small>${what}${m.refName?'، '+esc(m.refName):''}${m.note?'، '+invNote(m.note):''}${m.by?'، '+esc(m.by):''}</small><small>${esc(stockMoveTime(m.at))}، موجودی بعد: ${fa(Number(m.qty)||0)}</small></div><span class="d ${d>0?'p':'m'}">${d>0?'+':'−'}${fa(Math.abs(d))}</span></div>`}).join('')}</section>`
    :'<div class="empty">هنوز ورود یا خروجی ثبت نشده.</div>'}
function stockMoveTime(iso){try{const d=new Date(iso);return d.toLocaleDateString('fa-IR-u-ca-persian',{month:'long',day:'numeric'})+' ساعت '+d.toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
