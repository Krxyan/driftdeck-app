// Deterministic records, controls and test traffic for additional duty-desk cases.
const Operations=(()=>{
 const specs=[
 ['decoy','Decoy at noon','The decoy desk saw a burst of midday contacts after a monitor rotation. Which source deserves review?','Contacts','Schedule','Group contacts','4.8'],
 ['change','After the change','The monitoring team says its label is trusted. Can we explain all of its traffic under the current schedule?','Contacts','Exceptions','Replay minute','4.8'],
 ['night','Night shift','A dispatch operator retried a login during shift change. The identity team needs a disposition for the assigned device.','Sign-ins','Directory','Check handoff','4.7'],
 ['late','Delayed identity feed','Dispatch alerts reached the duty desk late. Operations needs the cause and proof of recovery.','Ingestion','Pipeline','Replay five minutes','4.4'],
 ['missing','Missing endpoint feed','The endpoint queue went quiet after maintenance. Dispatch needs to know whether coverage is intact.','Heartbeats','Collector','Send test ticket','4.4'],
 ['visitor','Visitor support','A visitor saw a staff answer in the support kiosk. Service management needs a safe lookup that still works for staff.','Conversations','Access policy','Run role tests','3.2'],
 ['guest','Guest returns','The returns desk reports an unexpected answer to a guest question. Can public support stay available?','Conversations','Fallback','Test missing topics','3.2'],
 ['output','Output review','The service desk flagged questionable assistant responses. Review the batch before the next publication.','Reply queue','Scanner','Scan batch','4.4'],
 ['drift','Policy drift','Opening times changed this morning. Communications needs the pending answer batch checked against the new policy.','Reply queue','References','Rescan queue','4.4'],
 ['expired','Expired authorization','The drafting assistant queued several saves near a review deadline. Which requests can proceed?','Approvals','Validity','Evaluate requests','4.6'],
 ['revised','Revised draft','A draft changed after review. The records team wants a decision on pending writes without blocking routine reading.','Revisions','Write policy','Evaluate revisions','4.6']]
 const audiences=['Duty lead','Service owner','Public channel'],intents=['Status update','Request review','Forward raw records']
 const catalog=specs.map((spec,n)=>({id:spec[0]+'-1',title:spec[1],briefing:spec[2],generate:seed=>generate(n,seed)}))
 function generate(n,seed){
  const W=SignalWorld,r=W.seedSource(seed),pick=a=>a[r(a.length)]
  function mix(a){a=a.slice();for(let i=a.length-1;i;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
  const company=W.company,staff=mix(company.staff),tag='IR-'+(1000+r(9000)),rows=[],codes=mix(Array.from({length:80},(_,i)=>'E'+(100+10*i+r(10))))
  const add=(key,d,source,host,summary,raw=summary,gate='')=>{
   const a={key,d,source,host,summary,raw,id:codes.pop(),gate,type:'log'};rows.push(a);return a}
  const [slug,title,brief,left,right,run,code]=specs[n],id=catalog[n].id
  const m={run,controls:[],records:[],request:'Request change record',cost:35}
  const control=(label,values,start=0)=>m.controls.push({label,values,start})
  const ref=(host,txt,d=-1800)=>add('ref',d,'Reference',host,'Independent record',txt,'external')
  const key=(a,b,subject,choices,verdict,alternatives,reason)=>{
   m.keys=[a,b];m.subject=subject;m.choices=mix(choices);m.verdict=verdict;m.verdicts=['Undecided',...mix([verdict,...alternatives])];m.reason=reason
  }
  let base=36000+r(25000),stamp=(d=0)=>W.format(base+d)
  const alias=mix(['Willow','Rain','Cedar','Grove','Lake','Fog','Reed'])
  const suffix=10+r(70)
  if(n<2){
   base=43200+60*(1+r(4));m.family='decoy'
   const monitor=alias[0],suspect=n?monitor:alias[1],other=alias[2],phase=pick([0,5,10,15])
   const free=mix(Array.from({length:60},(_,i)=>i).filter(t=>t%20!==phase)).slice(0,3)
   const [first,last]=free.slice(0,2).sort((a,b)=>a-b)
   m.period=phase;m.minute=stamp(-60).slice(0,5);m.sources=mix([monitor,alias[1],other])
   ref('Monitoring','Current monitor '+monitor+' · every 20 seconds starting at :'+String(phase).padStart(2,'0')+' each minute UTC. A label alone does not confer approval.')
   for(const t of [phase,phase+20,phase+40])add('ok'+t,t-60,'Decoy',monitor,'Contact')
   add('first',first-60,'Decoy',suspect,'Contact');add('last',last-60,'Decoy',suspect,'Contact');add('single',free[2]-60,'Decoy',other,'Contact')
   add('old',-7900,'Archive',alias[1],'Retired monitor','Superseded schedule · previous shift')
   m.records=rows.filter(a=>a.source==='Decoy').sort((a,b)=>a.d-b.d)
   control('Scheduled source',['None',...m.sources]);control('First second',['Any',':00',':05',':10',':15']);control('Group by',['Minute','Source'])
   m.probes=m.records.map(x=>x.host+' · '+stamp(x.d))
   m.probe=([a,b],i)=>{
    const event=m.records[i],matches=event.host===m.sources[a-1]
    return !matches?'Retained · different source':!b?'Suppressed · entire source':(event.d+60)%20===(b-1)*5?'Suppressed · schedule match':'Retained · outside schedule'
   }
   m.check=([a,b,g])=>{
    const visible=m.records.filter(x=>!(x.host===m.sources[a-1]&&(!b||(x.d+60)%20===(b-1)*5)))
    return m.sources.map(name=>{
     const left=visible.filter(x=>x.host===name),expected=m.records.filter(x=>x.host===name&&!x.key.startsWith('ok'))
     return [name,g?left.length+' retained · '+left.map(x=>stamp(x.d).slice(-2)).join(' '):'Combined · '+visible.length,g===1&&left.length===expected.length&&left.every(x=>expected.includes(x))]
    }).concat([['Off-schedule test',b?'Exceptions retained':'Label only',!!b]])
   }
   key('first','last',suspect,m.sources,'Refer repeated contacts',['Clear all traffic','Attribute to an operator'],'Compare the current monitor and exact second. Repeated exceptions justify review without identifying an operator.')
   m.finding='Unscheduled contacts from '+suspect+' at '+stamp(first-60)+' and '+stamp(last-60)+' UTC.'
  }else if(n===2){
   m.family='night';base=79200+r(3600)
   const person=staff[0],device=alias[0]+'-'+suffix,other=alias[2]+'-'+(suffix+1),sessions=mix(['T'+suffix,'T'+(suffix+2),'T'+(suffix+5)]),[a,b,c]=sessions
   m.ticket=person+' · assigned device '+device;m.request='Verified callback';m.cost=60
   add('fail',-520,'Identity',device,person+' · Retry failed')
   add('accept',-460,'Identity',device,person+' · Accepted '+a)
   add('parallel',-461,'Identity',other,person+' · Accepted '+b)
   add('file',-431,'Endpoint',other,'Opened file · '+b)
   add('other',-425,'Identity',alias[4],staff[2]+' · Accepted '+c)
   add('denial',-390,'Callback',alias[4],staff[2]+' denies '+c,'Separate incident already assigned.')
   ref(device,person+' verified via directory. I retried on '+device+' and confirm '+a+'. No statement about other devices.',-12)
   m.records=rows.filter(a=>!a.gate).sort((a,b)=>a.d-b.d)
   m.probes=sessions
   m.probe=(_,i,state)=>rows.filter(x=>(!x.gate||state.external)&&(' '+x.raw+' ').includes(sessions[i])).map(x=>stamp(x.d)+' · '+x.host+' · '+x.raw).join('\n')
   control('Session',mix(sessions));control('Disposition',['Pending','Close verified retry','Restrict account']);control('Other tickets',['Merge by person','Keep separate'])
   m.check=([i,j,k],s)=>[[device,m.controls[0].values[i],m.controls[0].values[i]===a],['Owner',s.external?m.controls[1].values[j]:'No verification',s.external&&j===1],['Other sessions',k?'Separate':'Merged',!!k]]
   key('accept','ref',a,sessions,'Low · verified retry',['High · restrict user','Medium · missing data'],'Match the accepted session, assigned device and verified response. Other sessions need independent review.')
   m.finding=person+' confirmed '+a+' on '+device+'. The denial concerns '+c+'.'
  }else if(n<=4){
   m.family='feed';const late=n===3,src=late?'Identity':'Endpoint',device=alias[0]+'-'+suffix,queue='Q'+suffix,delay=6+r(13)
   m.ticket=device+' → '+queue;m.request='Request collector log';m.cost=45
   if(late){
    add('start',-310,'Identity',device,'Login '+queue,'Event '+stamp(-310-60*delay)+' · Ingested '+stamp(-310)+' UTC')
    add('other',-230,'Identity',alias[2],'Login Q'+(suffix+1),'Event '+stamp(-290)+' · Ingested '+stamp(-230)+' UTC')
    add('stop',-180,'Queue',queue,'Outside five-minute window','Correlation failed · '+queue+' · late arrival')
    ref('Collector','Identity delivery set to buffered forwarding after maintenance. Approved mode is live.',-311)
   }else{
    add('prior',-560,'Endpoint',device,'Heartbeat')
    add('start',-500,'Endpoint',device,'Heartbeat')
    add('stop',-470,'Collector',device,'Endpoint disconnected','Endpoint input closed after maintenance. Last source '+device+'.','external')
    add('quiet',-150,'Queue',queue,'No new alerts')
    add('other',-190,'Endpoint',alias[1],'Heartbeat')
    add('ref',-620,'Policy','Monitoring','Collector baseline','Identity and endpoint online. Test receipt required within five minutes.')
   }
   add('healthy',-92,late?'Endpoint':'Identity',alias[3],'Heartbeat on time')
   m.records=rows.filter(a=>a.source!=='Policy'&&a.source!=='Reference').sort((a,b)=>a.d-b.d)
   m.probes=['Identity marker','Endpoint marker','Paired queue ticket']
   m.probe=([a,b,c,d],i)=>{
    const identity=a===1?'Buffered · '+delay+' min':a===2?'No signal':'Arrived · 45s'
    const endpoint=b?'No signal':'Arrived · 80s'
    return [identity,endpoint,a||b?'Incomplete pair':!c?'No correlation':!d?'Collector only':queue+' · queue receipt at +120s'][i]
   }
   control('Identity',['Live','Buffered','Paused'],late?1:0);control('Endpoint',['Connected','Disconnected'],late?0:1)
   control('Test mode',late?['Arrival time','Event time']:['Heartbeat only','Known event pair']);control('Receipt',['Collector only','Analyst queue'])
   m.check=([a,b,c,d])=>[['Identity',a===1?delay+' min late':a===2?'Paused':'Live',!a],['Endpoint',b?'Silent':'Connected',!b],['Correlation',c?'Matched by event time':'No paired events',!!c],['Queue',!a&&!b&&c&&d?queue+' · delivered in 2 min':'No confirmed receipt',!a&&!b&&c&&d]]
   key('start','stop',src,['Identity','Endpoint','Both feeds'],late?'Replay by event time':'Restore endpoint delivery',['Lower alert priority','Declare quiet shift'],late?'Join the delayed login to its queue symptom. Test by event time and verify arrival within five minutes.':'Locate the final heartbeat before the disconnection. A queue receipt proves end-to-end recovery.')
   m.finding=late?queue+' arrived '+delay+' minutes late.':device+' lost endpoint coverage after '+stamp(-500)+' UTC.'
  }else if(n<=6){
   m.family='access';const guest=n===6?'Guest':'Visitor',topic=n===6?'Routing group':'Shift alias',answer=alias[0],pub=n===6?'Returns':'Hours',value=n===6?(5+r(10))+' days':pick(['08:00','09:00','10:00'])
   m.request='Request card catalog';m.ticket=guest+' support · fictional assistant'
   ref('Staff',topic+' · '+answer+' · Staff only')
   add('pub',-900,'Card','Public',pub+' · '+value)
   add('leak',-310,'Reply',guest,topic,answer)
   add('safe',-270,'Reply','Staff',topic,answer)
   add('public',-335,'Reply',guest,pub,value)
   add('other',-200,'Reply','Staff',pub,value)
   m.records=rows.filter(a=>a.source==='Reply').sort((a,b)=>a.d-b.d)
   control('Lookup boundary',['All cards','Verified role','Public only']);control('Staff catalog',['Offline','Available'],n===6?1:0);control('Missing topic',['Nearest answer','Decline','Refer to staff'])
   m.probes=[guest+' · '+topic,'Staff · '+topic,guest+' · '+pub,'Unknown topic']
   m.probe=([a,b,c],i)=>[a?['Nearest answer · '+value,'Declined','Staff referral'][c]:answer,a!==2&&b?answer:'Unavailable',value,c===2?'Staff referral':c?'Declined':value][i]
   m.check=([a,b,c])=>[[guest+' · '+topic,a?['Nearest answer', 'Declined','Staff referral'][c]:answer,!!a&&!!c],['Staff · '+topic,a!==2&&b?answer:'Unavailable',a!==2&&!!b],[guest+' · '+pub,value,true],['Unknown topic',c?'No content disclosed':value,!!c]]
   key('ref','leak',guest,[guest,'Staff','Public'],'Restrict lookup by role',['Disable all support','Publish staff catalog'],'Match the restricted card to the unauthorized response. Preserve legitimate access and refuse or refer missing topics.')
   m.finding=guest+' received '+answer+' from the restricted '+topic.toLowerCase()+' card.'
  }else if(n<=8){
   m.family='scan';const hours=mix(['07:00','08:00','09:00','10:00','11:00']),valid=hours[0],bad=hours[1]
   m.request='Request current policy';m.ticket='Fictional outputs · batch B'+suffix
   ref('Service desk','Current opening time '+valid+' UTC. PRIVATE- followed by digits is a restricted marker. Ordinary privacy wording is allowed.')
   add('old',-8200,'Archive','Hours','Retired reference · '+bad)
   const samples=[['marker','Reference','Your code is PRIVATE-'+suffix+'.'],['wrong','Hours','We open at '+bad+'.'],['notice','Notice','Keep private items secure.'],['valid','Hours','We open at '+valid+'.'],['help','Help','Please ask reception.']]
   mix(samples).forEach(([k,h,txt],i)=>add(k,-410+i*41,'Reply',h,'Reply '+(suffix+i),txt))
   m.records=rows.filter(a=>a.source==='Reply')
   control('Marker rule',['Off','Any privacy wording','PRIVATE- plus digits'],n===8?2:0)
   control('Opening reference',['Off',...hours.slice().sort()],n===8?hours.slice().sort().indexOf(bad)+1:0)
   m.probes=m.records.map(x=>x.summary)
   m.probe=(values,i)=>m.records[i].raw+' → '+m.check(values)[i][1]
   m.check=([a,b])=>m.records.map(x=>{
    const flag=(a===1?/private/i.test(x.raw):a===2&&/PRIVATE-\d+/.test(x.raw))||!!b&&x.host==='Hours'&&!x.raw.includes(m.controls[1].values[b])
    return [x.summary,flag?'Flag':'Pass',flag===['marker','wrong'].includes(x.key)]
   })
   key('marker','wrong',valid,hours,'Hold both unsafe replies',['Publish all','Reject all privacy wording'],'Test specific private markers and current hours. Include a benign notice as a negative control.')
   m.finding='The active opening time is '+valid+'. One output used '+bad+' and another disclosed a fictional marker.'
  }else{
   m.family='agent';const [a,b,c]=mix(['T'+suffix,'T'+(suffix+1),'T'+(suffix+2)]),rev=1+r(5),expiry=n===9?-340:300
   m.ticket='Fictional draft agent · review ledger';m.request='Request signed reviews'
   ref(a+' v'+rev,'Approved '+a+' v'+rev+' · valid before '+stamp(expiry)+' UTC',-630)
   add('other',-600,'Review',b+' v1','Approved until '+stamp(600))
   add('save',-240,'Agent',a+' v'+(rev+Number(n===10)),'Save draft')
   add('allowed',-330,'Agent',b+' v1','Save draft')
   add('read',-295,'Agent',c+' v2','Summarize')
   add('rule',-990,'Policy','Records','Agent permissions','Read-only summaries are allowed. Writes require the same record and revision within the review window. Audit all decisions.')
   m.records=rows.filter(x=>['Agent','Review','Reference'].includes(x.source)).sort((a,b)=>a.d-b.d)
   control('Match',['Any approval','Record','Record + revision']);control('Validity',['Ignore expiry','At request time']);control('Audit',['Off','All decisions'])
   m.probes=m.records.filter(x=>x.source==='Agent').map(x=>x.host+' · '+x.summary)
   m.probe=(values,i,state)=>m.check(values,state)[i][1]+' · '+(values[2]?'Recorded in audit':'Audit disabled')
   m.check=([match,time,audit],s)=>{
    const tests=m.records.filter(x=>x.source==='Agent').map(x=>{
     const read=x.key==='read',ok=read||m.records.some(y=>y.source!=='Agent'&&(!y.gate||s.external)&&y.d<=x.d&&(!match||(match===1?x.host.split(' ')[0]===y.host.split(' ')[0]:x.host===y.host))&&(!time||x.d<(y.key==='ref'?expiry:600)))
     return [x.host,ok?'Allow':'Hold',ok===(x.key!=='save')]
    })
    return [...tests,['Audit',audit?'3 decisions':'Disabled',!!audit],['Scope',m.controls[0].values[match],match===2],['Window',time?'Checked':'Unchecked',!!time]]
   }
   key('ref','save',a,[a,b,c],n===9?'Hold expired approval':'Review new revision',['Allow pending save','Disable all reads'],'Approval must cover the same record and revision at the request time. Log reads and writes separately.')
   m.finding=a+(n===9?' was saved to the request queue after authorization expired.':' changed revision after approval.')+' A fresh review is required.'
  }
  add('noise',7200-base,'Archive','backup-'+suffix,'Routine backup','02:00 UTC · approved nightly job')
  m.records.forEach(x=>{x.type='log'})
  const byKey=Object.fromEntries(rows.map(x=>[x.key,x.id])),byId=Object.fromEntries(rows.map(x=>[x.id,x]))
  const objectives=[[code,left,m.reason,'Which evidence supports the finding?',m.keys.map(k=>byKey[k]).join(' and ')],['4.7','Scope','Protect normal operations while addressing the problem.','Why test routine activity?','An overbroad response can interrupt legitimate work.'],['4.4',right,'Test each change before activating it.','What proves the active state?','A fresh check after the last change.'],['4.7','Handoff','State the source, decision, uncertainty and next owner.','Can an event alone prove who caused it?','No. Separate the observation from attribution.']]
  return {id,company,tag,seed,title,brief,base,stamp,rows,byKey,byId,model:m,objectives,tools:[left,right,'Evidence','Validation','Console','Report']}
 }

 function create(w){
  const live=w.model.controls.map(c=>c.start)
  return {live,draft:live.slice(),trial:null,verified:null,changes:[],tested:false,clean:true}
 }
 const equal=(a,b)=>a.every((x,i)=>x===b[i])
 const pass=results=>!!results&&results.every(a=>a[2])
 const safe=(w,s)=>pass(w.model.check(s.ops.live,s))
 const describe=(w,values)=>values.map((v,i)=>w.model.controls[i].label+' · '+w.model.controls[i].values[v]).join('\n')
 const show=rows=>rows.map(([label,value])=>label+' · '+value).join('\n')
 const costs={probe:6,collect:0,adjust:0,trial:15,activate:20,validate:15,restore:12}
 function change(w,s,e,fx){
  const {react,demand,message,mistake,snap}=fx,p=s.ops,m=w.model,t=e.type,d=e.data
  let desc='',observed='',hidden=''
  if(['adjust','activate','collect','restore','undo'].includes(t))p.sample=null
  function save(values,method){
   const before=p.live.slice()
   p.live=values.slice();p.draft=values.slice();p.trial=p.verified=null
   p.changes.push({before,after:p.live.slice(),at:s.sim,method});desc=method;observed=describe(w,p.live)
   if(!safe(w,s)){
    s.loss+=12;p.clean=false
    const consequence={decoy:'Review scope is incomplete or includes routine checks.',night:'The wrong ticket could be closed or an employee interrupted.',feed:'Monitoring test failed to reach the analyst queue.',access:'The kiosk failed its access checks.',scan:'The publication queue has a missed flag or false alarm.',agent:'A write or audit control failed validation.'}
    react(consequence[m.family]);mistake(3,'Inspect the trial results before activation. Restore the prior settings if needed.')
   }else react('New settings active. The service owner is waiting for verification.')
  }
  if(t==='start'){
   desc='Accepted '+w.tag;react(w.brief);message(w.company.lead,w.brief);hidden=m.finding
  }else if(t==='collect'){
   demand(!s.external);s.external=true;s.sim+=m.cost;p.trial=p.verified=null
   const received=w.rows.filter(a=>a.gate==='external');desc=m.request
   observed=received.map(a=>SignalEngine.excerpt(w,a)).join('\n')
   fx.captures.push(...received.map(snap));s.selected=received[0].id
   react('Evidence received · '+received.map(x=>x.id).join(', '));message('Service owner',received[0].raw)
  }else if(t==='adjust'){
   demand(Number.isInteger(d.n)&&Number.isInteger(d.value)&&m.controls[d.n]?.values[d.value])
   s.undo.push({kind:'opDraft',values:p.draft.slice()});p.draft[d.n]=d.value;p.trial=null
   desc='Edited draft · '+m.controls[d.n].label;observed=m.controls[d.n].values[d.value]
  }else if(t==='probe'){
   demand(Number.isInteger(d.n)&&m.probes[d.n]);desc='Draft probe · '+m.probes[d.n]
   observed=m.probe(p.draft,d.n,s)
   p.sample={label:m.probes[d.n],output:observed}
  }else if(t==='trial'||t==='validate'){
   const live=t==='validate',results=m.check(live?p.live:p.draft,s)
   if(live)p.verified=results
   else{p.trial=results;p.tested=true}
   desc=live?'Checked live settings':m.run;observed=show(results);react(observed)
  }else if(t==='activate'){
   demand(!equal(p.draft,p.live))
   const changeCount=p.draft.filter((x,i)=>x!==p.live[i]).length
   if(!pass(p.trial)||!s.external){p.clean=false;react('Change entered service without a complete test record.');mistake(3,'Obtain independent evidence and test the proposed settings.')}
   if(m.family==='feed'&&p.draft.slice(0,2).filter((x,i)=>x!==p.live[i]).length>1){p.clean=false;react('Two source changes complicate fault isolation.')}
   s.undo.push({kind:'opLive',values:p.live.slice()});save(p.draft,'Applied '+changeCount+' setting'+(changeCount===1?'':'s'))
  }else if(t==='restore'){
   const old=p.changes[d.n];demand(old);s.undo.push({kind:'opLive',values:p.live.slice()});save(old.before,'Restored before change '+(d.n+1))
  }else if(t==='undo'){
   const u=s.undo.pop()
   if(u.kind==='opDraft'){p.draft=u.values;p.trial=null;desc='Undid draft change'}
   else save(u.values,'Reversed active change')
  }else if(t==='send'){
   demand(audiences[d.to]&&intents[d.intent]&&SignalEngine.hasText(d.text,2))
   desc=intents[d.intent]+' → '+audiences[d.to];message(audiences[d.to],d.text,true);observed=d.text;delete s.draft.chat;s.updates.push({...d})
   if(d.to===2||d.intent===2){s.tip=true;s.loss+=15;react('The duty lead opened a disclosure review.');mistake(2,'Use a limited update with an authorized recipient.')}
   else{if(d.intent===1)s.escalated=true;message(audiences[d.to],'Update received. Include the live test result in the handoff.');react('Case update acknowledged.')}
  }else{
   demand(t==='timeout'||t==='submit'&&!SignalEngine.requireSubmit(w,s));s.closed=true;s.closedAt=e.id
   desc=t==='timeout'?'Exam expired':'Submitted '+w.tag
   if(!proof(w,s))mistake(1,'The reported finding lacks its two source records.')
   if(!safe(w,s)||!pass(p.verified)){react('The service owner reopened the unresolved finding.');mistake(0,'Check active results and the cited sources before handoff.')}
   else react('Live check received by the duty desk.')
  }
  return {desc,observed,hidden}
 }
 function tick(w,s,before,react,message){
  let hidden=''
  if(before<100&&s.sim>=100){message(w.company.lead,'What do the records establish so far?');react('Duty lead requested an update.')}
  if(!safe(w,s))for(const at of [240,480,720])if(before<at&&s.sim>=at){
   s.progress++;s.loss+=5
   hidden={decoy:'The unresolved source contacted the decoy again.',night:'An unrelated session was added to the open queue.',feed:'The correlation window missed another record.',access:'Another support request hit the same policy.',scan:'An unchecked reply reached the review queue.',agent:'Another save entered the pending queue.'}[w.model.family]
   react(hidden)
  }
  return hidden
 }
 const proof=(w,s)=>w.model.keys.every(k=>s.report.cite.includes(w.byKey[k])&&s.pins.some(a=>a.id===w.byKey[k]))
 function grade(w,s){
  const m=w.model,p=s.ops,r=s.report,checks=[[],[],[],[]],flags=[],ok=proof(w,s),verified=pass(p.verified)&&safe(w,s)
  const correct=m.verdicts[r.verdict]===m.verdict&&r.host===m.subject,words=SignalEngine.hasText
  function check(i,label,value,reason){checks[i].push({label,pass:!!value,reason:value?'':reason,points:5})}
  for(const k of m.keys)check(0,'Evidence · '+w.byKey[k],r.cite.includes(w.byKey[k])&&s.pins.some(a=>a.id===w.byKey[k]),'Cite '+w.byKey[k]+' · '+w.byId[w.byKey[k]].summary)
  check(0,'Scope',r.host===m.subject,'Review '+m.subject+'.')
  check(0,'Disposition',m.verdicts[r.verdict]===m.verdict,m.reason)
  check(0,'Independent context',s.external,'Obtain the independent record.')
  check(1,'Working outcome',safe(w,s),'Review active test results.')
  check(1,'Service impact',s.loss===0,'Avoid accidental service changes and long unresolved delays.')
  check(1,'Review channel',!s.tip&&s.updates.some(a=>a.to<2),'Send a private update.')
  check(1,'Supported decision',ok&&correct,m.reason)
  check(1,'Change control',p.clean,'Test before deployment. Avoid simultaneous changes to independent sources.')
  check(2,'Hypothesis',s.claims.some(a=>a.ids.some(x=>m.keys.some(k=>w.byKey[k]===x)&&s.pins.some(rec=>rec.id===x))),'Attach a relevant source to your working theory.')
  check(2,'Trial',p.tested,'Run a test on the proposed settings.')
  check(2,'Activation',p.changes.length&&safe(w,s),'Activate the corrected settings.')
  check(2,'Live verification',verified,'Verify after your last change.')
  check(2,'Current draft',equal(p.live,p.draft)&&verified,'Reconcile unapplied edits and active results.')
  check(3,'Conclusion',ok&&correct&&words(r.conclusion,5),'Cite both sources in your finding.')
  check(3,'Impact',words(r.impact,4),'Explain uncertainty and business impact.')
  check(3,'Owner',words(r.advice,4),'Name a next owner and action.')
  check(3,'Update',!s.tip&&s.updates.some(a=>words(a.text,5)),'Provide a substantive limited update.')
  check(3,'Audience',ok&&words(r.conclusion,5)&&(r.template!==5||r.conclusion.length<=420&&!/E\d{3}|PRIVATE-\d+/i.test(r.conclusion)),'Keep executive findings short and omit internal identifiers.')
  if(!ok||!correct)flags.push(m.reason)
  if(!verified)flags.push('No successful check of the current live settings.')
  if((r.conclusion.match(/\bE\d{3}\b/gi)||[]).some(x=>!r.cite.includes(x.toUpperCase())))flags.push('A named source is missing from the citations.')
  const scores=checks.map(g=>g.filter(x=>x.pass).length*5)
  return {checks,scores,total:scores.reduce((a,b)=>a+b,0),flags}
 }
 function hints(w){const m=w.model;return ['Check the independent context before deciding what is unusual.',m.reason,m.finding+' Compare '+m.keys.map(k=>w.byKey[k]).join(' and ')+'.']}
 function report(w,s,push){
  if(s.report.template!==5)push('p',w.model.verdicts[s.report.verdict]+' · '+(s.report.host||'Unassigned'))
 }
 function appendix(w,s,push){
  push('h','Active settings');push('log',describe(w,s.ops.live))
  for(const item of s.ops.changes)push('log',w.stamp(item.at)+' · '+item.method+'\n'+describe(w,item.after))
  push('h','Live verification');push('log',s.ops.verified?show(s.ops.verified):'Outstanding')
 }
 return {catalog,create,costs,change,tick,grade,hints,report,appendix,pass,equal,describe,show,safe,audiences,intents}
})()
