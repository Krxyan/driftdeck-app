const {chromium}=require('playwright'),assert=require('node:assert/strict')
const cards=require('./worked.json')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  for(const [path,width] of [['core1',390],['core2',1440]]){
   const p=await b.newPage({viewport:{width,height:900},offline:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
   await p.goto(require('url').pathToFileURL('index.html').href)
   const act=a=>p.locator('[data-act="course-'+a+'"]:visible').first().press('Enter')
   await act('pick:core1')
   if(path==='core2')await act('pick:core2')
   const levels=()=>p.evaluate(k=>JSON.parse(localStorage.getItem('driftdeck.training.'+k+'.1'))?.level,path)
   const before=await levels()
   await act('guide')
   for(const [code,card] of Object.entries(cards[path])){
    const section=p.locator('.apWorked[data-topic="'+code+'"]')
    const unit=section.locator('xpath=ancestor::details[contains(@class,"objectiveRow")]')
    if(!await unit.evaluate(el=>el.open))await unit.locator('> summary').press('Enter')
    await section.locator('> summary').press('Enter')
    assert.equal(await section.locator('[data-report]').count(),3)
    if(path==='core1'&&code==='2.6'){
     for(const ip of await section.locator('[data-ip]').all())await ip.press('Enter')
     assert.match(await section.innerText('.apAddress [role=status]'),/Different/)
    }
    for(const [i,q] of card.questions.entries()){
     const box=section.locator('.apExercise').nth(i)
     await box.locator('summary').press('Enter')
     const status=box.locator('[role=status]')
     assert.equal(await status.innerText(),'')
     for(const n of [2,1]){
      await box.getByRole('button',{name:q[n],exact:true}).press('Enter')
      assert.equal(await status.innerText(),(n===1?'Correct. ':'Incorrect. ')+'You chose “'+q[n]+'”. '+q.at(-1))
     }
     assert(await box.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    }
   }
   assert.deepEqual(await levels(),before)
   assert.deepEqual(errors,[])
   console.log(path,'worked examples and ungraded retries passed')
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
