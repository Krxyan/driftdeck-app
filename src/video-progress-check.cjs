// Video-check scores from earlier versions keep their credit, travel in backups, and never
// return after a reset. A playing video survives notes and settings. No real video host is used.
const {open,run,key}=require('../scripts/aplus-fixture.cjs'),assert=require('node:assert/strict')
const legacy='driftdeck.videochecks.1'
const ids={core1:'zODZ0i-Iark',core2:'IhcZqUs1IF8'}
async function profile(browser,core='core1',width=1440){
 const t=await open(browser,{core,width,url:'https://driftdeck.example/'})
 await t.p.route('https://www.youtube-nocookie.com/**',r=>r.fulfill({body:'<p>Mock player</p>',contentType:'text/html'}))
 t.put=async items=>{
  await t.p.evaluate(items=>{for(const [k,v] of Object.entries(items))localStorage.setItem(k,JSON.stringify(v))},items)
  await t.p.reload();await t.enter()
 }
 t.raw=k=>t.p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k)
 t.state=async id=>{await t.act('nav:course');return t.p.locator('[data-act="course-lesson:'+id+'"] .apState').innerText()}
 t.settings=()=>t.act('prefs')
 return t
}
// Version 3 had no video scores, answers, parts or exam, and a smaller bank.
function asVersion3(old){
 old=structuredClone(old);old.version=3
 for(const k of ['videoBest','videoAnswers','parts','exam','attempts','recent','review','lessons','check','at'])delete old[k]
 for(const k of ['first','last'])old[k]=old[k].slice(0,old.path==='core1'?102:96)
 old.draft=null
 return old
}
async function roundTrip(browser,core){
 const id=ids[core],src=await profile(browser,core)
 await src.enter();await src.press('.apNext .primary')
 await src.act('notes:0');await src.p.fill('#unitNote','Keep this note');await src.press('[data-act=close]')
 await src.act('ask:'+id);await src.finish(4)
 const first=await src.read();first.videoBest={[id]:3};await src.put({[key(core)]:first})
 await src.settings()
 const saved=(await src.save('backup')).data
 assert.deepEqual(saved.lessons,{[id]:[4,4,4,1]});assert.deepEqual(saved.videoBest,{[id]:3})
 await src.close()
 const dest=await profile(browser,core,390)
 await dest.enter();await dest.press('.apNext .primary');await dest.settings()
 const before=await dest.read(),other=ids[core==='core1'?'core2':'core1']
 const refuse=async obj=>{
  await dest.upload(obj);await dest.p.getByText('Invalid file or different exam.',{exact:false}).waitFor()
  assert.equal(await dest.p.locator('[data-act=course-apply]').count(),0)
  await dest.press('[data-act=close]');await dest.settings()
 }
 for(const videoBest of [null,[],{[other]:1},{[id]:4},{[id]:1.5},{[id]:'2'},{[id]:-1}])await refuse({...saved,videoBest})
 await refuse({...saved,path:core==='core1'?'core2':'core1'})
 await refuse({...saved,version:3});await refuse({...saved,version:11})
 assert.deepEqual(await dest.read(),before)
 await dest.upload(saved);await dest.act('apply')
 assert.equal(await dest.state(id),'Completed')
 assert.equal((await dest.read()).notes[0],'Keep this note')
 // Backups older than video scores keep the scores already on this device.
 const old=asVersion3(saved);old.notes[0]='Earlier note'
 await dest.settings();await dest.upload(old);await dest.act('apply')
 const restored=await dest.read()
 assert.equal(restored.notes[0],'Earlier note');assert.deepEqual(restored.videoBest,{[id]:3})
 assert.equal(await dest.state(id),'Completed','Full marks on the old check still count')
 for(const version of [1,2]){
  const earlier={...old,version};delete earlier.runs
  earlier.first=earlier.last=Array(old.level.length*(version===1?5:10)).fill(0)
  await dest.settings();await dest.upload(earlier);await dest.act('apply')
  assert.deepEqual(await dest.read(),restored)
 }
 await dest.close()
}
async function migrateAndReset(browser){
 const p=await profile(browser);await p.enter();await p.press('.apNext .primary')
 const old=asVersion3(await p.read());old.notes[0]='Before migration'
 await p.put({[key('core1')]:old,[legacy]:{'core1-1.1-0':3,'core1-1.2-0':99,'core2-1.1-0':0,'unknown':3}})
 assert.equal(await p.state(ids.core1),'Completed')
 await p.press('[data-act="course-lesson:'+ids.core1+'"]');await p.act('ask:'+ids.core1);await p.finish(0)
 const now=await p.read()
 assert.deepEqual(now.videoBest,{[ids.core1]:3});assert.equal(now.notes[0],'Before migration')
 assert.match(await p.p.innerText('main'),/stays completed/)
 assert.equal((await p.raw(legacy))['core2-1.1-0'],0)
 await p.settings();await p.act('reset');await p.act('apply')
 assert.notEqual(await p.state(ids.core1),'Completed')
 assert.deepEqual((await p.read()).videoBest,{});assert.equal((await p.raw(legacy))?.['core1-1.1-0'],undefined)
 // Even if an older copy leaves a stale key behind, a reset is final.
 await p.put({[legacy]:{'core1-1.1-0':3,'core2-1.1-0':3}})
 assert.notEqual(await p.state(ids.core1),'Completed')
 await p.act('pick:core2');assert.equal(await p.state(ids.core2),'Completed')
 await p.close()
}
async function upgradeConflict(browser){
 const p=await profile(browser),initial={'core1-1.1-0':1,'core2-1.1-0':2}
 await p.p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[legacy,initial]);await p.p.reload()
 await p.enter()
 // An older tab writes only the shared video key while this one is open.
 await p.p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[legacy,{...initial,'core1-1.1-0':3}])
 await p.press('.apNext .primary')
 const record=await p.read()
 assert.deepEqual(record.videoBest,{[ids.core1]:3});assert.deepEqual(await p.raw(legacy),{'core2-1.1-0':2})
 // A damaged course record must not discard intact legacy scores on restore.
 await p.put({[key('core1')]:{damaged:true},[legacy]:initial})
 await p.settings();await p.upload(asVersion3(record));await p.act('apply')
 assert.deepEqual((await p.read()).videoBest,{[ids.core1]:1});assert.deepEqual(await p.raw(legacy),{'core2-1.1-0':2})
 await p.close()
}
async function storageFailure(browser){
 const t=await profile(browser,'core1',390),{p}=t
 await t.enter();await t.click('nav:course');await t.press('.apUnit .apRow')
 const before=await t.read()
 await p.evaluate(k=>{
  const set=Storage.prototype.setItem
  window.restoreStorage=()=>{Storage.prototype.setItem=set}
  Storage.prototype.setItem=function(name,value){
   if(name===k)throw new DOMException('Storage full','QuotaExceededError')
   return set.call(this,name,value)
  }
 },key('core1'))
 await t.press('[data-tv=play]')
 const frame=await p.locator('iframe').elementHandle()
 await t.act('notes:0');await p.fill('#unitNote','Recover this note')
 assert.match(await p.innerText('#noteStatus'),/memory only/)
 assert.equal((await t.save('backup')).data.notes[0],'Recover this note')
 await t.press('dialog [data-act=close]')
 assert.match(await p.innerText('main > .alert44'),/memory only/)
 assert(await frame.evaluate(el=>el.isConnected),'The warning does not restart the video')
 await t.act('ask:'+ids.core1);assert.equal(await p.locator('#apForm').count(),0,'Questions do not start when they cannot be saved')
 assert.deepEqual(await t.read(),before)
 await t.settings();await t.act('reset');await t.act('apply')
 assert.match(await p.innerText('#courseMessage'),/No data was replaced/)
 await t.press('dialog [data-act=close]')
 await p.evaluate(()=>window.restoreStorage())
 await t.act('ask:'+ids.core1);assert.equal(await p.locator('main > .alert44').count(),0)
 await t.finish(5)
 const now=await t.read();assert.deepEqual(now.lessons,{[ids.core1]:[5,5,5,1]});assert.equal(now.notes[0],'Recover this note')
 await t.fits();t.requests.length=0;await t.close()
}
async function playback(browser){
 const t=await profile(browser,'core2'),{p}=t
 await t.enter();await t.press('.apNext .primary');assert.deepEqual(t.requests,[])
 await t.press('[data-tv=play]')
 const frame=await p.locator('.tvCard iframe').elementHandle()
 await p.frameLocator('.tvCard iframe').getByText('Mock player').waitFor()
 await t.act('notes:0');await p.fill('#unitNote','Notes during a video');await t.press('dialog [data-act=close]')
 await t.settings();await p.keyboard.press('Escape');await p.locator('.apOutline summary').press('Enter')
 assert(await frame.evaluate(el=>el.isConnected));assert.equal(t.requests.length,1)
 await t.act('nav:overview');await t.press('.apNext .primary')
 assert.equal(await p.locator('iframe').count(),0,'A new visit waits for Play');assert.equal(t.requests.length,1)
 await t.ctx.setOffline(true);await t.press('[data-tv=play]')
 assert.match(await p.innerText('.tvNote'),/offline/);assert.equal(await p.locator('iframe').count(),0)
 t.requests.length=0;await t.close()
}
run(async browser=>{
 for(const core of Object.keys(ids))await roundTrip(browser,core)
 await migrateAndReset(browser);await upgradeConflict(browser);await storageFailure(browser);await playback(browser)
 console.log('Both A+ cores: backup, validation, legacy video credit, scoped reset, save failure and player continuity passed')
})
