/* ---------- views + polling ---------- */
let VTIMER=null;
function showExtra__0(v){['cal','pros','lab','dash','pday','users','wb','acc','rx','fin'].forEach(k=>{const el=$('view'+k[0].toUpperCase()+k.slice(1));if(el)el.hidden=v!==k});
  [['tabCal','cal'],['tabPros','pros'],['tabLab','lab'],['tabDash','dash'],['tabPday','pday'],['tabUsers','users'],['tabWb','wb'],['tabAcc','acc'],['tabRx','rx'],['tabFin','fin']].forEach(([t,k])=>$(t).setAttribute('aria-current',v===k));
  clearInterval(VTIMER);VTIMER=null;
  if(v==='cal'){loadCal();VTIMER=setInterval(()=>{if(!document.hidden)loadCal()},30000)}
  if(v==='pros'){loadPros();VTIMER=setInterval(()=>{if(!document.hidden)loadPros()},20000)}
  if(v==='pday'){loadPday();VTIMER=setInterval(()=>{if(!document.hidden)loadPday()},30000)}
  if(v==='users'){UA.edit=null;loadUsers();loadAttPerf()}
  if(v==='wb')loadWb();
  if(v==='acc')accInit();
  if(v==='rx')loadRx();
  if(v==='fin')loadFin();
  if(v==='lab'){pollLab(true);VTIMER=setInterval(()=>pollLab(false),8000)}
  if(v==='dash'){loadDash();try{mrApply()}catch(e){}}}
/* showExtra layer 1 (was js/core/001-perf1.js, oc1 «سایر کلینیک‌ها»): the other-clinics view */
function showExtra__1(v){showExtra__0(v);const el=$('viewOc');if(el)el.hidden=v!=='oc'}
/* showExtra (final) layer 2 (was js/lab/022-lf1.js, lf1 role plumbing): the lab-feedback view */
function showExtra(v){showExtra__1(v);const el=$('viewLf');if(el)el.hidden=v!=='lf'}
