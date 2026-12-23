// Run from repo root. Responsive zoom equivalent = CSS viewport divided by zoom,
// deviceScaleFactor multiplied by zoom. This does not operate Chrome's zoom UI.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const url=require('node:url').pathToFileURL('index.html').href
const sizes=[[1920,1080],[1440,900],[1366,768],[1280,720],[1024,768],[768,1024],[390,844],[360,800]]
const factors=[1,1.25,1.5,2]
const viewport=([w,h],factor)=>({width:Math.floor(w/factor),height:Math.floor(h/factor)})
const digest=()=>require('node:crypto').createHash('sha256').update(fs.readFileSync('index.html')).digest('hex')
const report={sha256:digest(),sizes,factors,checks:0,layouts:[],issues:[],faults:[]}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 report.chromium=b.version()
 try{
  for(const factor of factors){
   const pc=await b.newContext({viewport:viewport(sizes[0],factor),deviceScaleFactor:factor,offline:true,reducedMotion:'reduce',serviceWorkers:'block'})
   const p=await pc.newPage()
   await p.route(/^(https?|wss?):/,route=>route.abort())
   p.setDefaultTimeout(9000)
   let path='picker',screen='start'
   const fault=msg=>{console.error(path,screen,factor,msg);report.faults.push({path,screen,factor,msg})}
   p.on('pageerror',err=>fault(err.message))
   p.on('console',m=>{if(m.type()==='error')fault(m.text())})
   p.on('request',r=>{if(/^https?:/.test(r.url()))fault(r.url())})
   const press=selector=>p.locator(selector).first().press('Enter')
   const act=a=>press('[data-act="course-'+a+'"]:visible')
   const desk=a=>press('[data-desk="'+a+'"]')
   const escape=async()=>{await p.keyboard.press('Escape');await p.locator('dialog[open]').waitFor({state:'hidden'})}
   async function check(name,selector){
    screen=name
    await p.locator(selector).first().waitFor({state:'visible'})
    await p.evaluate(()=>document.fonts.ready)
    for(const pair of sizes){
     const size=viewport(pair,factor)
     await p.setViewportSize(size)
     const data=await p.evaluate(async sel=>{
      await new Promise(r=>requestAnimationFrame(()=>r()))
      const dialog=document.querySelector('dialog[open]')
      const box=dialog||document.documentElement
      const scope=dialog||document.body
      const failures=[]
      const visible=el=>el.getBoundingClientRect().width>0&&getComputedStyle(el).visibility==='visible'
      const diff=box.scrollWidth-box.clientWidth
      if(diff>1)failures.push((dialog?'dialog':'page')+' overflow '+diff)
      for(const el of scope.querySelectorAll('button,input:not([type="hidden"]),textarea,select,summary,a[href]')){
       if(!visible(el))continue
       const {x,width}=el.getBoundingClientRect()
       const label=(el.dataset.act||el.dataset.desk||el.id||el.innerText||el.tagName).slice(0,50)
       if(x < -1||x+width>innerWidth+1)failures.push(label+' outside viewport')
       if(el.matches('button,summary')&&el.scrollWidth>el.clientWidth+2&&getComputedStyle(el).overflowX==='hidden')failures.push(label+' cropped')
      }
      if(!visible(document.querySelector(sel)))failures.push('Expected target hidden')
      return {width:innerWidth,height:innerHeight,dpr:devicePixelRatio,failures:[...new Set(failures)]}
     },selector)
     report.checks++
     assert.equal(data.width,size.width);assert.equal(data.height,size.height);assert.equal(data.dpr,factor)
     report.layouts.push([path,name, ...pair,factor])
     if(data.failures.length)report.issues.push({path,screen,pair,factor,...data})
    }
   }
   try{
    assert.equal(digest(),report.sha256,'The bundle changed during the QA run')
    await p.goto(url)
    await check('picker','[data-act="course-pick:core1"]')
    for(path of ['core1','core2']){
     if(path==='core2')await p.reload()
     await act('pick:core1')
     if(path==='core2')await act('pick:core2')
     await check('overview','.apOverview')
     await act('prefs')
     await check('backup','[data-act="course-both"]')
     await p.keyboard.press('Tab')
     assert(await p.evaluate(()=>!!document.activeElement.closest('dialog[open]')),'Tab left the backup dialog')
     await p.keyboard.press('Shift+Tab')
     assert(await p.evaluate(()=>!!document.activeElement.closest('dialog[open]')),'Reverse Tab left the backup dialog')
     const [file]=await Promise.all([p.waitForEvent('download'),act('both')])
     const saved=JSON.parse(fs.readFileSync(await file.path()))
     assert(saved.core1&&saved.core2)
     await escape()
     await act('unit:0')
     await check('lesson','#unitCheck')
     await act('home')
     await act('desk')
     await check('tickets','.deskMenu')
     await desk('open');await desk('guided');await desk('tool0');await desk('tool1')
     await check('evidence','.deskCase .answer')
     await escape()
     await act('examOpen');await act('examStart')
     await press('.apExam .courseChoices button')
     await act('examFlag')
     await check('exam','#apClock')
     await act('examList')
     await check('question-list','.examMap')
     assert.equal(await p.locator('.examMap button').count(),90)
     assert.match(await p.locator('.examMap button').first().getAttribute('aria-label'),/Answered, flagged/)
     await escape()
     assert.equal(digest(),report.sha256,'The bundle changed during the QA run')
     await p.reload();await act('pick:core1')
     if(path==='core2')await act('pick:core2')
     await act('examOpen')
     await p.locator('.apExam [aria-pressed=true].answer').waitFor({state:'visible'})
     assert.equal(await p.locator('.apExam [aria-pressed=true].answer').count(),1)
     await act('examSubmit')
     await check('confirm','[data-act="course-examFinish"]')
     assert.match(await p.innerText('dialog[open]'),/89 unanswered · 1 flagged/)
     await act('examFinish')
     await check('results','.unitReview')
    }
   }catch(err){fault(err.stack)}
   finally{await pc.close()}
   console.log(factor,report.checks,'layouts so far,',report.issues.length,'layout warnings,',report.faults.length,'errors')
  }
 }finally{
  await b.close()
  const file=process.env.QA_REPORT||'/tmp/aplus-qa.json'
  fs.writeFileSync(file,JSON.stringify(report,null,2))
  console.log('Report',file)
  if(report.issues.length||report.faults.length){console.error(report.faults.slice(0,2),report.issues.slice(0,3));process.exitCode=1}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
