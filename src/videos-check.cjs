// A+ objective videos: every official objective has a video, nothing loads before Play,
// a narrow frame policy, in-app playback in the desktop host, link-out for copies opened
// from disk, an offline state,
// end detection limited to the YouTube origin, and follow-up questions with a saved best score.
const {chromium}=require('playwright')
const path=require('node:path')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const file=path.resolve(__dirname,'..','index.html')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  async function open(url){
   const page=await browser.newPage({viewport:{width:1280,height:900}}),requests=[],errors=[]
   page.setDefaultTimeout(3000)
   page.on('pageerror',e=>errors.push(e.message))
   page.on('request',r=>requests.push(r.url()))
   await page.route('**/*',r=>r.request().isNavigationRequest()&&r.request().frame()===page.mainFrame()?r.fulfill({path:file,contentType:'text/html'}):r.abort())
   await page.goto(url)
   await page.locator('[data-act="course-pick:core1"]').first().evaluate(e=>e.click())
   await page.locator('[data-act="course-unit:0"]').first().evaluate(e=>e.click())
   return {page,requests,errors}
  }
  const web=await open('https://driftdeck.example/')
  // Coverage: every 220-1201 and 220-1202 objective in the study guide has at least one video.
  const coverage=await web.page.evaluate(()=>{
   const missing=[]
   for(const u of courseUnits.filter(u=>u.path!=='net'))for(const g of u.guide)
    if(!Object.values(topicVideos.topics).some(v=>v.path===u.path&&v.objective===g[0]))missing.push(u.path+' '+g[0])
   return {missing,questions:Object.values(topicVideos.topics).every(v=>v.questions.length>=3)}
  })
  assert.deepEqual(coverage.missing,[])
  assert.ok(coverage.questions)
  const csp=await web.page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content')
  assert.match(csp,/frame-src https:\/\/www\.youtube-nocookie\.com;/)
  assert.match(csp,/connect-src 'none'/)
  assert.equal(await web.page.locator('.tvCard iframe').count(),0,'No player before Play')
  assert.deepEqual(web.requests,['https://driftdeck.example/'],'No YouTube request before Play')
  assert.equal(await web.page.locator('.tvCard').first().getAttribute('data-tv-box'),'core1-1.1-0')
  await web.page.click('[data-tv="play"]')
  const src=await web.page.locator('.tvCard iframe').getAttribute('src')
  assert.ok(src.startsWith('https://www.youtube-nocookie.com/embed/zODZ0i-Iark?enablejsapi=1'))
  assert.equal(await web.page.locator('.tvCard iframe').getAttribute('referrerpolicy'),'strict-origin-when-cross-origin')
  assert.match(await web.page.locator('.tvCard iframe').getAttribute('allow'),/^autoplay; /,'Play starts the video with one click')
  const ended=origin=>web.page.evaluate(o=>{
   const f=document.querySelector('.tvCard iframe')
   window.dispatchEvent(new MessageEvent('message',{origin:o,source:f.contentWindow,data:JSON.stringify({event:'onStateChange',info:0})}))
  },origin)
  await ended('https://evil.example')
  assert.equal(await web.page.locator('.tvCard iframe').count(),1,'Other origins cannot end the video')
  await ended('https://www.youtube-nocookie.com')
  assert.match(await web.page.locator('.tvCard .courseMeta').innerText(),/Question 1 of 3/)
  await web.page.locator('.tvCard [data-tv="pick"]').first().click()
  assert.equal(await web.page.locator('.tvCard [data-tv="pick"]:disabled').count(),4)
  for(let i=0;i<2;i++){await web.page.click('[data-tv="next"]');await web.page.locator('.tvCard [data-tv="pick"]').first().click()}
  await web.page.click('[data-tv="next"]')
  assert.match(await web.page.locator('.tvHeading').innerText(),/of 3 correct/)
  const saved=await web.page.evaluate(()=>JSON.parse(localStorage.getItem('driftdeck.training.core1.1')))
  assert.ok(Number.isSafeInteger(saved.videoBest['zODZ0i-Iark']))
  assert.equal(await web.page.evaluate(()=>localStorage.getItem('driftdeck.videochecks.1')),null)
  await web.page.click('[data-tv="close"]')
  assert.match(await web.page.locator('.tvCard .tvMeta').innerText(),/Best \d\/3/)
  assert.deepEqual(web.errors,[])
  const offline=await open('https://driftdeck.example/')
  await offline.page.context().setOffline(true)
  await offline.page.click('[data-tv="play"]')
  assert.match(await offline.page.locator('.tvNote').first().innerText(),/needs an internet connection/)
  assert.equal(await offline.page.locator('.tvCard iframe').count(),0)
  // The desktop app is served at daywatch.invalid and plays videos in place, like the web build.
  const desktop=await open('https://daywatch.invalid/')
  assert.deepEqual(desktop.requests,['https://daywatch.invalid/'])
  await desktop.page.click('[data-tv="play"]')
  const desktopSrc=await desktop.page.locator('.tvCard iframe').getAttribute('src')
  assert.ok(desktopSrc.startsWith('https://www.youtube-nocookie.com/embed/zODZ0i-Iark?')&&desktopSrc.endsWith('&origin=https%3A%2F%2Fdaywatch.invalid'),desktopSrc)
  assert.deepEqual(desktop.errors,[])
  // A copy opened from disk sends no referrer, which YouTube refuses (error 153), so it links out.
  const disk=await open('file://'+file)
  assert.equal(await disk.page.locator('[data-tv="play"]').count(),0)
  assert.equal(await disk.page.locator('.tvCard a[href="https://www.youtube.com/watch?v=zODZ0i-Iark"]').count(),1)
  await disk.page.click('[data-tv="skip"]')
  assert.match(await disk.page.locator('.tvCard .courseMeta').innerText(),/Question 1 of 3/)
  assert.deepEqual(disk.requests.filter(u=>!u.startsWith('file:')),[])
  // The desktop host lets its frame load only the listed embeds and their media hosts.
  const allow=fs.readFileSync(path.resolve(__dirname,'..','desktop','allow.txt'),'utf8').split('\n')
  const ids=fs.readFileSync(path.resolve(__dirname,'aplus-videos.txt'),'utf8').split('\n').filter(r=>r.startsWith('V|')).map(r=>r.split('|')[3])
  for(const v of ids){
   assert.ok(allow.includes('https://www.youtube.com/watch?v='+v),v)
   assert.ok(allow.includes('https://www.youtube-nocookie.com/embed/'+v),v)
  }
  assert.equal(allow.filter(u=>u.startsWith('https://www.youtube-nocookie.com/')).length,ids.length)
  const cs=fs.readFileSync(path.resolve(__dirname,'..','desktop','Driftdeck.cs'),'utf8')
  assert.ok(cs.includes('core.FrameNavigationStarting+=(s,n)=>{n.Cancel=core.Source!=Page||!PlayerFrame(n.Uri);};'))
  assert.ok(cs.includes('PlayerHosts={"www.youtube-nocookie.com","i.ytimg.com","yt3.ggpht.com","fonts.gstatic.com","www.gstatic.com","jnn-pa.googleapis.com"};'))
  assert.ok(cs.includes('if(String.Equals(uri.Host,"www.google.com",StringComparison.OrdinalIgnoreCase))return uri.AbsolutePath.StartsWith("/js/th/",StringComparison.Ordinal);'),'Only YouTube\'s check script path on www.google.com')
  assert.ok(cs.includes('!(core.Source==Page&&PlayerHost(r.Request.Uri))'))
  console.log('A+ videos: '+ids.length+' videos cover every 220-1201/1202 objective; click-to-load, end detection, origin check, offline, in-app desktop playback, link-out from disk and questions passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
