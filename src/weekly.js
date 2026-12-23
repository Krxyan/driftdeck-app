const Weekly=(()=>{
 function make(c){
  const {id,v,random,mix,select,range,table,toggle,btn,area,order,esc}=c
  const n=id==='G12'||id==='Q02'?3:id==='G27'?6:Number(id.slice(1)),salt=random(800)+100
  let body='',goal='',tip='',evidence='',action,checks=[]
  if(n===2||n===6||n===9||n===11){
   const rules={
    2:['Require a managed device and a second factor. Expired accounts must always fail.',['Second factor','Managed device','Reject expired'],['Password only','Personal device','Expired contract']],
    6:['Permit only the appointment application to reach patient records.',['Reception → App','App → Records','Guest → Internet','Reception → Records','Guest → Records'],[]],
    9:['Give a junior analyst read and draft rights only.',['Read alerts','Save drafts','Publish','Delete audit log','Manage accounts'],[]],
    11:['Preserve originals, restrict reading and prove recovery.',['Signed intake','Authorize read','Append only','Test restoration','Anonymous access'],[]]
   }
   const [task,labels,probes]=rules[n],limit=({2:3,6:3,9:2,11:4})[n]
   goal=task
   const paths=mix(labels.map((s,i)=>({s,i})))
   body=table(['Setting','Test','Outcome'],paths.map(({s,i})=>{
    const active=!!v['rule'+i],ok=active===(i<limit)
    checks.push([ok,'Reconsider '+s+'.'])
    return [toggle('rule'+i,s),probes[i]||'Probe '+(salt+i),n===2?(active?'Rejected':'Admitted'):(active?'Allowed':'Denied')]
   }))
   if(n===6)body+='<section>Reception → App → Records · '+(v.rule0&&v.rule1?'Delivered':'Path blocked')+'<br>Guest → Records · '+(v.rule4?'Exposed':'Blocked')+'</section>'
   if(n===11){
    body+=select('receiver','Transfer E'+salt+' from Jo to the authorized custodian Pat',['Jo','Pat','Unknown'])+toggle('receipt','Record digest and transfer receipt')
    if(v.receipt)body+='<p>E'+salt+' · Jo → '+esc(v.receiver||'Unknown')+' · custody receipt</p>'
    checks.push([v.receiver==='Pat'&&v.receipt,'Verify the receiving custodian and preserve a receipt.'])
   }
   evidence=paths.filter(x=>v['rule'+x.i]).map(x=>x.s).join('\n')
  }else if(n===3){
   const payload='archive-'+salt,good=random(3),copies=mix([payload,payload+' ',payload.toUpperCase()])
   goal='Hash each copy locally. Match the signed manifest, including whitespace.'
   body='<pre>Manifest · '+esc(v.manifest||'Pending')+'</pre>'+copies.map((x,i)=>'<section>Copy '+(i+1)+' · '+esc(JSON.stringify(x))+'<pre>'+esc(v['digest'+i]||'Pending')+'</pre></section>').join('')+btn('hash','Calculate SHA-256')+select('copy','Trusted copy',['1','2','3'])
   action=async a=>{
    if(a!=='hash')return
    const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),x=>x.toString(16).padStart(2,'0')).join('')
    v.manifest=await digest(copies[good])
    for(let i=0;i<3;i++)v['digest'+i]=await digest(copies[i])
    return 'Calculated all fingerprints.'
   }
   evidence=v.manifest||'';checks=[[v.manifest&&+v.copy===good+1,'Compute each digest and compare every character.']]
  }else if(n===4){
   goal='Scope inbox deliveries of M'+salt+'. Count a repeated delivery once. Exclude quarantined copies.'
   const recipients=mix(['Ari','Bo','Cal','Drew'])
   const rows=mix([0,1,1,2,3].map(i=>['M'+(i===3?salt+1:salt),recipients[i],i===2?'Quarantine':'Inbox']))
   body=select('filter','Trace',['All','Inbox','Quarantine'],'All')+table(['Message','Recipient','State'],rows.filter(x=>!v.filter||v.filter==='All'||x[2]===v.filter))
   for(const user of [...recipients].sort())body+=toggle(user,user)
   checks=[[recipients.every((x,i)=>!!v[x]===(i<2)),'Match message ID and delivery state.']]
   evidence=recipients.filter(x=>v[x]).join(', ')
  }else if(n===5){
   goal='One technician has 45 minutes. Schedule the exposed service before the workstation and test recovery last.'
   const jobs=['Exposed service','Workstation','Recovery test'],seq=order('schedule',jobs)
   const durations=[10+random(3)*5,15,10]
   let time=0
   body=seq.body+table(['Work','Start','Finish','Timeline'],seq.indices.map(i=>{
    const from=time;time+=durations[i]
    return [jobs[i],from,time,'<code>'+'·'.repeat(from/5)+'━'.repeat(durations[i]/5)+'</code>']
   }))
   action=seq.action;checks=[[seq.ok&&time<=45,'Resolve dependencies within the maintenance window.']]
  }else if(n===7){
   const maxLoss=10+5*random(5),minLoss=maxLoss-5,loss=Number(v.loss??0)
   goal='Select the freshest backup meeting an RPO of '+maxLoss+' min and RTO of 40 min. Each 5 minutes of older data saves 5 minutes of restore time.'
   body=range('loss','Data loss in minutes',45,5)+'<p>Downtime · '+(40+minLoss-loss)+' minutes</p>'
   checks=[[loss===minLoss,'Increase backup age until downtime first meets the RTO.']]
  }else if(n===8){
   const gap=random(5),minute=random(6),sensors=['ID','EDR','DNS','VPN','Mail']
   goal='Find the missing two-minute interval and dispatch a verified heartbeat.'
   body=table(['Sensor',...Array.from({length:7},(_,i)=>'10:'+c.pad(i*2))],sensors.map((s,i)=>[s,...Array.from({length:7},(_,j)=>i===gap&&j===minute?'Gap':'OK')]))+select('sensor','Repair feed',sensors)+select('slot','Missing minute',Array.from({length:7},(_,i)=>c.pad(i*2)))+toggle('test','Send heartbeat')
   if(v.test)body+='<p>'+(v.sensor===sensors[gap]?'Feed restored':'Gap remains')+'</p>'
   checks=[[v.test&&v.sensor===sensors[gap]&&v.slot===c.pad(minute*2),'Check the sensor row and timestamp.']]
  }else if(n===10){
   const cap=2+random(3),a=Number(v.a||0),b=Number(v.b||0),gain=Math.min(a,cap)*12+b*6
   goal='Maximize risk reduction with six budget units. Recovery removes 12 points per unit up to '+cap+' units. Monitoring removes 6 each.'
   body=range('a','Recovery',6)+range('b','Monitoring',6)+'<p>Spent '+(a+b)+' / 6 · Risk removed '+gain+'</p><progress max="84" value="'+gain+'"></progress>'
   checks=[[a===cap&&b===6-cap,'Avoid spending above the recovery cap.']]
  }else if(n===12){
   const owner=mix(['Jo','Kay','Bea'])[0],ticket='IR-'+salt
   goal='Use the open incident to draft an accurate handoff. Assign the duty owner and retain the outstanding action.'
   body=table(['UTC','Case','Event'],[['09:42',ticket,'Evidence saved by '+owner],['09:50','IR-12','Closed'],['10:07',ticket,'Open · verify containment']])+btn('draft','Generate handoff')+area('handoff','Editable handoff')
   action=a=>{if(a==='draft')v.handoff=ticket+' · '+owner+' · evidence saved 09:42. Open at 10:07. Verify containment.'}
   checks=[[[ticket,owner,'verify containment'].every(x=>v.handoff?.toLowerCase().includes(x.toLowerCase())),'Keep the incident ID, owner and next action.']]
   evidence=v.handoff
  }
  return {goal,body,checks,tip:tip||sprints[n-1].hint,why:sprints[n-1].why,evidence,action}
 }
 return {make}
})()
for(let i=2;i<=12;i++)Studio.add('W'+Studio.pad(i),sprints[i-1].name,'Weekly labs',Weekly.make)
for(const i of [12,27])Studio.add('G'+i,data[i-1].lab,'Guided cases',Weekly.make)
