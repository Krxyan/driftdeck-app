// Optional manual regression for a full clone with both historical tags.
// Run from the repository root with a path to the packaged HTML.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const packaged=fs.readFileSync(process.argv[2]||'index.html')
  assert(packaged.equals(fs.readFileSync('index.html')))
  for(const tag of ['v4.7.0-preview.3','v4.8.0']){
   const prev=execFileSync('git',['show',tag+':index.html'],{maxBuffer:5*1024*1024})
   let html=prev
   const page=await browser.newPage()
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.route('**/*',r=>r.fulfill({body:html,contentType:'text/html'}))
   await page.goto('https://daywatch.invalid/')
   const item=await page.evaluate(async()=>{
    await SignalStore.init()
    const world=SignalWorld.unfamiliar(77),run=SignalEngine.make('Guided',77),s=SignalEngine.blank(world)
    SignalEngine.apply(run,world,s,'start')
    SignalEngine.apply(run,world,s,'hint')
    SignalEngine.apply(run,world,s,'pin',{id:world.byKey.a})
    SignalEngine.apply(run,world,s,'report',{key:'cite',value:[world.byKey.a]})
    SignalEngine.apply(run,world,s,'timeout')
    SignalStore.save(run,0)
    const submitted=run.head
    const next=SignalEngine.fork(run,world,submitted)
    SignalEngine.apply(run,world,next,'draft',{key:'note',value:'Recheck the identity event',typing:true})
    SignalStore.save(run,submitted)
    await SignalStore.flush()
    return {id:run.id,first:SignalStore.first}
   })
   const inspect=async()=>page.evaluate(async id=>{
    await SignalStore.init()
    const run=await SignalStore.load(id),w=SignalWorld.unfamiliar(run.seed),s=SignalEngine.replay(run,w)
    return {head:run.head,first:SignalStore.first,pins:s.pins.length,hints:s.hints.length,citations:s.report.cite.length,note:s.draft.note}
   },item.id)
   const before=await inspect()
   assert.equal(before.pins,1);assert.equal(before.citations,1);assert.equal(before.hints,1);assert.equal(before.note,'Recheck the identity event')
   html=packaged
   await page.reload()
   assert.deepEqual(await inspect(),before)
   const recovered=await page.evaluate(async()=>{
    const snapshot=await SignalStore.snapshot(),pass='synthetic-upgrade'
    const encrypted=await SignalBackup.seal(snapshot,pass)
    const archive=await SignalBackup.open(new Blob([encrypted]),pass)
    return archive.runs.size
   })
   assert.equal(recovered,1)
   html=prev
   await page.reload()
   assert.deepEqual(await inspect(),before)
   assert.deepEqual(errors,[])
   await page.close()
   console.log(tag+' → packaged review → '+tag+' · first receipt, pin, citation, hints, branch and draft intact. Encrypted archive validated.')
  }
 }finally{await browser.close()}
})()
