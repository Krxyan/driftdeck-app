
function panelState(id,run){
 const spec=ticketSpec(id,run.seed)
 const values=spec.fields.map(([,want,others],i)=>[want,...others][run.values[i]])
 const errors=run.values.flatMap((v,i)=>v?[i]:[])
 const ready=errors.length===0
 const result=ready?spec.ok:'Check failed · '+errors.map(i=>spec.fields[i][0]).join(', ')
 return {...spec,values,errors,ready,result}
}
function labVisual(id,s,run){
 const chain=items=>'<div class="benchPath">'+items.map((v,i)=>'<span>'+(i?'→ ':'')+v+'</span>').join('')+'</div>'
 if(id===9){
  const n=Number(s.values[0])
  return '<p>Subnet mask · 255.255.255.'+n+'</p><div class="maskBits">'+Array.from({length:8},(_,i)=>{
   const bit=128>>i,on=!!(n&bit)
   return B('course-bit:'+bit,(on?'1':'0')+'<small>'+bit+'</small>','', 'Mask bit '+bit,(run.passed?'disabled ':'')+'aria-pressed="'+on+'"')
  }).join('')+'</div>'
 }
 if(id===12){
  return '<div class="packets">'+['Staff','Guest'].flatMap(src=>['22','443'].map(port=>{
   const hit=s.values[2]==='Permit then deny'&&[src,'Any'].includes(s.values[0])&&[port,'Any'].includes(s.values[1])
   return '<div>'+src+' · TCP '+port+' → '+(hit?'Permit · rule 1':'Deny · rule '+(s.values[2]==='Permit then deny'?2:1))+'</div>'
  })).join('')+'</div>'
 }
 if([11,13].includes(id)){
  const ms=s.ready?[10,11,9,12,10,11]:[10,13,65,42,98,87]
  return '<figure class="benchGraph"><figcaption>Sample round trips (ms) · '+ms.join(' / ')+'</figcaption><svg viewBox="0 0 400 65" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="2" points="'+ms.map((v,i)=>(i*79+2)+','+(62-v*.58)).join(' ')+'"/></svg></figure>'
 }
 return ticketDiagram(id,s,run)||chain(s.values)

}
function freshRun(id,seed,independent){
 const fields=ticketSpec(id,seed).fields
 return {seed,independent,values:fields.map((f,i)=>i===seed%fields.length?1:(seed>>i)% (f[2].length+1)),read:false,checks:0,passed:false}
}
function validRun(id,x){
 if(x===null)return true
 exact(x,freshRun(id,1,false))
 if(!num(x.seed,999999)||!num(x.checks)||![x.read,x.passed,x.independent].every(v=>typeof v==='boolean'))return false
 const spec=ticketSpec(id,x.seed)
 return vec(x.values,spec.fields.length,(v,i)=>num(v,spec.fields[i][2].length))&&(!x.passed||x.read&&x.checks>0&&x.values.every(v=>!v))
}

function diagnostics(id,s,run){
 const [a,b,c,d,e]=run.values.map(v=>v===0)
 const probes=[
  ['scan',a&&b?'Tablet online':'No tablet uplink',c?'Scanner paired':'Scanner unavailable'],
  ['ping intranet',a&&b?'Router replies':'Destination unreachable',a&&b&&c?'Name resolves · 4 replies':'Service unreachable'],
  ['boot',!a?'Socket mismatch':!b?'DRAM initialization failed':!d?'Power sizing check failed':!e?'Thermal design rejected':!c?'No bootable device':'POST complete',s.ready?'OS started':'Boot blocked by bench safety check'],
  ['boot',!a?'No deployment image':!c||!d?'Platform policy rejected':!b?'Guest cannot start':'Guest running','Virtualization · '+s.values[1]],
  ['power test',c?(a?'Display active':'No video'):'Cooling interlock open',b?'Link up':'No carrier'],
  ['sc query spooler',b?'STATE : 4 RUNNING':'STATE : 1 STOPPED',
   'Separate print test: '+(b&&c?'page delivered':b?'driver failed':'spooler stopped'),
   'Next sign-in plan: '+(a?'Sync disabled':'Sync enabled')+(run.values[0]===1?' · protection disabled':' · protection enabled')],
  ['audit',a?'Recovery key found':'Key not in approved store',b?'Protection on':'Offline data exposed',c?'Read only':'Overprivileged account'],
  ['call back',!a?'Caller refuses · unsaved work':!b?'Application still fails':!c?'Awaiting confirmation':'File opens normally','Call time · '+(2+run.checks*3)+' min'],
  ['restore test',!a?'Outside approved window':!b?'Invalid recovery chain':!c?'Contents unverified':'Files match backup','Change log · '+run.checks+' checks'],
  ['ipcalc','Mask 255.255.255.'+s.values[0],a?'Prefix matches allocation':'Prefix mismatch',a&&b?'Gateway reachable':'Gateway check failed'],
  ['ping peer',!a?'Endpoint VLAN mismatch':!b?'Tags dropped at uplink':!c?(s.values[2]==='All'?'4 replies · excess scope':'VLAN filtered'):'4 replies · only assigned VLAN forwarded'],
  ['show counters',a?'Timestamps aligned':'Clock skew 360s',b&&c?'Current errors +0 · queue stable':'Incident persists'],
  ['test packets','Staff · TCP 22 / 443 and guest · TCP 22 / 443',s.ready?'Policy matches all four flows':'Compare the permit and deny decisions below'],
  ['ping service',a&&b?'4 replies · 12 ms':'Intermittent replies · high variation',c?'Application test included':'Path test incomplete']
 ]
 return probes[id]
}
function ticketDiagram(id,s,run){
 if(![1,2,5,7,10,13].includes(id))return ''
 const labels={
  1:['Adapter','Gateway','Resolver'],2:['CPU','RAM','Drive','Power','Cooling'],5:['Logon','Spooler','Driver'],
  7:['Consent','Repair','Callback'],10:['Host','Trunk','Allowed list'],13:['Boundary','Repair','Retest']
 }[id]
 return '<ol class="labPath">'+labels.map((label,i)=>'<li><strong>'+label+'</strong><span>'+s.values[i]+'</span></li>').join('')+'</ol>'
}
