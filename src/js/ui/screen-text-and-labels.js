/* A16: «ذخیره شد» only for a few seconds after something was really saved */
var UX_NP={last:'',until:0};
/* renderConnectionStatus (A16 version) is declared once at «7. save / connection status» */

/* A14: every field has a name for screen readers; scroll boxes can be reached with the keyboard */
function addFieldAriaLabels(root){try{(root||document).querySelectorAll('input:not([type=hidden]):not([aria-label]):not([aria-labelledby]),select:not([aria-label]):not([aria-labelledby]),textarea:not([aria-label]):not([aria-labelledby])').forEach(e=>{
    if(e.id&&document.querySelector(`label[for="${CSS.escape(e.id)}"]`))return;if(e.closest('label'))return;
    let n=e.getAttribute('placeholder')||e.getAttribute('title')||'';
    if(!n){const td=e.closest('td,th');if(td){const tr=td.parentElement,tb=td.closest('table');const i=[...tr.children].indexOf(td);const th=tb&&tb.tHead&&tb.tHead.rows[0]&&tb.tHead.rows[0].children[i];const rn=tr.querySelector('td:first-child');n=((th&&th.textContent.trim())||'')+(rn&&rn!==td&&rn.textContent.trim()?' — '+rn.textContent.trim().slice(0,30):'')}}
    if(!n){const f=e.closest('.f,.fld,.field');const s=f&&f.querySelector('span,small,b');if(s)n=s.textContent.trim()}
    if(!n){const p=e.previousElementSibling;if(p&&/^(SPAN|SMALL|B|LABEL)$/.test(p.tagName))n=p.textContent.trim()}
    if(!n)n=e.dataset&&Object.keys(e.dataset).length?'ورودی':'';if(n)e.setAttribute('aria-label',n.replace(/\s+/g,' ').slice(0,80))});
  (root||document).querySelectorAll('.ftsc,#sgnTxt,.l5tw').forEach(e=>{if(!e.hasAttribute('tabindex'))e.setAttribute('tabindex','0')});
  (root||document).querySelectorAll('[role="tablist"]').forEach(t=>{if(t.querySelector(':scope>button[aria-pressed]'))t.setAttribute('role','group')});
  (root||document).querySelectorAll('[data-pick][tabindex="-1"]').forEach(e=>{if(e.closest('button')&&e.closest('button')!==e)e.removeAttribute('tabindex')});
  (root||document).querySelectorAll('button [tabindex]:not([data-pick]),button [role=button]:not([data-pick])').forEach(e=>{e.removeAttribute('tabindex');if(e.getAttribute('role')==='button')e.removeAttribute('role');e.setAttribute('aria-hidden','true')})}catch(err){}}

/* A2 / A4 / A5 / A18 / A19 / A20: one quiet pass over the text that is shown
   «·» next to Persian digits looks like a zero → «،»; raw amounts get separators; Gregorian dates become Jalali;
   «… دقیقه گذشته» above 90 minutes becomes hours / days; one spelling for آنکاوری / امتحان رزین / جست‌وجو; negative numbers read −۴ */
const UXW=[[/انکاوری/g,'آنکاوری'],[/آآنکاوری/g,'آنکاوری'],[/تست رزین/g,'امتحان رزین'],[/جستجو/g,'جست‌وجو']];
const uxFaN=s=>fa(Number(String(s).replace(/[^\d]/g,'')));
function tidyShownText(s){if(!s||!/[·\d\-−انکتسج]/.test(s))return s;let o=s;
  if(o.includes('·'))o=o.replace(/\s*·\s*/g,'، ').replace(/(،\s*){2,}/g,'، ');
  if(/\d/.test(o)){o=o.replace(/\b(\d{4,})(\s*(?:تومان|ریال))/g,(m,n,u)=>uxFaN(n)+u);o=o.replace(/\b(20\d\d)-(\d\d)-(\d\d)\b/g,(m)=>{try{return jDay(m)}catch(e){return m}})}
  if(o.includes('دقیقه گذشته'))o=o.replace(/([۰-۹\d٬,]+)\s*دقیقه گذشته/g,(m,n)=>{const v=Number(toEn(n).replace(/[^\d]/g,''));if(!(v>=90))return m;return v>=2880?fa(Math.round(v/1440))+' روز گذشته':fa(Math.round(v/60))+' ساعت گذشته'});
  if(o.includes('‎−'))o=o.replace(/‎−([۰-۹][۰-۹٬]*)/g,'⁦−$1⁩');
  for(const [a,b] of UXW)if(a.test(o)){a.lastIndex=0;o=o.replace(a,b)}
  return o}
const UXSKIP='SCRIPT,STYLE,TEXTAREA,INPUT,SELECT,CODE,PRE';
function tidyTextNodes(root){if(!root)return;if(root.nodeType===3){const p=root.parentElement;if(!p||p.closest(UXSKIP)||p.isContentEditable)return;const v=root.nodeValue,n=tidyShownText(v);if(n!==v){let w=n;if(/^، /.test(w)&&!root.previousSibling&&(!p.previousSibling||p.previousSibling.nodeType===3&&!p.previousSibling.nodeValue.trim()))w=w.slice(2);root.nodeValue=w}return}
  if(root.nodeType!==1||root.closest&&root.closest(UXSKIP)&&root.tagName!=='SELECT')return;
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const L=[];for(let n;n=tw.nextNode();)L.push(n);L.forEach(tidyTextNodes);
  root.querySelectorAll&&root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(e=>{['placeholder','title','aria-label'].forEach(a=>{const v=e.getAttribute(a);if(v){const n=tidyShownText(v);if(n!==v)e.setAttribute(a,n)}})})}
let UXQ=new Set(),UXR=0;
function flushTextTidyQueue(){UXR=0;const Q=[...UXQ];UXQ.clear();for(const n of Q){if(n.isConnected){tidyTextNodes(n);if(n.nodeType===1)addFieldAriaLabels(n)}}}
__onReady(()=>{new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData'){UXQ.add(m.target)}else m.addedNodes.forEach(n=>{if(n.nodeType===1||n.nodeType===3)UXQ.add(n)})}if(UXQ.size&&!UXR)UXR=requestAnimationFrame(flushTextTidyQueue)}).observe(document.documentElement,{subtree:true,childList:true,characterData:true});
document.addEventListener('DOMContentLoaded',()=>{tidyTextNodes(document.body);addFieldAriaLabels(document)});});

