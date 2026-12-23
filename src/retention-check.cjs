const fixtureChoice=require('../scripts/fixture-choice.cjs')
// Fixed UTC time avoids a real multi-day wait. Never use a real learner profile.
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const errors=[],day=86400000,start=Date.UTC(2027,3,1)
  for(const core of ['core1','core2']){
   const p=await b.newPage({viewport:{width:390,height:844},offline:true,reducedMotion:'reduce'})
   const key='driftdeck.training.'+core+'.1'
   p.on('pageerror',e=>errors.push(e.message))
   p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
   const press=s=>p.locator(s).first().press('Enter')
   const tap=a=>press('[data-act="course-'+a+'"]:visible')
   const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
   const set=record=>p.evaluate(([k,r])=>localStorage.setItem(k,JSON.stringify(r)),[key,record])
   const load=async days=>{
    await p.clock.setFixedTime(start+days*day)
    await p.reload();await press('.certBook[data-act^="course-pick:core"]')
    if(await p.locator('[data-act="course-pick:'+core+'"]').getAttribute('aria-pressed')!=='true')await tap('pick:'+core)
   }
   await p.goto(pathToFileURL('index.html').href)
   await load(0)
   await tap('unit:0');await press('[data-tv=skip]');await press('[data-tv-choice="2"]')
   const saved=await read(),id=Object.keys(saved.videoAnswers)[0]
   assert.deepEqual(saved.review[id],[start+day,0])
   assert.deepEqual(saved.recent,[-1])
   await tap('home');await tap('missed');await tap(await fixtureChoice(p,core,0));await tap('next');await tap('home')
   assert.deepEqual((await read()).review,saved.review)
   assert.equal(await p.locator('[data-act=course-spaced]').count(),0)
   for(const [days,next] of [[1,4],[4,11],[11,null]]){
    await load(days);await tap('spaced')
    assert.deepEqual((await read()).draft.ids,[id])
    assert.equal(await p.locator('.courseFeedback').count(),0)
    assert.equal((await p.innerText('main')).includes('Before choosing'),days===1)
    await tap(await fixtureChoice(p,core,0))
    await load(days);await tap('resume')
    assert.match(await p.innerText('.courseFeedback'),/^Correct/)
    await tap('next');await tap('home')
    const r=await read()
    assert.deepEqual(r.recent,[-1])
    assert.deepEqual(r.videoAnswers[id],[-1,1])
    if(next)assert.deepEqual(r.review[id],[start+next*day,days===1?1:2])
    else assert.deepEqual(r.review,{})
   }
   const old={...saved,version:10}
   delete old.recent;delete old.review
   old.notes[0]='Older backup'
   await set(old);await load(12);await tap('mixed')
   const draft=await read()
   assert.deepEqual(draft.recent,[])
   assert.equal(draft.notes[0],old.notes[0])
   assert.equal(draft.draft.ids.length,10)
   // A failed write must not add an unseen answer or schedule the miss.
   await p.evaluate(key=>{
    const orig=Storage.prototype.setItem
    Storage.prototype.setItem=function(k,v){
     if(k===key){Storage.prototype.setItem=orig;throw Error('Quota')}
     return orig.call(this,k,v)
    }
   },key)
   await tap(await fixtureChoice(p,core,1))
   assert.deepEqual(await read(),draft)
   await tap(await fixtureChoice(p,core,0))
   const first=await read()
   assert.deepEqual(first.recent,[1])
   assert.deepEqual(first.review,{})
   assert.deepEqual(first.level,saved.level)
   // Two older misses in one domain must not crowd out another topic.
   first.draft=null
   first.recent=Array(20).fill(1)
   for(const n of [0,1,5]){
    first.first[n]=first.last[n]=-1;first.review[n]=[start+n*day,0]
   }
   await set(first);await load(13);await tap('spaced')
   assert.deepEqual((await read()).draft.ids,[0,5,1])
   await tap(await fixtureChoice(p,core,1))
   assert.deepEqual((await read()).review[0],[start+14*day,0])
   await load(13)
   await tap('prefs')
   for(const record of [{...first,recent:Array(21).fill(-1)},{...first,review:{10000:[start,1]}},{...first,review:{0:[start,3]}}]){
    await p.setInputFiles('#courseImport',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(record))})
    await p.getByText('Invalid file or different exam.',{exact:false}).waitFor()
    assert.equal(await p.locator('[data-act=course-apply]').count(),0)
    await p.keyboard.press('Escape');await tap('prefs')
   }
   await p.close()
  }
  assert.deepEqual(errors,[])
  console.log('A+ delayed retrieval, mixed topics, early retries, resumed drafts, v10 migration and failed saves passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
