const m45aSUT={no:'بخیه ندارد',abs:'بخیه‌ی جذبی',non:'بخیه‌ی غیرجذبی'};
const getSutureDraftKey=id=>'implantSurgSut:'+id;
/* ---- (1) suture ---- */
function renderSutureChoice(){if(!SURG)return;const c=document.querySelector('#viewSurg [data-fu="suture"]');if(!c)return;const host=c.closest('label')||c;let w=$('m45Sut');
  if(!w){host.insertAdjacentHTML('beforebegin',`<div id="m45Sut" class="m45sut"><span>بخیه‌ی این جلسه</span><div class="chips" role="group">${Object.keys(m45aSUT).map(k=>`<button type="button" class="chip" data-m45sut="${k}">${m45aSUT[k]}</button>`).join('')}</div></div>`);w=$('m45Sut')}
  w.hidden=!!SURG.arc;w.querySelectorAll('[data-m45sut]').forEach(b=>b.setAttribute('aria-pressed',String(SURG.sut===b.dataset.m45sut)))}
/* ---- (3) the same tooth again ---- */
function repeatedImplantTeeth(){const had={};(SURG.prev||[]).forEach((ss,i)=>Object.keys((ss&&ss.imp)||{}).forEach(k=>{const m=ss.imp[k]||{};if(m.rs==='fail'&&!Number(m.rep))return;had[k.replace(/b+$/,'')]=ss.n||i+1}));
  return Object.keys(SURG.imp||{}).filter(k=>isTooth(k)&&had[k]&&(SURG.imp[k]||{}).b&&!['redo','fail'].includes((SURG.imp[k]||{}).rs)).map(k=>({k,n:had[k]}))}
const getBrandGroupName=g=>{const b=BRANDS.find(x=>x.k===g);return b?b.n:(g||'')};
function implantBrandLineHtml(r){try{if(!r||!r.s||!r.s.imp)return '';const used=qty(r.s.imp,SEC.imp)>0||['aox','ovd','zyg','sub'].some(k=>SEC[k]&&r.s[k]&&qty(r.s[k],SEC[k])>0);if(!used)return '';
  const b=r.brand&&r.brand!=='ref'?getBrandGroupName(r.brand):'هنوز انتخاب نشده';let sp='';try{const L=(r.s.imp.sp||[]).filter(x=>x&&x.k&&r.s.imp.sel[x.k]&&x.b);if(L.length)sp=' · موارد خاص: '+L.map(x=>toothTxt([x.k])+' '+x.b).join('، ')}catch(e){}
  return 'برند ایمپلنت بیمار: '+b+sp}catch(e){return ''}}
const m46cLBL='سایر خدمات';
const formatOtherTreatmentDetails=x=>{const P=[];if(x&&x.teeth&&x.teeth.length)P.push('دندان '+toothTxt(x.teeth));if(x&&Number(x.n))P.push(fa(Number(x.n))+' عدد');if(x&&x.doc)P.push(x.doc);return P.join(' · ')};
const getTreatmentDetailsDraftKey=id=>'implantSurgOthX:'+id;
const ensureTreatmentDetails=o=>o.x||(o.x={teeth:[],n:'',doc:''});
const listTreatmentDoctorNames=()=>{const L=[];const put=n=>{n=String(n||'').trim();if(n&&!L.includes(n))L.push(n)};try{put($('sg_by').value);put(SURGEON());ASSTS().forEach(put);(SET.docs||[]).forEach(put)}catch(e){}return L};
const listNamedTreatmentRows=()=>((SURG&&SURG.oth)||[]).filter(o=>String(o.t||'').trim());
function renameOtherTreatments(){try{const c=document.querySelector('#sgPick2 [data-m31oth]');if(c)c.firstChild.nodeValue=c.firstChild.nodeValue.replace('سایر درمان‌ها',m46cLBL);const h=document.querySelector('#m31Oth .h2t');if(h)h.textContent=m46cLBL;const s=document.querySelector('#m31Oth .sgdoc');if(s)s.textContent='کاری که انتظارش نبود یا در فهرست نیست';
    const n=document.querySelector('#m31Oth p.note');if(n&&!n.dataset.m46){n.dataset.m46='1';n.textContent='نام خدمت و مبلغ آن را بنویسید؛ دندان‌ها، تعداد و پزشک انجام‌دهنده را هم می‌توانید ثبت کنید. مبلغ به «هزینه‌ی کارهای انجام‌شده» اضافه می‌شود؛ اگر رایگان است یا مبلغ را نمی‌دانید خالی بگذارید.'}}catch(e){}}
function renderOtherTreatmentDetails(){try{if(!SURG||!SURG.oth)return;const D=listTreatmentDoctorNames();document.querySelectorAll('#m31Oth .m31or').forEach((r,i)=>{const o=SURG.oth[i];if(!o||(r.nextElementSibling&&r.nextElementSibling.classList.contains('m46x')))return;const x=ensureTreatmentDetails(o);
    r.insertAdjacentHTML('afterend',`<div class="m46x"><button type="button" class="btn sm ghost" data-m46t="${i}">${x.teeth.length?'دندان‌ها: '+esc(toothTxt(x.teeth)):'انتخاب دندان‌ها (اختیاری)'}</button><input data-m46n="${i}" inputmode="numeric" placeholder="تعداد" value="${esc(x.n?fa(Number(x.n)):'')}" aria-label="تعداد ${fa(i+1)}"><select data-m46d="${i}" aria-label="پزشک انجام‌دهنده ${fa(i+1)}"><option value="">پزشک انجام‌دهنده…</option>${D.concat(x.doc&&!D.includes(x.doc)?[x.doc]:[]).map(d=>`<option${d===x.doc?' selected':''}>${esc(d)}</option>`).join('')}</select></div>`)})}catch(e){console.error('m46c',e)}}
const saveTreatmentDetailsDraft=()=>{try{if(!SURG)return;const m={};listNamedTreatmentRows().forEach(o=>{const x=o.x||{};if((x.teeth&&x.teeth.length)||x.n||x.doc)m[String(o.t).trim()]={teeth:(x.teeth||[]).slice(),n:x.n||'',doc:x.doc||''}});if(Object.keys(m).length)localStorage.setItem(getTreatmentDetailsDraftKey(SURG.id),JSON.stringify({d:jalali(new Date()).slash,m}));else localStorage.removeItem(getTreatmentDetailsDraftKey(SURG.id))}catch(e){}};
/* m44a: state and helpers of the second fixture (openImplantForm, saveSessionImplant, renderSessionImplants, renderImplantExceptionFields and
   js/surgery/second-fixture-events.js share them) */
const M44A={ci:'',b:'',sys:'',d:'',l:''};
const getSecondFixtureCatalog=()=>{try{return mergedImplantCatalog()}catch(e){return []}};
const getSecondFixtureCatalogItem=()=>{const c=getSecondFixtureCatalog()[M44A.ci];return c||null};
function renderSecondFixtureForm(){const rw=$('ex1RepW');if(!rw)return;let w=$('m44W');
  if(!w){rw.insertAdjacentHTML('afterend',`<div id="m44W" class="m44w" hidden><small>فیکسچر دوم — همانی که بعد از فیل، روی همین دندان کاشته شد</small>
    <select id="m44cat" aria-label="برند فیکسچر دوم"></select><input id="m44b" placeholder="برند فیکسچر دوم" hidden>
    <div class="m44g" id="m44G" hidden><input id="m44d" list="m44dL" inputmode="decimal" placeholder="قطر" aria-label="قطر فیکسچر دوم"><input id="m44l" list="m44lL" inputmode="decimal" placeholder="طول" aria-label="طول فیکسچر دوم"></div>
    <datalist id="m44dL"></datalist><datalist id="m44lL"></datalist><small id="m44St" hidden></small></div>`);w=$('m44W')}
  const show=!rw.hidden&&IMPRS==='fail'&&Number(EX1_IMP.rep)===1;w.hidden=!show;if(!show)return;
  const S=$('m44cat'),C=getSecondFixtureCatalog();S.innerHTML='<option value="">همان برند و سایز فیکسچر اول</option>'+C.map((c,i)=>`<option value="${i}">${esc(c.b+(c.sys?' · '+c.sys:''))}${GRPN[c.g]?' ('+GRPN[c.g]+')':''}</option>`).join('')+'<option value="m">سایر (نوشتن دستی)</option>';S.value=M44A.ci;
  const on=M44A.ci!=='',c=getSecondFixtureCatalogItem();$('m44b').hidden=M44A.ci!=='m';$('m44G').hidden=!on;$('m44b').value=M44A.b;$('m44d').value=M44A.d;$('m44l').value=M44A.l;
  $('m44dL').innerHTML=c&&c.d?c.d.map(x=>`<option value="${esc(x)}">`).join(''):'';let LL=[];try{LL=(c&&catLens(c,toEn(M44A.d).trim()))||[]}catch(e){}$('m44lL').innerHTML=LL.map(x=>`<option value="${esc(x)}">`).join('');
  renderSecondFixtureStock()}
function renderSecondFixtureStock(){const el=$('m44St');if(!el)return;const c=getSecondFixtureCatalogItem(),b=c?c.b:M44A.b,sys=c?c.sys:'',d=toEn(M44A.d).trim(),l=toEn(M44A.l).trim();if(M44A.ci===''||!INV.loaded||!b||!d||!l){el.hidden=true;return}
  const i=INV.items.find(x=>x.kind==='fix'&&sysKey(x.b,x.sys)===sysKey(b,sys)&&normalizeImplantSize(x.d)===normalizeImplantSize(d)&&normalizeImplantSize(x.l)===normalizeImplantSize(l)),q=i?Number(i.qty)||0:0;el.hidden=false;el.style.color=q>0?'':'var(--bad)';
  el.textContent=q>0?`موجودی انبار فیکسچر دوم: ${fa(q)} عدد (با ثبت جلسه یکی کم می‌شود)`:'فیکسچر دوم با این سایز در انبار موجود نیست؛ با ثبت جلسه موجودی منفی می‌شود و انباردار باخبر می‌شود.'}
const readSecondFixtureSpec=()=>{if(M44A.ci==='')return null;const c=getSecondFixtureCatalogItem();return {b:c?c.b:M44A.b.trim(),sys:c?c.sys:'',g:c?c.g:'',d:toEn(M44A.d).trim(),l:toEn(M44A.l).trim()}};
const formatSecondFixtureSpec=f=>[f.b,f.sys].filter(Boolean).join(' ')+` · Ø${f.d} × L${f.l}`;
