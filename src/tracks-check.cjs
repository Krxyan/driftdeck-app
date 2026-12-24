const fixtureChoice=require('../scripts/fixture-choice.cjs')
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
const p=await b.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}),errors=[],requests=[]
p.setDefaultTimeout(5000)
p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
p.on('request',r=>requests.push(r.url()))
let file=require('node:path').join(__dirname,'..','index.html')
await p.route('**/*',r=>r.fulfill({path:file,contentType:'text/html'}));await p.goto('https://daywatch.invalid/')
await p.evaluate(()=>{document.querySelector('[data-act="course-pick:security"]').click();enter(0);checkpoint(0);S.notes[0]='Old note';S.reduce=true;save()})
await p.reload()
assert.deepEqual(await p.evaluate(()=>[S.notes[0],S.engine.reduce,S.levels[0],sourceBroken]),['Old note',true,1,false])
const hit=async act=>p.locator('[data-act="'+act+'"]:visible').first().click()
const tap=async a=>hit('course-'+a)
const state=k=>p.evaluate(k=>JSON.parse(localStorage.getItem('driftdeck.training.'+k+'.1')),k)
assert.equal(await p.locator('.certBook').count(),3)
const reply=async value=>{
 const at=(await fixtureChoice(p,'core1',value)).split(':')[1]
 await p.locator('[name=apChoice]').nth(at).check();await p.click('#apForm .primary')
}
await tap('pick:core1');await tap('nav:course');await p.locator('.apUnit').nth(2).locator('summary').click()
assert.match(await p.locator('.apUnit').nth(2).innerText(),/Opens after unit 2.*questions open after you pass the Networking quiz/s)
await p.locator('[data-act="course-quizInfo:2"]').dispatchEvent('click');assert.equal(await state('core1'),null)
await tap('nav:practice');await tap('mixed');await reply(1);await tap('next');await reply(0);const draft=(await state('core1')).draft
await tap('nav:practice');await tap('pick:choose');await tap('pick:net');await tap('mixed');await tap('answer:0')
await tap('pick:choose');await tap('pick:security');assert.match(await p.innerText('main'),/Integrity/)
await p.reload();assert.equal(await p.locator('.certBook').count(),3);await tap('pick:core1');await tap('resume')
assert.deepEqual((await state('core1')).draft,draft)
assert.match(await p.innerText('main'),/Question 2 of 10/)
await tap('nav:practice');await tap('prefs')
const [dl]=await Promise.all([p.waitForEvent('download'),tap('backup')]);assert.equal(dl.suggestedFilename(),'Driftdeck-core1.json')
const raw=fs.readFileSync(await dl.path())
await tap('reset');await tap('apply');assert.equal((await state('core1')).draft,null)
await tap('prefs');const upload=buf=>p.setInputFiles('#courseImport',{name:'demo.json',mimeType:'application/json',buffer:buf})
await upload(raw);await tap('apply');assert.deepEqual((await state('core1')).draft,draft)
await tap('pick:core2');await tap('prefs');await upload(raw);await p.locator('#courseMessage').filter({hasText:'Invalid'}).waitFor();assert.equal(await state('core2'),null)
await hit('close');await p.locator('.apNext .primary').click();await tap('notes:0');await p.fill('#unitNote','<img src=bad onerror=alert(0)>');await hit('close')
assert.equal((await state('core2')).notes[0],'<img src=bad onerror=alert(0)>')
await tap('notes:0');assert.equal(await p.locator('dialog img').count(),0);await hit('close')
console.log('Legacy preference recovery, locks, switching, persistence, escaping, export, restore and cross-core rejection passed')
// Archived A+ activities open from Settings, still work, and never move the course.
for(const [path,length] of [['core1',5],['core2',4]]){
 if(path==='core2'&&!await p.locator('[data-act="course-pick:core2"]').count())await tap('nav:overview')
 await tap('pick:choose');await tap('pick:core1');if(path==='core2')await tap('pick:core2')
 await tap('prefs');await tap('archive')
 const before=await state(path)
 await p.evaluate(length=>{
  const click=k=>{const b=document.querySelector('[data-act="course-'+k+'"]:not(:disabled)');if(!b)throw Error('Missing '+k);b.click()}
  for(let i=0;i<length;i++){
   click('oldMatch:'+i)
   document.querySelectorAll('[data-match-unit]').forEach(el=>{el.value=String((Number(el.dataset.matchUnit)+1)%3)});click('lab')
   if(/correct\.|All/i.test(document.querySelector('#unitFeedback').innerText)&&!/Review|not|again/i.test(document.querySelector('#unitFeedback').innerText))throw Error('Wrong matches accepted')
   document.querySelectorAll('[data-match-unit]').forEach(el=>{el.value=el.dataset.matchUnit});click('lab')
   if(!document.querySelector('#unitFeedback').innerText.trim())throw Error('No matching result')
   click('archive');click('oldLab:'+i)
   if(document.querySelector('[data-act="course-ticket:0"]'))click('ticket:0')
   click('inspect');click('verify')
   for(let n=0;n<5;n++){
    const el=document.querySelector('[data-setting="'+n+'"]')
    if(el){el.value='0';el.dispatchEvent(new Event('change',{bubbles:true}))}
   }
   click('verify')
   if(/Check failed/.test(document.querySelector('#benchResult')?.innerText??''))throw Error('Repaired simulation did not pass')
   click('archive')
  }
 },length)
 const after=await state(path)
 assert(after.runs.every(r=>r.passed));assert.deepEqual(after.level,before.level);assert.deepEqual(after.lessons,before.lessons)
 assert.equal(await p.locator('[data-act^="course-oldLab"] .apState').filter({hasText:'Completed'}).count(),length)
 await p.reload();await tap('pick:core1');if(path==='core2')await tap('pick:core2')
 assert.deepEqual(await state(path),after)
 console.log(path,length,'archived simulations and matching sets, saved separately from the course')
}
await tap('pick:choose')
for(const [path,length] of [['net',5]]){
 await tap('pick:'+path)
 await p.evaluate(({path,length})=>{
 const click=(k)=>{const btn=document.querySelector('[data-act="course-'+k+'"]:not(:disabled)');if(!btn||btn.disabled)throw Error('Missing '+k+' on '+document.querySelector('h1').innerText);btn.click()}
 const get=()=>JSON.parse(localStorage.getItem('driftdeck.training.'+path+'.1'))
 for(let i=0;i<length;i++){
  click('unit:'+i)
  for(let j=0;j<3;j++){
   click('check:'+((j+1)%3));if(get()?.level[i]>j)throw Error('bypass')
   click('check:'+j);click('step:'+(j+1))
  }
  click('lab');if(get().level[i]!==3)throw Error('lab bypass')
  document.querySelectorAll('[data-match-unit]').forEach(el=>{el.value=el.dataset.matchUnit})
  click('lab');click('ticket:0');click('inspect');click('verify')
  if(get().level[i]!==3)throw Error('faulty simulation passed')
  if(path==='net'&&i===0){
   const mask=ticketSpec(9,get().runs[i].seed).fields[0][1]
   for(const el of document.querySelectorAll('.maskBits button')){
    const bit=Number(el.dataset.act.split(':')[1])
    if(Boolean(Number(mask)&bit)!==(el.getAttribute('aria-pressed')==='true'))document.querySelector('[data-act="course-bit:'+bit+'"]').click()
   }
  }
  for(let n=0;n<5;n++){
   const select=document.querySelector('[data-setting="'+n+'"]')
   if(select){select.value='0';select.dispatchEvent(new Event('change',{bubbles:true}))}
  }
  click('verify')
  if(!get().runs[i].passed)throw Error('simulation did not unlock')
  click('step:4');click('final:'+i)
  if(document.querySelector('dialog[open] [data-act="course-replace"]'))click('replace')
  const play=n=>{for(let j=0;j<5;j++){click('answer:'+(j<n?0:1));click('next')}}
  play(3);if(get().level[i]!==4)throw Error('under 80 passed')
  const initial=get().draft.ids
  click('repeat')
  if(get().draft.ids.some(id=>initial.includes(id)))throw Error('Repeated final form')
  play(4);if(get().level[i]!==5)throw Error('80 failed')
  click('home')
 }
 },{path,length})
 assert.deepEqual((await state(path)).level,Array(length).fill(5))
 await tap('missed');assert.match(await p.innerText('.courseMeta'),/Review missed/)
 await tap('pick:choose');await p.reload()
 assert.equal(await p.locator('.certBook').count(),3)
 console.log(path,length,'units including checkpoints, labs, 60% block, 80% pass, retry missed and reload verified')
}
await tap('pick:security')
assert.deepEqual(await p.evaluate(()=>[S.notes[0],S.levels[0],sourceBroken]),['Old note',1,false])
await hit('settings');await p.locator('[data-pref=compact]').check();await hit('close');await p.reload()
assert(await p.evaluate(()=>S.engine.compact&&S.engine.reduce&&!sourceBroken))
assert.deepEqual(errors,[]);assert(requests.every(u=>u==='https://daywatch.invalid/'))
console.log('All independent profiles, Security+ and offline checks passed')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
