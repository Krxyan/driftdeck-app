// One question at a time: explicit submission, no early reveal, clear feedback, no lost or doubled answers.
const {open,run,key}=require('../scripts/aplus-fixture.cjs'),assert=require('node:assert/strict')
run(async b=>{
 await Promise.all([['core1',390],['core2',1440]].map(async([core,width])=>{
  const t=await open(b,{core,width}),{p,act,read}=t
  await t.enter();await t.press('.apNext .primary')
  const id=(await read()).at
  await act('ask:'+id)
  const x=(await read()).check
  assert.equal(x.ids.length,5)
  // Nothing in the page identifies the key before submission.
  const secret=await p.evaluate(([id,j])=>{const q=apCourse.get(id).v.questions[j];return {why:q.at(-1),wrong:q.wrong,answers:q.slice(1,5)}},[id,x.ids[0]])
  const html=await p.locator('main').innerHTML()
  for(const text of [secret.why,...secret.wrong])assert(!html.includes(text.replaceAll('&','&amp;')))
  assert.equal(await p.locator('.apOption').count(),4)
  assert.deepEqual(await p.locator('[name=apChoice]').evaluateAll(els=>els.map(e=>e.value)),['0','1','2','3'])
  assert.equal(await p.locator('.apNav').count(),0)
  // Submitting without a choice explains what to do and records nothing.
  await p.click('#apForm .primary')
  assert.match(await p.innerText('#apNeed'),/Choose an answer/)
  assert.deepEqual((await read()).check.picks,[])
  // Changing the choice before submitting is free. Settings must not clear it.
  await p.locator('[name=apChoice]').nth(2).check();await p.locator('[name=apChoice]').nth(1).check()
  assert.equal(await p.innerText('#apNeed'),'')
  assert.deepEqual((await read()).videoAnswers,{})
  await act('prefs');await p.keyboard.press('Escape')
  assert(await p.locator('[name=apChoice]').nth(1).isChecked())
  // A failed write keeps the question open and unrecorded.
  await t.failOnce();await t.answer(1)
  assert.match(await p.innerText('#apNeed'),/not saved/)
  assert.deepEqual((await read()).check.picks,[]);assert.deepEqual((await read()).videoAnswers,{})
  // A quick double-click on Check answer submits once and does not skip the explanation.
  const wrong=x.order[0].indexOf(1)
  await p.locator('[name=apChoice]').nth(wrong).check()
  await p.dblclick('#apForm .primary').catch(()=>{})
  let c=(await read()).check
  assert.deepEqual([c.pos,c.picks],[0,[1]])
  assert.equal(await p.innerText('#apResult'),'Not quite')
  const text=await p.innerText('.apFeedback')
  assert(text.includes(secret.answers[1])&&text.includes(secret.wrong[0])&&text.includes(secret.why))
  if(!await p.locator('.apFeedback details').evaluate(el=>el.open))await t.press('.apFeedback summary')
  for(const w of secret.wrong.slice(1))assert((await p.innerText('.apFeedback details')).includes(w))
  assert.equal(await p.locator('.apOption.isWrong strong').innerText(),'Your answer')
  assert.equal(await p.locator('.apOption.isRight strong').innerText(),'Correct answer')
  assert.equal(await p.locator('[name=apChoice]:enabled').count(),0)
  await p.evaluate(()=>document.querySelector('#apForm').requestSubmit())
  assert.deepEqual((await read()).check.picks,[1])
  // Reload and resume at the same place.
  await p.reload();await t.enter()
  assert.match(await p.innerText('.apNext'),/Question 1 of 5/)
  await t.press('.apNext .primary')
  assert.equal(await p.innerText('#apResult'),'Not quite')
  // A double-click on Next moves one question.
  await p.locator('.apFeedback .primary').dblclick()
  assert.equal((await read()).check.pos,1)
  assert.match(await p.innerText('.apCount'),/Question 2 of 5/)
  assert.equal(await p.locator('dialog[open]').count()+await p.locator('[name=apChoice]:checked').count(),0)
  // Enter submits from the keyboard after an arrow key choice.
  // Land on a wrong option, so this set always ends below the pass mark.
  const second=(await read()).check.order[1],from=[0,1,2].find(i=>second[i+1]!==0)
  await p.locator('[name=apChoice]').nth(from).focus();await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter')
  assert.equal(await p.locator('#apResult').count(),1)
  assert(await p.evaluate(()=>document.activeElement.id==='apResult'),'Focus moves to the result')
  await t.next();assert(await p.evaluate(()=>document.activeElement.id==='apPrompt'),'Focus moves to the next question')
  for(let i=0;i<3;i++){await t.answer(0);await t.next()}
  // Results list each miss with its reason.
  const done=await read(),misses=done.check.picks.filter(Boolean).length
  assert.equal(await p.locator('.apMiss').count(),misses)
  assert.match(await p.innerText('.apMiss'),/You chose .*Answer:/s)
  // A retry asks missed and unseen questions first, in a new order.
  await act('ask:'+id)
  const missed=done.check.ids.filter((_,j)=>done.check.picks[j]),again=(await read()).check
  assert(missed.every(j=>again.ids.includes(j)))
  const unseen=await p.evaluate(([id,seen])=>apCourse.get(id).v.questions.map((_,j)=>j).filter(j=>!seen.includes(j)),[id,done.check.ids])
  assert(unseen.every(j=>again.ids.includes(j)))
  // A write from another window is never overwritten.
  const other={...again};const record=await read();record.notes[0]='From another window'
  await p.evaluate(([k,r])=>localStorage.setItem(k,JSON.stringify(r)),[key(core),record])
  await p.locator('[name=apChoice]').first().check();await p.click('#apForm .primary')
  assert.match(await p.innerText('#apNeed'),/other open windows/)
  assert.equal((await read()).notes[0],'From another window')
  assert.deepEqual((await read()).check,other)
  await t.fits();await t.close()
  console.log(core,width,'submission, hidden key, double-click, save failure, resume, explanations and retry order passed')
 }))
})
