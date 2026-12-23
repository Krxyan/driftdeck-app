const PayDesk=(()=>{
 const {b,icon,press,dis,meter}=SignalKit,B=Benefits
 const keyIcon=['FileText','BookOpen','FileSearch','ShieldCheck','SquareTerminal','FileText']
 const badge=(w,s)=>meter('Clock3','Payroll',s.pay.sent?'Dispatched':Math.ceil((w.cutoff-s.sim)/60)+' min left',!s.pay.sent&&w.cutoff-s.sim<120)
 function panel(w,s,pin,guide){
  const p=s.pay,c=B.current(w,s),i=c.i,tool=s.tool
  const key=k=>w.byKey[k+i]
  const record=k=>{
   const a=SignalEngine.row(w,s,key(k))
   if(!a)return ''
   return `<section class="inset" data-ev="${a.id}" draggable="true"><div class="row spread">${b('view:'+a.id,a.id+' · '+a.source,'text')}<code>${w.stamp(a.d)} UTC</code>${pin(a.id)}</div><pre>${escapeText(a.raw)}</pre></section>`
  }
  const label=tool===0?'Payment changes':tool===1?'Staff directory':'Payroll batch'
  const part=tool===0?`<div class="payDiff"><span>Previous<strong>•• ${c.old}</strong></span>${icon('ArrowRight')}<span>Current<strong>•• ${c.next}</strong></span></div>
   ${record('audit')}${record('mail')}${record('web')}${guide('Compare the original record with a separately verified source.') }`:
  tool===1?`<p>Verified staff directory · extension ${String(40+w.people.slice().sort().indexOf(c.person))}${i+1}</p>
   ${b('contact',s['contact'+i]?'Call completed':'Call via directory · 55s','primary',dis(s['contact'+i]))}
   ${record('call')}${record('login')}${guide('A reply sent through a disputed mailbox is not independent verification.')}`:
  `<p>Batch cutoff · ${w.stamp(w.cutoff)} UTC</p>
   ${[p.lead,p.payroll].map((list,j)=>`<div class="row spread inset"><span>${B.audiences[j]}</span>${b(j?'referPay':'referLead',list.includes(i)?(j?'Authorized':'Referred'):'Refer '+c.code+' · '+(j?25:18)+'s','subtle',dis(list.includes(i)))}</div>`).join('')}
   <div class="row">${b(p.held.includes(i)?'thaw':'freeze',p.held.includes(i)?'Release · 12s':'Hold '+c.code+' · 16s','primary',dis(p.sent))}
   ${b('confirmBatch','Reconcile batch · 12s','subtle')}</div>
   ${p.checked?'<pre class="inset">'+escapeText(s.events.filter(e=>e.type==='confirmBatch').at(-1).observed)+'</pre>':''}
   <hr>${b('closePay','Close as mail only','text')}${guide('Check who can authorize a hold in the payroll policy.')}`
  return `<div class="pad"><div class="row spread"><h2>${label}</h2>${b('view:'+w.byKey.policy,'Payroll policy','subtle')}</div>
   <p>Benefits · ${w.mid} &nbsp; / &nbsp; Batch ${w.stamp(w.cutoff)} UTC</p>
   <div class="payLayout"><div>${w.changes.map(a=>b('pickChange:'+a.i,`<span><code>${a.code}</code> · ${w.stamp(a.d)}</span><strong>${a.person}</strong><span>${tool===1?(s['contact'+a.i]?'Verified response':'No call yet'):B.status(s,a.i)}</span>`,a.i===i?'active':'',press(a.i===i))).join('')}</div>
   <article><div class="row spread"><h2>${c.person}</h2><code>${c.code}</code></div>${part}</article></div></div>`
 }
 function fields(w,s,field){
  return `<div class="cfg">${field('session','Change ID',w.changes.map(a=>a.code),true)}${field('host','Owner',w.people.slice().sort(),true)}<label>Change time · UTC<input id="time" data-note="report" maxlength="12" placeholder="hh:mm:ss" value="${escapeText(s.report.time)}"></label></div>${field('cause','Basis',B.causes)}`
 }
 function truth(w,s){
  const c=w.changes[w.truth.victim]
  return `<div class="inset"><h3>What happened</h3><p>${c.person} disputed ${c.code}. The directory response independently corroborates the audit. Multiple employees viewed the notice. The records cannot establish how the change was made or whether money settled.</p>${['mail','web','audit','call'].map(k=>{
   const a=w.byId[w.byKey[k+c.i]],r=SignalEngine.row(w,s,a.id)
   return `<div class="listRow"><code>${r?w.stamp(r.d):'Unrequested'} · ${a.id}</code><span>${a.source}</span><span>${a.summary}</span></div>`}).join('')}</div>`
 }
 return {panel,fields,truth,badge,keyIcon}
})()
