// Portable investigation archives. Course profiles and single-case event logs
// have different schemas. Never use an imported index, score or HTML fragment.
const SignalBackup=(()=>{
 const W=SignalWorld,E=SignalEngine
 const version='driftdeck.investigations.backup.v1'
 const limit=16*1024*1024
 const encode=text=>new TextEncoder().encode(text)
 const check=ok=>{if(!ok)throw Error('Invalid investigation archive')}
 const int=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 const string=(s,max)=>typeof s==='string'&&s.length<=max
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 const ids=a=>Array.isArray(a)&&a.length<=256&&a.every(id=>string(id,80)&&/^[A-Za-z0-9_-]+$/.test(id))
 function validateInput(t,d,w,s){
  check(d&&Object.getPrototypeOf(d)===Object.prototype)
  for(const [k,v] of Object.entries(d)){
   switch(k){
    case 'n':case 'level':case 'intent':case 'to':case 'from':check(int(v,5000));break
    case 'id':check(int(v,5000)||string(v,80));break
    case 'typing':check(v===true);break
    case 'key':case 'view':case 'mid':case 'mode':check(string(v,80));break
    case 'text':check(string(v,4096));break
    case 'output':check(t==='command'&&v===E.terminal(w,s,d.text).output);break
    case 'ids':check(ids(v));break
    case 'value':
     if(t==='config')check(Array.isArray(v)&&v.length===3&&v.every(x=>int(x,1)))
     else if(t==='adjust')check(int(v,100))
     else if(d.key==='cite')check(ids(v)&&v.every(id=>s.pins.some(p=>p.id===id)))
     else if(['level','intent','to','cause','template','verdict'].includes(d.key))check(int(v,32))
     else check(string(v,2400))
     break
    default:throw Error('Unknown event field')
   }
  }
  if(t==='draft'||t==='report'){
   const keys=t==='draft'?['note','chat','plan','fix','level','to','intent']:Object.keys(E.blank(w).report)
   check(keys.includes(d.key)&&Object.hasOwn(d,'value'))
   if(d.key==='template')check(d.value<W.templates.length)
  }
  if(t==='side')check(int(d.n,3))
  if(t==='command')check(typeof d.output==='string')
  if(['search','filter','send','claim'].includes(t))check(typeof d.text==='string')
 }
 function rebuild(raw){
  check(int(raw.seed,0xffffffff)&&int(raw.start,8640000000000000)&&typeof raw.mode==='string'&&Object.hasOwn(W.modes,raw.mode))
  const w=W.definition(raw.template).generate(raw.seed)
  const run=E.make(raw.mode,raw.seed,raw.start,raw.template)
  check(Array.isArray(raw.events)&&raw.events.length>0&&raw.events.length<=5000)
  let state=E.blank(w),work=0
  for(const event of raw.events){
   const {type,data}=event
   check(string(type,40)&&((type==='start')===(run.head===0)))
   validateInput(type,data,w,state)
   if(type==='branch'){
    check(state.closed&&int(data.from,run.head))
    // Bound cumulative replay work even for deeply nested histories.
    work+=data.from
    check(work<=50000)
    state=E.fork(run,w,data.from)
   }else E.apply(run,w,state,type,data)
   check(same(event,run.events.at(-1)))
  }
  check(same(raw,run))
  return run
 }
 function validate(data){
  check(data.format===version&&Array.isArray(data.attempts)&&data.attempts.length>0&&data.attempts.length<=1000)
  const runs=new Map(),graded=new Set()
  let count=0
  for(const raw of data.attempts){
   count+=raw.events.length
   check(count<=40000&&!runs.has(raw.id))
   const run=rebuild(raw)
   runs.set(run.id,run)
   if(run.receipts.length)graded.add(run.template)
  }
  function receipts(list){
   check(Array.isArray(list)&&list.length===graded.size)
   const result=new Map()
   for(const rec of list){
    const run=runs.get(rec.run),item=run?.receipts.find(r=>r.head===rec.head)
    check(item&&!result.has(run.template)&&same(rec,{...item,run:run.id,seed:run.seed}))
    result.set(run.template,rec)
   }
   return result
  }
  return {runs,first:receipts(data.first),latest:receipts(data.latest)}
 }
 function base64(bytes){
  const parts=[]
  for(let i=0;i<bytes.length;i+=8192)parts.push(String.fromCharCode(...bytes.subarray(i,i+8192)))
  return btoa(parts.join(''))
 }
 function bytes(text){
  check(typeof text==='string')
  const raw=atob(text),out=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i)
  return out
 }
 async function derive(pass,salt){
  check(string(pass,256)&&pass.length>=12)
  const base=await crypto.subtle.importKey('raw',encode(pass),'PBKDF2',false,['deriveKey'])
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 }
 const params=(iv,format)=>({name:'AES-GCM',iv,additionalData:encode(format)})
 const practiceVersion='driftdeck.practice.backup.v1'
 async function protect(data,pass,format){
  const plain=encode(JSON.stringify(data))
  check(plain.length<=12*1024*1024)
  if(format===version)validate(data)
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
  const encrypted=await crypto.subtle.encrypt(params(iv,format),await derive(pass,salt),plain)
  const file=JSON.stringify({format,salt:base64(salt),iv:base64(iv),data:base64(new Uint8Array(encrypted))})
  check(file.length<=limit)
  return file
 }
 async function decrypt(file,pass,format){
  check(file.size<=limit)
  const envelope=JSON.parse(await file.text())
  check(envelope.format===format)
  const salt=bytes(envelope.salt),iv=bytes(envelope.iv)
  check(salt.length===16&&iv.length===12)
  const plain=await crypto.subtle.decrypt(params(iv,format),await derive(pass,salt),bytes(envelope.data))
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plain))
 }
 const seal=(snapshot,pass)=>protect({format:version,...snapshot},pass,version)
 const open=async(file,pass)=>validate(await decrypt(file,pass,version))
 const protectPractice=(rows,pass)=>protect(rows,pass,practiceVersion)
 const openPractice=(file,pass)=>decrypt(file,pass,practiceVersion)
 return {seal,open,limit,validate,same,protectPractice,openPractice}
})()
