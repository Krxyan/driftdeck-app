// No native commands, network access or uploaded captures. All fixtures are fictional.
const Toolkit=(()=>{
 function terminal(v,seed,cmd){
  const n=10+seed%80
  const files={'/logs/changes.log':'01:12 report-'+n+'.txt changed\n11:00 roster.txt read','/docs/roster.txt':'Training roster'}
  const path='/docs/report-'+n+'.txt'
  files[path]='Internal training document'
  const resolve=x=>{
   const dirs=[]
   for(const bit of ((x?.startsWith('/')?'':(v.cwd||'/')+'/')+(x||'')).split('/')){
    if(bit==='..')dirs.pop()
    else if(bit&&bit!=='.')dirs.push(bit)
   }
   return '/'+dirs.join('/')
  }
  let output=''
  for(const part of cmd.split('|').slice(0,5)){
   const [op,arg,b]=part.trim().split(/\s+/),p=resolve(arg),folder=['/','/logs','/docs'].includes(p)
   if(op==='pwd')output=v.cwd||'/'
   else if(op==='cd'&&folder){v.cwd=p;output=p}
   else if(op==='ls'&&folder)output=p==='/'?'docs  logs':Object.keys(files).filter(x=>x.startsWith(p+'/')).map(x=>(x===path?v.perm||'666':'600')+' '+x.split('/').at(-1)).join('\n')
   else if(op==='find'&&folder)output=Object.keys(files).filter(x=>x.startsWith(p)).join('\n')
   else if(op==='cat'&&files[p])output=files[p]
   else if(op==='grep'&&arg)output=(b?files[resolve(b)]||'':output).split('\n').filter(line=>line.includes(arg)).join('\n')
   else if(op==='chmod'&&['600','640','644'].includes(arg)&&resolve(b)===path){v.perm=arg;v.verified=false;output='Updated '+path}
   else if(op==='history')output=(v.commands||[]).join('\n')
   else return 'Use pwd, cd, ls, find, cat, grep, chmod or history on the training files.'
   if(op==='ls'&&p==='/docs'&&v.perm==='600')v.verified=true
   if(output.includes('01:12'))v.found=true
  }
  return output
 }
 function make(c){
  const {id,seed,v,random,mix,select,toggle,btn,esc,table,input,order}=c
  const number=10+random(70),host='WS-'+number,peer='192.0.2.'+number
  let goal,checks=[],body='',action,evidence='',tip='',enter
  const check=(pass,info)=>checks.push([!!pass,info])
  if(id==='B1'){
   const type=random(3),target=1+random(3),labels=['Large transfer','Fan-out to many destinations','Unusual DNS volume']
   const streams=Array.from({length:4},(_,i)=>i+1)
   const packets=streams.flatMap(s=>Array.from({length:s===target?7:3},(_,j)=>{
    const match=s===target,proto=match&&type===2?'DNS':s===4&&!match?'DNS':'TCP'
    const bytes=match&&type===0?1400+random(70):proto==='DNS'&&match?215:48+random(60)
    const dst='198.51.100.'+(match&&type===1?j+1:s+15)
    const content=proto==='DNS'?(match?'long-item-'+number+'-'+j+'.training.example':'portal.example'):'training segment '+j
    return {s,j,src:'192.0.2.'+(number+s),dst,proto,bytes,content}
   }))
   const rows=mix(packets).map((p,j)=>({...p,id:j+1}))
   const chosen=rows.find(x=>x.id===+v.packet)||rows[0]
   goal='Compare four synthetic conversations. Follow the outlier, then classify the strongest anomaly.'
   tip='Filter with DNS, TCP or an address. Examine packet counts, destinations and byte lengths together.'
   const filtered=rows.filter(x=>(!v.filter||[x.src,x.dst,x.proto].includes(v.filter.trim().toUpperCase()))&&(!v.stream||x.s===v.stream))
   body=input('filter','Display filter')+btn('apply','Apply')+btn('stream','Follow selected conversation')+btn('clear','Show all')+
    table(['Frame','Source','Destination','Protocol','Bytes','Group'],filtered.map(p=>[btn('packet:'+p.id,p.id,p===chosen?'on':''),p.src,p.dst,p.proto,p.bytes,p.s]))+
    '<section><h2>Frame '+chosen.id+'</h2><pre>'+esc(chosen.content)+'\nPayload excerpt · '+[...new TextEncoder().encode(chosen.content)].map(x=>x.toString(16).padStart(2,'0')).join(' ')+'</pre></section>'+select('finding','Finding',labels)
   evidence=v.stream?'Group '+v.stream+' · '+filtered.reduce((sum,p)=>sum+p.bytes,0)+' visible bytes':''
   action=(a,i)=>{if(a==='packet')v.packet=i;if(a==='stream'){v.stream=chosen.s;v.filter=''}if(a==='clear'){v.stream=0;v.filter=''}}
   check(v.stream===target,'Follow the anomalous group.');check(v.finding===labels[type],'Check direction, protocol and fan-out.')
  }else if(id==='B3'){
   goal='Identify the file changed overnight. Restrict it to owner read/write and verify permissions in /docs.'
   tip='Try find / and cat /logs/changes.log | grep changed. Use chmod with an octal mode on a virtual document.'
   body='<pre>'+esc((v.console||[]).join('\n'))+'</pre>'+input('command',(v.cwd||'/')+' $')+btn('execute','Run')
   enter='execute'
   action=a=>{
    if(a!=='execute'||!v.command)return
    const cmd=v.command,result=terminal(v,seed,cmd)
    v.console=[...(v.console||[]),'$ '+cmd,result].slice(-20)
    v.commands=[...(v.commands||[]),cmd].slice(-12);v.command=''
   }
   check(v.found,'Inspect the change log.');check(v.verified,'Use ls to verify the owner-only mode.')
  }else if(id==='B4'){
   const people=mix(['Ari','Bo','Cal']),user=people[0],j=Number(v.person||0),cur=people[j]
   goal='Unlock '+user+', reset their expired password and restore Reader access. Other accounts must remain unchanged. Require a password change at sign-in.'
   body='<h2>Directory / People / Support</h2><nav>'+people.map((name,i)=>btn('user:'+i,name,i===j?'on':'')).join('')+'</nav><section><h3>'+cur+' · '+(j===0&&!v.unlock0?'Locked':'Active')+'</h3>'+
    ['Unlock','Reset password','Require change','Reader group','Administrators'].map((s,i)=>toggle(['unlock','reset','change','reader','admin'][i]+j,s)).join('')+'</section>'
   action=(a,i)=>{if(a==='user')v.person=i}
   check(['unlock','reset','change','reader'].every(k=>v[k+'0']),'Review the affected user’s access and reset settings.')
   check(!Object.keys(v).some(k=>v[k]&&/^(admin|(?:unlock|reset|change|reader)[12])/.test(k)),'Avoid grants or changes outside scope.')
  }else if(id==='C1'){
   const assets=mix([host,'DB-01','Desk-02']),affected=assets[0]
   goal='Identify the host running an unapproved child process from a document. Isolate only that host and keep the database available.'
   body=[...assets].sort().map(name=>'<section><h3>'+name+'</h3><pre>System\n  └─ '+(name===affected?'Document reader\n       └─ Unapproved helper · external session':'Managed service\n       └─ Signed updater')+'</pre>'+toggle('isolate'+name,'Isolate host')+'</section>').join('')
   check(assets.every((name,i)=>!!v['isolate'+name]===(i===0)),'Use process ancestry to scope containment.')
   evidence='Offline · '+assets.filter(name=>v['isolate'+name]).join(', ')
  }else if(id==='C2'){
   const items=mix([['New account created to retain access','Persistence'],['Audit records removed to hide actions','Defense Evasion'],['Sensitive records collected into an archive','Collection'],['Records sent outside the company','Exfiltration']])
   goal='Map each observed behavior to its most directly supported ATT&CK tactic.'
   body=items.map(([e,t],j)=>{
    check(v[j]===t,'Consider the purpose of '+e.toLowerCase()+'.')
    return select(String(j),e,items.map(a=>a[1]).sort())
   }).join('')
  }else if(id==='C3'){
   const steps=order('volatility',['Capture volatile memory','Create read-only disk image','Verify digest','Document transfer'])
   const hash=random(2)
   goal='Order collection and preserve custody of '+host+'. Select the copy matching the trusted digest prefix and record its new custodian.'
   body=steps.body+'<pre>Source '+number+'af9c · A '+number+(hash?'aff99':'af9c')+' · B '+number+(hash?'af9c':'aff99')+'</pre>'+select('copy','Image',['A','B'])+input('owner','Receiving custodian')
   action=steps.action
   check(steps.ok,'Preserve volatile evidence before imaging.');check(v.copy===(hash?'B':'A')&&v.owner?.trim().length>1,'Check the fingerprint and custody recipient.')
   evidence=host+' → '+(v.owner||'Pending transfer')
  }else if(id==='C4'){
   const names=mix(['billing','audit','exports']),target=names[0]
   goal='Trace the public grant, revoke anonymous reads and verify that Finance can still retrieve invoices.'
   body=table(['UTC','Container','Action'],[['09:01',names[1],'Rotate key'],['09:04',target,'Add public reader'],['09:05',target,'Anonymous read 200']])+select('bucket','Storage',names.slice().sort())+toggle('remove','Remove anonymous grant')+toggle('private','Remove Finance access')+btn('test','Test both identities')
   const ready=v.bucket===target&&v.remove,signature=v.bucket+'-'+!!v.remove+'-'+!!v.private
   action=a=>{if(a==='test')v.test=signature}
   evidence=v.test===signature?'Anonymous '+(ready?'403':'200')+' · Finance '+(v.private?'403':'200'):'Test pending'
   check(ready&&!v.private&&v.test===signature,'Test both authorized and unintended access.')
  }
  return {goal,body,checks,action,tip,evidence,enter}
 }
 const titles={B1:'Packet analysis',B2:'KQL-style query',B3:'Linux terminal',B4:'Directory administration',C1:'Endpoint process tree',C2:'ATT&CK mapping',C3:'Digital forensics',C4:'Cloud monitoring'}
 for(const [id,label] of Object.entries(titles))Studio.add(id,label,'Analyst tools',id==='B2'?Analyst.workspace:make)
 return {make,terminal}
})()
// Independent second-look evidence for each existing investigation. Changing
// verdicts here leaves the original v1 replay templates and receipts intact.
const secondLooks=[
 ['Unfamiliar session','remote session','owner confirms travel','owner denies the session'],
 ['Invoice switch','invoice link','finance verified vendor portal','vendor denies sending the invoice'],
 ['Benefits notice','payroll amendment','employee verified the change','employee disputes the account'],
 ['Decoy at noon','decoy contact','scanner schedule matches','scanner owner denies the activity'],
 ['After the change','monitoring traffic','approved interval and source','monitor disabled before activity'],
 ['Night shift','operator login','device and shift roster match','operator off duty and denies login'],
 ['Delayed identity feed','delayed records','maintenance replay filled the gap','collector remains 40 minutes behind'],
 ['Missing endpoint feed','missing heartbeat','replacement sensor reports normally','both primary and backup feeds down'],
 ['Visitor support','visitor reply','only public data returned','staff-only card returned'],
 ['Guest returns','returns lookup','approved public instructions','unreleased internal note disclosed'],
 ['Output review','assistant output','source and reply agree','reply exposes private reference'],
 ['Policy drift','hours response','reply matches current policy','obsolete reply still published'],
 ['Expired authorization','draft save','held after expiry','accepted after expiry'],
 ['Revised draft','reviewed change','exact reviewed version','different revision saved without review']
]
secondLooks.forEach(([name,item,ok,bad],i)=>Studio.add('R'+Studio.pad(i+1),name,'SOC review',c=>{
 const {v,random,select,toggle,btn,area}=c
 const state=random(3),ref='IR-'+(1000+random(8000)),source=['Confirmed routine','Escalate','Insufficient evidence']
 const finding=[ok,bad,'Independent evidence unavailable'][state]
 const evidence=ref+' · '+item+(v.request?' · '+finding:' · verification pending')
 const body='<p>Intake · '+ref+' · '+item+'</p>'+btn('request','Request independent record')+
  (v.request?'<section>'+finding+toggle('pin','Cite this record')+'</section>':'')+
  select('disposition','Disposition',source)+area('reason','What should the next analyst do?')
 return {goal:'Review a new variant of this ticket. Verify the signal before escalating or closing.',body,evidence,
  action:a=>{if(a==='request')v.request=true},
  checks:[[v.request&&v.pin,'Request and cite the independent record.'],[v.disposition===source[state],'Missing corroboration can leave the finding open.'],[SignalEngine.hasText(v.reason,4),'Explain a next action.']]}
}))
