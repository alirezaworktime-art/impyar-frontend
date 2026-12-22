/* ---------- roles, live queue, reception ---------- */
let ROLE='',LROLE='staff',QV='',QITEMS=[],QSEEN=null,QTIMER=null,QBUSY=false,RC_EDIT=null,RC_REOPEN=null,BACK_TO_Q=false;
const QPOLL=CF_ON?3000:5000;
const ROLE_LBL={staff:'منشی',doctor:'پزشک طرح درمان',consultant:'مشاور',surgery:'پزشک',inventory:'انباردار',lab:'لابراتوار',manager:'مدیر',accountant:'حسابدار',oclin:'سایر کلینیک‌ها',lf:'تعامل لابراتوار و پزشک',lfdoc:'پزشک — تعامل با لابراتوار',lflab:'لابراتوار — تعامل با پزشک',lfnazer:'ناظر — تعامل لابراتوار و پزشک'};
function applyRole(){document.body.dataset.role=ROLE||'';try{$('attBtn').hidden=!ROLE||!CF_ON}catch(e){}document.querySelectorAll('#nav [data-role]').forEach(b=>b.hidden=!b.dataset.role.split(' ').includes(ROLE)||(['tabInv','tabCal','tabPros','tabLab','tabDash','tabPday','tabWb','tabAcc','tabRx','tabFin'].includes(b.id)&&!CF_ON));$('undBtn').hidden=true;$('whoami').textContent=ROLE?(USERNAME?USERNAME+' · ':'')+(ROLE_LBL[ROLE]||'')+(SET.clinic?' · '+SET.clinic:''):'';$('qTitle').textContent=ROLE==='consultant'?'کارتابل مشاور':ROLE==='surgery'?'بیماران ارجاع‌شده برای جراحی':'بیماران در صف انتظار';
  /* tiles (was js/core/001-perf1.js) */try{renderTiles()}catch(e){}
  /* ux6 (2) (owner, 2026-11-04): «⏱ حضور» only for a personal account */markSharedAccount();
  /* lf1 (was js/lab/022-lf1.js) */if(LF_ROLES[ROLE]){try{$('attBtn').hidden=true}catch(e){}}
  /* m42 (owner, 2026-11-17, was js/security/090-m42.js): «تغییر کارتابل» button */try{M42H.swShow()}catch(e){}
  /* m54a/m54c (was js/reception/121-m54a.js) */removeExtraDetailButtons()}
/* the first screen of the role, without tiles */
function openRoleView(){if(ROLE==='lab'){show('lab');return}if(ROLE==='accountant'){show('fin');return}if(ROLE==='manager'){show('dash');return}if(ROLE==='inventory'){show('inv');renderInventoryPage();pollInventory(true);return}if(ROLE==='staff'){show('recep');resetReceptionForm()}else show('queue');renderQueue();pollQueue(false);if(CF_ON&&(ROLE==='doctor'||ROLE==='consultant'))pollInventory(true)}

/* then the tile that was open last time (or the first one) */
function openRoleViewAndTile(){openRoleView();try{if(!TILE||!tileList().some(t=>t.k===TILE))TILE=TSAVE[ROLE]||'';goTile(TILE||(tileList()[0]||{}).k,{keep:1})}catch(e){console.error(e)}}

function home(){window.DM3_IN_HOME=1;
  try{
    if(LF_ROLES[ROLE]){show('lf');goTile((TSAVE&&TSAVE[ROLE])||'')}
    else if(ROLE==='oclin'){show('oc');const k=(TSAVE&&TSAVE.oclin)||'add';goTile(k)}
    else{
      if(MQ_HOME[ROLE]){TILE=TSAVE[ROLE]&&TSAVE[ROLE]!=='q'&&tileList().some(t=>t.k===TSAVE[ROLE])?TSAVE[ROLE]:'q'}
      openRoleViewAndTile();
      try{if(ROLE==='manager'){initWorkQueue();goTile('q',{keep:1})}}catch(e){console.error(e)}}}
  finally{window.DM3_IN_HOME=0}
  try{showRoleHomeTiles()}catch(e){console.error('dm3 home',e)}}
let AC=null;function beep(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;[0,0.18].forEach((d,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=i?1046:784;g.gain.setValueAtTime(0.0001,t+d);g.gain.exponentialRampToValueAtTime(0.25,t+d+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+d+0.16);o.connect(g).connect(AC.destination);o.start(t+d);o.stop(t+d+0.17)})}catch(e){}}
function startPoll(){stopPoll();if(FS_ON){fsListen();return}QTIMER=setInterval(()=>pollQueue(false),QPOLL)}
function stopPoll(){if(QTIMER)clearInterval(QTIMER);QTIMER=null;if(FS_ON)fsStopListen()}
let LAST_ACT=Date.now(),LAST_POLL=0;__onReady(()=>{['pointerdown','keydown','touchstart','wheel'].forEach(e=>addEventListener(e,()=>{const idle=Date.now()-LAST_ACT>QIDLE;LAST_ACT=Date.now();if(idle)pollQueue(false)},{passive:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ROLE)pollQueue(false)});});
const QIDLE=15*60*1000;
/* the queue of this role, asked for again and again; force: now, whatever the page is doing */
function pollQueue(force){
  /* lab-feedback roles load their own data */
  if(LF_ROLES[ROLE]){if(force||Date.now()-LF.at>25000)loadLabCases(true);return Promise.resolve()}
  /* «سایر کلینیک‌ها» has no queue */
  if(ROLE==='oclin')return Promise.resolve();
  return loadQueue(force)}

async function loadQueue(force){if(ROLE==='inventory'||ROLE==='lab'||ROLE==='accountant')return;if(!ROLE||QBUSY)return;if(!force){if(document.hidden)return;if(Date.now()-LAST_ACT>QIDLE&&Date.now()-LAST_POLL<30000)return}LAST_POLL=Date.now();if(FS_ON&&FS_UNSUB.length){fsRebuild(ROLE);return}QBUSY=true;
  try{const j=await api('queue',{ver:force?'':QV,qh:force?'':QH},{prio:'poll'});if(j&&j.qh)QH=j.qh;setLive(true);applyQueue(j);if(j&&j.sv&&SV&&j.sv!==SV){SV=j.sv;api('ping',{},{prio:'bg'}).then(p=>{if(p.settings)applySettings(p.settings)}).catch(()=>{})}if(j&&j.sv)SV=j.sv}
  catch(e){if(e.message!=='aborted')setLive(false)}finally{QBUSY=false}}
const NEWQ={doctor:'waiting',consultant:'consult',surgery:'surgery'};
let SV='';
