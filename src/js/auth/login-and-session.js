function logout(){/* m43b (owner, 2026-11-17, was js/surgery/096-m43b.js) */M43BH.MM.edit=null;
  /* m42d (owner, 2026-11-17, was js/surgery/093-m42d.js) */{const M=M42DH.M;M.edit=null;M.items=[];M.t=0}
  /* m42 (owner, 2026-11-17, was js/security/090-m42.js) */API.as='';API.roles=null;{const s=$('m42Ch');if(s)s.hidden=true}M42H.M.cb=null;
  /* lf1 (was js/lab/022-lf1.js) */LF.d=null;LF.open='';LF.f=null;LF.img={};
  /* tiles (was js/core/001-perf1.js) */TILE='';delete document.body.dataset.tile;{const el=$('tiles');if(el)el.hidden=true}
  API.pw='';API.t='';ROLE='';USERNAME='';RQ.list.forEach(j=>{j.aborted=true;j.no(new Error('aborted'))});RQ.list=[];if(RQ.cur){RQ.cur.aborted=true;RQ.cur.ctrl&&RQ.cur.ctrl.abort()}QV='';QSEEN=null;QITEMS=[];stopPoll();saveApi();show('login');$('lg_pw').type='password';$('lgShow').checked=false;prefillSavedPassword();$('lgUrlWrap').hidden=!!API_URL_DEFAULT||IN_GAS;$('lg_url').value=API.url||'';
  /* lf1 */try{updateLabCaseLoginForm()}catch(e){}
  /* m42 */try{M42H.swShow()}catch(e){}
  /* m42d */try{M42DH.draw()}catch(e){}}
function applySettings(s){if(s)SET={...DEFAULT_SET,...s};SET.prices=SET.prices||{};try{fillReceptionistSelect()}catch(e){}try{$('lgClinic').textContent=SET.clinic||'';if(ROLE)$('whoami').textContent=(USERNAME?USERNAME+' · ':'')+(ROLE_LBL[ROLE]||'')+(SET.clinic?' · '+SET.clinic:'')}catch(e){}try{localStorage.setItem('implantPlanSettings',JSON.stringify(SET))}catch(e){}
  if(F.status==='new'&&!dirty){F=blankForm();renderForm()}
  /* ux6 (2) (2026-11-04, was js/core/001-perf1.js): «⏱ حضور» only for a personal account */markSharedAccount()}
async function hashPassword(t){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('implant|'+t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return null}}
const AUTHC=()=>{try{return JSON.parse(localStorage.getItem('implantAuth')||'{}')}catch(e){return {}}};
function startUserSession(j){ROLE=j.role;if(j.user!==undefined)USERNAME=j.user||'';API.role=ROLE;saveApi();if(j.settings)applySettings(j.settings);if(j.queue)applyQueue(j.queue);if(j.sender)$('cFrom').textContent=j.sender;$('lgMsg').textContent='';applyRole();home();startPoll();unlockBeepSound();processOutbox()}
/* remembered passwords (per role, this device only) + the browser/phone password manager */
const PWS=()=>{try{return JSON.parse(localStorage.getItem('implantPw')||'{}')}catch(e){return {}}};
function prefillSavedPassword(){const sv=PWS();$('lg_user').value=LROLE;$('lg_pw').value=sv[LROLE]||'';let on=true;try{on=localStorage.getItem('implantPwOn')!=='0'}catch(e){}$('lgSave').checked=on}
function rememberPassword(role,pw){const sv=PWS(),on=$('lgSave').checked;if(on&&pw)sv[role]=pw;else delete sv[role];
  try{localStorage.setItem('implantPw',JSON.stringify(sv));localStorage.setItem('implantPwOn',on?'1':'0')}catch(e){}
  if(on&&pw&&window.PasswordCredential&&navigator.credentials&&!IN_APP){try{navigator.credentials.store(new PasswordCredential({id:role,password:pw,name:ROLE_LBL[role]||role})).catch(()=>{})}catch(e){}}}
/* login: the base version (shared password / this device), kept as one helper for login below */
async function loginCore(){const m=$('lgMsg');m.className='msg';m.textContent='در حال ورود…';
  if(!API_URL_DEFAULT&&!IN_GAS)API.url=$('lg_url').value.trim();API.pw=$('lg_pw').value;
  // a password that worked on this device before: go straight in with the cached inbox, verify in the background
  const h=await hashPassword(API.pw);
  if(h&&AUTHC()[LROLE]===h&&(!FS_ON||API.t)){let q=null;try{q=JSON.parse(localStorage.getItem('implantQ:'+LROLE)||'null')}catch(e){}
    rememberPassword(LROLE,API.pw);startUserSession({role:LROLE,queue:q});
    api('ping').then(j=>{if(j.role!==ROLE){logout();$('lgMsg').className='msg err';$('lgMsg').textContent=`این رمز مربوط به ورود ${ROLE_LBL[j.role]||'دیگری'} است.`;return}USERNAME=j.user||'';applySettings(j.settings);applyQueue(j.queue);if(j.sender)$('cFrom').textContent=j.sender}).catch(()=>{});return}
  try{const j=await api('ping');
    if(j.role!==LROLE){API.pw='';m.className='msg err';m.textContent=`این رمز مربوط به ورود ${ROLE_LBL[j.role]||'دیگری'} است.`;return}
    if(h){const c=AUTHC();c[j.role]=h;try{localStorage.setItem('implantAuth',JSON.stringify(c))}catch(e){}}
    rememberPassword(j.role,API.pw);startUserSession(j)}
  catch(e){m.className='msg err';m.textContent=e.message}}
/* login (m42, owner, 2026-11-17, was js/security/090-m42.js): every request says which cartable; a person with several roles picks one after login. loginCore is the earlier login, kept as one helper */
async function login(){const {MULTI,mark,swShow,setTile,choose}=M42H;const m=$('lgMsg'),pw=$('lg_pw').value;API.as='';API.roles=null;
  if(LROLE==='lf'||LROLE==='oclin'||!CF_ON||FS_ON||IN_GAS)return loginCore.apply(this,arguments);
  let h=null;try{h=await hashPassword(pw)}catch(e){}
  if(h&&AUTHC()[LROLE]===h&&!MULTI()[h]){API.as=LROLE;const r=loginCore.apply(this,arguments);   // known on this device: straight in, roles learnt in the background
    api('ping').then(j=>{if(Array.isArray(j.roles)){API.roles=j.roles;saveApi();if(j.roles.length>1){mark(h,true);try{const c=AUTHC();delete c[LROLE];localStorage.setItem('implantAuth',JSON.stringify(c))}catch(e){}}swShow()}}).catch(()=>{});return r}
  m.className='msg';m.textContent='در حال ورود…';API.pw=pw;let j;
  try{j=await api('ping')}catch(e){m.className='msg err';m.textContent=e.message;return}
  const fin=(k,keep)=>{if(h&&keep){const c=AUTHC();c[k.role]=h;try{localStorage.setItem('implantAuth',JSON.stringify(c))}catch(e){}}rememberPassword(k.role,pw);startUserSession(k)};
  if(!Array.isArray(j.roles)){if(j.role!==LROLE){API.pw='';m.className='msg err';m.textContent=`این رمز مربوط به ورود ${ROLE_LBL[j.role]||'دیگری'} است.`;return}fin(j,true);return}
  API.roles=j.roles;
  if(j.roles.length<2){mark(h,false);setTile(j.role);API.as=j.role;fin(j,true);return}
  mark(h,true);m.textContent='';
  choose(j.roles,'سلام '+(j.user||'')+'؛ کدام کارتابل؟',async r=>{if(!r){API.pw='';API.roles=null;return}
    API.as=r;setTile(r);m.className='msg';m.textContent='در حال ورود…';try{const k=await api('ping');API.roles=k.roles||j.roles;fin(k,false)}catch(e){m.className='msg err';m.textContent=e.message}})}
function unlockBeepSound(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}

