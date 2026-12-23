const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const page=await browser.newPage({reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',route=>route.fulfill({path:path.resolve(__dirname,'../index.html'),contentType:'text/html'}))
  await page.goto('https://daywatch.invalid/')
  const result=await page.evaluate(()=>{
   const entries=[...Studio.catalog.values()]
   const baseline=[total(),scores(),sprintCount()]
   const snapshot=()=>{
    const root=document.createElement('div')
    root.innerHTML=roadmap()
    return [labCount(),remainingLab(),root.querySelector('.reportNumber strong').textContent,
     root.querySelector('.labSummary .between small').textContent,
     root.querySelectorAll('.tracks .filled').length,root.querySelectorAll('.weekDots .yes').length,quickProgress()]
   }
   const before=snapshot()
   // Existing completions, checked hours and older scheduled reviews must also be excluded.
   missions.forEach((m,i)=>{if(m.preview){S.labData[i].stage=3;S.labData[i].sessions.fill(true)}})
   S.finished.fill(true)
   const after=snapshot()
   S.labData[1].stage=3
   const mixed=snapshot()
   for(const id of ['A1','A2']){
    const row={...Studio.fresh(id,37),first:100,last:100,due:1}
    localStorage.setItem('driftdeck.workspaces.v1.'+id,JSON.stringify(row))
   }
   Studio.launch()
   return {before,after,mixed,baseline,count:previewIds.size,unknown:[...previewIds].filter(id=>!Studio.catalog.has(id)),
    invalid:entries.filter(x=>x.preview!==previewIds.has(x.id)).map(x=>x.id)}
  })
  assert.deepEqual(result.unknown,[])
  assert.deepEqual(result.invalid,[])
  assert.deepEqual(result.after,result.before)
  assert.equal(result.before[2],'0 / 4')
  assert.equal(result.mixed[0],1)
  assert.equal(result.mixed[4],1)
  assert(result.mixed[5]>0)
  const click=action=>page.locator('#wk [data-job="'+action+'"]').click({timeout:5000})
  assert.equal(await page.locator('[data-job="open:A1"] small.eyebrow').innerText(),'Preview')
  assert.equal(await page.locator('[data-job="open:A2"] small.eyebrow').count(),0)
  await click('group:Review')
  assert.deepEqual(await page.locator('.wkList code').allTextContents(),['A2'])
  await click('group:Analyst tools')
  await click('open:A1')
  await click('grade')
  assert.equal(await page.locator('#wk h1 small').innerText(),'Preview')
  assert.deepEqual(await page.evaluate(()=>[Studio.read('A1').checked,Studio.read('A1').due==null]),[true,true])
  assert.deepEqual(await page.evaluate(()=>[total(),scores(),sprintCount()]),result.baseline)
  assert.deepEqual(errors,[])
  console.log(result.count+' previews · saved progress, denominators, review queue and course isolation passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
