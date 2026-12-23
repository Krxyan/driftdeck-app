const assert=require('node:assert/strict'),{chromium}=require('playwright')
const data=require('./foundations.json')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  for(const [path,width] of [['core1',1440],['core2',390]]){
   const p=await b.newPage({viewport:{width,height:900},offline:true,reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',err=>errors.push(err.message))
   p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
   await p.goto(require('url').pathToFileURL('index.html').href)
   const act=a=>p.locator('[data-act="course-'+a+'"]:visible').first().press('Enter')
   await act('pick:core1')
   if(path==='core2')await act('pick:core2')
   await act('guide')
   const guide=p.locator('dialog[open] .apBasic')
   const chapters=Object.values(data[path]).flat()
   assert.equal(await guide.count(),chapters.length)
   for(const [i,chapter] of chapters.entries()){
    const box=guide.nth(i)
    for(const parent of ['objectiveRow','apBasics']){
     const group=box.locator('xpath=ancestor::details[contains(@class,"'+parent+'")]')
     if(!await group.evaluate(el=>el.open))await group.locator('> summary').press('Enter')
    }
    await box.locator('> summary').press('Enter')
    assert.equal(await box.locator('.apExercise [data-report]').count(),3)
    await box.evaluate((el,questions)=>{
     for(const [j,q] of questions.entries()){
      const task=el.querySelectorAll('.apExercise')[j]
      task.open=true
      const status=task.querySelector('[role=status]')
      if(status.textContent)throw Error('Premature feedback')
      for(const k of [3,1]){
       const button=[...task.querySelectorAll('.answer')].find(b=>b.textContent===q[k])
       button.click()
       if(status.textContent!==(k===1?'Correct. ':'Incorrect. ')+'You chose “'+q[k]+'”. '+q.at(-1))throw Error(q[0])
      }
     }
     if(el.scrollWidth>el.clientWidth+1)throw Error('Overflow')
    },chapter.questions)
    await box.locator('> summary').press('Enter')
   }
   await p.keyboard.press('Escape')
   await act('find')
   await p.locator('#apFind').fill(chapters[0].title)
   await p.locator('#apHits > details > summary').first().press('Enter')
   await p.locator('#apHits .apBasic:visible .apExercise summary').first().press('Enter')
   await p.locator('#apHits .apBasic:visible .answer').first().press('Enter')
   assert.match(await p.locator('#apHits .apExercise [role=status]:visible').first().innerText(),/^(Incor|Cor)rect/)
   assert.deepEqual(errors,[])
   console.log(path,chapters.length,'beginner readings, keyboard search, feedback and retry passed')
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
