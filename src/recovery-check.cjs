// Cross-profile recovery with real IndexedDB, Web Crypto and file controls.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const errors=[],pass='sample-phrase-for-testing'
  async function profile(width){
   const context=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce'})
   const page=await context.newPage()
   page.setDefaultTimeout(8000)
   page.on('pageerror',e=>errors.push(e.message))
   await page.route('**/*',r=>r.fulfill({path:path.join(__dirname,'..','index.html'),contentType:'text/html'}))
   await page.goto('https://daywatch.invalid/')
   await page.locator('[data-act="signal"]').first().click()
   await page.locator('.caseChoice').waitFor()
   return page
  }
  const button=(p,a)=>p.locator('[data-do="'+a+'"]').first()
  const launch=async p=>{
   await p.reload()
   await p.locator('[data-act="signal"]').first().click()
   await p.locator('.caseChoice').waitFor()
  }
  const snapshot=p=>p.evaluate(async()=>JSON.parse(JSON.stringify(await SignalStore.snapshot())))
  const src=await profile(1440)
  await src.evaluate(async()=>{
   const E=SignalEngine
   for(const [i,item] of SignalWorld.catalog().entries()){
    const w=item.generate(123+i),run=E.make(i?'Exam':'Guided',123+i,Date.now()+i,item.id)
    let s=E.blank(w)
    E.apply(run,w,s,'start')
    if(!i){
     E.apply(run,w,s,'pin',{id:w.byKey.a})
     E.apply(run,w,s,'hint')
     E.apply(run,w,s,'report',{key:'cite',value:[w.byKey.a]})
     E.apply(run,w,s,'timeout')
     SignalStore.save(run,0)
     const prior=run.head
     s=E.fork(run,w,prior)
     E.apply(run,w,s,'draft',{key:'note',value:'A private draft <b>untrusted</b>',typing:true})
     SignalStore.save(run,prior)
    }else{
     if(i%2)E.apply(run,w,s,'timeout')
     SignalStore.save(run,0)
    }
   }
   await SignalStore.flush()
  })
  await launch(src)
  const original=await snapshot(src)
  assert.equal(original.attempts.length,14)
  const invalid=await src.evaluate(async()=>{
   const original=await SignalStore.snapshot()
   const tests=[a=>a.first[0].score.total++,a=>a.attempts[0].events.at(-1).parent=8000,
    a=>a.attempts.push(a.attempts[0]),a=>a.attempts[0].template='invalid',
    a=>a.attempts[0].events.at(-1).data.key='__proto__',a=>a.latest=[]]
   return tests.map(change=>{
    const obj={format:'driftdeck.investigations.backup.v1',...structuredClone(original)}
    change(obj)
    try{SignalBackup.validate(obj);return false}catch{return true}
   })
  })
  assert(invalid.every(Boolean))
  await button(src,'backupCases').click()
  await src.fill('#backupPass',pass)
  await src.fill('#repeatPass',pass)
  const [dl]=await Promise.all([src.waitForEvent('download'),button(src,'archive').click()])
  assert.equal(dl.suggestedFilename(),'Driftdeck-investigation-backup.json')
  const buffer=fs.readFileSync(await dl.path())
  assert(!buffer.includes('private draft')&&!buffer.includes(pass))
  const target=await profile(390)
  const preview=async (p,password=pass,content=buffer)=>{
   await button(p,'recoverCases').click()
   await p.locator('#caseFile').setInputFiles({name:'saved.json',mimeType:'application/json',buffer:content})
   await p.fill('#backupPass',password)
   await button(p,'archive').click()
  }
  const bad=JSON.parse(buffer)
  bad.data=(bad.data[0]==='a'?'b':'a')+bad.data.slice(1)
  for(const [phrase,content] of [['incorrect-key-test',buffer],[pass,Buffer.from(JSON.stringify(bad))],[pass,Buffer.from('{"run":{}}')]]){
   await preview(target,phrase,content)
   await target.getByText(/Cannot open this backup/).waitFor()
   await target.keyboard.press('Escape')
  }
  await preview(target)
  await button(target,'importCases').waitFor()
  await button(target,'dismiss').click()
  assert.equal((await snapshot(target)).attempts.length,0)
  // Inject an interrupted IDB transaction after the first attempted write.
  await target.evaluate(()=>{
   const add=IDBObjectStore.prototype.add
   IDBObjectStore.prototype.add=function(...args){
    IDBObjectStore.prototype.add=add
    const r=add.apply(this,args)
    this.transaction.abort()
    return r
   }
  })
  await preview(target)
  await button(target,'importCases').click()
  await target.getByText(/Restore failed/).waitFor()
  assert.equal((await snapshot(target)).attempts.length,0)
  await button(target,'dismiss').click()
  await preview(target)
  await button(target,'importCases').click()
  await target.locator('.previous').first().waitFor()
  await launch(target)
  assert.deepEqual(await snapshot(target),original)
  await preview(target)
  await button(target,'importCases').waitFor()
  assert(await button(target,'importCases').isDisabled())
  await target.keyboard.press('Escape')
  await target.locator('.previous').first().click()
  await button(target,'side:2').click()
  assert.equal(await target.inputValue('#note'),'A private draft <b>untrusted</b>')
  await button(target,'leave').click()
  await launch(target)
  const changed=await snapshot(target)
  await preview(target)
  await target.getByText(/saved attempt differs/).waitFor()
  assert.deepEqual(await snapshot(target),changed)
  // Preserve the destination's own first/latest receipts and all course keys.
  const merge=await profile(1280)
  const course=await merge.evaluate(async()=>{
   const w=SignalWorld.unfamiliar(777),r=SignalEngine.make('Exam',777,Date.now()-1600000),s=SignalEngine.blank(w)
   SignalEngine.apply(r,w,s,'start')
   SignalEngine.apply(r,w,s,'timeout')
   SignalStore.save(r,0)
   await SignalStore.flush()
   return {...localStorage}
  })
  const local=await snapshot(merge)
  await preview(merge)
  await button(merge,'importCases').click()
  await merge.locator('dialog[aria-labelledby=dlgName]').waitFor({state:'hidden'})
  const combined=await snapshot(merge)
  assert.equal(combined.attempts.length,15)
  for(const key of ['first','latest'])assert.deepEqual(combined[key].find(v=>v.seed===777),local[key][0])
  assert.deepEqual(await merge.evaluate(()=>({...localStorage})),course)

  // Another window changes a matching attempt between preview and commit.
  const concurrent=await profile(1280)
  await preview(concurrent)
  await button(concurrent,'importCases').waitFor()
  const other=await concurrent.context().newPage()
  await other.route('**/*',r=>r.fulfill({path:path.join(__dirname,'..','index.html'),contentType:'text/html'}))
  await other.goto('https://daywatch.invalid/')
  await other.evaluate(async raw=>{
   await SignalStore.init()
   const w=SignalWorld.unfamiliar(raw.seed)
   const s=SignalEngine.replay(raw,w)
   SignalEngine.apply(raw,w,s,'draft',{key:'note',value:'Newer work',typing:true})
   SignalStore.save(raw,0)
   await SignalStore.flush()
  },original.attempts.find(r=>r.seed===123))
  const newer=await snapshot(other)
  assert.equal(newer.attempts.length,1)
  await button(concurrent,'importCases').click()
  await concurrent.getByText(/History changed/).waitFor()
  assert.deepEqual(await snapshot(concurrent),newer)
  await button(merge,'clearPreview').click()
  await button(merge,'dismiss').click()
  assert.deepEqual(await snapshot(merge),combined)
  await button(merge,'clearPreview').click()
  await button(merge,'deleteHistory').click()
  await merge.locator('dialog[aria-labelledby=dlgName]').waitFor({state:'hidden'})
  const remaining=await snapshot(merge)
  assert.equal(remaining.attempts.length,13)
  assert(!remaining.first.some(v=>v.seed===777))
  assert.deepEqual(remaining.attempts,combined.attempts.filter(r=>r.seed!==777&&r.seed!==123))
  assert.deepEqual(errors,[])
  console.log('Encrypted recovery passed · 14 templates, branches, scores, invalid files, cancel, interrupted writes, conflicts, duplicates, reload, score preservation and concurrent edits')
 }finally{await browser.close()}
})()
