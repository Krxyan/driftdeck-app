const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  for(const [k,width,targets] of [['core1',1440,[12,21,22,10,25]],['core2',390,[25,25,21,19]]]){
   const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
   p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
   await p.goto(pathToFileURL('index.html').href)
   const act=name=>p.locator('[data-act="course-'+name+'"]:visible').first().press('Enter')
   const exam=name=>act('exam'+name)
   const path='driftdeck.training.'+k+'.1'
   const record=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),path)
   const select=async()=>{await act('pick:core1');if(k==='core2')await act('pick:core2')}
   const practice=async()=>{await act('nav:practice');await exam('Open')}
   const fits=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
   await select()
   await act('nav:progress');assert.match(await p.innerText('.apDomains'),/Not tested/);assert.match(await p.innerText('.apPage'),/No practice exams yet/)
   await act('nav:overview');await p.locator('.apNext .primary').press('Enter');await act('notes:0');await p.locator('#unitNote').pressSequentially('Earlier work');await p.keyboard.press('Escape')
   await practice();await exam('Start')
   await fits()
   assert.match(await p.innerText('#apClock'),/^(90:00|89:\d\d)$/)
   const pick=async n=>{const x=(await record()).exam;await exam('Pick:'+x.order[x.pos].indexOf(n))}
   await pick(3);await pick(0);await exam('Flag');await exam('List')
   assert.equal(await p.locator('.examMap button').count(),90)
   assert.match(await p.locator('.examMap button').first().getAttribute('aria-label'),/Answered, flagged/)
   // A double-click on Next moves one question and leaves the new one unanswered.
   await exam('Jump:3');const next3=p.locator('[data-act="course-examJump:4"]:visible').first()
   if(await next3.count()){await next3.dblclick();assert.equal((await record()).exam.pos,4);assert.equal((await record()).exam.answers[4],null);assert.equal(await p.locator('dialog[open]').count(),0)}
   else throw Error('No Next button')
   await exam('List')
   await exam('Jump:89');await pick(1)
   const x=(await record()).exam
   assert.equal(new Set(x.ids).size,90)
   assert(x.flags[0]&&x.answers[0]===0&&x.answers[89]===1)
   const counts=await p.evaluate(({k,ids})=>{
    const units=courseUnits.filter(u=>u.path===k),n=units.length
    const mapping=units.flatMap((u,i)=>u.guide.map(()=>i)).concat(coursePractice[k].map(q=>parseInt(q[0])-1))
    return units.map((_,i)=>ids.filter(id=>id>=10000?parseInt(reservedData[k][id-10000][0])===i+1:id<5*n?Math.floor(id/5)===i:id>=15*n&&mapping[id-15*n]===i).length)
   },{k,ids:x.ids})
   assert.deepEqual(counts,targets)
   await p.reload();await act('pick:choose')
   await act('returnExam:'+k)
   assert.match(await p.innerText('.examLine'),/90 of 90/)
   await act('nav:overview')
   assert.match(await p.getAttribute('.apCores [aria-pressed=true]','aria-label'),/timer running/)
   assert.equal(await p.locator('.apNext .primary').innerText(),'Return to exam')
   assert.match(await p.innerText('.apNext'),/2 of 90 answered/)
   await exam('Open')
   assert.deepEqual((await record()).exam,x)
   assert.match(await p.innerText('.examLine'),/90 of 90/)
   await exam('Submit');assert.match(await p.innerText('dialog[open]'),/88 unanswered · 1 flagged/)
   await p.keyboard.press('Escape')
   assert.equal((await record()).exam.submitted,false)
   await act('prefs')
   const [file]=await Promise.all([p.waitForEvent('download'),act('both')])
   const copy=JSON.parse(fs.readFileSync(await file.path()))
   assert.deepEqual(copy[k].exam,x)
   const importFile=obj=>p.setInputFiles('#courseImport',{name:'study.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))})
   const broken=structuredClone(copy)
   broken[k].exam.ids[0]=broken[k].exam.ids[1]
   await importFile(broken);await p.getByText('Invalid file',{exact:false}).waitFor()
   const invalid=structuredClone(copy)
   invalid[k].exam.until=Number.MAX_SAFE_INTEGER
   await importFile(invalid);await p.getByText('Invalid file',{exact:false}).waitFor()
   await importFile(copy);await act('apply');await practice();await exam('Submit')
   if(k==='core1'){
    await p.evaluate(key=>{
     const set=Storage.prototype.setItem
     Storage.prototype.setItem=function(k,v){
      if(k===key){Storage.prototype.setItem=set;throw Error('Write denied')}
      return set.call(this,k,v)
     }
    },path)
    await exam('Finish')
    assert.match(await p.innerText('#apSubmitError'),/Could not save/)
    assert.equal(await p.locator('.examAnswer').count(),0)
    assert.equal((await record()).exam.submitted,false)
    await exam('Finish')
   }
   else{
    await p.evaluate(()=>{const now=Date.now();Date.now=()=>now+5401000})
    await p.getByText(/Time expired/).first().waitFor()
    assert.equal(await p.locator('dialog[open]').count(),0)
   }
   assert.match(await p.innerText('h1'),/1% · 1 of 90 correct/)
   assert.equal(await p.locator('.examAnswer').count(),90)
   assert.equal(await p.locator('.unitReview').count(),targets.length)
   await p.locator('.unitReview summary').first().press('Enter')
   await p.locator('.examAnswer button:visible').first().press('Enter')
   // The lesson that teaches the question opens, with a way back to the same answer.
   assert(await p.locator('.apLesson').count());await exam('Open');await fits()
   assert(await p.evaluate(()=>document.activeElement.matches('.examAnswer button')))
   const r=await record()
   assert.equal(r.notes[0],'Earlier work');assert(!r.level.some(Boolean));assert(!r.last.some(Boolean))
   assert(x.ids.every(n=>n>=10000&&n%2===0))
   await exam('Again');await exam('Start')
   const next=await record()
   assert(next.exam.ids.every(n=>n>=10000&&!x.ids.includes(n)))
   assert.deepEqual(next.attempts,[[1,1]])
   await exam('Submit');await exam('Finish');await exam('Again');await exam('Start')
   assert.deepEqual((await record()).exam.ids.sort(),x.ids.sort())
   // The clock can run out while the learner is reading elsewhere. Focus and page stay put.
   await p.locator('.apWhere .courseBack').press('Enter');await act('nav:progress');await p.locator('.apBar [data-act="course-nav:practice"]').focus()
   await p.evaluate(()=>{const now=Date.now();Date.now=()=>now+5401000})
   await p.locator('#studyStatus').filter({hasText:/time expired/i}).waitFor({state:'attached'})
   assert(await p.evaluate(()=>document.activeElement.matches('[data-act="course-nav:practice"]')))
   assert.equal(await p.locator('h1').innerText(),'Your progress')
   await act('nav:practice');await fits()
   await exam('Open');assert.match(await p.innerText('h1'),/of 90 correct/)
   assert.deepEqual(errors,[])
   console.log(k,width,'exam weights, keyboard, flags, edits, reload, restore, submission, domain results and reading links passed')
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
