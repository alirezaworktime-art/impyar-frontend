
/* ---------- m23 (owner, 2026-11-13): lab ↔ prosthesis — paused-prosthesis warning on lab orders, «اصلاح» before the lab starts is an edit, past delivery date and same-day impression ask first ---------- */
function pausedProsthesisBadgeHTML(d){const z=d&&d.pz;if(!z)return '';return `<span class="m23pz" title="${esc(z.note||'')}">پروتز بیمار متوقف است${z.stop?' — بیمار ادامه نمی‌دهد':z.until?' · تماس دوباره '+esc(jDay(z.until)):''}</span>`}

/* labWorkbenchHTML layer (paused-prosthesis warning in the work table): replaced by the m36 workbench (dead at run time), folded away */
let M23_E0=0;
/* api layer 45: folded into api (js/core/001-perf1.js) */
