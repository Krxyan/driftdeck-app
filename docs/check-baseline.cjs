// Regression checks for first-answer retention and independent unit quizzes.
// Pass this script a path to another offline 4.7 HTML build to compare editions.
const fixtureChoice=require('../scripts/fixture-choice.cjs')
const { chromium }=require('playwright')
const { resolve }=require('node:path')
const assert=require('node:assert/strict')
const {open}=require('../scripts/aplus-fixture.cjs')
const file=resolve(process.argv[2] || resolve(__dirname,'..','index.html'))
// A+ has its own screens. Same two rules: a first answer is never rewritten, and
// unit quiz questions never appear in practice.
async function aplus(browser,core,count){
 const t=await open(browser,{core}),{p,act,read}=t
 await t.enter();await act('nav:practice');await act('mixed')
 const id=(await read()).draft.ids[0]
 await t.answer(1);assert.equal((await read()).first[id],-1)
 await p.reload();await t.enter();await act('resume');assert.equal(await p.innerText('#apResult'),'Not quite')
 await p.locator('.apWhere .courseBack').press('Enter');await act('missed');await t.finish(1);await act('nav:practice')
 let r=await read()
 console.log(core,'incorrect answer, retry correctly. Recorded first, latest:',r.first[id],r.last[id])
 assert.equal(r.first[id],-1);assert.equal(r.last[id],1);assert.equal(r.level[0],0)
 await act('prefs');const {data}=await t.save('backup')
 await act('reset');await act('apply');await act('prefs');await t.upload(data);await act('apply');await p.reload();await t.enter()
 assert.deepEqual(await read(),r)
 // Open every unit, then compare each quiz with everything practice can offer.
 r.level=r.level.map((_,i)=>i+1<count?5:3);r.best=r.best.map((_,i)=>i+1<count?4:0);r.draft=null;await t.seed(r)
 let overlap=0
 for(let i=0;i<count;i++){
  const practice=new Set()
  for(const kind of ['mixed','cases:'+i,'mixed']){
   await t.click('nav:practice');await t.click(kind);(await read()).draft.ids.forEach(id=>practice.add(id));await t.finish(10)
  }
  await t.click('nav:course');await t.click('final:'+i)
  const final=(await read()).draft.ids;assert.equal(final.length,5)
  overlap+=final.filter(id=>practice.has(id)).length
  assert(final.every(id=>id>=count*5&&id<count*15)&&[...practice].every(id=>id<count*5||id>=count*15))
  await t.finish(5)
 }
 console.log(core,overlap,'of',count*5,'unit quiz IDs available in practice')
 assert.equal(overlap,0);await t.close()
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try {
  if(!process.argv[2])for(const [core,count] of [['core1',5],['core2',4]])await aplus(browser,core,count)
  for (const [key,count] of [['net',5]]) {
   const p=await browser.newPage({reducedMotion:'reduce'})
   p.setDefaultTimeout(3000)
   await p.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({path:file,contentType:'text/html'}):r.abort())
   await p.goto('https://driftdeck.invalid/')
   const click=act=>p.locator('[data-act="course-'+act+'"]:visible').first().evaluate(el=>el.click())
   const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem('driftdeck.training.'+k+'.1')),key)
   // Older profiles and Network+ use canonical action IDs. Current A+ exposes
   // only display positions. Keep the same correct/incorrect assertions.
   const answer=async value=>{
    const legacy=key==='net'||(await read()).version<11||process.argv.includes('--legacy-actions')
    await click(legacy?'answer:'+value:await fixtureChoice(p,key,value))
   }
   async function select(){
    if(key==='core2'&&!await p.locator('[data-act="course-pick:core2"]').count())await click('pick:core1')
    await click('pick:'+key)
   }
   await select()
   await click('domain:0')
   const id=(await read()).draft.ids[0]
   await answer(1)
   assert.equal((await read()).first[id],-1)
   await p.reload();await select();await click('resume')
   assert.ok((await p.locator('.courseFeedback').innerText()).includes('Review'))
   await click('home')
   await click('mixed')
   await click('replace')
   await click('home')
   await click('domain:0')
   await click('replace')
   for(let j=0;j<5;j++){await answer(0);await click('next')}
   let r=await read()
   console.log(key, 'incorrect answer, replace, retry correctly. Recorded first, latest:',r.first[id],r.last[id])
   assert.equal(r.first[id],-1)
   assert.equal(r.last[id],1)
   assert.equal(r.level[0],0)
   await click('home')
   await click('prefs')
   const [download]=await Promise.all([p.waitForEvent('download'),click('backup')])
   const buffer=require('node:fs').readFileSync(await download.path())
   await click('reset');await click('apply')
   await click('prefs')
   await p.setInputFiles('#courseImport',{name:'practice.json',mimeType:'application/json',buffer})
   await click('apply')
   await p.reload();await select()
   assert.deepEqual(await read(),r)
   let overlap=0
   for(let i=0;i<count;i++){
    await click('domain:'+i)
    const practice=(await read()).draft.ids
    for(let j=0;j<5;j++){await answer(0);await click('next')}
    await click('home')
    await click('unit:'+i)
    for(let j=0;j<3;j++){await click('check:'+j);await click('step:'+(j+1))}
    await p.locator('[data-match-unit]').evaluateAll(els=>els.forEach(e=>e.value=e.dataset.matchUnit))
    await click('lab')
    await click('ticket:1')
    await click('inspect')
    await p.evaluate(()=>{
     for(const el of document.querySelectorAll('.maskBits button')){
      const bit=Number(el.dataset.act.split(':')[1])
      const prefix=Number(document.querySelector('.benchConsole p').innerText.match(/\/(\d+)/)[1])
      const mask=256-2**(32-prefix)
      if(Boolean(mask&bit)!==(el.getAttribute('aria-pressed')==='true'))document.querySelector('[data-act="course-bit:'+bit+'"]').click()
     }
     for(let n=0;n<5;n++){
      const el=document.querySelector('[data-setting="'+n+'"]')
      if(el){el.value='0';el.dispatchEvent(new Event('change',{bubbles:true}))}
     }
    })
    await click('verify')
    await click('step:4')
    await click('final:'+i)
    const final=(await read()).draft.ids
    overlap+=final.filter(id=>practice.includes(id)).length
    for(let j=0;j<5;j++){await answer(0);await click('next')}
    await click('home')
   }
   console.log(key,overlap,'of',count*5,'unit quiz IDs available in topic practice')
   assert.equal(overlap,0)
   await p.close()
  }
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
