// Finish both A+ courses through the real controls, from an empty profile to the last unit quiz.
const {open,run}=require('../scripts/aplus-fixture.cjs'),assert=require('node:assert/strict')
run(async b=>{
 await Promise.all([['core1',390,62],['core2',1440,74]].map(async([core,width,total])=>{
  const t=await open(b,{core,width}),{p,act,read}=t
  // The first lesson is one press from Home, and coming back is one press as well.
  await t.enter()
  assert.match(await p.innerText('h1'),core==='core1'?/Start CompTIA A\+ Core 1/:/Start CompTIA A\+ Core 2/)
  assert.equal(await p.locator('.apPage .primary').count(),1)
  await t.press('.apNext .primary')
  const first=(await read()).at
  assert.equal(await p.locator('.apLesson').getAttribute('data-lesson'),first)
  assert.equal(await p.locator('.apLesson .primary').count(),1)
  await p.reload();await t.enter()
  assert.match(await p.innerText('.apNext .primary'),/Continue lesson/)
  await t.press('.apNext .primary')
  assert.equal(await p.locator('.apLesson').getAttribute('data-lesson'),first)
  // Three of five does not finish a lesson. Four of five does, and a worse retry never undoes it.
  await act('ask:'+first);await t.finish(3)
  assert.match(await p.innerText('h1'),/3 of 5 correct/)
  assert.match(await p.innerText('.apResults .primary'),/Read the lesson again/)
  assert.deepEqual((await read()).lessons[first],[3,3,3,1])
  await act('ask:'+first);await t.finish(4)
  assert.match(await p.innerText('main'),/Lesson completed/)
  await act('lesson:'+first);await act('ask:'+first);await t.finish(0)
  assert.deepEqual((await read()).lessons[first],[3,0,4,3])
  assert.match(await p.innerText('main'),/stays completed/)
  await act('lesson:'+first);assert.match(await p.innerText('.apFinish'),/Lesson completed.*Best score 4 of 5/s)
  await t.fits();await act('nav:course');await t.fits()
  // The rest of the course runs inside the page to keep the check quick.
  const seen=await p.evaluate(async core=>{
   const read=()=>JSON.parse(localStorage.getItem('driftdeck.training.'+core+'.1'))
   const click=(s,why)=>{const el=document.querySelector(s);if(!el||el.disabled)throw Error('Missing '+s+' '+(why||'')+' on '+document.querySelector('h1').innerText);el.click()}
   const act=a=>click('[data-act="course-'+a+'"]')
   const answer=(lesson,right)=>{
    const r=read(),x=lesson?r.check:r.draft
    if(document.querySelector('.apFeedback,.apOption strong'))throw Error('Answer shown early')
    const at=x.order[x.pos].indexOf(right?0:1),el=document.querySelectorAll('[name=apChoice]')[at]
    el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}))
    document.querySelector('#apForm').requestSubmit()
    if(!document.querySelector('.apFeedback h2').innerText.startsWith(right?'Correct':'Not quite'))throw Error('Wrong feedback')
    click('.apFeedback .primary')
   }
   const units=apCourse.units[core],visited=[]
   for(let i=0;i<units.length;i++){
    if(i+1<units.length){
     // A locked unit can be read. Its questions and quiz stay closed.
     const ahead=apCourse.inUnit(core,i+1)[0].id
     act('nav:course');act('lesson:'+ahead)
     if(document.querySelector('.apFinish [data-act^="course-ask"]'))throw Error('Locked questions')
     act('nav:course');act('quizInfo:'+(i+1))
     if(!document.querySelector('.apNav'))throw Error('Locked quiz opened')
    }
    for(const L of apCourse.inUnit(core,i)){
     act('nav:course');act('lesson:'+L.id);visited.push(L.id)
     for(const h of ['What you need to know','How it works','Example','Common mistake','Words in this lesson'])
      if(![...document.querySelectorAll('.apLesson h2')].some(x=>x.innerText===h))throw Error(L.id+' '+h+' '+document.querySelector('main').innerText.slice(0,500))
     if(document.querySelectorAll('.apLesson .primary').length!==1)throw Error('Primary actions '+L.id)
     if(document.documentElement.scrollWidth>innerWidth)throw Error('Overflow '+L.id)
     act('ask:'+L.id)
     for(let j=0;j<5;j++)answer(true,j>0)
     if(read().lessons[L.id][2]<4)throw Error('Not completed '+L.id)
    }
    act('nav:overview');act('final:'+i)
    if(read().level[i]!==4)throw Error('Quiz level')
    for(let j=0;j<5;j++)answer(false,j<3)
    if(read().level[i]!==4)throw Error('Under 80% passed')
    const ids=read().draft.ids
    act('final:'+i)
    if(read().draft.ids.some(id=>ids.includes(id)))throw Error('Repeated quiz set')
    for(let j=0;j<5;j++)answer(false,j<4)
    if(read().level[i]!==5)throw Error('80% did not pass')
   }
   return visited
  },core)
  assert.equal(new Set(seen).size,total)
  await act('nav:overview')
  assert.match(await p.innerText('.apHome'),/Take a practice exam/)
  assert.match(await p.innerText('.apHome'),new RegExp(total+' of '+total+' lessons completed'))
  await act('nav:progress')
  assert.match(await p.innerText('.apStats'),new RegExp(total+' of '+total))
  await p.reload();await t.enter();await act('nav:course')
  assert.equal(await p.locator('.apUnit').count(),core==='core1'?5:4)
  assert.equal(await p.locator('.apUnit summary').filter({hasText:'Completed'}).count(),core==='core1'?5:4)
  await t.close()
  console.log(core,total,'lessons, unit quizzes, 80% rule, locks, resume and completion passed')
 }))
})
