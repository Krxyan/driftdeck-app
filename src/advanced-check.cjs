const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  for(const [core,width] of [[1,390],[2,1440]]){
   const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width,height:844}})
   const errors=[]
   p.setDefaultTimeout(7000)
   p.on('pageerror',err=>errors.push(err.message))
   p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
   p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
   await p.goto(pathToFileURL('index.html').href)
   const press=s=>p.locator(s).first().press('Enter')
   const act=a=>press('[data-act="course-'+a+'"]:visible')
   await act('pick:core1')
   if(core===2)await act('pick:core2')
   const profile=()=>p.evaluate(core=>localStorage.getItem('driftdeck.training.core'+core+'.1'),core)
   const prior=await profile()
   await act('nav:practice');await press('.apMore summary');await act('advanced')
   const root=p.locator('#apDrill')
   const status=()=>root.locator('[role=status]').innerText()
   const doAction=name=>press('[data-drill="'+name+'"]')
   // Obtain the source keys only inside the test harness, independent of the displayed order.
   const items=await p.evaluate(core=>{
    const list=[]
    advanced.register((item,id)=>{if(id.startsWith('220-120'+core+'-'))list.push(item)})
    return list
   },core)
   assert.equal(items.length,4)
   for(const [i,[objective,kind,prompt,rows]] of items.entries()){
    const exact=kind==='order'?[0,1,2,3]:[1,0]
    const pick=n=>root.getByRole('button',{name:rows[n][0],exact:true}).press('Enter')
    assert.equal(await root.locator('h3').innerText(),prompt)
    assert.equal(await root.locator('[data-report]').getAttribute('data-report'),'220-120'+core+'-advanced-'+i)
    assert.equal(await root.locator('.drillReview').innerText(),'')
    assert.equal(await root.locator('[data-option]').count(),4)
    await pick(0)
    await doAction('submit')
    assert.match(await status(),/Currently selected: 1/)
    assert.equal(await root.locator('.drillReview').innerText(),'')
    await doAction('clear')
    if(kind==='pair'){
     await pick(0);await pick(2);await pick(1)
     assert.match(await status(),/Remove a selection/)
    }else{
     for(const j of [1,0,2,3])await pick(j)
    }
    await doAction('submit')
    assert.match(await status(),/^Incorrect/)
    assert.equal(await root.locator('[data-option]').count(),0)
    const feedback=await root.locator('.drillReview').innerText()
    for(const [,why] of rows)assert(feedback.includes(why))
    await press('#apDrill summary')
    assert((await root.locator('details').innerText()).includes(objective))
    assert(await root.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    await doAction('retry')
    for(const j of exact)await pick(j)
    await doAction('submit')
    assert.match(await status(),/^Correct/)
    assert((await status()).includes('0 of '+(i+1)+' correct'))
    if(i+1<items.length)await doAction('next')
   }
   await doAction('again')
   assert.equal(await root.locator('[data-option]').count(),4)
   assert.equal(await profile(),prior)
   assert.deepEqual(errors,[])
   await p.close()
   console.log(width,'advanced practice · exact pairs and order, partial rejection, explanations and unchanged progress passed')
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
