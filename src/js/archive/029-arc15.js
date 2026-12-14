
/* ---------- arc15: «مراحل پروتز» — a notes box per session (up to 1000 characters), shown in the form, the file table and the PDF ---------- */
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.a15n||!A6)return;const l=a6L(t.dataset.a15n);if(!l)return;l.note=t.value.slice(0,1000);A6.dirty=true});
{const _b=a13Lab;a13Lab=function(l){const s=_b.apply(this,arguments);return l&&l.k==='pros'&&String(l.note||'').trim()?s+' — توضیح: '+String(l.note).trim():s}}
