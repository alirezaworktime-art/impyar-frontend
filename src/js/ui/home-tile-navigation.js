let TILE_HIDE=false;
function tileHead(){tileHeadCore();
  /* bkd: big «نوبت‌دهی» button on the booking tile, refresh on the booked tile */if(ROLE==='staff'){const h=document.querySelector('.tilehd');if(h){
  if(TILE==='surg'){const a=h.querySelector('.acts');if(a)a.innerHTML='<button class="btn main bkbig" type="button" data-rfab="book">📅 نوبت‌دهی</button>'}
  if(TILE==='bkd'){const a=h.querySelector('.acts');if(a)a.innerHTML='<button class="btn sm" type="button" data-rfab="book">📅 نوبت‌دهی</button><button class="btn sm ghost" type="button" data-bkdre="1">به‌روزرسانی</button>'}}}
  /* fx2 (3. each section has its own week / month calendar): view switch in the tile head */try{renderSectionCalendarHead()}catch(e){console.error('fx2',e)}}
function tileHeadCore(){const L=tileList(),t=L.find(x=>x.k===TILE);document.querySelectorAll('.tilehd').forEach(h=>h.remove());if(!t)return;
  const H=(TILE_HD[ROLE]||{})[TILE];if(!H)return;
  const host=ROLE==='staff'?$('rAll'):$('viewQueue');if(!host)return;
  const acts={staff:{surg:'<button class="btn sm" type="button" data-rfab="book">+ اخذ نوبت جراحی</button>',chk:'<button class="btn sm" type="button" data-tnew="chks">+ نوبت چکاپ</button>',unc:'<button class="btn sm" type="button" data-tnew="uncover">+ نوبت انکاوری</button>',pros:'<button class="btn sm" type="button" data-tnew="impr">+ نوبت پروتز</button>'}}[ROLE]||{};
  const h=document.createElement('div');h.className='tilehd tc-'+t.c;h.innerHTML=`<h2><i></i>${esc(H)}${t.n?` <span class="tnow">(${fa(t.n)} مورد)</span>`:''}</h2><div class="acts">${acts[TILE]||''}</div>`;host.insertBefore(h,host.firstChild)}
/* open a home tile: special tiles first (each has its own page), then the ordinary ones.
   tileList() is built fresh on every look-up (counts, role, open menu). An unsaved form is never left silently. */
function goTile(k,opt={}){
  const find=()=>(tileList()||[]).find(x=>x.k===k);let t=find();
  if(t&&t.dm8){openPaymentRequests('auto',opt);return}
  t=find();
  if(t&&t.dm6){openPaymentRequests(dm6Secs().includes(DM6.sec)?DM6.sec:'req',opt);return}
  document.body.classList.remove('dm3home');
  t=tileList().find(x=>x.k===k);
  if(t&&t.lb){if(hasUnsavedForm())return;
    rememberTile(t.k);show('lb');renderTiles();try{tileEmpty()}catch(e){}renderLabFollowups();loadLabFollowups();return}
  t=find();
  if(t&&t.dr){if(hasUnsavedForm())return;
    rememberTile('dr');show('dr');renderTiles();if(!opt.keep)window.scrollTo(0,0);renderDoctorReport();loadDoctorReport();return}
  t=tileList().find(x=>x.k===k);
  if(t&&t.m1more){M1.more=!M1.more;renderTiles();return}
  if(t&&t.m1){if(hasUnsavedForm())return;
    rememberTile('m1');show('m1');renderTiles();if(!opt.keep)window.scrollTo(0,0);renderFinanceOverview();loadFinanceOverview();return}
  /* lab roles: an unknown tile opens the first one */
  const L=tileList();t=L.find(x=>x.k===k)||(LF_ROLES[ROLE]?L[0]:null);
  if(t&&t.lseg){if(hasUnsavedForm())return;
    rememberTile(t.k);LF.seg=t.lseg;LF.open='';show('lf');renderTiles();if(!opt.keep)window.scrollTo(0,0);renderLabCases();loadLabCases(!!LF.d);return}
  if(k==='lev'&&ROLE==='manager'){openLabActivitySheet();return}
  t=tileList().find(x=>x.k===k);
  if(t&&t.a6){openPaperFileForm(null);return}
  const v=$('viewArc6');
  if(A6&&A6.dirty&&v&&!v.hidden){
    askInDialog({title:'خروج بدون ذخیره',msg:'اطلاعاتی که در پرونده‌ی جا مانده وارد کرده‌اید ذخیره نمی‌شود.',ok:'خروج',danger:true}).then(y=>{if(y){A6=null;openWorkTile(k,opt)}});return}
  openWorkTile(k,opt)}
function hasUnsavedForm(){return typeof dirty!=='undefined'&&dirty&&!$('viewForm').hidden}
/* the open tile, also kept per role for the next visit */
function rememberTile(k){TILE=k;TSAVE[ROLE]=TILE;try{localStorage.setItem('implantTile',JSON.stringify(TSAVE))}catch(e){}document.body.dataset.tile=TILE}
/* other-clinics (oc), queue and ordinary tiles; also the way on after «exit without saving» */
function openWorkTile(k,opt){
  const t=tileList().find(x=>x.k===k);
  if(t&&t.oseg){if(hasUnsavedForm())return;
    rememberTile(t.k);OC.seg=ROLE==='accountant'&&OC.seg&&OC.seg!=='add'?OC.seg:t.oseg;show('oc');renderTiles();if(!opt.keep)window.scrollTo(0,0);renderOtherClinics();loadOtherClinicsIfStale();return}
  if(k==='q'&&ROLE!=='staff'){rememberTile('q');if($('viewQueue').hidden)show('queue');else renderQueue();renderTiles();if(!(opt&&opt.keep))window.scrollTo(0,0)}
  else openStandardTile(k,opt);
  /* these run also when the tile was not opened (unknown tile, unsaved form) */
  try{if(ROLE==='manager')applyManagementReports()}catch(e){}
  try{if(ROLE==='staff'&&TILE==='bkd'){loadGivenAppointments(true);renderGivenAppointments()}}catch(e){}}
/* a tile that leads to a tab or a segment of a tab */
function openStandardTile(k,opt={}){const L=tileList(),t=L.find(x=>x.k===k)||L[0];if(!t)return;if(t.act){const b=$(t.tab);if(b)b.click();return}if(hasUnsavedForm()&&t.tab){$(t.tab).click();if(hasUnsavedForm())return}
  rememberTile(t.k);
  if(t.view==='recep'){if($('viewRecep').hidden){show('recep');pollQueue(true)}else renderQueue()}
  else if(t.tab){const b=$(t.tab);if(b&&b.getAttribute('aria-current')!=='true')b.click()}
  else if(t.seg){if($('viewLab').hidden)$('tabLab').click();LB.seg=t.seg;try{renderLabPanel()}catch(e){}}
  else if(t.iseg){if($('viewInv').hidden)$('tabInv').click();INV.seg=t.iseg;try{renderInventoryPage()}catch(e){}}
  else if(t.fsec){FIN.sec=t.fsec;FIN.due7=t.k==='chq';if($('viewFin').hidden)$('tabFin').click();else renderFinanceSection()}
  renderTiles();tileEmpty();if(!opt.keep)window.scrollTo(0,0)}
function tileEmpty(){const host=ROLE==='staff'?$('rAll'):null;document.querySelectorAll('.tileEmpty').forEach(x=>x.remove());if(!host||!TILE||TILE==='q')return;
  const vis=[...host.querySelectorAll('[data-tile~="'+TILE+'"]')].filter(s=>!s.hidden&&s.querySelector('.list')&&getComputedStyle(s).display!=='none').length;
  if(!vis){const d=document.createElement('div');d.className='empty tileEmpty';d.textContent='در این بخش فعلاً کاری نیست.';host.appendChild(d)}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-tile].htile');if(t){goTile(t.dataset.tile);return}
  const n=e.target.closest&&e.target.closest('[data-tnew]');if(n&&ROLE==='staff'){openAppointmentForm({kind:n.dataset.tnew,grp:'all'});return}});});
/* wrap the existing navigation so the tiles stay in sync */
/* applyRole (tiles): folded into applyRole (js/core/001-perf1.js) */
const _home=openRoleView;
/* show (tiles): folded into show (js/core/001-perf1.js) */
/* renderQueue (tiles): folded into renderQueue (js/core/001-perf1.js) */
/* logout (tiles): folded into logout (js/core/001-perf1.js) */
/* staff: flatten the reception panes into one column and tag every section with its tile */
function tileInitStaff(){const v=$('viewRecep');if(!v||$('rAll'))return;
  const all=document.createElement('div');all.id='rAll';$('rTabs').insertAdjacentElement('afterend',all);
  const sec=(tiles,...nodes)=>{const w=document.createElement('div');w.className='rsec';w.dataset.tile=tiles;nodes.forEach(n=>n&&w.appendChild(n));all.appendChild(w);return w};
  const ex=v.querySelector('[data-rpane="ex"]');const wx=sec('plan');while(ex.firstChild)wx.appendChild(ex.firstChild);wx.querySelector('h2').textContent='بیماران طرح درمان امروز';
  const ap=v.querySelector('[data-rpane="ap"]');sec('surg chk unc pros',ap.querySelector('.qhead'));
  const S=id=>{const L=$(id);return L&&L.closest('.rsec')};
  const tag=(id,tiles)=>{const s=S(id);if(s){s.dataset.tile=tiles;all.appendChild(s)}};
  tag('raSg','surg');
  {const s=document.createElement('div');s.className='rsec';s.dataset.tile='bkd';s.innerHTML='<h3 class="rsh k-ck">نوبت‌های داده‌شده</h3><p class="note">نوبت‌های روزهای آینده به تفکیک روز و نوع کار. در روز نوبت، بیمار را با دکمه‌ی ارجاع به کارتابل پزشک بفرستید.</p><div class="rqf" id="bkdF"></div><div class="list" id="bkdList"><div data-tall hidden></div><div class="empty">در حال بارگذاری…</div></div>';all.appendChild(s)}
  const ck=document.createElement('div');ck.className='rsec';ck.dataset.tile='chk';ck.innerHTML='<h3 class="rsh k-ck">نوبت‌های چکاپ و بخیه</h3><div class="rqf" id="raCkF"></div><div class="list" id="raCk"></div>';all.appendChild(ck);
  const un=document.createElement('div');un.className='rsec';un.dataset.tile='unc';un.innerHTML='<h3 class="rsh k-sg">نوبت‌های انکاوری</h3><div class="list" id="raUnc"></div>';all.appendChild(un);
  tag('raPr','pros');tag('raOt','chk');
  const sd=document.createElement('div');sd.className='rsec';sd.dataset.tile='sdone';sd.innerHTML='<h3 class="rsh k-sg">ترخیص بیماران جراحی‌شده</h3><p class="note">برای هر بیمار شماره پرونده، تسویه و نوبت بعدی را بررسی کنید و «ترخیص» را بزنید.</p><div class="list" id="sdList"><div class="empty">موردی نیست.</div></div>';all.appendChild(sd);
  tag('setlList','sdone');tag('bkList','surg');tag('nbList','chk');
  const lr=document.createElement('div');lr.className='rsec';lr.dataset.tile='pros';lr.innerHTML='<h3 class="rsh k-pr">نوبت بعدی پروتز (بعد از قالب‌گیری یا رسیدن کار لابراتوار)</h3><div class="list" id="lrList"><div class="empty">موردی نیست.</div></div>';all.appendChild(lr);const pi=document.createElement('div');pi.className='rsec';pi.dataset.tile='pros';pi.innerHTML='<h3 class="rsh k-pr">پروتز بی‌نوبت و کار لابراتوار دیرکرده</h3><div class="list" id="piList"><div class="empty">موردی نیست.</div></div>';all.appendChild(pi);
  tag('ucList','unc');tag('bkOld','fol');tag('flList','fol');tag('fuList','fol');tag('fpList','fol');tag('fxColList','fol');
  v.querySelectorAll('.rpane').forEach(p=>p.remove());
  const nb=S('nbList');if(nb){nb.querySelector('.rsh').textContent='نوبت کشیدن بخیه'}}
