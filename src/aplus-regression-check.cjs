// Defects found by the independent bug hunt and the beginner sessions. Each block names the issue it covers.
// The list is in docs/APLUS-BUG-HUNT.md.
const {open,run,key}=require('../scripts/aplus-fixture.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const day=86400000
run(async b=>{
 const tests={
  async 'AP-01 a new set after an old review draft'(t){
   const {p,act,read}=t
   await t.enter();const r=await p.evaluate(()=>blankCore())
   r.first[0]=r.last[0]=r.first[1]=r.last[1]=-1
   r.draft={type:'spaced',unit:0,ids:[0],picks:[0],order:[[0,1,2,3]],pos:1}
   await t.seed(r);await act('nav:practice');await p.evaluate(()=>document.querySelector('[data-act="course-missed"]').click())
   await t.seed(r)
   await p.evaluate(()=>{history.replaceState({driftdeck:{mode:'core1',screen:'quiz',viewing:'',unit:0}},'');dispatchEvent(new PopStateEvent('popstate',{state:history.state}))})
   await act('again')
   assert.equal((await read()).draft.type,'missed')
   await p.reload();await t.enter();assert.equal(await p.locator('.alert44').count(),0)
   assert.equal((await read()).first[1],-1)
  },
  async 'AP-02 an unreadable unfinished set does not lock the core'(t){
   const {p,act,read}=t
   await t.enter();const r=await p.evaluate(()=>blankCore())
   r.level[0]=5;r.best[0]=4;r.notes[0]='Keep me';r.draft={type:'broken'}
   await t.seed(r)
   assert.equal(await p.locator('.alert44').count(),0)
   assert.match(await p.innerText('.apHome'),/1 of 5 unit quizzes passed/)
   await act('nav:practice');await act('mixed')
   const now=await read();assert.equal(now.notes[0],'Keep me');assert.equal(now.draft.type,'mixed')
   // Damage outside the unfinished set still protects the stored record.
   r.level[0]=9;await t.seed(r);assert.match(await p.innerText('.alert44'),/could not be read/)
  },
  async 'AP-03 an exam started on a fast clock'(t){
   const {p,act,read}=t
   await t.enter();await act('nav:practice');await act('examOpen');await act('examStart')
   const r=await read();r.exam.until=Date.now()+40*day;r.notes[0]='Keep me'
   await t.seed(r)
   assert.equal(await p.locator('.alert44').count(),0)
   assert.match(await p.innerText('.apNext'),/90 minutes left/)
   await act('examOpen');await p.locator('.apExam .answer').first().press('Enter')
   const x=(await read()).exam;assert(x.until<=Date.now()+90*60000&&x.answers[0]!==null)
  },
  async 'AP-04 the fifth answer counts without opening the results'(t){
   const {p,act,read}=t
   await t.enter();const [a,c]=await p.evaluate(()=>apCourse.lists.core1.slice(0,2).map(L=>L.id))
   await t.lesson(a);await act('ask:'+a)
   for(let i=0;i<5;i++){await t.answer(0);if(i<4)await t.next()}
   assert.deepEqual((await read()).lessons[a],[5,5,5,1])
   await p.reload();await t.enter();await t.lesson(c);await act('ask:'+c)
   assert.equal(await p.locator('dialog[open]').count(),0,'A finished set needs no warning')
   assert.deepEqual((await read()).lessons[a],[5,5,5,1])
   // An unfinished set is replaced only on request.
   await t.answer(0);await t.lesson(a);await act('ask:'+a)
   assert.match(await p.innerText('dialog'),/Leave your other questions\?.*question 1 of 5/s)
   assert.equal((await read()).check.id,c)
   await p.locator('dialog .secondary').press('Enter');assert.equal((await read()).check.id,a)
   // A failed write on the last answer leaves no score behind.
   for(let i=0;i<4;i++){await t.answer(1);await t.next()}
   await t.failOnce();await t.answer(1)
   assert.match(await p.innerText('#apNeed'),/not saved/);assert.deepEqual((await read()).lessons[a],[5,5,5,1])
   await t.answer(1);assert.deepEqual((await read()).lessons[a],[5,0,5,2])
  },
  async 'AP-05 the fifth unit quiz answer completes the unit'(t){
   const {p,act,read}=t
   await t.enter();const r=await p.evaluate(()=>blankCore())
   r.level[0]=3;await t.seed(r);await act('nav:course');await act('final:0')
   for(let i=0;i<5;i++){await t.answer(0);if(i<4)await t.next()}
   const x=await read();assert.equal(x.level[0],5);assert.equal(x.best[0],5)
   await p.reload();await t.enter();await act('nav:practice');await act('mixed')
   assert.equal(await p.locator('dialog[open]').count(),0);assert.equal((await read()).level[0],5)
  },
  async 'AP-06 an unreadable record can be saved before it is replaced'(t){
   const {p,act}=t
   await p.evaluate(k=>localStorage.setItem(k,'{"version":12,"note":"mine"'),key('core1'));await p.reload();await t.enter()
   await act('prefs');assert.match(await p.innerText('dialog'),/Save unreadable copy/)
   const [d]=await Promise.all([p.waitForEvent('download'),p.locator('dialog [data-act="course-backup"]').press('Enter')])
   assert.equal(fs.readFileSync(await d.path(),'utf8'),'{"version":12,"note":"mine"')
   assert.match(await p.innerText('#courseMessage'),/Download requested/)
   await act('reset');assert.match(await p.innerText('dialog'),/also replaces the saved record that could not be read/)
  },
  async 'AP-07 Back moves between screens and question pages offer one way out'(t){
   const {p,act}=t
   await p.setViewportSize({width:390,height:844})
   await t.enter();await act('nav:course');const id=await p.evaluate(()=>apCourse.lists.core1[1].id)
   await act('lesson:'+id);await act('ask:'+id)
   assert.equal(await p.locator('[data-act="course-pick:choose"]').count(),0)
   assert.equal(await p.locator('.courseBack').count(),1)
   await p.goBack();assert.equal(await p.locator('.apLesson').getAttribute('data-lesson'),id)
   await p.goBack();assert.equal(await p.locator('#apFind').count(),1)
   await p.goBack();assert.equal(await p.locator('.apHome').count(),1)
   assert.equal(await p.locator('.apBar .courseBack').innerText(),'Certifications')
   await p.goBack();assert.equal(await p.locator('.certBook').count(),3)
   await p.goForward();assert.equal(await p.locator('.apHome').count(),1)
   await p.reload();assert.equal(await p.locator('.apHome').count(),1,'The app reopens on the course in use')
  },
  async 'AP-08 every practice and exam question links to the lesson that teaches it'(t){
   const {p,act}=t
   const missing=await p.evaluate(()=>{
    const out=[]
    for(const path of ['core1','core2']){
     const list=[...courseUnits.filter(u=>u.path===path).flatMap(u=>u.guide.map(g=>g.reviewId)),...coursePractice[path].map(q=>q.reviewId),...reservedData[path].map(q=>q.reviewId)]
     for(const id of list)if(apCourse.get(practiceLessons[id])?.path!==path)out.push(id)
    }
    return out
   })
   assert.deepEqual(missing,[])
   const title=q=>p.evaluate(q=>{for(const path of ['core1','core2'])for(const r of [...coursePractice[path],...reservedData[path]])if(r[1].includes(q))return apCourse.get(practiceLessons[r.reviewId]).title},q)
   assert.match(await title('Both offer native HDMI'),/HDMI/)
   // From an exam answer to its lesson and back to the same answer.
   await t.enter();await act('nav:practice');await act('examOpen');await act('examStart');await act('examSubmit');await act('examFinish')
   assert.match(await p.innerText('main'),/5 topics share the lowest score, 0%/)
   assert.equal(await p.locator('.apNav').count(),1)
   await p.locator('.unitReview summary').nth(1).press('Enter')
   const link=p.locator('.unitReview').nth(1).locator('[data-act^="course-examRead"]').nth(2),name=await link.getAttribute('data-act')
   await link.press('Enter');assert.equal(await p.locator('.apLesson').count(),1)
   assert.match(await p.innerText('.apWhere'),/Back to exam results/);await act('examOpen')
   assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),name)
   await act('nav:progress');await act('examOpen');assert.match(await p.innerText('h1'),/of 90 correct/)
  },
  async 'AP-09 the weakest topic needs something to compare with'(t){
   const {p,act}=t
   await t.enter();const r=await p.evaluate(()=>blankCore())
   for(let i=0;i<5;i++)r.first[i]=r.last[i]=1
   await t.seed(r);await act('nav:progress')
   assert.doesNotMatch(await p.innerText('main'),/Weakest so far/)
   for(let i=5;i<10;i++)r.first[i]=r.last[i]=i<8?1:-1
   await t.seed(r);await act('nav:progress');assert.match(await p.innerText('main'),/Weakest so far: Networking/)
  },
  async 'AP-10 Home suggests the first unfinished lesson'(t){
   const {p,act}=t
   await t.enter();const ids=await p.evaluate(()=>apCourse.inUnit('core1',0).map(L=>L.id))
   await t.lesson(ids[3]);await act('nav:overview')
   assert.equal(await p.locator('.apNext .primary').getAttribute('data-act'),'course-lesson:'+ids[0])
  },
  async 'AP-11 two windows'(t){
   const {p,act,ctx}=t
   await t.enter();const q=await ctx.newPage();await q.goto(p.url())
   await q.locator('[data-act="course-nav:course"]').click()
   await act('nav:overview');await t.press('.apNext .primary');await act('notes:0');await p.locator('#unitNote').fill('From the first window')
   await q.waitForFunction(()=>document.querySelector('.apUnit [data-act="course-notes:0"]'))
   await q.locator('[data-act="course-notes:0"]').click();assert.equal(await q.inputValue('#unitNote'),'From the first window')
   await q.locator('#unitNote').fill('From the second');await q.close()
   assert.equal((await t.read()).notes[0],'From the second');assert.equal(await p.locator('.alert44').count(),0)
  },
  async 'AP-12 Course keeps the search and open units'(t){
   const {p,act}=t
   await t.enter();await act('nav:course');await p.locator('.apUnit summary').nth(2).press('Enter')
   await act('prefs');await p.keyboard.press('Escape')
   assert(await p.locator('.apUnit').nth(2).evaluate(el=>el.open))
   await p.fill('#apFind','printer');const n=await p.locator('.apRow').count()
   await p.locator('.apRow').first().press('Enter');await act('nav:course')
   assert.equal(await p.inputValue('#apFind'),'printer');assert.equal(await p.locator('.apRow').count(),n)
   await act('nav:overview');await act('nav:course');assert.equal(await p.inputValue('#apFind'),'')
   assert(await p.locator('.apUnit').nth(2).evaluate(el=>el.open))
   // A result from the other core says so in the lesson.
   await p.fill('#apFind','ransomware');await p.locator('.apRow').first().press('Enter')
   assert.match(await p.innerText('.apOutline summary'),/^Core 2/)
  },
  async 'AP-13 exam answers are easy to tell apart'(t){
   const {p,act}=t
   await t.enter();await act('nav:practice');await act('examOpen');await act('examStart')
   await p.locator('.apExam .answer').first().press('Enter')
   assert.match(await p.locator('.apExam .answer').first().innerText(),/Selected/)
   assert.equal(await p.locator('.apExam .answer').first().evaluate(el=>getComputedStyle(el).boxShadow),'none')
   await act('examList')
   const [done,open]=await p.locator('.examMap button').evaluateAll(els=>els.slice(0,2).map(el=>getComputedStyle(el).backgroundColor))
   assert.notEqual(done,open);assert.match(done,/^rgb\(19\d, 20\d, 20\d\)$/)
   await p.keyboard.press('Escape');await act('examSubmit')
   assert.equal(await p.locator('dialog .primary').innerText(),'Keep working')
  },
  async 'AP-14 messages show inside Settings and Restore counts lessons'(t){
   const {p,act}=t
   await t.enter();await t.press('.apNext .primary');const id=(await t.read()).at
   await act('ask:'+id);await t.finish(5);await act('prefs')
   const file=await t.save('both');assert.match(await p.innerText('#courseMessage'),/Download requested/)
   await t.upload(file.data);await p.locator('dialog [data-act="course-apply"]').waitFor()
   assert.match(await p.innerText('dialog'),/Core 1 · 1 of 62 lessons/)
  },
  async 'AP-15 phone with doubled text'(t){
   const {p,act}=t
   await p.setViewportSize({width:390,height:844});await t.enter()
   await p.evaluate(()=>document.documentElement.style.fontSize='200%')
   for(const s of ['nav:overview','nav:course','nav:practice','nav:progress']){await act(s);await t.fits()}
   await act('nav:overview');await t.press('.apNext .primary');await t.fits()
   await act('prefs');const box=await p.locator('dialog .modalHead button').boundingBox();assert(box.y>=0)
  }
 }
 const names=Object.keys(tests)
 const failed=[]
 for(let i=0;i<names.length;i+=5)await Promise.all(names.slice(i,i+5).map(async name=>{
  const t=await open(b)
  await t.ctx.addInitScript(()=>{window.blankCore=()=>{const r=JSON.parse(localStorage.getItem('driftdeck.training.core1.1')||'null');if(!r)throw Error('Open a lesson first');Object.assign(r,{lessons:{},at:'',check:null});return r}})
  try{
   // Saving anything once gives the tests a genuine empty record to build on.
   await t.p.reload();await t.enter()
   if(!/AP-(03|10|11|12|07)/.test(name)){const id=await t.p.evaluate(()=>apCourse.lists.core1[0].id);await t.lesson(id);await t.act('nav:overview')}
   await tests[name](t);await t.close()
  }catch(e){failed.push(name);console.error(name,e)}
 }))
 assert.deepEqual(failed,[])
 console.log(names.length+' reported defects stay fixed')
})
