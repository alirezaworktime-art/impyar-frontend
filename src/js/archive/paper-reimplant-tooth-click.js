
/* ---------- arc12: re-implant (paper files) picks tooth + brand + diameter + length in the same window as «پایه ایمپلنت»; price stays typed by the clinic ---------- */
__onReady(()=>{window.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button');if(!t||!A6)return;const d=t.dataset;
  if(!(d.a6t||d.arbt))return;const l=a6L(d.l);if(!l||l.k!=='reimp')return;e.preventDefault();e.stopImmediatePropagation();openImplantToothPicker(l,d.a6t||d.arbt)},true);});
/* each tooth keeps its own brand on the way to the server */
/* api layer 28: folded into api (js/core/001-perf1.js) */
