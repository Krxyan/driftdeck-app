// Every transfer case sits in the lesson for its objective.
const {open,run}=require('../scripts/aplus-fixture.cjs'),assert=require('node:assert/strict')
const cards=require('./transfer.json')
run(async b=>{
 for(const width of [360,1440])for(const n of [1,2]){
  const core='core'+n,t=await open(b,{core,width,height:800,context:{offline:true}}),{p}=t
  await t.enter()
  const group=cards.filter(c=>c.core===n),saved=()=>p.evaluate(k=>{const r=JSON.parse(localStorage.getItem(k));if(r)delete r.at;return JSON.stringify(r)},'driftdeck.training.'+core+'.1')
  await t.act('nav:course');await p.locator('.apUnit .apRow').first().press('Enter')
  const before=await saved()
  for(const c of group){
   const panel=await t.find('.apTransfer[data-case="'+c.id+'"]')
   assert.equal(await panel.count(),1)
   assert.equal(await p.evaluate(()=>apCourse.get(document.querySelector('.apLesson').dataset.lesson).objective),c.objective)
   await panel.locator('summary').press('Enter')
   assert.equal(await panel.locator('[data-report]').getAttribute('data-report'),'220-120'+n+'-transfer-'+c.id)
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
  assert.equal(await saved(),before)
  await t.close()
  console.log(width,'Core',n,group.length,'offline cases, all choices, reports, keyboard retries and unchanged training saves')
 }
})
