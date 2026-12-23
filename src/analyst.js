// A common immutable fixture for event browsing, search and case handoff.
const Analyst=(()=>{
 const clock=t=>new Date(t*1000).toISOString().slice(11,19)
 function incident(seed){
  const rnd=SignalWorld.seedSource(seed),host='WS-'+(10+rnd(80)),user='staff'+rnd(90),ip='192.0.2.'+(10+rnd(210)),start=36000+rnd(1500)
  const rows=[],events={4625:'Failed sign-in',4624:'Successful sign-in',4720:'Account created',4688:'New process',1102:'Audit log cleared',4663:'File read',1001:'Agent status'}
  function emit(offset,code,device,actor,src,detail,channel='Security'){
   const id='R'+(1000+seed%8000+rows.length*3+rnd(3))
   rows.push({id,time:clock(start+offset),channel,host:device,user:actor,src,event:code,detail:events[code]+' · '+detail})
   return id
  }
  const target=[]
  const device='WS-'+(100+rnd(80)),noise='198.51.100.9'
  emit(-480,4624,host,user,ip,'Earlier session')
  for(const [i,code] of [4625,4624,4720,4688,1102].entries()){
   const t=i*38+rnd(18)
   emit(t-2,code,device,'svc'+i,noise,'Maintenance window')
   target.push(emit(t,code,host,user,ip,['Bad password','Session A','Temporary account','Unknown helper','Audit gap begins'][i]))
   emit(t+3,1001,host,'agent','local','Healthy','Application')
  }
  emit(35,4624,host,'backup',noise,'Approved service')
  emit(43,4624,device,user,ip,'Forwarded copy · different collector','Forwarded')
  const read=emit(80,4663,host,user,ip,'Payroll.csv · Session A')
  emit(84,4663,host,'backup',noise,'Inventory.csv · Session B')
  rows.sort((a,b)=>a.time.localeCompare(b.time))
  return {host,user,ip,start,rows,target,read}
 }
 function query(text,source,kql=false){
  const fail=()=>{throw Error('Check the command, field names and values. See the syntax guide.')}
  if(!text.trim()||text.length>600)fail()
  const parts=text.trim().split('|').map(x=>x.trim())
  if(parts.length>12)fail()
  let rows=source.slice(),fields=Object.keys(source[0])
  const key=x=>{const found=fields.find(k=>k.toLowerCase()===x.toLowerCase());if(!found)fail();return found}
  if(kql){
   const name=parts.shift().toLowerCase()
   if(!['signin','endpoint','events'].includes(name))fail()
   if(name!=='events')rows=rows.filter(r=>[4624,4625].includes(r.event)===(name==='signin'))
  }
  for(const part of parts){
   const [verb,...rest]=part.replace(/,\s*/g,' ').split(/\s+/),op=verb.toLowerCase()
   if(!rest.length)fail()
   const ago=rest.join(' ').match(/^time >= ago\((\d{1,3})m\)$/i)
   if(kql&&op==='where'&&ago){
    const minutes=Number(ago[1])
    const secs=t=>t.split(':').reduce((n,part)=>n*60+Number(part),0)
    const cutoff=Math.max(...source.map(row=>secs(row.time)))-minutes*60
    rows=rows.filter(row=>secs(row.time)>=cutoff)
   }else if(['where','search'].includes(op)){
    const tokens=rest.join(' ').replace(/\s*(!=|==|=)\s*/g,'$1').split(' ').filter(t=>t.toLowerCase()!=='and')
    if(!tokens.length)fail()
    for(const token of tokens){
     if(token==='*')continue
     const f=token.match(/^(\w+)(!=|==|=)"?([\w.:-]+)"?$/)
     if(!f)fail()
     const k=key(f[1])
     rows=rows.filter(r=>(String(r[k]).toLowerCase()===f[3].toLowerCase())!==(f[2]==='!='))
    }
   }else if(['table','project'].includes(op)){
    fields=rest.map(key)
    rows=rows.map(r=>Object.fromEntries(fields.map(k=>[k,r[k]])))
   }else if(['stats','summarize','top'].includes(op)){
    const spec=rest.join(' ').match(op==='top'?/^(?:(\d+) )?(\w+)$/i:/^count(?:\(\))? by (\w+)$/i)
    if(!spec)fail()
    const k=key(spec.at(-1)),groups=new Map()
    for(const row of rows)groups.set(row[k],(groups.get(row[k])||0)+1)
    rows=[...groups].map(([v,count])=>({[k]:v,count}))
    fields=[k,'count']
    if(op==='top')rows=rows.sort((a,b)=>b.count-a.count).slice(0,Number(spec[1]||10))
   }else if(['sort','order'].includes(op)){
    const sort=rest.join(' ').match(/^(?:by )?(-?)\s*(\w+)(?: (asc|desc))?$/i)
    if(!sort)fail()
    const k=key(sort[2]),d=sort[1]||sort[3]?.toLowerCase()==='desc'?-1:1
    rows.sort((a,b)=>d*String(a[k]).localeCompare(String(b[k]),'en',{numeric:true}))
   }else fail()
  }
  return rows
 }
 function workspace(c){
  const {seed,id,v,esc,btn,table,select,input,toggle}=c,{rows,host,user,ip,target,start,read}=incident(seed)
  const kql=id==='B2',weekly=id==='W01',project=id==='P003',guided=id==='G02'
  const search=kql||id==='A2',wanted=weekly?[target[1],read]:guided?[target[1]]:target
  const selected=rows.filter(r=>v[r.id]),active=rows.find(r=>r.id===v.active)||rows[0]
  const exact=items=>items.length===wanted.length&&wanted.every(k=>items.some(x=>x.id===k))
  const startTime=clock(start)
  const statement=kql?'Events | where host == '+host+' and user == '+user:'search host='+host+' user='+user
  const beforeCheck=search&&(!v.executed||v.executed!==(v.query??statement))?'Press Run search to check the current query.':''
  let results=rows.filter(r=>(!v.channel||r.channel===v.channel)&&(!v.find||Object.values(r).join(' ').toLowerCase().includes(v.find.toLowerCase())))
  let error='',span=Number(v.span||5)
  const source=rows.filter(r=>r.time>=clock(start+180-span*60))
  if(search){
   results=[]
   try{
    if(v.executed)results=query(v.executed,source,kql)
   }catch(e){error='Invalid query. Check field names, operators and pipe order.'}
  }
  const fields=search?Object.keys(results[0]||{}).filter(k=>k!=='id'):['time','event','host','user','src','detail']
  const syntax=kql?'SignIn, Endpoint or Events | where host == WS-12 | summarize count() by user | order by count desc. Use project for columns or where time >= ago(5m) for a relative interval ending at the latest event.':'search host=WS-12 user=staff1 | where event!=4663 | sort time | table id time user. Also try stats count by user or top 3 host.'
  const guidance=kql?'Use and between filters, for example and channel == Security.':'Separate filters with spaces, for example channel=Security.'
  const resultNote=error||(!v.executed?'Run the sample first.':results.length+' '+(results.length===1?'record':'records')+' returned.'+(results.length&&!results[0].id?' Keep the id column to check individual records.':''))
  const controls=search?`<details><summary>Syntax and fields</summary><p>${syntax}</p><p>Fields · ${Object.keys(rows[0]).join(', ')}</p></details>
   ${c.r.guided?'<p>Run the sample to find the device and user. '+guidance+' File reads are event 4663. Use != to exclude an event. Run the search again after editing.</p>':''}
   ${select('span','Minutes ending at '+clock(start+180),['1','5','15'],'5')}${input('query','Query',statement)}${btn('run','Run search','next')}<p>${esc(resultNote)}</p>`:
   `<nav>${['All','Security','Application','Forwarded'].map(ch=>btn('channel:'+ch,ch,(v.channel||'All')===ch?'on':'')).join('')}</nav>${input('find','Filter records')}${btn('apply','Apply filter')}`
  let body=controls+table(['Record',...fields],results.map(r=>[r.id?btn('details:'+r.id,r.id,r===active?'on':''):'Group',...fields.map(f=>esc(r[f]))]))
  if(!search||v.active&&results.some(row=>row.id===active.id)){
   body+='<section><h2 id="wkRecord" tabindex="-1">Event details · '+active.id+'</h2><pre>'+esc(JSON.stringify(active,null,2))+'</pre>'+(search?'':toggle(active.id,'Pin '+active.id+' to timeline'))+'</section>'
  }
  const peers=['A1','A2','B2','G02','W01','P003'].filter(k=>k!==id&&Studio.catalog.has(k))
  body+='<h3>Follow this incident</h3><p>Use these records in another lab. Confirm before replacing a different attempt.</p><nav>'+peers.map(k=>btn('follow:'+k,Studio.catalog.get(k).name)).join('')+'</nav>'
  const pins=selected.map(e=>e.id+' '+e.time+' · '+e.detail).join('\n')
  const checks=[[exact(search?results:selected),'Include every required record and exclude other sessions, forwarded copies and file reads outside scope.']]
  let goal='Reconstruct the five Security events for '+user+' on '+host+' from '+startTime+' UTC. Exclude file access. '
  goal+=search?'Return exactly those records, retaining id.':'Inspect each record and pin it to the timeline.'
  if(weekly)goal='Pin the successful sign-in and payroll file read for Session A on '+host+'. Ignore other devices and the backup user.'
  if(guided){
   goal='Find the successful Security sign-in on '+host+' from '+ip+' after '+startTime+'. Pin it and identify the reply direction.'
   body+=select('reply','Reply travels from',[ip+' → '+host,host+' → '+ip])
   checks.push([v.reply===host+' → '+ip,'The receiving host sends the response to the source.'])
  }
  if(project){
   const linked=['G02','W01'].map(k=>c.read(k)).filter(x=>x?.seed===seed)
   body+='<h2>Linked investigations</h2>'+linked.map(x=>'<p>'+x.id+' · '+esc(rows.filter(row=>x.v[row.id]).map(row=>row.id).join(', '))+'</p>').join('')+'<p>Close only approved routine activity. Escalate suspected misuse immediately. Investigate gaps before assigning cause.</p>'
   goal='Investigate the five Security events for '+user+' on '+host+' since '+startTime+'. Pin the chain excluding file reads. Assign the three alerts.'
   body+=['Unapproved account and cleared log','Approved backup service','Missing logs after clearance'].map((s,i)=>select('alert'+i,s,['Escalate','Close','Investigate'])).join('')
   ;['Escalate','Close','Investigate'].forEach((a,i)=>checks.push([v['alert'+i]===a,'Escalate suspicious activity, close verified routine jobs and investigate missing evidence.']))
  }
  if(project){
   body+=c.area('handoff','Handoff · include the host, one pinned ID, owner and next action')
   checks.push([v.handoff?.includes(host)&&selected.some(row=>v.handoff.includes(row.id)),'Reference the host and a pinned record in your handoff.'])
  }
  return {body,goal,checks,beforeCheck,status:search&&v.executed?resultNote:'',tip:'Use the Security channel and match both host and user. Each row has a unique record ID.',why:'The same identity and host link the events. A forwarded copy does not prove a second session.',evidence:search?results.map(e=>e.id).filter(Boolean).join(', '):pins,enter:search?'run':'apply',
   action(a,i){
    if(a==='channel')v.channel=i==='All'?'':i
    if(a==='details')v.active=i
    if(a==='run'){delete v.active;v.executed=v.query??statement;return ''}
   }}
 }
 return {workspace,incident,query,clock}
})()
Studio.add('A1','Windows Event Viewer','Analyst tools',Analyst.workspace)
Studio.add('A2','SPL-style search','Analyst tools',Analyst.workspace)
Studio.add('G02',data[1].lab,'Guided cases',Analyst.workspace)
Studio.add('W01',sprints[0].name,'Weekly labs',Analyst.workspace)
Studio.add('P003',missions[2].name,'Portfolio',Analyst.workspace)
