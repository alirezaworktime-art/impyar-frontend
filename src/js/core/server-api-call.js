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
/* «سایر کلینیک‌ها» requests that are still running (the thin bar «در حال دریافت») */
const API_OC4N={n:0};
/* surgery sessions kept on this device while offline: window.m38 (js/surgery/offline-surgery-sessions.js) */
/* api(action, payload, opt): the page's one call to the server. The request goes through API_STEPS from top to bottom, then callServer sends it.
   A step gets next(action, payload, opt) = "go on with the steps below me". It may change the request before next, act on the answer after it,
   or call next again (the server asked something, or an extra request is needed). Everything up to the first question runs synchronously, so the
   request holds the payload as it is at the moment of the call. */
const API_STEPS = [
  saveVisitExtras,          // lab order is never sent with a prosthesis session; call result; extra details after a visit / surgery is saved
  confirmSurgeryCost,
  sendSurgeryCorrection,
  addActingRole,
  keepSurgeryOffline,
  askOrderDates,            // from here on: also the way of a surgery session that waited on this device (sendKeptSurgery)
  askSecondOrder,
  prepareRequest,           // the open form's fields go into the request
  openSheetForRefusal,
  askAccountBalance,
  refreshAfterAnswer,
  trackOtherClinicCalls,
  uploadPendingFiles,
  checkTypedValues,
  askRefundBacking,
  askProsthesisDoctor,
  askNameOrForce,
  keepStaleCopy,
  askOpenLabWork,
  completeOrderAndSettlement,
  askUnpaidBalance,
];

function api(action, payload, opt){ return runApiSteps(0, action, payload, opt) }

function runApiSteps(from, action, payload, opt){
  if (from >= API_STEPS.length) return callServer(action, payload, opt);
  return API_STEPS[from]((a, p, o) => runApiSteps(from + 1, a, p, o), action, payload, opt) }

/* a surgery session kept on this device while offline is sent without the offline step, or it would be kept again */
function sendKeptSurgery(action, payload, opt){ return runApiSteps(API_STEPS.indexOf(keepSurgeryOffline) + 1, action, payload, opt) }

/* Send; when the server answers with a question (CODE|...), ask it here and send once more with the answer in the payload. */
async function sendOrAsk(send, payload, question, answer){
  try { return await send(payload) }
  catch (e) {
    const m = question.exec((e && e.message) || ''); if (!m) throw e;
    const extra = await answer(m);
    return await send(Object.assign({}, payload, extra)) } }

/* ---------- visit and surgery ---------- */

async function saveVisitExtras(next, action, payload, opt){
  /* a prosthesis session is saved without an order (the server opens the lab item itself) */
  try { if (action === 'prosSess' && payload && typeof payload === 'object') { delete payload.order; delete payload.lid; delete payload.due } } catch (e) { }
  if (action === 'taskDone' && payload && payload.id && !payload.undo && !payload.note && !payload.how && typeof TASKS !== 'undefined') {
    const task = (TASKS || []).find(x => x.id === payload.id);
    if (task && !task.done && ['numb', 'week', 'pweek'].includes(task.kind)) {
      const note = await askFollowupCallResult(task); if (!note) throw new Error('ثبت نشد؛ نتیجه‌ی تماس انتخاب نشد.');
      payload = Object.assign({}, payload, { note }) } }
  const r = await next(action, payload, opt);
  try {
    if (action === 'queueAdd' && M54.pend && payload && payload.id && r && r.ok !== false) {
      const x = M54.pend; M54.pend = null; const b = $('m54Rc'); if (b) b.textContent = 'مشخصات تکمیلی…';
      next('m54Pat', { id: payload.id, op: 'set', x, by: (($('rc_asst') || {}).value || '') }).catch(e => toast('مشخصات تکمیلی ذخیره نشد: ' + e.message, 1)) }
    if (action === 'surgSave' && M54.sx && payload && payload.id === M54.sx.id && r && r.ok !== false && r.n) {
      const x = M54.sx.x; M54.sx = null;
      next('m54Surg', { id: payload.id, n: r.n, x, by: (payload.session || {}).by || '' }).catch(e => toast('ثبت تکمیلی جراحی ذخیره نشد: ' + e.message, 1)) }
  } catch (e) { }
  return r }

/* a finished surgery whose cost is far from the plan (30% and 5 million) is confirmed first; the draft of the sheet goes away once it is saved */
function confirmSurgeryCost(next, action, payload, opt){
  if (action !== 'surgSave') return next(action, payload, opt);
  try { if (payload && payload.finish && SURG && SURG.id === payload.id && !payload.m45ok) {
    const a = Number(payload.actual), p = Number(payload.planned) || 0, d = a - p;
    if (Number.isFinite(a) && p > 0 && Math.abs(d) > Math.max(0.3 * p, 5e6))
      return askInDialog({ title: 'هزینه‌ی جراحی با طرح فرق زیادی دارد', msg: `هزینه‌ی طرح ${fa(p)} تومان و هزینه‌ی کارهای انجام‌شده ${fa(a)} تومان است؛ ${fa(Math.abs(d))} تومان ${d > 0 ? 'بیشتر' : 'کمتر'} از طرح. اگر دندان‌ها و درمان‌های ثبت‌شده درست است ثبت کنید؛ اختلاف برای تسویه به مشاور می‌رود.`, ok: 'درست است، ثبت شود', cancel: 'برمی‌گردم و نگاه می‌کنم' })
        .then(yes => { if (!yes) throw new Error('ثبت نشد؛ برگه را بازبینی کنید.'); payload.m45ok = 1; return next(action, payload, opt) }) } }
  catch (e) { console.error('m45a amt', e) }
  const sent = next(action, payload, opt);
  try { if (payload && payload.id) { const id = payload.id; Promise.resolve(sent).then(() => { try { localStorage.removeItem(getSutureDraftKey(id)) } catch (e) { } }).catch(() => { }) } } catch (e) { }
  return sent }

/* a sheet opened to correct a recorded session is sent as a correction, not as a new session */
function sendSurgeryCorrection(next, action, payload, opt){
  if (action === 'surgSave' && M43BH.MM.edit && payload && payload.id === M43BH.MM.edit.id) {
    const E = M43BH.MM.edit; let actual = payload.actual;
    /* the recorded amount moves only by what the correction changes (the same sessions priced before and after, in this browser) */
    try {
      const cost = L => { const a0 = surgeryActualCost(SURG.rec, L); return (typeof isCashDiscountOn === 'function' && isCashDiscountOn(SURG.rec)) ? a0 - discAmt(SURG.rec, a0) : a0 },
        after = cost(SURG.prev.concat([payload.session], E.after)), before = cost(SURG.prev.concat([E.old], E.after));
      actual = Number.isFinite(E.recorded) ? Math.max(0, E.recorded + after - before) : after } catch (e) { console.error('m43b actual', e) }
    const sent = next('surgFix', { id: payload.id, n: E.n, session: payload.session, actual, sendId: payload.sendId }, opt);
    Promise.resolve(sent).then(() => { setTimeout(() => { try { home(); openPatientFile(E.id, E.name) } catch (e) { } }, 500) }).catch(() => { });
    return sent }
  if (action === 'surgSave' && M42DH.M.edit && payload && payload.id === M42DH.M.edit.id) return next('surgEdit', Object.assign({}, payload, { n: M42DH.M.edit.n }), opt);
  return next(action, payload, opt) }

/* the roles chosen for a user go with the user; a user with several roles says which one is acting */
function addActingRole(next, action, payload, opt){
  /* an archive file: the first change to its lines, before prepareArchiveSave */
  try { if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) copyScanChoices(payload.arc) } catch (e) { }
  if (action === 'userSave' && M42H.M.save && payload && payload.u) { payload = Object.assign({}, payload, { u: Object.assign({}, payload.u, { roles: M42H.M.save }) }); M42H.M.save = null }
  if (M42H.asOn() && API.as && !(payload && payload.as)) payload = Object.assign({ as: API.as }, payload || {});
  return next(action, payload, opt) }

/* no internet: the surgery session is kept on this device and sent later (the queue is window.m38) */
async function keepSurgeryOffline(next, action, payload, opt){
  if (action !== 'surgSave' || !payload || !payload.id) return next(action, payload, opt);
  if (m38.q().some(o => o.id === payload.id)) throw new Error('یک جلسه‌ی این بیمار روی همین دستگاه منتظر ارسال است؛ اول باید همان ثبت شود.');
  try { if (navigator.onLine === false) throw new Error('اتصال به سرور برقرار نشد'); return await next(action, payload, opt) }
  catch (e) {
    if (!m38.net.test((e && e.message) || '')) throw e;
    const o = { id: payload.id, name: '', n: (payload.session || {}).n || 0, at: Date.now(), role: m38.role(), p: payload }; m38.q().push(o);
    if (!m38.save()) { m38.setQ(m38.q().filter(x => x !== o)); throw e }
    m38.setJust(o); throw new Error('اینترنت قطع است؛ جلسه روی این دستگاه نگه داشته شد.') } }

/* ---------- lab orders ---------- */

/* a past due date / an impression on the day of surgery is confirmed, one question at a time */
async function askOrderDates(next, action, payload, opt){
  if (action !== 'labNew' && action !== 'prosSess' && action !== 'labSet') return next(action, payload, opt);
  let p = payload === undefined ? {} : payload;
  for (let i = 0; i < 4; i++) {
    try { const r = await next(action, p, opt); if (action === 'labSet' && r && r.edit0) M23_E0 = Date.now(); return r }
    catch (e) {
      const m = /^(DUEPAST|SAMEDAY)\|([^|]*)\|([\s\S]*)$/.exec((e && e.message) || ''); if (!m) throw e;
      const due = m[1] === 'DUEPAST';
      const ok = await askInDialog({ title: due ? 'تاریخ تحویل گذشته است' : 'قالب‌گیری در روز جراحی', msg: m[3], ok: due ? 'بله، همین تاریخ ثبت شود' : 'بله، امروز قالب گرفته شد', cancel: 'نه، برمی‌گردم' });
      if (!ok) throw new Error(due ? 'ثبت نشد؛ تاریخ تحویل را اصلاح کنید.' : 'ثبت نشد.');
      p = Object.assign({}, p || {}, due ? { duePast: 1 } : { sameDay: 1 }) } }
  throw new Error('ثبت نشد؛ دوباره تلاش کنید.') }

/* a second open lab order for the same step asks first */
function askSecondOrder(next, action, payload, opt){
  if (action !== 'labNew') return next(action, payload, opt);
  return sendOrAsk(p => next(action, p, opt), payload, /^DUP2\|([^|]*)\|([\s\S]*)$/, async m => {
    const ok = await askInDialog({ title: 'سفارش باز در لابراتوار', msg: m[2], ok: 'بله، سفارش دیگری ثبت شود', cancel: 'نه، ثبت نشود' });
    if (!ok) throw new Error('سفارش تازه ثبت نشد؛ سفارش شماره‌ی ' + m[1] + ' هنوز باز است.');
    return { dup2: 1 } }) }

/* ---------- the open form's fields go into the request ---------- */

function prepareRequest(next, action, payload, opt){
  if (payload) switch (action) {
    case 'fxArc': if (payload.arc && payload.arc.v6 && A6) prepareArchiveSave(payload.arc); break;
    case 'fxNote': fillNoteAuthor(payload); break;
    case 'prosSess': fillProsthesisSession(payload); break;
    case 'payAdd': fillChequeDetails(payload); break;
    case 'labStart': fillLabAssignee(payload); break;
    case 'lf': fillLabFeedbackCause(payload); break;
    case 'discharge': fillPrescriptionChoice(payload); break;
    case 'fileAdd': fillFileTag(payload); break;
    case 'oc': fillOtherClinicPlanNote(payload); break;
    case 'queueAdd': case 'queueUpdate': case 'queueReopen': fillOnlyChoices(payload) }
  return next(action, payload, opt) }

function fillLabAssignee(payload){ try { if (payload.asg === undefined) { const s = document.getElementById('m36asg'), sh = document.getElementById('l2StSh'); if (s && sh && !sh.hidden && !s.closest('[hidden]')) payload.asg = s.value } } catch (e) { } }

function fillPrescriptionChoice(payload){ try { if (payload.id && !payload.rxcOnly && !payload.rxc) { const c = (SDC[payload.id] || {}).rxc; if (c) payload.rxc = c } } catch (e) { } }

/* the guide card redraws itself in place; keep what was typed in the note */
function fillOtherClinicPlanNote(payload){ try { if (payload.op === 'plan3' && payload.x && isEditingOtherClinicPlan()) payload.x.note = joinSurgicalGuideNote(payload.x.note, OC3.f.h && OC3.f.h.sgd) } catch (e) { } }

function fillLabFeedbackCause(payload){ try { if (payload.op === 'act' && LF.a && LF.a.cause === 'سایر') payload.causeTxt = String(LF.a.causeTxt || '').trim() } catch (e) { } }

function fillFileTag(payload){ try { if (payload.file && PF && payload.id === PF.id) { const tag = serializeImageTag(PK3.tag); if (tag) payload.file.note = (tag + ' ' + String(payload.file.note || '')).trim() } } catch (e) { } }

function fillOnlyChoices(payload){ try { if (payload.patient && $('rc_ionly') && ROLE === 'staff') { payload.patient.iOnly = $('rc_ionly').checked ? 1 : 0; payload.patient.oOnly = $('rc_oonly').checked ? 1 : 0 } } catch (e) { } }

function fillProsthesisSession(payload){
  try { if ($('m10Doc')) { const d = prosthesisSessionDoctor(); if (d) payload.by = d } } catch (e) { }
  try { if (L5 && PF && PF.sess === L5) {
    payload.ty = L5.work; payload.pt = Object.assign({}, L5.pt || {}); payload.redo = !!L5.redo && !!PK4_TEETH[L5.work];
    payload.cem = L5.work === 'cem' ? L5.cem : ''; payload.amt = L5.redo ? 0 : (parsePositiveAmount(L5.amt) || '') } } catch (e) { } }

/* a cheque for an account difference says so; a cheque of a plan of cheques gets the number typed on its row */
function fillChequeDetails(payload){
  try { if (PC && PC.m12d && payload.id === PC.id && payload.pay && payload.pay.kind === 'chq' && !/مغایرت/.test(payload.pay.note || '')) payload.pay.note = (payload.pay.note || '') + ' (مغایرت)' } catch (e) { }
  try { if (payload.pay && payload.pay.kind === 'chq' && PC && /^cq-/.test(String(payload.pid || ''))) { const i = (String(payload.pid).match(/[sp](\d+)$/) || [])[1]; if (i !== undefined && (PC.nos || {})[i]) payload.pay.no = PC.nos[i] } } catch (e) { } }

function fillNoteAuthor(payload){
  if (!(payload.op === 'add' || payload.op === 'edit')) return;
  const b = $('nt2By'); payload.author = b ? b.value.trim() : (payload.author || ''); payload.to = NT2 ? NT2.to.slice() : (payload.to || []);
  if (!payload.author) { if (b) b.focus(); throw new Error('نویسنده‌ی توضیح را بنویسید.') } }

/* ---------- saving an archive file (A6 = the open archive form) ---------- */

/* The order matters: later steps work on the lines the earlier ones made. */
function prepareArchiveSave(arc){
  tryEach([keepBrandGroups, keepFailedImplantsAndDue, splitFullArchByTariff, splitFullArchByKind, keepFilePrices, fillFullArchBases, fillProsthesisLines, fillReimplantBrands], arc);
  checkArchiveNotes();
  arc.msgs = cleanPaperNotes(A6.msgs); (arc.lines || []).forEach(x => { if (A10_LOCK[x.k]) x.doc = ARC_DOC });
  tryEach([keepGuideAndScans, fillLineDiscounts, splitImplantsByBrand], arc) }

/* each step stands alone: a failure in one stops neither the save nor the steps after it */
function tryEach(steps, arc){ for (const step of steps) try { step(arc) } catch (e) { } }

const formLineOf = x => A6.lines.find(y => y.id === x.id);

/* brand, diameter and length of the implants of these teeth, as typed on form line l */
const implantSpecs = (l, teeth) => Object.fromEntries(teeth.map(t => { const m = (l.imp || {})[t] || {}; return [t, Object.assign({ b: m.b || '', d: m.d || '', l: m.l || '' }, m.f ? { f: 1 } : {})] }));

function copyScanChoices(arc){ (arc.lines || []).forEach(x => { const l = formLineOf(x); if (!l) return;
  if (isJawPricedLine(l)) { x.scan = l.scan || 'U'; x.n = getLineJawCount(l); x.teeth = [] } else if (l.k === 'pros' && l.ty === 'essix' && M43D_JW[l.scan]) x.scan = l.scan }) }

function keepBrandGroups(arc){ (arc.lines || []).forEach(x => { if (x.k !== 'imp') return; const l = formLineOf(x); if (l && l.grp) x.grp = l.grp }) }

/* a failed implant carries its reason and is never priced; a file still open at a stage with sub-stages keeps its due date */
function keepFailedImplantsAndDue(arc){
  (arc.lines || []).forEach(x => { if (x.k !== 'ifail') return; const l = formLineOf(x); if (l) { x.rm = l.rm || ''; x.price = 0 } });
  if (arc.open && M29_SUB[arc.stage] && A6.m29due) arc.due = A6.m29due }

/* the implants of an All on X session go as one line per group of splitLine(l, p, x); other lines stay as they are */
function splitFullArchLines(arc, splitLine){
  const out = [];
  for (const x of arc.lines || []) {
    const l = x.k === 'imp' && formLineOf(x), p = l && l.ax && A6.lines.find(y => y.id === l.ax && y.k === 'aox');
    if (!p) { out.push(x); continue }
    splitLine(l, p, x, part => out.push(Object.assign({}, x, part))) }
  arc.lines = out }

/* one line per kind + tariff */
function splitFullArchByTariff(arc){ splitFullArchLines(arc, (l, p, x, add) => groupTeethByKindAndTariff(l, p).forEach((g, i) =>
  add({ id: String(x.id).slice(0, 32) + '-k' + (i + 1), teeth: g.T, n: g.T.length, price: getPaperFileOnlyPart() === 'p' ? 0 : g.pr, imp: implantSpecs(l, g.T) }))) }

/* one line per kind, each at its tariff (lines the split by tariff left whole) */
function splitFullArchByKind(arc){ splitFullArchLines(arc, (l, p, x, add) => { const G = groupTeethByImplantKind(l); Object.keys(G).forEach(k => { const T = G[k];
  add({ id: String(x.id).slice(0, 36) + '-' + M15_SUF[k], teeth: T, n: T.length, price: getPaperFileOnlyPart() === 'p' ? 0 : getFullArchImplantPrice(k), imp: implantSpecs(l, T) }) }) }) }

function keepFilePrices(arc){ arc.lines = (arc.lines || []).map(x => { const l = formLineOf(x); return l && l.fp != null && l.fp !== '' && countFailedImplantTeeth(l) ? Object.assign({}, x, { fp: l.fp }) : x }) }

/* rules of the kind; every base has brand and size (unless «فقط پروتز») */
function fillFullArchBases(arc){
  arc.only = getPaperFileOnlyPart();
  arc.lines = (arc.lines || []).map(x => { const l = M2_AX[x.k] && formLineOf(x); if (!l) return x;
    return Object.assign({}, x, { teeth: l.teeth.slice(), imp: implantSpecs(l, l.teeth), jn: countFullArchUnits(l), price: getPaperFileOnlyPart() === 'i' ? 0 : x.price }) }) }

/* re-implants and redone prostheses are free */
function fillProsthesisLines(arc){ (arc.lines || []).forEach(x => { const l = formLineOf(x); if (!l) return;
  if (x.k === 'imp') { x.ri = +l.ri || 0; if (x.ri) x.price = 0 }
  if (x.k === 'pros') { x.ty = l.ty; x.cem = l.cem || ''; x.redo = !!(l.redo && A13_TEETH[l.ty]); x.teeth = A13_TEETH[l.ty] ? l.teeth.slice() : []; x.pt = Object.fromEntries(x.teeth.map(t => [t, (l.pt || {})[t] === 'p' ? 'p' : 'a'])); x.n = 1; if (x.redo) x.price = 0 } }) }

/* each tooth keeps its own brand on the way to the server */
function fillReimplantBrands(arc){ (arc.lines || []).forEach(x => { if (x.k !== 'reimp') return; const l = formLineOf(x); if (!l) return;
  x.imp = Object.fromEntries((l.teeth || []).map(t => { const m = (l.imp || {})[t] || {}; return [t, { b: m.b || l.b || '', d: m.d || '', l: m.l || '' }] }));
  const b0 = Object.values(x.imp).map(m => m.b).find(Boolean); if (b0) { x.b = b0; l.b = b0 } }) }

/* every written note needs a date up to today, an author and a receiving section */
function checkArchiveNotes(){
  if (A6.msgs) {
    const i = A6.msgs.findIndex(m => String(m.t || '').trim() && (!m.day || m.day > tDay() || !String(m.by || '').trim()));
    if (i >= 0) {
      const m = A6.msgs[i], q = !m.day || m.day > tDay() ? `[data-a10d="${i}"]` : `[data-a10b="${i}"]`, n = document.querySelector(q);
      if (n) { n.scrollIntoView({ block: 'center' }); try { n.focus() } catch (e) { } }
      throw new Error(!m.day ? 'تاریخ توضیح را درست بنویسید (مثل ' + jDay(tDay()) + ').' : m.day > tDay() ? 'تاریخ توضیح نمی‌تواند بعد از امروز باشد.' : 'نویسنده‌ی توضیح را بنویسید.') } }
  const bad = (A6.msgs || []).find(m => String(m.t || '').trim() && !(m.to || []).length);
  if (bad) {
    const n = document.querySelector(`[data-a10t="${A6.msgs.indexOf(bad)}"]`); if (n) n.scrollIntoView({ block: 'center' });
    throw new Error('برای هر توضیح بزنید برای کدام بخش است (جراح، پزشک آنکاوری، پزشک پروتز یا لابراتوار).') } }

function keepGuideAndScans(arc){
  arc.gd = A6.gd ? { m: A6.gd.m, v: A6.gd.v } : null;
  const by = {}; A6.lines.forEach(l => by[l.id] = l.scan); (arc.lines || []).forEach(x => { if (by[x.id]) x.scan = by[x.id] }) }

/* the per-line discount goes with the save; the file-level discount is their sum */
function fillLineDiscounts(arc){
  syncPaperDiscounts(); const by = {}; A6.lines.forEach(l => by[l.id] = l.ds);
  (arc.lines || []).forEach(x => { const base = String(x.id || '').replace(/-(ir|ko|it|sw|rt)$/, ''); if (by[base] && !x.ds) x.ds = by[base] });
  if (hasLineDiscounts()) arc.disc = { c: { m: 'a', v: A6.disc.c.v }, d: { m: 'a', v: A6.disc.d.v } } }

/* every implant tooth needs brand and size; a mixed session goes to the server as one line per brand group */
function splitImplantsByBrand(arc){
  const out = [];
  for (const x of arc.lines || []) {
    const l = x.k === 'imp' && formLineOf(x); if (!l) { out.push(x); continue }
    const G = arbGroups(l), gs = Object.keys(G).sort((a, b) => ARB_GO.indexOf(a) - ARB_GO.indexOf(b));
    gs.forEach((g, i) => { const T = G[g]; out.push(Object.assign({}, x, { id: i === 0 ? x.id : (String(x.id).slice(0, 36) + '-' + (g || 'xx')), teeth: T, n: T.length, price: g ? arbPr(l, g) : 0, imp: implantSpecs(l, T) })) }) }
  arc.lines = out }

/* ---------- after the answer ---------- */

/* a patient sent to surgery with something left open: the refusal still shows, and the sheet that settles it opens right after */
async function openSheetForRefusal(next, action, payload, opt){
  if (!(action === 'toSurgery' || action === 'sendDoc' || action === 'apptSet')) return next(action, payload, opt);
  const sent = next(action, payload, opt), sentByReception = ROLE === 'staff';
  try { return await sent } catch (e) {
    const msg = (e && e.message) || '', noBrand = /برند ایمپلنت بیمار هنوز انتخاب نشده/.test(msg), id = payload && payload.id;
    const openIfLeft = async (left, open) => { try { const j = await next('get', { id }); if (j && j.data && j.data.pay && j.data.pay[left]) setTimeout(() => open(fromDoc(id, j.data)), 350) } catch (x) { } };
    if (ROLE === 'staff' && noBrand && id) await openIfLeft('blater', r => openBrandChoiceSheet(r));
    if (ROLE === 'staff' && /طرح درمان بیمار هنوز انتخاب نشده/.test(msg) && id) await openIfLeft('plater', r => openPlanChoiceSheet(r));
    if (action !== 'apptSet' && ROLE === 'staff' && /تسویه‌ی مالی بیمار انجام نشده/.test(msg) && id && !payload.payAck) setTimeout(() => openUnsettledReferralSheet(action, payload, msg), 350);
    /* the consultant left the brand to reception: «تعیین تکلیف مالی» asks for it */
    if (action === 'toSurgery' && sentByReception && noBrand && id) openFinancialSettlement(id);
    throw e } }

function openFinancialSettlement(id){ try { setTimeout(() => { try { const b = document.createElement('button'); b.type = 'button'; b.hidden = true; b.dataset.p4rest = id; document.body.appendChild(b); b.click(); b.remove() } catch (x) { } }, 400) } catch (x) { } }

/* stopping the treatment asks what happens to the rest of the account */
async function askAccountBalance(next, action, payload, opt){
  if (!(action === 'surgStop' || (action === 'prosAct' && payload && payload.op === 'stop'))) return next(action, payload, opt);
  try { return await next(action, payload, opt) }
  catch (e) {
    const m = /^EX1\|(\d+)\|([\s\S]*)$/.exec((e && e.message) || ''); if (!m) throw e;
    const r = await askStoppedPatientBalance(Number(m[1]), m[2]); if (!r) throw new Error('ثبت نشد: تکلیف مانده‌ی حساب مشخص نشد.');
    return next(action, Object.assign({}, payload, { ex1: r })) } }

/* what this page keeps is brought up to date with the answer */
async function refreshAfterAnswer(next, action, payload, opt){
  const sent = next(action, payload, opt), sentByManager = ROLE === 'manager', r = await sent;
  if (action === 'stats') return expandDashboardData(r);
  try {
    if (action === 'get' && payload && payload.id && r && r.data) PL10_GET[payload.id] = r;
    if (action === 'labList' && r && r.m36 && r.m36.stwt) M36.stwt = r.m36.stwt;
    if (action === 'surgSave' && payload && payload.id) localStorage.removeItem(getOtherTreatmentsDraftKey(payload.id));
    if (action === 'settings' && payload && payload.settings && payload.settings.prices && sentByManager && $('m14Box')) setTimeout(loadShareSettings, 300);
    /* after a note is saved / edited / deleted: refresh every panel of that plan */
    if (action === 'fxNote' && payload && ['add', 'edit', 'del'].includes(payload.op)) { delete PK3.cache[payload.id]; document.querySelectorAll(`.pk3n[data-pk3plan="${payload.id}"]`).forEach(s => fillStageNotesPanel(s, true)) }
  } catch (e) { }
  return r }

/* other clinics: the page shows it is waiting; opened patients are remembered until something is saved */
function trackOtherClinicCalls(next, action, payload, opt){
  if (action !== 'oc') return next(action, payload, opt);
  const sent = next(action, payload, opt);
  const root = document.getElementById('ocRoot'); if (root) { API_OC4N.n++; root.classList.add('oc-wait') }
  const p = Promise.resolve(sent).finally(() => { const now = document.getElementById('ocRoot'); if (--API_OC4N.n <= 0) { API_OC4N.n = 0; now && now.classList.remove('oc-wait') } });
  if (payload && payload.op === 'pat' && OC2.vc) Promise.resolve(p).then(j => { if (j && j.ok && j.pat) OC2.vc[j.pat.id] = j }).catch(() => { });
  if (payload && payload.op && /^(ses3|session|pros|prosDel|sesDel|plan3|patNew)$/.test(payload.op)) { OC2.pc = {}; if (OC2.vc) Promise.resolve(p).then(() => { OC2.vc = {} }).catch(() => { }) }
  return p }

/* files chosen before there was a file / an order to put them in go up right after the save */
function uploadPendingFiles(next, action, payload, opt){
  const sent = next(action, payload, opt);
  if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) return uploadArchivePhotos(next, sent);
  if ((action === 'labNew' || action === 'prosSess') && payload && payload.order && payload.lid && UP2.sel.size) return attachScansToOrder(next, sent, payload.lid);
  return sent }

/* new file: the pending radiographs go up before the file opens */
async function uploadArchivePhotos(next, sent){
  const pend = A9.pend.slice(); if (!pend.length) return sent;
  const r = await sent;
  if (r && r.ok && r.id) {
    for (const it of pend) { try { await next('fileAdd', { id: r.id, sendId: uuid(), file: it }, { timeout: 90000 }) } catch (e) { toast('عکس گرافی ارسال نشد: ' + e.message, 1) } }
    A9.pend = [] }
  return r }

async function attachScansToOrder(next, sent, lid){
  const sel = [...UP2.sel], r = await sent;
  if (r && r.ok !== false) {
    UP2.sel.clear(); const bad = [];
    for (const fid of sel) { try { await next('labFile', { op: 'attach', fid, lid }) } catch (e) { const f = findCachedScanFile(fid); bad.push((f ? f.name : '') + ': ' + e.message) } }
    if (bad.length) alertMsg('این اسکن‌ها به سفارش نرفتند:\n' + bad.join('\n')) }
  return r }

/* ---------- checks and questions before sending ---------- */

/* a wrong date stops the save, an unusual value is confirmed; the same entry sent again within 15 minutes keeps its sendId, so it is recorded once */
async function checkTypedValues(next, action, payload, opt){
  payload = payload || {};
  checkTypedDates(action, payload);
  const unusual = unusualValueQuestion(action, payload);
  if (unusual && !(await askInDialog(unusual.ask))) throw createInputGuardError(unusual.refused);
  if (action === 'payAdd' && payload.pay && payload.pay.kind === 'chq' && !payload.pid && /^قسط /.test(String(payload.pay.note || '')) && PF && payload.id === PF.id) payload.pid = ('ic-' + payload.id + '-' + payload.pay.due + '-' + payload.pay.amount).slice(0, 60);
  let fp = '';
  if (['finMove', 'expAdd', 'invMove'].includes(action) && payload.sendId) {
    fp = getRequestFingerprint(action, payload); const earlier = UX8.sid[fp];
    if (earlier && earlier.t > Date.now() - 15 * 60000) payload.sendId = earlier.id; else UX8.sid[fp] = { id: payload.sendId, t: Date.now() } }
  fillOrderChoices(action, payload);
  if (action === 'payAdd' && A6PD && payload.pay && typeof payload.pay === 'object') { payload.pay.day = A6PD; A6PD = ''; A6PDV = '' }
  const r = await next(action, payload, opt);
  if (fp) delete UX8.sid[fp];
  if (!UX8_RD.test(action) && UX8_WR.test(action)) UX8.dirty = false;
  return r }

function checkTypedDates(action, payload){
  if (action === 'finMove' && payload.m) { const m = payload.m, id = UX8_RAW[m.t], raw = id ? (($(id) || {}).value || '').trim() : m.t === 'voucher' ? String((typeof FIN !== 'undefined' && FIN.vday) || '').trim() : ''; if (raw && !m.day) throw createInputGuardError('تاریخ را درست بنویسید (مثل ۱۴۰۵/۰۸/۱۵).') }
  if (action === 'finPayrollSave') { const raw = (($('pr_day') || {}).value || '').trim(); if (raw && !payload.day) throw createInputGuardError('تاریخ سند حقوق را درست بنویسید.') } }

/* → { ask: the question, refused: the message when the answer is no }, or null */
function unusualValueQuestion(action, payload){
  if (payload._ux8) return null;
  if (action === 'payAdd' && payload.pay) { const n = Number(payload.pay.amount) || 0;
    if (n > 0 && n < 100000) return { ask: { title: 'مبلغ کم است', msg: 'مبلغ ' + money(n) + ' است. مبلغ‌ها به تومان‌اند (نه میلیون). درست است؟', ok: 'بله، همین مبلغ', cancel: 'نه، اصلاح می‌کنم' }, refused: 'ثبت نشد؛ مبلغ را اصلاح کنید.' } }
  if (action === 'apptSave' && payload.appt && !payload.aid) { const d = payload.appt.day;
    if (d && d < tDay()) return { ask: { title: 'تاریخ گذشته', msg: 'تاریخ این نوبت (' + jDay(d) + ') گذشته است. نوبت با همین تاریخ ثبت شود؟', ok: 'بله، ثبت شود', cancel: 'نه، اصلاح می‌کنم' }, refused: 'ثبت نشد؛ تاریخ را اصلاح کنید.' } }
  if ((action === 'labNew' || action === 'lab4New') && payload.order) { const d = payload.order.due;
    if (d && d < tDay()) return { ask: { title: 'تاریخ تحویل گذشته', msg: 'تاریخ تحویل لابراتوار (' + jDay(d) + ') گذشته است. همین ثبت شود؟', ok: 'بله', cancel: 'نه، اصلاح می‌کنم' }, refused: 'ثبت نشد؛ تاریخ تحویل را اصلاح کنید.' } }
  return null }

function fillOrderChoices(action, payload){ try {
  if (payload.order && typeof payload.order === 'object' && (action === 'labNew' || action === 'lab4New' || action === 'prosSess') && LO && LO.h9) { const H = LO.h9; Object.assign(payload.order, { implant: (H.imp || []).slice(0, 1), ctype: (H.itype || []).slice(), cmat: (H.imat || []).slice() }) }
  if (action === 'lab4New' && typeof L4N !== 'undefined' && L4N && L4N.box && payload.box === undefined) payload.box = L4N.box } catch (e) { } }

/* ---------- questions the server asks ---------- */

/* deleting / bouncing a payment that a refund relies on asks first */
function askRefundBacking(next, action, payload, opt){
  if (action !== 'paySet') return next(action, payload, opt);
  return sendOrAsk(p => next(action, p, opt), payload, /^FX7RF\|(\d+)\|([\s\S]*)$/, async m => {
    if (!(await confirmInDialog(m[2], 'ادامه', true, 'این پرداخت پشتوانه‌ی استرداد است'))) throw new Error('تغییری ثبت نشد.');
    return { rfAck: 1 } }) }

/* reception / consultant record a prosthesis step in a doctor's name; a delivery without lab work is confirmed */
async function askProsthesisDoctor(next, action, payload, opt){
  if (action === 'prosAct' && ['staff', 'consultant'].includes(ROLE) && payload && ['ok', 'redo', 'fail'].includes(payload.op) && !payload.doc) {
    let d = decisionDoctorNames().includes(payload.by) ? payload.by : ''; if (!d) d = await askDecisionDoctor(); if (!d) throw new Error('ثبت نشد؛ نام پزشک انتخاب نشد.');
    payload = Object.assign({}, payload, { doc: d }) }
  return sendOrAsk(p => next(action, p, opt), payload, /^F7NOLAB\|([\s\S]*)$/, async m => {
    if (!(await confirmDeliveryWithoutLabOrder(m[1]))) throw new Error('تحویل ثبت نشد.');
    return { noLabAck: 1 } }) }

async function askNameOrForce(next, action, payload, opt){
  try { return await next(action, payload, opt) } catch (e) {
    const s = (e && e.message) || '';
    let m = /^NONAME\|([^|]+)\|([\s\S]*)$/.exec(s);
    if (m) {
      const name = await askMissingPatientName(m[1], m[2]); if (!name) throw new Error('برای گرفتن نوبت، نام بیمار لازم است.');
      const p = Object.assign({}, payload); if (p.appt && typeof p.appt === 'object') p.appt = Object.assign({}, p.appt, { name }); else p.name = name;
      /* a new request, through every step again */
      return await api(action, p, opt) }
    m = /^FORCE\|([\s\S]*)$/.exec(s);
    if (m) {
      const go = await confirmInDialog(m[1], 'بله، نوبت ثبت شود', false, 'هشدار نوبت جراحی'); if (!go) throw new Error('نوبت ثبت نشد.');
      return await next(action, Object.assign({}, payload, { force: 1 }), opt) }
    throw e } }

/* someone else saved the file in the meantime: my version stays on this device */
async function keepStaleCopy(next, action, payload, opt){
  try { return await next(action, payload, opt) } catch (e) {
    if (e && e.message === FX6_STALE && ['save', 'toConsult', 'confirm', 'undecided'].includes(action) && payload && payload.record) {
      keepStalePlanCopy(payload.record, true);
      try { toast(FX6_STALE + ' تغییرات شما روی همین دستگاه نگه داشته شد؛ پرونده را دوباره باز کنید و در صورت نیاز «بازگرداندن نسخه‌ی من» را بزنید.', true) } catch (x) { } }
    throw e } }

function askOpenLabWork(next, action, payload, opt){
  return sendOrAsk(p => next(action, p, opt), payload, /^F6LAB\|(\d+)\|([\s\S]*)$/, async m => {
    if (!(await confirmUnfinishedLabDelivery(m[2]))) throw new Error('تحویل ثبت نشد؛ کار لابراتوار هنوز باز است.');
    return { labAck: 1 } }) }

/* last additions; this runs again for each retry of the questions above */
async function completeOrderAndSettlement(next, action, payload, opt){
  try { if ((action === 'labNew' || action === 'lab4New') && payload.order && LO && LO.h9) {
    const H = LO.h9, X = readWorkOrderExtras(H); if (Object.keys(X.tbrand).length) payload.order.tbrand = X.tbrand; if (X.txt) payload.order.txt = X.txt; if (String(H.file || '').trim()) payload.order.file = toEn(String(H.file).trim()) } } catch (e) { }
  if (typeof payload === 'object' && FX4_ONCE.includes(action) && !payload.sendId) payload.sendId = uuid();
  if (action === 'settleDone' && payload.id && ROLE !== 'surgery') {
    if (typeof ST !== 'undefined' && ST && ST.k === 'waive') {
      const a = parseInt(toEn(($('fx4_wv') || {}).value || '').replace(/[^\d]/g, ''), 10) || 0, n = (($('fx4_wvn') || {}).value || '').trim();
      if (!a) throw new Error('مبلغ رایگان را وارد کنید.'); if (n.length < 3) throw new Error('دلیل رایگان بودن را بنویسید (مثلاً کاشت دوباره‌ی گارانتی).'); payload.waive = { amount: a, note: n } }
    /* the cost of the surgery work is counted again here from the saved sessions and the plan prices */
    if (payload.actual === undefined && ROLE === 'consultant') { try {
      const j = await next('get', { id: payload.id }); const r = fromDoc(payload.id, j.data || {}), sg = j.surg || {};
      if (r && sg.sessions && sg.sessions.length && !sg.arc) { const pl = planTotal(r); if (Math.abs(pl - (Number(sg.planned) || 0)) <= 1) { const a0 = surgeryActualCost(r, sg.sessions); payload.actual = (typeof isCashDiscountOn === 'function' && isCashDiscountOn(r)) ? a0 - discAmt(r, a0) : a0 } } } catch (e) { } } }
  return next(action, payload, opt) }

/* the shares of surgery and prosthesis go with a confirmed file; going on with an unpaid balance needs a written reason */
async function askUnpaidBalance(next, action, payload, opt){
  if (action === 'confirm' && payload.record && payload.record.data) { try { const r = fromDoc(payload.record.id || '', payload.record.data), S0 = partS(r), P0 = partP(r), T = Number(payload.record.total) || planTotal(r) || 0; payload.record.data.parts = splitConfirmedTotal(r, S0, P0, T) } catch (e) { } }
  return sendOrAsk(p => next(action, p, opt), payload, /^ACK\|(\d+)\|(\w+)\|([\s\S]*)$/, async m => {
    const reason = await askPaymentWarningReason(Number(m[1]), m[2], m[3]); if (!reason) throw new Error('انجام نشد: پرداخت بیمار کامل نیست.');
    return { payAck: reason } }) }

/* ---------- the call itself ---------- */

async function callServer(action, payload = {}, opt = {}){
  if (action === 'lab4New' && L4N && L4N.acct && payload && !payload.acct) payload.acct = L4N.acct;
  if (action === 'labStart' && payload && Number(((L5.boot || {}).set || {}).box_required) && !payload.from && !String(payload.box || '').trim()) throw new Error('شماره جعبه را بنویسید (در تنظیمات الزامی است).');
  const forSheet = action === 'resend' || action === 'gasConfirm' || action === 'gasSettings', sheetAction = action === 'gasConfirm' ? 'confirm' : action === 'gasSettings' ? 'settings' : action;
  if (FS_ON && !forSheet) return callFirestore(action, payload);
  if (CF_ON && forSheet) return gasDirect(sheetAction, payload, opt);
  return gasApi(sheetAction, payload, opt) }

async function callFirestore(action, payload){
  let j;
  try { j = await fsApi(action, payload) } catch (e) { const m = fsErrMsg(e); j = m === 'auth' ? { ok: false, error: 'auth' } : null; if (!j) throw new Error(m) }
  if (!j.ok) {
    if (j.error === 'auth') { try { const c = AUTHC(); delete c[ROLE || LROLE]; localStorage.setItem('implantAuth', JSON.stringify(c)) } catch (e) { } logout(); throw new Error('رمز عبور اشتباه است.') }
    throw new Error(j.error || 'خطا') }
  return j }
/* Apps Script direct call (CF mode: PDF copy in Drive, manual e-mail, settings backup) — outside the fast request queue */
async function gasDirect(action,payload={},opt={}){if(!GAS_URL)throw new Error('آدرس سرور گوگل تنظیم نشده است.');const tries=opt.tries||1;let last;
  for(let i=0;i<tries;i++){const ctrl=new AbortController(),tm=setTimeout(()=>ctrl.abort(),opt.timeout||60000);
    try{const r=await fetch(GAS_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action,password:API.pw,...payload}),signal:ctrl.signal});const j=await r.json();
      if(!j.ok)throw new Error(j.error==='auth'?'رمز سرور گوگل با این رمز یکی نیست.':(j.error||'خطای سرور گوگل'));return j}
    catch(e){last=e}finally{clearTimeout(tm)}}
  throw new Error(last&&last.name==='AbortError'?'اتصال به سرور گوگل برقرار نشد.':(last&&last.message||'اتصال به سرور گوگل برقرار نشد.'))}
