// Synthetic evidence only. No mail renderer, external destinations or attachment execution.
const InvoiceCase=(()=>{
 const W=SignalWorld,id='invoice-1',title='Invoice switch'
 const briefing='Accounts Payable has two versions of the same invoice. One changes the payment destination. I need to know who was affected and what we can tell Finance.'
 const verdicts=['Unresolved','Routine invoice','Suspicious delivery · visit observed','Confirmed account misuse']
 const causes=['Undetermined','Display name alone','Unverified reply or link destination','Attachment executed','Authorized vendor revision']
 const audiences=['Duty lead','Accounts Payable','General channel','Web operations']
 const intents=['Status update','Request quarantine approval','Escalate incident','Share raw evidence']
 const objectives=[
  ['2.3','Email provenance','Compare the actual routing domains and vendor records. Two messages can share a display name and subject.','Does an SPF pass settle the business question?','No. It concerns the sending domain. It does not approve the requested payment change.'],
  ['4.7','Containment scope','Identify the message and the delivered copies before requesting containment. Keep an independent source snapshot.','Should a blocked recipient count as exposed?','No. A gateway block prevented inbox delivery.'],
  ['4.8','Web evidence','A proxy sees requests. Identify the actor and correlate the message reference, device and event time.','Does an HTTP success prove that someone submitted credentials?','No. A successful response cannot establish what the visitor typed.'],
  ['4.7','Incident reporting','Use appropriate recipients, state what is unknown and assign follow-up.','What should Finance know immediately?','Whether the payment instruction was verified, what is on hold and who owns the next check.']]
 function generate(seed){
  const rnd=W.seedSource(seed),mix=arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
  const pick=a=>a[rnd(a.length)],company=W.company,tag='IR-'+(1000+rnd(9000)),base=33600+rnd(26000),stamp=(d=0)=>W.format(base+d)
  const staff=mix(company.staff),assets=mix(company.pools),sub=30+rnd(130)
  const hosts=staff.map((person,i)=>({person,name:assets[i]+'-'+(200+rnd(690)),ip:'10.'+sub+'.7.'+(20+i),address:person.toLowerCase().replace(' ','.')+'@linden.example'}))
  const user=staff[0],visitor=rnd(2),order=mix([0,1]),number=31000+rnd(58000),vendor=pick(['Vale Works','Grove Supply','Briar Parts','Orchard Depot'])
  const domain=vendor.split(' ')[0].toLowerCase()+'.example',origin=pick(['archive','relay','print'])+'-'+(10+rnd(80))+'.invalid'
  const mids=mix(Array.from({length:6},(_,i)=>'M'+(100+i*130+rnd(130))))
  const [target,real,third]=mids,revision=pick(['updated payee','alternate account','unlisted bank']),fault=rnd(3)
  const rows=[],add=(key,d,source,host,summary,raw,meta={})=>{rows.push({key,d,source,host,summary,raw,type:'log',...meta})}
  const ref='INV-'+number,subject='Statement · '+ref,created=-840+rnd(70),events=[]
  const parts=[{mid:target,owner:vendor,subject,from:fault===1?domain:origin,reply:fault===2?domain:origin,link:fault===0?domain:origin,d:created,summary:'Invoice '+ref+' · Monthly statement. Payment details are in the attached document.',file:'statement-'+number+'.pdf',details:revision,ref},
   {mid:real,owner:vendor,subject,from:domain,reply:domain,link:domain,d:created+pick([-155,78]),summary:'Invoice '+ref+' · Monthly statement. Payment details are in the attached document.',file:'statement-'+number+'.pdf',details:'standing payee',ref},
   {mid:third,owner:'Dispatch desk',subject:'Overnight route log',from:'linden.example',reply:'linden.example',link:'linden.example',d:-1100,summary:'Internal scheduled digest from route planning. No payment request.',file:'route-log.csv',details:'vehicle totals',ref:'OPS-'+rnd(999)}]
  for(const m of parts){
   m.size=(46+rnd(610))+' KB';m.spf=m.mid===third?'neutral (forwarded)':'pass'
   m.offset=pick([-5,-4,1,2])
   m.date=stamp(m.d+3600*m.offset)+' '+(m.offset<0?'-':'+')+'0'+Math.abs(m.offset)+'00'
   m.digest=Array.from({length:14},()=>'0123456789abcdef'[rnd(16)]).join('')
   m.label='billing.'+ (m.mid===third?'linden.example':domain);m.url='portal.'+m.link
   m.header='Message-ID: <'+m.mid+'@'+m.from+'>\nDate: '+m.date+'\nFrom: '+m.owner+' <records@'+m.from+'>\nReply-To: office@'+m.reply+'\nAuthentication-Results: spf='+m.spf+' · dkim=pass header.d='+m.from+'\nReceived: '+stamp(m.d)+' UTC · mx-linden-02'
   add('mail'+m.mid,m.d,'Mail',m.mid,m.subject,m.header+'\n'+m.summary,{mid:m.mid,type:'mail'})
   add('url'+m.mid,m.d+1,'Link',m.mid,'Recorded destination','Shown: '+m.label+'\nObserved: '+m.url+'\nPath omitted. Archived metadata only.',{mid:m.mid})
   add('file'+m.mid,m.d+2,'File',m.mid,m.file,'Recorded type: '+(m.mid===third?'text/csv':'application/pdf')+'\nSize: '+m.size+' · SHA-256 prefix: '+m.digest+'…\nExtract: '+m.ref+' · '+m.details+'. No execution record.',{mid:m.mid})
  }
  const route=(key,mid,d,who,outcome,extra='')=>{
   const h=hosts[who],entry={mid,who,outcome,key,d}
   events.push(entry)
   add(key,d,'Gateway',h.name,mid+' · '+outcome,mid+'   '+h.address+'\n'+outcome+'   '+extra,{mid,who,outcome})
  }
  order.forEach((i,j)=>route('del'+i,target,created+20+j*47+rnd(16),i,'Delivered','mailbox receipt '+tag+'-'+i))
  route('block',target,created+36,2,'Blocked','gateway policy · no mailbox receipt')
  route('copy',target,created+125,order[0],'Duplicate','retransmitted receipt '+tag+'-'+order[0]+' · no second copy')
  route('normal',real,parts[1].d+23,0,'Delivered','existing payable')
  route('another',real,parts[1].d+56,3,'Delivered','archive mailbox')
  route('quarantine',real,parts[1].d+17,5,'Quarantined','attachment inspection')
  route('digest',third,-1066,4,'Delivered','daily report')
  const visitAt=-295+rnd(111)
  const web=(key,mid,who,d,auto,url)=>{const h=hosts[who]
   add(key,d,'Proxy',auto?'link-scan-02':h.name,mid+' · '+(auto?'URL preview':'Web request'),
    'message='+mid+'   actor='+(auto?'preview-service':h.address)+'\nsource='+(auto?'192.0.2.42':h.ip)+'   destination='+url+'\nGET   200   '+(auto?'agent=preview-bot':'agent=desktop-browser')+'   response fields truncated',{mid,who:auto?-1:who,gate:'proxy'})}
  web('visit',target,visitor,visitAt,false,parts[0].url)
  web('auto',target,0,created+8,true,parts[0].url)
  web('other',real,3,-178,false,parts[1].url)
  web('digestWeb',third,4,-123,false,parts[2].url)
  add('vendor',-3520,'Directory',vendor,'Vendor record · '+ref,'Approved domain: '+domain+'\nOnly the standing payee is authorized for '+ref+'. No change order is on file. A callback must use the directory.',{type:'ticket'})
  add('notice',-54,'Ticket','Finance',ref+' · Payment hold','Reported a changed payment destination. Payment has not been released. Sender names and subject lines appear identical.',{type:'ticket'})
  add('policy',-2265,'Policy','Mail operations','Mail handling rules','Preserve source records before quarantine. Duty lead approval covers one message ID. Confirm removal against live mailbox state. A proxy request alone does not establish account misuse. Restrict details to the incident team.',{type:'config'})
  add('audit',-5,'Audit','Identity','Identity audit snapshot','No verified account changes associated with this ticket as of '+stamp(-5)+' UTC. Review window excludes unmanaged applications.')
  add('backup',7200-base,'Audit','archive-02','Export at 02:00','service=night-copy   route=archive   approved=true   volume=14 GB')
  const ids=mix(Array.from({length:850},(_,i)=>'E'+(100+i)))
  rows.forEach((a,i)=>a.id=ids[i])
  const byId=Object.fromEntries(rows.map(r=>[r.id,r])),byKey=Object.fromEntries(rows.map(r=>[r.key,r.id]))
  const messages=parts.sort((a,b)=>b.d-a.d)
  return {id,title,seed,company,tag,user,hosts,base,stamp,rows,byId,byKey,brief:briefing,ref,vendor,domain,
   tools:['Mail','Trace','Evidence','Response','Console','Report'],templates:W.templates,objectives,
   messages,events:events.sort((a,b)=>a.d-b.d),people:mix(staff),truth:{target,real,visitor,visitAt,order},script:{stages:[240,480,720]}}
 }
 const held=(w,s)=>['del0','del1'].every(k=>s.mail.held.includes(k))
 const active=(w,s)=>w.messages.find(v=>v.mid===s.mail.mid)
 const reviewed=(w,s)=>held(w,s)&&s.mail.follow.includes(w.truth.visitor)
 const recordIds=(w,key)=>w.byKey[key]
 const deliveryKeys=['del0','del1']
 const proof=(w,s,key)=>s.report.cite.includes(recordIds(w,key))&&s.pins.some(p=>p.id===recordIds(w,key))
 function createState(w){
  return {mid:w.messages[0].mid,view:'Message',trace:'All',chosen:[],held:[],approved:[],follow:[],checked:false,reads:[],confirmed:false,rejected:false,misrouted:false}
 }
 function hints(w,s){
  return ['The display name can repeat across distinct envelopes. Look for what stays unique.',
    'Which mailbox receipts match the vendor discrepancy? Which request originated from a browser rather than an automated service?',
    'The changed copy is '+w.truth.target+'. Correlate '+[...deliveryKeys,'visit'].map(k=>w.byKey[k]).join(', ')+'. Request the proxy log in Trace. Approval and mailbox confirmation are available in Response.']
 }
 const costs={inspect:7,selectMail:4,proxy:45,authorize:35,hold:20,verifyMail:12,follow:18,release:12,dispose:15,stop:12}
 function change(w,s,e,fx){
  const {type:t,data:d,id:eventId}=e,m=s.mail,h=w.truth
  const {demand,react,mistake,message,snap}=fx
  let desc='',hidden='',observed=''
  const target=h.target
  const record=key=>{const r=w.byId[w.byKey[key]];s.selected=r.id;observed=SignalEngine.excerpt(w,r);fx.captures.push(snap(r));m.reads.push(key)}
  const name=i=>w.hosts[i].person
  function approve(mid){
   if(!m.approved.includes(mid))m.approved.push(mid)
   message(w.company.lead,'Approved for '+mid+' only. Preserve the original and verify the mailbox state.')
   react('Duty lead approved quarantine for '+mid+'.')
  }
  if(t==='start'){
   desc='Accepted '+w.tag;message(w.company.lead,w.brief);react('Finance has paused payment on '+w.ref+'.')
   hidden='An altered copy entered the mail system. Two inboxes received it and a third delivery was blocked.'
   record('mail'+m.mid)
  }else if(t==='selectMail'||t==='inspect'){
   demand(!s.damage)
   if(t==='selectMail'){demand(w.messages.some(v=>v.mid===d.mid));m.mid=d.mid;m.view='Message'}
   else{demand(['Message','Headers','Links','Attachment'].includes(d.view));m.view=d.view}
   desc=m.mid+' · '+m.view
   record((m.view==='Links'?'url':m.view==='Attachment'?'file':'mail')+m.mid)
  }else if(t==='trace'){
   demand(d.mid==='All'||w.messages.some(v=>v.mid===d.mid));m.trace=d.mid
   desc='Traced '+d.mid;observed=w.rows.filter(r=>(r.source==='Gateway'||r.source==='Proxy'&&s.proxy)&&(d.mid==='All'||r.mid===d.mid)).map(r=>r.id).join(' ')
  }else if(t==='proxy'){
   demand(!s.proxy);s.proxy=true;desc='Requested web history';react('Web operations returned four entries. Content fields are truncated.')
   message('Web operations','The export includes automated previews. Log timestamps use UTC.')
  }else if(t==='chooseCopy'){
   demand(w.events.some(r=>r.key===d.key))
   m.chosen=m.chosen.includes(d.key)?m.chosen.filter(x=>x!==d.key):m.chosen.concat(d.key)
   desc='Changed mailbox selection';observed=m.chosen.map(k=>w.byKey[k]).join(' ')||'None'
  }else if(t==='authorize'){
   demand(w.messages.some(v=>v.mid===d.mid));desc='Requested quarantine authorization for '+d.mid;approve(d.mid)
  }else if(t==='hold'){
   const list=w.events.filter(v=>m.chosen.includes(v.key)&&!m.held.includes(v.key))
   demand(list.length);desc='Requested quarantine · '+list.map(v=>w.byKey[v.key]).join(', ')
   const permitted=list.filter(v=>v.outcome==='Delivered'&&m.approved.includes(v.mid))
   if(permitted.length!==list.length){m.rejected=true;
    react('Mail operations refused the batch. One or more records lack a live inbox copy or approval.')
    mistake(2,'Use an approved message ID and one live receipt per inbox. Duplicate events do not create another copy.')
   }else{
    const bad=permitted.some(r=>r.mid!==target)
    if(bad){s.loss+=30;m.misrouted=true;react('A routine message is missing. Finance requested a restoration.');mistake(2,'Check the routing details and exact message ID before acting.')}
    const saved=k=>s.pins.some(p=>p.id===w.byKey[k])
    if(permitted.some(r=>!saved('mail'+r.mid)||!saved(r.key))){
      s.integrity=Math.min(75,s.integrity)
      react('The pre-removal mailbox snapshot is incomplete. Gateway logs remain.')
      mistake(3,'Preserve the source message and affected receipts before removing copies.')
    }
    const keys=permitted.map(v=>v.key)
    s.undo.push({kind:'mailHold',keys});m.held.push(...keys);m.checked=false;m.chosen=[]
    react(permitted.length+' inbox '+(permitted.length===1?'copy':'copies')+' moved to quarantine.')
   }
  }else if(t==='release'||t==='undo'){
   const entries=t==='undo'?s.undo.pop().keys:[d.key];demand(entries.every(k=>m.held.includes(k)))
   desc='Restored '+entries.map(k=>w.byKey[k]).join(', ');m.held=m.held.filter(k=>!entries.includes(k));m.checked=false
   if(t!=='undo')s.undo=s.undo.filter(u=>{if(u.kind!=='mailHold')return true;u.keys=u.keys.filter(k=>!entries.includes(k));return u.keys.length})
   react('Mailbox state restored. Prior disruption and lost snapshots remain.')
  }else if(t==='verifyMail'){
   desc='Checked live mailbox state';m.checked=true
   observed=w.events.filter(r=>r.outcome==='Delivered').map(r=>w.byKey[r.key]+' '+r.mid+' · '+name(r.who)+' · '+(m.held.includes(r.key)?'Quarantined':'Inbox')).join('\n')
   react(observed)
  }else if(t==='follow'){
   demand(Number.isInteger(d.n)&&w.hosts[d.n]&&!m.follow.includes(d.n))
   m.follow.push(d.n);desc='Opened follow-up for '+name(d.n)
   if(d.n!==h.visitor){s.loss+=10;react('The employee reports an interruption. Their activity does not match the reported visit.');mistake(2,'Correlate the browser event, recipient and message ID before contacting staff.')}
   else{message(name(d.n),'The link opened briefly. I cannot confirm if anything was submitted.');react('Employee follow-up opened with Identity. Account impact remains unconfirmed.')}
  }else if(t==='dispose'){
   demand(!s.damage);s.damage=true;s.integrity=Math.min(s.integrity,40);desc='Purged source archive'
   react('Original message metadata is gone. Previously saved snapshots and gateway records remain.')
   mistake(4,'Prefer a reversible quarantine. A purge cannot restore the original.')
   if(s.selected&&w.byId[s.selected].source==='Mail')s.selected=''
   if(s.split&&w.byId[s.split].source==='Mail')s.split=''
   if(s.source==='Mail')s.source='All'
  }else if(t==='stop'){
   desc='Closed as routine';s.loss+=15;react('Finance reopened the ticket. The changed destination has no approval.')
   message('Finance','An invoice discrepancy is still unresolved. Please update us.')
   mistake(0,'The legitimate invoice does not explain the second message ID.')
  }else if(t==='send'){
   demand(audiences[d.to]&&intents[d.intent]&&SignalEngine.hasText(d.text,2))
   desc=intents[d.intent]+' → '+audiences[d.to];observed=d.text;message(audiences[d.to],d.text,true)
   s.updates.push({to:d.to,intent:d.intent,text:d.text,sim:s.sim});delete s.draft.chat
   if(d.to===2||d.intent===3&&d.to!==0){
    s.tip=true;s.progress=Math.min(3,s.progress+1);s.loss+=15
    react('The notice spread beyond the case team. The sender channel went quiet.');hidden='The sender stopped responding after the ticket was disclosed.'
    mistake(2,'Limit distribution to authorized recipients. Send a short status instead of raw evidence.')
   }else if(d.intent===1&&d.to===0){
    const codes=w.messages.filter(item=>d.text.toUpperCase().includes(item.mid))
    if(codes.length===1)approve(codes[0].mid)
    else{message(w.company.lead,'Which single message ID should I authorize?');react('Approval pending · specify one message ID.')}
   }else if(d.intent===1||d.intent===2&&d.to!==0){react('Recipient is not authorized to make this decision.');mistake(2,'The duty lead owns quarantine and escalation.')}
   else if(d.intent===2){s.escalated=true;message(w.company.lead,'I have accepted the escalation. Coordinate with Finance.');react('Duty lead accepted the escalation.')}
   else if(d.to===1){message('Accounts Payable','The payment remains on hold pending verification.');react('Finance acknowledged the update.')}
   else react('Message delivered to '+audiences[d.to]+'.')
  }else if(t==='submit'||t==='timeout'){
   demand(t==='timeout'||!SignalEngine.requireSubmit(w,s));s.closed=true;s.closedAt=eventId
   desc=t==='timeout'?'Exam time elapsed':'Submitted '+W.templates[s.report.template].toLowerCase()
   if(![...deliveryKeys,'visit'].every(k=>proof(w,s,k)))mistake(1,'The handoff needs both inbox receipts and the browser request.')
   if(!held(w,s))react('The mail team found an exposed copy after handoff.')
   if(s.report.verdict!==2){react('The duty lead challenged the stated impact.');mistake(0,'The records show delivery and a visit. They do not establish account misuse.')}
  }else throw Error('Unavailable mail action')
  return {desc,observed,hidden}
 }
 function tick(w,s,before,react,message){
  let hidden=''
  if(!held(w,s))w.script.stages.forEach((at,i)=>{
   if(before<at&&s.sim>=at){
    s.progress=Math.min(3,s.progress+1);s.loss+=5
    react(['Finance is waiting for a scope update.','An exposed copy is still searchable.','The payment review missed its service window.'][i])
    hidden='A changed copy remained accessible at '+w.stamp(at)+' UTC.'
   }
  })
  if(before<155&&s.sim>=155){
   message('Accounts Payable','What can you confirm so far? The payment is still on hold.')
   react('Accounts Payable requested a status update.')
  }
  return hidden
 }

 function grade(w,s){
  const m=s.mail,h=w.truth,r=s.report,E=SignalEngine,checks=[[],[],[],[]],flags=[]
  const check=(dim,label,pass,reason)=>checks[dim].push({label,pass:!!pass,reason:pass?'':reason,points:5})
  const cited=k=>proof(w,s,k),target=h.target,person=w.hosts[h.visitor].person
  const both=deliveryKeys.every(cited),link=['mail','url','file'].some(p=>cited(p+target)),visit=cited('visit')
  const approved=m.approved.includes(target),scoped=held(w,s)&&m.held.length===2
  const at=w.stamp(h.visitAt),time=r.time.trim().toUpperCase().replace(/\s*(Z|UTC)$/,'')
  const owner=r.host===person,correct=r.session===target
  const actualScope=new Set(deliveryKeys.map(k=>w.byKey[k]))
  const citedOthers=r.cite.filter(id=>s.pins.some(p=>p.id===id)&&w.byId[id].source==='Gateway'&&!actualScope.has(id))
  const citedWords=(r.conclusion+' '+r.impact).toLowerCase()
  const overclaim=/\b(?:confirmed (?:account (?:misuse|takeover)|credential theft)|credentials were stolen|account was compromised)\b/.test(citedWords)&&!/(?:not|no|cannot|never|without) (?:yet )?(?:confirmed|confirm|establish|prove|evidence)/.test(citedWords)
  const claim=s.claims.some(c=>c.ids.some(id=>s.pins.some(p=>p.id===id)&&w.byId[id]?.mid===target))
  const supported=correct&&owner&&both&&visit&&r.verdict===2&&!overclaim
  check(0,'Message identity',correct&&link,'Link '+target+' to the changed instruction using the message, file or destination.')
  check(0,'Mailbox scope',both,'Cite '+deliveryKeys.map(k=>w.byKey[k]).join(' and ')+'. A repeated receipt is one delivery.')
  check(0,'Visitor attribution',visit&&owner,'The browser request belongs to '+person+'. A preview service is not a user.')
  check(0,'Timeline',visit&&(time===at||time===at.slice(0,5)),'Use '+at+' UTC, the browser event time.')
  check(0,'Impact assessment',r.verdict===2&&!overclaim,'One visit is confirmed. There is no proof of account misuse.')
  check(1,'Authorized containment',approved&&scoped,'Quarantine just the delivered copies of '+target+' under duty lead approval.')
  check(1,'Proportionate response',!m.misrouted&&!s.mistakes.some(q=>q.category==='Premature conclusion')&&s.loss<15,'Avoid interrupting routine mail or closing an unresolved invoice.')
  check(1,'Preserved evidence',s.integrity===100&&s.pins.some(p=>p.id===w.byKey['mail'+target]),'Save the message and two receipt snapshots before removal.')
  check(1,'Targeted follow-up',m.follow.length===1&&m.follow.includes(h.visitor),'Open one follow-up for the actual browser user.')
  check(1,'Disclosure',!s.tip&&s.updates.some(u=>u.to<2&&u.intent!==3&&u.intent!==1),'Keep case details with the duty lead or Finance and send a status update.')
  check(2,'Independent comparison',link&&cited('vendor')&&+r.cause===2,'Compare the disputed record with the vendor directory and identify the unverified destination.')
  check(2,'Corroboration',s.proxy&&visit&&both,'Match the original receipts to the web export.')
  check(2,'Hypothesis',claim,'Link an investigation hypothesis to the disputed message or its trace.')
  check(2,'Scoped changes',!m.misrouted&&scoped&&!m.rejected,'Avoid broad removal requests and blocked or duplicate records.')
  check(2,'Verification',scoped&&m.checked,'Check live mailbox state after the last change.')
  check(3,'Claim support',supported&&E.hasText(r.conclusion,5),'The conclusion needs the correct message, visitor, receipts and browser record.')
  check(3,'Business impact',E.hasText(r.impact,4)&&!overclaim,'Report observed scope, payment status and what is unknown.')
  check(3,'Next owner',E.hasText(r.advice,4),'Name the owner and a follow-up action.')
  check(3,'Update quality',s.updates.some(u=>u.to<2&&[0,2].includes(u.intent)&&E.hasText(u.text,5))&&!s.tip,'Provide a substantive, limited update through the correct channel.')
  check(3,'Audience',r.template===5?E.hasText(r.conclusion,5)&&r.conclusion.length<=420&&!/\b[ME]\d{3}\b/i.test(r.conclusion):supported&&link,'Use a brief plain-language executive summary or an analyst account with traceable evidence.')
  if(!supported)flags.push('The reported message, visitor or impact does not have a complete chain of evidence.')
  if(overclaim)flags.push('Check the claim of confirmed compromise. The records establish a visit only.')
  const named=r.conclusion.match(/\bE\d{3}\b/gi)||[]
  if(named.some(id=>!r.cite.includes(id.toUpperCase())))flags.push('A record named in the conclusion has no attached citation.')
  if(citedOthers.length)flags.push('Check the role of '+citedOthers.join(', ')+'. These records can provide context but do not add to the affected inbox count.')
  if(r.cite.some(id=>!s.pins.some(p=>p.id===id)))flags.push('A cited source is no longer pinned.')
  for(const c of s.claims)if(!c.ids.some(id=>s.pins.some(p=>p.id===id)&&[target,undefined].includes(w.byId[id]?.mid)))flags.push('Review hypothesis #'+c.id+'. None of its attached sources covers the reported copy or its context.')
  const scores=checks.map(items=>items.filter(c=>c.pass).length*5)
  return {scores,total:scores.reduce((a,b)=>a+b,0),flags,checks}
 }
 function report(w,s,push){
  const r=s.report
  if(r.template===5)return
  push('p',verdicts[r.verdict]+'   ·   '+(r.session||'—')+'   ·   '+(r.host||'—')+'   ·   Visit '+(r.time||'—')+' UTC')
  push('p','Reported basis   ·   '+causes[r.cause])
 }
 function appendix(w,s,push){
  const m=s.mail
  push('h','Mail disposition')
  push('p','Approval scope   ·   '+(m.approved.join(', ')||'—'))
  for(const v of w.events.filter(e=>e.outcome==='Delivered'))push('log',w.byKey[v.key]+'   '+v.mid+'   '+w.hosts[v.who].person+'   '+(m.held.includes(v.key)?'Quarantined':'Inbox'))
  push('p','Follow-up   ·   '+(m.follow.map(n=>w.hosts[n].person).join(', ')||'—'))
  push('p','Mailbox verification   ·   '+(m.checked?'Checked after last change':'No current check'))
 }
 return {id,title,briefing,generate,createState,change,tick,held,reviewed,active,grade,hints,verdicts,causes,audiences,intents,report,appendix,costs}
})()

