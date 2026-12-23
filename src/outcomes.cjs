// Exercise the bundled models in an isolated profile. Enumerating the finite
// controls proves reachability, not content quality or intuitive navigation.
const {chromium}=require('playwright')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const p=await browser.newPage()
  await p.route('**/*',route=>route.fulfill({path:path.resolve(__dirname,'../index.html'),contentType:'text/html'}))
  await p.goto('https://daywatch.invalid/')
  const result=await p.evaluate(async()=>{
   let total=0
   const pass=r=>{
    const checks=Studio.model(r).checks
    return checks.length>0&&checks.every(x=>x[0])
   }
   async function scenario(id,seed){
    const r=Studio.fresh(id,seed),v=r.v
    const model=()=>Studio.model(r)
    const act=(...args)=>model().action(...args)
    const html=()=>{
     const block=document.createElement('template')
     block.innerHTML=model().body
     return block.content
    }
    const summary='The owner verified the affected record and requested a review.'
    if(pass(r))throw Error('Passed before attempting')
    if(id[0]==='R'){
     act('request')
     v.reason=summary
    }
    if(['G02','W01','A1','A2','B2','P003'].includes(id)){
     const {target,user,host,read,ip}=Analyst.incident(seed)
     if(['A2','B2'].includes(id)){
      v.query=(id==='A2'?'search ':'Events | where ')+'host='+host+' user='+user+' channel=Security event!=4663'
      act('run')
     }else{
      const keys=id==='W01'?[target[1],read]:id==='G02'?[target[1]]:target
      for(const k of keys)v[k]=true
      if(id==='G02')v.reply=host+' → '+ip
      if(id==='P003')Object.assign(v,{alert0:'Escalate',alert1:'Close',alert2:'Investigate',handoff:host+' '+target[1]+' Contact the duty lead.'})
     }
    }
    if(['Q02','G12','W03'].includes(id))await act('hash')
    if(id==='W12')act('draft')
    if(id==='C103'){
     const [,socket,ram,disk,load,heat]=model().goal.match(/(AM4|AM5|LGA1700) \/ (DDR[45]) · (SATA|NVMe) only. Peak (\d+) W, heat (\d+) W/)
     for(const j of [['AM4','AM5','LGA1700'].indexOf(socket),ram==='DDR4'?3:4,disk==='SATA'?5:6,7+[400,500,600,750].findIndex(x=>x>=load*1.2),11+[75,125,160].findIndex(x=>x>=+heat)])act('fit',j)
     act('post')
    }else if(['C101','C102','C104','C105','C202'].includes(id)){
     act('inspect')
     ticketSpec(Repair.ids.indexOf(id),seed).fields.forEach((f,j)=>v['f'+j]=f[1])
     if(id==='C102'){act('wire');v.wifi='Staff'}
     if(id==='C105')for(let i=0;i<3;i++)act('apply')
     if(id==='C101')v.dock='Video-capable dock'
     if(id==='C202')v.test=true
     act('verify')
    }else if(id==='C201'){
     act('tab',2)
     v.driver=model().body.includes('Driver failed')
     v.startup=v.service=true
     act('print')
    }else if(id==='C203'||id==='C204'){
     act('call',0);act('call',1)
     const change=id==='C204'
     const profile=model().body.includes('Only one profile')
     if(change)ticketSpec(8,seed).fields.forEach((f,j)=>v['plan'+j]=f[1])
     act('call',change||profile?2:3)
     act('call',change?3:4)
     v.fix=change?'Restore Wednesday files in isolation':profile?'Repair profile':'Repair installation'
     v.proof=change?'Wednesday contents match':'Caller reopened file with edits intact'
    }else if(id==='N01'){
     const [,a,b,prefix]=model().goal.match(/192\.168\.(\d+)\.(\d+)\/(\d+)/)
     const mask=65535<<(32-prefix)&65535,base=(a*256+Number(b))&mask
     const format=n=>'192.168.'+(n>>8)+'.'+(n&255)
     for(let j=0;j<16;j++)if(mask&(1<<j))act('bit',j)
     v.first=format(base+1);v.last=format(base+65535-mask)
    }else if(id==='N02'){
     for(let i=0;i<4;i++){act('cable',i);act('cable',i+1)}
     v.link='Trunk';v.allowed=v.access=model().goal.match(/VLAN (\d+)/)[1]
     act('ping');act('traceroute')
    }else if(['N03','N05'].includes(id)){
     act('trace')
     const idx=model().body.includes('ifInErrors')?0:model().body.includes('egress')?1:2
     v.fix=['Replace lead','Shape traffic','Change channel'][idx]
     v.link=['Access','Edge','Radio'][idx];act('ping')
    }
    if(id==='B3'){
     for(const command of ['cat /logs/changes.log','chmod 600 /docs/report-'+(10+seed%80)+'.txt','ls /docs']){
      v.command=command;act('execute')
     }
    }
    if(id==='C3')v.owner='Jules'
    if(id==='B1'){
     const frames=[...html().querySelectorAll('tbody tr')].map(row=>[...row.cells].map(x=>x.textContent))
     const hit=frames.find(row=>frames.filter(f=>f[5]===row[5]).length>3)
     act('packet',hit[0]);act('stream')
    }
    if(id==='C4'){
     v.bucket=html().querySelectorAll('tbody tr')[1].cells[1].textContent
     v.remove=true;act('test')
    }
    if(id==='SHIFT'){
     v.begin=Date.now()-1501000
     for(const t of DutyShift.schedule(seed)){
      v['ask'+t.i]=t.at
      v['resolve'+t.i]={act:t.urgent?'escalate':'close',time:t.at+50}
     }
    }
    if(id==='P005'){
     v.f0=v.f2=true
     v.decision=summary
     for(const text of ['unknown','unknown']){v.ask=text;act('ask')}
     if(pass(r))throw Error('Duplicate test bypassed required coverage')
     v.ask='shift notes';act('ask')
    }
    if(id.startsWith('P')||id.startsWith('Q'))v.decision=summary
    if(id.startsWith('Q'))v.reason=summary
    if(id==='Q06')localStorage.setItem('driftdeck.workspaces.v1.P003',JSON.stringify({id:'P003',checked:true,v:{decision:summary}}))
    const form=html(),n=form.querySelectorAll('.wkItem').length
    if(n){
     const name=({C3:'volatility',W05:'schedule',N04:'acl',P001:'flow'})[id]||'sequence'
     v[name]=Array.from({length:n},(_,i)=>i)
    }
    for(const el of form.querySelectorAll('textarea[data-k^="part"]'))v[el.dataset.k]='T'+(100+seed%900)+' '+summary
    const controls=[...form.querySelectorAll('select,input[type=checkbox],input[type=range]')].filter(el=>!(el.dataset.k in v))
    const fields=controls.map(el=>{
     const options=el.type==='checkbox'?[true,false]:el.type==='range'?
      Array.from({length:Math.floor(el.max/el.step)+1},(_,j)=>String(j*el.step)):
      [...el.options].map(o=>o.value).filter(Boolean)
     return [el.dataset.k,options]
    })
    function reach(i){
     if(i===fields.length)return pass(r)
     const [k,options]=fields[i]
     for(const option of options){v[k]=option;if(reach(i+1))return true}
     return false
    }
    if(!pass(r)&&!reach(0))throw Error('No passing configuration for '+id+' seed '+seed)
    const saved=JSON.parse(JSON.stringify(r))
    if(!pass(saved))throw Error('Progress lost on serialization '+id)
    // Removing a material decision must cause at least one check to fail.
    const incomplete=Object.keys(saved.v).some(k=>{
     const copy=structuredClone(saved)
     delete copy.v[k]
     return !pass(copy)
    })
    if(!incomplete)throw Error('No missed-decision check for '+id)
    total++
   }
   for(const id of Studio.catalog.keys())for(const seed of [1,2,37,208])await scenario(id,seed)
   return total
  })
  console.log(result+' practice models passed · valid outcome, serialization and missing decision')
 }finally{await browser.close()}
})()
