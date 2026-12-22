/* ---- patient file: file number, notes section, path-bar note buttons, archive box ---- */
function addPatientFileExtras(){if(!PF||!PF.j)return;const {id,j}=PF,h=(j.data||{}).h||{},B=$('pfBody');if(!B)return;
  const kv=B.querySelector('.pf-head .kv');if(kv&&!kv.querySelector('[data-fxrow]')){const a=document.createElement('span');a.textContent='شماره پرونده';a.dataset.fxrow='1';const b=document.createElement('span');
    b.innerHTML=(h.file?'<b>'+esc(faD(h.file))+'</b>':'<span class="fxmiss">داده نشده</span>')+(canEditPaperFiles()?` <button class="btn sm ghost" type="button" data-fxfile="${esc(id)}" data-fxcur="${esc(h.file||'')}">${h.file?'ویرایش':'ثبت شماره'}</button>`:'');kv.prepend(b);kv.prepend(a)}
  const pb=B.querySelector('.pbar');if(pb){const N=j.notes||[];pb.querySelectorAll('.ps').forEach((s,i)=>{const k=FX_PB[i];if(!k)return;const n=N.filter(x=>x.stage===k).length;
      if(FXW[ROLE]){s.dataset.ntst=k;s.title='توضیح برای مرحله‌ی '+FXST[k];s.setAttribute('role','button');s.tabIndex=0}if(n){const b=s.querySelector('b');if(b&&!b.querySelector('.ntc'))b.insertAdjacentHTML('beforeend','<em class="ntc">'+fa(n)+'</em>')}});
    pb.insertAdjacentHTML('afterend',paperFileInfoHTML(id,j)+stageNotesSectionHTML(id,j))}}
/* clicks */
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-fxclose],[data-fxfile],#fxFnGo,[data-fxsdset],[data-ntadd],[data-fxnedit],[data-ntall],[data-fxnk],#fxNtGo,#fxNtDel,#fxNtClr,.pbar .ps[data-ntst],#fxArcNew,#fxArcOnly,[data-fxarced],#fxImpAdd,[data-fxirm],[data-fxaopen],#fxaGo');if(!t)return;
  e.preventDefault();e.stopPropagation();const d=t.dataset;
  if(d.fxclose){closeHtmlSheet(d.fxclose);return}
  if(d.fxfile!==undefined&&t.hasAttribute('data-fxfile')){openFileNumberSheet(d.fxfile,d.fxcur||'');return}
  if(t.id==='fxFnGo'){saveFileNumber(d.id,$('fxFnIn').value,t).then(ok=>{if(ok)closeHtmlSheet('fxFnSheet')});return}
  if(d.fxsdset){const i=document.querySelector('[data-fxsdin="'+CSS.escape(d.fxsdset)+'"]');saveFileNumber(d.fxsdset,i?i.value:'',t);return}
  if(d.ntadd){openStageNote(d.ntadd,{name:d.ntn||''});return}
  if(d.fxnedit){const n=((PF&&PF.j&&PF.j.notes)||[]).find(x=>x.id===d.fxnedit);if(n)openStageNote(PF.id,{note:n});return}
  if(d.ntall){PF.ntAll=true;renderPatientFile();return}
  if(d.fxnk){setStageNoteKind(d.fxnk);return}
  if(t.id==='fxNtGo'){saveStageNote(t);return}if(t.id==='fxNtDel'){deleteStageNote(t);return}if(t.id==='fxNtClr'){if(FXPAD)FXPAD.clear();return}
  if(d.ntst&&PF){openStageNote(PF.id,{stage:d.ntst});return}
  if(t.id==='fxArcNew'){openPaperFileForm(null);return}
  if(t.id==='fxArcOnly'){FXARC=!FXARC;renderList();return}
  if(d.fxarced){if(PF&&PF.j&&PF.id===d.fxarced)openPaperFileForm(PF.j);return}
  if(t.id==='fxImpAdd'){readPaperFileForm();FXA.imps.push({});renderPaperFileForm();return}
  if(d.fxirm!==undefined&&t.hasAttribute('data-fxirm')){readPaperFileForm();FXA.imps.splice(Number(d.fxirm),1);renderPaperFileForm();return}
  if(d.fxaopen!==undefined&&t.hasAttribute('data-fxaopen')){readPaperFileForm();FXA.open=d.fxaopen==='1';renderPaperFileForm();return}
  if(t.id==='fxaGo'){submitPaperFileEntry(t);return}},true);
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const t=e.target.closest&&e.target.closest('.pbar .ps[data-ntst]');if(!t||!PF)return;e.preventDefault();openStageNote(PF.id,{stage:t.dataset.ntst})});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='fxa_type'&&FXA){readPaperFileForm();FXA.stage='';renderPaperFileForm()}});});

