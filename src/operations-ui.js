const OpsDesk=(()=>{
 const O=Operations,{b,icon,press,dis,opt,meter}=SignalKit
 const keyIcon=['FileSearch','SlidersHorizontal','BookOpen','ShieldCheck','SquareTerminal','FileText']
 const badge=(w,s)=>meter('Activity','Service',O.pass(s.ops.verified)?'Verified':s.ops.changes.length?'Changed':'Open',!O.safe(w,s))
 const request=(w,s)=>s.external?b('view:'+w.byKey.ref,'View reference','subtle'):b('collect',w.model.request+' · '+w.model.cost+'s','subtle')
 function panel(w,s,pin,guide){
  const m=w.model,p=s.ops
  const link=x=>`<div class="row spread">${b('view:'+x.id,x.id+' · '+x.source,'text')}<code>${w.stamp(x.d)}</code>${pin(x.id)}</div>`
  const card=x=>`<article class="opsRecord" draggable="true" data-ev="${x.id}">${link(x)}<strong>${x.host} · ${x.summary}</strong>${x.raw===x.summary?'':'<p>'+escapeText(x.raw)+'</p>'}</article>`
  const data=m.records.filter(x=>!x.gate||s.external)
  const ref=w.byId[w.byKey.ref]
  const intro=`<div class="row spread"><h2>${w.tools[s.tool]}</h2>${request(w,s)}</div><p>${m.ticket||m.minute+' UTC · Contact timeline'} · ${w.tag}</p>`
  const context=s.external&&!data.includes(ref)?card(ref):''
  const controls=m.controls.map((x,i)=>`<label>${x.label}<select id="op${i}" data-setting="${i}">${opt(x.values,p.draft[i])}</select><small>Live · ${x.values[p.live[i]]}</small></label>`).join('')
  function timeline(){
   return `<div class="opsChart">${m.sources.map(host=>`<div><span>${host}</span><div class="opsLine">${data.filter(a=>a.host===host).map(a=>b('view:'+a.id,':'+w.stamp(a.d).slice(-2),'tick','title="'+a.id+' · '+host+'" data-sec="'+(a.d+60)+'"')).join('')}</div></div>`).join('')}<div><span>Seconds</span><div class="row spread"><small>00</small><small>20</small><small>40</small><small>60</small></div></div></div>`
  }
  function source(){
   const records=data.map(card).join('')
   if(m.family==='decoy')return timeline()+'<div class="opsCards">'+records+'</div>'
   if(m.family==='access')return `<div class="opsChat">${data.map(a=>`<article data-ev="${a.id}" draggable="true"><div>${a.host} · ${a.summary}</div><blockquote>${a.raw}</blockquote>${link(a)}</article>`).join('')}</div>`
   if(m.family==='night')return `<div class="opsCards">${[...new Set(data.map(x=>x.host))].map(name=>'<section><h3>'+name+'</h3>'+data.filter(x=>x.host===name).map(card).join('')+'</section>').join('')}</div>`
   if(m.family==='agent')return `<div class="opsCards">${['Reviews','Requests'].map((name,i)=>'<section><h3>'+name+'</h3>'+data.filter(x=>(x.source==='Agent')===!!i).map(card).join('')+'</section>').join('')}</div>`
   if(m.family==='feed')return `<div class="opsFlow">${['Identity','Endpoint','Collector','Queue'].map(src=>`<div>${src}<strong>${data.filter(x=>x.source===src).length}</strong></div>`).join('')}</div>${records}`
   return `<div class="opsCards">${records}</div>`
  }
  function results(list){
   if(!list)return '<p>No current results.</p>'
   const stats=m.family==='scan'?'<p>'+list.filter(a=>a[1]==='Flag').length+' flagged · '+list.filter(a=>a[1]==='Flag'&&!a[2]).length+' false alarms · '+list.filter(a=>a[1]==='Pass'&&!a[2]).length+' missed</p>':''
   return stats+list.map(([label,value,ok])=>`<div class="listRow"><b>${escapeText(label)}</b><span>${escapeText(value)}</span><span>${ok?'Pass':'Review'}</span></div>`).join('')
  }
  const verify=`<div class="row spread"><h3>Active settings</h3>${b('validate','Check live · 15s','primary')}</div><pre class="inset">${escapeText(O.describe(w,p.live))}</pre>${results(p.verified)}
   <h3>Change log</h3>${p.changes.map((a,i)=>`<div class="inset"><div class="row spread">${w.stamp(a.at)} · ${a.method}${b('restore:'+i,'Roll back · 12s','text',dis(O.equal(p.live,a.before)))}</div><pre>${escapeText(O.describe(w,a.after))}</pre></div>`).reverse().join('')||'<p>No changes applied.</p>'}`
  const experiment=`<div class="inset"><h3>${({decoy:'Trace a contact',night:'Find session activity',feed:'Send a test event',access:'Try a support question',scan:'Inspect one response',agent:'Simulate one request'})[m.family]}</h3>
   <div class="row">${m.probes.map((name,i)=>b('probe:'+i,name,p.sample?.label===name?'active':'subtle',press(p.sample?.label===name))).join('')}</div>
   <pre role="status">${p.sample?escapeText(p.sample.label+' → '+p.sample.output):'Draft only · 6s per test'}</pre></div>`
  const edit=`${guide('Run a draft test before applying changes. Check the live result in Validation.')}<div class="opsCards">${controls}</div>
    <div class="row">${b('trial',m.run+' · 15s','primary')}${b('activate','Apply draft · 20s','subtle',dis(O.equal(p.draft,p.live)))}${b('tool:3','Validation →','text')}</div>
    <h3>Draft results</h3>${results(p.trial)}${experiment}`
  return `<div class="pad ops">${intro}${s.tool===3?verify:s.tool===1?edit+(s.external?card(ref):''):context+source()}</div>`
 }
 function truth(w,s){
  const m=w.model
  return `<div class="inset"><h3>What happened</h3><p>${m.finding} ${m.reason}</p>${m.keys.map(k=>w.byId[w.byKey[k]]).sort((a,b)=>a.d-b.d).map(a=>`<div class="listRow"><code>${w.stamp(a.d)} · ${a.id}</code><b>${a.host}</b><span>${escapeText(a.raw)}</span></div>`).join('')}<h3>Final service state</h3><pre>${escapeText(O.show(m.check(s.ops.live,s)))}</pre></div>`
 }
 return {panel,truth,request,badge,keyIcon}
})()
