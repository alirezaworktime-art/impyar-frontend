/* ---------- server (Google Apps Script) ---------- */
const API_URL_DEFAULT=''; // after deploying Apps Script, paste its /exec URL here
let API={url:'',pw:''};
try{const a=JSON.parse(localStorage.getItem('implantApi')||'null');if(a)API=a}catch(e){}
const CF_URL=(location.protocol.startsWith('http')?location.origin:'')+'/'; //; // Cloudflare Worker (fast backend); empty = Apps Script only
const CF_ON=!!CF_URL,GAS_URL='';
if(API_URL_DEFAULT)API.url=API_URL_DEFAULT;
if(CF_ON)API.url=CF_URL;
const saveApi=()=>{try{localStorage.setItem('implantApi',JSON.stringify(API))}catch(e){}};
const IN_GAS=typeof google!=='undefined'&&google.script&&google.script.run;
function fsErrMsg(e){const c=e&&e.code||'';if(c==='permission-denied')return 'auth';if(c==='unavailable'||c==='deadline-exceeded'||/network|fetch|offline/i.test(String(e&&e.message)))return 'اتصال به سرور برقرار نشد. اینترنت را چک کنید.';return String(e&&e.message||e)}
/* api: the base request (api__0) and every layer that wrapped it later (api__1 … api__58, api), in the order the scripts used to install them; an outer layer calls the one below it */
async function api__0(action,payload={},opt={}){
  if(FS_ON&&action!=='resend'&&action!=='gasConfirm'&&action!=='gasSettings'){let j;
    try{j=await fsApi(action,payload)}catch(e){const m=fsErrMsg(e);j=m==='auth'?{ok:false,error:'auth'}:null;if(!j)throw new Error(m)}
    if(!j.ok){if(j.error==='auth'){try{const c=AUTHC();delete c[ROLE||LROLE];localStorage.setItem('implantAuth',JSON.stringify(c))}catch(e){}logout();throw new Error('رمز عبور اشتباه است.')}throw new Error(j.error||'خطا')}
    return j}
  if(CF_ON&&(action==='resend'||action==='gasConfirm'||action==='gasSettings'))return gasDirect(action==='gasConfirm'?'confirm':action==='gasSettings'?'settings':action,payload,opt);
  return gasApi(action==='gasConfirm'?'confirm':action==='gasSettings'?'settings':action,payload,opt)}
/* api layer 1 (was js/core/001-perf1.js): new order: account + colour rule */
function api__1(action,body){if(action==='lab4New'&&L4N&&L4N.acct&&body&&!body.acct)body.acct=L4N.acct;if(action==='labStart'&&body&&Number(((L5.boot||{}).set||{}).box_required)&&!body.from&&!String(body.box||'').trim())return Promise.reject(new Error('شماره جعبه را بنویسید (در تنظیمات الزامی است).'));return api__0.apply(this,arguments)}
/* api layer 2 (was js/core/001-perf1.js) */
async function api__2(action,payload={},opt={}){
  if(action==='confirm'&&payload&&payload.record&&payload.record.data){try{const r=fromDoc(payload.record.id||'',payload.record.data),S0=partS(r),P0=partP(r),T=Number(payload.record.total)||planTotal(r)||0;payload.record.data.parts=fx6bParts(r,S0,P0,T)}catch(e){}}
  try{return await api__1(action,payload,opt)}catch(e){const m=/^ACK\|(\d+)\|(\w+)\|([\s\S]*)$/.exec((e&&e.message)||'');if(!m)throw e;
    const reason=await fx3Ack(Number(m[1]),m[2],m[3]);if(!reason)throw new Error('انجام نشد: پرداخت بیمار کامل نیست.');
    return await api__1(action,Object.assign({},payload,{payAck:reason}),opt)}}
/* api layer 3 (was js/core/001-perf1.js) */
async function api__3(action,payload={},opt={}){
  if(payload&&typeof payload==='object'&&FX4_ONCE.includes(action)&&!payload.sendId)payload.sendId=uuid();
  if(action==='settleDone'&&payload&&payload.id&&ROLE!=='surgery'){
    if(typeof ST!=='undefined'&&ST&&ST.k==='waive'){const a=parseInt(toEn(($('fx4_wv')||{}).value||'').replace(/[^\d]/g,''),10)||0,n=(($('fx4_wvn')||{}).value||'').trim();
      if(!a)throw new Error('مبلغ رایگان را وارد کنید.');if(n.length<3)throw new Error('دلیل رایگان بودن را بنویسید (مثلاً کاشت دوباره‌ی گارانتی).');payload.waive={amount:a,note:n}}
    /* the cost of the surgery work is counted again here from the saved sessions and the plan prices */
    if(payload.actual===undefined&&ROLE==='consultant'){try{const j=await api__2('get',{id:payload.id});const r=fromDoc(payload.id,j.data||{}),sg=j.surg||{};
      if(r&&sg.sessions&&sg.sessions.length&&!sg.arc){const pl=planTotal(r);if(Math.abs(pl-(Number(sg.planned)||0))<=1){const a0=surgActual(r,sg.sessions);payload.actual=(typeof discOn==='function'&&discOn(r))?a0-discAmt(r,a0):a0}}}catch(e){}}}
  return api__2(action,payload,opt)}
/* api layer 4 (was js/core/001-perf1.js) */
function api__4(action,body){try{if((action==='labNew'||action==='lab4New')&&body&&body.order&&LO&&LO.h9){const H=LO.h9,X=l6Extra(H);if(Object.keys(X.tbrand).length)body.order.tbrand=X.tbrand;if(X.txt)body.order.txt=X.txt;if(String(H.file||'').trim())body.order.file=toEn(String(H.file).trim())}}catch(e){}return api__3.apply(this,arguments)}
/* api layer 5 (was js/core/001-perf1.js) */
async function api__5(action,payload={},opt={}){try{return await api__4(action,payload,opt)}catch(e){const m=/^F6LAB\|(\d+)\|([\s\S]*)$/.exec((e&&e.message)||'');if(!m)throw e;
  if(!(await f6Confirm(m[2])))throw new Error('تحویل ثبت نشد؛ کار لابراتوار هنوز باز است.');return await api__4(action,Object.assign({},payload||{},{labAck:1}),opt)}}
/* api layer 6 (was js/core/001-perf1.js) */
async function api__6(action,payload={},opt={}){try{return await api__5(action,payload,opt)}catch(e){
  if(e&&e.message===FX6_STALE&&['save','toConsult','confirm','undecided'].includes(action)&&payload&&payload.record){fx6bKeep(payload.record,true);
    try{toast(FX6_STALE+' تغییرات شما روی همین دستگاه نگه داشته شد؛ پرونده را دوباره باز کنید و در صورت نیاز «بازگرداندن نسخه‌ی من» را بزنید.',true)}catch(x){}}
  throw e}}
/* api layer 7 (was js/core/001-perf1.js) */
function api__7(action,payload){if(action==='payAdd'&&A6PD&&payload&&payload.pay&&typeof payload.pay==='object'){payload.pay.day=A6PD;A6PD='';A6PDV=''}return api__6.apply(this,arguments)}
/* api layer 8 (was js/core/001-perf1.js) */
async function api__8(action,payload={},opt={}){
  try{return await api__7(action,payload,opt)}catch(e){const s=(e&&e.message)||'';
    let m=/^NONAME\|([^|]+)\|([\s\S]*)$/.exec(s);
    if(m){const nm=await fx7aAskName(m[1],m[2]);if(!nm)throw new Error('برای گرفتن نوبت، نام بیمار لازم است.');const p=Object.assign({},payload);if(p.appt&&typeof p.appt==='object')p.appt=Object.assign({},p.appt,{name:nm});else p.name=nm;return await api(action,p,opt)}
    m=/^FORCE\|([\s\S]*)$/.exec(s);
    if(m){const go=await uxConfirm(m[1],'بله، نوبت ثبت شود',false,'هشدار نوبت جراحی');if(!go)throw new Error('نوبت ثبت نشد.');return await api__7(action,Object.assign({},payload,{force:1}),opt)}
    throw e}}
/* api layer 9 (was js/core/001-perf1.js) */
async function api__9(action,payload={},opt={}){
  if(action==='prosAct'&&['staff','consultant'].includes(ROLE)&&payload&&['ok','redo','fail'].includes(payload.op)&&!payload.doc){let d=f7cDocs().includes(payload.by)?payload.by:'';if(!d)d=await f7cDocPick();if(!d)throw new Error('ثبت نشد؛ نام پزشک انتخاب نشد.');payload=Object.assign({},payload,{doc:d})}
  try{return await api__8(action,payload,opt)}catch(e){const m=/^F7NOLAB\|([\s\S]*)$/.exec((e&&e.message)||'');if(!m)throw e;
    if(!(await f7cNoLab(m[1])))throw new Error('تحویل ثبت نشد.');return await api__8(action,Object.assign({},payload||{},{noLabAck:1}),opt)}}
/* api layer 10 (was js/core/001-perf1.js): W2: deleting / bouncing a payment that a refund relies on asks first */
async function api__10(action,payload={},opt={}){try{return await api__9(action,payload,opt)}catch(e){const m=/^FX7RF\|(\d+)\|([\s\S]*)$/.exec((e&&e.message)||'');if(!m||action!=='paySet')throw e;
  if(!(await uxConfirm(m[2],'ادامه',true,'این پرداخت پشتوانه‌ی استرداد است')))throw new Error('تغییری ثبت نشد.');return await api__9(action,Object.assign({},payload||{},{rfAck:1}),opt)}}
/* api layer 11 (was js/core/001-perf1.js) */
function api__11(action,body){try{if(body&&body.order&&typeof body.order==='object'&&(action==='labNew'||action==='lab4New'||action==='prosSess')&&LO&&LO.h9){const H=LO.h9;Object.assign(body.order,{implant:(H.imp||[]).slice(0,1),ctype:(H.itype||[]).slice(),cmat:(H.imat||[]).slice()})}
  if(action==='lab4New'&&body&&typeof L4N!=='undefined'&&L4N&&L4N.box&&body.box===undefined)body.box=L4N.box}catch(e){}return api__10.apply(this,arguments)}
/* api layer 12 (was js/ui/003-ux8.js, ux8 owner 2026-11-05) */
async function api__12(action,payload,opt){payload=payload||{};
  if(action==='finMove'&&payload.m){const m=payload.m,id=UX8_RAW[m.t],raw=id?(($(id)||{}).value||'').trim():m.t==='voucher'?String((typeof FIN!=='undefined'&&FIN.vday)||'').trim():'';if(raw&&!m.day)throw ux8Bad('تاریخ را درست بنویسید (مثل ۱۴۰۵/۰۸/۱۵).')}
  if(action==='finPayrollSave'){const raw=(($('pr_day')||{}).value||'').trim();if(raw&&!payload.day)throw ux8Bad('تاریخ سند حقوق را درست بنویسید.')}
  if(action==='payAdd'&&payload.pay&&!payload._ux8){const n=Number(payload.pay.amount)||0;if(n>0&&n<100000){const ok=await uxAsk({title:'مبلغ کم است',msg:'مبلغ '+money(n)+' است. مبلغ‌ها به تومان‌اند (نه میلیون). درست است؟',ok:'بله، همین مبلغ',cancel:'نه، اصلاح می‌کنم'});if(!ok)throw ux8Bad('ثبت نشد؛ مبلغ را اصلاح کنید.')}}
  if(action==='payAdd'&&payload.pay&&payload.pay.kind==='chq'&&!payload.pid&&/^قسط /.test(String(payload.pay.note||''))&&PF&&payload.id===PF.id)payload.pid=('ic-'+payload.id+'-'+payload.pay.due+'-'+payload.pay.amount).slice(0,60);
  if(action==='apptSave'&&payload.appt&&!payload.aid&&!payload._ux8){const d=payload.appt.day;if(d&&d<tDay()){const ok=await uxAsk({title:'تاریخ گذشته',msg:'تاریخ این نوبت ('+jDay(d)+') گذشته است. نوبت با همین تاریخ ثبت شود؟',ok:'بله، ثبت شود',cancel:'نه، اصلاح می‌کنم'});if(!ok)throw ux8Bad('ثبت نشد؛ تاریخ را اصلاح کنید.')}}
  if((action==='labNew'||action==='lab4New')&&payload.order&&!payload._ux8){const d=payload.order.due;if(d&&d<tDay()){const ok=await uxAsk({title:'تاریخ تحویل گذشته',msg:'تاریخ تحویل لابراتوار ('+jDay(d)+') گذشته است. همین ثبت شود؟',ok:'بله',cancel:'نه، اصلاح می‌کنم'});if(!ok)throw ux8Bad('ثبت نشد؛ تاریخ تحویل را اصلاح کنید.')}}
  let fp='';if(['finMove','expAdd','invMove'].includes(action)&&payload.sendId){fp=ux8Fp(action,payload);const old=UX8.sid[fp];if(old&&old.t>Date.now()-15*60000)payload.sendId=old.id;else UX8.sid[fp]={id:payload.sendId,t:Date.now()}}
  try{const r=await api__11.call(this,action,payload,opt);if(fp)delete UX8.sid[fp];if(!UX8_RD.test(action)&&UX8_WR.test(action))UX8.dirty=false;return r}catch(e){throw e}}
/* api layer 13 (was js/archive/005-arcb1.js, arcb1 owner 2026-11-05): save: every implant tooth needs brand and size; a mixed session goes to the server as one line per brand group */
function api__13(action,payload,opt){try{if(action==='fxArc'&&payload&&payload.arc&&payload.arc.v6&&A6){const out=[];
  for(const x of payload.arc.lines||[]){const l=x.k==='imp'&&A6.lines.find(y=>y.id===x.id);if(!l){out.push(x);continue}
    const G=arbGroups(l),gs=Object.keys(G).sort((a,b)=>ARB_GO.indexOf(a)-ARB_GO.indexOf(b));
    gs.forEach((g,i)=>{const T=G[g];out.push(Object.assign({},x,{id:i===0?x.id:(String(x.id).slice(0,36)+'-'+(g||'xx')),teeth:T,n:T.length,price:g?arbPr(l,g):0,imp:Object.fromEntries(T.map(t=>{const m=(l.imp||{})[t]||{};return [t,Object.assign({b:m.b||'',d:m.d||'',l:m.l||''},m.f?{f:1}:{})]}))}))})}
  payload.arc.lines=out}}catch(e){}return api__12.apply(this,arguments)}
/* api layer 14 (was js/archive/007-arc8.js): the per-line discount goes with the save; the file-level discount is their sum */
function api__14(action, payload){ try { if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) { a8Sync(); const by = {}; A6.lines.forEach(l => by[l.id] = l.ds); (payload.arc.lines || []).forEach(x => { const base = String(x.id || '').replace(/-(ir|ko|it|sw|rt)$/, ''); if (by[base] && !x.ds) x.ds = by[base] }); if (a8Any()) payload.arc.disc = { c: { m: 'a', v: A6.disc.c.v }, d: { m: 'a', v: A6.disc.d.v } } } } catch (e) { } return api__13.apply(this, arguments) }
/* api layer 15 (was js/reception/010-id1.js, id1 owner 2026-11-05) */
function api__15(action, payload){ try { if (action === 'payAdd' && payload && payload.pay && payload.pay.kind === 'chq' && PC && /^cq-/.test(String(payload.pid || ''))) { const i = (String(payload.pid).match(/[sp](\d+)$/) || [])[1]; if (i !== undefined && (PC.nos || {})[i]) payload.pay.no = PC.nos[i] } } catch (e) { } return api__14.apply(this, arguments) }
/* api layer 16 (was js/consultant/011-pl10.js) */
function api__16(action, payload){ const p = api__15.apply(this, arguments); if (action === 'get' && payload && payload.id) Promise.resolve(p).then(j => { try { if (j && j.data) PL10_GET[payload.id] = j } catch (e) { } }).catch(() => { }); return p }
/* api layer 17 (was js/reception/012-pl11.js) */
function api__17(action, payload){ try { if (['queueAdd', 'queueUpdate', 'queueReopen'].includes(action) && payload && payload.patient && $('rc_ionly') && ROLE === 'staff') { payload.patient.iOnly = $('rc_ionly').checked ? 1 : 0; payload.patient.oOnly = $('rc_oonly').checked ? 1 : 0 } } catch (e) { } return api__16.apply(this, arguments) }
/* api layer 18 (was js/manager/013-pf1.js) */
function api__18(action, payload){ const p = api__17.apply(this, arguments); return action === 'stats' ? Promise.resolve(p).then(pf1Dash) : p }
/* api layer 19: the shared counter of the «oc» requests (was a block-local N in js/other-clinics/014-oc4.js) */
const API_OC4N={n:0};
/* api layer 19 (was js/other-clinics/014-oc4.js) */
function api__19(action,payload){const p=api__18.apply(this,arguments);if(action!=='oc')return p;
    const r=document.getElementById('ocRoot');if(r){API_OC4N.n++;r.classList.add('oc-wait')}
    return Promise.resolve(p).finally(()=>{const r2=document.getElementById('ocRoot');if(--API_OC4N.n<=0){API_OC4N.n=0;r2&&r2.classList.remove('oc-wait')}})}
/* api layer 20 (was js/other-clinics/014-oc4.js) */
function api__20(action,payload){const p=api__19.apply(this,arguments);
    if(action==='oc'&&payload&&payload.op==='pat'&&OC2.vc)Promise.resolve(p).then(j=>{if(j&&j.ok&&j.pat)OC2.vc[j.pat.id]=j}).catch(()=>{});
    if(action==='oc'&&payload&&payload.op&&/^(ses3|session|pros|prosDel|sesDel|plan3|patNew)$/.test(payload.op)){OC2.pc={};if(OC2.vc)Promise.resolve(p).then(()=>{OC2.vc={}}).catch(()=>{})}
    return p}
/* api layer 21 (was js/surgery/015-ex1.js): a) brand not chosen yet → open the brand sheet right there (reception) */
function api__21(action, payload){ const p = api__20.apply(this, arguments); if (!(action === 'toSurgery' || action === 'sendDoc' || action === 'apptSet')) return p;
  return Promise.resolve(p).catch(async e => { if (ROLE === 'staff' && /برند ایمپلنت بیمار هنوز انتخاب نشده/.test((e && e.message) || '') && payload && payload.id) { try { const j = await api__20('get', { id: payload.id }); if (j && j.data && j.data.pay && j.data.pay.blater) setTimeout(() => pl10BrandSheet(fromDoc(payload.id, j.data)), 350) } catch (x) { } } throw e }) }
/* api layer 22 (was js/surgery/015-ex1.js) */
function api__22(action, payload){ const p = api__21.apply(this, arguments); if (!(action === 'surgStop' || (action === 'prosAct' && payload && payload.op === 'stop'))) return p;
  return Promise.resolve(p).catch(async e => { const m = /^EX1\|(\d+)\|([\s\S]*)$/.exec((e && e.message) || ''); if (!m) throw e; const r = await ex1Ask(Number(m[1]), m[2]); if (!r) throw new Error('ثبت نشد: تکلیف مانده‌ی حساب مشخص نشد.'); return api__21(action, Object.assign({}, payload, { ex1: r })) }) }
/* api layer 23 (was js/archive/016-arc9.js): new file: the pending radiographs go up right after the save, before the file opens */
function api__23(action, payload){
  if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) { try { payload.arc.gd = A6.gd ? { m: A6.gd.m, v: A6.gd.v } : null; const by = {}; A6.lines.forEach(l => by[l.id] = l.scan); (payload.arc.lines || []).forEach(x => { if (by[x.id]) x.scan = by[x.id] }) } catch (e) { } }
  const p = api__22.apply(this, arguments);
  if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) { const pend = A9.pend.slice(); if (!pend.length) return p;
    return Promise.resolve(p).then(async r => { if (r && r.ok && r.id) { for (const it of pend) { try { await api__22('fileAdd', { id: r.id, sendId: uuid(), file: it }, { timeout: 90000 }) } catch (e) { toast('عکس گرافی ارسال نشد: ' + e.message, 1) } } A9.pend = [] } return r }) }
  return p }
/* api layer 24 (was js/archive/017-arc10.js) */
function api__24(action, payload){
  if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) { const bad = (A6.msgs || []).find(m => String(m.t || '').trim() && !(m.to || []).length);
    if (bad) { const n = document.querySelector(`[data-a10t="${A6.msgs.indexOf(bad)}"]`); if (n) n.scrollIntoView({ block: 'center' }); return Promise.reject(new Error('برای هر توضیح بزنید برای کدام بخش است (جراح، پزشک آنکاوری، پزشک پروتز یا لابراتوار).')) }
    payload.arc.msgs = a10Clean(A6.msgs); (payload.arc.lines || []).forEach(x => { if (A10_LOCK[x.k]) x.doc = ARC_DOC }) }
  return api__23.apply(this, arguments) }
/* api layer 25 (was js/lab/018-up2.js) */
function api__25(action, payload){ const p = api__24.apply(this, arguments);
  if ((action === 'labNew' || action === 'prosSess') && payload && payload.order && payload.lid && UP2.sel.size) { const sel = [...UP2.sel], lid = payload.lid;
    return Promise.resolve(p).then(async r => { if (r && r.ok !== false) { UP2.sel.clear(); const bad = []; for (const fid of sel) { try { await api__24('labFile', { op: 'attach', fid, lid }) } catch (e) { const f = up2F(fid); bad.push((f ? f.name : '') + ': ' + e.message) } } if (bad.length) alertMsg('این اسکن‌ها به سفارش نرفتند:\n' + bad.join('\n')) } return r }) }
  return p }
/* api layer 26 (was js/archive/021-nt2.js) */
function api__26(action, payload){
  if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6 && A6.msgs) {
    const i = A6.msgs.findIndex(m => String(m.t || '').trim() && (!m.day || m.day > tDay() || !String(m.by || '').trim()));
    if (i >= 0) { const m = A6.msgs[i], q = !m.day || m.day > tDay() ? `[data-a10d="${i}"]` : `[data-a10b="${i}"]`, n = document.querySelector(q); if (n) { n.scrollIntoView({ block: 'center' }); try { n.focus() } catch (e) { } }
      return Promise.reject(new Error(!m.day ? 'تاریخ توضیح را درست بنویسید (مثل ' + jDay(tDay()) + ').' : m.day > tDay() ? 'تاریخ توضیح نمی‌تواند بعد از امروز باشد.' : 'نویسنده‌ی توضیح را بنویسید.')) }
  }
  return api__25.apply(this, arguments) }
/* api layer 27 (was js/archive/021-nt2.js) */
function api__27(action, payload){
  if (action === 'fxNote' && payload && (payload.op === 'add' || payload.op === 'edit')) { const b = $('nt2By'); payload.author = b ? b.value.trim() : (payload.author || ''); payload.to = NT2 ? NT2.to.slice() : (payload.to || []);
    if (!payload.author) { if (b) b.focus(); return Promise.reject(new Error('نویسنده‌ی توضیح را بنویسید.')) } }
  return api__26.apply(this, arguments) }
/* api layer 28 (was js/archive/024-arc12.js): each tooth keeps its own brand on the way to the server */
function api__28(action,payload,opt){try{if(action==='fxArc'&&payload&&payload.arc&&payload.arc.v6&&A6)(payload.arc.lines||[]).forEach(x=>{if(x.k!=='reimp')return;const l=A6.lines.find(y=>y.id===x.id);if(!l)return;
  x.imp=Object.fromEntries((l.teeth||[]).map(t=>{const m=(l.imp||{})[t]||{};return [t,{b:m.b||l.b||'',d:m.d||'',l:m.l||''}]}));const b0=Object.values(x.imp).map(m=>m.b).find(Boolean);if(b0){x.b=b0;l.b=b0}})}catch(e){}return api__27.apply(this,arguments)}
/* api layer 29 (was js/archive/025-arc13.js): save: checks, and the new fields go to the server */
function api__29(action,payload,opt){try{if(action==='fxArc'&&payload&&payload.arc&&payload.arc.v6&&A6)(payload.arc.lines||[]).forEach(x=>{const l=A6.lines.find(y=>y.id===x.id);if(!l)return;
  if(x.k==='imp'){x.ri=+l.ri||0;if(x.ri)x.price=0}
  if(x.k==='pros'){x.ty=l.ty;x.cem=l.cem||'';x.redo=!!(l.redo&&A13_TEETH[l.ty]);x.teeth=A13_TEETH[l.ty]?l.teeth.slice():[];x.pt=Object.fromEntries(x.teeth.map(t=>[t,(l.pt||{})[t]==='p'?'p':'a']));x.n=1;if(x.redo)x.price=0}})}catch(e){}return api__28.apply(this,arguments)}
/* api layer 30 (was js/lab/027-lf2.js) */
function api__30(action,payload,opt){try{if(action==='lf'&&payload&&payload.op==='act'&&LF.a&&LF.a.cause==='سایر')payload.causeTxt=String(LF.a.causeTxt||'').trim()}catch(e){}return api__29.apply(this,arguments)}
/* api layer 31 (was js/tasks/033-pk3.js): after a note is saved / edited / deleted: refresh every panel of that plan */
function api__31(action,payload){const r=api__30.apply(this,arguments);try{if(action==='fxNote'&&payload&&['add','edit','del'].includes(payload.op)&&r&&r.then)r.then(()=>{delete PK3.cache[payload.id];document.querySelectorAll(`.pk3n[data-pk3plan="${payload.id}"]`).forEach(s=>pk3Fill(s,true))}).catch(()=>{})}catch(e){}return r}
/* api layer 32 (was js/tasks/033-pk3.js) */
function api__32(action,payload){try{if(action==='fileAdd'&&payload&&payload.file&&PF&&payload.id===PF.id){const tg=pk3TagStr(PK3.tag);if(tg)payload.file.note=(tg+' '+String(payload.file.note||'')).trim()}}catch(e){}return api__31.apply(this,arguments)}
/* api layer 33 (was js/prosthesis/034-pk4.js): checks + the extra fields go with the session */
function api__33(action,payload){try{if(action==='prosSess'&&payload&&L5&&PF&&PF.sess===L5){payload.ty=L5.work;payload.pt=Object.assign({},L5.pt||{});payload.redo=!!L5.redo&&!!PK4_TEETH[L5.work];payload.cem=L5.work==='cem'?L5.cem:'';payload.amt=L5.redo?0:(pk4N(L5.amt)||'')}}catch(e){}return api__32.apply(this,arguments)}
/* api layer 34 (was js/plan/044-q7.js, q7 owner 2026-11-10) */
function api__34(action,payload){const p=api__33.apply(this,arguments);if(!(action==='toSurgery'||action==='sendDoc'||action==='apptSet'))return p;
  return Promise.resolve(p).catch(async e=>{if(ROLE==='staff'&&/طرح درمان بیمار هنوز انتخاب نشده/.test((e&&e.message)||'')&&payload&&payload.id){try{const j=await api__33('get',{id:payload.id});if(j&&j.data&&j.data.pay&&j.data.pay.plater)setTimeout(()=>q7PlanSheet(fromDoc(payload.id,j.data)),350)}catch(x){}}throw e})}
/* api layer 35 (was js/finance/046-q9.js) */
function api__35(action, payload){ const p = api__34.apply(this, arguments); if (!(action === 'toSurgery' || action === 'sendDoc')) return p;
  return Promise.resolve(p).catch(e => { const msg = (e && e.message) || ''; if (ROLE === 'staff' && /تسویه‌ی مالی بیمار انجام نشده/.test(msg) && payload && payload.id && !(payload.payAck)) setTimeout(() => q9Sheet(action, payload, msg), 350); throw e }) }
/* api layer 36 (was js/archive/051-m2.js): save: rules of the kind; every base has brand and size (unless «فقط پروتز») */
function api__36(action, payload){ try { if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) { payload.arc.only = m2Only();
    payload.arc.lines = (payload.arc.lines || []).map(x => { const l = M2_AX[x.k] && A6.lines.find(y => y.id === x.id); if (!l) return x;
      return Object.assign({}, x, { teeth: l.teeth.slice(), imp: Object.fromEntries(l.teeth.map(t => { const m = (l.imp || {})[t] || {}; return [t, Object.assign({ b: m.b || '', d: m.d || '', l: m.l || '' }, m.f ? { f: 1 } : {})] })), jn: m2Units(l), price: m2Only() === 'i' ? 0 : x.price }) }) } } catch (e) {} return api__35.apply(this, arguments) }
/* api layer 37 (was js/archive/051-m2.js): file box and PDF */
function api__37(action, payload){ try { if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) payload.arc.lines = (payload.arc.lines || []).map(x => { const l = A6.lines.find(y => y.id === x.id); return l && l.fp != null && l.fp !== '' && m3Nf(l) ? Object.assign({}, x, { fp: l.fp }) : x }) } catch (e) {} return api__36.apply(this, arguments) }
/* api layer 38 (was js/surgery/058-m10.js, m10 owner 2026-11-11) */
function api__38(act, body){ try { if (act === 'prosSess' && body && $('m10Doc')) { const d = m10DocPick(); if (d) body.by = d } } catch (e) { } return api__37.apply(this, arguments) }
/* api layer 39 (was js/consultant/060-m12.js) */
function api__39(action, payload){ try { if (action === 'payAdd' && PC && PC.m12d && payload && payload.id === PC.id && payload.pay && payload.pay.kind === 'chq' && !/مغایرت/.test(payload.pay.note || '')) payload.pay.note = (payload.pay.note || '') + ' (مغایرت)' } catch (e) { } return api__38.apply(this, arguments) }
/* api layer 40 (was js/finance/062-m14.js) */
function api__40(action, payload){ const p = api__39.apply(this, arguments); if (action === 'settings' && payload && payload.settings && payload.settings.prices && ROLE === 'manager') Promise.resolve(p).then(() => { if ($('m14Box')) setTimeout(m14Load, 300) }).catch(() => { }); return p }
/* api layer 41 (was js/plan/063-m15.js): save: the implants of an All on X session go as one line per kind, each at its tariff */
function api__41(action, payload){ try { if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) { const out = [];
  for (const x of payload.arc.lines || []) { const l = x.k === 'imp' && A6.lines.find(y => y.id === x.id), p = l && l.ax && A6.lines.find(y => y.id === l.ax && y.k === 'aox'); if (!p) { out.push(x); continue }
    const G = m15Groups(l); Object.keys(G).forEach(k => { const T = G[k]; out.push(Object.assign({}, x, { id: String(x.id).slice(0, 36) + '-' + M15_SUF[k], teeth: T, n: T.length, price: m2Only() === 'p' ? 0 : m15Pr(k), imp: Object.fromEntries(T.map(t => { const m = (l.imp || {})[t] || {}; return [t, Object.assign({ b: m.b || '', d: m.d || '', l: m.l || '' }, m.f ? { f: 1 } : {})] })) })) }) }
  payload.arc.lines = out } } catch (e) { } return api__40.apply(this, arguments) }
/* api layer 42 (was js/archive/064-m16.js): save: one line per kind + tariff */
function api__42(action, payload){ try { if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) { const out = [];
  for (const x of payload.arc.lines || []) { const l = x.k === 'imp' && A6.lines.find(y => y.id === x.id), p = l && l.ax && A6.lines.find(y => y.id === l.ax && y.k === 'aox'); if (!p) { out.push(x); continue }
    m16Groups(l, p).forEach((g, i) => out.push(Object.assign({}, x, { id: String(x.id).slice(0, 32) + '-k' + (i + 1), teeth: g.T, n: g.T.length, price: m2Only() === 'p' ? 0 : g.pr, imp: Object.fromEntries(g.T.map(t => { const m = (l.imp || {})[t] || {}; return [t, Object.assign({ b: m.b || '', d: m.d || '', l: m.l || '' }, m.f ? { f: 1 } : {})] })) }))) }
  payload.arc.lines = out } } catch (e) { } return api__41.apply(this, arguments) }
/* api layer 43 (was js/other-clinics/067-m19.js, m19 owner 2026-11-12): the guide card redraws itself in place (q5Mount needs #q5Card); keep what was typed in the note */
function api__43(action, payload){ try { if (action === 'oc' && payload && payload.op === 'plan3' && payload.x && m19Plan()) payload.x.note = m19Join(payload.x.note, OC3.f.h && OC3.f.h.sgd) } catch (e) { } return api__42.apply(this, arguments) }
/* api layer 44 (was js/prosthesis/070-m22.js, m22 owner 2026-11-13): 4: a second open lab order for the same step asks first */
async function api__44(action, payload = {}, opt = {}){ try { return await api__43(action, payload, opt) } catch (e) { const m = action === 'labNew' ? /^DUP2\|([^|]*)\|([\s\S]*)$/.exec((e && e.message) || '') : null; if (!m) throw e;
  const ok = await uxAsk({ title: 'سفارش باز در لابراتوار', msg: m[2], ok: 'بله، سفارش دیگری ثبت شود', cancel: 'نه، ثبت نشود' }); if (!ok) throw new Error('سفارش تازه ثبت نشد؛ سفارش شماره‌ی ' + m[1] + ' هنوز باز است.');
  return await api__43(action, Object.assign({}, payload || {}, { dup2: 1 }), opt) } }
/* api layer 45 (was js/lab/071-m23.js, m23 owner 2026-11-13) */
async function api__45(action,payload={},opt={}){
  if(action!=='labNew'&&action!=='prosSess'&&action!=='labSet')return api__44(action,payload,opt);
  let p=payload;
  for(let i=0;i<4;i++){
    try{const r=await api__44(action,p,opt);if(action==='labSet'&&r&&r.edit0)M23_E0=Date.now();return r}
    catch(e){const m=/^(DUEPAST|SAMEDAY)\|([^|]*)\|([\s\S]*)$/.exec((e&&e.message)||'');if(!m)throw e;
      const due=m[1]==='DUEPAST';
      const ok=await uxAsk({title:due?'تاریخ تحویل گذشته است':'قالب‌گیری در روز جراحی',msg:m[3],ok:due?'بله، همین تاریخ ثبت شود':'بله، امروز قالب گرفته شد',cancel:'نه، برمی‌گردم'});
      if(!ok)throw new Error(due?'ثبت نشد؛ تاریخ تحویل را اصلاح کنید.':'ثبت نشد.');
      p=Object.assign({},p||{},due?{duePast:1}:{sameDay:1})}}
  throw new Error('ثبت نشد؛ دوباره تلاش کنید.')}
/* api layer 46 (was js/archive/077-m29.js, m29 owner 2026-11-14): the next step: two sub-stages */
function api__46(action,payload,opt){try{if(action==='fxArc'&&payload&&payload.arc&&payload.arc.v6&&A6){(payload.arc.lines||[]).forEach(x=>{if(x.k!=='ifail')return;const l=A6.lines.find(y=>y.id===x.id);if(l){x.rm=l.rm||'';x.price=0}});
  if(payload.arc.open&&M29_SUB[payload.arc.stage]&&A6.m29due)payload.arc.due=A6.m29due}}catch(e){}return api__45.apply(this,arguments)}
/* api layer 47 (was js/surgery/079-m31.js) */
function api__47(action,payload){const p=api__46.apply(this,arguments);try{if(action==='surgSave'&&payload&&payload.id){const id=payload.id;Promise.resolve(p).then(()=>{try{localStorage.removeItem(M31K(id))}catch(e){}}).catch(()=>{})}}catch(e){}return p}
/* api layer 48 (was js/archive/082-m34.js, m34 owner 2026-11-16): every line keeps its group on the way to the server */
function api__48(action, payload){ try { if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) (payload.arc.lines || []).forEach(x => { if (x.k !== 'imp') return; const l = A6.lines.find(y => y.id === x.id); if (l && l.grp) x.grp = l.grp }) } catch (e) {} return api__47.apply(this, arguments) }
/* api layer 49 (was js/finance/083-m35.js, m35 owner 2026-11-16) */
function api__49(action, payload){ try { if (action === 'discharge' && payload && payload.id && !payload.rxcOnly && !payload.rxc) { const c = (SDC[payload.id] || {}).rxc; if (c) payload.rxc = c } } catch (e) {} return api__48.apply(this, arguments) }
/* api layer 50 (was js/lab/084-m36.js, m36 owner 2026-11-16) */
function api__50(action, body){
  try { if (action === 'labStart' && body && body.asg === undefined) { const s = document.getElementById('m36asg'), sh = document.getElementById('l2StSh'); if (s && sh && !sh.hidden && !s.closest('[hidden]')) body.asg = s.value } } catch (e) { }
  const p = api__49.apply(this, arguments);
  if (action === 'labList' && p && p.then) p.then(j => { if (j && j.m36 && j.m36.stwt) M36.stwt = j.m36.stwt }).catch(() => { });
  return p }
/* api layer 51 (was js/surgery/085-m38.js, m38 owner 2026-11-17) */
/* the queue, save, NET and role live in the m38 IIFE (js/surgery/085-m38.js): window.m38 */
async function api__51(action,payload,opt){
  if(action!=='surgSave'||!payload||!payload.id)return api__50.apply(this,arguments);
  if(m38.q().some(o=>o.id===payload.id))throw new Error('یک جلسه‌ی این بیمار روی همین دستگاه منتظر ارسال است؛ اول باید همان ثبت شود.');
  try{if(navigator.onLine===false)throw new Error('اتصال به سرور برقرار نشد');return await api__50.call(this,action,payload,opt)}
  catch(e){if(!m38.net.test((e&&e.message)||''))throw e;
    const o={id:payload.id,name:'',n:(payload.session||{}).n||0,at:Date.now(),role:m38.role(),p:payload};m38.q().push(o);
    if(!m38.save()){m38.setQ(m38.q().filter(x=>x!==o));throw e}
    m38.setJust(o);throw new Error('اینترنت قطع است؛ جلسه روی این دستگاه نگه داشته شد.')}}
/* api layer 52 (was js/security/090-m42.js, m42 owner 2026-11-17) */
function api__52(action,payload,opt){
  if(action==='userSave'&&M42H.M.save&&payload&&payload.u){payload=Object.assign({},payload,{u:Object.assign({},payload.u,{roles:M42H.M.save})});M42H.M.save=null}
  if(M42H.asOn()&&API.as&&!(payload&&payload.as))payload=Object.assign({as:API.as},payload||{});return api__51.call(this,action,payload,opt)}
/* api layer 53 (was js/surgery/093-m42d.js, m42d owner 2026-11-17) */
function api__53(action,payload,opt){if(action==='surgSave'&&M42DH.M.edit&&payload&&payload.id===M42DH.M.edit.id){action='surgEdit';payload=Object.assign({},payload,{n:M42DH.M.edit.n})}return api__52.call(this,action,payload,opt)}
/* api layer 54 (was js/surgery/096-m43b.js, m43b owner 2026-11-17) */
function api__54(action,payload,opt){if(action==='surgSave'&&M43BH.MM.edit&&payload&&payload.id===M43BH.MM.edit.id){const E=M43BH.MM.edit;let actual=payload.actual;
    /* the recorded amount moves only by what the correction changes (the same sessions priced before and after, in this browser) */
    try{const f=L=>{const a0=surgActual(SURG.rec,L);return (typeof discOn==='function'&&discOn(SURG.rec))?a0-discAmt(SURG.rec,a0):a0},nw=f(SURG.prev.concat([payload.session],E.after)),od=f(SURG.prev.concat([E.old],E.after));
      actual=Number.isFinite(E.recorded)?Math.max(0,E.recorded+nw-od):nw}catch(e){console.error('m43b actual',e)}
    const p=api__53.call(this,'surgFix',{id:payload.id,n:E.n,session:payload.session,actual,sendId:payload.sendId},opt);
    Promise.resolve(p).then(()=>{setTimeout(()=>{try{home();openFile(E.id,E.name)}catch(e){}},500)}).catch(()=>{});return p}
  return api__53.call(this,action,payload,opt)}
/* api layer 55 (was js/plan/098-m43d.js, m43d owner 2026-11-17) */
function api__55(action,payload,opt){try{if(action==='fxArc'&&payload&&payload.arc&&payload.arc.v6&&A6)(payload.arc.lines||[]).forEach(x=>{const l=A6.lines.find(y=>y.id===x.id);if(!l)return;
  if(m43dIsJ(l)){x.scan=l.scan||'U';x.n=m43dJn(l);x.teeth=[]}else if(l.k==='pros'&&l.ty==='essix'&&M43D_JW[l.scan])x.scan=l.scan})}catch(e){}return api__54.apply(this,arguments)}
/* api layer 56 (was js/surgery/104-m45a.js, m45a owner 2026-11-17): ---- (4) cost far from the plan ---- */
function api__56(action,payload,opt){try{if(action==='surgSave'&&payload&&payload.finish&&SURG&&SURG.id===payload.id&&!payload.m45ok){const a=Number(payload.actual),p=Number(payload.planned)||0,d=a-p;
    if(Number.isFinite(a)&&p>0&&Math.abs(d)>Math.max(0.3*p,5e6)){const self=this,args=arguments;
      return uxAsk({title:'هزینه‌ی جراحی با طرح فرق زیادی دارد',msg:`هزینه‌ی طرح ${fa(p)} تومان و هزینه‌ی کارهای انجام‌شده ${fa(a)} تومان است؛ ${fa(Math.abs(d))} تومان ${d>0?'بیشتر':'کمتر'} از طرح. اگر دندان‌ها و درمان‌های ثبت‌شده درست است ثبت کنید؛ اختلاف برای تسویه به مشاور می‌رود.`,ok:'درست است، ثبت شود',cancel:'برمی‌گردم و نگاه می‌کنم'}).then(y=>{if(!y)throw new Error('ثبت نشد؛ برگه را بازبینی کنید.');payload.m45ok=1;return api__55.apply(self,args)})}}}catch(e){console.error('m45a amt',e)}
  const pr=api__55.apply(this,arguments);try{if(action==='surgSave'&&payload&&payload.id){const id=payload.id;Promise.resolve(pr).then(()=>{try{localStorage.removeItem(m45aSK(id))}catch(e){}}).catch(()=>{})}}catch(e){}return pr}
/* api layer 57 (was js/reception/106-m46a.js, m46a owner 2026-11-17): a patient whose brand the consultant left to reception: the refusal opens «تعیین تکلیف مالی», where the brand is asked */
function api__57(action,payload){const p=api__56.apply(this,arguments);if(action!=='toSurgery'||ROLE!=='staff'||!payload||!payload.id)return p;
  return Promise.resolve(p).catch(e=>{try{if(/برند ایمپلنت بیمار هنوز انتخاب نشده/.test((e&&e.message)||''))setTimeout(()=>{try{const b=document.createElement('button');b.type='button';b.hidden=true;b.dataset.p4rest=payload.id;document.body.appendChild(b);b.click();b.remove()}catch(x){}},400)}catch(x){}throw e})}
/* api layer 58 (was js/reception/121-m54a.js, m54a owner 2026-11-18) */
async function api__58(action, payload, opt){
  if (action === 'taskDone' && payload && payload.id && !payload.undo && !payload.note && !payload.how && typeof TASKS !== 'undefined') { const tk = (TASKS || []).find(x => x.id === payload.id); if (tk && !tk.done && ['numb', 'week', 'pweek'].includes(tk.kind)) { const n = await m54Ask(tk); if (!n) throw new Error('ثبت نشد؛ نتیجه‌ی تماس انتخاب نشد.'); payload = Object.assign({}, payload, { note: n }) } }
  const r = await api__57.call(this, action, payload, opt);
  try { if (action === 'queueAdd' && M54.pend && payload && payload.id && r && r.ok !== false) { const x = M54.pend; M54.pend = null; const b = $('m54Rc'); if (b) b.textContent = 'مشخصات تکمیلی…'; api__57('m54Pat', { id: payload.id, op: 'set', x, by: (($('rc_asst') || {}).value || '') }).catch(e2 => toast('مشخصات تکمیلی ذخیره نشد: ' + e2.message, 1)) }
    if (action === 'surgSave' && M54.sx && payload && payload.id === M54.sx.id && r && r.ok !== false && r.n) { const x = M54.sx.x; M54.sx = null; api__57('m54Surg', { id: payload.id, n: r.n, x, by: (payload.session || {}).by || '' }).catch(e2 => toast('ثبت تکمیلی جراحی ذخیره نشد: ' + e2.message, 1)) } } catch (e) { }
  return r }
/* api layer 59 (was js/lab/126-lb1.js, lb1 owner 2026-11-23): the work-order sheet is gone: a prosthesis session is saved without an order (the server opens the lab item itself) */
function api(action, body){ try { if (action === 'prosSess' && body && typeof body === 'object') { delete body.order; delete body.lid; delete body.due } } catch (e) { } return api__58.apply(this, arguments) }
/* Apps Script direct call (CF mode: PDF copy in Drive, manual e-mail, settings backup) — outside the fast request queue */
async function gasDirect(action,payload={},opt={}){if(!GAS_URL)throw new Error('آدرس سرور گوگل تنظیم نشده است.');const tries=opt.tries||1;let last;
  for(let i=0;i<tries;i++){const ctrl=new AbortController(),tm=setTimeout(()=>ctrl.abort(),opt.timeout||60000);
    try{const r=await fetch(GAS_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action,password:API.pw,...payload}),signal:ctrl.signal});const j=await r.json();
      if(!j.ok)throw new Error(j.error==='auth'?'رمز سرور گوگل با این رمز یکی نیست.':(j.error||'خطای سرور گوگل'));return j}
    catch(e){last=e}finally{clearTimeout(tm)}}
  throw new Error(last&&last.name==='AbortError'?'اتصال به سرور گوگل برقرار نشد.':(last&&last.message||'اتصال به سرور گوگل برقرار نشد.'))}
