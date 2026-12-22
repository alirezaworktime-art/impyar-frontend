const l2B64=u8=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(new Error('خواندن فایل ناموفق بود'));r.readAsDataURL(new Blob([u8]))});
async function l2Upload__0(lid,file,kind,onp){if(file.size>120*1024*1024)throw new Error('حجم «'+file.name+'» بیش از ۱۲۰ مگابایت است.');
  let buf=new Uint8Array(await file.arrayBuffer()),gz=0;
  if(window.CompressionStream&&!/\.(jpe?g|png|webp|heic|mp4|mov|zip|rar|7z|pdf)$/i.test(file.name)){try{const z=new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());if(z.length<buf.length*0.92){buf=z;gz=1}}catch(e){}}
  const CH=1050000,n=Math.max(1,Math.ceil(buf.length/CH));const b=await api('labFile',{op:'begin',lid,kind,name:file.name,size:file.size,gz,n});
  for(let i=0;i<n;i++){const d=await l2B64(buf.subarray(i*CH,(i+1)*CH));let ok=false,err=null;for(let t=0;t<3&&!ok;t++){try{await api('labFile',{op:'chunk',fid:b.id,i,d},{timeout:120000});ok=true}catch(e){err=e;await new Promise(r=>setTimeout(r,1500))}}if(!ok)throw err;if(onp)onp((i+1)/n)}}
/* l2Upload layer 1 (was js/core/001-perf1.js) */
function l2Upload__1(lid,file,kind,onp){return l2Upload__0.call(this,lid,file,file&&V9EXT.test(file.name)?'other':kind,onp)}
/* l2Upload layer 2 (was js/core/001-perf1.js) */
async function l2Upload__2(lid,file,kind,onp){if(file&&file.name&&file.name.length>120){const m=file.name.match(/(\.[A-Za-z0-9]{1,16})$/),ext=m?m[1]:'';file=new File([file],file.name.slice(0,119-ext.length).trim()+'…'+ext,{type:file.type})}
  const r=l8UpRow(file);r.retry=()=>l2Upload(lid,file,kind);
  try{await l2Upload__1.call(this,lid,file,kind,q=>{l8UpSet(r,q);if(onp)onp(q)});l8UpSet(r,1,'')}catch(e){l8UpSet(r,null,(e&&e.message)||'خطا')}}
/* l2Upload layer 3 (was js/lab/018-up2.js) */
async function l2Upload__3(lid, file, kind, onp) { const n0 = (L8.up || []).length; await l2Upload__2.apply(this, arguments); const r = (L8.up || [])[n0];
  if (r && r.el && r.el.classList.contains('bad')) { const e = new Error(((r.el.querySelector('.l8upp') || {}).textContent || 'خطا').replace(/^خطا: /, '')); if (onp) throw e; } }
/* l2Upload layer 4 (was js/lab/084-m36.js) */
function l2Upload(lid, file, kind, onp) { try { if (M36.upk && kind === 'photo') kind = /^برگه-دستورکار-/.test(file.name || '') ? 'ophoto' : M36.upk } catch (e) { } return l2Upload__3.call(this, lid, file, kind, onp) }
async function l2Fetch(f,onp){if(L2.blobs.has(f.id))return L2.blobs.get(f.id);const P=[];for(let i=0;i<f.n;i++){const j=await api('labFile',{op:'get',fid:f.id,i},{timeout:120000});const s=atob(j.d),u=new Uint8Array(s.length);for(let k=0;k<s.length;k++)u[k]=s.charCodeAt(k);P.push(u);if(onp)onp((i+1)/f.n)}
  let bl=new Blob(P);if(f.gz){if(!window.DecompressionStream)throw new Error('این مرورگر فایل فشرده را باز نمی‌کند؛ Chrome را به‌روز کنید.');bl=await new Response(bl.stream().pipeThrough(new DecompressionStream('gzip'))).blob()}
  if(L2.blobs.size>4)L2.blobs.delete(L2.blobs.keys().next().value);L2.blobs.set(f.id,bl);return bl}
const l2File=id=>((L2.ord&&L2.ord.files)||[]).find(f=>f.id===id);

