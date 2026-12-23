// Optional development test: run with Playwright and Chromium installed.
// This serves only the bytes from index.html. No server or external sites.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const file = path.join(__dirname, '..', 'index.html')
const origin = 'https://daywatch.invalid/'
async function test() {
 const browser = await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {})
 try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => route.request().url() === origin ?
    route.fulfill({body:fs.readFileSync(file),contentType:'text/html; charset=utf-8'}) : route.abort())
  await page.goto(origin)
  await page.evaluate(async () => {
   await document.fonts.ready
   window.syncDriftScreen(true)
   document.querySelector('[data-act="course-pick:security"]').click()
   logAnswer(0,false)
   S.engine.date='2020-01-09'
   save()
   go(0)
  })
  for (const [width,height] of [[390,844],[854,480],[1024,640],[1280,720],[1366,768],[1440,900],[1920,1080],[2560,1080],[3840,2160]]) {
   await page.setViewportSize({width,height})
   const issues = await page.evaluate(() => {
    const bad = []
    for(let i=0;i<data.length;i++){
     day=i
     main.innerHTML=today()
     const doc=document.documentElement
     const sidebar=document.querySelector('.ddRail')
     if(doc.scrollWidth>innerWidth || (innerWidth>=800 && doc.scrollHeight>innerHeight)
        || sidebar.scrollHeight>sidebar.clientHeight) bad.push(i+1)
    }
    return bad
   })
   assert.deepEqual(issues, [], 'Check lessons at '+width+' × '+height+' '+JSON.stringify(issues))
   console.log('Layout passed at '+width+' × '+height)
  }
  assert.deepEqual(errors,[])
 } finally { await browser.close() }
}
test().catch(error=>{console.error(error);process.exitCode=1})
