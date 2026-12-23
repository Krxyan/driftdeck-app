// Wall clock survives reload. Arrival, due and action times are real seconds
// from the start. Convert to the compressed 08:00–16:00 clock for display.
const DutyShift=(()=>{
 const duration=1500
 const clock=sec=>Analyst.clock(28800+Math.floor(sec*28800/duration))
 function schedule(seed){
  const rand=SignalWorld.seedSource(seed),used=new Set()
  return [0,20,55,160,275,395,500,650,750,910,1030,1160,1270,1360].map((at,i)=>{
   let n=rand(secondLooks.length)
   while(used.has(n))n=(n+1)%secondLooks.length
   used.add(n)
   const [,name,normal,incident]=secondLooks[n],urgent=i===0||i>1&&rand(3)!==0
   const lag=10+rand(26),unit=Analyst.incident(seed+i)
   return {n,i,at,lag,name,urgent,due:Math.min(at+150+rand(90),duration),finding:urgent?incident:normal,
    subject:unit.host,user:unit.user,reference:'T'+(1000+(seed%5000)+i),source:['Endpoint','Mailbox','Identity','Directory'][n%4]}
  })
 }
 function state(seed,v,now=Date.now()){
  const elapsed=v.begin?Math.min(duration,Math.max(0,Math.floor((now-v.begin)/1000))):0
  const cases=schedule(seed).filter(t=>t.at<=elapsed).map(t=>{
   const ask=v['ask'+t.i],decision=v['resolve'+t.i]
   const received=ask!=null&&elapsed>=ask+t.lag
   const valid=decision&&decision.time<=t.due&&decision.act===(t.urgent?'escalate':'close')&&decision.time>=ask+t.lag
   const missed=t.urgent&&!valid&&(!!decision||elapsed>=t.due)
   return {...t,received,ask,decision,valid,missed}
  })
  const valid=cases.filter(t=>t.valid)
  const caught=valid.filter(t=>t.urgent).length,missed=cases.filter(t=>t.missed).length
  const falseAlarms=cases.filter(t=>!t.urgent&&t.decision?.act==='escalate').length
  const unanswered=cases.filter(t=>!t.decision).length
  const avg=valid.length?Math.round(valid.reduce((sum,t)=>sum+t.decision.time-t.at,0)/valid.length):null
  return {elapsed,cases,caught,missed,falseAlarms,unanswered,avg,correct:valid.length}
 }
 function make(c){
  const {v,seed,btn,esc,table,input,area}=c
  const {elapsed,cases,caught,missed,falseAlarms,unanswered,avg,correct}=state(seed,v)
  const end=elapsed>=duration,count=cases.length
  const goal='Handle an eight-hour shift in 25 minutes. Request independent evidence, then escalate confirmed incidents or close routine work before the deadline. Decisions are final. The clock continues while away.'
  const metrics='Caught '+caught+' · Missed '+missed+' · False escalations '+falseAlarms+' · Unanswered '+unanswered+' · Mean time to valid response '+(avg==null?'—':avg+' real seconds')
  const evidence=metrics+'\n'+missed+' unresolved threats · '+(falseAlarms*10)+' minutes of unnecessary disruption'
  const status=t=>t.decision?(t.valid?'Verified':t.missed?'Missed':'Incorrect'):elapsed>=t.due?'Overdue':t.received?'Evidence ready':t.ask!=null?'Pending':'New'
  const summary=cases.map(t=>[t.reference,clock(t.at),clock(t.due),t.name,status(t),t.decision?clock(t.decision.time):'—'])
  let body='',action
  if(!v.begin){
   body='<p>Fourteen tickets arrive throughout the shift. Verification replies take 10–35 seconds. Prioritize overlapping deadlines. Use fictional details only.</p>'+btn('begin','Start shift','next')
   action=a=>{if(a==='begin')v.begin=Date.now()}
  }else if(end){
   body='<h2>End of shift · 16:00</h2><p>'+metrics+'</p>'+table(['Ticket','Opened','Due','Signal','Status','Response'],summary)+
    '<h2>Uncontained activity</h2>'+cases.filter(t=>t.missed).map(t=>'<p>'+t.reference+' · '+t.finding+'</p>').join('')+
    area('handoff','Handoff for the next shift')+btn('report','Download shift report')
   action=a=>{if(a==='report')download('Driftdeck-shift.txt',['Fictional SOC shift',evidence,...summary.map(x=>x.join(' · ')),...cases.filter(t=>t.missed).map(t=>t.finding),v.handoff||''].join('\n'))}
  }else{
   const selected=cases.find(t=>t.i===+v.active)||cases[0]
   const {i,reference,subject,user,source,decision,due,received}=selected
   const events=cases.filter(t=>t.received).map(t=>({id:t.reference,host:t.subject,user:t.user,source:t.source,time:clock(t.ask+t.lag),detail:t.finding}))
   let results=events
   if(v.executed&&events.length){
    try{results=Analyst.query(v.executed,events)}catch{results=[]}
   }
   body='<h2>Duty clock · <span id="wkClock">'+clock(elapsed)+'</span></h2><p role="status">'+count+' arrived · '+unanswered+' unanswered</p>'+
    table(['Ticket','Opened','Due','Alert','State'],summary.map(([key,at,limit,name,s],j)=>[btn('pick:'+j,key,i===j?'on':''),at,limit,name,s]))+
    '<section><h2>'+reference+' · '+selected.name+'</h2><p>'+source+' · '+subject+' · '+user+' · Due '+clock(due)+'</p>'+
    (selected.ask==null?btn('request:'+i,'Request independent logs'):received?'<p>Duty inbox · '+selected.finding+'</p>':'<p>Verification pending. Work another ticket while waiting.</p>')+
    (!decision&&elapsed<due?btn('escalate:'+i,'Escalate')+btn('close:'+i,'Close as routine'):'<p>'+status(selected)+'</p>')+'</section>'+
    '<h2>Incoming evidence · SPL search</h2>'+input('query','Filter the shared log','search *')+btn('run','Run search')+
    (results.length?table(Object.keys(results[0]),results.map(row=>Object.values(row).map(esc))):'<p>No matching evidence. Check requests and query fields.</p>')+
    area('handoff','Handoff notes')
   action=(a,j)=>{
    const now=state(seed,v),t=now.cases.find(t=>t.i===+j)
    if(a==='run')v.executed=v.query||'search *'
    if(a==='pick')v.active=j
    if(!t||t.decision||now.elapsed>=t.due)return
    if(a==='request'&&t.ask==null){v['ask'+j]=now.elapsed;return 'Requested '+t.reference}
    if(['escalate','close'].includes(a)){
     if(!t.received)return 'Wait for independent evidence before responding.'
     v['resolve'+j]={act:a,time:now.elapsed}
     return t.reference+' · '+a+' at '+clock(now.elapsed)
    }
   }
  }
  const signature=list=>list.map(t=>[t.received,t.missed,!!t.decision]).join()
  function tick(p){
   if(!v.begin||end)return
   const now=state(seed,v),el=p.querySelector('#wkClock')
   if(el)el.textContent=clock(now.elapsed)
   if(now.elapsed>=duration||signature(now.cases)!==signature(cases))return true
  }
  return {goal,body,evidence,action,tick,checks:end?cases.map(t=>[t.valid,'Review '+t.reference+' in the shift report.']):[],submit:'Score shift',why:'All tickets reconciled.'}
 }
 Studio.add('SHIFT','SOC shift · 25 minutes','Analyst tools',make)
 return {state,schedule}
})()
