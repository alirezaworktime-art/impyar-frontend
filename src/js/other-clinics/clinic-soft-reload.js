/* ---------- oc4: «سایر کلینیک‌ها» روی لینک کند — (۱) جابه‌جایی مربع‌ها داده‌ی تازه (کمتر از ۴۵ ثانیه) را دوباره از سرور نمی‌گیرد؛
   (۲) فهرست بیماران و پرونده‌ی بیمار اول از حافظه نشان داده می‌شوند و در پس‌زمینه تازه می‌شوند؛ (۳) نوار باریک «در حال دریافت» بالای بخش.
   هیچ محاسبه یا ذخیره‌ای عوض نشده؛ هر ثبت همان loadOtherClinicData/openOtherClinicPatient کامل را صدا می‌زند. ---------- */
function loadOtherClinicsIfStale(){const [f,t]=OC.seg==='rep'||OC.seg==='pay'?otherClinicDateRange(OC.per):otherClinicDateRange('m0');
  if(OC.d&&OC.key===f+'|'+t&&OC.at&&Date.now()-OC.at<45000){renderOtherClinics();try{renderTiles()}catch(e){}return}
  return loadOtherClinicData()}


/* api layer 19: folded into api (js/core/001-perf1.js) */
/* api layer 20: folded into api (js/core/001-perf1.js) */
