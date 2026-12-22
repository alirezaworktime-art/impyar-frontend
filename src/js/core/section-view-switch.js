/* ---------- views + polling ---------- */
let VTIMER=null;
/* show one of the extra views (or none) and start its loading / refresh timer */
function showExtra(v){['cal','pros','lab','dash','pday','users','wb','acc','rx','fin'].forEach(k=>{const el=$('view'+k[0].toUpperCase()+k.slice(1));if(el)el.hidden=v!==k});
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
  if(v==='dash'){loadDash();try{mrApply()}catch(e){}}
  /* views without a tab of their own: other clinics, lab feedback */
  const oc=$('viewOc');if(oc)oc.hidden=v!=='oc';
  const lf=$('viewLf');if(lf)lf.hidden=v!=='lf'}
