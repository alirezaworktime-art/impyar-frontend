/* ---------- ui: مربع‌های بزرگ + فهرست «همین الان» برای همه‌ی نقش‌ها ---------- */
let TILE='';
const TSAVE=(()=>{try{return JSON.parse(localStorage.getItem('implantTile')||'{}')}catch(e){return {}}})();
const tOpen=(ks,h)=>TASKS.filter(t=>!t.done&&ks.includes(t.kind)&&dDiff(t.due,tDay())<=h).length;
const apToday=f=>QAPPT.filter(a=>a.st==='set'&&a.day===tDay()&&f(a.kind)).length;
const SG_K=['surg','tooth','soft'],CK_K=['chks','postop','suture','chkp','check'];
const sdItems=()=>QITEMS.filter(x=>x.sg&&x.sg.lastDay&&!x.sg.dis);/* m45b: no 60-day limit */
const TILES={
  staff:()=>[
    {k:'plan',c:'plan',l:'طرح درمان امروز',s:'ارجاع به پزشک طرح درمان',n:QITEMS.filter(x=>['waiting','reviewing','consult','consulting'].includes(x.queue)).length+QINT.filter(x=>x.st==='filled').length,view:'recep'},
    {k:'fol',c:'cons',l:'پیگیری‌ها',s:'تماس با بیماران',n:tOpen(['fol1','fol4','fol3','numb','week','pweek','collect','paylost','payok','afup'],0)+TASKS.filter(t=>!t.done&&t.kind==='book'&&t.info!=='cont'&&dDiff(tDay(),t.due)>30).length,view:'recep'},
    {k:'surg',c:'surg',l:'نوبت‌دهی',s:'نوبت‌های امروز و صف نوبت‌دهی',n:apToday(k=>SG_K.includes(k))+TASKS.filter(t=>!t.done&&t.kind==='book'&&(t.info==='cont'||dDiff(tDay(),t.due)<=30)).length,view:'recep'},
    {k:'sdone',c:'surg',l:'جراحی‌شده‌ی امروز',s:'دارو، مراقبت، تسویه، ترخیص',n:sdItems().length+QSET.length,view:'recep'},
    {k:'chk',c:'chk',l:'چکاپ و بخیه',s:'چکاپ جراحی و پروتز',n:apToday(k=>CK_K.includes(k)||(!AGRP.sg.includes(k)&&!AGRP.pr.includes(k)&&!AGRP.cs.includes(k)&&!AGRP.cp.includes(k)))+tOpen(['suture'],1)+tOpenR('chk',1),view:'recep'},
    {k:'unc',c:'chk',l:'انکاوری',s:'۳ تا ۴ ماه بعد از جراحی',n:apToday(k=>k==='uncover')+tOpen(['uncover','recall','aexam'],0)+tOpenR('unc',0),view:'recep'},
    {k:'pros',c:'pros',l:'نوبت پروتز',s:'قالب‌گیری، تست، تحویل',n:apToday(k=>AGRP.pr.includes(k))+tOpen(['labready','impr','pcall','pfail','repair'],1)+tOpenR('pros',1)+QPIDLE.length+QLAB.length,view:'recep'},
    {k:'wb',c:'arch',l:'بازگشت بیماران',s:'انصرافی‌ها، راکدها، چکاپ عقب‌افتاده',n:(typeof WB!=='undefined'&&WB.items?WB.items.length:0),tab:'tabWb'},
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی بیماران',n:0,tab:'tabList'}],
  doctor:()=>[
    {k:'plan',c:'plan',l:'طرح درمان امروز',s:'بیماران ارجاع‌شده از پذیرش',n:QITEMS.filter(x=>x.queue==='waiting'||x.queue==='reviewing').length,tab:'tabQueue'},
    {k:'new',c:'plan',l:'طرح درمان جدید',s:'بدون پذیرش قبلی',n:0,tab:'tabNew',act:1},
    {k:'rx',c:'chk',l:'نسخه و دستورات',s:'قالب‌های بعد از جراحی',n:0,tab:'tabRx'},
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی طرح‌ها',n:0,tab:'tabList'}],
  consultant:()=>[
    {k:'cons',c:'cons',l:'مشاوره',s:'بیماران منتظر مشاور',n:QITEMS.filter(x=>x.queue==='consult'||x.queue==='consulting'||x.settle==='pending').length,tab:'tabQueue'},
    {k:'set',c:'set',l:'تنظیمات',s:'تعرفه‌ها و پزشکان',n:0,tab:'tabSet',act:1},
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی بیماران',n:0,tab:'tabList'}],
  surgery:()=>[
    {k:'surg',c:'surg',l:'جراحی',s:'بیماران ارجاع‌شده برای جراحی',n:QITEMS.filter(x=>x.queue==='surgery').length,tab:'tabQueue'},
    {k:'chk',c:'chk',l:'ویزیت و کشیدن بخیه',s:'نوبت‌های امروز',n:apToday(k=>CK_K.includes(k)),tab:'tabQueue'},
    {k:'unc',c:'chk',l:'انکاوری',s:'نوبت‌های امروز',n:apToday(k=>k==='uncover'),tab:'tabQueue'},
    {k:'pros',c:'pros',l:'پروتز',s:'نوبت‌های امروز و مراحل',n:apToday(k=>AGRP.pr.includes(k)),tab:'tabPday'},
    {k:'cal',c:'chk',l:'تقویم',s:'نوبت‌های این هفته',n:0,tab:'tabCal'},
    {k:'arch',c:'arch',l:'بایگانی',s:'بیماران جراحی‌شده',n:0,tab:'tabList'}],
  lab:()=>[
    {k:'new',c:'lab',l:'سفارش جدید',s:'دستور کار تازه',n:LB.items.filter(x=>x.st==='new'||x.st==='redo').length,seg:'new'},
    {k:'work',c:'pros',l:'در حال ساخت',s:'دریافت‌شده',n:LB.items.filter(x=>x.st==='recv'||x.st==='making').length,seg:'work'},
    {k:'ready',c:'cons',l:'ارسال‌شده',s:'آماده و فرستاده‌شده',n:LB.items.filter(x=>x.st==='ready').length,seg:'ready'},
    {k:'done',c:'arch',l:'تحویل‌شده',s:'بسته‌شده',n:0,seg:'done'}],
  inventory:()=>[
    {k:'fix',c:'surg',l:'فیکسچرها',s:'ایمپلنت‌ها',n:0,iseg:'fix'},
    {k:'acc',c:'pros',l:'هیلینگ، کاور و مواد',s:'مصرفی',n:0,iseg:'acc'},
    {k:'log',c:'arch',l:'گردش انبار',s:'ورود و خروج',n:0,iseg:'log'},
    {k:'cnt',c:'chk',l:'انبارگردانی',s:'شمارش و اختلاف',n:0,iseg:'cnt'},
    {k:'po',c:'fin',l:'سفارش خرید',s:'سفارش، دریافت، تطبیق',n:0,iseg:'po'},
    {k:'rep',c:'plan',l:'گزارش‌ها',s:'موجودی، خرید، مصرف',n:0,iseg:'rep'},
    {k:'ifin',c:'fin',l:'خرید و بها',s:'تأمین‌کنندگان، بهای مصرف و اقلام',n:0,iseg:'ifin'},{k:'icat',c:'plan',l:'تطبیق با فهرست جراحی',s:'اقلام خارج از فهرست ایمپلنت‌ها',n:0,iseg:'icat'}],
  accountant:()=>[
    {k:'xl',c:'fin',l:'دفتر اکسل',s:'فرم ثبت، محاسبات، تعرفه‌ها، گزارش‌ها',n:0,fsec:'xform'},
    {k:'chq',c:'fin',l:'چک‌های سررسید',s:'تا یک هفته‌ی آینده',n:0,fsec:'rcv'},
    {k:'fin',c:'fin',l:'حسابداری کامل',s:'اسناد، دفاتر، گزارش‌ها',n:0,fsec:'dash'},
    {k:'inv',c:'set',l:'انبار و گزارش‌ها',s:'ارزش انبار، خرید، مصرف',n:0,iseg:'rep'},
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی بیماران',n:0,tab:'tabList'}],
  manager:()=>[
    {k:'dash',c:'plan',l:'داشبورد',s:'عملکرد کلینیک',n:0,tab:'tabDash'},
    {k:'mrep',c:'plan',l:'گزارش‌های مدیریتی',s:'بیمار، مالی، درمان، نوبت',n:0,tab:'tabDash'},
    {k:'fin',c:'fin',l:'حسابداری کامل',s:'اسناد و گزارش‌ها',n:0,tab:'tabFin'},
    {k:'acc',c:'fin',l:'صندوق و هزینه',s:'حسابداری ساده',n:0,tab:'tabAcc'},
    {k:'inv',c:'set',l:'انبار و گزارش‌ها',s:'موجودی، خرید، مصرف',n:0,iseg:'rep'},
    {k:'users',c:'set',l:'کاربران و حضور',s:'حساب‌ها و سابقه',n:0,tab:'tabUsers'},
    {k:'cal',c:'chk',l:'تقویم',s:'نوبت‌ها',n:0,tab:'tabCal'},
    {k:'pros',c:'pros',l:'پروتز و لابراتوار',s:'تابلوی مراحل',n:0,tab:'tabPros'},
    {k:'set',c:'set',l:'تنظیمات',s:'تعرفه‌ها، پزشکان، رضایت‌نامه',n:0,tab:'tabSet',act:1},
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی بیماران (فقط‌خواندنی)',n:0,tab:'tabList'}]
};
const TILE_HD={staff:{plan:'بیماران امروز برای طرح درمان',fol:'پیگیری‌ها و تماس‌ها',surg:'نوبت جراحی',sdone:'جراحی‌شده‌ی امروز',chk:'چکاپ و بخیه',unc:'انکاوری',pros:'نوبت پروتز'},
  consultant:{cons:'بیماران منتظر مشاور',chq:'چک‌های سررسید (تا یک هفته‌ی آینده)',und:'بیماران مردد (طرح تأییدنشده)'},
  surgery:{surg:'جراحی امروز',chk:'ویزیت و کشیدن بخیه — امروز',unc:'انکاوری — امروز'},doctor:{plan:'بیماران امروز برای طرح درمان'}};
function tileList__0(){const f=TILES[ROLE];return f?f():[]}
/* tileList layer 1 (was js/core/001-perf1.js) */
function tileList__1(){const L=tileList__0();if(!MQ_HOME[ROLE])return L;const n=ROLE==='manager'?0:mqItems().length;return [{k:'q',c:'q',l:ROLE==='manager'?'تابلو':'صف من',s:'',n,tab:'tabQueue',view:ROLE==='staff'?'recep':undefined}].concat(L)}
/* tileList layer 2 (was js/ui/127-dm3.js) */
function tileList__2() { return tileList__1.apply(this, arguments).filter(t => !(t.k === 'q' && ROLE !== 'manager') && t.k !== 'lfm' && t.k !== 'lfmr' && t.k !== 'oc') }
/* tileList layer 3 (was js/finance/128-dm4.js) */
function tileList() { if (dm4On()) { try { M1.more = true } catch (e) { } } let L = tileList__2.apply(this, arguments); if (!dm4On()) return L;
    const d = L.findIndex(t => t.k === 'dash'), m = L.findIndex(t => t.k === 'm1'); if (d >= 0 && m >= 0 && d !== m + 1) { const [x] = L.splice(d, 1); L.splice(L.findIndex(t => t.k === 'm1') + 1, 0, x) } return L }
/* renderTiles: earlier versions replaced by the layer below (dead at run time), folded away */
/* renderTiles layer 1 (was js/core/001-perf1.js) */
function renderTiles__1(){let el=$('tiles');if(!el){el=document.createElement('div');el.id='tiles';el.className='hts';const w=document.querySelector('.wrap');if(!w)return;w.insertBefore(el,w.firstChild)}
  const L=tileList(),C=TCOUNT[ROLE]||[];el.dataset.n=L.length;el.hidden=!ROLE||!L.length||TILE_HIDE;
  el.innerHTML=L.map(t=>{const counted=C.includes(t.k),zero=counted&&!t.n;
    return `<button type="button" class="htile x tc-${t.c}${zero?' zero':''}${t.k==='q'?' hq':''}" data-tile="${t.k}" aria-current="${TILE===t.k}" title="${esc(t.s||'')}"><span class="hi">${tIco(t.k)}</span><span class="hn">${t.n?fa(t.n):counted?'—':''}</span><span class="hl">${esc(t.l)}</span><span class="hs">${esc(t.s||'')}</span></button>`}).join('');
  tileHead()}
/* renderTiles layer 2 (was js/core/001-perf1.js) */
function renderTiles__2() { renderTiles__1(); try { renderPi(); } catch (e) { } }
/* renderTiles layer 3 (was js/core/001-perf1.js) */
function renderTiles__3(){const r=renderTiles__2.apply(this,arguments);try{uxTileSync()}catch(e){}return r}
/* renderTiles layer 4 (was js/core/001-perf1.js) */
function renderTiles__4(){const r=renderTiles__3.apply(this,arguments);ttlSet();return r}
/* renderTiles layer 5 (was js/core/001-perf1.js) */
function renderTiles__5(){if(!ROLE){ttlLoginClean();return}return renderTiles__4.apply(this,arguments)}
/* renderTiles layer 6 (was js/finance/128-dm4.js) */
function renderTiles__6() { const r = renderTiles__5.apply(this, arguments); try { const el = $('tiles'); if (el && dm4On()) {
      DM4_HIDE.forEach(k => { const b = el.querySelector('[data-tile="' + k + '"]'); if (b) b.remove() }); el.dataset.n = el.querySelectorAll('.htile').length;
      const m = el.querySelector('[data-tile="m1"]'); if (m) { if (dm4View()) m.setAttribute('aria-current', 'true'); const s = m.querySelector('.ts'); if (s) s.textContent = 'دریافت و چک، هزینه و صندوق، پزشکان، گزارش‌ها' } } } catch (e) { console.error('dm4 tiles', e) } return r }
/* renderTiles layer 7 (was js/start-guide/131-dm9.js) */
function renderTiles() { const r = renderTiles__6.apply(this, arguments); try { const has = typeof ROLE !== 'undefined' && !!ROLE && !!DM9_S[ROLE];
    let h = $('dm9Help'); const th = $('themeBtn'); if (has && !h && th && th.parentNode) { h = document.createElement('button'); h.className = 'tab'; h.id = 'dm9Help'; h.type = 'button'; h.title = 'راهنمای شروع کار'; h.innerHTML = '<span aria-hidden="true" style="font-weight:800">؟</span><span>راهنما</span>'; th.parentNode.insertBefore(h, th) } if (h) h.hidden = !has;
    let b = $('dm9Ban'); const el = $('tiles'); if (!has || dm9Seen() || !el || !el.parentNode) { if (b) b.remove(); return r }
    if (!b) { b = document.createElement('div'); b.id = 'dm9Ban'; b.innerHTML = '<b>تازه شروع کرده‌اید؟</b><span>راهنمای کوتاه این کارتابل نشان می‌دهد از کجا شروع کنید.</span><button type="button" class="btn sm" id="dm9BanGo">راهنمای شروع</button><button type="button" class="btn sm ghost" id="dm9BanNo">نمی‌خواهم</button>' }
    if (b.nextElementSibling !== el) el.parentNode.insertBefore(b, el) } catch (e) { } return r }
