const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const fs=require('node:fs')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:1280,height:800}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(7000)
  const file=process.argv[2]||path.resolve(__dirname,'..','index.html')
  await page.route('**/*',route=>route.request().isNavigationRequest()?route.fulfill({path:file,contentType:'text/html'}):route.abort())
  await page.goto('https://driftdeck.invalid/')
  const click=act=>page.locator('[data-act="course-'+act+'"]:visible').first().click()
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('driftdeck.training.net.1')))
  await page.evaluate(()=>{
   for(let id=0;id<14;id++){
    for(let seed=1;seed<=100;seed++){
     const run=freshRun(id,seed,seed%2===0)
     const panel=panelState(id,run)
     if(panel.ready||!validRun(id,run))throw Error('Invalid start '+id)
     for(const [label,correct,others] of panel.fields){
      if(new Set([correct,...others]).size!==others.length+1)throw Error('Repeated option '+label)
     }
     run.values.fill(0)
     if(!panelState(id,run).ready)throw Error('No valid repair')
     if(validRun(id,{...run,values:[9999]}))throw Error('Invalid import accepted')
    }
   }
   const first=Array(50).fill(0);first[1]=-1
   const legacy={version:2,path:'net',notes:['old','','','',''],level:[5,4,0,0,0],best:[4,0,0,0,0],first,last:first.slice(),
    draft:{unit:1,type:'final',ids:[30,31,32,33,34],order:Array(5).fill([0,2,1]),pos:0,picks:[]}}
   localStorage.setItem('driftdeck.training.net.1',JSON.stringify(legacy))
  })
  await page.reload()
  await click('pick:net')
  await click('guide')
  assert.equal(await page.locator('dialog .fieldGuide').count(),25)
  await page.locator('dialog summary').first().click()
  await click('cases:0');await click('replace')
  const migrated=await read()
  assert.deepEqual(migrated.level,[5,4,0,0,0])
  assert.equal(migrated.first[1],-1)
  assert.equal(migrated.notes[0],'old')
  assert.equal(migrated.version,3)
  assert.ok(migrated.draft.ids.every(x=>x>=75&&x<83))
  await click('answer:1');await click('home')
  await click('unit:0');await click('step:3')
  await page.locator('[data-match-unit]').evaluateAll(els=>els.forEach(el=>el.value=el.dataset.matchUnit))
  await click('lab');await click('ticket:1')
  const command=async cmd=>{
   await page.fill('#benchInput',cmd)
   await page.press('#benchInput','Enter')
  }
  await command('<img src=x>')
  assert.equal(await page.locator('#benchResult img').count(),0)
  await command('show address');await command('ipcalc')
  assert.match(await page.innerText('#probeResult'),/Mask 255/)
  await page.locator('.maskBits button').first().press('Space')
  const saved=await read()
  await page.reload();await click('pick:net');await click('unit:0');await click('step:3')
  assert.deepEqual(await read(),saved)
  assert.equal(await page.locator('.maskBits button').count(),8)
  if(process.env.WORKSHOP_SHOT)await page.screenshot({path:process.env.WORKSHOP_SHOT,fullPage:true})
  for(const width of [390,854,1366]){
   await page.setViewportSize({width,height:768})
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow at '+width)
  }
  await click('home');await click('prefs')
  const [download]=await Promise.all([page.waitForEvent('download'),click('backup')])
  const buffer=fs.readFileSync(await download.path())
  await click('reset');await click('apply');await click('prefs')
  await page.setInputFiles('#courseImport',{name:'restore.json',mimeType:'application/json',buffer})
  await click('apply')
  assert.deepEqual(await read(),saved)
  assert.deepEqual(errors,[])
  console.log('1,400 seeded tickets, v2 migration, objective bank, console, keyboard, layout, resume and lab restore passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
