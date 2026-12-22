/* ---------- pa8: «فقط روکش» on a tooth that gets an implant in the same plan is not charged twice (the implant already carries its crown) ---------- */
function duplicateCrownTeeth(r){try{const S=r&&r.s,c=S&&S.crw,i=S&&S.imp;if(!c||!i)return [];return Object.keys(c.sel).filter(k=>c.sel[k]&&isTooth(k)&&i.sel[k])}catch(e){return []}}


