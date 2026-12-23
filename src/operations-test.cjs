const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const {W,E,O}=vm.runInNewContext(['sim-world','invoice','benefits','operations','sim-engine'].map(x=>fs.readFileSync(__dirname+'/'+x+'.js','utf8')).join('\n')+'\n;({W:SignalWorld,E:SignalEngine,O:Operations})',{structuredClone})
assert.equal(W.catalog().length,14)
for(const entry of O.catalog){
 const seen=new Set()
 for(let seed=0;seed<100;seed++){
  const w=entry.generate(seed),m=w.model,k=w.byKey,run=E.make('Standard',seed,10,w.id)
  assert.equal(JSON.stringify(w),JSON.stringify(entry.generate(seed)));seen.add(m.subject)
  let s=E.blank(w)
  const act=(t,data={})=>E.apply(run,w,s,t,data),field=(key,value)=>act('report',{key,value})
  act('start');assert(!O.safe(w,s))
  const first=act('wait').id
  act('adjust',{n:0,value:(s.ops.live[0]+1)%m.controls[0].values.length})
  act('activate');assert(s.ops.changes.length);act('undo');assert(!O.safe(w,s))
  act('send',{text:'This is raw information',to:2,intent:2})
  act('timeout');assert(run.receipts[0].score.total<50)
  s=E.fork(run,w,first);act('collect')
  for(let n=0;n<m.probes.length;n++){act('probe',{n});assert(s.ops.sample.output)}
  const ids=m.keys.map(x=>k[x]);for(const id of ids)act('pin',{id})
  act('claim',{text:'These records support the hypothesis.',level:2,ids})
  const choices=m.controls.reduce((set,c)=>set.flatMap(x=>c.values.map((_,i)=>x.concat(i))),[[]])
  const good=choices.filter(x=>O.pass(m.check(x,s)))
  assert(good.length&&good.length<choices.length)
  good[seed%good.length].forEach((value,n)=>{if(value!==s.ops.live[n])act('adjust',{n,value})})
  act('trial');act('activate');assert(!s.ops.verified);act('validate')
  act('send',{text:'The issue was validated with the owner.',to:1,intent:0})
  for(const [key,value] of Object.entries({host:m.subject,verdict:m.verdicts.indexOf(m.verdict),cite:ids,conclusion:'The records independently support the stated finding.',impact:'Some services may be affected.',advice:'The duty lead should follow up.'}))field(key,value)
  act('submit');assert.equal(run.receipts[1].score.total,100,JSON.stringify(run.receipts[1].score))
  assert.equal(JSON.stringify(E.replay(run,w)),JSON.stringify(s))
  assert(run.receipts[0].score.total<50)
 }
 console.log(entry.title,100,'seeds, valid states, rollback and replay passed')
}
