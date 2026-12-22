/* ---- cons2: extra consent clauses chosen by the plan ---- */
const CONS2_DEF={
 ext:'کشیدن دندان‌ها: به اطلاع من رسیده که به نظر پزشک معالج دندان‌های تعیین‌شده در این طرح قابلیت نگهداری ندارند. با علم به این موضوع، رضایت کامل خود را از کشیدن این دندان‌ها اعلام می‌دارم.',
 nerve:'جراحی نزدیک به عصب: به اطلاع من رسیده که جراحی دندان‌های تعیین‌شده نیاز به جراحی دارد و احتمال آسیب دیدن عصب و بی‌حسی موقت یا دائمی لب، چانه و فک وجود دارد. با علم به این عوارض، رضایت کامل خود را از انجام این جراحی اعلام می‌دارم.',
 sed:'درمان تحت بیهوشی یا آرام‌بخشی: به اطلاع من رسیده که درمان نیاز به بیهوشی یا آرام‌بخشی (سدیشن) دارد و کادر درمان اطلاعات کافی در خصوص آن و عوارض احتمالی‌اش را در اختیار من گذاشته‌اند. بدین وسیله رضایت کامل خود را از انجام بیهوشی یا آرام‌بخشی اعلام می‌دارم.',
 minor:'بیمار زیر ۱۸ سال است. اینجانب ……………………… به عنوان ولی یا قیم قانونی بیمار، این رضایت‌نامه را خوانده و با آگاهی کامل امضا می‌کنم.'};
const CONS2_L={ext:'کشیدن دندان‌ها (کشیدن کامل یا ۸ دندان و بیشتر)',nerve:'جراحی نزدیک به عصب (دندان نهفته یا تیک «نزدیک به عصب»)',sed:'بیهوشی یا سدیشن (بخش «زمان بیهوشی»)',minor:'ولی یا قیم برای بیمار زیر ۱۸ سال'};
function listExtraConsentKeys(r){const S=(r&&r.s)||{},K=[];const sel=x=>x&&x.sel?x.sel:{};
  const ext=S.ext||{};const nExt=Object.keys(sel(ext)).filter(k=>sel(ext)[k]).length,jc=ext.jc||{};
  if(nExt>=8||num(jc.U)>=8||num(jc.L)>=8||(num(jc.U)&&num(jc.L)))K.push('ext');
  const sg=S.surg||{},cs=S.cons||{};
  const isel=sg.isel||{};if(Object.keys(sel(sg)).some(k=>sel(sg)[k])||Object.keys(isel).some(k=>isel[k])||Object.keys(sel(cs)).some(k=>sel(cs)[k]&&/عصب/.test(k)))K.push('nerve');
  const an=S.anes||{};if((an.text&&String(an.text).trim())||num(an.cnt))K.push('sed');
  const age=num((r&&r.h&&r.h.age)||'');if(age&&age<18)K.push('minor');
  return K}
function extraConsentText(r){const C=Object.assign({},CONS2_DEF,SET.cons2||{});const K=listExtraConsentKeys(r).filter(k=>C[k]);if(!K.length)return '';
  return '\n\nبندهای تکمیلی:\n'+K.map((k,i)=>(i+1)+'. '+C[k]).join('\n')}

