// A beginner can find the lesson from the guide and operate a ticket without
// knowing commands. Visit the real controls, with no seeded progress or network.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const file=path.resolve(__dirname,'..','index.html')
  const p=await browser.newPage({reducedMotion:'reduce'}),errors=[],external=[]
  p.setDefaultTimeout(10000)
  p.on('pageerror',error=>errors.push(error.message))
  await p.route('**/*',r=>{
   if(r.request().url()==='https://driftdeck.example/')return r.fulfill({path:file,contentType:'text/html'})
   external.push(r.request().url())
   return r.abort()
  })
  await p.goto('https://driftdeck.example/')
  const tap=key=>p.locator('[data-act="course-'+key+'"]').first().click()
  for(const [track,inspect,diagnostic] of [['core1','show radio','scan'],['core2','tasklist','sc query spooler'],['net','show address','ipcalc']]){
   await p.setViewportSize({width:track==='core2'?1440:390,height:844})
   await tap('pick:'+ (track==='core2'?'core1':track))
   if(track==='core2')await tap('pick:core2')
   if(track!=='net'){await tap('prefs');await tap('archive');await tap('oldLab:0')}
   else{
   await tap('guide')
   await p.locator('dialog .objectiveRow > summary').first().click()
   assert.equal(await p.locator('[data-act^="course-readUnit:"]').count(),1)
   await tap('readUnit:0')
   assert.equal(await p.locator('dialog[open]').count(),0)
   for(let i=0;i<3;i++){
    await tap('check:'+i)
    await p.locator('#unitCheck .primary').click()
   }
   await tap('skipMatch')
   }
   await tap('ticket:0')
   await p.locator('.benchHelp summary').click()
   if(track==='net')assert.match(await p.innerText('.benchHelp'),/11000000/)
   assert.equal(await p.inputValue('#benchInput'),inspect)
   await p.locator('#benchForm button').click()
   assert.equal(await p.inputValue('#benchInput'),diagnostic)
   await p.locator('#benchInput').press('Enter')
   assert.ok((await p.innerText('#probeResult')).startsWith(diagnostic))
   if(track!=='net')assert.equal(await p.locator('[data-act="course-verify"]').count(),1)
   await tap('verify')
   assert.match(await p.innerText('.bench'),/1 verification attempt\b/)
   assert.match(await p.innerText('#benchResult'),/Check failed/)
   const field=p.locator('[data-setting]').first()
   const previous=await field.inputValue()
   await field.selectOption(previous==='0'?'1':'0')
   assert.match(await p.innerText('#benchResult'),/Settings updated/)
   const selected=await field.inputValue()
   await tap('newTicket')
   await tap('keepTicket')
   assert.equal(await field.inputValue(),selected)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
   await tap('newTicket')
   await tap('newTicket:1')
   assert.equal(await p.locator('#benchInput').count(),0)
   await tap('ticket:1')
   assert.equal(await p.locator('.benchHelp').count(),0)
   if(track!=='net'){await tap('archive');await tap('nav:overview')}
   await tap('pick:choose')
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(external,[])
  console.log('Both A+ cores and Network+ passed guided console, repair feedback, restart confirmation and independent mode')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
