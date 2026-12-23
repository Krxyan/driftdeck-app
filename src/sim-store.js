// No course profile keys or remote services. One transaction commits a transition
// and its receipt. Check the previous head to avoid silent multi-window loss.
const SignalStore=(()=>{
 let db,tail=Promise.resolve(),failed='',latest=new Map(),first=new Map()
 const open=()=>new Promise((resolve,reject)=>{
  if(!globalThis.indexedDB)return reject(Error('Unavailable'))
  const req=indexedDB.open('driftdeck.investigations.v1',1)
  req.onupgradeneeded=()=>{for(const name of ['attempts','index','first','latest'])req.result.createObjectStore(name)}
  req.onsuccess=()=>{db=req.result;db.onversionchange=()=>db.close();resolve()}
  req.onerror=req.onblocked=()=>reject(Error('Unavailable'))
 })
 async function init(){
  try{if(!db)await open()
   for(const entry of SignalWorld.catalog()){
    const key=entry.id
    first.set(key,await read('first',key));latest.set(key,await read('latest',key))
   }
  }catch{failed='Storage unavailable. This session is temporary. Export your report before leaving.'}
 }
 function read(store,id){
  return new Promise((resolve,reject)=>{
   const t=db.transaction(store),r=id? t.objectStore(store).get(id):t.objectStore(store).getAll()
   r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
  })
 }
 function save(run,prior,done){
  const item=structuredClone(run),last=item.receipts.at(-1)
  const rec=last?.head===item.head?{...last,run:item.id,seed:item.seed}:null
  if(rec){if(!first.get(run.template))first.set(run.template,rec);latest.set(run.template,rec)}
  tail=tail.then(()=>new Promise(resolve=>{
   if(failed){resolve();return}
   const tx=db.transaction(['attempts','index','first','latest'],'readwrite')
   const attempts=tx.objectStore('attempts'),check=attempts.get(item.id)
   tx.oncomplete=()=>resolve()
   tx.onabort=()=>{failed||='Save failed. Keep this window open and export your report.';resolve()}
   check.onsuccess=()=>{
    if((check.result?.head||0)!==prior){failed='Newer history exists in another window. This copy is temporary.';tx.abort();return}
    attempts.put(item,item.id)
    tx.objectStore('index').put(indexEntry(item),item.id)
    if(rec){
     const store=tx.objectStore('first'),old=store.get(item.template)
     old.onsuccess=()=>{if(!old.result)store.add(rec,item.template);else first.set(item.template,old.result)}
     tx.objectStore('latest').put(rec,item.template)
    }
   }
  })).catch(()=>{failed='Could not save this session. Keep the window open.'}).then(done)
 }
 // Export all four views from a single consistent read. The index is derived.
 const stores=['attempts','index','first','latest']
 function snapshot(){
  return tail.then(()=>new Promise((resolve,reject)=>{
   if(failed||!db)return reject(Error('Storage unavailable'))
   const tx=db.transaction(stores),out={}
   tx.onabort=()=>reject(tx.error)
   for(const key of ['attempts','first','latest']){
    const req=tx.objectStore(key).getAll()
    req.onsuccess=()=>{out[key]=req.result}
   }
   tx.oncomplete=()=>resolve(out)
  }))
 }
 function summarize(archive,local){
  const known=new Map(local.map(r=>[r.id,r]))
  const incoming=[]
  for(const run of archive.runs.values()){
   const saved=known.get(run.id)
   if(!saved)incoming.push(run)
   else if(!SignalBackup.same(saved,run))throw Error('conflict')
  }
  return incoming
 }
 async function preview(archive){
  return summarize(archive,(await snapshot()).attempts).length
 }
 function restore(archive,expected){
  const job=tail.then(()=>new Promise((resolve,reject)=>{
   if(failed||!db)return reject(Error('Storage unavailable'))
   const tx=db.transaction(stores,'readwrite')
   const attempts=tx.objectStore('attempts'),readAll=attempts.getAll()
   let reason
   tx.onabort=()=>reject(reason||tx.error||Error('Restore failed'))
   tx.oncomplete=()=>resolve()
   readAll.onsuccess=()=>{
    try{
     // Recheck inside the write transaction in case another window saved.
     const incoming=summarize(archive,readAll.result)
     if(incoming.length!==expected)throw Error('conflict')
     for(const run of incoming){
      attempts.add(run,run.id)
      tx.objectStore('index').add(indexEntry(run),run.id)
     }
     for(const key of ['first','latest']){
      const store=tx.objectStore(key)
      for(const [template,receipt] of archive[key]){
       const current=store.get(template)
       current.onsuccess=()=>{if(!current.result)store.add(receipt,template)}
      }
     }
    }catch(error){reason=error;try{tx.abort()}catch{/* already aborted */}}
   }
  })).then(init)
  // An aborted import must not disable subsequent normal saves.
  tail=job.catch(()=>{})
  return job
 }
 function indexEntry(run){
  const last=run.receipts.at(-1),closed=last?.head===run.head
  const {id,template,start,mode}=run
  return {id,template,tag:SignalWorld.definition(template).generate(run.seed).tag,start,mode,closed,points:closed?last.score.total:undefined}
 }
 // Remove one template, including its receipts, only if every previewed
 // attempt is unchanged. A concurrent edit invalidates the whole preview.
 function removeCase(template,preview){
  const job=tail.then(()=>new Promise((resolve,reject)=>{
   if(failed||!db||!preview.length)return reject(Error('Storage unavailable'))
   const tx=db.transaction(stores,'readwrite'),store=tx.objectStore('attempts')
   const read=store.getAll()
   tx.onabort=()=>reject(Error('History changed or storage unavailable'))
   tx.oncomplete=()=>resolve()
   read.onsuccess=()=>{
    const current=read.result.filter(r=>r.template===template)
    if(!SignalBackup.same(current,preview)){tx.abort();return}
    for(const r of current){
     store.delete(r.id)
     tx.objectStore('index').delete(r.id)
    }
    for(const name of ['first','latest'])tx.objectStore(name).delete(template)
   }
  })).then(init)
  tail=job.catch(()=>{})
  return job
 }
 return {init,save,removeCase,snapshot,preview,restore,flush:()=>tail,history:async()=>{await tail;return db?(await read('index')).sort((a,b)=>b.start-a.start):[]},
  load:async id=>{await tail;return read('attempts',id)},get error(){return failed},firstFor:k=>first.get(k),latestFor:k=>latest.get(k),get first(){return first.get(SignalWorld.base)},get latest(){return latest.get(SignalWorld.base)}}
})()
