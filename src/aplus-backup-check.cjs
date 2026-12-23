const fixtureChoice=require('../scripts/fixture-choice.cjs')
// Start with no profile, answer by keyboard, then restore into another browser.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const key=k=>'driftdeck.training.'+k+'.1'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const errors=[]
  async function open(width){
   const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'})
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
   p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
   await p.goto(pathToFileURL('index.html').href)
   const press=s=>p.locator(s).first().press('Enter')
   const act=a=>press('[data-act="course-'+a+'"]:visible')
   const read=k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key(k))
   const upload=obj=>p.setInputFiles('#courseImport',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))})
   await act('pick:core1')
   return {p,press,act,read,upload}
  }
  const {p,act,read,press}=await open(1440)
  for(const k of ['core1','core2']){
   if(k==='core2')await act('pick:core2')
   await act('notes:0');await p.locator('#unitNote').pressSequentially('Note '+k);await p.keyboard.press('Escape')
   await act('unit:0');await press('[data-tv=skip]')
   const prompt=await p.locator('.tvHeading').innerText()
   await press('[data-tv-choice="3"]')
   const before=await read(k),[id]=Object.keys(before.videoAnswers)
   assert.deepEqual(before.videoAnswers[id],[-1,-1])
   assert.deepEqual(before.videoBest,{})
   await p.reload();await act('pick:core1')
   if(k==='core2')await act('pick:core2')
   assert.match(await p.innerText('.apPractice'),/Retry missed · 1/)
   assert.match(await p.locator('.unitRow .trackSample').first().innerText(),/0 of 1 correct/)
   assert.match(await p.locator('.unitName').first().getAttribute('aria-label'),/0 of 1 correct/)
   await act('weak:0')
   assert.equal(await p.innerText('.questionTitle'),prompt)
   assert.equal(await p.locator('.courseChoices button').count(),4)
   await act(await fixtureChoice(p,k,3));await act('home')
   await act('missed');await act('replace')
   assert.equal(await p.innerText('.questionTitle'),prompt)
   await act(await fixtureChoice(p,k,3));await act('home')
  }
  await act('prefs')
  const [file]=await Promise.all([p.waitForEvent('download'),act('both')])
  assert.equal(file.suggestedFilename(),'Driftdeck-Aplus.json')
  const pair=JSON.parse(fs.readFileSync(await file.path()))
  for(const k of ['core1','core2'])assert.deepEqual(pair[k],await read(k))
  await p.evaluate(k=>localStorage.setItem(k,'changed'),key('core1'))
  await act('both')
  assert.match(await p.innerText('#courseMessage'),/Core 1 changed/)
  const dest=await open(390)
  await dest.act('notes:0');await dest.p.locator('#unitNote').pressSequentially('Keep me')
  await dest.p.keyboard.press('Escape')
  const original=await dest.read('core1')
  await dest.act('prefs')
  const invalid=structuredClone(pair)
  invalid.core2.draft.order[0]=[0,1,2]
  await dest.upload(invalid)
  await dest.p.getByText('Invalid file',{exact:false}).waitFor()
  assert.deepEqual(await dest.read('core1'),original)
  await dest.upload(pair)
  await dest.p.evaluate(k=>{
   const set=Storage.prototype.setItem
   Storage.prototype.setItem=function(name,value){
    if(name===k){Storage.prototype.setItem=set;throw Error('Quota')}
    set.call(this,name,value)
   }
  },key('core2'))
  await dest.act('apply')
  assert.match(await dest.p.innerText('#courseMessage'),/cancelled/)
  assert.deepEqual(await dest.read('core1'),original)
  assert.equal(await dest.read('core2'),null)
  await dest.act('apply')
  for(const k of ['core1','core2'])assert.deepEqual(await dest.read(k),pair[k])
  await dest.p.reload();await dest.act('pick:core1')
  for(const k of ['core1','core2']){
   if(k==='core2')await dest.act('pick:core2')
   await dest.act('resume')
   assert.match(await dest.p.innerText('.courseFeedback'),/^Incorrect/)
   await dest.act('next');await dest.act('repeat');await dest.act(await fixtureChoice(dest.p,k,0))
   await dest.act('next');await dest.act('home')
   assert.equal(await dest.p.locator('[data-act=course-missed]').count(),0)
   const record=await dest.read(k)
   assert.deepEqual(Object.values(record.videoAnswers),[[-1,1]])
   assert.equal(record.notes[0],'Note '+k)
   assert.equal(await dest.p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
   const old={...record,version:4,draft:null}
   delete old.videoAnswers;delete old.parts;delete old.exam
   for(const name of ['first','last'])old[name]=old[name].slice(0,k==='core1'?102:96)
   await dest.act('prefs');await dest.upload(old);await dest.act('apply')
   assert.deepEqual((await dest.read(k)).videoAnswers,record.videoAnswers)
  }
  assert.deepEqual(errors,[])
  console.log('A+ video misses, targeted practice, mixed choice sizes, marked drafts, both cores, rollback and v4 import passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
