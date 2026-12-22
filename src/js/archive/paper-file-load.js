/* lines of an older paper file (arc3–arc5 sessions + fx2 visits), priced with the tariffs stored in each session */
const A6MAP={ext:'ext',imp:'imp',gbr:'gbr1',alv:'alv1',pon:'pon',surg:'tn1',sub:'sub',aox:'aox',vip:'vip',crw:'crw',ram:'ram',ovd:'ovd',fgg:'fgg',tmp:'tmp',cbct:'cbct',anes:'anes'};
function convertLegacyPaperLines(j){const d=j.data||{},a=d.arc||{},sg=j.surg||{},L=[];
  (sg.sessions||[]).filter(x=>x&&x.arc).forEach(x=>{const day=String(x.at||'').slice(0,10),S=sectionsFromDoc(x.s||{});
    SECTIONS.forEach(sec=>{const pv={s:S,brand:'ko',pay:{}};if(!rowUsed(pv,sec))return;const v=S[sec.id],doc=SOLO.includes(sec.id)?(x.by||''):((x.sa||{})[sec.id]||x.asst||x.by||'');
      const teeth=Object.keys(v.sel).filter(k=>v.sel[k]&&isTooth(k)),jc=num(v.jc.U)+num(v.jc.L);
      if(sec.id==='imp'){const G={};teeth.forEach(t=>{const m=(x.imp||{})[t]||{},g=m.b?getBrandPriceGroup(m.b):(m.g||'ko');(G[g]=G[g]||{t:[],b:m.b||''}).t.push(t)});
        Object.keys(G).forEach(g=>{const pr=num(v.bp[g])||getImplantBrandPrice(G[g].b);L.push({id:createPaperFileItemId('l'),k:'imp',day,doc,teeth:G[g].t,n:G[g].t.length,price:pr,b:G[g].b,imp:Object.fromEntries(G[g].t.map(t=>{const m=(x.imp||{})[t]||{};return [t,{d:m.d||'',l:m.l||''}]}))})});
        if(jc)L.push({id:createPaperFileItemId('l'),k:'imp',day,doc,teeth:[],n:jc,price:num(v.bp.ko)||getImplantBrandPrice(''),b:''});return}
      if(sec.id==='sin'){Object.keys(v.isel).filter(k=>v.isel[k]).forEach(k=>{const o=k[0]==='o';L.push({id:createPaperFileItemId('l'),k:o?'sino1':'sinc1',day,doc,teeth:[],n:1,price:num(v.ip[o?'o':'c'])||getTariffPrice(o?'sin_o':'sin_c')})});return}
      const S1=blankSections();S1[sec.id]=v;let amt=0;try{const T=totals({s:S1,brand:'ko',pay:{}});amt=(T.surg.ko||0)+(T.pros||0)}catch(e){}
      let n=teeth.length+jc;if(!n)n=num(v.cnt)+Object.values(v.icnt||{}).reduce((s,c)=>s+num(c),0)+Object.keys(v.isel||{}).filter(k=>v.isel[k]).length;n=Math.max(1,n);
      const k=A6MAP[sec.id]||'oth';L.push({id:createPaperFileItemId('l'),k,day,doc,teeth:A6C[k]&&A6C[k].m==='t'?teeth:[],n,price:Math.round(amt/n),txt:k==='oth'?sec.t:''})});
    if(num(x.uncN))L.push({id:createPaperFileItemId('l'),k:'unc',day,doc:x.by||'',teeth:[],n:num(x.uncN),price:A6C.unc.p()})});
  (a.visits||[]).filter(v=>v&&v.cost).forEach(v=>L.push({id:createPaperFileItemId('l'),k:'oth',day:v.day,doc:v.doc||ARC_DOC,teeth:[],n:1,price:num(v.cost),txt:v.svc||'مراجعه',note:v.teeth?'دندان '+v.teeth:''}));
  return L}
/* m43d (owner, 2026-11-17) helpers: jaw names, Essix / denture lines, jaws of a line (shared with js/plan/temporary-prosthesis-tariffs.js) */
const M43D_JW={U:'فک بالا',L:'فک پایین',B:'هر دو فک'};
const isJawPricedLine=l=>l&&(l.k==='esx'||l.k==='dnt');
const getLineJawCount=l=>l.scan==='B'?2:1;
/* m43d «مراحل پروتز»: default amount of a step; a new step follows the tariff until an amount is typed (shared with js/plan/temporary-prosthesis-tariffs.js and renderPaperFile) */
const getProsthesisStepUnits=l=>A13_TEETH[l.ty]?(l.teeth||[]).length:l.ty==='essix'?(l.scan==='B'?2:l.scan?1:0):1;
const getProsthesisStepDefaultPrice=l=>{if(!l||!l.ty||l.redo)return 0;return M43D.PRT('pr_'+l.ty)*getProsthesisStepUnits(l)};
function fillPaperProsthesisPrices(){(A6&&A6.lines||[]).forEach(l=>{if(l.k!=='pros'||l.pm||l.redo)return;const d=getProsthesisStepDefaultPrice(l);if(d>0||l.pa){l.price=d;l.pa=d}})}
/* the form state (A6) of a saved record, or of a new paper file when there is no record; older records are converted to lines without changing their total */
function buildPaperFileState(j){const d=j?j.data||{}:{},h=d.h||{},a=d.arc||{},v6=!!a.v6;
  const S={id:j?j.id:'',j,v6,legacy:!!j&&!v6,name:h.name||'',phone:h.phone||'',nid:h.nid||'',age:h.age||'',city:h.city||'',doc:h.doc||'',pfile:h.pfile||(j&&!v6?'':''),
    other:a.other||'',note:a.note||'',lines:[],disc:{c:{m:'a',v:''},d:{m:'a',v:''}},settled:!!a.settled,rem:a.rem==null?'':String(a.rem),pays:[],op:new Set(),last:{},
    open:false,type:'fix',stage:'imprw',dueJ:'',dueTouched:false,dirty:false,warn:''};
  if(v6){S.lines=(a.lines||[]).map(l=>Object.assign({},l,{teeth:[...(l.teeth||[])],imp:JSON.parse(JSON.stringify(l.imp||{})),b:(Object.values(l.imp||{})[0]||{}).b||''}));if(a.disc)S.disc=JSON.parse(JSON.stringify(a.disc))}
  else if(j){S.lines=convertLegacyPaperLines(j);const old=d.fx4c?num(a.vt):num(j.total),sum=S.lines.reduce((s,l)=>s+getLineBaseAmount(l),0);
    if(old>sum){S.lines.push({id:createPaperFileItemId('l'),k:'oth',day:S.lines.map(l=>l.day).sort()[0]||a.day||tDay(),doc:ARC_DOC,teeth:[],n:1,price:old-sum,txt:'تفاوت با جمع ثبت‌شده‌ی قبلی'});S.warn='جمع درمان‌ها با تعرفه‌های ذخیره‌شده '+fa(sum)+' بود و جمع ثبت‌شده‌ی قبلی '+fa(old)+'؛ برای این‌که مبلغ بیمار عوض نشود ردیف «تفاوت با جمع ثبت‌شده‌ی قبلی» اضافه شد. اگر لازم نیست حذفش کنید.'}
    else if(old<sum){S.disc.c={m:'a',v:String(sum-old)};S.warn='جمع درمان‌ها با تعرفه‌های ذخیره‌شده '+fa(sum)+' شد ولی جمع ثبت‌شده‌ی قبلی '+fa(old)+' است؛ اختلاف ('+fa(sum-old)+') به‌عنوان تخفیف سهم کلینیک گذاشته شد. اگر درست نیست اصلاح کنید.'}
    if(h.file&&!S.pfile)S.pfile='';}
  S.lines.forEach(l=>{l.dayJ=l.day?jDay(l.day):'';S.op.add(A6C[l.k]&&A6C[l.k].g||l.k);S.op.add(l.k)});
  S.pays=(j&&j.pays||[]).filter(p=>p.kind==='arc'&&p.st!=='del').map(p=>{const b=String(p.bank||''),m=p.meth||(b==='کارت'?'pos':b==='واریز بانکی'?'xfer':b==='چک'?'chq':'cash');
    return {id:p.id,day:timestampToDay(p.at),dayJ:jDay(timestampToDay(p.at)),amount:String(p.amount||''),meth:m,pos:p.pos||'',acct:m==='xfer'&&FIN1_ACC.includes(b)?b:'',bank:m==='chq'?b:'',no:p.no||'',due:p.due||'',dueJ:p.due?jDay(p.due):'',note:stripPreviousPaymentPrefix(p.note)}});
  /* one suture field for the paper file */
  {const SUTOF=S=>(S&&S.lines||[]).map(l=>l.sut).find(Boolean)||'';const r=S;try{r.sut=SUTOF(r)}catch(e){}}
  /* opening a file: join the per-group lines of one session (same day, doctor, suture) back into one */
  try{const out=[],by={};
  S.lines.forEach(l=>{if(l.k!=='imp'){out.push(l);return}l.imp=l.imp||{};(l.teeth||[]).forEach(t=>{const m=l.imp[t]=l.imp[t]||{};if(!m.b&&l.b)m.b=l.b});
    const key=String(l.id).replace(/-(ir|ko|it|sw|rt)$/,'')+'|'+[l.day,l.doc,l.sut||'',+l.ri||0].join('|'),G=arbGroups(l),gs=Object.keys(G).filter(Boolean);
    let base=by[key];if(!base){base=Object.assign({},l,{id:String(l.id).replace(/-(ir|ko|it|sw|rt)$/,''),teeth:[],imp:{},gp:{}});by[key]=base;out.push(base)}
    (l.teeth||[]).forEach(t=>{if(!base.teeth.includes(t)){base.teeth.push(t);base.imp[t]=l.imp[t]}});
    if(gs.length===1)base.gp[gs[0]]=num(l.price);base.n=base.teeth.length});
  S.lines=out}catch(e){}
  /* reopen restores the saved open-flag and stage; the type follows the stage */
  {const r=S;try{const a=(j&&j.data&&j.data.arc)||{};if(a.v6){if(a.open!==undefined)r.open=!!a.open;if(a.stage&&A7_ST.some(x=>x[0]===a.stage))r.stage=a.stage}r.type=A7_TYPE[r.stage]||'fix'}catch(e){}}
  /* surgical guide / clinic discount on opening */
  try { const a = ((j || {}).data || {}).arc || {}; if (a.gd && typeof a.gd === 'object') S.gd = { m: a.gd.m === 'p' ? 'p' : 'a', v: a.gd.v == null ? '' : String(a.gd.v) }; S.lines.forEach(l => { if (l.k === 'sgd') { l.scan = ['U', 'L', 'B'].includes(l.scan) ? l.scan : 'U'; l.n = getGuideJawCount(l) } }) } catch (e) { }
  /* messages; the site file number shows in the paper-number box */
  try { const a = ((j || {}).data || {}).arc || {}; S.msgs = cleanPaperNotes(a.msgs); const hh = ((j || {}).data || {}).h || {}; if (!S.pfile && hh.file) S.pfile = String(hh.file); /* the site file number shows (and is edited) in the paper-number box */ S.lines.forEach(l => { if (A10_LOCK[l.k]) l.doc = ARC_DOC }) } catch (e) { }
  /* old re-implant lines open as «کاشت مجدد اول»; «مراحل پروتز» lines */
  try{S.lines.forEach(l=>{if(l.k==='reimp'){l.k='imp';l.ri=1;l.price=0}if(l.k==='pros'){l.n=1;l.pt=l.pt||{};l.teeth=l.teeth||Object.keys(l.pt)}if(l.k==='imp')l.ri=+l.ri||0});
  if(S.lines.some(l=>l.k==='pros'))S.op.add('pros');S.op.delete('reimp')}catch(e){}
  return S}
/* opens a record in the paper-file form. The implant lines that belong to an All on X / overdenture line are taken out of the record while
   buildPaperFileState joins the implant sessions, then folded into their parent line; a.lines is always put back */
function paperFileFromRecord(j){
  /* tabs start fresh */
  M34A = {};
  /* opening: take the companions out before the older steps join «پایه ایمپلنت» sessions, then fold them into their parent */
  const a = j && j.data && j.data.arc; let comp = [];
  if (a && a.v6 && Array.isArray(a.lines)) { const P = a.lines.filter(l => M2_AX[l.k]).map(l => fullArchCompanionId(l));
    comp = a.lines.filter(l => l.k === 'imp' && P.includes(String(l.id).replace(/-(ir|ko|it|sw|rt|xx|k\d{1,2})$/, ''))); }
  const keep = a ? a.lines : null; if (comp.length) a.lines = keep.filter(l => !comp.includes(l));
  let S; try { S = buildPaperFileState(j) } finally { if (comp.length) a.lines = keep }
  try { S.only = (a && ['i', 'p'].includes(a.only)) ? a.only : '';
    for (const p of S.lines.filter(l => M2_AX[l.k])) { p.imp = p.imp || {}; p.gp = p.gp || {}; const cid = fullArchCompanionId(p);
      for (const c of comp.filter(l => String(l.id).replace(/-(ir|ko|it|sw|rt|xx|k\d{1,2})$/, '') === cid)) {
        (c.teeth || []).forEach(t => { if (!p.teeth.includes(t)) p.teeth.push(t); const m = (c.imp || {})[t]; if (m && m.b) p.imp[t] = { b: m.b, d: m.d || '', l: m.l || '' } });
        const gs = [...new Set((c.teeth || []).map(t => ((c.imp || {})[t] || {}).b).filter(Boolean).map(arbG))]; if (gs.length === 1) p.gp[gs[0]] = num(c.price); if (c.fp != null && c.fp !== '') p.fp = num(c.fp);
        (c.teeth || []).forEach(t => { const m = (c.imp || {})[t]; if (m && m.f && p.imp[t]) p.imp[t].f = 1 }); } }
  } catch (e) {}
  /* reopening: the saved tariff of every All on X base */
  try { const a = j && j.data && j.data.arc; if (a && a.v6 && Array.isArray(a.lines)) S.lines.filter(l => l.k === 'aox').forEach(p => { const cid = fullArchCompanionId(p), tp = {};
  a.lines.filter(l => l.k === 'imp' && String(l.id).replace(/-(ir|ko|it|sw|rt|xx|k\d{1,2})$/, '') === cid).forEach(c => (c.teeth || []).forEach(t => { const m = (c.imp || {})[t] || {}; tp[t] = { ty: getFullArchImplantKind(m.b), pr: num(c.price) } }));
  if (Object.keys(tp).length) p.tp = tp }) } catch (e) { }
  /* «معاینه» / «پیگیری» sub-stage */
  try{const sb=((((j||{}).data||{}).arc)||{}).sub;if(sb&&M29_SUB[sb.k]){S.open=true;S.stage=sb.k;S.dueJ=jDay(sb.due);S.dueTouched=true;S.m29due0=sb.due}}catch(e){}
  /* Essix / denture lines keep their jaw; «مراحل پروتز» amounts stay as saved */
  {const isJ=isJawPricedLine,jn=getLineJawCount,JW=M43D_JW;try{(S.lines||[]).forEach(l=>{if(isJ(l)){l.scan=JW[l.scan]?l.scan:(num(l.n)>=2?'B':'U');l.n=jn(l)}if(l.k==='pros')l.pm=1})}catch(e){}}
  return S}
