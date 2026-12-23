// Exercise the generated evidence and saved selection strings without a browser.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const context=vm.createContext({Studio:{add(){}},courseUnits:Array.from({length:14},()=>({}))})
for(const name of ['tickets','workshop','repair']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,name+'.js'),'utf8'),context)
}
const {ticketSpec,diagnostics,panelState}=context
for(let seed=1;seed<=190;seed++){
 const network=ticketSpec(1,seed)
 const host=network.evidence.match(/reservation (192\.0\.2\.\d+)\/24/)[1]
 assert(!network.fields.slice(1).some(([,target,others])=>[target,...others].includes(host)))
 const old={seed,values:[0,0,0],passed:true,read:true,checks:1,independent:false}
 for(const id of [1,5,6])assert(panelState(id,old).ready)
}
for(const seed of [1,2]){
 const ticket=ticketSpec(5,seed)
 assert.match(ticket.evidence,/tasklist \(image name\): Sync\d+\.exe · Task Manager at sign-in: .*94% CPU · Services: Print Spooler stopped · Device Manager:/)
 for(const values of [[0,0,0],[1,1,0],[0,0,1],[2,0,0]]){
  const run={seed,values}
  const [command,state,page,usage]=diagnostics(5,panelState(5,run),run)
  assert.equal(command,'sc query spooler')
  assert.equal(state,values[1]?'STATE : 1 STOPPED':'STATE : 4 RUNNING')
  assert.equal(page,'Separate print test: '+(values[1]?'spooler stopped':values[2]?'driver failed':'page delivered'))
  assert.equal(usage,'Next sign-in plan: '+(values[0]?'Sync enabled':'Sync disabled')+(values[0]===1?' · protection disabled':' · protection enabled'))
  assert.doesNotMatch(ticket.ok,/CPU|%/)
  assert.doesNotMatch(ticketSpec(8,seed).ok,/rollback/i)
 }
}
const repair=vm.runInContext('Repair',context)
for(const service of [false,true]){
 const v={tab:3,service,startup:true}
 const render=()=>repair.make({id:'C201',seed:1,r:{},v,random:()=>0,mix:a=>a,btn:()=>'',table:(_headers,rows)=>rows.flat().join(' '),toggle:(_,label)=>label})
 const view=render()
 assert(view.body.includes(service?'Print Spooler · Running · Automatic':'Print Spooler · Stopped'))
 assert(view.body.includes('Start Print Spooler and set startup to Automatic'))
 view.action('print')
 assert.equal(v.print,service)
 v.tab=0
 assert.match(render().body,/Sync10 96%.*Next sign-in plan · Sync10 disabled/)
}
for(const [f1,status] of [['Cleartext','Fully Decrypted · Protection Off'],['Suspended','Fully Encrypted · Protection Off'],['Encrypted','Fully Encrypted · Protection On']]){
 const v={inspect:true,f0:'Directory',f1,f2:'Standard viewer',test:true}
 const render=()=>repair.make({id:'C202',seed:1,r:{},v,random:()=>0,mix:a=>a,btn:()=>'',esc:s=>s,select:()=>'',toggle:()=>''})
 render().action('verify')
 const view=render()
 assert(view.body.includes('Planned volume status · '+status))
 assert.equal(view.checks.every(([ok])=>ok),f1==='Encrypted')
}
console.log('A+ client address allocation, tool attribution and BitLocker suspension passed')
