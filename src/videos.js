// A+ objective videos. Every official 220-1201 and 220-1202 objective lists its
// Professor Messer videos; each video has its own follow-up questions.
// Nothing contacts YouTube until the learner presses Play. The player uses YouTube's
// privacy-enhanced domain and its postMessage protocol directly, so the page keeps a
// hash-only script policy. The desktop host lets only these embeds and their media hosts
// through. YouTube refuses embeds without a referrer (error 153), which file:// pages never
// send, so offline copies opened from disk link out instead.
const topicVideos=(()=>{
 const host='https://www.youtube-nocookie.com',legacyKey='driftdeck.videochecks.1'
 const linkOut=!/^https?:$/.test(location.protocol)
 const topics={},byObjective={},state={}
 for(const [path,list] of Object.entries(topicVideoData.videos))for(const v of list){
  const group=byObjective[path+'-'+v.objective]??=[]
  v.id=path+'-'+v.objective+'-'+group.length;v.path=path
  group.push(v);topics[v.id]=v
 }
 const watchUrl=v=>'https://www.youtube.com/watch?v='+v.video
 const shuffle=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 // The original shared key used positions within an objective. Store the stable
 // video ID in each exam from now on. Zero correct is a real attempt.
 function validScores(path,scores){
  if(!scores||Object.getPrototypeOf(scores)!==Object.prototype)return false
  const limits=new Map(topicVideoData.videos[path].map(v=>[v.video,v.questions.length]))
  return Object.entries(scores).every(([id,n])=>limits.has(id)&&num(n,limits.get(id)))
 }
 function legacyMap(raw){
  try{
   const old=JSON.parse(raw)
   if(old&&Object.getPrototypeOf(old)===Object.prototype)return old
  }catch{}
  return {}
 }
 function legacyScores(path,raw=localStorage.getItem(legacyKey)){
  const scores={}
  for(const [id,n] of Object.entries(legacyMap(raw))){
   const v=topics[id]
   if(v?.path===path&&num(n,v.questions.length))scores[v.video]=n
  }
  return scores
 }
 // Read again immediately before migration. Older tabs can update this key
 // without touching the exam record. Reset and v4 imports explicitly replace it.
 function prepareLegacy(path,scores,keep){
  const raw=localStorage.getItem(legacyKey)
  if(keep)for(const [id,n] of Object.entries(legacyScores(path,raw))){
   scores[id]=Math.max(scores[id]??0,n)
  }
  return raw
 }
 function saved(path,replace,snapshot){
  // Never clean up a different snapshot or a different core.
  if(snapshot)try{
   const old=legacyMap(snapshot),keys=Object.keys(old).filter(id=>topics[id]?.path===path)
   for(const id of keys)delete old[id]
   if(keys.length&&localStorage.getItem(legacyKey)===snapshot){
    if(Object.keys(old).length)localStorage.setItem(legacyKey,JSON.stringify(old))
    else localStorage.removeItem(legacyKey)
   }
  }catch{}
  for(const [id,s] of Object.entries(state)){
   if(topics[id].path!==path)continue
   if(replace){delete state[id];continue}
   if(snapshot&&s.view==='idle'&&box(id))paint(id)
   if(s.pending){
    s.pending=false
    if(s.view==='idle'||s.view==='quiz'&&s.quiz.pos>=topics[id].questions.length)paint(id)
   }
  }
 }
 function stopPlayback(){
  for(const s of Object.values(state))if(s.view==='playing')s.view='idle'
 }
 const get=id=>state[id]??={view:'idle',quiz:null}
 const btn=(act,id,txt,cls='secondary',extra='')=>`<button type="button" class="${cls}" data-tv="${act}" data-tv-id="${id}" ${extra}>${txt}</button>`
 const channel=v=>topicVideoData.channels[v.path]
 function score(v){
  const n=courses.videoBest(v)
  return n===undefined?v.questions.length+' questions':'Best '+n+'/'+v.questions.length+(get(v.id).pending?' · Not saved':'')
 }
 // Reveal a short local reading without creating a player or changing a score.
 const readButton=v=>btn('read',v.id,'Read','tvRead',`aria-expanded="${!!get(v.id).reading}" aria-controls="read-${v.id}" aria-label="Read summary for ${escapeText(v.title)}"`)
 const summary=v=>`<p class="tvSummary" ${get(v.id).reading?'':'hidden'} id="read-${v.id}">${escapeText(v.summary)}</p>`
 function quizHtml(v){
  const q=get(v.id).quiz,total=v.questions.length,id=v.id
  if(q.pos>=total){
   const mark=q.right===total?'All correct.':q.right>=total-1?'Nearly there.':'Review the summary or video before trying again.'
   const status=get(id).pending?'Your best score is in memory only. Retry or save a backup before closing.':'Your best score is saved on this device.'
   const retry=get(id).pending?`<div class="courseActions">${btn('save',id,'Retry save','primary')}${B('course-backup','Save backup','secondary')}</div>`:''
   return `<p class="courseMeta">${escapeText(v.title)} · Results</p><h4 tabindex="-1" class="tvHeading">${q.right} of ${total} correct</h4><p role="status">${mark} ${status}</p>${retry}
    <div class="courseActions">${btn('retry',id,'Try the questions again',get(id).pending?'secondary':'primary')}${readButton(v)}${btn('rewatch',id,linkOut?'Back to video':'Rewatch video')}${btn('close',id,'Close')}</div>${summary(v)}`
  }
  const [prompt,...rest]=v.questions[q.order[q.pos]],why=rest[4]
  const choices=q.choices.map(c=>{
   const picked=q.reply===c,ok=c===0
   const cls='answer'+(q.reply!==null&&ok?' tvRight':'')+(picked&&!ok?' tvWrong':'')
   return `<button type="button" class="${cls}" data-tv="pick" data-tv-id="${id}" data-tv-choice="${c}" ${q.reply!==null?'disabled':''}>${escapeText(rest[c])}</button>`
  }).join('')
  const feedback=q.reply===null?'':(q.reply===0?'Correct. ':'Not quite. The answer is “'+escapeText(rest[0])+'”. ')+escapeText(why)
  return `<p class="courseMeta">${escapeText(v.title)} · Question ${q.pos+1} of ${total}</p><h4 tabindex="-1" class="tvHeading">${escapeText(prompt)}</h4>
   <div class="courseChoices">${choices}</div><div class="courseFeedback" role="status">${feedback}${get(id).pending?' Answer in memory only. Save a backup before closing.':''}</div>
   ${q.reply!==null?btn('next',id,q.pos+1===total?'See results':'Next question','primary'):''}${apTools.report(v.questions[q.order[q.pos]])}`
 }
 function inner(v){
  const s=get(v.id),id=v.id
  const row=`<span class="tvName"><span class="tvTitle" tabindex="-1">${escapeText(v.title)}</span><span class="tvMeta">${v.duration} · ${score(v)}</span></span>`
  if(s.view==='quiz')return quizHtml(v)
  if(s.view==='playing'){
   const origin=/^https?:$/.test(location.protocol)?'&origin='+encodeURIComponent(location.origin):''
   return `<div class="tvFrame"><iframe src="${host}/embed/${v.video}?enablejsapi=1&autoplay=1&rel=0&playsinline=1${origin}" title="${escapeText(v.title)} by ${escapeText(channel(v)[0])}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"></iframe></div>
    <div class="tvBar"><span class="tvMeta">${escapeText(v.title)} · ${v.duration}</span><span class="tvActions">${A(watchUrl(v),'Open on YouTube')}${btn('skip',id,'Skip to questions')}</span></div>
    <p class="tvNote" role="status">${s.slow?slowText:'Questions open when the video ends.'}</p>`
  }
  if(s.view==='offline')return `<div class="tvRow">${row}</div><p class="tvNote" role="status">${I('Wifi',16)} This video needs an internet connection. Connect and try again, or go straight to the questions.</p>
   <div class="tvActions">${readButton(v)}${btn('play',id,'Try again','primary')}${btn('skip',id,'Questions')}</div>${summary(v)}`
  const watch=linkOut?A(watchUrl(v),I('Play',15)+' Watch','secondary tvButton'):btn('play',id,I('Play',15)+' Play','secondary',`aria-label="Play ${escapeText(v.title)}"`)
  return `<div class="tvRow">${row}<span class="tvActions">${readButton(v)}${watch}${btn('skip',id,'Questions','secondary',`aria-label="Questions for ${escapeText(v.title)}"`)}</span></div>${summary(v)}`
 }
 // The videos for one official objective, e.g. html('core1','3.2').
 function html(path,objective,subset){
  const list=subset||byObjective[path+'-'+objective];if(!list?.length)return ''
  const [name,url,notes]=topicVideoData.channels[path]
  return `<section class="tvList" aria-label="Videos for objective ${objective}"><p class="tvListHead"><span>Watch and check · ${list.length} ${list.length===1?'video':'videos'}</span><span>${A(url,escapeText(name))} · ${A(notes,'Course notes')}</span></p>
   ${list.map(v=>`<div class="tvCard${get(v.id).view==='idle'?'':' open'}" data-tv-box="${v.id}">${inner(v)}</div>`).join('')}
   ${linkOut?`<p class="tvNote">Watch opens your browser. Read and Questions work offline.</p>`:''}</section>`
 }
 const slowText='The video has not responded. It may be blocked on this network. Open it on YouTube, then skip to the questions.'
 const box=id=>document.querySelector('[data-tv-box="'+id+'"]')
 function paint(id,focus){
  const el=box(id);if(!el)return
  el.innerHTML=inner(topics[id])
  el.classList.toggle('open',get(id).view!=='idle')
  if(get(id).view==='playing')connect(id)
  if(focus)el.querySelector(focus)?.focus()
 }
 function startQuiz(id,reason){
  const v=topics[id],s=get(id)
  s.reading=false;s.view='quiz';s.quiz={pos:0,right:0,reply:null,order:shuffle(v.questions.length),choices:shuffle(4)}
  paint(id,'.tvHeading')
  if(reason)announceStudy(reason)
 }
 function note(id,text){const n=box(id)?.querySelector('.tvNote');if(n)n.textContent=text}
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
   s.ready=true;s.slow=false;note(id,'Questions open when the video ends.')
   for(const name of ['onStateChange','onError'])e.source.postMessage(JSON.stringify({event:'command',func:'addEventListener',args:[name],id,channel:'widget'}),host)
  }
  const ended=m.event==='onStateChange'&&m.info===0||m.event==='infoDelivery'&&m.info?.playerState===0
  if(ended&&s.view==='playing')startQuiz(id,'Video finished. Questions are ready.')
  if(m.event==='onError'&&s.view==='playing'){s.slow=true;note(id,'YouTube could not play this video here. Open it on YouTube, then skip to the questions.')}
 })
 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-tv]');if(!b||b.disabled)return
  const id=b.dataset.tvId,v=topics[id],s=get(id);if(!v)return
  switch(b.dataset.tv){
   case 'read':{
    const note=document.getElementById('read-'+id)
    s.reading=note.hidden
    note.hidden=!s.reading
    b.setAttribute('aria-expanded',String(s.reading))
    if(s.reading)note.scrollIntoView({block:'nearest'})
    return
   }
   case 'rewatch':case 'play':
    for(const [other,player] of Object.entries(state)){
     if(other!==id&&player.view==='playing'){player.view='idle';paint(other)}
    }
    s.view=linkOut?'idle':navigator.onLine===false?'offline':'playing'
    return paint(id,s.view==='idle'?'.tvTitle':s.view==='playing'?'iframe':'.tvNote')
   case 'skip':case 'retry':return startQuiz(id)
   case 'save':
    if(!s.pending)return
    if(courses.saveVideo(v,s.quiz.right)){
     box(id).querySelector('.tvHeading')?.focus()
     announceStudy('Your best score is saved on this device.')
    }
    return
   case 'close':s.reading=false;s.view='idle';return paint(id,'.tvTitle')
   case 'pick':{
    const q=s.quiz,c=Number(b.dataset.tvChoice);if(!q||q.reply!==null)return
    q.reply=c;if(c===0)q.right++
    s.pending=!courses.markVideo(v,q.order[q.pos],c)
    paint(id,'[data-tv="next"]')
    return announceStudy(box(id).querySelector('.courseFeedback').innerText)
   }
   case 'next':{
    const q=s.quiz;if(!q)return
    q.pos++;q.reply=null;q.choices=shuffle(4)
    if(q.pos>=v.questions.length)s.pending=!courses.saveVideo(v,q.right)
    return paint(id,'.tvHeading')
   }
  }
 })
 const questionId=(v,i)=>({core1:'220-1201',core2:'220-1202'})[v.path]+'-video-'+v.id.slice(v.path.length+1)+'-'+i
 const inventory=add=>{
  for(const v of Object.values(topics)){
   const code={core1:'220-1201',core2:'220-1202'}[v.path]
   v.questions.forEach((q,i)=>add(q,questionId(v,i),code+' video checks',v.objective,q[0]))
  }
 }
 return {html,inventory,questionId,topics,validScores,legacyScores,prepareLegacy,saved,stopPlayback}
})()
