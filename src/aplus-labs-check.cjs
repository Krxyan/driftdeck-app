const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  for(const width of [1366,390]){
   const p=await b.newPage({viewport:{width,height:840},reducedMotion:'reduce'}),errors=[]
   p.setDefaultTimeout(15000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
   await p.route('**/*',r=>r.fulfill({path:'index.html',contentType:'text/html'}))
   await p.goto('https://daywatch.invalid/')
   const key=s=>p.locator(s).first().press('Enter')
   const job=a=>key('#wk [data-job="'+a+'"]'),field=k=>p.locator('#wk [data-k="'+k+'"]')
   const toggle=k=>field(k).press('Space')
   const set=async(k,val)=>{
    const el=field(k),n=await el.evaluate((e,x)=>Array.from(e.options).findIndex(o=>o.value===x),val)
    assert(n>=0,val)
    await el.press('Home')
    for(let j=0;j<n;j++)await field(k).press('ArrowDown')
   }
   for(const id of ['C101','C102','C103','C104','C105','C201','C202','C203','C204']){
    const read=()=>p.evaluate(k=>Studio.read(k),id)
    const open=async()=>{await key('[data-studio=""]');await job('group:A+ Core '+id[1]);await job('open:'+id)}
    await open()
    assert.equal(await p.locator('#wk h1 small').count(),0)
    await key('#wk article details summary')
    await key('#wk article details details summary')
    assert.equal(await p.locator('#wk article details[open]').count(),2)
    await job('grade');assert.notEqual((await read()).last,100)
    await job('new');await job('stay');await job('new');await job('replace');assert.deepEqual((await read()).v,{})
    const spec=await p.evaluate(k=>ticketSpec(Repair.ids.indexOf(k),Studio.read(k).seed),id)
    if(id==='C103'){await job('fit:1');await job('post')}
    else if(id==='C201'){await job('tab:4');await toggle('protection');await job('print')}
    else if(id==='C203'||id==='C204'){await job('call:4');await job('call:0')}
    else if(id==='C105'){await job('inspect');await set('f2','Ignore warning');await job('apply')}
    else{await job('inspect');await set('f0',spec.fields[0][2][0]);await job(id==='C102'?'wire':'verify')}
    await job('grade');const saved=await read();assert.notEqual(saved.last,100)
    await job('home');await job('open:'+id);assert.deepEqual((await read()).v,saved.v)
    await p.reload();await open();assert.deepEqual((await read()).v,saved.v)
    if(id==='C103'){
     const [,socket,ram,disk,load,heat]=(await p.innerText('#wk main')).match(/(AM4|AM5|LGA1700) \/ (DDR[45]) · (SATA|NVMe) only. Peak (\d+) W, heat (\d+) W/)
     for(const j of [['AM4','AM5','LGA1700'].indexOf(socket),ram==='DDR4'?3:4,disk==='SATA'?5:6,7+[400,500,600,750].findIndex(x=>x>=load*1.2),11+[75,125,160].findIndex(x=>x>=+heat)])await job('fit:'+j)
     await job('post')
    }else if(id==='C201'){
     await toggle('protection');await toggle('startup');await job('tab:2')
     const bad=(await p.innerText('#wk article')).includes('Driver failed')
     if(bad){await job('tab:1');await toggle('driver')}
     await job('tab:3');await toggle('service');await job('print')
     await toggle('service');await toggle('service');await job('grade')
     assert.notEqual((await read()).last,100);await job('print')
    }else if(id==='C203'||id==='C204'){
     const change=id==='C204',profile=(await p.innerText('#wk article')).includes('Only one profile')
     await job('call:1')
     if(change){
      await job('call:2');assert.equal((await read()).v.step,2)
      for(const [j,f] of spec.fields.entries())await set('plan'+j,f[1])
     }
     await job('call:'+(change||profile?2:3));await job('call:'+(change?3:4))
     await field('resolution').pressSequentially('one two three four five six')
     await job('grade');assert.notEqual((await read()).last,100)
     await set('fix',change?'Restore Wednesday files in isolation':profile?'Repair profile':'Repair installation')
     await set('proof',change?'Wednesday contents match':'Caller reopened file with edits intact')
    }else if(id==='C105'){
     for(const j of [2,0,1]){await set('f'+j,spec.fields[j][1]);await job('apply')}
     await job('verify')
    }else{
     for(const [j,f] of spec.fields.entries())await set('f'+j,f[1])
     if(id==='C102'){
      await job('wire');await set('wifi','Guest');await job('verify')
      await job('grade');assert.notEqual((await read()).last,100);await set('wifi','Staff')
     }
     if(id==='C101'){
      assert.match(await p.innerText('#wk main'),/Show the tablet screen on the external display/)
      assert.match(await p.innerText('#wk article'),/uplink is the phone’s own connection/)
      assert.doesNotMatch(spec.goal+' '+spec.ok,/display|dock/i)
      await set('dock','Charge-only cable')
      await job('verify')
      assert.equal(await p.innerText('#wkStatus'),'A charge-only cable carries no display signal.')
      await job('grade')
      assert.notEqual((await read()).last,100)
      await set('dock','Video-capable dock')
     }
     if(id==='C202')await toggle('test')
     await job('verify')
     if(id==='C101')assert.equal(await p.innerText('#wkStatus'),spec.ok+' · External display mirrors the tablet screen.')
    }
    await job('grade');console.log(width,id,await p.innerText('#wkStatus'));assert.equal((await read()).last,100)
    assert.match(await p.innerText('#wkStatus'),/CompTIA A\+ 220-120[12]/)
    assert(await p.evaluate(()=>document.querySelector('#wk main').scrollWidth<=document.querySelector('#wk main').clientWidth))
    await job('exit')
    await p.locator('#wk').waitFor({state:'detached'})
   }
   assert.deepEqual(errors,[]);await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
