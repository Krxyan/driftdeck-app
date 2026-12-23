const fixtureChoice=require('../scripts/fixture-choice.cjs')
// A+ overview uses earned course steps, with optional video checks kept separate.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
  const errors=[],requests=[],url='https://daywatch.invalid/'
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',route=>{
   if(route.request().url()===url)return route.fulfill({path:path.resolve(__dirname,'../index.html'),contentType:'text/html'})
   requests.push(route.request().url());return route.abort()
  })
  await p.goto(url)
  const tap=a=>p.locator('[data-act="course-'+a+'"]:visible').first().click()
  const tv=a=>p.locator('.tvCard').first().locator('[data-tv="'+a+'"]').first().click()
  const progress=async (value,max,counts)=>{
   const stats=await p.locator('.apProgress').evaluate(el=>{
    const bar=el.querySelector('progress')
    return [bar.value,bar.max,el.querySelector('strong').innerText,...Array.from(el.querySelectorAll('dd'),n=>n.textContent)]
   })
   assert.deepEqual(stats,[value,max,Math.round(100*value/max)+'%',...counts])
   assert.equal(await p.locator('.apOverview .primary').count(),1)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  }
  await tap('pick:core1')
  const empty=['0 / 15','0 / 5','0 / 5','0 / 62']
  await progress(0,25,empty)
  await p.locator('.apProgress summary').press('Enter')
  assert.ok(await p.locator('.apProgress details p').isVisible())
  await tap('unit:0')
  const summary=p.locator('.tvSummary').first()
  assert.equal(await summary.isVisible(),false)
  await tv('read')
  assert.ok(await summary.isVisible())
  assert.ok((await summary.innerText()).length>80)
  assert.ok(await summary.evaluate(el=>el.getBoundingClientRect().top<innerHeight))
  await tap('prefs');await p.keyboard.press('Escape')
  assert.ok(await summary.isVisible())
  assert.equal(await p.locator('iframe').count(),0)
  await tv('skip')
  for(const score of [0,3]){
   if(score)await tv('retry')
   for(let i=0;i<3;i++){
    await p.locator('[data-tv-choice="'+(score?0:1)+'"]').click()
    await tv('next')
   }
   await tv('read');assert.ok(await summary.isVisible())
   await tap('home')
   await progress(0,25,[...empty.slice(0,3),'1 / 62'])
   await tap('unit:0')
  }
  await tv('close')
  await tap('check:1');await tap('home')
  await progress(0,25,[...empty.slice(0,3),'1 / 62'])
  await tap('unit:0');await tap('check:0');await tap('home')
  const one=['1 / 15','0 / 5','0 / 5','1 / 62']
  await progress(1,25,one)
  await tap('domain:0')
  await tap(await fixtureChoice(p,'core1',1));await tap('home')
  assert.match(await p.innerText('.apPractice'),/Small sample/)
  await tap('missed');await tap('replace');await tap(await fixtureChoice(p,'core1',0));await tap('next');await tap('home')
  assert.deepEqual(await p.locator('.apPractice dd').allTextContents(),['0 of 1','1 of 1'])
  await progress(1,25,one)
  await p.setViewportSize({width:1440,height:900})
  await tap('pick:core2')
  await progress(0,20,['0 / 12','0 / 4','0 / 4','0 / 74'])
  await tap('unit:0');await tap('check:0');await tap('home')
  await progress(1,20,['1 / 12','0 / 4','0 / 4','0 / 74'])
  await p.reload();await tap('pick:core1');await progress(1,25,one)
  await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('test write denied')}})
  await tap('mixed');await tap('home')
  assert.match(await p.innerText('main'),/memory only/)
  assert.doesNotMatch(await p.innerText('.apOverview'),/Saved/)
  await p.reload()
  await p.evaluate(()=>{
   const key='driftdeck.training.core1.1',r=JSON.parse(localStorage[key])
   r.level.fill(5);r.best.fill(4);r.draft=null
   localStorage[key]=JSON.stringify(r)
  })
  await p.reload();await tap('pick:core2');await tap('pick:core1')
  await progress(25,25,['15 / 15','5 / 5','5 / 5','1 / 62'])
  assert.equal(await p.locator('[data-act="course-mixed"]').count(),1)
  assert.match(await p.innerText('.courseTop .courseMeta'),/5 of 9 units/)
  await tap('pick:choose');await tap('pick:net')
  assert.equal(await p.locator('.apOverview').count(),0)
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
  console.log('A+ dashboard, optional offline readings, zero-score retries, quiz history and core isolation passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
