// Optional browser check. Pass an HTML path to test a packaged build.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[],urls=[]
 p.setDefaultTimeout(4600)
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,220))})
 p.on('pageerror',e=>{errors.push(e.message);console.log('Page error',e.message,e.stack?.slice(0,320))})
 const origin='https://daywatch.invalid/',current=process.argv[2]||path.join(__dirname,'..','index.html')
 const file=current
 await p.route('**/*',route=>{urls.push(route.request().url());return route.fulfill({path:file,contentType:'text/html'})})
 await p.goto(origin)
 const l=a=>p.locator(a),button=a=>l('[data-do="'+a+'"]').first(),hit=a=>button(a).click()
 const launch=()=>l('[data-act="signal"]').first().click()
 const fill=(id,v)=>l('#'+id).fill(v),select=(id,v)=>l('#'+id).selectOption(String(v))
 const latest=()=>p.evaluate(async()=>{await SignalStore.flush();const r=await SignalStore.load((await SignalStore.history())[0].id);return r})
 const snap=async n=>{if(process.env.SNAPSHOT){await p.mouse.move(0,0);await p.screenshot({path:n+'.png'})}}
 await launch();await l('.caseChoice').waitFor();assert.equal(await l('.caseChoice button').count(),14)
 await snap('queue')
 const cases=await p.evaluate(()=>Operations.catalog.map(a=>a.id))
 for(const key of cases){
  await hit('case:'+key);await hit('start')
  const run=await latest();assert.equal(run.template,key)
  const fixture=await p.evaluate(({seed,template})=>{
   const w=SignalWorld.definition(template).generate(seed),m=w.model
   const draft=m.controls.reduce((set,c)=>set.flatMap(x=>c.values.map((_,i)=>x.concat(i))),[[]]).find(x=>Operations.pass(m.check(x,{external:true})))
   return {draft,ids:m.keys.map(k=>w.byKey[k]),host:m.subject,n:m.verdicts.indexOf(m.verdict)}
  },run)
  await hit('collect');await snap(key)
  await hit('tool:2')
  for(const id of fixture.ids)await hit('pin:'+id)
  await hit('side:2');await fill('note','Compare this pair of records.')
  for(const id of fixture.ids)await l('[data-link="note"][value="'+id+'"]').check()
  await hit('claim');await hit('tool:1')
  for(const [i,v] of fixture.draft.entries())await select('op'+i,v)
  await hit('probe:0');await hit('trial');await hit('activate');await hit('tool:3');await hit('validate')
  await hit('side:3');await fill('chat','Live verification passed. Please review the changes.');await hit('send')
  await hit('tool:5');await select('r-host',fixture.host);await select('r-verdict',fixture.n)
  await fill('conclusion','Two sources corroborate the current finding.')
  await fill('impact','The service has been validated.')
  await fill('advice','The duty lead should review the changes.')
  for(const id of fixture.ids)await l('[data-link="report"][value="'+id+'"]').check()
  await hit('preview');assert((await l('dialog[open]').innerText()).includes('Live verification'));await hit('dismiss')
  await hit('finish');await hit('submit')
  const result=await latest();assert.equal(result.receipts[0].score.total,100,JSON.stringify(result.receipts[0].score))
  console.log(key,'submitted and scored')
  await hit('retry')
 }
 await hit('leave');await p.reload();await launch()
 for(const key of cases){await hit('case:'+key);assert.equal(await l('.previous').count(),1)}
 assert.deepEqual(errors,[]);assert(urls.every(u=>u===origin))
 await p.evaluate(async()=>{SignalBackup.validate({format:'driftdeck.investigations.backup.v1',...await SignalStore.snapshot()})})
 console.log('11 browser journeys passed. Histories isolated after reload.')
}finally{await b.close()}})()
