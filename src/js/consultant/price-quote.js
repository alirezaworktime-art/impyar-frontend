/* ---- 2. price quote: brand later, validity date, prices refreshed when the patient returns ---- */
const FX3QW='استعلام قیمت؛ برند را بعداً انتخاب می‌کند';UN_WHY.unshift(FX3QW);


__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-unw]');if(!t)return;setTimeout(()=>{const q=t.dataset.unw===FX3QW;['fx3QW','fx3QB'].forEach(id=>{const el=$(id);if(el)el.hidden=!q});const i=$('fx3_until');if(q&&i&&!i.value)i.value=jDay(dAdd(tDay(),30))},0)});});
async function createQuotePdf(btn){btn.disabled=true;try{const u=parseJalaliDate(($('fx3_until')||{}).value||'')||dAdd(tDay(),30),r=Object.assign({},F,{quote:{at:tDay(),until:u},brand:'ref'});const p=await buildPDF(r,{jalali:jalali(new Date()).slash,title:'استعلام قیمت ایمپلنت',quote:1});downloadBlob(p.blob,safeName(F.h.name||'بیمار')+' - استعلام قیمت.pdf');toast('PDF استعلام قیمت ساخته شد.')}catch(e){alertMsg('PDF ساخته نشد: '+e.message)}finally{btn.disabled=false}}
function refreshQuotePrices(){const B=blankSections(),doS=s=>{if(!s)return;Object.keys(B).forEach(id=>{const b=B[id],x=s[id];if(!x)return;x.price=b.price;x.bp=Object.assign({},b.bp);x.ip=Object.assign({},x.ip||{},b.ip)})};
  doS(F.s);(F.sx||[]).forEach(doS);F.quote=Object.assign({},F.quote||{},{upd:tDay()});dirty=true;renderForm();toast('قیمت‌ها با تعرفه‌ی امروز به‌روز شد؛ برند را انتخاب و ثبت کنید.')}
function renderQuoteBanner(){const v=$('viewForm');if(!v)return;const old=$('fx3Ban');if(old)old.remove();const q=F&&F.quote;if(!q||!q.at||F.status==='confirmed'||!['consultant','doctor'].includes(ROLE))return;
  const exp=q.until&&q.until<tDay(),b=document.createElement('div');b.id='fx3Ban';b.className='qwarn fx3ban'+(exp?' exp':'');
  b.innerHTML=`<b>استعلام قیمت ${esc(jDay(q.at))}</b> · اعتبار تا ${esc(jDay(q.until||''))}${exp?' — <b>اعتبار تمام شده</b>':''}${q.upd?` · قیمت‌ها ${esc(jDay(q.upd))} به‌روز شد`:''}<button class="btn sm" type="button" id="fx3Ref">به‌روزرسانی قیمت‌ها با تعرفه‌ی امروز</button>`;v.insertBefore(b,v.firstChild)}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#fx3Ref,#fx3QPdf');if(!t)return;e.preventDefault();if(t.id==='fx3Ref')refreshQuotePrices();else createQuotePdf(t)});
/* ---- 3. photos: camera / gallery or file / scanner, drag and drop, before–after side by side ---- */
document.addEventListener('change',e=>{const t=e.target;if(t&&(t.id==='imgCam'||t.id==='imgScan')&&t.files&&t.files.length&&!IMG.busy){const F2=[...t.files];t.value='';uploadPatientImages(F2)}});
document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('#fx3Drop');if(!d)return;e.preventDefault();d.classList.add('on')});
document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('#fx3Drop');if(d)d.classList.remove('on')});
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('#fx3Drop');if(!d)return;e.preventDefault();d.classList.remove('on');const F2=[...(e.dataTransfer&&e.dataTransfer.files||[])];if(F2.length&&!IMG.busy)uploadPatientImages(F2)});});
