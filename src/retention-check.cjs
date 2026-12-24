// Fixed UTC time avoids a real multi-day wait. Never use a real learner profile.
const {open,run}=require('../scripts/aplus-fixture.cjs'),assert=require('node:assert/strict')
run(async b=>{
 const day=86400000,start=Date.UTC(2027,3,1)
 await Promise.all(['core1','core2'].map(async core=>{
  const t=await open(b,{core,width:390,context:{offline:true}}),{p,act,read}=t
  const load=async days=>{await p.clock.setFixedTime(start+days*day);await p.reload();await t.enter()}
  await load(0)
  await t.press('.apNext .primary');await act('ask:'+(await read()).at);await t.answer(2)
  const saved=await read(),id=Object.keys(saved.videoAnswers)[0]
  assert.deepEqual(saved.review[id],[start+day,0]);assert.deepEqual(saved.recent,[-1])
  // Correcting a miss the same day clears it from the list but keeps the later review.
  await p.locator('.apWhere .courseBack').press('Enter');await act('nav:practice')
  assert.doesNotMatch(await p.innerText('.apChoices'),/due today/)
  await act('missed');await t.finish(1);await act('nav:practice')
  assert.deepEqual((await read()).review,saved.review)
  assert.match(await p.innerText('.apChoices'),/Nothing to review/)
  for(const [days,next] of [[1,4],[4,11],[11,null]]){
   await load(days);await act('nav:practice')
   assert.match(await p.innerText('.apChoices'),/1 question to revisit, 1 due today/)
   await act('missed');assert.deepEqual((await read()).draft.ids,[id])
   assert.equal(await p.locator('.apFeedback').count(),0)
   await t.answer(0);await load(days);await act('resume')
   assert.equal(await p.innerText('#apResult'),'Correct');await t.next();await act('nav:overview')
   const r=await read()
   assert.deepEqual(r.recent,[-1]);assert.deepEqual(r.videoAnswers[id],[-1,1])
   if(next)assert.deepEqual(r.review[id],[start+next*day,days===1?1:2])
   else assert.deepEqual(r.review,{})
  }
  const old={...saved,version:10};for(const k of ['recent','review','lessons','check','at'])delete old[k]
  old.notes[0]='Older backup'
  await t.seed(old);await load(12);await act('nav:practice');await act('mixed')
  const draft=await read()
  assert.deepEqual(draft.recent,[]);assert.equal(draft.notes[0],old.notes[0]);assert.equal(draft.draft.ids.length,10)
  // A failed write must not add an unseen answer or schedule the miss.
  await t.failOnce();await t.answer(1);assert.match(await p.innerText('#apNeed'),/not saved/)
  assert.deepEqual(await read(),draft)
  await t.answer(0)
  const first=await read()
  assert.deepEqual(first.recent,[1]);assert.deepEqual(first.review,{});assert.deepEqual(first.level,saved.level)
  // Reviews that are due come before other misses, and one topic must not crowd out another.
  first.draft=null;first.recent=Array(20).fill(1)
  for(const n of [0,1,5]){first.first[n]=first.last[n]=-1;first.review[n]=[start+n*day,0]}
  first.first[6]=first.last[6]=-1
  await t.seed(first);await load(13);await act('nav:practice');await act('missed')
  const ids=(await read()).draft.ids
  assert.deepEqual(new Set(ids.filter(n=>[0,1,5,6].includes(n))),new Set([0,1,5,6]))
  assert.equal(ids[0],0);assert.equal(ids[1],5)
  await t.answer(1);assert.deepEqual((await read()).review[0],[start+14*day,0])
  // A review set saved by the previous version still opens and finishes.
  const spaced=await read();spaced.version=11;for(const k of ['lessons','check','at'])delete spaced[k]
  spaced.draft={type:'spaced',unit:0,ids:[0,5],picks:[],order:[[0,1,2,3],[3,2,1,0]],pos:0}
  await t.seed(spaced);await act('resume');await t.finish(2);assert.match(await p.innerText('h1'),/2 of 2 correct/)
  await act('nav:overview');await act('prefs')
  for(const record of [{...first,recent:Array(21).fill(-1)},{...first,review:{10000:[start,1]}},{...first,review:{0:[start,3]}}]){
   await t.upload(record);await p.getByText('Invalid file or different exam.',{exact:false}).waitFor()
   assert.equal(await p.locator('[data-act=course-apply]').count(),0)
   await p.keyboard.press('Escape');await act('prefs')
  }
  await t.close()
 }))
 console.log('A+ delayed review, mixed topics, same-day retries, resumed drafts, v10 migration and failed saves passed')
})
