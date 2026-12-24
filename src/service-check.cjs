const {chromium}=require('playwright'),assert=require('node:assert/strict')
const desk=require('./service.json')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  for(const [width,mode] of [[390,'guided'],[1440,'independent']]){
   const p=await b.newPage({offline:true,viewport:{width,height:844},reducedMotion:'reduce'})
   const errors=[]
   p.setDefaultTimeout(8000)
   p.on('pageerror',err=>errors.push(err.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
   await p.goto(require('node:url').pathToFileURL('index.html').href)
   const press=s=>p.locator(s).first().press('Enter')
   const act=a=>press('[data-act="course-'+a+'"]:visible')
   const run=a=>press('[data-desk="'+a+'"]')
   const open=i=>press('.deskMenu [data-index="'+i+'"]')
   for(const path of ['core1','core2']){
    const start=async()=>{await act('pick:core1');if(path==='core2')await act('pick:core2');await act('prefs');await act('archive');await act('desk')}
    const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem('driftdeck.training.'+k+'.1')),path)
    await start()
    const cases=path==='core1'?desk.slice(0,10):desk.slice(10)
    for(const [i,c] of cases.entries()){
     await open(i)
     await run(mode)
     await run('tool2')
     await run('tool0')
     assert.equal(await p.locator('.deskCase .answer').count(),0)
     await run('reset');await run('clear');await run(mode)
     await run('tool0')
     if(!i){await p.reload();await start()}
     else await run('list')
     await open(i)
     await run('tool1')
     const assisted=mode==='guided'||i===0
     if(assisted)await run('hint')
     assert.equal(await p.getAttribute('[data-desk="tool1"]','aria-describedby'),'deskTool1')
     assert.equal(await p.textContent('#deskTool1'),c.tools[1][1])
     for(const name of ['diagnosis','action','retest']){
      for(const j of [1,0]){
       await p.getByRole('button',{name:c[name][j][0],exact:true}).press('Enter')
       assert((await p.innerText('.deskCase [role=status]')).includes(c[name][j][1]))
       if(!i){
        assert(await p.locator('.deskCase [role=status]:focus').count())
        await p.keyboard.press('Tab')
        assert(await p.locator(name==='retest'&&!j?'#caseNote:focus':'.deskCase .answer:focus').count())
       }
      }
     }
     assert((await p.innerText('.deskCase')).includes(c.after.trim().split('\n')[0]))
     await p.fill('#caseNote','Checked <test>')
     await run('close')
     assert((await p.innerText('.deskCase')).includes('Checked <test>'))
     assert((await p.innerText('.deskCase')).includes(assisted?'50%':'55%'))
     if(!i){
      const closed=await read()
      assert.equal(closed.desk[i].independent,mode==='guided'?null:50)
      await run('reset')
      assert((await p.innerText('.deskCase')).includes('delete its resolution note'))
      assert(await p.locator('[data-desk="cancel"]:focus').count())
      await run('cancel')
      assert(await p.locator('[data-desk="reset"]:focus').count())
      assert((await p.innerText('.deskCase')).includes('Checked <test>'))
      assert.deepEqual(await read(),closed)
     }
     assert(await p.locator('.deskCase').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
     await run('list')
    }
    const profile=await read()
    assert(profile.level.every(n=>n===0)&&profile.desk.every(x=>x.stage===5))
    await open(0);await run('reset');await run('clear')
    const reset=(await read()).desk[0]
    assert.equal(reset.stage,0)
    assert.equal(reset.note,'')
    assert.equal(reset.best,profile.desk[0].best)
    assert.equal(reset.independent,profile.desk[0].independent)
    await p.reload()
   }
   assert.deepEqual(errors,[])
   console.log(width,mode,'18 support tickets, evidence gates, wrong answers, reset, reopen, scoring and unlocks passed')
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
