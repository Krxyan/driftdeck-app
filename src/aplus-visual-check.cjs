// Interactive models now open from the lesson that teaches them.
const {open,run}=require('../scripts/aplus-fixture.cjs'),assert=require('node:assert/strict')
run(async b=>{
  for(const width of [390,1440]){
   let core='core1'
   const t=await open(b,{width,context:{offline:true}}),{p,press:enter}=t
   const reveal=async s=>{
    await t.find(s,core)
    const panel=p.locator(s)
    for(let i=0;i<4&&!await panel.isVisible();i++){
     await p.locator('.apLesson details:not([open]):has('+s+')').first().locator('> summary').press('Enter')
    }
    assert(await panel.isVisible(),s)
    assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),s)
   }
   await t.enter()
   await reveal('.apSubnet')
   await p.locator('.apSubnet select').nth(1).press('End')
   assert.match(await p.innerText('.apSubnet [role=status]'),/255.255.255.192.*10\.8\.3\.63.*Different subnet/)
   await p.locator('.apSubnet select').last().press('End')
   assert.match(await p.innerText('.apSubnet [role=status]'),/Choose a different/)
   for(const route of ['web','boot']){
    const s='[data-route='+route+']'
    await reveal(s)
    const count=route==='web'?6:7
    for(let i=1;i<=count;i++){
     await enter(s+' [data-forward]')
     assert.equal(await p.getAttribute(s+' [aria-pressed=true]','data-hop'),String(i%count))
    }
   }
   for(const [i,stage] of [0,2,3,4,5].entries()){
    await p.selectOption('[data-failure]',String(i))
    const s='[data-route=boot]'
    assert(await p.locator(s+' [data-forward]').isHidden())
    await enter(s+' [data-hop="6"]')
    assert.match(await p.innerText(s+' [role=status]'),/Try again/)
    await enter(s+' [data-hop="'+stage+'"]')
    assert.match(await p.innerText(s+' [role=status]'),/Correct/)
   }
   await reveal('.apBoard')
   for(let i=0;i<10;i++){
    await enter('[data-board-part="'+i+'"]')
    assert((await p.innerText('.apBoard [role=status]')).startsWith((i+1)+'.'))
   }
   await reveal('.apDrives')
   for(let bay=0;bay<4;bay++){
    await p.selectOption('[data-ap-slot]',String(bay))
    for(let disk=0;disk<4;disk++){
     await enter('[data-ap-drive="'+disk+'"]')
     assert.equal((await p.innerText('.apDrives [role=status]')).startsWith('Fits'),bay===disk)
    }
   }
   core='core2';await t.act('nav:overview');await t.act('pick:core2')
   await reveal('.wtDesk')
   for(const [i,n] of [1,2,0,1,1,2,0].entries()){
    await enter('[data-wt-open="'+i+'"]')
    assert.equal(await p.getAttribute('.wtDesk [data-report]','data-report'),'220-1202-tool-'+i)
    await enter('[data-wt-pick="'+(n+1)%3+'"]')
    assert.match(await p.innerText('.wtDesk [role=status]'),/Try again/)
    await enter('[data-wt-pick="'+n+'"]')
    assert.match(await p.innerText('.wtDesk [role=status]'),/Correct/)
   }
   assert.match(await p.innerText('.wtDesk'),/7 of 7/)
   await enter('[data-wt-reset]')
   assert.match(await p.innerText('.wtDesk'),/0 of 7/)
   await t.close()
   console.log(width,'six interactive A+ models and seven Windows tools passed')
  }
})
