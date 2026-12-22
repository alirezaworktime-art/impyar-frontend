/* ---------- m42b (owner, 2026-11-17): patient file — (1) «سیر درمان» shows the treatment-plan setConfirmStep as soon as a plan was written (it was
   missing until the consultant's final approval, e.g. for undecided patients in reception's follow-up); (2) a tab «همه‌ی توضیح‌ها»: every comment
   of the file in one list (who, when, which part), for every role; money comments only for the manager, the consultant and reception. ---------- */
(function(){
/* the path bar on top of the file: «طرح درمان» is done once the plan was given to the patient (it stayed empty until the final approval) */


window.m42b={cmList:M42B_CM.cmList};
})();
