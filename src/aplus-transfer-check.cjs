const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const cards=require('./transfer.json')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  for(const width of [360,1440]){
   const p=await browser.newPage({viewport:{width,height:800},offline:true,reducedMotion:'reduce'})
   p.setDefaultTimeout(10000);p.setDefaultNavigationTimeout(30000)
   const errors=[]
   p.on('pageerror',err=>errors.push(err.message))
   p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   const act=a=>p.locator('[data-act="course-'+a+'"]:visible').first().press('Enter')
   for(const core of [1,2]){
    await p.goto(pathToFileURL('index.html').href)
    await act('pick:core1')
    if(core===2)await act('pick:core2')
    if(core===1){
     await act('find')
     const search=p.locator('#apFind')
     for(const [text,count] of [['Stockroom tablets',1],['Library PC',1],['The school DHCP pool',0]]){
      await search.fill(text)
      assert.equal(await p.locator('#apHits .apTransfer[data-case="'+(text==='Stockroom tablets'?'t148':'t112')+'"]').count(),count)
     }
     await search.fill('')
     await p.keyboard.press('Escape')
    }
    await act('guide')
    const saved=()=>p.evaluate(()=>Object.entries(localStorage).filter(([k])=>k.startsWith('driftdeck.training.')))
    const before=await saved()
    const group=cards.filter(c=>c.core===core)
    assert.equal(await p.locator('.apTransfer').count(),group.length)
    for(const c of group){
     const panel=p.locator('[data-case="'+c.id+'"].apTransfer')
     const unit=panel.locator('xpath=ancestor::details[contains(@class,"objectiveRow")]')
     if(!await unit.evaluate(el=>el.open))await unit.locator('> summary').press('Enter')
     await panel.locator('summary').press('Enter')
     assert.equal(await panel.locator('[data-report]').getAttribute('data-report'),'220-120'+core+'-transfer-'+c.id)
     assert.equal(await panel.locator('[role=status]').innerText(),'')
     assert.equal(await panel.locator('legend').innerText(),c.question)
     for(const offset of [1,2,0]){
      const i=(c.correct+offset)%3
      await panel.getByRole('button',{name:c.options[i],exact:true}).press('Enter')
      assert.equal(await panel.locator('[aria-pressed=true]').innerText(),c.options[i])
      assert.equal(await panel.locator('[role=status]').innerText(),(offset?'Incorrect. ':'Correct. ')+c.feedback[i])
      assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),c.id)
     }
    }
    assert.deepEqual(await saved(),before)
    assert.deepEqual(errors,[])
    console.log(width,'Core',core,group.length,'offline cases, all choices, reports, keyboard retries and unchanged training saves')
   }
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
