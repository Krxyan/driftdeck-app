// The beginner readings moved from the study guide to the end of the matching lesson.
const {open,run}=require('../scripts/aplus-fixture.cjs'),assert=require('node:assert/strict')
const data=require('./foundations.json')
run(async b=>{
 for(const [core,width] of [['core1',1440],['core2',390]]){
  const t=await open(b,{core,width,context:{offline:true}}),{p}=t
  await t.enter()
  let total=0,seen=new Set()
  for(const [domain,chapters] of Object.entries(data[core]))for(const [i,chapter] of chapters.entries()){
   const box=await t.find('.apBasic[data-domain="'+domain+'"][data-chapter="'+i+'"]')
   seen.add(await p.locator('.apLesson').getAttribute('data-lesson'));total++
   // Extras start closed, so the lesson itself stays short.
   assert.equal(await box.evaluate(el=>el.open),false)
   const saved=await p.evaluate(()=>JSON.stringify(localStorage))
   await box.locator('> summary').press('Enter')
   assert((await box.innerText()).includes(chapter.recap))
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
   assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),saved,'Extras never change progress')
  }
  assert.equal(total,Object.values(data[core]).flat().length)
  // Former checkpoint readings answer the same way, by keyboard.
  let old=0
  for(const id of await p.evaluate(core=>apCourse.lists[core].map(L=>L.id),core)){
   await t.lesson(id)
   for(const box of await p.locator('.apWorked:has([data-loose])').all()){
    old++
    await box.locator('> summary').press('Enter')
    await box.locator('.apExercise > summary').press('Enter')
    await box.locator('.answer').first().press('Enter')
    assert.match(await box.locator('[role=status]').innerText(),/^(Inc|C)orrect\. You chose/)
   }
  }
  assert.equal(old,core==='core1'?15:12)
  // Search finds the lesson that holds a reading.
  await t.act('nav:course');await p.fill('#apFind',Object.values(data[core])[0][0].title)
  assert(await p.locator('#apList .apRow').count())
  await t.close()
  console.log(core,total,'beginner readings and',old,'former checkpoints inside their lessons, feedback and retry passed')
 }
})
