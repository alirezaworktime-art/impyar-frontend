/* ---------- pros2: prosthesis workflow v2 (work types, تأیید/اصلاح on test steps, remakes, implant failure, pause, repair after delivery) ---------- */
const PR2={PATH:{fix:['heal','impr','lab','rabt','frame','tryin','deliv','done'],tmp1:['tmpd','heal','impr','lab','rabt','frame','tryin','deliv','done'],aox:['tmpx','heal','impr','jig','lab','frame','tryin','deliv','done'],ovd:['heal','impr','lab','bite','lab','tryin','deliv','done']},
  TEST:['rabt','frame','jig','bite','tryin'],OPT:{fix:['rabt','frame'],tmp1:['rabt','frame'],aox:[],ovd:[]},
  TL:{fix:'تک‌واحد و بریج',aox:'All-on-X با موقت فوری',ovd:'اوردنچر',tmp1:'روکش موقت فوری تک‌واحد'},
  REP:{screw:'شل شدن پیچ',chip:'پریدگی یا شکستگی',peri:'التهاب اطراف ایمپلنت',other:'سایر'},
  METH:{open:'تری باز',closed:'تری بسته',scan:'اسکن دیجیتال'},SHADES:['A1','A2','A3','A3.5','B1','B2','C1','D2'],ABUT:['آماده','سفارشی','مولتی‌یونیت','لوکیتور','بار'],RET:['پیچی','سمانی'],
  BK:{tmpx:['deliv','تحویل موقت'],impr:['impr','قالب‌گیری'],jig:['tryin','تست جیگ'],rabt:['rabt','تست اباتمنت'],frame:['tryin','تست فریم'],bite:['tryin','موم و بایت'],tryin:['tryin','تست رزین'],deliv:['deliv','تحویل پروتز'],repair:['rpr','ترمیم بعد از تحویل'],fail:['rmv','برداشتن ایمپلنت'],reimp:['surg','کاشت دوباره'],heal:['uncover','آنکاوری'],tmpd:['uncover','آنکاوری'],lab:['tryin','تست']}};
(()=>{const add={tmpd:'موقت فوری تحویل شد',tmpx:'موقت فوری All-on-X',jig:'تست جیگ',frame:'تست فریم',bite:'موم و بایت',fail:'شکست ایمپلنت',pause:'توقف به خواست بیمار',repair:'مشکل بعد از تحویل'};
  const all=Object.assign({},PSTN,add),ORD=['tmpd','tmpx','heal','impr','jig','lab','rabt','frame','bite','tryin','deliv','done','fail','pause'];PST.length=0;ORD.forEach(k=>PST.push([k,all[k]]));Object.assign(PSTN,all);
  Object.assign(LFOR,{jig:'جیگ (برای تست)',frame:'فریم (برای تست)',bite:'موم و بایت (برای ثبت بایت)'});Object.assign(LFOR_DEF,{tmpd:'tryin',tmpx:'frame'});
  Object.assign(NEXT_ST,{tmpd:'impr',tmpx:'heal'});Object.assign(NEXT_LBL,{tmpd:'آنکاوری / ترمیم تمام شد؛ آماده‌ی قالب‌گیری',tmpx:'موقت فوری تحویل شد؛ دوره‌ی جوش خوردن'});
  AKL.rpr='ترمیم / سفت کردن پیچ';AKL.rmv='برداشتن ایمپلنت';if(!AGRP.pr.includes('rpr'))AGRP.pr.push('rpr');if(!AGRP.cs.includes('rmv'))AGRP.cs.push('rmv');['rpr','rmv'].forEach(k=>{if(!APPT_K_OK.includes(k))APPT_K_OK.push(k)});
  Object.assign(PR_AK,{tmpx:'deliv',tmpd:'uncover',jig:'tryin',frame:'tryin',bite:'tryin',repair:'rpr',fail:'rmv',reimp:'surg'});LO_OPT.abut=PR2.ABUT.slice();
  Object.assign(TLBL,{pcall:['تماس دوباره (توقف پروتز)','بیمار درمان پروتز را متوقف کرده؛ تماس بگیرید و بپرسید ادامه می‌دهد یا نه.'],pfail:['برداشتن ایمپلنت (شکست ایمپلنت)','برای برداشتن ایمپلنت شکست‌خورده نوبت بدهید.'],repair:['نوبت ترمیم بعد از تحویل','برای ترمیم / سفت کردن پیچ نوبت بدهید.']});
  Object.assign(TGRP,{pcall:'pr',pfail:'sg',repair:'pr'})})();
let QPDEC=[],P2={id:'',f:'',teeth:[],kind:'',meth:'',shade:'',abut:'',ret:'',oth:false};
// a patient still waiting for «ترخیص» after surgery: prosthesis rows wait until discharge (or day 60)
const pr2InDis=id=>{try{return sdItems().some(x=>x.id===id)}catch(e){return false}};
const pr2T=pr=>pr&&PR2.PATH[pr.type]?pr.type:'fix';
const pr2Lbl=(s,t)=>s==='tryin'&&t==='ovd'?'تست چیدمان دندان':s==='tryin'&&t==='aox'?'تست چیدمان / رزین':s==='deliv'&&t==='ovd'?'تحویل و نصب اتچمنت':s==='impr'&&t==='aox'?'قالب نهایی':(PSTN[s]||s);
/* The next stage of a prosthesis path. A tested stage always goes back to the laboratory first (for the next stage that is not skipped by default). */
function nextProsthesisStage(t,st){const P=PR2.PATH[t]||PR2.PATH.fix,i=P.indexOf(st);if(i<0)return null;
  const n=P[i+1];let next={st:n};
  if(n==='lab'){let j=i+2;while(j<P.length-1&&(PR2.OPT[t]||[]).includes(P[j]))j++;next={st:'lab',for:P[j]}}
  if(!PR2.TEST.includes(st)||next.st==='lab'||next.st==='done')return next;
  let j=P.indexOf(st)+1;while(j<P.length-1&&(P[j]==='lab'||(F6_DEFSKIP[t]||[]).includes(P[j])))j++;return {st:'lab',for:P[j]}}
function prosthesisLabStages(t){const P=PR2.PATH[t]||PR2.PATH.fix,i=P.indexOf('lab');return P.slice(i+1).filter((s,k,a)=>s!=='lab'&&s!=='done'&&a.indexOf(s)===k)}
function prosthesisTaskNote(k){if(k.kind==='labready'){const s=(k.info||'').split('|')[2];return s&&PR2.BK[s]?PR2.BK[s][1]:''}return k.kind==='pfail'?'برداشتن ایمپلنت':k.kind==='repair'?'ترمیم بعد از تحویل'+(PR2.REP[k.info]?' — '+PR2.REP[k.info]:''):k.kind==='book'&&k.info==='reimp'?'کاشت دوباره (شکست ایمپلنت)':''}
function prosthesisLabNeedReason(x){return x.redo?`اصلاح ${esc(pr2Lbl(x.after))} (بار ${fa(x.redo)})؛ سفارش اصلاح به لابراتوار ثبت نشده`:x.repair?'ترمیم بعد از تحویل؛ سفارش دوباره‌ی لابراتوار ثبت نشده':x.after&&x.after!=='tryin'?`مرحله‌ی بعد: ساخت ${esc(pr2Lbl(x.after))}؛ سفارش لابراتوار ثبت نشده`:'قالب گرفته شده؛ سفارش لابراتوار ثبت نشده'}
const pr2CallBtns=t=>`<button class="btn sm" type="button" data-p2call="resume" data-pid2="${esc(t.plan)}">ادامه می‌دهد</button><button class="btn sm ghost" type="button" data-p2call="stop" data-pid2="${esc(t.plan)}">ادامه نمی‌دهد</button>`;
function addProsthesisCallItem(R,t,td){const late=dDiff(td,t.due);R.push({pid:t.plan,c:'cons',name:t.name,why:'درمان پروتز به خواست بیمار متوقف شده؛ تماس دوباره'+(t.info&&PSTN[t.info]?' (مرحله‌ی '+esc(pr2Lbl(t.info))+')':'')+(late>0?` · <b class="late">${fa(late)} روز عقب</b>`:''),w:32+Math.min(late,10),
  act:`<button class="btn sm main" type="button" data-p2call="resume" data-pid2="${esc(t.plan)}">ادامه می‌دهد</button>`,extra:tel(t.phone)+`<button class="btn sm ghost" type="button" data-p2call="stop" data-pid2="${esc(t.plan)}">ادامه نمی‌دهد</button>`+fileBtn(t.plan,t.name,'pros')})}
function addProsthesisDecisionItems(R,A){QPDEC.filter(x=>!A.some(a=>a.plan===x.id)).forEach(x=>R.push({pid:x.id,c:'pros',name:x.name,why:x.repair?'نوبت ترمیم بعد از تحویل انجام شد؛ نتیجه را ثبت کنید (حل شد / سفارش دوباره‌ی لابراتوار)':`${esc(pr2Lbl(x.stage,x.type))} انجام شد؛ «تأیید» یا «اصلاح» را ثبت کنید`+(x.redo?` · تا حالا ${fa(x.redo)} بار اصلاح`:''),w:48,
  act:`<button class="btn sm main" type="button" data-file="${esc(x.id)}" data-fname="${esc(x.name)}" data-ftab="pros">ثبت نتیجه</button>`}))}
/* lab order specs: impression method, redo count */
/* lab order specs: impression method, redo count; paused-prosthesis warning first (owner 2026-11-13) */
function labSpecs(d){const paused=pausedProsthesisBadgeHTML(d);
  /* the clinic side sees the lab progress on every order card */const c=labCurrentStepText(d||{});const S=[d.for&&LFOR[d.for]&&'ساخت: '+LFOR[d.for],d.pon&&d.pon.length&&'پونتیک: '+toothTxt(d.pon),d.type,d.mat,d.meth&&PR2.METH[d.meth]&&'قالب: '+PR2.METH[d.meth],d.abut&&'اباتمنت '+d.abut,d.ret,d.shade&&'رنگ '+d.shade,d.sys].filter(Boolean).map(v=>`<span>${esc(v)}</span>`).join('');
  return paused+(((d.redo?`<span class="p2redo">اصلاح ${fa(d.redo)}${d.redoFor?' · '+esc(pr2Lbl(d.redoFor)):''}</span>`:'')+S)+(d&&d.wt?`<span>${esc(d.wt)}</span>`:'')+(c?`<span class="l2cur">${esc(c)}</span>`:''))}
/* prosthesis board / list cards */
function prosthesisFlagHtml(x){return x.stage==='pause'?`<div class="meta"><b class="late">متوقف${x.pause&&x.pause.stop?' — ادامه نمی‌دهد':''}</b>${x.pause&&x.pause.until&&!x.pause.stop?' · تماس '+esc(jDay(x.pause.until)):''}</div>`:x.stage==='fail'?'<div class="meta"><b class="late">شکست ایمپلنت</b></div>':x.repair?`<div class="meta"><b class="late">مشکل بعد از تحویل: ${esc(PR2.REP[x.repair]||'')}</b></div>`:x.wait?'<div class="meta"><b>نتیجه‌ی تست ثبت نشده</b></div>':''}
