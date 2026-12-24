// "This looks wrong" works on every kind of A+ question and never changes a grade.
const {open,run}=require('../scripts/aplus-fixture.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
run(async b=>{
 await Promise.all([1440,390].map(async width=>{
  const t=await open(b,{width}),{p,press,act}=t,reports=new Set()
  async function report(s,note=''){
   const el=p.locator(s+' [data-report]:visible').first(),id=await el.getAttribute('data-report')
   await el.press('Enter')
   assert.equal(await p.innerText('#apNote .objective'),id)
   if(note)await p.locator('#apNote textarea').pressSequentially(note)
   await press('#apNote [data-save]');await p.locator('#apNote').waitFor({state:'detached'})
   reports.add(id)
  }
  await t.enter();await press('.apNext .primary')
  const id=(await t.read()).at
  // An optional exercise inside the lesson.
  const extra=await t.find('.apTransfer')
  await extra.locator('summary').press('Enter');await report('.apTransfer','Check <img src=x> & spelling')
  // A lesson question, before answering. The choice made so far stays.
  await t.lesson(id);await act('ask:'+id);await p.locator('[name=apChoice]').nth(2).check()
  await report('.apAsk');assert(await p.locator('[name=apChoice]').nth(2).isChecked())
  const before=await t.read();assert.deepEqual(before.check.picks,[])
  // A practice question after a wrong answer, then an exam question with the clock running.
  await p.locator('.apWhere .courseBack').press('Enter');await act('nav:practice');await act('mixed');await t.answer(1);await report('.apAsk')
  const draft=(await t.read()).draft
  await p.locator('.apWhere .courseBack').press('Enter');await act('pick:core2');await act('examOpen');await act('examStart')
  await report('.apExam');assert.equal(await p.locator('#apClock').count(),1)
  assert.equal(reports.size,4)
  // The list survives a reload, escapes notes, and exports without answers.
  await p.reload();await t.enter();await act('prefs');await act('reports')
  assert.equal(await p.locator('#apReports .apResult').count(),4)
  assert.equal(await p.locator('#apReports img').count(),0);assert.match(await p.innerText('#apReports'),/<img src=x>/)
  const [file]=await Promise.all([p.waitForEvent('download'),press('#exportReports')])
  const rows=JSON.parse(fs.readFileSync(await file.path()))
  assert.deepEqual(rows.map(r=>r.id),[...reports]);assert.equal(rows[1].note,'')
  await press('[data-remove]');await press('[data-remove]')
  assert.equal(await p.locator('#apReports .apResult').count(),3)
  await p.keyboard.press('Escape');assert.deepEqual((await t.read()).draft,draft);await t.fits()
  await t.close()
  console.log(width,'report persistence, export, removal and untouched questions passed')
 }))
})
