// Synthetic payroll register. All destinations are fictional masked suffixes.
const Benefits=(()=>{
 const id='benefits-1',title='Benefits notice',briefing='Payroll received a report about a benefits notice. Several payment details have changed ahead of the next batch. What happened, and can we release payroll?'
 const audiences=['Incident lead','Payroll owner','General channel'],intents=['Status update','Refer selected change','Share raw records']
 const verdicts=['Unresolved','Visit only','Disputed payment change','Confirmed financial loss'],causes=['Undetermined','Delivery receipt','Web request','Audit and verified owner statement']
 const objectives=[
 ['4.8','Evidence correlation','Preserve the audit event and a separately verified owner response.','Does a second copy of an audit log corroborate it?','No. Both copies depend on the same source.'],
 ['4.7','Containment','Route a dispute to the incident lead and payment owner.','Why avoid freezing the entire batch?','Other employees may depend on timely payment.'],
 ['4.6','Identity verification','Use contact information from an independent directory.','Can an email reply establish the owner’s identity?','A disputed account could be under someone else’s control.'],
 ['4.7','Reporting','Separate an altered instruction, an exported batch and a settled payment.','Does dispatch prove a financial loss?','Settlement and recovery require separate confirmation.']]
 function generate(seed){
  const W=SignalWorld,r=W.seedSource(seed),company=W.company,base=36000+r(15000),stamp=(d=0)=>W.format(base+d)
  const mix=list=>{const a=list.slice();for(let i=a.length-1;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
  const people=mix(company.staff),victim=r(4),tag='IR-'+(1000+r(9000)),mid='M'+(100+r(900)),cutoff=540+r(4)*60
  const quiet=(victim+1+r(3))%4
  const changes=people.slice(0,4).map((person,i)=>({person,code:'C'+(100+200*i+r(200)),old:1000+r(4000),next:5000+r(5000),d:-385+r(280),i}))
  const rows=[],ids=mix(Array.from({length:150},(_,i)=>'E'+(100+i*5+r(5))))
  function add(key,d,source,host,summary,raw,gate){
   rows.push({id:ids.pop(),key,d,source,host,summary,raw,gate,type:'log'})
  }
  for(const c of changes){
   const {i,person,code,d}=c
   add('audit'+i,d,'Audit',code,person+' · Destination updated',code+' · '+person+' · Committed\nDestination ••'+c.old+' → ••'+c.next+'\nBenefits self-service · '+stamp(d-14400)+' UTC−04:00')
   add('call'+i,0,'Directory',code,person+' · Verified callback',code+' · '+person+' · Staff directory · Identity verified\n'+(i===victim?'I did not request this change. The previous destination is mine.':'I requested this change. The new destination is correct.'),'contact'+i)
   add('login'+i,d-56,'Identity',person,'Session accepted','Self-service · '+company.pools[i]+'-'+(100+r(600))+' · 192.0.2.'+(10+r(200))+' · session details truncated')
   if(i!==quiet){
    add('mail'+i,-770+r(45),'Mail',mid,person+' · Benefits notice','Delivered to '+person+' · annual coverage notice · body withheld')
    add('web'+i,-630+r(100),'Web',mid,person+' · Browser visit',person+' · GET 200 · benefits.invalid · Content unavailable')
   }
  }
  const dup=changes[(victim+1+r(3))%4]
  add('dup',dup.d+15,'Archive',dup.code,dup.person+' · Destination updated','Mirror of audit '+dup.code+' · one commit · delayed ingestion')
  add('quarantine',-711,'Mail',mid,people[4]+' · Quarantined','Gateway hold · no inbox delivery')
  add('reply',-83,'Mail',mid,'Reply · Change approved','Mailbox reply without identity verification. Original signature truncated.')
  add('robot',-800,'Web',mid,'Link preview','Automated check · no employee interaction')
  add('backup',7200-base,'Archive','vault','Nightly export','Scheduled copy · no write access')
  add('policy',-1800,'Policy','Payroll','Disputed changes','Retain the original audit and independent verification. Refer disputed changes to the incident lead and Payroll owner. Payroll authorizes holds on individual records. Check batch status after changes. A dispatch receipt does not confirm settlement.')
  const byKey=Object.fromEntries(rows.map(a=>[a.key,a.id])),byId=Object.fromEntries(rows.map(a=>[a.id,a]))
  return {id,title,brief:briefing,tag,seed,company,base,stamp,mid,cutoff,changes,people,rows,byKey,byId,truth:{victim},objectives,tools:['Register','Callbacks','Evidence','Batch','Console','Report']}
 }
 const createState=()=>({focus:0,lead:[],payroll:[],held:[],sent:null,checked:false,wrong:false})
 const current=(w,s)=>w.changes[s.pay.focus]
 const exposed=(w,s)=>!(s.pay.sent??s.pay.held).includes(w.truth.victim)
 const costs={pickChange:0,contact:55,referLead:18,referPay:25,freeze:16,thaw:12,confirmBatch:12,closePay:10}
 function change(w,s,e,fx){
  const {demand,react,message,mistake,snap}=fx,t=e.type,d=e.data,p=s.pay,v=w.truth.victim
  const c=t==='pickChange'?w.changes[d.n]:current(w,s),i=c.i,k=c.code
  let desc='',observed='',hidden=''
  const refer=to=>{
   const list=to===0?p.lead:p.payroll
   if(!list.includes(i))list.push(i)
   if(i===v&&to===0)s.escalated=true
   const reply=to===0?'Incident review opened for '+k+'.':'Temporary hold authorized for '+k+' only.'
   message(audiences[to],reply);react(reply)
  }
  if(t==='start'){
   desc='Accepted '+w.tag;message(w.company.lead,w.brief);react('Payroll batch scheduled for '+w.stamp(w.cutoff)+' UTC.')
   hidden='A changed instruction was committed under '+w.changes[v].code+'.'
  }else if(t==='pickChange'){
   p.focus=i;desc='Selected '+k
   const a=w.byId[w.byKey['audit'+i]];s.selected=a.id;observed=SignalEngine.excerpt(w,a)
  }else if(t==='contact'){
   demand(!s['contact'+i]);s['contact'+i]=true
   const a=w.byId[w.byKey['call'+i]]
   desc='Called '+c.person+' via directory';s.selected=a.id
   const live={...a,d:s.sim};p['at'+i]=s.sim
   observed=SignalEngine.excerpt(w,live);fx.captures.push(snap(live));message(c.person,a.raw);react(a.raw)
  }else if(t==='referLead'||t==='referPay'){
   const to=t==='referLead'?0:1;desc='Referred '+k+' to '+audiences[to];refer(to)
  }else if(t==='send'){
   demand(audiences[d.to]&&intents[d.intent]&&SignalEngine.hasText(d.text,2))
   desc=intents[d.intent]+' · '+k+' → '+audiences[d.to];observed=d.text;delete s.draft.chat
   message(audiences[d.to],d.text,true);s.updates.push({...d,i})
   if(d.to===2||d.intent===2||/[•]{2}\s*\d{4}/.test(d.text)){s.tip=true;s.loss+=20;react('Payroll details circulated outside the approved record. Privacy review opened.');mistake(2,'Use a limited summary in an authorized channel.')}
   else if(d.intent===1)refer(d.to)
   else react(audiences[d.to]+' received your update.')
  }else if(t==='freeze'||t==='thaw'||t==='undo'){
   const undo=t==='undo'?s.undo.pop():null,n=undo?undo.n:i,hold=undo?undo.hold:t==='freeze'
   desc=(hold?'Requested hold · ':'Requested release · ')+w.changes[n].code
   if(p.sent||s.sim>=w.cutoff){react('Batch already dispatched. Payroll must handle recovery.')}
   else if(!p.payroll.includes(n)){react('Hold declined. Payroll authorization missing.');mistake(3,'The Payroll owner controls payment holds.')}
   else{
    demand(p.held.includes(n)!==hold)
    if(!undo)s.undo.push({kind:'batch',n,hold:!hold})
    p.held=hold?p.held.concat(n):p.held.filter(j=>j!==n);p.checked=false
    react(w.changes[n].code+(hold?' withheld from batch.':' returned to queue.'))
    if(hold&&n!==v){s.loss+=25;p.wrong=true;react('An employee queried a delayed payment.');mistake(2,'Compare the owner statement with the audit ID.')}
    if(hold&&!s['contact'+n]){mistake(3,'The hold preceded independent verification. Document the reason for emergency action.')}
   }
  }else if(t==='confirmBatch'){
   desc='Reconciled payroll batch';p.checked=true;observed=w.changes.map(a=>a.code+' · '+status(s,a.i)).join('\n');react(observed)
  }else if(t==='closePay'){
   desc='Closed as a mail issue';s.loss+=15;react('Payroll reopened the ticket. The register still needs review.');mistake(0,'A delivery decision cannot resolve a payroll change.')
  }else if(t==='submit'||t==='timeout'){
   demand(t==='timeout'||!SignalEngine.requireSubmit(w,s));s.closed=true;s.closedAt=e.id;desc=t==='timeout'?'Exam expired':'Submitted '+w.tag
   if(!proof(w,s))mistake(1,'Cite the matching audit and verified denial.')
   if(s.report.verdict!==2)mistake(0,'The change is disputed. Settlement remains unknown.')
   react(exposed(w,s)?'Payroll needs urgent follow-up.':'Disputed instruction held.')
  }else throw Error('Unknown payroll action')
  return {desc,observed,hidden}
 }
 const status=(s,i)=>s.pay.held.includes(i)?'Held':s.pay.sent?'Dispatched':'Queued'
 function tick(w,s,before,react,message){
  const p=s.pay
  if(before<180&&s.sim>=180){message('Payroll owner','Which changes need attention before cutoff?');react('Payroll requested a status update.')}
  if(before<w.cutoff-120&&s.sim>=w.cutoff-120){s.progress=1;react('Payroll closes in two simulated minutes.')}
  if(!p.sent&&s.sim>=w.cutoff){
   p.sent=p.held.slice();p.checked=false;s.progress=exposed(w,s)?3:0
   s.undo=s.undo.filter(x=>x.kind!=='batch')
   react('Batch dispatched at '+w.stamp(w.cutoff)+' UTC. Holds are now locked.')
   if(exposed(w,s)){s.loss+=60;return 'The disputed instruction entered the batch. Settlement is unknown.'}
   return 'Payroll excluded the disputed instruction.'
  }
  return ''
 }
 const cited=(w,s,key)=>s.report.cite.includes(w.byKey[key])&&s.pins.some(x=>x.id===w.byKey[key])
 const proof=(w,s)=>['audit','call'].every(key=>cited(w,s,key+w.truth.victim))
 function grade(w,s){
  const v=w.truth.victim,c=w.changes[v],p=s.pay,r=s.report,ok=proof(w,s),right=r.session===c.code&&r.host===c.person,at=w.stamp(c.d)
  const checks=[[],[],[],[]],flags=[]
  const check=(i,label,pass,reason)=>checks[i].push({label,pass:!!pass,reason:pass?'':reason,points:5})
  check(0,'Change and owner',right,'Match '+c.code+' with '+c.person+'.')
  check(0,'Original audit',cited(w,s,'audit'+v),'Cite the committed change, not its archive mirror.')
  check(0,'Verified denial',cited(w,s,'call'+v),'Cite the owner’s directory response.')
  check(0,'Timing',[at,at.slice(0,5)].includes(r.time.trim().replace(/\s*(UTC|Z)$/i,'')),'Audit time was '+at+' UTC.')
  check(0,'Impact',r.verdict===2&&ok,'The evidence establishes a disputed change.')
  check(1,'Incident referral',p.lead.includes(v),'Refer the disputed ID to the incident lead.')
  check(1,'Payroll referral',p.payroll.includes(v),'Route the disputed ID to the payment owner.')
  check(1,'Containment',!exposed(w,s),'Obtain a hold before dispatch.')
  check(1,'Scope',!p.wrong&&p.held.length===1&&!exposed(w,s),'Avoid holding unrelated payments.')
  check(1,'Privacy',!s.tip&&s.updates.some(u=>u.to<2),'Send a limited update to an authorized owner.')
  check(2,'Independent sources',ok&&r.cause===3,'Correlate the audit with an independent denial.')
  check(2,'Working theory',s.claims.some(a=>a.ids.some(x=>[w.byKey['audit'+v],w.byKey['call'+v]].includes(x))),'Attach the disputed record to a hypothesis.')
  check(2,'Authorization',s.integrity===100&&!s.mistakes.some(m=>m.category==='Bad containment order')&&!exposed(w,s),'Verify the change and get hold authority.')
  check(2,'Reconciliation',p.checked&&!exposed(w,s),'Recheck the batch after the last intervention.')
  check(2,'Targeted referrals',p.lead.length===1&&p.payroll.length===1&&p.lead[0]===v&&p.payroll[0]===v,'Keep referrals scoped to the disputed record.')
  const words=SignalEngine.hasText
  check(3,'Conclusion',right&&ok&&r.verdict===2&&words(r.conclusion,5),'Explain the disputed change with both sources.')
  check(3,'Uncertainty',words(r.impact,4)&&r.verdict!==3,'Describe the payment status and what remains unknown.')
  check(3,'Follow-up',words(r.advice,4),'State who owns the next decision.')
  check(3,'Update',!s.tip&&s.updates.some(u=>u.i===v&&u.to<2&&words(u.text,5)),'Send an update on the disputed change.')
  check(3,'Audience',ok&&words(r.conclusion,5)&&!/[•]{2}\s*\d{4}/.test(r.conclusion)&&(r.template!==5||r.conclusion.length<=420),'Avoid payment suffixes and keep executive summaries brief.')
  if(!ok||!right)flags.push('The selected owner and change need a matching audit and verified denial.')
  if(/\b(?:confirmed loss|funds were stolen|payment was settled)\b/i.test(r.conclusion+' '+r.impact))flags.push('Check the wording about financial loss. No settlement record is available.')
  if(r.verdict===3)flags.push('There is no settlement record confirming a financial loss.')
  const scores=checks.map(group=>group.filter(a=>a.pass).length*5)
  return {checks,scores,total:scores.reduce((a,b)=>a+b,0),flags}
 }
 function hints(w,s){
  const v=w.truth.victim
  return ['A browser visit tells you little about the payroll register.','Which owner independently disputes a committed change?',w.changes[v].code+' needs review. Compare '+w.byKey['audit'+v]+' with the verified directory response. Refer it to both owners and reconcile the hold.']
 }
 function report(w,s,push){
  const r=s.report
  if(r.template!==5)push('p',[verdicts[r.verdict],r.session,r.host,r.time+' UTC',causes[r.cause]].join(' · '))
 }
 function appendix(w,s,push){
  push('h','Payment register')
  for(const c of w.changes)push('log',[c.code,c.person,status(s,c.i),...[s.pay.lead,s.pay.payroll].map((list,j)=>list.includes(c.i)?audiences[j]+' notified':'')].filter(Boolean).join(' · '))
  push('p',s.pay.checked?'Reconciled':'Reconciliation outstanding')
 }
 return {id,title,briefing,generate,createState,change,tick,costs,grade,report,appendix,hints,causes,verdicts,audiences,intents,current,status,exposed}
})()
