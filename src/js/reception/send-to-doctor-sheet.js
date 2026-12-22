/* ---------- appt2 (owner, 2026-10-30): «ارسال به پزشک» asks what for; each purpose lands in the matching doctor section ---------- */
const SD_P=[['plan','طرح درمان','کارتابل پزشک طرح درمان'],['surg','جراحی','پزشک — بخش جراحی'],['uncover','آنکاوری','پزشک — بخش انکاوری'],['suture','کشیدن بخیه','پزشک — ویزیت و کشیدن بخیه'],['chks','ویزیت / چکاپ بعد از جراحی','پزشک — ویزیت و کشیدن بخیه'],['impr','قالب‌گیری','پزشک پروتز'],['rscr','امتحان رزین پیچ‌شونده','پزشک پروتز'],['rabt','امتحان رزین اباتمنت','پزشک پروتز'],['deliv','تحویل کار نهایی','پزشک پروتز'],['chkp','چکاپ پروتز','پزشک پروتز']];
var SDR=null;
function openSendToDoctorSheet(pid,name,phone){SDR={pid:pid||'',name:name||'',phone:phone||''};
  const s=mkSheet('sdSheet',`<h3>ارجاع به پزشک${name?' · '+esc(name):''}</h3><p class="note">برای چه کاری؟ بیمار در همان بخشِ کارتابل پزشک می‌نشیند.</p><div class="sdp">${SD_P.map(([k,l,w])=>`<button type="button" class="sdpb kp-${k==='plan'?'plan':kGrp(k)}" data-sdp="${k}"${k==='surg'&&!pid?' disabled':''}><b>${esc(l)}</b><small>${esc(w)}</small></button>`).join('')}</div><div class="msg" id="sdMsg"></div><div class="btns"><button type="button" class="btn ghost" id="sdX">بستن</button></div>`);s.hidden=false}
async function sendToDoctorFor(k,b){if(!SDR)return;const m=$('sdMsg');if(k==='plan'){$('sdSheet').hidden=true;sendToDoctor(SDR.pid,SDR.name,SDR.phone);return}
  b.disabled=true;m.className='msg';m.textContent='در حال ارسال…';
  try{const j=await api('sendDoc',{id:SDR.pid,kind:k,name:SDR.name,phone:SDR.phone,by:USERNAME||ROLE_LBL[ROLE]});$('sdSheet').hidden=true;const L=SD_P.find(x=>x[0]===k)||[];toast((k==='surg'?'به جراح ارجاع شد.':'به پزشک ارجاع شد: '+L[1])+(j.made?' (نوبت امروز ساخته شد)':''));BKD.ver=null;await pollQueue(true);if(PF&&!$('pfSheet').hidden)refreshPatientFile()}
  catch(e){m.className='msg err';m.textContent=e.message;b.disabled=false}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-sdp],#sdX');if(!t)return;if(t.id==='sdX'){$('sdSheet').hidden=true;return}sendToDoctorFor(t.dataset.sdp,t)},true);});

