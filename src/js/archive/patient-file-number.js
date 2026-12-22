/* ---------- fx1: file number after surgery · notes on every stage · archive of paper files ---------- */
var FXST={reg:'پذیرش',plan:'طرح درمان',cons:'مشاوره',surg:'جراحی',sut:'بخیه و ترخیص',unc:'آنکاوری',impr:'قالب‌گیری',lab:'لابراتوار',try:'امتحان پروتز',deliv:'تحویل پروتز',chk:'چکاپ و پیگیری',arc:'بایگانی (پرونده‌ی کاغذی)',other:'سایر'};
var FX_PB=['reg','plan','cons','surg','sut','unc','impr','lab','deliv'];
var FXW={staff:1,doctor:1,consultant:1,surgery:1,accountant:1,lab:1};
var FX_NEXT='',FXSD={},FXARC=false,NT=null,FXPAD=null,FXA=null;
const canEditPaperFiles=()=>ROLE==='staff'||ROLE==='consultant';
const getRecorderName=()=>USERNAME||(($('rc_asst')||{}).value)||ROLE_LBL[ROLE]||'';
function openHtmlSheet(id,html){let s=$(id);if(!s){s=document.createElement('div');s.className='sheet';s.id=id;s.hidden=true;document.body.appendChild(s)}const o=s.firstElementChild,keep=!s.hidden&&o?o.scrollTop:0;s.innerHTML='<div class="in">'+html+'</div>';s.hidden=false;if(keep)s.firstElementChild.scrollTop=keep;return s}
function closeHtmlSheet(id){const s=$(id);if(s)s.hidden=true}
/* ---- 1. file number ---- */
async function openFileNumberSheet(id,cur){let nx='';if(!cur){try{const r=await api('fxFile',{op:'next'});nx=r.next||''}catch(e){}}
  openHtmlSheet('fxFnSheet',`<h3>شماره پرونده</h3><p class="note">شماره پرونده‌ی بیمار بعد از جراحی توسط پذیرش داده می‌شود. شماره‌ی پیشنهادی، شماره‌ی بعدی آزاد است؛ می‌توانید آن را عوض کنید. شماره‌ی تکراری پذیرفته نمی‌شود.</p>
  <label class="f">شماره پرونده<input id="fxFnIn" inputmode="numeric" maxlength="20" value="${esc(cur?faD(cur):faD(nx))}"></label><div class="msg" id="fxFnMsg"></div>
  <div class="btns"><button class="btn" type="button" id="fxFnGo" data-id="${esc(id)}" style="flex:1">ثبت شماره پرونده</button><button class="btn ghost" type="button" data-fxclose="fxFnSheet">انصراف</button></div>`);setTimeout(()=>{try{$('fxFnIn').focus();$('fxFnIn').select()}catch(e){}},60)}
async function saveFileNumber(id,v,btn){if(btn)btn.disabled=true;try{const r=await api('fxFile',{op:'set',id,file:toEn(String(v||'')).trim(),by:getRecorderName()});toast('شماره پرونده '+faD(r.file)+' ثبت شد.');delete FXSD[id];pollQueue(true);if(PF&&PF.id===id&&!$('pfSheet').hidden)refreshPatientFile();return true}
  catch(e){const m=$('fxFnMsg');if(m&&!$('fxFnSheet').hidden){m.className='msg err';m.textContent=e.message}else alertMsg(e.message);return false}finally{if(btn)btn.disabled=false}}
function surgeryDoneFileRowHTML(x){const ok=!!x.fno,v=FXSD[x.id]!==undefined?FXSD[x.id]:faD(FX_NEXT||'');
  return `<div class="sdr${ok?' ok':''}"><span class="ck">${ok?'✓':''}</span><div class="tx">${ok?'شماره پرونده: <b>'+esc(faD(x.fno))+'</b>':'<b class="late">شماره پرونده داده نشده</b>'}<small>${ok?'':'شماره‌ی بعدی پیشنهاد شده؛ در صورت نیاز عوضش کنید. بدون شماره پرونده ترخیص ممکن نیست.'}</small></div>${ok?`<button class="btn sm ghost" type="button" data-fxfile="${esc(x.id)}" data-fxcur="${esc(x.fno)}">ویرایش</button>`:`<input class="fxsdin" data-fxsdin="${esc(x.id)}" inputmode="numeric" maxlength="20" value="${esc(v)}" aria-label="شماره پرونده"><button class="btn sm" type="button" data-fxsdset="${esc(x.id)}">ثبت</button>`}</div>`}
__onReady(()=>{document.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.fxsdin)FXSD[t.dataset.fxsdin]=t.value});});
