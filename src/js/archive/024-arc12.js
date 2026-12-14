
/* ---------- arc12: re-implant (paper files) picks tooth + brand + diameter + length in the same window as «پایه ایمپلنت»; price stays typed by the clinic ---------- */
__onReady(()=>{window.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button');if(!t||!A6)return;const d=t.dataset;
  if(!(d.a6t||d.arbt))return;const l=a6L(d.l);if(!l||l.k!=='reimp')return;e.preventDefault();e.stopImmediatePropagation();arbOpen(l,d.a6t||d.arbt)},true);});
/* each tooth keeps its own brand on the way to the server */
{const _a=api;api=function(action,payload,opt){try{if(action==='fxArc'&&payload&&payload.arc&&payload.arc.v6&&A6)(payload.arc.lines||[]).forEach(x=>{if(x.k!=='reimp')return;const l=A6.lines.find(y=>y.id===x.id);if(!l)return;
  x.imp=Object.fromEntries((l.teeth||[]).map(t=>{const m=(l.imp||{})[t]||{};return [t,{b:m.b||l.b||'',d:m.d||'',l:m.l||''}]}));const b0=Object.values(x.imp).map(m=>m.b).find(Boolean);if(b0){x.b=b0;l.b=b0}})}catch(e){}return _a.apply(this,arguments)}}
