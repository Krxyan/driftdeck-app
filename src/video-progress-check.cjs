// Exercise the bundled app in isolated profiles. Never contact a real video host.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const file=path.resolve(__dirname,'..','index.html')
const legacy='driftdeck.videochecks.1'
const key=core=>'driftdeck.training.'+core+'.1'
const ids={core1:'zODZ0i-Iark',core2:'IhcZqUs1IF8'}

async function profile(browser,width=1440){
 const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'})
 const page=await context.newPage()
 page.setDefaultTimeout(6000)
 const requests=[],errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',route=>{
  const req=route.request()
  if(req.url()==='https://driftdeck.example/')return route.fulfill({path:file,contentType:'text/html'})
  requests.push(req.url())
  return route.fulfill({body:'<p>Mock player</p>',contentType:'text/html'})
 })
 await page.goto('https://driftdeck.example/')
 const click=sel=>page.locator(sel).first().evaluate(el=>el.click())
 const act=name=>click('[data-act="course-'+name+'"]')
 const enter=async core=>{await act('pick:core1');if(core==='core2')await act('pick:core2');await act('unit:0')}
 const read=k=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),k)
 const seed=async items=>{
  await page.evaluate(items=>{for(const [k,v] of Object.entries(items))localStorage.setItem(k,JSON.stringify(v))},items)
  await page.reload()
 }
 const take=right=>page.evaluate(right=>{
  const card=document.querySelector('.tvCard')
  const choose=what=>card.querySelector(what).click()
  choose('[data-tv=skip],[data-tv=retry]')
  for(let i=0;i<3;i++){
   choose('[data-tv-choice="'+(i<right?0:1)+'"]')
   choose('[data-tv=next]')
  }
  return card.innerText
 },right)
 const backup=async()=>{
  const [d]=await Promise.all([page.waitForEvent('download'),act('backup')])
  return JSON.parse(fs.readFileSync(await d.path(),'utf8'))
 }
 const upload=async(obj,valid=true)=>{
  await page.setInputFiles('#courseImport',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))})
  if(valid){await act('apply');return}
  await page.getByText('Invalid file or different exam.',{exact:false}).waitFor()
  assert.equal(await page.locator('[data-act=course-apply]').count(),0)
  await click('[data-act=close]');await act('prefs')
 }
 const close=async()=>{assert.deepEqual(errors,[]);await context.close()}
 return {page,requests,click,act,enter,read,seed,take,backup,upload,close}
}

function asVersion3(old){
 old.version=3
 delete old.videoBest;delete old.videoAnswers;delete old.parts;delete old.exam
 for(const key of ['first','last'])old[key]=old[key].slice(0,old.path==='core1'?102:96)
 return old
}

async function roundTrip(browser,core){
 const id=ids[core],src=await profile(browser)
 await src.enter(core)
 await src.act('notes:0')
 await src.page.fill('#unitNote','Keep this note')
 await src.click('[data-act=close]')
 await src.take(3)
 await src.take(1)
 await src.act('check:0')
 await src.act('prefs')
 const saved=await src.backup()
 assert.deepEqual(saved.videoBest,{[id]:3})
 assert.equal(saved.level[0],1)
 await src.close()
 const dest=await profile(browser,390)
 await dest.enter(core)
 await dest.take(0)
 await dest.act('prefs')
 const before=await dest.read(key(core))
 const other=ids[core==='core1'?'core2':'core1']
 for(const videoBest of [null,[],{[other]:1},{[id]:4},{[id]:1.5},{[id]:'2'},{[id]:-1}]){
  await dest.upload({...saved,videoBest},false)
 }
 await dest.upload({...saved,path:core==='core1'?'core2':'core1'},false)
 await dest.upload({...saved,version:3},false)
 assert.deepEqual(await dest.read(key(core)),before)
 await dest.upload(saved)
 await dest.act('unit:0');await dest.act('step:0')
 assert.match(await dest.page.locator('.tvCard').first().innerText(),/Best 3\/3/)
 assert.equal(await dest.page.locator('.tvHeading').count(),0)
 assert.equal((await dest.read(key(core))).notes[0],'Keep this note')
 // v3 and earlier backups had no video field. Keep local scores when restoring them.
 const old=asVersion3({...saved})
 old.notes[0]='Earlier note'
 await dest.act('prefs');await dest.upload(old)
 const restored=await dest.read(key(core))
 assert.equal(restored.notes[0],'Earlier note')
 assert.deepEqual(restored.videoBest,{[id]:3})
 for(const version of [1,2]){
  const earlier={...old,version}
  delete earlier.runs
  earlier.first=earlier.last=Array(old.level.length*(version===1?5:10)).fill(0)
  await dest.act('prefs');await dest.upload(earlier)
  assert.deepEqual(await dest.read(key(core)),restored)
 }
 await dest.close()
}

async function migrateAndReset(browser){
 const p=await profile(browser)
 await p.enter('core1');await p.act('prefs')
 const old=await p.backup()
 asVersion3(old)
 old.notes[0]='Before migration'
 await p.seed({[key('core1')]:old,[legacy]:{'core1-1.1-0':2,'core1-1.2-0':99,'core2-1.1-0':0,'unknown':3}})
 await p.enter('core1')
 assert.match(await p.page.locator('.tvCard').first().innerText(),/Best 2\/3/)
 await p.take(1)
 await p.act('prefs')
 const migrated=await p.backup()
 assert.deepEqual(migrated.videoBest,{[ids.core1]:2})
 assert.equal(migrated.notes[0],'Before migration')
 assert.equal((await p.read(legacy))['core2-1.1-0'],0)
 await p.act('reset');await p.act('apply');await p.act('unit:0')
 assert.doesNotMatch(await p.page.locator('.tvCard').first().innerText(),/Best|Results/)
 assert.deepEqual((await p.read(key('core1'))).videoBest,{})
 assert.equal((await p.read(legacy))?.['core1-1.1-0'],undefined)
 // Even if an older client leaves a stale key behind, a reset is final.
 await p.seed({[legacy]:{'core1-1.1-0':3,'core2-1.1-0':0}})
 await p.enter('core2')
 assert.match(await p.page.locator('.tvCard').first().innerText(),/Best 0\/3/)
 await p.take(3)
 await p.page.reload();await p.enter('core1')
 assert.doesNotMatch(await p.page.locator('.tvCard').first().innerText(),/Best|Results/)
 assert.deepEqual((await p.read(key('core2'))).videoBest,{[ids.core2]:3})
 await p.close()
}

async function upgradeConflict(browser){
 const p=await profile(browser)
 const initial={'core1-1.1-0':1,'core2-1.1-0':2}
 await p.seed({[legacy]:initial})
 await p.enter('core1')
 // The earlier build writes only the shared video key.
 const tab=await p.page.context().newPage()
 await tab.route('**/*',r=>r.fulfill({body:'<html></html>',contentType:'text/html'}))
 await tab.goto('https://driftdeck.example/')
 await tab.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[legacy,{...initial,'core1-1.1-0':3}])
 await tab.close()
 await p.act('notes:0');await p.page.fill('#unitNote','Keep the newer result')
 const record=await p.read(key('core1'))
 assert.deepEqual(record.videoBest,{[ids.core1]:3})
 assert.deepEqual(await p.read(legacy),{'core2-1.1-0':2})
 await p.page.reload();await p.enter('core1')
 assert.match(await p.page.locator('.tvCard').first().innerText(),/Best 3\/3/)
 // A damaged course record must not discard intact legacy scores on restore.
 const old=asVersion3({...record})
 await p.seed({[key('core1')]:{damaged:true},[legacy]:initial})
 await p.enter('core1');await p.act('prefs');await p.upload(old)
 assert.deepEqual((await p.read(key('core1'))).videoBest,{[ids.core1]:1})
 assert.deepEqual(await p.read(legacy),{'core2-1.1-0':2})
 await p.close()
}

async function storageFailure(browser){
 const p=await profile(browser,390)
 await p.enter('core1')
 await p.page.evaluate(k=>{
  const set=Storage.prototype.setItem
  window.restoreStorage=()=>{Storage.prototype.setItem=set}
  Storage.prototype.setItem=function(name,value){
   if(name===k)throw new DOMException('Storage full','QuotaExceededError')
   return set.call(this,name,value)
  }
 },key('core1'))
 await p.click('[data-tv=play]')
 const frame=await p.page.locator('iframe').elementHandle()
 await p.act('notes:0')
 await p.page.fill('#unitNote','Recover this note')
 assert.match(await p.page.innerText('#noteStatus'),/memory only/)
 assert.equal((await p.backup()).notes[0],'Recover this note')
 await p.click('[data-act=close]')
 assert.match(await p.page.innerText('main > .alert44'),/memory only/)
 assert.equal(await frame.evaluate(el=>el.isConnected),true)
 const result=await p.take(3)
 assert.equal(await p.page.locator('.tvCard .primary').count(),1)
 assert.doesNotMatch(result,/is saved on this device/)
 assert.match(result,/Retry save/)
 assert.equal(await p.read(key('core1')),null)
 assert.equal(await p.page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
 assert.deepEqual((await p.backup()).videoBest,{[ids.core1]:3})
 await p.act('check:0')
 assert.match(await p.page.textContent('#unitCheck .courseFeedback'),/not saved/)
 assert.equal(await p.page.locator('.courseSteps button').nth(1).isDisabled(),true)
 await p.act('prefs')
 await p.act('reset');await p.act('apply')
 assert.match(await p.page.innerText('#courseMessage'),/No data was replaced/)
 await p.click('[data-act=close]')
 await p.take(1)
 await p.page.evaluate(()=>window.restoreStorage())
 await p.click('[data-tv=save]')
 assert.match(await p.page.locator('.tvCard').first().innerText(),/is saved on this device/)
 assert.equal(await p.page.locator('main > .alert44').count(),0)
 assert.deepEqual((await p.read(key('core1'))).videoBest,{[ids.core1]:3})
 assert.equal((await p.read(key('core1'))).notes[0],'Recover this note')
 await p.act('check:0')
 assert.equal((await p.read(key('core1'))).level[0],1)
 await p.close()
}

async function concurrentWrite(browser){
 const p=await profile(browser)
 await p.enter('core2')
 await p.take(1)
 const other=await p.read(key('core2'))
 other.notes[0]='Edits in another tab'
 await p.page.evaluate(([k,r])=>localStorage.setItem(k,JSON.stringify(r)),[key('core2'),other])
 assert.match(await p.take(3),/Retry save/)
 await p.click('[data-tv=save]')
 assert.deepEqual(await p.read(key('core2')),other)
 assert.deepEqual((await p.backup()).videoBest,{[ids.core2]:3})
 await p.close()
}

async function playback(browser){
 const p=await profile(browser)
 await p.enter('core2')
 assert.deepEqual(p.requests,[])
 await p.click('[data-tv=play]')
 const frame=await p.page.locator('.tvCard iframe').elementHandle()
 await p.page.frameLocator('.tvCard iframe').getByText('Mock player').waitFor()
 // Leave a different video quiz open to check focus and screen reader announcements.
 await p.click('.tvCard:not(.open) [data-tv=skip]')
 await p.click('[data-tv-choice="0"]')
 await p.act('check:1')
 assert.match(await p.page.textContent('#studyStatus'),/^Incorrect\./)
 await p.act('check:0')
 assert.match(await p.page.textContent('#studyStatus'),/^Correct\./)
 assert.equal(await p.page.evaluate(()=>document.activeElement.dataset.act),'course-step:1')
 await p.act('notes:0')
 await p.page.fill('#unitNote','Notes during a video')
 await p.click('[data-act=close]')
 assert.equal(await frame.evaluate(el=>el.isConnected),true)
 assert.equal(p.requests.length,1)
 await p.click('[data-tv=play]')
 assert.equal(await p.page.locator('iframe').count(),1)
 assert.equal(await frame.evaluate(el=>el.isConnected),false)
 await p.page.frameLocator('iframe').getByText('Mock player').waitFor()
 await p.act('home');await p.act('unit:0');await p.act('step:0')
 assert.equal(await p.page.locator('iframe').count(),0)
 assert.equal(p.requests.length,2)
 await p.take(3)
 await p.page.context().setOffline(true)
 await p.click('[data-tv=rewatch]')
 assert.match(await p.page.locator('.tvNote').first().innerText(),/internet connection/)
 assert.equal(await p.page.locator('iframe').count(),0)
 await p.close()
}

;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  for(const core of Object.keys(ids))await roundTrip(browser,core)
  await migrateAndReset(browser)
  await upgradeConflict(browser)
  await storageFailure(browser)
  await concurrentWrite(browser)
  await playback(browser)
  console.log('Both A+ cores: video backup, validation, legacy migration, scoped reset, retry, checkpoint focus and player continuity passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
