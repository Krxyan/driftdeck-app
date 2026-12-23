// Content tables describe a specific decision, the supporting observations and
// a competing explanation. Record order, the selected incident and IDs vary.
const Guided=(()=>{
 const groups={
  1:['Confidentiality','Integrity','Availability','Exposed payroll|Published patient list','Changed amount|Altered route','Offline booking|Unreachable portal'],
  3:['Routine','Investigate','Blocked','Scheduled sync|Known time server','Unapproved upload|Unknown remote login','Firewall drop|Rejected connection'],
  7:['Preventive','Detective','Corrective','Door lock|Sign-in gate','Motion alarm|Audit alert','Restore backup|Reimage device'],
  31:['Public','Internal','Restricted','Press release|Published calendar','Team rota|Draft agenda','Bank record|Patient report'],
  42:['Knowledge','Possession','Inherence','Passphrase|PIN','Hardware key|Badge','Fingerprint|Iris scan'],
  46:['Policy','Procedure','Guideline','Mandatory company rule|Required protection outcome','Ordered response steps|Exact reset instructions','Recommended baseline|Optional implementation advice']
 }
 const steps={
  5:['Count a valid session only after authentication.','08:02 denial','08:04 success','08:05 file access','08:09 sign-out'],
  13:['Trace from the trusted anchor to the server.','Trusted root','Issuing intermediate','Site certificate'],
  19:['Follow the stated path from outside to storage.','Public resolver','Application gateway','Clinic service','Records database'],
  23:['Sort by active impact, then exposure.','Active data leak','Exposed service without a patch','Isolated test fixture'],
  28:['Permit payroll from staff, deny the rest. First match wins.','Allow staff → payroll','Deny all → payroll','Default deny'],
  32:['Keep records through the retention period.','Create','Classify','Share within scope','Expire and delete'],
  45:['Assign an owner before escalation.','Receive alert','Enrich with host records','Assign analyst','Escalate verified incident'],
  54:['Use the preserve-first playbook for this contained event.','Capture volatile evidence','Confirm containment','Remove cause','Validate recovery','Document lessons'],
  56:['Rank confirmed harm before blind spots and routine work.','Confirmed export','Collector offline','Approved maintenance']
 }
 const logs={
  4:['Find where name resolution failed.','Resolver SERVFAIL|Resolver timeout','TCP connection established','HTTP 200'],
  8:['Find the explicit access denial.','Rule 17 deny|Device policy refusal','Identity accepted','MFA passed'],
  16:['Identify an unsupported attribution.','Country proves identity|Shared IP proves operator','Session recorded','File hash matches'],
  20:['Find the alert that requires immediate validation.','Unexpected unsigned child|Unapproved installer','Signed agent on schedule','Approved update'],
  34:['Find the common dependency that failed.','Both regions use unavailable DNS|Both apps require offline SSO','East printer off','West update complete'],
  36:['Select the authoritative device owner.','Signed transfer to Arun|Approved reassignment to Liv','Old label on laptop','Spreadsheet with no date'],
  38:['Which record explains the block?','Deny guest → records, rule 8|Deny visitor → payroll, rule 14','Gateway reachable','Other tenant accepted'],
  40:['Find the evidence of lost visibility.','Heartbeat 12 minutes late|Ingestion stalled for 18 minutes','No new tickets','Test dashboard loaded'],
  50:['Identify reproducible audit evidence.','Dated access export, owner Jo|Signed restore result, owner Pat','Undated screenshot','Verbal assurance'],
  59:['Pin the record matching the incident session after correcting the endpoint clock by −2 minutes.','10:04 endpoint · A|10:04 endpoint · A','10:03 endpoint · B','10:02 endpoint · C']
 }
 const rights={
  6:['Layer protection on a public portal.','Sign-in verification','Monitor changes','Shared administrator'],
  9:['Require a compliant managed device.','Enrolled device','Current patches','Bypass device checks'],
  11:['Protect against loss and prove recovery.','Encrypted copy','Test a restore','Key stored only on laptop'],
  15:['Support needs account lookup without full payment data.','Ticket number','Last four digits','Full card number'],
  22:['Give the assigned team read access only.','Named team','Expiry date','Public edit link'],
  26:['Enforce separation of duties.','Requester creates','Reviewer approves','Requester self-approves'],
  29:['Allow managed remote staff only.','Device check','Second factor','Open guest route'],
  37:['Restore the approved configuration.','Private management','Audit logs','Public administration'],
  41:['Move a former payroll approver to support.','Ticket read','Case notes','Payroll approval'],
  43:['First line may investigate and draft.','Read events','Prepare response','Delete originals'],
  49:['Classify service requests with minimal data.','Category','Resolution code','Customer name'],
  53:['Share totals by region only.','Regional grouping','Aggregate totals','Customer address']
 }
 const writing={
  10:['Change owner','Risk and test','Rollback trigger'],
  39:['Patch version','Independent verification','Closure owner'],
  48:['Supplier duty','Required evidence','Review date'],
  52:['Observed fact','Uncertainty','Next validation'],
  55:['Weak objective','Five-hour schedule','Retest target'],
  57:['Evidence ID and hash','From and to','Time and purpose'],
  58:['Current risk','Next action','Responsible analyst'],
  60:['What happened','Evidence that changed the decision','What to verify next']
 }
 function make(c){
  const {v,seed,id,random,mix,select,order,toggle,btn,esc,area,range,table}=c,n=Number(id.slice(1)),lesson=data[n-1]
  const ref='T'+(100+seed%900),variant=seed%2
  let body='',checks=[],action,goal=lesson.case,evidence='',tip=lesson.model,why=tip
  if(groups[n]){
   const config=groups[n],categories=config.slice(0,3),items=mix(config.slice(3).map((s,i)=>[s.split('|')[random(2)],categories[i]]))
   goal='Classify each event for '+ref+'. A misplaced item can send the response to the wrong team.'
   body=items.map(([item,want],i)=>{
    checks.push([v[i]===want,item+' belongs under '+want+'.'])
    return select(String(i),item,categories)
   }).join('')
   if(c.r.checked)evidence=checks.filter(x=>!x[0]).length+' decisions need correction.'
  }else if(steps[n]){
   const [task,...list]=steps[n],o=order('sequence',list)
   goal=ref+' · '+task+' Drag or use Up and Down.'
   body=o.body;action=o.action
   checks=[[o.ok,'Check dependencies between neighboring steps.']]
   evidence=o.indices.map(i=>list[i]).join(' → ')
   if(n===28)body+='<p>Staff packet · '+(o.indices[0]===0?'Allowed':'Blocked')+'</p>'
   if(n===13)body+='<p>Issuer path · '+(o.ok?'Verified':'Broken')+'</p>'
  }else if(logs[n]){
   const [task,match,...noise]=logs[n],correct=match.split('|')[variant],rows=mix([correct,...noise])
   goal=task+' Pin exactly one decisive record.'
   if(n===59)body='<p>Identity 10:02 · session A. Network 10:02 · session A.</p>'
   body+=table(['Pin','Record','Observed'],rows.map((text,i)=>[toggle('p'+i,'Pin '+(i+1)),ref+'-'+i,text]))
   const pins=rows.filter((_,i)=>v['p'+i])
   evidence=pins.join('\n');checks=[[pins.length===1&&pins[0]===correct,'Look for direct evidence. '+correct]]
  }else if(rights[n]){
   const [task,...rules]=rights[n],paths=mix(rules)
   goal=ref+' · '+task+' Enable both required controls and block excess access.'
   body=table(['Control','Result'],paths.map((s,i)=>{
    const ok=!!v[i]===(s!==rules[2])
    checks.push([ok,s+' should be '+(s===rules[2]?'disabled.':'enabled.')])
    return [toggle(String(i),s),v[i]?'Enabled':'Off']
   }))
   evidence='Active · '+paths.filter((_,i)=>v[i]).join(', ')
  }else if(writing[n]){
   goal+=' Reference '+ref+' in your answer. A person must review the reasoning.'
   body=writing[n].map((label,i)=>area('part'+i,label)).join('')
   evidence=writing[n].map((label,i)=>label+' · '+(v['part'+i]||'')).join('\n')
   checks=[[evidence.includes(ref),'Cite '+ref+'.'],[writing[n].every((_,i)=>SignalEngine.hasText(v['part'+i],3)),'Provide specific details in each field.']]
   body+='<details><summary>Review rubric</summary><p>'+esc(tip)+'</p><p>Check evidence, uncertainty and ownership. Automatic checks cover structure only.</p></details>'
   why='Structure checked. Compare the reasoning with the rubric.'
  }else if(n===18){
   const messages=mix(['support@clinic.example','support@clinic-help.example'])
   goal='Compare the two reset requests. Only clinic.example appears in the internal directory. Identify the lookalike and choose a safe verification route.'
   body='<div class="wkPair">'+messages.map((address,j)=>'<section>Message '+(j+1)+' · '+ref+'<h2>Reset request</h2><p>'+address+'</p><details><summary>Reply address</summary>'+address+'</details>'+toggle('flag'+j,'Report mismatch')+'</section>').join('')+'</div>'+select('route','Confirm using',['Reply to sender','Directory callback'])
   checks=[[messages.every((x,i)=>!!v['flag'+i]===x.includes('-help')),'Compare the registered domain, not the sender name.'],[v.route==='Directory callback','Use a known contact route.']]
  }else if([17,44].includes(n)){
   const safe=variant===1,source=safe?'help.example':'outside.example'
   goal='Directory · help.example is approved. Inspect the sender and link for ticket '+ref+'. A valid signature alone cannot authorize a business request.'
   body='<section><h2>'+['Payroll update','Help desk reset','Payment request'][[17,18,44].indexOf(n)]+'</h2>Support · Review your ticket<details><summary>Headers and destination</summary><pre>From: support@help.example\nReply-To: ops@'+source+'\nDKIM: pass\nLink: https://'+source+'/review\nAttachment: '+(safe?'None':'Unrequested archive')+'</pre></details></section>'+select('decision','Handling',['Verify through known contact','Report suspicious mismatch'])
   checks=[[v.decision===(safe?'Verify through known contact':'Report suspicious mismatch'),'Compare the actual destination to the directory.']]
  }else if([30,33,35,47].includes(n)){
   const x=5+random(15),y=2+random(5),target=n===47?x*y:n===30?60-x: n===33?y*5:x+10
   goal=({30:'A window closes at minute 60. Pick the latest start for a '+x+' minute repair.',33:'A backup runs every '+y*5+' minutes. Set the smallest RPO this schedule guarantees.',35:'Detection took 10 minutes and repair took '+x+' minutes. Set the measured recovery duration.',47:'Loss per incident is $'+x+',000 with '+y+' incidents per year. Set annual exposure in thousands.'})[n]
   body=range('value',n===47?'Thousands of dollars':'Minutes',120)+'<progress max="120" value="'+Number(v.value||0)+'"></progress>'
   evidence='Estimate · '+(v.value||0);checks=[[+v.value===target,'Recalculate using the units in the ticket.']]
  }else if(n===14||n===51){
   const good=variant===1
   goal='Inspect the signed object and compare its scope to the request.'
   evidence=n===14?'Requested mail.example · Certificate '+(good?'mail':'shop')+'.example · Current · Trusted root':'Requested revision '+ref+' · Approved '+(good?ref:'Previous revision')+' · Unexpired'
   body=select('trust','Decision',['Accept','Stop and verify']);checks=[[v.trust===(good?'Accept':'Stop and verify'),'The signed scope must match exactly.']]
  }else if(n===21||n===24){
   const live=variant?'A':'B'
   goal='Review both findings. Prioritize corroborated exposure over severity alone.'
   body='<p>A · Critical, lab service. B · High, records portal.</p><details><summary>Asset update</summary>Service '+live+' is now publicly reachable with confirmed misuse. The other service is isolated.</details>'+select('priority','First investigation',['A','B'])
   checks=[[v.priority===live,'Read the updated asset exposure.']]
  }else if(n===25){
   goal='The assistant may summarize ticket category only. Find the unsupported detail.'
   body='<p>Source · '+ref+' · printer issue</p><section>Assistant · Printer issue. '+(variant?'Private phone 555-0124':'Refund approved')+'</section>'+select('issue','Problem',['Private data','Invented approval'])+toggle('block','Require a source match and remove personal details')
   checks=[[v.issue===(variant?'Private data':'Invented approval')&&v.block,'Check both evidence and privacy.']]
  }else throw Error('No case '+id)
  if(n===36){
   body+=select('scope','Before procuring the replacement',['Buy first and tag later','Define ownership, sensitivity, support life and disposal'])
   checks.push([v.scope?.startsWith('Define'),'Define scope and responsibilities before acquisition.'])
  }
  if(n===46){
   body+=select('plan','Restore critical service after an outage',['Recovery plan','Optional hardening guideline'])
   checks.push([v.plan==='Recovery plan','A recovery plan specifies restoration priorities.'])
  }
  return {goal,body,checks,action,evidence,why,tip:'Objective '+lesson.obj+' · '+lesson.goal}
 }
 return {make}
})()
for(let i=1;i<=60;i++){
 if([2,12,27].includes(i))continue
 Studio.add('G'+Studio.pad(i),data[i-1].lab,'Guided cases',Guided.make)
}
