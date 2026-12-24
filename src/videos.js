// A+ lesson data and the optional video player. Every official 220-1201 and 220-1202
// objective has at least one lesson, built around a Professor Messer video and an offline reading.
// Nothing contacts YouTube until the learner presses Play. The player uses YouTube's
// privacy-enhanced domain and its postMessage protocol directly, so the page keeps a
// hash-only script policy. The desktop host lets only these embeds and their media hosts
// through. YouTube refuses embeds without a referrer (error 153), which file:// pages never
// send, so offline copies opened from disk link out instead.
const topicVideos=(()=>{
 const host='https://www.youtube-nocookie.com',legacyKey='driftdeck.videochecks.1'
 const linkOut=!/^https?:$/.test(location.protocol)
 const topics={},state={},count={}
 for(const [path,list] of Object.entries(topicVideoData.videos))for(const v of list){
  const n=count[path+v.objective]=(count[path+v.objective]??-1)+1
  v.id=path+'-'+v.objective+'-'+n;v.path=path
  // Older saves hold best scores out of the original three or four questions.
  v.base=v.questions.length
  v.questions.forEach((q,i)=>Object.assign(q,v.lesson.existing[i]))
  for(const q of v.lesson.questions)v.questions.push(Object.assign([q.q,...q.a,q.why],{level:q.level,type:q.type,ref:q.ref,wrong:q.wrong}))
  topics[v.id]=v
 }
 const watchUrl=v=>'https://www.youtube.com/watch?v='+v.video
 function validScores(path,scores){
  if(!scores||Object.getPrototypeOf(scores)!==Object.prototype)return false
  const limits=new Map(topicVideoData.videos[path].map(v=>[v.video,v.base]))
  return Object.entries(scores).every(([id,n])=>limits.has(id)&&num(n,limits.get(id)))
 }
 function legacyMap(raw){
  try{
   const old=JSON.parse(raw)
   if(old&&Object.getPrototypeOf(old)===Object.prototype)return old
  }catch{}
  return {}
 }
 // The original shared key used positions within an objective.
 function legacyScores(path,raw=localStorage.getItem(legacyKey)){
  const scores={}
  for(const [id,n] of Object.entries(legacyMap(raw))){
   const v=topics[id]
   if(v?.path===path&&num(n,v.base))scores[v.video]=n
  }
  return scores
 }
 // Read again immediately before migration. Older tabs can update this key
 // without touching the exam record. Reset and v4 imports explicitly replace it.
 function prepareLegacy(path,scores,keep){
  const raw=localStorage.getItem(legacyKey)
  if(keep)for(const [id,n] of Object.entries(legacyScores(path,raw)))scores[id]=Math.max(scores[id]??0,n)
  return raw
 }
 function saved(path,replace,snapshot){
  // Never clean up a different snapshot or a different core.
  if(!snapshot)return
  try{
   const old=legacyMap(snapshot),keys=Object.keys(old).filter(id=>topics[id]?.path===path)
   for(const id of keys)delete old[id]
   if(keys.length&&localStorage.getItem(legacyKey)===snapshot){
    if(Object.keys(old).length)localStorage.setItem(legacyKey,JSON.stringify(old))
    else localStorage.removeItem(legacyKey)
   }
  }catch{}
 }
 function stopPlayback(){
  for(const s of Object.values(state))s.view='idle'
 }
 const get=id=>state[id]??={view:'idle'}
 const btn=(act,id,txt,cls='secondary')=>`<button type="button" class="${cls}" data-tv="${act}" data-tv-id="${id}">${txt}</button>`
 const slowText='The video has not responded. It may be blocked on this network. Open it on YouTube, or use the lesson below.'
 const minutes=v=>v.duration.split(':').reduce((a,b)=>a*60+Number(b),0)/60
 function inner(v){
  const s=get(v.id),[name,url]=topicVideoData.channels[v.path]
  if(s.view==='playing'){
   const origin='&origin='+encodeURIComponent(location.origin)
   return `<div class="tvFrame"><iframe src="${host}/embed/${v.video}?enablejsapi=1&autoplay=1&rel=0&playsinline=1${origin}" title="${escapeText(v.title)} by ${escapeText(name)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"></iframe></div>
    <p class="tvNote"><span role="status">${s.slow?slowText:''}</span>${btn('play',v.id,'Reload video','noteLink')}${A(watchUrl(v),'Open on YouTube')}</p>`
  }
  const watch=linkOut?A(watchUrl(v),I('Play',15)+' Watch on YouTube','secondary tvButton'):btn('play',v.id,I('Play',15)+(s.view==='offline'?' Try again':' Play video'))
  return `<div class="tvRow"><span class="tvName" tabindex="-1">Video · ${Math.round(minutes(v))} min<small>${escapeText(v.title)} by ${A(url,escapeText(name))}</small></span>${watch}</div>
   <p class="tvNote" role="status">${s.view==='offline'?'You are offline. Connect to the internet to watch, or read the lesson below.':'Prefer to read? The lesson below has what the questions ask.'}</p>`
 }
 const html=v=>`<section class="tvCard" aria-label="Video" data-tv-box="${v.id}">${inner(v)}</section>`
 const box=id=>document.querySelector('[data-tv-box="'+id+'"]')
 function paint(id,focus){
  const el=box(id);if(!el)return
  el.innerHTML=inner(topics[id])
  if(get(id).view==='playing')connect(id)
  if(focus)el.querySelector(focus)?.focus()
 }
 function note(id,text){const n=box(id)?.querySelector('.tvNote [role=status]');if(n)n.textContent=text}
 function connect(id){
  const frame=box(id)?.querySelector('iframe'),s=get(id)
  if(!frame)return
  s.ready=false;s.slow=false
  let tries=0
  const hello=()=>{
   if(!frame.isConnected||s.ready)return clearInterval(timer)
   frame.contentWindow?.postMessage(JSON.stringify({event:'listening',id,channel:'widget'}),host)
   if(++tries===20&&!s.ready){s.slow=true;note(id,slowText)}
   if(tries>40)clearInterval(timer)
  }
  const timer=setInterval(hello,500)
  frame.addEventListener('load',hello)
 }
 window.addEventListener('message',e=>{
  if(e.origin!==host||typeof e.data!=='string')return
  const frame=[...document.querySelectorAll('[data-tv-box] iframe')].find(f=>f.contentWindow===e.source)
  if(!frame)return
  const id=frame.closest('[data-tv-box]').dataset.tvBox,s=get(id)
  let m;try{m=JSON.parse(e.data)}catch(x){return}
  if(!s.ready&&(m.event==='onReady'||m.event==='initialDelivery'||m.event==='infoDelivery')){
   s.ready=true;s.slow=false;note(id,'')
   for(const name of ['onStateChange','onError'])e.source.postMessage(JSON.stringify({event:'command',func:'addEventListener',args:[name],id,channel:'widget'}),host)
  }
  const ended=m.event==='onStateChange'&&m.info===0||m.event==='infoDelivery'&&m.info?.playerState===0
  if(ended&&s.view==='playing'&&!s.ended){
   s.ended=true
   // Leave the reading in place. Bring the one next action into view.
   const next=document.querySelector('.apFinish .primary[data-act^="course-ask:"]')
   note(id,next?'Video finished. Your questions are ready below.':'Video finished.')
   if(next&&!modal.open){next.focus({preventScroll:true});next.scrollIntoView({block:'center'})}
   announceStudy(next?'Video finished. Your questions are ready.':'Video finished.')
  }
  if(m.event==='onError'&&s.view==='playing'){s.slow=true;note(id,'YouTube could not play this video here. Open it on YouTube, or use the lesson below.')}
 })
 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-tv]');if(!b)return
  const id=b.dataset.tvId;if(!topics[id]||linkOut)return
  Object.assign(get(id),{view:navigator.onLine===false?'offline':'playing',ended:false})
  paint(id,get(id).view==='playing'?'iframe':'.tvRow button')
 })
 const questionId=(v,i)=>({core1:'220-1201',core2:'220-1202'})[v.path]+'-video-'+v.id.slice(v.path.length+1)+'-'+i
 const inventory=add=>{
  for(const v of Object.values(topics)){
   const code={core1:'220-1201',core2:'220-1202'}[v.path]
   v.questions.forEach((q,i)=>add(q,questionId(v,i),code+' video checks',v.objective,q[0]))
  }
 }
 return {html,inventory,questionId,topics,minutes,validScores,legacyScores,prepareLegacy,saved,stopPlayback}
})()
