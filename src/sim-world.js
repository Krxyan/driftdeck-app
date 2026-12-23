// Versioned templates are immutable. A replay always resolves the same source IDs.
const SignalWorld = (() => {
 const company={name:'Linden Transit',lead:'Mara Voss',vendor:'Aster Relay',
  staff:['Nia Bell','Eli Park','Jo Ellis','Rae Ahmed','Kai Shaw','Lee Wu'],
  pools:['elm','birch','cedar','pine','ash','larch']}
 const modes={Guided:'Highlights and three levels of coaching.',Standard:'Independent work with optional hints.',Exam:'25 minutes. The clock keeps running when closed. No hints.',Unsupervised:'No hints, highlights or timer.'}
 const templates=['Incident report','Post-incident review','Troubleshooting ticket','Change request','Analyst handoff','Executive summary']
 const tools=['Evidence','Network','Collector','Response','Terminal','Report']
 const configKeys=['sensor','route','identity']
 const configOptions=[['Connected','Paused'],['Endpoint queue','Archive only'],['Connected','Paused']]
 const cards=[
 ['4.8','Correlating sources','Match account, host and session before joining two records. A duplicate message is still just one source.','Which fields tie the export to a particular sign-in?','A shared session ID and host, with an earlier accepted sign-in.'],
 ['4.7','Incident judgment','Use a verified channel. Preserve volatile evidence before containment where policy permits. Limit the scope of disruption.','When can a routine export become an incident?','When an independent owner denies the session and activity is corroborated.'],
 ['4.4','Monitoring health','The last heartbeat bounds the gap. Compare the live connector to its baseline, change one variable and validate the whole path.','Does a green connector prove that events reach the queue?','No. Send a known event and confirm it arrives in the intended queue.'],
 ['4.7','Shift communication','Brief the duty lead on impact, uncertainty and ownership. Cite event time in UTC and keep raw identifiers out of public messages.','What should another analyst be able to reconstruct?','The decision, the supporting records, remaining risk and who acts next.']]
 const format=t=>new Date(t*1000).toISOString().slice(11,19)
 function seedSource(seed){
  let n=seed>>>0
  return max=>{n=(n+0x6D2B79F5)>>>0;let a=Math.imul(n^n>>>15,n|1);a^=a+Math.imul(a^a>>>7,a|61);return Math.floor(((a^a>>>14)>>>0)/4294967296*max)}
 }
 function unfamiliar(seed){
  const rnd=seedSource(seed),pick=a=>a[rnd(a.length)],mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const k=rnd(i+1);[a[i],a[k]]=[a[k],a[i]]}return a}
  const n=100+rnd(880),tag='IR-'+(1000+rnd(8999)),zone=10+rnd(180),ip=i=>'10.'+zone+'.24.'+i
  const staff=mix(company.staff),user=staff[0],hosts=mix(company.pools).slice(0,3).map((u,i)=>({name:u+'-'+(n+i),ip:ip(21+i),type:'Workstation',person:staff[i]}))
  hosts.push({name:'dispatch-'+(n%20+1),ip:ip(90),type:'Production',person:'Operations'})
  const bad=rnd(3),ok=(bad+1+rnd(2))%3,other=3-ok-bad,H=hosts[bad],B=hosts[ok],D=hosts[other],P=hosts[3]
  const session='S'+(1000+rnd(8800)),valid='S'+(1000+rnd(8800))
  const benign=valid===session?'S9991':valid,base=36000+rnd(30000),stamp=(delta=0)=>format(base+delta)
  const fail=rnd(2),asset=pick(['fare audit','route roster','driver hours']),bytes=(3+rnd(42))+' MB',src='192.0.2.'+(10+rnd(210)),cfg=fail?'Endpoint queue → Archive only':'Connected → Paused'
  const rows=[]
  const add=(key,d,source,host,summary,raw,gate='',link='',type='log')=>{
   rows.push({key,d,source,host,summary,raw,gate,link,type})
  }
  const auth=(x,s)=>'auth.accept   user="'+user+'"   device='+x.name+'   addr='+x.ip+'   session='+s
  const first=-420+rnd(104),second=-420+rnd(104)
  const time=first===second?first+7:first
  add('a',time,'Identity',H.name,'Interactive sign-in accepted',auth(H,session)+'   origin='+src,'','access')
  add('b',second,'Identity',B.name,'Interactive sign-in accepted',auth(B,benign)+'   origin=console')
  add('c',second+12,'Identity',B.name,'Forwarded sign-in copy','relay=2   original='+stamp(second)+'Z   '+auth(B,benign))
  add('d',time-20,'Identity',H.name,'Invalid verification code','auth.reject   '+user+'   device='+H.name+'   session=none')
  add('e',-129,'Identity',D.name,'Device registered','enrollment=ok   owner='+D.person+'   id='+D.ip)
  add('f',-181,'Endpoint',B.name,'Report opened','reader.open   tenant=local   session='+benign+'   account='+user)
  add('g',-151,'Endpoint',D.name,'Temporary file removed','cleanup.task   profile=shared   owner='+D.person)
  add('i',-250,'Mail',H.name,'Re: missing fare records','From: payroll@linden.example\nTo: dispatch@linden.example\nDate: '+stamp(-250-14400)+' -0400\nSubject: Re: missing fare records\n\nCan someone pull a copy? Forwarded sender display name truncated. No ticket number.','','','mail')
  add('j',-87,'Tickets',B.name,'Supervisor review approved','Approval LT-'+n+'   authorized host='+B.name+'   principal='+user+'   approved action=read only\nExpires '+stamp(620)+' UTC. Scope limited to this workstation.','','','ticket')
  add('k',7200-base,'Network',P.name,'Large overnight transfer','02:00 UTC   '+P.ip+' → backup.internal   size=8.4 GB   service=aster-nightly   scheduled=true')
  add('l',-54,'Collector','edge-01','Approved configuration','Aster Relay · revision 12\nEndpoint input: Connected\nEvent destination: Endpoint queue\nIdentity input: Connected\nBridge policy: send a test after a routing change.','','','config')
  add('m',-24,'Tickets','SOC','Escalation policy','Confirmed session misuse: preserve relevant records. Restrict the source workstation or revoke the session, then escalate to the duty lead.\nDo not publish case identifiers in general chat. Dispatch is production. Rebuilding clears local trace history.','','','ticket')
  add('n',-111,'Network',D.name,'Dashboard capture','Aster Relay   Operations dashboard\n'+D.name+'   link 1 Gbps\nFacilities status: cache warming\nLast refresh '+stamp(-111)+' UTC','','','image')
  add('p',-63,'Network',H.name,'Transfer metadata','Aster Relay · packet summary\n'+stamp(-63)+' UTC   '+H.ip+' → 198.51.100.24   TLS   '+bytes+'\n0000   16 03 03 00 2f 01 00 00 2b 03 03   ..../...+..\nTruncated capture. Encrypted content unavailable.','packet','','capture')
  add('v',-36,'Callback',H.name,'Verified callback','Call-back via staff directory. '+user+' confirms '+benign+' on '+B.name+' and denies session '+session+' on '+H.name+'. Reference CB-'+n+'.','callback','denial','ticket')
  add('x',-80,'Endpoint',H.name,'Archive export completed','export.finish   user="'+user+'"   host='+H.name+'   session='+session+'   set="'+asset+'"   size='+bytes+'   destination=staging\nBuffered during relay lag. Original event time shown.','recovered','export')
  add('y',-92,'Endpoint',D.name,'Archive export completed','export.finish   user="'+D.person+'"   host='+D.name+'   session=S99'+rnd(99)+'   set="maintenance"   scheduled=true','recovered')
  add('z',-9,'Endpoint',H.name,'Sensor heartbeat','sensor.alive   device='+H.name+'   pending=2   relay=edge-01')
  add('h',0,'Collector','edge-01','Relay configuration drift','Revision 13 / scheduled vendor sync\n'+(fail?'Event destination':'Endpoint input')+'   '+cfg+'\nEndpoint delivery stopped. Two records remain in the spool.','fault','fault','config')
  for(let i=0;i<4;i++){
   const host=pick(hosts)
   add('r'+i,-100-rnd(480),pick(['Identity','Endpoint','Network']),host.name,pick(['Policy refreshed','Inventory check','Session timeout','Recorder idle']),pick(['service=sync','result=ok','account=svc_'+n,'agent=aster'])+'   device='+host.name+'   ref='+rnd(10000))
  }
  const ids=mix(rows.map((_,i)=>'E'+(100+i+rnd(6)*100)))
  rows.forEach((r,i)=>r.id=ids[i])
  const byId=Object.fromEntries(rows.map(r=>[r.id,r]))
  const byKey=Object.fromEntries(rows.map(r=>[r.key,r.id]))
  return {id:'unfamiliar-1',title:'Unfamiliar session',tag,seed,company,user,hosts,session,benign,asset,base,stamp,rows,byId,byKey,tools,
   sessions:mix([session,benign]),truth:{bad,ok,fail,time,host:H.name},script:{faultAfter:3,stages:[210,420,660]},
   brief:user+' reports a sign-in they don’t recognize. Dispatch is still operating. I need an incident report for the duty desk.',
   objectives:cards,templates}
 }
 const base='unfamiliar-1'
 const catalog=()=>[{id:base,title:'Unfamiliar session',briefing:'A member of staff reports a sign-in they don’t recognize. Dispatch is still operating. I need an incident report for the duty desk.',generate:unfamiliar},InvoiceCase,...(typeof Benefits==="undefined"?[]:[Benefits]),...(typeof Operations==="undefined"?[]:Operations.catalog)]
 function definition(id){const entry=catalog().find(v=>v.id===id);if(!entry)throw Error('Unknown case version');return entry}
 return {base,catalog,definition,company,modes,templates,tools,cards,configKeys,configOptions,unfamiliar,format,seedSource}
})()

