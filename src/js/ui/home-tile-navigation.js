let TILE_HIDE=false;
function tileHead(){tileHeadCore();
  /* bkd: big «نوبت‌دهی» button on the booking tile, refresh on the booked tile */if(ROLE==='staff'){const h=document.querySelector('.tilehd');if(h){
  if(TILE==='surg'){const a=h.querySelector('.acts');if(a)a.innerHTML='<button class="btn main bkbig" type="button" data-rfab="book">📅 نوبت‌دهی</button>'}
  if(TILE==='bkd'){const a=h.querySelector('.acts');if(a)a.innerHTML='<button class="btn sm" type="button" data-rfab="book">📅 نوبت‌دهی</button><button class="btn sm ghost" type="button" data-bkdre="1">به‌روزرسانی</button>'}}}
  /* fx2 (3. each section has its own week / month calendar): view switch in the tile head */try{fx2Head()}catch(e){console.error('fx2',e)}}
function tileHeadCore(){const L=tileList(),t=L.find(x=>x.k===TILE);document.querySelectorAll('.tilehd').forEach(h=>h.remove());if(!t)return;
  const H=(TILE_HD[ROLE]||{})[TILE];if(!H)return;
  const host=ROLE==='staff'?$('rAll'):$('viewQueue');if(!host)return;
  const acts={staff:{surg:'<button class="btn sm" type="button" data-rfab="book">+ اخذ نوبت جراحی</button>',chk:'<button class="btn sm" type="button" data-tnew="chks">+ نوبت چکاپ</button>',unc:'<button class="btn sm" type="button" data-tnew="uncover">+ نوبت انکاوری</button>',pros:'<button class="btn sm" type="button" data-tnew="impr">+ نوبت پروتز</button>'}}[ROLE]||{};
  const h=document.createElement('div');h.className='tilehd tc-'+t.c;h.innerHTML=`<h2><i></i>${esc(H)}${t.n?` <span class="tnow">(${fa(t.n)} مورد)</span>`:''}</h2><div class="acts">${acts[TILE]||''}</div>`;host.insertBefore(h,host.firstChild)}
function goTile__0(k,opt={}){const L=tileList(),t=L.find(x=>x.k===k)||L[0];if(!t)return;if(t.act){const b=$(t.tab);if(b)b.click();return}if(dirty&&!$('viewForm').hidden&&t.tab){$(t.tab).click();if(dirty&&!$('viewForm').hidden)return}TILE=t.k;TSAVE[ROLE]=TILE;try{localStorage.setItem('implantTile',JSON.stringify(TSAVE))}catch(e){}
  document.body.dataset.tile=TILE;
  if(t.view==='recep'){if($('viewRecep').hidden){show('recep');pollQ(true)}else renderQ()}
  else if(t.tab){const b=$(t.tab);if(b&&b.getAttribute('aria-current')!=='true')b.click()}
  else if(t.seg){if($('viewLab').hidden)$('tabLab').click();LB.seg=t.seg;try{renderLab()}catch(e){}}
  else if(t.iseg){if($('viewInv').hidden)$('tabInv').click();INV.seg=t.iseg;try{renderInv()}catch(e){}}
  else if(t.fsec){FIN.sec=t.fsec;FIN.due7=t.k==='chq';if($('viewFin').hidden)$('tabFin').click();else finRender()}
  renderTiles();tileEmpty();if(!opt.keep)window.scrollTo(0,0)}
/* goTile layer 1 (was js/core/001-perf1.js) */
function goTile__1(k,opt){if(k==='q'&&ROLE!=='staff'){TILE='q';TSAVE[ROLE]='q';try{localStorage.setItem('implantTile',JSON.stringify(TSAVE))}catch(e){}document.body.dataset.tile='q';if($('viewQueue').hidden)show('queue');else renderQ();renderTiles();if(!(opt&&opt.keep))window.scrollTo(0,0);return}return goTile__0(k,opt)}
/* goTile layer 2 (was js/core/001-perf1.js) */
function goTile__2(){const r=goTile__1.apply(this,arguments);try{if(ROLE==='manager')mrApply()}catch(e){}return r}
/* goTile layer 3 (was js/core/001-perf1.js) */
function goTile__3(k){const r=goTile__2.apply(this,arguments);try{if(ROLE==='staff'&&TILE==='bkd'){bkdLoad(true);bkdRender()}}catch(e){}return r}
/* goTile layer 4 (was js/core/001-perf1.js) */
function goTile__4(k,opt={}){const L=tileList(),t=L.find(x=>x.k===k);if(!t||!t.oseg)return goTile__3(k,opt);
  if(dirty&&!$('viewForm').hidden)return;TILE=t.k;TSAVE[ROLE]=TILE;try{localStorage.setItem('implantTile',JSON.stringify(TSAVE))}catch(e){}document.body.dataset.tile=TILE;
  OC.seg=ROLE==='accountant'&&OC.seg&&OC.seg!=='add'?OC.seg:t.oseg;show('oc');renderTiles();if(!opt.keep)window.scrollTo(0,0);ocRender();ocLoadSoft()}
/* goTile layer 5 (was js/core/001-perf1.js) */
function goTile__5(k,opt){const t=tileList().find(x=>x.k===k);if(t&&t.a6){fxArcOpen(null);return}
  const v=$('viewArc6');if(A6&&A6.dirty&&v&&!v.hidden){uxAsk({title:'خروج بدون ذخیره',msg:'اطلاعاتی که در پرونده‌ی جا مانده وارد کرده‌اید ذخیره نمی‌شود.',ok:'خروج',danger:true}).then(y=>{if(y){A6=null;goTile__4(k,opt)}});return}
  return goTile__4.apply(this,arguments)}
/* goTile layer 6 (was js/core/001-perf1.js) */
function goTile__6(k){if(k==='lev'&&ROLE==='manager'){l8EvSheet();return}return goTile__5.apply(this,arguments)}
/* goTile layer 7 (was js/lab/022-lf1.js) */
function goTile__7(k,opt={}){const L=tileList(),t=L.find(x=>x.k===k)||(LF_ROLES[ROLE]?L[0]:null);if(!t||!t.lseg)return goTile__6.apply(this,arguments);
  if(typeof dirty!=='undefined'&&dirty&&!$('viewForm').hidden)return;TILE=t.k;TSAVE[ROLE]=TILE;try{localStorage.setItem('implantTile',JSON.stringify(TSAVE))}catch(e){}document.body.dataset.tile=TILE;
  LF.seg=t.lseg;LF.open='';show('lf');renderTiles();if(!opt.keep)window.scrollTo(0,0);lfRender();lfLoad(!!LF.d)}
/* goTile layer 8 (was js/finance/050-m1.js) */
function goTile__8(k, opt = {}) { const t = tileList().find(x => x.k === k); if (!t) return goTile__7.apply(this, arguments);
  if (t.m1more) { M1.more = !M1.more; renderTiles(); return }
  if (!t.m1) return goTile__7.apply(this, arguments);
  if (typeof dirty !== 'undefined' && dirty && !$('viewForm').hidden) return;
  TILE = 'm1'; TSAVE[ROLE] = TILE; try { localStorage.setItem('implantTile', JSON.stringify(TSAVE)) } catch (e) {} document.body.dataset.tile = TILE;
  show('m1'); renderTiles(); if (!opt.keep) window.scrollTo(0, 0); m1Render(); m1Load() }
/* goTile layer 9 (was js/finance/083-m35.js) */
function goTile__9(k, opt = {}) { const t = (tileList() || []).find(x => x.k === k); if (!t || !t.dr) return goTile__8.apply(this, arguments);
  if (typeof dirty !== 'undefined' && dirty && !$('viewForm').hidden) return;
  TILE = 'dr'; TSAVE[ROLE] = TILE; try { localStorage.setItem('implantTile', JSON.stringify(TSAVE)) } catch (e) {} document.body.dataset.tile = TILE;
  show('dr'); renderTiles(); if (!opt.keep) window.scrollTo(0, 0); drRender(); drLoad() }
/* goTile layer 10 (was js/lab/126-lb1.js) */
function goTile__10(k, opt = {}) { const L = tileList(), t = L.find(x => x.k === k); if (!t || !t.lb) return goTile__9(k, opt);
  if (dirty && !$('viewForm').hidden) return; TILE = t.k; TSAVE[ROLE] = TILE; try { localStorage.setItem('implantTile', JSON.stringify(TSAVE)) } catch (e) { } document.body.dataset.tile = TILE;
  show('lb'); renderTiles(); try { tileEmpty() } catch (e) { } lb1Render(); lb1Load() }
/* goTile layer 11 (was js/ui/127-dm3.js) */
function goTile__11() { document.body.classList.remove('dm3home'); return goTile__10.apply(this, arguments) }
/* goTile layer 12 (was js/finance/129-dm6.js) */
function goTile__12(k, opt = {}) { const t = (tileList() || []).find(x => x.k === k); if (!t || !t.dm6) return goTile__11.apply(this, arguments); dm6Open(dm6Secs().includes(DM6.sec) ? DM6.sec : 'req', opt) }
/* goTile layer 13 (was js/tasks/130-dm8.js) */
function goTile(k, opt = {}) { const t = (tileList() || []).find(x => x.k === k); if (!t || !t.dm8) return goTile__12.apply(this, arguments); dm6Open('auto', opt) }
function tileEmpty(){const host=ROLE==='staff'?$('rAll'):null;document.querySelectorAll('.tileEmpty').forEach(x=>x.remove());if(!host||!TILE||TILE==='q')return;
  const vis=[...host.querySelectorAll('[data-tile~="'+TILE+'"]')].filter(s=>!s.hidden&&s.querySelector('.list')&&getComputedStyle(s).display!=='none').length;
  if(!vis){const d=document.createElement('div');d.className='empty tileEmpty';d.textContent='در این بخش فعلاً کاری نیست.';host.appendChild(d)}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-tile].htile');if(t){goTile(t.dataset.tile);return}
  const n=e.target.closest&&e.target.closest('[data-tnew]');if(n&&ROLE==='staff'){openAppt({kind:n.dataset.tnew,grp:'all'});return}});});
/* wrap the existing navigation so the tiles stay in sync */
/* applyRole (tiles): folded into applyRole (js/core/001-perf1.js) */
const _home=home__0;
/* show (tiles): folded into show (js/core/001-perf1.js) */
/* renderQ (tiles): folded into renderQ (js/core/001-perf1.js) */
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
