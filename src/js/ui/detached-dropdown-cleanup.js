
/* ---------- m28 (owner, 2026-11-13, full-site test): three fixes. (1) error messages raised outside the patient form were written into a hidden box and never seen (about 70 places in the lab cartable, inventory, other-clinics…) — they now show as a red toast; (2) roles without access to the card-reader list no longer ask the server for it on every patient file ---------- */

/* (3) the searchable dropdown stayed open after its tab was redrawn (live refresh or another tab); picking from it then did nothing and threw */
const closeDetachedSearchSelect=()=>{try{if(L8.ss&&(!L8.ss.sel.isConnected||!L8.ss.b.isConnected))closeSearchSelect()}catch(e){}};
__onReady(()=>{document.addEventListener('click',e=>{try{if(L8.ss&&e.target.closest&&e.target.closest('#l8ssP')&&!L8.ss.sel.isConnected){e.preventDefault();e.stopPropagation();closeSearchSelect()}}catch(x){}},true);});
