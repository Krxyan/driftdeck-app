// Screen original items for review without modifying editorial status.
const assert=require('node:assert/strict'),fs=require('node:fs')
const keys=require('./question-review.json')
const words=s=>new Set(s.toLowerCase().match(/[a-z0-9]+/g))
const warnings=[],prompts=new Map(),batch=[]
const normalize=s=>[...words(s)].join(' ')
const groups={}
for(const core of [1,2]){
 const prefix='220-120'+core
 const objectives=new Set(fs.readFileSync(__dirname+'/guides.txt','utf8').trim().split('\n').slice(core===1?0:27,core===1?27:63).map(line=>line.split('|')[0]))
 for(const type of ['practice','reserved']){
  const file=__dirname+'/'+type+'-core'+core+'.txt'
  if(type==='reserved'&&!fs.existsSync(file))continue
  const rows=fs.readFileSync(file,'utf8').trim().split('\n').map(r=>r.split('|'))
  const counts=Array(core===1?5:4).fill(0)
  rows.forEach(([obj,q,answer,...rest],i)=>{
   const id=prefix+'-'+(type==='practice'?'applied':'reserved')+'-'+i
   const explanation=rest.pop(),opts=[answer,...rest]
   assert(keys[id]?.review&&objectives.has(obj),id)
   assert.equal(opts.length,4,id)
   assert(opts.every(x=>x.trim())&&explanation.trim()&&q.trim(),id)
   assert.equal(new Set(opts.map(s=>s.trim().toLowerCase())).size,4,id)
   assert(!prompts.has(q.toLowerCase()),id)
   prompts.set(q.toLowerCase(),id)
   const t=words(q)
   for(const [other,u] of batch){
    if(Math.min(t.size,u.size)<Math.max(t.size,u.size)*.73)continue
    let n=0
    for(const word of u)if(t.has(word))n++
    if(n/(u.size+t.size-n)>.73)warnings.push(id+' similar to '+other)
   }
   batch.push([id,t])
   counts[parseInt(obj)-1]++
   if(answer.length>Math.max(...rest.map(s=>s.length)))warnings.push(id+' longest')
   if(answer.length<Math.min(...rest.map(s=>s.length)))warnings.push(id+' shortest')
   if(words(explanation).size<10||normalize(answer)===normalize(explanation))warnings.push(id+' brief explanation')
  })
  groups[prefix+' '+type]=counts
 }
}
console.log('Review screen:',groups,warnings.length,'warnings. Use --details for item IDs.')
if(process.argv.includes('--details'))console.log(warnings.join('\n'))
// Legacy ID blocks and objective practice add to 300 per core, including the 5 introductory questions per domain.
for(const [i,expected] of [[1,[39,69,75,33,84]],[2,[84,84,69,63]]]){
 const guides=fs.readFileSync(__dirname+'/guides.txt','utf8').split('\n').slice(i===1?0:27,i===1?27:63)
 const counts=groups['220-120'+i+' practice']
 assert.deepEqual(counts.map((n,j)=>n+5+guides.filter(g=>parseInt(g)===j+1).length),expected)
}
