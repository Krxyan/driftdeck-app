// Shared steps for A+ browser checks. Every page starts with an empty, isolated profile.
const assert=require('node:assert/strict'),fs=require('node:fs')
const {pathToFileURL}=require('node:url'),path=require('node:path')
const key=core=>'driftdeck.training.'+core+'.1'
const file=path.resolve(__dirname,'../index.html')
async function open(browser,{core='core1',width=1440,height=900,url,context={}}={}){
 const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',...context})
 const p=await ctx.newPage(),errors=[],requests=[]
 p.setDefaultTimeout(8000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('request',r=>{if(/^https?:/.test(r.url())&&r.url()!==url)requests.push(r.url())})
 if(url)await p.route(url,r=>r.fulfill({path:file,contentType:'text/html'}))
 await p.goto(url||pathToFileURL(file).href)
 // Keyboard activation covers focus order and native button behaviour as well as the action.
 const press=s=>p.locator(s).first().press('Enter')
 const act=a=>press('[data-act="course-'+a+'"]:visible')
 const click=a=>p.locator('[data-act="course-'+a+'"]').first().evaluate(el=>el.click())
 const read=(k=core)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key(k))
 const enter=async(k=core)=>{
  // A returning learner lands on the A+ core used last.
  if(await p.locator('.certBook').count())  await press('.certBook[data-act^="course-pick:core"]')
  if(await p.locator('.apCores [aria-pressed=true]').innerText()!==(k==='core1'?'Core 1':'Core 2'))await act('pick:'+k)
 }
 const seed=async(record,k=core)=>{
  await p.evaluate(([k,r])=>localStorage.setItem(k,JSON.stringify(r)),[key(k),record])
  await p.reload();await enter(k)
 }
 const lesson=async id=>{if(!await p.locator('.apNav').count())await p.locator('.apWhere .courseBack').click();await click('nav:course');await click('lesson:'+id)}
 // Open the lesson whose optional extras hold this element.
 const find=async(selector,k=core)=>{
  if(!await p.locator('.apNav').count())await p.locator('.apWhere .courseBack').click()
  const ok=await p.evaluate(([selector,k])=>{
   const click=a=>document.querySelector('[data-act="course-'+a+'"]').click()
   if(document.querySelector('.apLesson')?.querySelector(selector))return true
   for(const L of apCourse.lists[k]){
    click('nav:course');click('lesson:'+L.id)
    if(document.querySelector('.apLesson').querySelector(selector))return true
   }
   return false
  },[selector,k])
  assert(ok,'No lesson shows '+selector)
  return p.locator(selector).first()
 }
 // Mark a wrong or right answer without exposing the key in the page.
 const answer=async(n=0)=>{
  const at=await p.evaluate(([k,n,lesson])=>{
   const r=JSON.parse(localStorage.getItem(k)),x=lesson?r.check:r.draft
   return x.order[x.pos].indexOf(n)
  },[key((await p.locator('body').getAttribute('data-path'))),n,/^Back to lesson/.test(await p.innerText('.apWhere'))])
  await p.locator('[name=apChoice]').nth(at).check()
  await p.locator('#apForm .primary').press('Enter')
 }
 const next=()=>press('.apFeedback .primary')
 // Finish the current set with this many right answers.
 const finish=async right=>{
  const len=Number((await p.innerText('.apCount')).split(' of ')[1])
  for(let i=0;i<len;i++){await answer(i<right?0:1);await next()}
 }
 const fits=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
 const upload=obj=>p.setInputFiles('#courseImport',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(typeof obj==='string'?obj:JSON.stringify(obj))})
 const save=async a=>{
  const [d]=await Promise.all([p.waitForEvent('download'),act(a)])
  return {name:d.suggestedFilename(),data:JSON.parse(fs.readFileSync(await d.path(),'utf8'))}
 }
 // Reject one write to this key, then behave normally.
 const failOnce=(k=core)=>p.evaluate(k=>{
  const set=Storage.prototype.setItem
  Storage.prototype.setItem=function(name,value){
   if(name===k){Storage.prototype.setItem=set;throw new DOMException('Storage full','QuotaExceededError')}
   return set.call(this,name,value)
  }
 },key(k))
 const close=async()=>{assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);await ctx.close()}
 return {p,ctx,press,act,click,read,enter,seed,lesson,find,answer,next,finish,fits,upload,save,failOnce,close,errors,requests}
}
async function run(test){
 const {chromium}=require('playwright')
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{await test(browser)}catch(e){console.error(e);process.exitCode=1}finally{await browser.close()}
}
module.exports={open,run,key,file}
