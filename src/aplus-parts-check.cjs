const fixtureChoice=require('../scripts/fixture-choice.cjs')
// Test old numeric IDs and the new reading cursor independently of quiz locks.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  await p.goto(pathToFileURL('index.html').href)
  const tap=name=>p.locator('[data-act="course-'+name+'"]:visible').first().press('Enter')
  const path='driftdeck.training.core2.1',read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),path)
  await tap('pick:core1');await tap('pick:core2');await tap('mixed')
  const r=await read()
  // Last guide ID in the old Core 2 profile. One choice already marked.
  r.version=5;delete r.parts;delete r.exam
  r.first=Array(96).fill(0);r.first[95]=-1;r.last=r.first.slice()
  r.level[0]=5;r.best[0]=4;r.level[1]=1;r.notes[1]='Keep this note'
  r.draft={type:'mixed',ids:[95,0],unit:0,picks:[2],order:[[1,2,0],[2,0,1]],pos:0}
  await p.evaluate(([k,r])=>localStorage.setItem(k,JSON.stringify(r)),[path,r])
  await p.reload();await tap('pick:core2');await tap('resume')
  assert.match(await p.innerText('.courseFeedback'),/^Incorrect/)
  assert.equal(await p.locator('.courseChoices button').count(),4)
  await tap('next');await tap(await fixtureChoice(p,'core2',3));await tap('next');await tap('home')
  const now=await read()
  assert.equal(now.first.length,340)
  assert.deepEqual(now.draft.order,[[1,2,0,3],[2,0,1,3]])
  assert.equal(now.last[95],-1)
  assert.equal(now.notes[1],r.notes[1])
  await tap('unit:1')
  assert.ok(await p.locator('.lessonParts button').count()>=3)
  await tap('part:1')
  const before=await p.locator('.tvTitle').allTextContents()
  assert(before.length>0&&before.length<=4)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  await p.reload();await tap('pick:core1');await tap('pick:core2');await tap('unit:1')
  assert.deepEqual(await p.locator('.tvTitle').allTextContents(),before)
  assert.deepEqual((await read()).level,r.level)
  await tap('home');await tap('domain:0')
  for(let j=0;j<5;j++){await tap(await fixtureChoice(p,'core2',0));await tap('next')}
  await tap('home');await tap('domain:0')
  assert((await read()).draft.ids.every(id=>id>=60),'Second topic practice should rotate in unseen items')
  assert.deepEqual(errors,[])
  console.log('Three-choice draft migration, old guide ID, saved lesson parts and unchanged unlocks passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
