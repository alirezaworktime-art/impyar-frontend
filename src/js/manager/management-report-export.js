/* exports */
function managementReportInfo(){const j=MRS.res;return ['بازه: '+managementRangeText(j),'فیلترها: '+managementFilterSummary(),'تهیه: '+(USERNAME||ROLE_LBL[ROLE]||'')+' · '+jalali(new Date()).slash+' '+new Date().toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})]}
function exportManagementExcel(){const S=MRTB.map(id=>financeTableExcelSheet('mr'+id)).filter(Boolean);if(!S.length)return;const inf=managementReportInfo();S.forEach(s=>{s.sub=inf.join(' · ')});exportExcelFile(S,cleanReportFileName(MRD[MRS.rep].t+' '+toEn(jalali(new Date()).dash)))}
function printManagementReport(){if(MRTB.length)printHtmlDocument(financeTablePrintDocument(MRTB.map(id=>'mr'+id),MRD[MRS.rep].t))}
async function exportManagementPdf(){if(!MRTB.length)return;const tabs=MRTB.map(id=>FTD['mr'+id]).filter(Boolean).map(d=>({title:d.title,sub:'',cols:d.cols,rows:d.rows,sum:d.sum}));const t=MRD[MRS.rep].t;
  const b=await buildReportPdf(t,managementReportInfo(),tabs,MRS.chart);downloadBlob(b,cleanReportFileName(t+' '+toEn(jalali(new Date()).dash))+'.pdf')}

__onReady(()=>{document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t||!t.closest('#mrBody'))return;
  if(t.dataset.mrrep){readManagementFilter();selectManagementReport(t.dataset.mrrep);return}
  if(t.dataset.mrpre){const k=t.dataset.mrpre;MRS.pk=k;if(k!=='c'){readManagementFilter();MRS.per=inventoryDateRange(k);renderManagementReports();runManagementReport()}else{document.querySelectorAll('[data-mrpre]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mrpre==='c'));const f=$('mrFrom');if(f)f.focus()}return}
  if(t.id==='mrGo'){runManagementReport();return}
  if(t.dataset.mrx){if(!MRS.res||MRS.res.kind!==MRS.rep){toast('اول «نمایش گزارش» را بزنید.',1);return}const k=t.dataset.mrx;t.disabled=true;try{if(k==='x')exportManagementExcel();else if(k==='p')printManagementReport();else await exportManagementPdf()}catch(err){toast('خروجی ساخته نشد: '+err.message,1)}finally{t.disabled=false}}});
document.addEventListener('input',e=>{const t=e.target;if(t&&(t.id==='mrFrom'||t.id==='mrTo')){MRS.pk='c';document.querySelectorAll('[data-mrpre]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mrpre==='c'))}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.closest&&e.target.closest('.mrbar')){e.preventDefault();runManagementReport()}});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='mrSel'){readManagementFilter();selectManagementReport(e.target.value)}});});

