/* ---------- PDF drawing ---------- */
const PW=1240,PH=1754,M=56,FONT='Vazirmatn, Tahoma, sans-serif';
const C={R:PW-M,L:M,labW:235,priceW:255};C.labL=C.R-C.labW;C.priceR=C.L+C.priceW;C.midL=C.priceR;C.midR=C.labL;C.midW=C.midR-C.midL;
const INK='#111',GREY='#8a8a8a',RULE='#555',FAINT='#f1f1f1';
let MC=null;const mctx=()=>MC||(MC=document.createElement('canvas').getContext('2d'));
function setF(c,o){c.font=`${o.w||400} ${o.s||21}px ${FONT}`}
function T__0(c,str,X,Y,o={}){setF(c,o);c.fillStyle=o.c||INK;c.textAlign=o.a||'right';c.direction='rtl';c.textBaseline='middle';c.fillText(str,X,Y)}
/* T (final) layer 1 (was js/other-clinics/067-m19.js, owner 2026-11-12): the clinic's own PDF sheet leaves out the grey «—» of an empty cell */
function T(c, str, X, Y, o) { if (M19.on && str === '—' && o && o.c === '#bbb') return; return T__0.apply(this, arguments) }
function Wd(c,str,o={}){setF(c,o);c.direction='rtl';return c.measureText(str).width}
function wrap(c,str,maxW,o){const words=String(str).split(/\s+/).filter(Boolean),lines=[];let cur='';
  for(const w of words){const t=cur?cur+' '+w:w;if(Wd(c,t,o)>maxW&&cur){lines.push(cur);cur=w}else cur=t}if(cur)lines.push(cur);return lines.length?lines:['']}
function box(c,x,y,w,h,fill,stroke,lw=1.5){if(fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.strokeRect(x,y,w,h)}}
function checkbox(c,xR,yC,on){const s=20,x=xR-s,y=yC-s/2;if(on){box(c,x,y,s,s,INK);c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(x+4,y+10);c.lineTo(x+8,y+15);c.lineTo(x+16,y+5);c.stroke()}else box(c,x,y,s,s,null,'#999',1.5)}
function tooth(c,x,y,w,h,n,on){if(on){box(c,x,y,w,h,INK);T(c,fa(n),x+w/2,y+h/2+1,{s:20,w:800,c:'#fff',a:'center'})}else{box(c,x,y,w,h,null,'#c4c4c4',1);T(c,fa(n),x+w/2,y+h/2+1,{s:18,c:'#a0a0a0',a:'center'})}}

function chipLine(c,items,maxW){const lines=[];let line=[],used=0;items.forEach(it=>{if(used+it.w>maxW&&line.length){lines.push(line);line=[];used=0}line.push(it);used+=it.w});if(line.length)lines.push(line);return lines}
function chipItems(c,groups,isOn){const out=[];groups.forEach((g,gi)=>{const ln=[];
  if(g.l)ln.push({label:g.l+':',w:Wd(c,g.l+':',{w:700,s:19})+16});
  g.o.forEach(o=>{const on=isOn(gi,o),tx=faD(o);ln.push({text:tx,on,w:28+Wd(c,tx,{w:on?800:400,s:20})+26})});out.push(ln)});return out}
function drawChipLines__0(draws,lines,mh){lines.forEach((ln,li)=>{const yy=mh+li*36;
  draws.push((cx,top)=>{let cur=C.midR-14;const y=top+14+yy+16;ln.forEach(it=>{if(it.label){T(cx,it.label,cur,y,{s:19,w:700,c:'#333'});cur-=it.w}
    else if(it.note){T(cx,it.note,cur,y,{s:19,w:700});cur-=it.w}
    else{checkbox(cx,cur,y,it.on);T(cx,it.text,cur-28,y,{s:20,w:it.on?800:400,c:it.on?INK:'#777'});cur-=it.w}})})});
  return lines.length*36}
/* drawChipLines layer 1 (was js/other-clinics/067-m19.js) */
function drawChipLines(draws, lines, mh) { if (!M19.on) return drawChipLines__0.apply(this, arguments);
  const L = []; (lines || []).forEach(ln => { const k = (ln || []).filter(it => it.label || (it.note ? !/:\s*—\s*$/.test(it.note) : it.on)); if (k.some(it => !it.label)) L.push(k) }); return drawChipLines__0.call(this, draws, L, mh) }
