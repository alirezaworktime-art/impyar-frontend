/* ---- perf1: capped work lists + unchanged-queue skip ---- */
let QH='',SDCAP=30,SD_TOT=0,SD_ON=false,MQCAP=30,MQ_TOT=0,MQ_ON=false;const TCAP={};
const capBtn=(k,tot,cap)=>tot>cap?`<button class="btn sm ghost capmore" type="button" data-capmore="${k}">نمایش ${fa(Math.min(30,tot-cap))} مورد دیگر (${fa(tot-cap)} مانده)</button>`:'';
__onReady(()=>{document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-capmore]');if(!b)return;const k=b.dataset.capmore;
  if(k==='sd'){SDCAP+=30;renderDischargeList()}else if(k==='mq'){MQCAP+=30;renderWorkQueue()}else if(k.startsWith('t:')){const t=k.slice(2);TCAP[t]=(TCAP[t]||30)+30;renderTasks()}});});

