// Only the reducer can move the simulation. Events contain plain data, never HTML.
const SignalEngine=(()=>{
 const W=SignalWorld
 const audiences=['Duty lead','Employee','General channel','Network team']
 const intents=['Status update','Request approval','Escalate incident','Share raw evidence']
 const choices=['Unresolved','Routine activity','Confirmed misuse']
 const confidence=['Low','Medium','High']
 const errors=['Premature conclusion','Missed evidence','Scope too narrow','Bad containment order','Evidence contamination']
 const consequences=['Session active','Additional access','Second export','Wider exposure']
 const costs={open:9,compare:8,pin:4,callback:65,packet:95,send:18,config:22,test:25,contain:17,revoke:15,rebuild:10,close:22,rollback:16,search:5,command:4,undo:7,wait:60,diagnose:15}
 const major=['open','compare','callback','packet','send','test','diagnose','contain','revoke','close','rebuild','wait','search']
 const make=(mode,seed,now=Date.now(),template=W.base)=>({version:1,template,id:now+'-'+seed,seed,mode,start:now,deadline:mode==='Exam'?now+1500000:0,head:0,events:[],receipts:[]})
 function path(run,head=run.head){
  const list=[]
  while(head>0){
   const e=run.events[head-1]
   if(!e||e.id!==head||e.parent>=head)throw Error('Invalid event chain')
   list.push(e);head=e.parent
  }
  return list.reverse()
 }
 function blank(w){
  const mail=w?.model?{ops:Operations.create(w)}:w?.id==='benefits-1'?{pay:Benefits.createState()}:w&&w.id!==W.base?{mail:W.definition(w.id).createState(w),proxy:false}:{}
  return {...mail,tool:0,side:0,selected:'',split:'',query:'',source:'All',sort:0,history:[],pins:[],claims:[],draft:{},chats:[],
   report:{template:0,host:'',session:'',cause:'',verdict:0,time:'',conclusion:'',impact:'',advice:'',cite:[]},
   sim:0,progress:0,loss:0,integrity:100,isolated:[],revoked:[],moves:0,fault:false,verified:false,config:[0,0,0],
   approval:false,callback:false,packet:false,recovered:false,damage:false,changes:[],lastTest:false,diagnosed:false,controlled:true,
   escalated:false,tip:false,updates:[],mistakes:[],undo:[],feed:[],hints:[],events:[],closed:false,probe:'',closedAt:0}
 }
 const contained=(w,s)=>s.isolated.includes(w.truth.bad)||s.revoked.includes(w.session)
 const good=s=>!s.config.some(Boolean)
 const visible=(w,s)=>w.rows.filter(r=>(!r.gate||s[r.gate])&&!(s.mail&&s.damage&&r.source==='Mail')).map(r=>s.pay&&r.gate?{...r,d:s.pay['at'+r.key.slice(4)]}:r.gate==='fault'?{...r,d:s.faultAt}:r)
 const row=(w,s,id)=>visible(w,s).find(r=>r.id===id)
 const excerpt=(w,r)=>w.stamp(r.d)+' UTC · '+r.source+' · '+r.host+'\n'+r.summary+'\n'+r.raw
 function search(w,s,q=s.query,source=s.source){
  const terms=q.toLowerCase().trim().split(/\s+/).filter(Boolean)
  return visible(w,s).filter(r=>(source==='All'||r.source===source)&&terms.every(t=>(r.id+' '+excerpt(w,r)).toLowerCase().includes(t))).sort((a,b)=>s.sort?a.d-b.d:b.d-a.d)
 }
 const access=(w,s,k)=>s.pins.some(a=>w.byId[a.id]?.link===k)
 const savedId=(w,s,k)=>s.pins.find(a=>w.byId[a.id]?.link===k)?.id
 const hasText=(t,n=4)=>typeof t==='string'&&new Set(t.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]).size>=n
 function hints(w,s){
  if(s.ops)return Operations.hints(w)
  if(s.pay)return Benefits.hints(w,s)
  if(s.mail)return InvoiceCase.hints(w,s)
  if(!access(w,s,'access'))return ['Look for records from independent sources.','Do two successful sign-ins necessarily describe the same session?','Pin '+w.byKey.a+' and request a directory callback. Compare the session IDs.']
  if(!s.callback)return ['The account name is only one clue.','Who can independently confirm which session belongs to them?','Request a verified callback in Response.']
  if(!s.verified)return ['A quiet data source can conceal activity.','How does the current collector differ from its approved revision?','Use Collector. Match the approved baseline and run a delivery test.']
  return ['Decide what would let another analyst repeat your reasoning.','Can you link the export to the disputed sign-in and preserve the records before acting?','Pin '+[w.byKey.a,w.byKey.x,w.byKey.v].join(', ')+'. Restrict '+w.truth.host+' or revoke '+w.session+'. Cite the records in Report.']
 }
 function requireSubmit(w,s){
  if(!s.ops&&!s.pay&&!s.mail&&(!s.fault||!s.verified||!good(s)))return 'The endpoint queue has no verified delivery. The duty desk cannot accept a report without current telemetry.'
  if(!hasText(s.report.conclusion)||!s.report.cite.some(i=>s.pins.some(p=>p.id===i)))return 'The duty desk needs a written conclusion with a pinned source attached.'
  return ''
 }
 function transition(w,s,e){
  const {type:t,data:d,id}=e
  if(s.closed)throw Error('Submitted branch')
  let desc='',observed='',hidden='',mentor='',error='',responses=[],captures=[]
  const react=txt=>responses.push(txt)
  const mistake=(n,note)=>{error=errors[n];mentor=note;s.mistakes.push({id,category:error,note})}
  const message=(who,text,own=false)=>s.chats.push({at:s.sim,who,text,own})
  const snap=r=>({id:r.id,time:w.stamp(r.d),source:r.source,excerpt:excerpt(w,r),type:r.type,event:id})
  const pin=r=>{if(!s.pins.some(x=>x.id===r.id)){const p=snap(r);s.pins.push(p);captures.push(p);s.undo.push({kind:'pin',id:r.id});react('Saved '+r.id+' with a source snapshot.')}}
  const validHost=i=>w.hosts[i]&&Number.isInteger(i)
  const demand=c=>{if(!c)throw Error('Unavailable action: '+t)}
  const editConfig=(value,method)=>{
   const before=s.config.slice(),diff=value.filter((q,i)=>before[i]!==q).length
   demand(value.length===3&&value.every(a=>a===0||a===1)&&diff&&s.fault)
   if(diff>1||s.changes.length&&!s.lastTest){s.controlled=false;react('Multiple changes without an isolated test. Attribution is uncertain.')}
   s.config=value.slice();s.verified=false;s.lastTest=false
   s.changes.push({id,before,after:value.slice(),sim:s.sim,method})
   react((!value[2]?'Identity online.':'Identity feed stopped.')+' '+(value[0]?'Endpoint paused.':value[1]?'Endpoint events now go to archive.':'Endpoint connected. Delivery unverified.'))
   if(value[2]&&!before[2]){s.loss+=12;mistake(2,'Check that your repair preserves the neighboring identity feed.')}
  }
  const before=s.sim
  s.sim+=costs[t]||(s.ops?Operations.costs[t]:s.pay?Benefits.costs[t]:s.mail?InvoiceCase.costs[t]:0)||0
  if(s.ops&&(['start','submit','timeout','send',...Object.keys(Operations.costs)].includes(t)||t==='undo'&&['opLive','opDraft'].includes(s.undo.at(-1)?.kind))){
   const result=Operations.change(w,s,e,{demand,react,mistake,message,snap,captures})
   desc=result.desc;observed=result.observed;hidden=result.hidden
  }else if(s.pay&&(['start','submit','timeout','send',...Object.keys(Benefits.costs)].includes(t)||t==='undo'&&s.undo.at(-1)?.kind==='batch')){
   const result=Benefits.change(w,s,e,{demand,react,mistake,message,snap,captures})
   desc=result.desc;observed=result.observed;hidden=result.hidden
  }else if(s.mail&&(['start','submit','timeout','send','chooseCopy','trace',...Object.keys(InvoiceCase.costs)].includes(t)||t==='undo'&&s.undo.at(-1)?.kind==='mailHold')){
   const result=InvoiceCase.change(w,s,e,{demand,react,mistake,message,snap,captures})
   desc=result.desc;observed=result.observed;hidden=result.hidden
  }else if(t==='start'){hidden='Disputed access from '+w.truth.host+' at '+w.stamp(w.truth.time)+' UTC. Export reached staging at '+w.stamp(-80)+' UTC.';desc='Accepted '+w.tag;message(w.company.lead,w.brief);react('Case opened. Dispatch is operating.')}
  else if(t==='branch'){desc='Reopened before decision '+d.from;react('Separate replay branch. Earlier submission retained.')}
  else if(t==='tool'){demand(w.tools[d.n]);s.tool=d.n;desc='Opened '+w.tools[d.n]}
  else if(t==='side'){s.side=d.n;desc='Viewed '+['Activity','Pins','Notebook','Messages'][d.n]}
  else if(t==='open'||t==='compare'){
   const r=row(w,s,d.id);demand(r)
   if(t==='open')s.selected=r.id;else s.split=r.id===s.split?'':r.id
   desc=(t==='open'?'Inspected ':s.split?'Compared with ':'Removed comparison ')+r.id
   observed=excerpt(w,r);captures.push(snap(r))
  }else if(t==='filter'||t==='search'||t==='sort'){
   if(t==='filter')s.source=d.text
   if(t==='search')s.query=d.text
   if(t==='sort')s.sort=1-s.sort
   const rows=search(w,s)
   desc=t==='sort'?'Changed event order':t==='filter'?'Source · '+s.source:'Filtered · '+(d.text||'All events')
   observed=rows.length+' results · '+rows.map(r=>r.id).join(' ')
  }else if(t==='pin'||t==='unpin'){
   const r=row(w,s,d.id);demand(r||t==='unpin'&&s.pins.some(p=>p.id===d.id))
   desc=(t==='pin'?'Pinned ':'Unpinned ')+d.id
   if(t==='pin')pin(r)
   else{
    const ix=s.pins.findIndex(p=>p.id===d.id);demand(ix>=0)
    const [snap]=s.pins.splice(ix,1)
    s.undo.push({kind:'unpin',snap});react('Removed from board. The original capture remains in history.')
   }
  }else if(t==='draft'||t==='report'){
   const store=t==='draft'?s.draft:s.report
   demand(!['prototype','__proto__','constructor'].includes(d.key))
   if(t==='report'&&!d.typing)s.undo.push({kind:'field',key:d.key,value:store[d.key]})
   store[d.key]=d.value
   desc=(t==='draft'?'Drafted ':'Edited ')+d.key
   const choicesFor={cause:labelCause,template:W.templates,verdict:choices,intent:intents,to:audiences,level:confidence}
   if(s.ops)Object.assign(choicesFor,{verdict:w.model.verdicts,to:Operations.audiences,intent:Operations.intents})
   if(s.pay)Object.assign(choicesFor,{cause:Benefits.causes,verdict:Benefits.verdicts,to:Benefits.audiences,intent:Benefits.intents})
   if(s.mail)Object.assign(choicesFor,{cause:InvoiceCase.causes,verdict:InvoiceCase.verdicts,to:InvoiceCase.audiences,intent:InvoiceCase.intents})
   observed=choicesFor[d.key]?.[d.value]||String(d.value)
  }else if(t==='claim'){
   demand(hasText(d.text,2)&&d.ids.length&&d.ids.every(i=>s.pins.some(a=>a.id===i)))
   s.claims.push({id,text:d.text,level:d.level,ids:d.ids.slice(),sim:s.sim})
   delete s.draft.note;s.undo.push({kind:'claim'});desc='Recorded hypothesis · '+d.ids.join(' ');observed=d.text
  }else if(t==='confidence'){
   const c=s.claims.find(a=>a.id===d.id);demand(c&&confidence[d.n])
   s.undo.push({kind:'confidence',id:c.id,n:c.level});c.level=d.n;desc='Hypothesis '+d.id+' · '+confidence[d.n]
  }else if(t==='hint'){
   demand(['Standard','Guided'].includes(d.mode)&&s.hints.length<3)
   const tier=s.hints.length,txt=hints(w,s)[tier]
   desc=['Nudge','Question','Reveal'][tier];observed=txt;s.hints.push({id,tier,txt});react(desc+' · '+txt)
  }else if(t==='callback'){
   demand(!s.callback);s.callback=true;desc='Requested a directory callback'
   const note=w.byId[w.byKey.v].raw
   react('Verified callback received · '+w.byKey.v);message(w.user,note)
  }else if(t==='denied'){desc='Requested a network capture';react('Release denied pending duty lead approval.')
  }else if(t==='packet'){
   demand(s.approval&&!s.packet);s.packet=true;desc='Requested network capture';react('Network team delivered '+w.byKey.p+'. Payload truncated.')
  }else if(t==='send'){
   demand(audiences[d.to]&&intents[d.intent]&&hasText(d.text,2))
   const target=audiences[d.to]
   desc=intents[d.intent]+' → '+target;observed=d.text;message(target,d.text,true)
   s.updates.push({to:d.to,intent:d.intent,text:d.text,sim:s.sim})
   delete s.draft.chat
   if(d.to===2||d.intent===3&&d.to!==0){
    s.tip=true;s.progress=Math.min(3,s.progress+1)
    react('A copy reached the shared channel. Activity shifted to a second session.')
    message(w.company.lead,'Remove the broadcast. Use the duty desk for case details.')
    mistake(2,'Disclose only what the recipient needs. The audience changed the incident scope.')
   }else if(d.intent===1&&d.to===0){
    s.approval=true;message(w.company.lead,'Approved. The network team can release a limited capture.')
    react('Capture approved by the duty lead.')
   }else if(d.intent===2&&d.to===0){
    s.escalated=true;message(w.company.lead,'I have taken the escalation. Keep the session evidence attached.')
    react('Duty lead acknowledged the escalation.')
   }else if(d.intent===2||d.intent===1){
    react('Recipient cannot authorize this request. No escalation recorded.');mistake(2,'Check the authority of the recipient.')
   }else if(d.to===1){
    message(w.user,'I am on shift. Please use the directory for identity verification.');react('Employee replied.')
   }else react('Message delivered to '+target+'.')
  }else if(t==='diagnose'){
   desc='Inspected relay diagnostics';s.diagnosed=true
   observed=s.fault?('Aster Relay · '+s.config.map((v,i)=>W.configOptions[i][v]).join(' / ')+' · revision history '+w.byKey.h):'Revision 12 · nominal input · buffered events awaiting relay'
   react(observed)
  }else if(t==='config'||t==='rollback'){
   desc=t==='config'?'Applied relay configuration':'Rolled back revision '+d.id
   const revision=s.changes.find(a=>a.id===d.id)
   const prior=s.config.slice()
   editConfig(t==='rollback'?revision.before:d.value,desc);s.undo.push({kind:'config',value:prior})
   observed=prior.join('/')+' → '+s.config.join('/')
  }else if(t==='test'){
   desc='Sent a known event through the relay';s.lastTest=true
   s.probe=!s.fault?'Relay received the test. Backlog pending.':s.config[0]?'No input heartbeat.':s.config[1]?'Test landed in archive.':s.config[2]?'Endpoint delivered. Identity stream unavailable.':'Verified · marker '+w.tag+' reached the queue. Both feeds online.'
   if(s.fault&&good(s)){
    if(!s.recovered){s.recovered=true;react('Two buffered endpoint records released.')}
    s.verified=true
   }
   observed=s.probe;react(s.probe)
  }else if(t==='contain'||t==='revoke'){
   const host=t==='contain',pool=host?s.isolated:s.revoked,target=host?d.n:d.text
   demand(host?validHost(target):w.sessions.includes(target))
   const was=pool.includes(target),label=host?w.hosts[target].name:target
   desc=(was?'Restored ':host?'Isolated ':'Suspended ')+label
   if(was)pool.splice(pool.indexOf(target),1);else pool.push(target)
   s.undo.push({kind:t,target,was})
   if(!was){
    if(target!==(host?w.truth.bad:w.session)){
     const cost=target===3?80:20
     s.loss+=cost;react(target===3?'Dispatch went offline. Operations paged the duty lead.':'An unrelated shift lost access. The incident remains open.')
     message(w.company.lead,'Operations reports disruption on '+label+'. Check the scope.')
     mistake(2,'Match the exact device or session. Restoring service cannot refund lost time.')
    }else{
     react('Activity from the selected source stopped.')
     if(!access(w,s,'access')||!access(w,s,'export'))mistake(3,'Document the session and its endpoint activity before cutting access when safe.')
    }
   }else react('Restriction released. Earlier impact remains.')
  }else if(t==='rebuild'){
   demand(!s.damage);desc='Rebuilt the local sensor cache';s.damage=true;s.integrity=45
   react('The volatile trace was overwritten. Central records remain.');mistake(4,'Preserve source records before a destructive rebuild. A copied record is not the original.')
  }else if(t==='close'){
   desc='Closed as routine';s.loss+=15
   react('Ticket reopened. Another access alert arrived.');message(w.company.lead,'The account owner is disputing the closure. Please reopen.')
   mistake(0,'An authorization for a different session cannot explain the disputed one.')
  }else if(t==='wait'){desc='Advanced simulated time by one minute'}
  else if(t==='undo'){
   const u=s.undo.pop();demand(u);desc='Undid '+u.kind
   if(u.kind==='pin')s.pins=s.pins.filter(p=>p.id!==u.id)
   if(u.kind==='unpin')s.pins.push(u.snap)
   if(u.kind==='claim')s.claims.pop()
   if(u.kind==='field')s.report[u.key]=u.value
   if(u.kind==='confidence')s.claims.find(a=>a.id===u.id).level=u.n
   if(u.kind==='config')editConfig(u.value,'Undo change')
   if(['contain','revoke'].includes(u.kind)){const pool=u.kind==='contain'?s.isolated:s.revoked;u.was?pool.push(u.target):pool.splice(pool.indexOf(u.target),1)}
   react('Reversible edit undone. Time and previous consequences remain.')
  }else if(t==='command'){
   desc='Console · '+d.text;observed=d.output;s.history.push({line:d.text,output:d.output})
  }else if(t==='submit'||t==='timeout'){
   demand(t==='timeout'||!requireSubmit(w,s));s.closed=true;s.closedAt=id
   desc=t==='timeout'?'Exam time elapsed':'Submitted '+W.templates[s.report.template].toLowerCase()
   if(!['access','export','denial'].every(k=>s.report.cite.includes(savedId(w,s,k))))mistake(1,'The conclusion lacks a linked sign-in, export or independent owner response.')
   if(!contained(w,s))react('The disputed session remained available at handoff.')
   if(s.report.verdict!==2){react('The duty desk reopened the incident.');s.mistakes.push({id,category:errors[0],note:'A verified denial and matching export warrant escalation.'})}
  }else throw Error('Unknown action')
  if(t==='pin'&&captures[0])observed=captures[0].excerpt
  if(s.ops)hidden+=Operations.tick(w,s,before,react,message)
  else if(s.pay)hidden+=Benefits.tick(w,s,before,react,message)
  else if(s.mail)hidden+=InvoiceCase.tick(w,s,before,react,message)
  else{
  if(major.includes(t))s.moves++
  if(!s.fault&&(s.moves>=w.script.faultAfter||s.sim>=120)){
    s.fault=true;s.faultAt=s.sim;s.config[w.truth.fail]=1;s.lastTest=false;s.verified=false;s.diagnosed=false;s.probe=''
    react('Endpoint feed missing. Aster Relay stopped delivering events.')
    message(w.company.lead,'The queue just went quiet. What can you confirm about the impact?')
    hidden='Vendor sync pushed revision 13. '+(w.truth.fail?'Endpoint events diverted to archive.':'Endpoint input paused.')
  }
  if(!contained(w,s)||s.tip)for(const [i,at] of w.script.stages.entries()){
   if(before<at&&s.sim>=at&&s.progress<3){s.progress++;s.loss+=6;react('Activity changed · '+consequences[s.progress]);hidden+=' '+['Another internal record was opened','A second archive was staged','The session reached a shared queue'][s.progress-1]+' at '+w.stamp(at)+'.'}
  }
  if(before<330&&s.sim>=330){message(w.user,'Can our desk keep working?');react(w.user+' asked for a status update.')}
  if(t==='contain'&&d.n===3&&s.isolated.includes(3))message('Operations','Dispatch is down. We need a restoration estimate.')
  }
  const view={id,type:t,sim:s.sim,desc,observed,hidden,mentor,error,responses,captures,tool:s.tool}
  if(responses.length||mentor)s.feed.push(view)
  s.events.push(view)
  return view
 }
 function replay(run,w,head=run.head){
  const s=blank(w)
  for(const e of path(run,head))transition(w,s,e)
  return s
 }
 function apply(run,w,s,type,data={},parent=run.head){
  if(type==='hint')data={mode:run.mode}
  const e={id:run.events.length+1,parent,branch:type==='branch'?run.events.filter(x=>x.type==='branch').length+1:run.events[parent-1]?.branch||0,type,data:structuredClone(data)}
  const view=transition(w,s,e)
  e.at=view.sim;e.seen=view.observed;e.world=view.responses;e.captures=view.captures
  run.events.push(e);run.head=e.id
  if(s.closed)run.receipts.push({head:e.id,branch:e.branch,score:grade(w,s),hints:s.hints.map(x=>x.tier),mode:run.mode})
  return view
 }
 function fork(run,w,from){
  if(run.mode==='Exam')throw Error('Exams cannot rewind')
  const parent=run.events[from-1]?.parent
  if(!parent)throw Error('No decision to replay')
  const s=replay(run,w,parent)
  apply(run,w,s,'branch',{from},parent)
  return s
 }

 const dims=['Investigation','Judgment','Technique','Communication']
 const labelCause=['Undetermined','Endpoint input paused','Events routed to archive','Identity input paused','Sensor hardware failure']
 function grade(w,s){
  if(s.ops)return Operations.grade(w,s)
  if(s.pay)return Benefits.grade(w,s)
  if(s.mail)return InvoiceCase.grade(w,s)
  const r=s.report,checks=dims.map(()=>[])
  const check=(dim,label,pass,reason,points=5)=>checks[dim].push({label,pass:!!pass,reason:pass?'':reason,points})
  const cited=r.cite.map(i=>s.pins.find(p=>p.id===i)).filter(Boolean)
  const evidence=k=>cited.some(p=>w.byId[p.id].link===k)
  const facts=['access','export','denial'],complete=facts.every(evidence)
  const time=r.time?.trim().replace(/(Z| UTC)$/i,'')
  const actual=w.stamp(w.truth.time)
  const firstFix=s.changes[0]?.id||Infinity
  const theory=s.claims.some(c=>c.id<firstFix&&c.ids.some(i=>w.byId[i]?.link==='fault'||i===w.byKey.l||i===w.byKey.z))
  const wrong=s.mistakes.map(m=>m.category)
  const right=r.host===w.truth.host&&r.session===w.session
  const reason=hasText(r.conclusion,5)
  check(0,'Source and session',right,'The export belongs to '+w.truth.host+' / '+w.session+'.')
  check(0,'Linked records',evidence('access')&&evidence('export'),'The accepted session and the buffered export need citations.')
  check(0,'Independent confirmation',evidence('denial')&&r.verdict===2,'Match the verified callback to the disputed session.')
  check(0,'Event time',evidence('access')&&(time===actual||time===actual.slice(0,5)),'Accepted sign-in occurred at '+actual+' UTC. Use event time.')
  check(0,'Hypothesis support',s.claims.some(c=>c.ids.filter(i=>s.pins.some(p=>p.id===i)).some(i=>facts.includes(w.byId[i].link))),'Connect an investigation hypothesis to a supporting source.')
  check(1,'Containment',contained(w,s),'The disputed session or its workstation still has access.')
  check(1,'Operational impact',s.loss<20&&!s.isolated.some(i=>i!==w.truth.bad)&&!s.revoked.includes(w.benign),'Check unrelated restrictions and disruption.')
  check(1,'Evidence integrity',!s.damage&&!wrong.includes(errors[3]),'Preserve session evidence before disruptive changes.')
  check(1,'Escalation',s.escalated&&!wrong.includes(errors[0]),'Escalate to the duty lead and avoid unsupported closure.')
  check(1,'Spread limited',s.progress<2&&!s.tip,'Delays or excess disclosure increased exposure.')
  check(2,'Diagnosis and plan',theory&&hasText(s.draft.plan,3)&&s.events.some(v=>v.desc==='Drafted plan'&&v.id<firstFix),'Record the fault theory with a source and a change plan before editing.')
  check(2,'Isolated changes',s.changes.length&&s.controlled,'Change one setting at a time and test between revisions.')
  check(2,'Delivery verified',s.verified&&s.recovered&&good(s),'A known test must reach the restored endpoint queue.')
  check(2,'Root cause',+r.cause===w.truth.fail+1&&evidence('fault'),'Support the configuration cause with the relay audit record.')
  check(2,'Repair documented',hasText(s.draft.fix,3)&&s.events.some(v=>v.desc==='Drafted fix'&&v.id>s.events.filter(u=>u.type==='test').at(-1)?.id),'Document the result after the verification test.')
  const overclaim=/\b(confirmed|definite|proven) (exfiltration|theft|data loss)\b/i.test(r.conclusion+' '+r.impact)
  const manager=s.updates.some(u=>u.to===0&&u.intent!==3&&u.intent!==1&&hasText(u.text,5))
  const exec=r.template===5
  const audience=exec?!/\b(?:S\d{4}|E\d{3}|SHA-?256|SIEM|UDP|TCP)\b|\d+\.\d+\.\d+\.\d+/i.test(r.conclusion)&&r.conclusion.length<=420:right&&complete
  check(3,'Claim support',complete&&right&&r.verdict===2&&reason,'Attach the matching sign-in, export and callback to a specific conclusion.')
  check(3,'Impact',!overclaim&&hasText(r.impact,4),'Document the observed impact and distinguish it from unknowns.')
  check(3,'Recommendation',hasText(r.advice,4),'Describe an action, its owner and a follow-up.')
  check(3,exec?'Executive format':'Analyst context',reason&&audience,exec?'Use a short summary without technical identifiers.':'Include session and device context with corroborating records.')
  check(3,'Audience and updates',manager&&!s.tip&&!wrong.includes(errors[2]),'Send a substantive update to the duty lead and limit disclosure.')
  const scores=checks.map(a=>a.reduce((n,c)=>n+(c.pass?c.points:0),0))
  const flags=[]
  if(overclaim)flags.push('The staging record and encrypted capture alone do not establish exfiltration.')
  const supplied=Array.from(r.conclusion.matchAll(/\bE[0-9]{3}\b/gi),m=>m[0].toUpperCase())
  if(supplied.some(v=>!cited.some(c=>c.id===v)))flags.push('One of the record IDs named in the conclusion is missing from its attached sources.')
  for(const c of s.claims){
   const supports=c.ids.filter(id=>s.pins.some(p=>p.id===id)).map(id=>w.byId[id])
   if(!supports.length||!supports.some(a=>a.link||a.key==='l'||a.key==='z'||a.key==='j'||a.key==='p'))flags.push('Hypothesis #'+c.id+' has no linked incident or monitoring source.')
   const mentioned=w.sessions.filter(code=>c.text.toLowerCase().includes(code.toLowerCase()))
   if(mentioned.some(code=>!supports.some(a=>a.raw.includes(code))))flags.push('Hypothesis #'+c.id+' mentions a session absent from its cited sources.')
  }
  if(!complete||!right||r.verdict!==2)flags.push('The structured conclusion lacks support or conflicts with the matching session records.')
  if(r.cite.some(i=>!s.pins.some(p=>p.id===i)))flags.push('A cited capture is no longer on the board.')
  return {scores,total:scores.reduce((x,y)=>x+y,0),checks,flags}
 }
 function terminal(w,s,line){
  const [verb,...words]=line.trim().split(/\s+/),arg=words.join(' '),id=arg.toUpperCase()
  const item=row(w,s,id)
  const reply=(output,action)=>({output,action})
  if(s.ops){
   if(verb.toLowerCase()==='live')return reply(Operations.describe(w,s.ops.live))
   if(verb.toLowerCase()==='verify')return reply(Operations.show(w.model.check(s.ops.live,s)),['validate',{}])
   if(!['events','show','pin'].includes(verb.toLowerCase()))return reply('Local simulation only\nevents [terms]   show E123   pin E123   live   verify   help')
  }
  if(s.pay&&verb.toLowerCase()==='batch')return reply(w.changes.map(a=>a.code+'  '+a.person+'  '+Benefits.status(s,a.i)).join('\n'),['confirmBatch',{}])
  if(s.pay&&!['events','show','pin'].includes(verb.toLowerCase()))return reply('Local payroll commands only\nevents [terms]   show E123   pin E123   batch   help')
  if(s.mail&&verb.toLowerCase()==='trace'){
   const mid=arg.toUpperCase()
   if(!w.messages.some(m=>m.mid===mid))return reply('Use trace with a recorded message ID.')
   return reply(w.events.filter(e=>e.mid===mid).map(e=>w.byKey[e.key]+'  '+w.stamp(e.d)+'  '+w.hosts[e.who].person+'  '+e.outcome).join('\n'),['trace',{mid}])
  }
  if(s.mail&&!['events','show','pin','hosts'].includes(verb.toLowerCase()))return reply('Local case commands only\nevents [terms]   show E123   pin E123\nhosts   trace M123   help')
  switch(verb.toLowerCase()){
   case 'events':{
    const rows=search(w,{...s,sort:0},arg,'All')
    return reply(rows.map(r=>r.id+'  '+w.stamp(r.d)+'  '+r.host+'  '+r.summary).join('\n')||'No matching events.',['search',{text:arg}])
   }
   case 'show':return item?reply(excerpt(w,item),['open',{id}]):reply('Record unavailable.')
   case 'pin':return item?reply('Pinned '+id,['pin',{id}]):reply('Record unavailable.')
   case 'health':return reply('Relay · '+s.config.map((v,i)=>W.configOptions[i][v]).join(' / '),['diagnose',{}])
   case 'verify':return reply(s.fault&&good(s)?'Test delivered.':'No verified delivery. See activity.',['test',{}])
   case 'hosts':return reply(w.hosts.map(h=>h.ip+'   '+h.name+'  '+(s.mail?h.person:h.type)).join('\n'))
   default:return reply('Local case commands only\nevents [terms]   show E123   pin E123\nhosts   health   verify   help')
  }
 }
 return {make,apply,path,replay,blank,fork,visible,search,grade,terminal,excerpt,row,access,savedId,contained,good,requireSubmit,dims,choices,audiences,intents,labelCause,confidence,consequences,hasText}
})()

