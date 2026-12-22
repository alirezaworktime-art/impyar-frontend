
/* ---------- arc15: «مراحل پروتز» — a notes box per session (up to 1000 characters), shown in the form, the file table and the PDF ---------- */
__onReady(()=>{document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.a15n||!A6)return;const l=findPaperFileLine(t.dataset.a15n);if(!l)return;l.note=t.value.slice(0,1000);A6.dirty=true});});
