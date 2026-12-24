// Work from every earlier version keeps its credit. Nobody is sent back behind an archived lab.
const {open,run}=require('../scripts/aplus-fixture.cjs'),assert=require('node:assert/strict')
run(async b=>{
 await Promise.all([['core1',1440],['core2',390]].map(async([core,width])=>{
  const t=await open(b,{core,width}),{p,act,read}=t
  await t.enter();await act('nav:practice');await act('mixed')
  const fresh=await read()
  assert.equal(fresh.version,12)
  const v11=()=>{const r=structuredClone(fresh);r.version=11;r.draft=null;delete r.lessons;delete r.check;delete r.at;return r}
  const info=()=>p.evaluate(core=>{
   const r=JSON.parse(localStorage['driftdeck.training.'+core+'.1'])
   return {done:[...document.querySelectorAll('.apUnit')].map(u=>[...u.querySelectorAll('[data-act^="course-lesson"] .apState')].filter(e=>e.textContent==='Completed').length),
    size:apCourse.units[core].map((_,i)=>apCourse.inUnit(core,i).length),version:r.version}
  },core)
  // Stopped at the old lab: every lesson counts and the quiz is ready.
  let r=v11();r.level[0]=3;r.notes[0]='Keep me'
  await t.seed(r);assert.match(await p.innerText('.apNext'),/quiz/i)
  await act('nav:course');let x=await info();assert.equal(x.done[0],x.size[0])
  await act('final:0');assert.equal((await read()).level[0],4);assert.equal((await read()).notes[0],'Keep me')
  // One or two checkpoints: matching lessons count, the rest remain.
  r=v11();r.level[0]=1;await t.seed(r);await act('nav:course');x=await info()
  assert(x.done[0]>0&&x.done[0]<x.size[0])
  // A lab in progress, a finished lab and a passed unit all survive, and the next unit stays open.
  r=v11();r.level[0]=5;r.best[0]=5;r.level[1]=4;r.runs[1]=await p.evaluate(core=>({...freshRun(courseUnits.indexOf(courseUnits.filter(u=>u.path===core)[1]),7,false),read:true,checks:1,passed:true,values:freshRun(courseUnits.indexOf(courseUnits.filter(u=>u.path===core)[1]),7,false).values.map(()=>0)}),core)
  await t.seed(r);await act('nav:course');x=await info()
  assert.deepEqual(x.done.slice(0,2),x.size.slice(0,2))
  assert.match(await p.innerText('.apPage'),/Labs are no longer part of the course/)
  await act('archive')
  assert.match(await p.locator('[data-act="course-oldLab:1"]').innerText(),/Completed/)
  // Full scores on the old three-question video checks count as finished lessons.
  const [id,base]=await p.evaluate(core=>{const L=apCourse.lists[core][2];return [L.id,L.v.base]},core)
  r=v11();r.videoBest={[id]:base};await t.seed(r);await act('nav:course');assert.equal((await info()).done[0],1)
  r.videoBest={[id]:base-1};await t.seed(r);await act('nav:course');assert.equal((await info()).done[0],0)
  // Version 5: three-choice draft, older bank size, and one answer already marked.
  const size=core==='core1'?102:96
  r=v11();r.version=5;for(const k of ['parts','exam','desk','attempts','recent','review'])delete r[k]
  r.first=Array(size).fill(0);r.first[size-1]=-1;r.last=r.first.slice()
  r.level[0]=5;r.best[0]=4;r.level[1]=1;r.notes[1]='Keep this note'
  r.draft={type:'mixed',ids:[size-1,0],unit:0,picks:[2],order:[[1,2,0],[2,0,1]],pos:0}
  await t.seed(r);await act('resume')
  assert.equal(await p.innerText('#apResult'),'Not quite');assert.equal(await p.locator('.apOption').count(),4)
  await t.next();await t.answer(3);await t.next();await act('nav:overview')
  const now=await read()
  assert.equal(now.version,12);assert.deepEqual(now.draft.order,[[1,2,0,3],[2,0,1,3]])
  assert.equal(now.last[size-1],-1);assert.equal(now.notes[1],'Keep this note');assert.deepEqual(now.level,r.level)
  // Damaged version 12 fields are refused, and the stored record is left alone.
  await act('prefs')
  const good={...now,lessons:{[id]:[3,3,4,2]},at:id,check:{id,ids:[0,1,2,3,4],order:Array(5).fill([0,1,2,3]),picks:[0],pos:0}}
  for(const bad of [{lessons:{nope:[1,1,1,1]}},{lessons:{[id]:[5,5,4,1]}},{lessons:{[id]:[1,1,6,1]}},{lessons:{[id]:[1,1,1,0]}},{lessons:[]},{at:'nope'},{at:null},
    {check:{...good.check,ids:[0,0,1,2,3]}},{check:{...good.check,ids:[0,1,2,3,99]}},{check:{...good.check,picks:[0,1,2]}},{check:{...good.check,pos:6}},{check:{...good.check,id:'nope'}},{version:13}]){
   await t.upload({...good,...bad});await p.getByText('Invalid file',{exact:false}).waitFor()
   assert.equal(await p.locator('[data-act=course-apply]').count(),0)
   await p.keyboard.press('Escape');await act('prefs')
  }
  assert.deepEqual(await read(),now)
  await t.upload(good);await act('apply');assert.deepEqual(await read(),good)
  assert.match(await p.innerText('.apNext'),/Question 1 of 5/)
  // An unreadable record is never overwritten.
  await p.evaluate(core=>localStorage.setItem('driftdeck.training.'+core+'.1','{broken'),core)
  await p.reload();await t.enter();assert.match(await p.innerText('main .alert44'),/left untouched/)
  await t.press('.apNext .primary')
  assert.equal(await p.evaluate(core=>localStorage.getItem('driftdeck.training.'+core+'.1'),core),'{broken')
  await t.fits();await t.close()
  console.log(core,'credit from versions 5 and 11, lab-stage learners, drafts, notes and damaged records passed')
 }))
})
