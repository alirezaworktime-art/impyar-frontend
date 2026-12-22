/* ---- manager report: work per assistant ---- */
try{MRR[3][1].push(['asst','کار دستیاران به تفکیک دندان','r',[]]);MRD.asst={k:'asst',t:'کار دستیاران به تفکیک دندان',g:'نوبت‌ها و پرسنل',rg:'r',f:[],p:[]};
  MRV.asst=(j,T)=>{const F=j.fails||{};return `<div class="kpis">${KP('شکست پایه در انتظار برداشتن',fa(F.wait||0))}${KP('منتظر کاشت دوباره',fa(F.due||0))}${KP('کاشت دوباره انجام شد',fa(F.re||0))}${KP('شکست کامل (پروتز متوقف)',fa(F.open||0))}</div>`+
    T('asst','کار هر دستیار در جلسه‌های جراحی',[cS('by','دستیار'),cS('sec','بخش',r=>(SEC[r.sec]||{}).t||r.sec),cN('n','تعداد (دندان / مورد)'),cN('ses','جلسه'),cN('pl','بیمار')],(j.rows||[]).sort((a,b)=>String(a.by).localeCompare(b.by,'fa')||b.n-a.n),{sum:['n','ses']})}}catch(e){}

