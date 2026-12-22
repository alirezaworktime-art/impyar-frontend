const a6NoteOf=n=>{n=String(n||'');const m=/^پرداخت قبلی \([^)]*\)(?: — (.*))?$/.exec(n);return m?(m[1]||''):n};
async function offerArchiveDraft(j,key){try { const x = JSON.parse(localStorage.getItem(key) || 'null'); if (!x || !A6 || m4A6Key(A6) !== key) return; if (Date.now() - x.at > 7 * 864e5) { localStorage.removeItem(key); return }
    const up = j && j.updatedAt ? Date.parse(j.updatedAt) : 0; if (up && up > x.at) { localStorage.removeItem(key); return }
    const ok = await uxConfirm('پیش‌نویس ذخیره‌نشده‌ی این پرونده (' + (x.when || '') + ') روی این دستگاه پیدا شد. بازیابی شود؟ (انصراف = پیش‌نویس پاک شود)', 'بازیابی', false, 'اطلاعات موقت');
    if (!ok) { localStorage.removeItem(key); return } const s = x.s || {}; for (const k in s) { const v = s[k]; A6[k] = v && v.__set ? new Set(v.__set) : v } A6.dirty = true; renderPaperFile(); toast('پیش‌نویس پرونده بازیابی شد؛ برای ثبت «ذخیره» را بزنید.') } catch (e) {}}
function openPaperFile(j){
  M51.told={};M51.key='';M51.res=null;A6D=null;A9.pend=[];
  Promise.all([loadPaperFileDoctors(),loadCardReaders()]).catch(()=>{}).then(()=>{A6=paperFileFromRecord(j);A6.back=['list','queue','recep'].find(v=>{const el=$('view'+v[0].toUpperCase()+v.slice(1));return el&&!el.hidden})||'list';
  const pf=$('pfSheet');if(pf&&!pf.hidden)pf.hidden=true;show('arc6');renderPaperFile();window.scrollTo(0,0)});
  const key = M4A6 + ROLE + ':' + ((j && j.id) || 'new');
  setTimeout(()=>offerArchiveDraft(j,key),900);
  m51Later(1200);
}

/* show (arc6 view): folded into show (js/core/001-perf1.js) */
/* reception: a clear entry in its own tiles */
{const _t=TILES.staff;TILES.staff=()=>{const L=_t(),i=L.findIndex(t=>t.k==='arch'),T={k:'arcp',c:'arch',l:'+ پرونده‌ی جا مانده',s:'ورود پرونده‌ی کاغذی بیماران قبلی',n:0,a6:1};if(i<0)L.push(T);else L.splice(i,0,T);return L}}

/* ---- render ---- */
/* The buttons count A6.lines over A6CAT; both are narrowed while drawing and always put back. */
function paperTreatmentButtonsHTML(side){
  const allLines=A6&&A6.lines;
  if(A6){ // one line per implant group
    const seen=new Set();A6.lines=allLines.filter(l=>{if(l.k!=='imp'||l.ax)return true;const g=m34G(l);if(seen.has(g))return false;seen.add(g);return true})}
  try{
    // implant-only / prosthesis-only file: hide the other side's treatments
    const o=m2Only(),N=o==='i'?M2_NO_I:o==='p'?M2_NO_P:null,was=N&&A6CAT.map(x=>x.hid);
    if(N)A6CAT.forEach(x=>{if(N[x.k])x.hid=1});
    try{
      const withAx=A6&&A6.lines.some(l=>l.ax)?A6.lines:null;
      if(withAx)A6.lines=withAx.filter(l=>!l.ax);
      try{
        const allCats=A6CAT.slice();
        try{
          // a hidden treatment stays visible while the file uses it
          const used=new Set((A6&&A6.lines||[]).map(l=>l.k));
          for(let i=A6CAT.length-1;i>=0;i--)if(A6CAT[i].hid&&!used.has(A6CAT[i].k))A6CAT.splice(i,1);
          const out=[],seen={};A6CAT.filter(x=>x.s===side).forEach(x=>{const key=x.g||x.k;if(seen[key])return;seen[key]=1;
  const n=A6.lines.filter(l=>(A6C[l.k].g||l.k)===key).length;out.push(`<button type="button" class="chip a6b${n?' marked':''}" data-a6k="${key}" aria-pressed="${A6.op.has(key)}">${esc(x.g?A6G[x.g]:x.t)}${n?' ✓'+(n>1?fa(n):''):''}</button>`)});return out.join('')
        }finally{A6CAT.length=0;allCats.forEach(x=>A6CAT.push(x))}
      }finally{if(withAx)A6.lines=withAx}
    }finally{if(N)A6CAT.forEach((x,i)=>{x.hid=was[i]})}
  }finally{if(A6)A6.lines=allLines}
}
