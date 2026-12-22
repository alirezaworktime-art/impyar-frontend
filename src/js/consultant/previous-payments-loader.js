/* ---------- flow4: re-confirm shows what is already registered ---------- */
/* Confirming a plan again: the collection sheet shows what is already registered and offers only the rest. */
async function loadCollectionPrevious(){const id=PC&&PC.id;
  /* the amounts of the plan before anything registered is taken off */
  if(PC)PC._o={cash:PC.cash,cashS:PC.cashS,cashP:PC.cashP,chq:(PC.chq||[]).slice()};
  await takeOffRegisteredPays();
  await addPlanPartChoice(id);
  chooseUnpaidPart();
  try{await setupSurgeryPartSettlement()}catch(e){console.error('m52a',e)}}

async function takeOffRegisteredPays(){const id=PC&&PC.id;if(!id)return;try{const j=await api('get',{id});if(!PC||PC.id!==id)return;
  const P=(j.pays||[]).filter(p=>p.st!=='del'),cash=P.filter(p=>p.kind!=='chq').reduce((a,p)=>a+(Number(p.amount)||0),0),cq=P.filter(p=>p.kind==='chq');if(!cash&&!cq.length)return;
  PC.again=1;PC.rcash=Math.max(0,PC.cash-cash);const ci=$('pc_cash');if(ci)ci.value=PC.rcash?fa(PC.rcash):'۰';if(cq.length){PC.chq=[];renderCollectionCheques()}else if(cash>PC.cash){let ex=cash-PC.cash;for(let i=PC.chq.length-1;i>=0&&ex>0;i--){const d=Math.min(ex,PC.chq[i].amount);PC.chq[i].amount-=d;ex-=d}PC.chq=PC.chq.filter(c=>c.amount>0);PC.exDep=cash-PC.cash;renderCollectionCheques()}
  let n=$('pcPrev');if(!n){n=document.createElement('div');n.id='pcPrev';$('pcList').before(n)}n.className='msg warn';
  n.innerHTML=`برای این بیمار قبلاً ثبت شده: نقد/کارت <b>${fa(cash)}</b> تومان${cq.length?` و ${fa(cq.length)} چک (${fa(cq.reduce((a,p)=>a+(Number(p.amount)||0),0))} تومان)`:''}. فقط مانده‌ی نقد پیشنهاد شد${PC.exDep?`؛ ${fa(PC.exDep)} تومانِ بیش از نقدِ طرح از مبلغ چک‌ها کم شد`:''}${cq.length?'؛ چک تازه ساخته نمی‌شود — اگر مبلغ چک‌ها عوض شده، در «پرداخت‌ها»ی پرونده اصلاح کنید':''}.`}catch(e){}}

// The choice «surgery part / prosthesis part / both», with what is already paid for each part.
async function addPlanPartChoice(id) { try { if (!PC || PC.id !== id) return;
  let j = PL10_GET[id]; if (!j) { j = await api('get', { id }); if (!PC || PC.id !== id) return }
  const P = (j.pays || []).filter(p => p.st !== 'del'); PC.paidS = P.filter(p => p.kind !== 'chq' && p.part !== 'p').reduce((a, p) => a + (Number(p.amount) || 0), 0); PC.paidP = P.filter(p => p.kind !== 'chq' && p.part === 'p').reduce((a, p) => a + (Number(p.amount) || 0), 0); PC.cqParts = {}; P.filter(p => p.kind === 'chq').forEach(p => { PC.cqParts[p.part === 'p' ? 'p' : 's'] = 1 });
  const sh = $('pcSheet'); if (!sh || $('pl11Pt')) return; const h3 = sh.querySelector('h3'); if (!h3) return;
  h3.insertAdjacentHTML('afterend', '<div class="seg pl11pt" id="pl11Pt" role="group" aria-label="کدام پارت"><button type="button" data-pl11pt="s">پارت جراحی</button><button type="button" data-pl11pt="p">پارت پروتز</button><button type="button" data-pl11pt="b">هر دو</button></div><p class="note" id="pl11Note"></p>');
  selectSettlementPart(((j.surg || {}).sessions || []).length ? 'p' : 's') } catch (e) { } }

// Surgery money that is still open is not hidden behind the prosthesis part.
function chooseUnpaidPart() { try { if (PC && PC._o && PC.part === 'p') { const o = PC._o, cq = PC.cqParts || {}, sum = p => (o.chq || []).filter(c => c.part === p).reduce((a, c) => a + c.amount, 0);
  const rs = Math.max(0, (o.cashS || 0) - (PC.paidS || 0)) + (cq.s ? 0 : sum('s')), rp = Math.max(0, (o.cashP || 0) - (PC.paidP || 0)) + (cq.p ? 0 : sum('p')); if (rs > 0) selectSettlementPart(rp > 0 ? 'b' : 's') } } catch (e) { } }
