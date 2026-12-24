// Start with no profile, answer by keyboard, then restore both cores into another browser.
const {open,run,key}=require('../scripts/aplus-fixture.cjs'),assert=require('node:assert/strict')
run(async b=>{
 const t=await open(b),{p,act,read}=t
 await t.enter()
 for(const k of ['core1','core2']){
  if(k==='core2'){await p.locator('.apWhere .courseBack').click();await act('nav:overview');await act('pick:core2')}
  await t.press('.apNext .primary');const id=(await read(k)).at
  await act('notes:0');await p.locator('#unitNote').pressSequentially('Note '+k);await p.keyboard.press('Escape')
  await act('ask:'+id)
  const prompt=await p.innerText('#apPrompt')
  await t.answer(3)
  const before=await read(k),[item]=Object.keys(before.videoAnswers)
  assert.deepEqual(before.videoAnswers[item],[-1,-1]);assert.deepEqual(before.videoBest,{});assert.deepEqual(before.lessons,{})
  await p.reload();await t.enter(k)
  assert.match(await p.innerText('.apHome'),/1 question to revisit/)
  // Targeted practice asks the missed lesson question again.
  await act('nav:practice');await act('missed')
  assert.equal(await p.innerText('#apPrompt'),prompt);assert.equal(await p.locator('.apOption').count(),4)
  await t.answer(3)
 }
 await act('prefs')
 const {name,data:pair}=await t.save('both')
 assert.equal(name,'Driftdeck-Aplus.json')
 for(const k of ['core1','core2'])assert.deepEqual(pair[k],await read(k))
 await p.evaluate(k=>localStorage.setItem(k,'changed'),key('core1'))
 await act('both');assert.match(await p.innerText('#courseMessage'),/Core 1 changed/)
 const d=await open(b,{width:390});await d.enter()
 await d.press('.apNext .primary');await d.act('notes:0');await d.p.locator('#unitNote').pressSequentially('Keep me');await d.p.keyboard.press('Escape')
 const original=await d.read();await d.act('prefs')
 const refuse=async obj=>{await d.upload(obj);await d.p.getByText('Invalid file',{exact:false}).waitFor();assert.deepEqual(await d.read(),original);await d.p.keyboard.press('Escape');await d.act('prefs')}
 const invalid=structuredClone(pair);invalid.core2.draft.order[0]=[0,1,2]
 await refuse(invalid);await refuse('not json');await refuse({...pair,version:2});await refuse({...pair,core2:pair.core1});await refuse({});await refuse([])
 await d.upload(pair);await d.failOnce('core2');await d.act('apply')
 assert.match(await d.p.innerText('#courseMessage'),/cancelled/)
 assert.deepEqual(await d.read(),original);assert.equal(await d.read('core2'),null)
 await d.act('apply')
 for(const k of ['core1','core2'])assert.deepEqual(await d.read(k),pair[k])
 for(const k of ['core1','core2']){
  await d.p.reload();await d.enter(k)
  assert.match(await d.p.innerText('.apNext'),/Question 1 of 5/)
  await d.act('resume');assert.equal(await d.p.innerText('#apResult'),'Not quite')
  await d.next();await d.act('nav:practice');await d.act('missed');await d.finish(1);await d.act('nav:overview')
  assert.equal(await d.p.locator('[data-act=course-missed]').count(),0)
  const record=await d.read(k)
  assert.deepEqual(Object.values(record.videoAnswers),[[-1,1]]);assert.equal(record.notes[0],'Note '+k);await d.fits()
  // Restoring a version 4 file keeps answers recorded since on this device.
  const old={...record,version:4,draft:null}
  for(const f of ['videoAnswers','parts','exam','desk','attempts','recent','review','lessons','check','at'])delete old[f]
  for(const f of ['first','last'])old[f]=old[f].slice(0,k==='core1'?102:96)
  await d.act('prefs');await d.upload(old);await d.act('apply')
  assert.deepEqual((await d.read(k)).videoAnswers,record.videoAnswers)
 }
 // The file import does not leave the shared settings of the other certificates touched.
 assert.equal(await d.p.evaluate(()=>localStorage.getItem('driftdeck.training.net.1')),null)
 t.errors.length=0;await t.close();await d.close()
 console.log('A+ misses, targeted practice, marked drafts, both cores, rollback, refused files and v4 import passed')
})
