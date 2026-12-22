/* ---------- lab6 (owner, 2026-11-03): Hani parity — orders list (filters, columns, row menu), میز کار, دفتر معین with grouped invoices,
   delete / restore, multi-part orders + change process midway; work-order sheet: typed notes, brand per tooth ---------- */
var L6={bv:'tbl',bf:{},bt:'all',bp:20,bpage:0,mo:{v:'accts'},opts:null,stats:null,statsAt:0};
const l6Fdi=k=>{const m=/^([UL])([RL])([1-8])$/.exec(String(k||''));return m?String({UR:1,UL:2,LL:3,LR:4}[m[1]+m[2]])+m[3]:String(k||'')};
const l6Teeth=t=>(t||[]).map(l6Fdi).join(' ');
const l6IsT=k=>/^[UL][RL][1-8]$/.test(String(k||''));
function toothCrossHTML(t,extra){t=(t||[]).filter(l6IsT);const q={UR:[],UL:[],LR:[],LL:[]};t.forEach(k=>q[k.slice(0,2)].push(Number(k[2])));
  const c=(a,rev)=>a.sort((x,y)=>rev?y-x:x-y).join(' ');
  return `<span class="l6x" title="${esc(l6Teeth(t))}"><span class="l6xg" dir="ltr"><i>${c(q.UR,1)}</i><i>${c(q.UL)}</i><i>${c(q.LR,1)}</i><i>${c(q.LL)}</i></span><b>${fa(t.length)}</b>${extra||''}</span>`}
const l6Pref=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('l6:'+k)||'null');localStorage.setItem('l6:'+k,JSON.stringify(v))}catch(e){return null}};
const l6Esc=s=>esc(String(s??''));
/* ===== work-order sheet: typed notes next to the pen, brand per tooth ===== */
const l6BrandList=()=>{let L=[];try{L=listWorkOrderOptions('brand')||[]}catch(e){}return [...new Set(L.concat(['Straumann','Nobel Biocare','Osstem','Dentium','Megagen','Dio','Implantium','Neodent','Zimmer','BioHorizons','Hiossen','Snucone','Noris','Bego']))]};
function toothBrandsHTML(H){const b=(H.base||[]).filter(l6IsT);if(b.length<2)return '';H.tb=H.tb||{};
  return `<div class="h6tb"><label class="chk"><input type="checkbox" id="h6TbOn"${H.tbOn?' checked':''}> برند جدا برای هر دندان</label><div class="h6tbl" id="h6Tbl"${H.tbOn?'':' hidden'}>${b.map(k=>`<label><span dir="ltr">${l6Fdi(k)}</span><input data-h6tb="${k}" list="h6Brands" value="${l6Esc(H.tb[k]||'')}" placeholder="برند"></label>`).join('')}</div><datalist id="h6Brands">${l6BrandList().map(x=>`<option value="${l6Esc(x)}">`).join('')}</datalist></div>`}
function readWorkOrderExtras(H){const o={tbrand:{},txt:String((H&&H.txt)||'').trim()};if(!H)return o;const b=(H.base||[]).filter(l6IsT);
  if(H.tbOn&&b.length>1)b.forEach(k=>{const v=String((H.tb||{})[k]||'').trim();if(v)o.tbrand[k]=v});return o}


__onReady(()=>{document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='h6TbOn'&&LO&&LO.h9){LO.h9.tbOn=t.checked;const l=$('h6Tbl');if(l)l.hidden=!t.checked}},true);
document.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.h6tb&&LO&&LO.h9)(LO.h9.tb=LO.h9.tb||{})[t.dataset.h6tb]=t.value});});
/* api layer 4: folded into api (js/core/001-perf1.js) */
/* ===== side menu: deleted orders ===== */
try{L5MENU[1].items.push(['o/del','سفارشات حذف‌شده']);L5T['o/del']='سفارشات حذف‌شده';const g=L5SET.find(x=>x[1].some(f=>f[0]==='address'));if(g)g[1].push(['bank','متن حساب بانکی روی فاکتور'])}catch(e){}
