// Home gives one clear next step. Practice, Progress and Settings stay truthful for new and returning learners.
const {open,run}=require('../scripts/aplus-fixture.cjs'),assert=require('node:assert/strict')
run(async b=>{
 const t=await open(b,{width:390}),{p,act,read}=t
 await t.enter()
 assert.deepEqual(await p.locator('.apNav button').allTextContents(),['Home','Course','Practice','Progress'])
 assert.equal(await p.locator('.apNav [aria-current=page]').innerText(),'Home')
 assert.equal(await p.locator('.apHome button').count(),1,'A new learner sees one choice')
 for(const word of [/lab/i,/simulation/i,/ticket/i,/help desk/i])for(const s of ['overview','course','practice','progress']){
  await act('nav:'+s);assert.doesNotMatch(await p.innerText('.apPage'),word)
  assert.equal(await p.locator('h1').count(),1);await t.fits()
 }
 // Empty states
 await act('nav:progress')
 assert.equal(await p.locator('.apDomains tbody td:last-child').filter({hasText:'Not tested'}).count(),5)
 assert.match(await p.innerText('.apPage'),/No practice exams yet/)
 await act('nav:practice')
 assert.match(await p.innerText('.apChoices'),/Nothing to review.*Shows up after you answer 5 questions in two or more units/s)
 assert.equal(await p.locator('button.apChoice').count(),2)
 // Quick practice draws only on open units and never moves the course.
 await act('mixed')
 const owners=await p.evaluate(()=>JSON.parse(localStorage['driftdeck.training.core1.1']).draft.ids.map(id=>id<75?Math.floor(id/5)%5:courseUnits.filter(u=>u.path==='core1').flatMap((u,i)=>u.guide.map(()=>i)).concat(coursePractice.core1.map(q=>parseInt(q[0])-1))[id-75]))
 assert.deepEqual([...new Set(owners)],[0])
 for(let i=0;i<3;i++){await t.answer(i?0:1);await t.next()}
 await act('nav:practice');await act('nav:progress')
 assert.match(await p.innerText('.apDomains'),/2 of 3 · Limited data/)
 assert.match(await p.innerText('.apStats >> nth=1'),/Different questions answered\s*3/)
 await act('nav:overview')
 assert.match(await p.innerText('.apHome'),/Unfinished practice · question 4 of 10.*1 question to revisit/s)
 assert.equal(await p.locator('.apHome .primary').count(),1)
 await act('resume');assert.match(await p.innerText('.apCount'),/Question 4 of 10/)
 await act('nav:practice')
 // Review mistakes empties once the miss is corrected.
 await act('missed');assert.equal((await read()).draft.ids.length,1)
 await t.finish(1);await act('nav:overview')
 assert.doesNotMatch(await p.innerText('.apHome'),/revisit/)
 assert((await read()).level.every(n=>!n));assert.deepEqual((await read()).lessons,{})
 // A unit quiz in progress is not replaced without asking. Practice in progress is.
 const r=await read();r.level[0]=4
 await t.seed(r);await act('final:0');await t.answer(0);await act('nav:overview')
 assert.match(await p.innerText('.apNext .primary'),/Continue quiz/)
 await act('nav:practice');await act('mixed')
 assert.match(await p.innerText('dialog'),/Leave your unit quiz/)
 await t.press('dialog .primary');assert.match(await p.innerText('.apCount'),/Question 1 of 5/)
 await t.next();await act('nav:overview')
 // Search covers both cores, tolerates spelling variants and ranks titles first.
 await act('nav:course')
 const find=async q=>{await p.fill('#apFind',q);return p.locator('#apList .apName').allInnerTexts()}
 assert((await find('wifi')).length>2);assert.deepEqual(await find('wi-fi'),await find('Wi Fi'.replace(' ','')))
 assert.match((await find('what is DHCP'))[0],/DHCP/)
 assert((await find('why my computer keeps shutting down')).length>0)
 assert.match((await find('raid'))[0],/RAID/)
 assert((await find('2.3')).every(Boolean))
 assert.deepEqual(await find('zzqx'),[]);assert.match(await p.innerText('#apCount'),/No lessons found/)
 await p.fill('#apFind','<img src=x onerror=alert(1)>');assert.equal(await p.locator('#apList img').count(),0)
 const hits=await find('bitlocker');assert.match(hits[0],/Core 2/)
 await t.press('#apList .apRow')
 assert.equal(await p.evaluate(()=>document.body.dataset.path),'core2')
 await act('nav:course');await p.fill('#apFind','raid');await p.fill('#apFind','')
 assert.equal(await p.locator('.apUnit').count(),4)
 // The core switch keeps the current destination.
 await act('nav:progress');await act('pick:core1');assert.match(await p.innerText('.apSub'),/Core 1/)
 // Page titles follow the screen.
 assert.match(await p.title(),/^Your progress · A\+ Core 1/)
 // Notes stay with the unit and open from the lesson.
 await act('nav:course');await p.locator('.apUnit').first().evaluate(el=>{el.open=true});await t.press('.apUnit .apRow')
 await act('notes:0');await p.locator('#unitNote').pressSequentially('My note');await p.keyboard.press('Escape')
 assert.equal((await read()).notes[0],'My note')
 // Erasing names what is lost and defaults to Cancel.
 await act('nav:overview');await act('prefs');await act('reset')
 assert.match(await p.innerText('dialog'),/Erase all Core 1 progress\?.*lessons.*notes.*cannot undo/s)
 assert.equal(await p.innerText('dialog .primary'),'Cancel')
 await t.press('dialog .primary');assert.equal((await read()).notes[0],'My note')
 await act('reset');await act('apply');assert.equal((await read()).notes[0],'')
 assert.match(await p.innerText('h1'),/Start CompTIA/)
 await t.close()
 // Failed writes are visible.
 const f=await open(b);await f.enter()
 await f.p.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('denied')}})
 await f.press('.apNext .primary');assert.match(await f.p.innerText('main'),/memory only/)
 await f.close()
 console.log('Home, practice, progress, search, notes, settings, erase and honest empty states passed')
})
