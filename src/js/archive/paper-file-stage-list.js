/* arc7: paper files — no prosthesis type, one stage list; archive edit opens the paper editor; path bar «مرحله‌ی بعدی» */
const A7_ST=[['sut','منتظر کشیدن بخیه'],['unc','منتظر آنکاوری'],['impw','منتظر کاشت ایمپلنت (ادامه‌ی جراحی ناتمام)'],['imprw','منتظر قالب‌گیری'],['lab','مرحله‌ی «ساخت پروتز در لابراتوار»'],['rabt','مرحله‌ی «امتحان اباتمنت»'],['frame','مرحله‌ی «امتحان فریم»'],['jig','مرحله‌ی «تست جیگ»'],['bite','مرحله‌ی «ثبت بایت»'],['tryin','مرحله‌ی «امتحان پروتز»'],['deliv','مرحله‌ی «تحویل پروتز»']];
const A7_TYPE={jig:'aox',bite:'ovd'};

/* the type is chosen for the stage (jig → All-on-X, bite → overdenture, else single/bridge) so the server's path check passes */
__onReady(()=>{document.addEventListener('change',e=>{const i=e.target;if(i&&i.id==='a6Stage'&&A6){A6.type=A7_TYPE[i.value]||'fix'}},true);
/* archive row: paper file → paper editor */
document.addEventListener('click',async e=>{const t=e.target&&e.target.closest&&e.target.closest('button[data-open][data-a7arc]');if(!t||t.disabled)return;e.preventDefault();e.stopImmediatePropagation();
  t.disabled=true;try{const j=await api('get',{id:t.dataset.open},{timeout:12000});if(j&&j.data&&j.data.arc)openPaperFileForm(j);else openForm(await fetchRecord(t.dataset.open))}catch(err){alertMsg('باز نشد: '+err.message)}finally{t.disabled=false}},true);});
