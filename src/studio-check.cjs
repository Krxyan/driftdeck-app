const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
 const page=await browser.newPage({reducedMotion:'reduce'}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(5000)
 await page.route('**/*',route=>route.fulfill({path:path.resolve(__dirname,'../index.html'),contentType:'text/html'}))
 await page.goto('https://daywatch.invalid/')
 const click=a=>page.locator('#wk [data-job="'+a+'"]').first().click()
 const enter=()=>page.locator('[data-studio=""]').first().click()
 await enter();await click('open:A1')
 const incident=await page.evaluate(()=>Analyst.incident(Studio.read('A1').seed))
 await click('grade')
 for(const id of incident.target){
  await click('details:'+id)
  await page.locator('[data-k="'+id+'"]').check()
 }
 await click('grade')
 assert.equal(await page.evaluate(()=>Studio.read('A1').last),100)
 await click('replay:0')
 await click('replay:1')
 assert(await page.locator('#wk fieldset[disabled]').count())
 await click('back')
 await click('follow:A2')
 assert.equal(await page.evaluate(()=>Studio.read('A2').seed===Studio.read('A1').seed),true)
 await page.fill('#wk [data-k=query]','search *');await click('run');await click('grade')
 assert.equal(await page.evaluate(()=>Studio.read('A2').first),0)
 await page.fill('#wk [data-k=query]',`search host=${incident.host} user=${incident.user} channel=Security | where event!=4663 | sort time | table id time`)
 await click('run');await click('grade')
 assert.equal(await page.evaluate(()=>Studio.read('A2').last),100)
 await page.evaluate(()=>{
  for(let seed=1;seed<=100;seed++){
   const {rows,target,user,host,start}=Analyst.incident(seed)
   const query='search user='+user+' host='+host+' channel=Security event!=4663 | table time id'
   const result=Analyst.query(query,rows.filter(x=>x.time>=Analyst.clock(start)))
   if(result.map(x=>x.id).join()!==target.join())throw Error('Query mismatch')
  }
 })
 for(const code of ['G02','W01','P003']){
  await click('follow:'+code)
  const ids=code==='G02'?[incident.target[1]]:code==='W01'?[incident.target[1],incident.read]:incident.target
  for(const id of ids){
   await click('details:'+id)
   await page.locator('[data-k="'+id+'"]').check()
  }
  if(code==='G02')await page.selectOption('[data-k=reply]',incident.host+' → '+incident.ip)
  if(code==='P003'){
   for(const [i,x] of ['Escalate','Close','Investigate'].entries())await page.selectOption('[data-k=alert'+i+']',x)
   await page.fill('[data-k=decision]','Account creation followed the unknown login.')
   await page.fill('[data-k=handoff]',incident.host+' '+ids[0]+' lead must review activity')
  }
  await click('grade')
  assert.equal(await page.evaluate(k=>Studio.read(k).last,code),100)
 }
 await page.evaluate(()=>{
  for(const [key] of Studio.catalog){
   for(let seed=1;seed<=8;seed++){
    const m=Studio.model(Studio.fresh(key,seed))
    if(!m.goal||!m.body||key!=='SHIFT'&&(!m.checks?.length||m.checks.every(x=>x[0])))throw Error('Invalid initial model '+key)
   }
  }
 })
 await click('generate')
 assert((await page.inputValue('[data-k=report]')).includes(incident.target[0]))
 await page.locator('[data-k=review]').check()
 for(const ext of ['md','pdf']){
  const [file]=await Promise.all([page.waitForEvent('download'),click('export:'+ext)])
  assert.equal(file.suggestedFilename(),'Driftdeck-P003.'+ext)
  const text=require('node:fs').readFileSync(await file.path()).toString()
  assert(text.includes(incident.target[0]))
  if(ext==='pdf')assert(text.startsWith('%PDF'))
 }
 await click('home');await click('group:Weekly labs');await click('open:W03')
 await click('hash')
 await page.waitForFunction(()=>Studio.read('W03').v.manifest?.length===64)
 const index=await page.evaluate(()=>{const v=Studio.read('W03').v;return [0,1,2].find(i=>v['digest'+i]===v.manifest)+1})
 await page.selectOption('[data-k=copy]',String(index));await click('grade')
 assert.equal(await page.evaluate(()=>Studio.read('W03').last),100)
 await page.evaluate(()=>{
  const builds=new Set()
  for(let seed=0;seed<100;seed++){
   const r=Studio.fresh('C103',seed),c=Studio.model(r)
   const [socket,ram,disk,load,heat]=c.goal.match(/(AM4|AM5|LGA1700) \/ (DDR[45]) · (SATA|NVMe) only. Peak (\d+) W, heat (\d+) W/).slice(1)
   const ids=[['AM4','AM5','LGA1700'].indexOf(socket),ram==='DDR4'?3:4,disk==='SATA'?5:6,7+[400,500,600,750].findIndex(x=>x>=load*1.2),11+[75,125,160].findIndex(x=>x>=+heat)]
   ids.forEach(x=>c.action('fit',x))
   c.action('post')
   if(!Studio.model(r).checks.every(x=>x[0]))throw Error('Invalid build')
   builds.add(ids.join())
  }
  if(builds.size<20)throw Error('Low variation')
 })
 await page.evaluate(()=>{
  for(let seed=0;seed<30;seed++){
   const {host,user,rows,target}=Analyst.incident(seed)
   const hits=Analyst.query('Events | where time >= ago(5m) | where host == '+host+' and user == '+user+' and event != 4663 | order by time asc | project id',rows,true)
   if(hits.map(x=>x.id).join()!==target.join())throw Error('KQL mismatch')
   const v={}
   Toolkit.terminal(v,seed,'cat /logs/changes.log | grep changed')
   Toolkit.terminal(v,seed,'chmod 600 /docs/report-'+(10+seed%80)+'.txt')
   Toolkit.terminal(v,seed,'ls /docs')
   if(!v.verified||!v.found)throw Error('Permission check failed')
  }
 })
 await page.evaluate(()=>{
  for(let seed=1;seed<=100;seed++){
   const v={begin:1000},cases=DutyShift.schedule(seed)
   const end=1501000
   for(const t of cases){
    v['ask'+t.i]=t.at
    v['resolve'+t.i]={time:t.at+45,act:t.urgent?'escalate':'close'}
   }
   const perfect=DutyShift.state(seed,v,end)
   if(perfect.avg!==45||perfect.correct!==14||perfect.unanswered)throw Error('Shift scoring')
   delete v.resolve0
   v.resolve1.act='escalate'
   const after=DutyShift.state(seed,v,end)
   if(after.missed!==1||after.falseAlarms!==1||after.unanswered!==1)throw Error('Missed incident')
  }
 })
 await click('home');await click('group:Analyst tools');await click('open:SHIFT');await click('begin')
 await click('request:0')
 await page.reload();await enter();await click('open:SHIFT')
 assert.equal(await page.evaluate(()=>Studio.read('SHIFT').v.ask0!=null),true)
 await page.evaluate(()=>{const t=Date.now();Date.now=()=>t+1501000})
 await page.getByText(/End of shift/).waitFor()
 await click('home');await click('group:Network+');await click('open:N02')
 const vlan=await page.evaluate(()=>String(10+SignalWorld.seedSource(Studio.read('N02').seed)(60)))
 for(const k of ['access','allowed','link'])await page.selectOption('[data-k='+k+']',k==='link'?'Trunk':vlan)
 for(let n=0;n<4;n++){await click('cable:'+n);await click('cable:'+(n+1))}
 await click('ping');await click('traceroute');await click('grade')
 assert.equal(await page.evaluate(()=>Studio.read('N02').last),100)
 await click('cable:4');await click('cable:5');await click('grade')
 assert(await page.evaluate(()=>Studio.read('N02').last<100))
 await click('home');await click('files')
 const pass='fictional-private-key'
 await page.fill('#wkPass',pass);await page.fill('#wkRepeat',pass)
 const [file]=await Promise.all([page.waitForEvent('download'),click('seal')])
 const buffer=require('node:fs').readFileSync(await file.path())
 assert(!buffer.includes('Account creation'))
 await page.locator('#wkFile').setInputFiles({name:'practice.json',mimeType:'application/json',buffer})
 await page.fill('#wkKey',pass)
 await click('unlock')
 await page.getByText('Private practice',{exact:true}).waitFor()
 await click('group:Analyst tools');await click('open:A1')
 await page.fill('[data-k=memo]','private test note')
 assert.equal(await page.evaluate(()=>Studio.read('A1').v.memo),'private test note')
 await click('exit');await click('exitNow')
 await page.waitForFunction(()=>!document.querySelector('#wk'))
 assert.equal(await page.evaluate(()=>Studio.read('A1').v.memo),undefined)
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:850})
  const issues=await page.evaluate(async()=>{
   const bad=[]
   if(Studio.catalog.size!==124)throw Error('Activity inventory mismatch')
   for(const [id] of Studio.catalog){
    Studio.launch(id)
    const el=document.querySelector('#wk'),main=el.querySelector('main')
    if(main.scrollWidth>main.clientWidth+1||el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)bad.push(id)
    for(const field of el.querySelectorAll('input,select,textarea')){
     if(!field.labels.length&&!field.getAttribute('aria-label'))bad.push(id+' missing input label')
    }
    const close=new Promise(resolve=>el.addEventListener('close',resolve,{once:true}))
    el.close();await close
   }
   return bad
  })
  assert.deepEqual(issues,[])
  console.log('124 initial workspace layouts and input labels passed at '+width)
 }
 assert.deepEqual(errors,[])
 console.log('Practice labs passed · linked G02/W01/P003, SPL, KQL, virtual files, SHA-256, PC builds, exports, shift and private file round trip')
 }finally{await browser.close()}
})()
