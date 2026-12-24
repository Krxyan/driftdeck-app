const {open,run}=require('../scripts/aplus-fixture.cjs'),assert=require('node:assert/strict')
const cards=require('./worked.json')
run(async b=>{
 for(const [core,width] of [['core1',390],['core2',1440]]){
  const t=await open(b,{core,width,context:{offline:true}}),{p}=t
  await t.enter()
  for(const [code,card] of Object.entries(cards[core])){
   const section=await t.find('.apWorked[data-topic="'+code+'"]'),before=await t.read()
   await section.locator('> summary').press('Enter')
   assert.equal(await section.locator('[data-report]').count(),3)
   if(core==='core1'&&code==='2.6'){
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
   assert.deepEqual(await t.read(),before)
  }
  await t.close()
  console.log(core,'worked examples and ungraded retries passed')
 }
})
