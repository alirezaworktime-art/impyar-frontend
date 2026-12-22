/* ---------- oc1: «سایر کلینیک‌ها» — the surgeon's work at other clinics (own books in rial; login «oclin», the accountant sees the same view) ---------- */
ROLE_LBL.oclin='سایر کلینیک‌ها';
try{Object.assign(TI,{add:TI.new,rep:TI.dash,pay:TI.chq,cl:TI.set,oc:'M3 21h18M5 21V8l7-5 7 5v13M10 21v-5h4v5M9 11h6'})}catch(e){}
const OC={seg:'add',d:null,busy:false,per:'m0',from:'',to:'',cl:'all',f:null,p:null,edit:{}};
const ocR=n=>fa(Math.round(Number(n)||0))+' ریال';
const ocN=v=>{const s=toEn(String(v??'')).replace(/[,\s٬،]/g,'');if(s==='')return 0;const n=Number(s);return Number.isFinite(n)?Math.round(n):NaN};
const ocCl=id=>((OC.d&&OC.d.clinics)||[]).find(c=>c.id===id)||{name:'—',svc:[]};
const ocMine=()=>{const d=OC.d;if(!d)return [];const act=d.clinics.filter(c=>c.active);return d.sel&&d.sel.length?act.filter(c=>d.sel.includes(c.id)):act};
const ocItemsTxt=it=>(it||[]).map(x=>`${x.n}${x.q>1?' ×'+fa(x.q):''}`).join('، ');
const ocNewId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function ocRange(per){const td=tDay();if(per==='d0')return [td,td];if(per==='d1'){const y=dAdd(td,-1);return [y,y]}if(per==='m0')return [jMonth(td)[0],td];
  if(per==='m1'){const f=jMonth(td)[0],p=jMonth(dAdd(f,-1));return [p[0],p[1]]}if(per==='m3'){let f=jMonth(td)[0];for(let i=0;i<2;i++)f=jMonth(dAdd(f,-1))[0];return [f,td]}
  if(per==='y0'){const P=jParts(td);const s=j2g(P[0],1,1);return [`${s[0]}-${String(s[1]).padStart(2,'0')}-${String(s[2]).padStart(2,'0')}`,td]}return [OC.from||jMonth(td)[0],OC.to||td]}
async function ocLoad(){if(OC.busy)return;OC.busy=true;const [f,t]=OC.seg==='rep'||OC.seg==='pay'?ocRange(OC.per):ocRange('m0');
  try{const j=await api('oc',{op:'load',from:f,to:t});OC.d=j;OC.from=j.from;OC.to=j.to;OC.at=Date.now();OC.key=f+'|'+t}catch(e){toast(e.message,1)}finally{OC.busy=false}ocRender();try{renderTiles()}catch(e){}}
TILES.oclin=()=>{const d=OC.d,td=tDay(),tw=d?d.works.filter(w=>w.day===td):[],soon=d?d.chq.filter(c=>c.due<=dAdd(td,7)).length:0;return [
  {k:'add',c:'surg',l:'ثبت کار',s:tw.length?`امروز ${fa(tw.length)} بیمار · ${fa(tw.reduce((a,w)=>a+w.amount,0)/1e6)} میلیون ریال`:'کارهای امروز در هر کلینیک',n:tw.length,oseg:'add'},
  {k:'rep',c:'plan',l:'کارکرد و درآمد',s:'روزانه، ماهانه، ریز کارها',n:0,oseg:'rep'},
  {k:'pay',c:'fin',l:'دریافتی‌ها و چک‌ها',s:soon?`${fa(soon)} چک سررسید تا یک هفته`:'انتقال، واریز، چک، نقد',n:soon,oseg:'pay'},
  {k:'cl',c:'set',l:'کلینیک‌ها و تعرفه‌ها',s:'انتخاب کلینیک‌ها، تعرفه، مانده',n:0,oseg:'cl'}]};
(function(){const _a=TILES.accountant;TILES.accountant=()=>{const L=_a(),i=L.findIndex(t=>t.k==='arch');L.splice(i<0?L.length:i,0,{k:'oc',c:'surg',l:'سایر کلینیک‌ها',s:'کارکرد و دریافتی پزشک در کلینیک‌های دیگر',n:0,oseg:'rep'});return L}})();


function ocSegBar__0(){if(ROLE!=='accountant')return '';return `<div class="seg oc-seg" role="tablist">${[['rep','کارکرد و درآمد'],['pay','دریافتی‌ها و چک‌ها'],['add','ثبت کار'],['cl','کلینیک‌ها و تعرفه‌ها']].map(([k,l])=>`<button type="button" data-ocseg="${k}" aria-pressed="${OC.seg===k}">${l}</button>`).join('')}</div>`}
/* ocSegBar layer 1 (was js/core/001-perf1.js) */
function ocSegBar() { if (ROLE !== 'accountant' && ROLE !== 'oclin') return ocSegBar__0.apply(this, arguments); const segs = ROLE === 'accountant' ? [['rep', 'کارکرد و درآمد'], ['pay', 'دریافتی‌ها و چک‌ها'], ['add', 'ثبت کار'], ['tr', 'درمان بیمار'], ['cl', 'کلینیک‌ها و تعرفه‌ها']] : [['add', 'ثبت کار'], ['tr', 'درمان بیمار'], ['rep', 'کارکرد و درآمد'], ['pay', 'دریافتی‌ها و چک‌ها'], ['cl', 'کلینیک‌ها و تعرفه‌ها']]; return `<div class="seg oc-seg" role="tablist">${segs.map(([k, l]) => `<button type="button" data-ocseg="${k}" aria-pressed="${OC.seg === k}">${l}</button>`).join('')}</div>` }
function ocRender__0(){const el=$('ocRoot');if(!el||$('viewOc').hidden)return;const d=OC.d;
  if(!d){el.innerHTML=ocSegBar()+'<div class="card"><p class="note">در حال بارگذاری…</p></div>';return}
  if(ROLE==='oclin'&&(!d.sel||!d.sel.length)){el.innerHTML=ocPickHTML(true);return}
  const H={add:ocAddHTML,rep:ocRepHTML,pay:ocPayHTML,cl:ocClHTML}[OC.seg]||ocAddHTML;el.innerHTML=ocSegBar()+H();if(OC.seg==='add')ocSum()}
/* ocRender layer 1 (was js/core/001-perf1.js) */
function ocRender__1() { const el = $('ocRoot'); if (!el || $('viewOc').hidden) return; const d = OC.d; if (!d || OC.seg !== 'tr' || (ROLE === 'oclin' && (!d.sel || !d.sel.length))) return ocRender__0.apply(this, arguments); el.innerHTML = ocSegBar() + oc2HTML(); oc2Post() }
/* ocRender layer 2 (was js/core/001-perf1.js) */
function ocRender__2() { const r = ocRender__1.apply(this, arguments); try { if (OC.seg === 'cl') oc2FixRows() } catch (e) { } return r }
/* ocRender layer 3 (was js/other-clinics/009-oc3.js) */
function ocRender__3() { if (OC3.f && (!OC2.pat || OC.seg !== 'tr')) oc3Unmount(); return ocRender__2.apply(this, arguments) }
/* ocRender layer 4 (was js/other-clinics/009-oc3.js) */
function ocRender() { const r = ocRender__3.apply(this, arguments); try { if (OC.seg === 'cl') oc3SecSel() } catch (e) { } return r }
function ocPickHTML(first){const d=OC.d,sel=new Set(d.sel||[]);return `<div class="card oc-pick"><h2>${first?'به بخش «سایر کلینیک‌ها» خوش آمدید':'کلینیک‌های من'}</h2>
  <p class="note">کلینیک‌هایی را که در آن‌ها کار می‌کنید انتخاب کنید. موقع ثبت کار فقط همین‌ها نشان داده می‌شوند و تعرفه‌ی هر کلینیک خودکار حساب می‌شود. بعداً از «کلینیک‌ها و تعرفه‌ها» عوض می‌شود.</p>
  <div class="oc-cards">${d.clinics.filter(c=>c.active).map(c=>`<button type="button" class="oc-cc" data-ocpick="${esc(c.id)}" aria-pressed="${sel.has(c.id)||(first&&!d.sel)}"><b>${esc(c.name)}</b><small>${c.svc.some(s=>s.p)?fa(c.svc.filter(s=>s.p).length)+' خدمت با تعرفه':'تعرفه هنوز ثبت نشده'}</small></button>`).join('')}</div>
  <div class="btns"><button class="btn" type="button" id="ocPickSave">${first?'ادامه':'ذخیره‌ی انتخاب'}</button></div><div class="msg" id="ocPickMsg"></div></div>`}
