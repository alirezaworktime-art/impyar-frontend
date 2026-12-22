/* ---------- views + polling ---------- */
let VTIMER=null;
/* show one of the extra views (or none) and start its loading / refresh timer */
function showExtra(v){['cal','pros','lab','dash','pday','users','wb','acc','rx','fin'].forEach(k=>{const el=$('view'+k[0].toUpperCase()+k.slice(1));if(el)el.hidden=v!==k});
  [['tabCal','cal'],['tabPros','pros'],['tabLab','lab'],['tabDash','dash'],['tabPday','pday'],['tabUsers','users'],['tabWb','wb'],['tabAcc','acc'],['tabRx','rx'],['tabFin','fin']].forEach(([t,k])=>$(t).setAttribute('aria-current',v===k));
  clearInterval(VTIMER);VTIMER=null;
  if(v==='cal'){loadCalendar();VTIMER=setInterval(()=>{if(!document.hidden)loadCalendar()},30000)}
  if(v==='pros'){loadProsthesisBoard();VTIMER=setInterval(()=>{if(!document.hidden)loadProsthesisBoard()},20000)}
  if(v==='pday'){loadProsthesisDayBoard();VTIMER=setInterval(()=>{if(!document.hidden)loadProsthesisDayBoard()},30000)}
  if(v==='users'){UA.edit=null;loadStaffAccounts();loadAttendanceReport()}
  if(v==='wb')loadWinBackList();
  if(v==='acc')initCashAccounting();
  if(v==='rx')loadPostOpTemplates();
  if(v==='fin')loadFinancePanel();
  if(v==='lab'){pollLabOrders(true);VTIMER=setInterval(()=>pollLabOrders(false),8000)}
  if(v==='dash'){loadManagerDashboard();try{applyManagementReports()}catch(e){}}
  /* views without a tab of their own: other clinics, lab feedback */
  const oc=$('viewOc');if(oc)oc.hidden=v!=='oc';
  const lf=$('viewLf');if(lf)lf.hidden=v!=='lf'}
