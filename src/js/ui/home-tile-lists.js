/* ---------- ui: مربع‌های بزرگ + فهرست «همین الان» برای همه‌ی نقش‌ها ---------- */
let TILE='';
const TSAVE=(()=>{try{return JSON.parse(localStorage.getItem('implantTile')||'{}')}catch(e){return {}}})();
const tOpen=(ks,h)=>TASKS.filter(t=>!t.done&&ks.includes(t.kind)&&dDiff(t.due,tDay())<=h).length;
const apToday=f=>QAPPT.filter(a=>a.st==='set'&&a.day===tDay()&&f(a.kind)).length;
const SG_K=['surg','tooth','soft'],CK_K=['chks','postop','suture','chkp','check'];
const sdItems=()=>QITEMS.filter(x=>x.sg&&x.sg.lastDay&&!x.sg.dis);/* m45b: no 60-day limit */
/* The home tiles of every role, in order (feature data such as counts is read when the tiles are drawn). */
const TILES={
  staff:()=>[
    {k:'plan',c:'plan',l:'طرح درمان امروز',s:'ارجاع به پزشک طرح درمان',n:QITEMS.filter(x=>['waiting','reviewing','consult','consulting'].includes(x.queue)).length+QINT.filter(x=>x.st==='filled').length,view:'recep'},
    {k:'fol',c:'cons',l:'پیگیری‌ها',s:'تماس با بیماران',n:tOpen(['fol1','fol4','fol3','numb','week','pweek','collect','paylost','payok','afup'],0)+TASKS.filter(t=>!t.done&&t.kind==='book'&&t.info!=='cont'&&dDiff(tDay(),t.due)>30).length,view:'recep'},
    {k:'surg',c:'surg',l:'نوبت‌دهی',s:'نوبت‌های امروز و صف نوبت‌دهی',n:apToday(k=>SG_K.includes(k))+TASKS.filter(t=>!t.done&&t.kind==='book'&&(t.info==='cont'||dDiff(tDay(),t.due)<=30)).length,view:'recep'},
    {k:'bkd',c:'chk',l:'تقویم نوبت‌ها',s:'فهرست روزها، هفته و ماه',n:countGivenAppointments(),view:'recep'},
    {k:'sdone',c:'surg',l:'جراحی‌شده‌ی امروز',s:'دارو، مراقبت، تسویه، ترخیص',n:sdItems().length+QSET.length,view:'recep'},
    {k:'chk',c:'chk',l:'چکاپ و بخیه',s:'چکاپ جراحی و پروتز',n:apToday(k=>CK_K.includes(k)||(!AGRP.sg.includes(k)&&!AGRP.pr.includes(k)&&!AGRP.cs.includes(k)&&!AGRP.cp.includes(k)))+tOpen(['suture'],1)+tOpenR('chk',1),view:'recep'},
    {k:'unc',c:'chk',l:'انکاوری',s:'۳ تا ۴ ماه بعد از جراحی',n:apToday(k=>k==='uncover')+tOpen(['uncover','recall','aexam'],0)+tOpenR('unc',0),view:'recep'},
    {k:'pros',c:'pros',l:'نوبت پروتز',s:'قالب‌گیری، تست، تحویل',n:apToday(k=>AGRP.pr.includes(k))+tOpen(['labready','impr','pcall','pfail','repair'],1)+tOpenR('pros',1)+QPIDLE.length+QLAB.length+QF6.length,view:'recep'},
    {k:'arcp',c:'arch',l:'+ پرونده‌ی جا مانده',s:'ورود پرونده‌ی کاغذی بیماران قبلی',n:0,a6:1},
    labFollowupTile(),
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی بیماران',n:0,tab:'tabList'},
    {k:'dm6',c:'fin',l:DM6_ROLES.staff,s:'خرج از تنخواه، درخواست پرداخت، مدرک',n:0,dm6:1}],
  doctor:()=>[
    {k:'plan',c:'plan',l:'طرح درمان امروز',s:'بیماران ارجاع‌شده از پذیرش',n:QITEMS.filter(x=>x.queue==='waiting'||x.queue==='reviewing').length,tab:'tabQueue'},
    {k:'new',c:'plan',l:'طرح درمان جدید',s:'بدون پذیرش قبلی',n:0,tab:'tabNew',act:1},
    {k:'rx',c:'chk',l:'نسخه و دستورات',s:'قالب‌های بعد از جراحی',n:0,tab:'tabRx'},
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی طرح‌ها',n:0,tab:'tabList'}],
  consultant:()=>[
    {k:'cons',c:'cons',l:'مشاوره',s:'بیماران منتظر مشاور',n:QITEMS.filter(x=>x.queue==='consult'||x.queue==='consulting'||x.settle==='pending').length,tab:'tabQueue'},
    {k:'set',c:'set',l:'تنظیمات',s:'تعرفه‌ها و پزشکان',n:0,tab:'tabSet',act:1},
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی بیماران',n:0,tab:'tabList'},
    {k:'dm6',c:'fin',l:DM6_ROLES.consultant,s:'درخواست و پیگیری پرداخت',n:0,dm6:1}],
  surgery:()=>{const due=apToday(k=>AGRP.pr.includes(k))+QPREF.length;return [
    {k:'surg',c:'surg',l:'جراحی',s:'بیماران ارجاع‌شده برای جراحی',n:QITEMS.filter(x=>x.queue==='surgery').length,tab:'tabQueue'},
    {k:'chk',c:'chk',l:'ویزیت و کشیدن بخیه',s:'نوبت‌های امروز',n:apToday(k=>CK_K.includes(k)),tab:'tabQueue'},
    {k:'unc',c:'chk',l:'انکاوری',s:'نوبت‌های امروز',n:apToday(k=>k==='uncover'),tab:'tabQueue'},
    {k:'pros',c:'pros',l:'پروتز',s:QLABN.length&&!due?fa(QLABN.length)+' سفارش لاب ثبت نشده':QPREF.length?fa(QPREF.length)+' بیمار ارجاع‌شده':'نوبت‌های امروز و مراحل',n:due+QLABN.length,tab:'tabPday'},
    {k:'cal',c:'chk',l:'تقویم',s:'نوبت‌های این هفته',n:0,tab:'tabCal'},
    {k:'arch',c:'arch',l:'بایگانی',s:'بیماران جراحی‌شده',n:0,tab:'tabList'}]},
  lab:()=>L4T.map(([k,l],i)=>({k:'s_'+k,c:['lab','surg','cons','pros'][i],l,s:'کارهای این مرحله',n:LB.items.filter(x=>l4Act(x)&&l4F(x)===k).length,seg:'s_'+k})),
  inventory:()=>[
    {k:'fix',c:'surg',l:'فیکسچرها',s:'ایمپلنت‌ها',n:0,iseg:'fix'},
    {k:'acc',c:'pros',l:'هیلینگ، کاور و مواد',s:'مصرفی',n:0,iseg:'acc'},
    {k:'log',c:'arch',l:'گردش انبار',s:'ورود و خروج',n:0,iseg:'log'},
    {k:'cnt',c:'chk',l:'انبارگردانی',s:'شمارش و اختلاف',n:0,iseg:'cnt'},
    {k:'po',c:'fin',l:'سفارش خرید',s:'سفارش، دریافت، تطبیق',n:0,iseg:'po'},
    {k:'rep',c:'plan',l:'گزارش‌ها',s:'موجودی، خرید، مصرف',n:0,iseg:'rep'},
    {k:'ifin',c:'fin',l:'خرید و بها',s:'تأمین‌کنندگان، بهای مصرف و اقلام',n:0,iseg:'ifin'},{k:'icat',c:'plan',l:'تطبیق با فهرست جراحی',s:'اقلام خارج از فهرست ایمپلنت‌ها',n:0,iseg:'icat'},
    {k:'dm6',c:'fin',l:DM6_ROLES.inventory,s:'درخواست و پیگیری پرداخت',n:0,dm6:1}],
  accountant:()=>groupFinanceTiles('accountant',[
    {k:'xl',c:'fin',l:'دفتر اکسل',s:'فرم ثبت، محاسبات، تعرفه‌ها، گزارش‌ها',n:0,fsec:'xform'},
    {k:'chq',c:'fin',l:'چک‌های سررسید',s:'تا یک هفته‌ی آینده',n:0,fsec:'rcv'},
    {k:'fin',c:'fin',l:'حسابداری کامل',s:'اسناد، دفاتر، گزارش‌ها',n:0,fsec:'dash'},
    {k:'inv',c:'set',l:'انبار و گزارش‌ها',s:'ارزش انبار، خرید، مصرف',n:0,iseg:'rep'},
    {k:'oc',c:'surg',l:'سایر کلینیک‌ها',s:'کارکرد و دریافتی پزشک در کلینیک‌های دیگر',n:0,oseg:'rep'},
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی بیماران',n:0,tab:'tabList'}]).concat([
    dailySummaryTile()]),
  manager:()=>groupFinanceTiles('manager',[
    {k:'dash',c:'plan',l:'داشبورد و گزارش‌ها',s:'عملکرد کلینیک و گزارش‌های مدیریتی',n:0,tab:'tabDash'},
    {k:'fin',c:'fin',l:'حسابداری کامل',s:'اسناد و گزارش‌ها',n:0,tab:'tabFin'},
    {k:'acc',c:'fin',l:'صندوق و هزینه',s:'حسابداری ساده',n:0,tab:'tabAcc'},
    {k:'inv',c:'set',l:'انبار و گزارش‌ها',s:'موجودی، خرید، مصرف',n:0,iseg:'rep'},
    {k:'users',c:'set',l:'کاربران و حضور',s:'حساب‌ها و سابقه',n:0,tab:'tabUsers'},
    {k:'cal',c:'chk',l:'تقویم',s:'نوبت‌ها',n:0,tab:'tabCal'},
    {k:'pros',c:'pros',l:'پروتز و لابراتوار',s:'تابلوی مراحل',n:0,tab:'tabPros'},
    {k:'set',c:'set',l:'تنظیمات',s:'تعرفه‌ها، پزشکان، رضایت‌نامه',n:0,tab:'tabSet',act:1},
    labFollowupTile(),
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی بیماران (فقط‌خواندنی)',n:0,tab:'tabList'},
    {k:'lev',c:'pros',l:'نظارت لابراتوار',s:'چه کسی، چه کاری، چه زمانی',n:0},
    {k:'lfm',c:'lab',l:'تعامل لابراتوار و پزشک',s:'مشکل کارهای لابراتوار (فقط دیدن)',n:0,lseg:'all'}],[
    {k:'dr',c:'fin',l:'گزارش پزشکان',s:'کارکرد روزانه، کارکرد به ریز، تجمیعی و قابل پرداخت هر پزشک',n:0,dr:1},
    {k:'m43',c:'cons',l:'تعرفه و سهم پزشکان',s:'تعرفه‌ی بیمار · سهم پزشک هر خدمت',n:0,act:1,tab:'m43Open'}]).concat([
    {k:'lfmr',c:'cons',l:'گزارش ایرادهای لابراتوار',s:'تعداد بیمار هر کلینیک به تفکیک نوع ایراد',n:0,lseg:'rpt'},
    dailySummaryTile()]),
  oclin:()=>{const d=OC.d,td=tDay(),tw=d?d.works.filter(w=>w.day===td):[],soon=d?d.chq.filter(c=>c.due<=dAdd(td,7)).length:0;return [
  {k:'add',c:'surg',l:'ثبت کار',s:tw.length?`امروز ${fa(tw.length)} بیمار · ${fa(tw.reduce((a,w)=>a+w.amount,0)/1e6)} میلیون ریال`:'کارهای امروز در هر کلینیک',n:tw.length,oseg:'add'},
  {k:'rep',c:'plan',l:'کارکرد و درآمد',s:'روزانه، ماهانه، ریز کارها',n:0,oseg:'rep'},
  {k:'pay',c:'fin',l:'دریافتی‌ها و چک‌ها',s:soon?`${fa(soon)} چک سررسید تا یک هفته`:'انتقال، واریز، چک، نقد',n:soon,oseg:'pay'},
  {k:'cl',c:'set',l:'کلینیک‌ها و تعرفه‌ها',s:'انتخاب کلینیک‌ها، تعرفه، مانده',n:0,oseg:'cl'}]},
  lfdoc:()=>{const C=lfCases();return [
  {k:'lfnew',c:'surg',l:'ثبت مشکل تازه',s:'کار کدام کلینیک و کدام بیمار مشکل دارد',n:0,lseg:'new'},
  {k:'lfrep',c:'cons',l:'از لابراتوار — منتظر شما',s:'پاسخ‌ها و ایرادهای لابراتوار',n:C.filter(c=>c.st==='doc').length,lseg:'rep'},
  {k:'lfver',c:'chk',l:'منتظر تأیید شما',s:'لابراتوار خاتمه داده؛ رضایت یا نارضایتی',n:C.filter(c=>c.st==='closed'&&!c.verdict).length,lseg:'ver'},
  {k:'lflab',c:'lab',l:'در دست لابراتوار',s:'ارسال‌شده و منتظر لابراتوار',n:C.filter(c=>c.st==='lab').length,lseg:'lab'},
  {k:'lfall',c:'arch',l:'همه‌ی پرونده‌ها',s:'جستجو، گزارش و خروجی اکسل',n:0,lseg:'all'}]},
  lflab:()=>{const C=lfCases(),q=C.filter(c=>c.st==='lab');return [
  {k:'lfq',c:'surg',l:'صف لابراتوار',s:q.length?`${fa(q.filter(c=>c.pri==='urgent').length)} فوری · ${fa(q.filter(lfLate).length)} عقب‌افتاده`:'مشکل‌های رسیده از پزشک',n:q.length,lseg:'q'},
  {k:'lfnew2',c:'chk',l:'ثبت ایراد برای پزشک',s:'قالب، اسکن یا دستور کار مشکل دارد',n:0,lseg:'new'},
  {k:'lfdoc',c:'cons',l:'نزد پزشک',s:'پاسخ داده‌اید؛ منتظر پزشک',n:C.filter(c=>c.st==='doc').length,lseg:'doc'},
  {k:'lfdone',c:'fin',l:'خاتمه‌یافته',s:'با نتیجه و رضایت پزشک',n:C.filter(c=>c.st==='closed').length,lseg:'done'},
  {k:'lfall',c:'arch',l:'همه‌ی پرونده‌ها',s:'جستجو، گزارش و خروجی اکسل',n:0,lseg:'all'}]},
  lfnazer:()=> { const C = lfCases(); return [{ k: 'lfrpt', c: 'cons', l: 'گزارش ایرادها', s: 'تعداد بیمار هر کلینیک به تفکیک تاریخ و نوع ایراد', n: 0, lseg: 'rpt' }, { k: 'lfall', c: 'arch', l: 'همه‌ی پرونده‌ها', s: 'جستجو و خروجی اکسل (فقط دیدن)', n: C.length, lseg: 'all' }] }
};
function dailySummaryTile(){return {k:'dm8',c:'fin',l:'خلاصه‌ی روز و یادآورها',s:'دریافتی، صندوق، نوبت‌ها و موارد پیگیری',n:(DM6.n||{}).rem||0,dm8:1}}
const TILE_HD={staff:{plan:'بیماران امروز برای طرح درمان',fol:'پیگیری‌ها و تماس‌ها',surg:'نوبت‌دهی',sdone:'جراحی‌شده‌ی امروز',chk:'چکاپ و بخیه',unc:'انکاوری',pros:'نوبت پروتز',q:'',bkd:'تقویم نوبت‌ها',pay:'مالی بیماران — نام بیمار را جستجو کنید و «پرونده» را بزنید تا پرداخت‌هایش باز شود'},
  consultant:{cons:'بیماران منتظر مشاور',chq:'چک‌های سررسید (تا یک هفته‌ی آینده)',und:'بیماران مردد (طرح تأییدنشده)',pay:'مالی بیماران — نام بیمار را جستجو کنید و «پرونده» را بزنید تا پرداخت‌هایش باز شود'},
  surgery:{surg:'جراحی امروز',chk:'ویزیت و کشیدن بخیه — امروز',unc:'انکاوری — امروز'},doctor:{plan:'بیماران امروز برای طرح درمان'}};
// The home tiles of the current role.
function tileList(){
  if(dm4On()){try{M1.more=true}catch(e){}}
  let L=roleTiles();
  if(MQ_HOME[ROLE]){const n=ROLE==='manager'?0:workQueueItems().length;L=[{k:'q',c:'q',l:ROLE==='manager'?'تابلو':'صف من',s:'',n,tab:'tabQueue',view:ROLE==='staff'?'recep':undefined}].concat(L)}
  L=L.filter(t => !(t.k === 'q' && ROLE !== 'manager') && t.k !== 'lfm' && t.k !== 'lfmr' && t.k !== 'oc');
  if(!dm4On())return L;
  // the dashboard tile comes right after the finance tile («مالی»)
  const d = L.findIndex(t => t.k === 'dash'), m = L.findIndex(t => t.k === 'm1'); if (d >= 0 && m >= 0 && d !== m + 1) { const [x] = L.splice(d, 1); L.splice(L.findIndex(t => t.k === 'm1') + 1, 0, x) } return L}

function roleTiles(){const f=TILES[ROLE];return f?f():[]}
/* renderTiles: earlier versions replaced by the layer below (dead at run time), folded away */
function drawTiles(){let el=$('tiles');if(!el){el=document.createElement('div');el.id='tiles';el.className='hts';const w=document.querySelector('.wrap');if(!w)return;w.insertBefore(el,w.firstChild)}
  const L=tileList(),C=TCOUNT[ROLE]||[];el.dataset.n=L.length;el.hidden=!ROLE||!L.length||TILE_HIDE;
  el.innerHTML=L.map(t=>{const counted=C.includes(t.k),zero=counted&&!t.n;
    return `<button type="button" class="htile x tc-${t.c}${zero?' zero':''}${t.k==='q'?' hq':''}" data-tile="${t.k}" aria-current="${TILE===t.k}" title="${esc(t.s||'')}"><span class="hi">${tIco(t.k)}</span><span class="hn">${t.n?fa(t.n):counted?'—':''}</span><span class="hl">${esc(t.l)}</span><span class="hs">${esc(t.s||'')}</span></button>`}).join('');
  tileHead()}

/* the finance tiles that live inside the one money tile are taken off the home screen */
function mergeFinanceTiles() { try { const el = $('tiles'); if (el && dm4On()) {
      DM4_HIDE.forEach(k => { const b = el.querySelector('[data-tile="' + k + '"]'); if (b) b.remove() }); el.dataset.n = el.querySelectorAll('.htile').length;
      const m = el.querySelector('[data-tile="m1"]'); if (m) { if (findOpenFinanceView()) m.setAttribute('aria-current', 'true'); const s = m.querySelector('.ts'); if (s) s.textContent = 'دریافت و چک، هزینه و صندوق، پزشکان، گزارش‌ها' } } } catch (e) { console.error('dm4 tiles', e) } }

/* help button in the bar and the «new here?» banner above the tiles */
function showStartGuide() { try { const has = typeof ROLE !== 'undefined' && !!ROLE && !!DM9_S[ROLE];
    let h = $('dm9Help'); const th = $('themeBtn'); if (has && !h && th && th.parentNode) { h = document.createElement('button'); h.className = 'tab'; h.id = 'dm9Help'; h.type = 'button'; h.title = 'راهنمای شروع کار'; h.innerHTML = '<span aria-hidden="true" style="font-weight:800">؟</span><span>راهنما</span>'; th.parentNode.insertBefore(h, th) } if (h) h.hidden = !has;
    let b = $('dm9Ban'); const el = $('tiles'); if (!has || dm9Seen() || !el || !el.parentNode) { if (b) b.remove(); return }
    if (!b) { b = document.createElement('div'); b.id = 'dm9Ban'; b.innerHTML = '<b>تازه شروع کرده‌اید؟</b><span>راهنمای کوتاه این کارتابل نشان می‌دهد از کجا شروع کنید.</span><button type="button" class="btn sm" id="dm9BanGo">راهنمای شروع</button><button type="button" class="btn sm ghost" id="dm9BanNo">نمی‌خواهم</button>' }
    if (b.nextElementSibling !== el) el.parentNode.insertBefore(b, el) } catch (e) { } }

function renderTiles(){
  if(!ROLE)cleanLoginScreen();
  else{
    drawTiles();
    try{renderIdleProsthesisList()}catch(e){}
    try{syncTileStrip()}catch(e){}
    updateScreenTitle()}
  mergeFinanceTiles();
  showStartGuide()}
