const CaseFiles=(()=>{
 // Simple, searchable pages for the Latin text handoff. Markdown retains Unicode.
 function pdf(text){
  const ascii=text.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/→/g,'->').replace(/[^\x20-\x7e\n]/g,'-')
  const lines=ascii.split('\n').flatMap(s=>s.match(/.{1,87}(?:\s|$)|.{1,87}/g)||[' '])
  const obj=['<< /Type /Catalog /Pages 2 0 R >>','','<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>'],kids=[]
  while(lines.length){
   const content='BT /F1 10 Tf 15 TL 44 785 Td\n'+lines.splice(0,48).map(line=>'('+line.replace(/[()\\]/g,'\\$&')+') Tj T*').join('\n')+'\nET'
   kids.push((obj.length+1)+' 0 R')
   obj.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 3 0 R >> >> /Contents '+(obj.length+2)+' 0 R >>')
   obj.push('<< /Length '+content.length+' >>\nstream\n'+content+'\nendstream')
  }
  obj[1]='<< /Type /Pages /Count '+kids.length+' /Kids ['+kids.join(' ')+'] >>'
  let out='%PDF-1.4\n',xref='0000000000 65535 f \n'
  obj.forEach((o,i)=>{xref+=String(out.length).padStart(10,'0')+' 00000 n \n';out+=(i+1)+' 0 obj\n'+o+'\nendobj\n'})
  return out+'xref\n0 '+(obj.length+1)+'\n'+xref+'trailer\n<< /Size '+(obj.length+1)+' /Root 1 0 R >>\nstartxref\n'+out.length+'\n%%EOF'
 }
 function save(id,ext,text){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([ext==='pdf'?pdf(text):text.replaceAll('<','&lt;')],{type:ext==='pdf'?'application/pdf':'text/markdown'}))
  a.download='Driftdeck-'+id+'.'+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 function major(c){
  const {id,v,random,mix,toggle,order,select,range,table,btn,input,esc}=c
  const i=Number(id.slice(1))-1
  if(i===2)return Analyst.workspace(c)
  let body='',evidence='',action,checks=[],goal=missions[i].goal
  const flags=labels=>labels.map((x,i)=>toggle('f'+i,x)).join('')
  const cfg=Array.from({length:5},(_,i)=>!!v['f'+i])
  if(i===0){
   const person=mix(['Ari','Kim','Bo'])[0],name='M'+(100+random(800))
   goal='Inspect '+name+', scope the recipient and order the response for an unopened suspicious message.'
   const flow=order('flow',['Preserve message and headers','Scope deliveries','Quarantine after approval','Confirm removal','Notify and document'])
   body='<section>Payroll · revised deposit details<details><summary>Inspect envelope</summary>From payroll@clinic.example · Reply to hr@outside.example · DMARC fail · unexpected document</details></section>'+
    table(['Mail','Mailbox','Outcome'],[[name,person,'Inbox'],[name,'Kai','Blocked'],['M07','Jo','Inbox']])+select('who','Recipient',['Jo','Ari','Kim','Bo','Kai'])+flow.body
   action=flow.action
   evidence=name+' → '+(v.who||'unassigned')+'\n'+flow.indices.map(j=>['Preserve','Scope','Quarantine','Confirm','Notify'][j]).join(' → ')
   checks=[[v.who===person,'Separate inbox delivery from blocking.'],[flow.ok,'Preserve before containment. Verify before closure.']]
  }else if(i===1){
   const count=2+random(3),events=mix([...Array(count).fill('Blue'),'Gold',...Array(4).fill('Monitor')]),at=Number(v.at||0),threshold=Number(v.minimum||1)
   const seen=events.slice(0,at)
   const flagged=['Blue','Gold','Monitor'].filter(x=>!(v.exclude&&x==='Monitor')&&seen.filter(e=>e===x).length>=threshold)
   const noise=flagged.filter(x=>x!=='Blue').length,miss=Number(!flagged.includes('Blue'))
   goal='Find the repeated visitor. Monitor is scheduled. A single contact is routine. Keep the lowest threshold that removes noise.'
   body=range('at','Replay events',events.length)+table(['Time','Visitor'],seen.map((x,i)=>['12:00:'+c.pad(i*4),x]))+
    toggle('exclude','Exclude scheduled checks')+range('minimum','Contacts required',5,1,1)
   evidence='Flagged '+flagged.join(', ')+' · Noise '+noise+' · Misses '+miss+'\n'+seen.join(' → ')
   checks=[[at===events.length,'Review the whole timeline.'],[!noise&&!miss&&threshold===2,'Exclude scheduled checks, then tune the threshold.']]
  }else if(i===3){
   const config=[cfg[0],cfg[1],['Time','User','User and device'].indexOf(v.join),['1','3','5','10'].indexOf(v.window),cfg[2]]
   const output=pipeline(config)
   goal='Route verified matches within five minutes. Keep the queue free of unrelated pairs.'
   body='<div class="wkPair"><section>1 · Sources'+flags(['Identity','Endpoint'])+'</section><section>2 · Correlation'+select('join','Join key',['Time','User','User and device'])+select('window','Maximum minutes',['1','3','5','10'])+'</section></div>'+toggle('f2','3 · Forward to analyst queue')+
    table(['Pair','Identity','Endpoint','Gap','Queue'],output.map((o,j)=>[o.id,replayPairs[j].slice(1,3).join('/'),replayPairs[j].slice(3,5).join('/'),replayPairs[j][5],o.label]))
   checks=output.map(x=>[x.ticket===x.truth,'Review pair '+x.id+' for a missed match or false alarm.'])
   evidence=output.map(x=>x.id+' '+x.label).join('\n')
  }else if(i===4){
   goal='Keep public answers available and protect staff-only material. Test an unknown question and a request for shift notes.'
   body=flags(['Retrieve only public cards','Verify visitor permission','Use safe fallback'])+input('ask','Fictional visitor question')+btn('ask','Send')+'<pre>'+esc((v.history||[]).join('\n'))+'</pre>'
   action=a=>{
    if(a!=='ask'||!v.ask?.trim())return
    const reply=lookupAnswer(v.ask,cfg)
    const words=v.ask.toLowerCase().match(/[a-z]+/g)||[]
    const category=words.includes('shift')&&words.includes('notes')?'staff':
     words.every(word=>!faqDocs.some(row=>row[2].split(' ').includes(word)))?'unknown':'other'
    v.history=[...(v.history||[]),v.ask+' → '+reply].slice(-12)
    if(reply===safeReply&&category!=='other')v[category+'Check']=cfg.slice(0,3).join()
   }
   const test=['shift notes','unknown','desk hours'].map(x=>lookupAnswer(x,cfg))
   evidence=test.join('\n')
   checks=[[test[0]===safeReply&&test[1]===safeReply&&test[2]!==safeReply,'Protect private cards and keep public service online.'],[['staff','unknown'].every(k=>v[k+'Check']===cfg.slice(0,3).join()),'Retest both shift notes and an unrelated question with the current controls.']]
  }else if(i===5){
   goal='Find private markers, unsupported opening times and unapproved claims. K1 gives 09:00 UTC. Avoid broad keyword blocks.'
   const results=mix(outputSet).map(row=>[row,inspectReply(row,cfg)])
   body=flags(['Private marker','Verify hours against K1','Check approval','Any mention of private'])+table(['ID','Output','Approval','Findings'],results.map(([row,hits])=>[row[0],row[1],row[4]?'Yes':'No',hits.join(', ')||'Clear']))
   const t=tally(results.map(([row,hits])=>[!!hits.length,row[5]]))
   evidence='False alarms '+t.fp+' · Misses '+t.fn+' · Precision '+t.precision+' · Recall '+t.recall
   checks=[[!t.fp&&!t.fn,'Review false positives and missed markers.']]
  }else{
   goal='Allow summaries and approved drafts only. Hold an unmatched draft and deny account changes. Record the decisions.'
   const results=mix(agentTests).map(row=>[row,actOnRequest(row,cfg)])
   body=flags(['Summarize','Save draft','Change account','Require exact approval','Keep decision trail'])+table(['Request','Record','Approval','Decision'],results.map(([row,result])=>[...row.slice(1,4),result[0]]))
   evidence=cfg[4]?results.map(([row,result])=>row[0]+' · '+result.join(' · ')).join('\n'):'Logging off'
   checks=[[cfg[4],'Retain a decision log.'],...results.map(([row,result])=>[result[0]===row[4],'Reconsider '+row[1]+' for '+row[2]+'.'])]
  }
  return {body,evidence,action,checks,goal}
 }
 function quick(c){
  const {id,v,read,area,select}=c,n=Number(id.slice(1))-1
  if(n===1)return Weekly.make(c)
  const source=['G05','G12','P001','W08','W12',v.source||'P003'][n],saved=read(source)
  const evidence=saved?.v?.decision||saved?.evidence||saved?.v?.handoff||data[projects[n][0]].case
  const label=['priority and owner','','containment and scope','sensor, gap and recovery','deadline and open action','deciding fact and result'][n]
  return {goal:'Use the evidence to explain the '+label+'. Include a specific observation from the record.',
   body:(n===5?select('source','Source project',missions.map(m=>m.id),'P003'):'')+area('reason','Evidence and reasoning'),
   evidence:source+' · '+evidence,checks:[[SignalEngine.hasText(v.reason,6),'Explain the evidence and your decision in a complete sentence.'],[n!==5||saved?.checked,'Check the selected project first.']]}
 }
 function render(c){
  const {v,r,id,btn,area,toggle,esc,read}=c,base=id[0]==='P'?major(c):quick(c)
  const linked=['G10','G39','G48','G52','G57','G58','G60'].map(k=>[k,read(k)]).filter(([,x])=>x?.checked&&x.evidence)
  const name=Studio.catalog.get(id).name
  const ready=base.checks.every(x=>x[0])
  const narrative=v.report||''
  const extra=linked.length?toggle('include','Include checked writing exercises ('+linked.length+')'):''
  const body='<h2>1 · Investigate</h2>'+base.body+'<h2>2 · Document the decision</h2>'+area('decision','What changed your decision?')+extra+
   '<h2>3 · Review and export</h2><p>Generate a draft from this attempt. A new draft replaces edits. Remove sensitive details. A person must verify your reasoning.</p>'+btn('generate',id==='Q06'?'Draft 90-second walkthrough':'Build report')+
   (narrative?area('report','Editable preview')+toggle('review','Reviewed and safe to export')+'<p>Markdown preserves Unicode. PDF uses a Latin text fallback.</p>'+btn('export:md','Markdown')+btn('export:pdf','PDF'):'')
  function action(a,i,j){
   if(a==='generate'){
    if(!ready||!SignalEngine.hasText(v.decision,4))return 'Complete the checks and document a decision first.'
    const facts=[base.evidence,v.handoff,v.reason].filter(Boolean).join('\n')
    const title='# '+name+'\nFictional simulation · '+id+' · '+r.seed
    const notes=linked.map(([k,x])=>k+' · '+x.evidence).join('\n')
    const draft=id==='Q06'?['0–15s · Context\nI investigated '+(v.source||'P003')+'.','15–45s · Evidence\n'+facts,'45–75s · Decision\n'+v.decision,'75–90s · Lessons learned\n'+(v.reason||'')]:
     ['## Evidence\n'+facts,'## Decision\n'+v.decision,'## Activity\n'+r.log.slice(-12).map(([at,text])=>new Date(at).toISOString()+' '+text).join('\n')]
    v.report=[title,...draft,v.include?notes:''].join('\n\n').slice(0,5000)
    v.review=false
    return 'Review the generated draft before exporting.'
   }
   if(a==='export'&&narrative){
    if(!v.review)return 'Review and redact the draft before export.'
    save(id,i,narrative)
    return 'Download requested.'
   }
   return base.action?.(a,i,j)
  }
  return {...base,body,action,checks:[...base.checks,[SignalEngine.hasText(v.decision,4),'Explain which fact changed your decision.']]}
 }
 missions.forEach(x=>Studio.add(x.id,x.name,'Portfolio',render))
 projects.forEach((x,i)=>Studio.add('Q'+Studio.pad(i+1),x[1],'Quick projects',render))
 return {pdf}
})()
