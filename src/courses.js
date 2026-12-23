// The CompTIA Security+ app keeps its existing storage, navigation and migrations.
// The three additional exam paths have separate local records and drafts.
const courses=(()=>{
 const catalog={
  core1:['CompTIA A+','Core 1','220-1201'],core2:['CompTIA A+','Core 2','220-1202'],
  net:['CompTIA Network+','Networking','N10-009'],security:['CompTIA Security+','Security','SY0-801']
 }
 const units=k=>courseUnits.filter(u=>u.path===k)
 const paths=['core1','core2','net']
 const examWeights={core1:[13,23,25,11,28],core2:[28,28,23,21],net:[23,20,19,14,24]}
 const storeKey=k=>'driftdeck.training.'+k+'.1'
 const unitId=(k,i)=>courseUnits.indexOf(units(k)[i])
 const extraBanks={}
 const guideCount=k=>units(k).reduce((n,u)=>n+u.guide.length,0)
 // Preserve all existing numeric IDs by appending after the entire guide bank.
 const extras=k=>extraBanks[k]??=[
  ...units(k).flatMap((u,i)=>u.guide.map(g=>({unit:i,objective:g[0],item:Object.assign(g.slice(3),{review:g.review,reviewId:g.reviewId})}))),
  ...(coursePractice[k]||[]).map(q=>({unit:parseInt(q[0],10)-1,objective:q[0],item:Object.assign(q.slice(1),{review:q.review,reviewId:q.reviewId})}))
 ]
 // Numeric IDs remain in the original banks. Video drafts use the same
 // stable string IDs as the review inventory, regardless of display order.
 const cores=['core1','core2']
 const videoItems=new Map()
 for(const v of Object.values(topicVideos.topics))v.questions.forEach((item,i)=>{
  videoItems.set(topicVideos.questionId(v,i),{item,path:v.path,unit:parseInt(v.objective,10)-1,title:v.title})
 })
 function choiceCount(k,id){
  if(videoItems.has(id))return 4
  const offset=units(k).length*5
  return k==='net'||(id>=offset&&id<3*offset)?3:4
 }
 const choiceOrder=id=>shuffle(Array.from({length:choiceCount(mode,id)},(_,i)=>i))
 const owner=(k,id)=>videoItems.has(id)?videoItems.get(id).unit:id<units(k).length*15?Math.floor(id/5)%units(k).length:extras(k)[id-units(k).length*15].unit
 const blank=k=>{
  const fill=v=>Array(units(k).length).fill(v),bank=()=>Array(units(k).length*15+extras(k).length).fill(0)
  const schema=k==='net'?{version:3}:{version:11,attempts:[],recent:[],review:{},desk:serviceDesk.blank(k),exam:null,videoBest:{},videoAnswers:{},parts:Array(units(k).length*3).fill(0)}
  return {...schema,runs:fill(null),path:k,level:fill(0),best:fill(0),notes:fill(''),first:bank(),last:bank(),draft:null}
 }
 function validatePath(k,v){
  const ref=blank(k),n=ref.level.length
  if(!num(v.version,ref.version)||v.version<1||v.path!==k)throw Error()
  if(k!=='net'){
   if(v.version<8&&!Object.hasOwn(v,'desk'))v.desk=ref.desk
   serviceDesk.validate(k,v.desk)
   if(v.version<7){
    if(Object.hasOwn(v,'exam'))throw Error()
    v.exam=null
   }
   if(v.version<11){v.recent=[];v.review={}}
   if(!Array.isArray(v.recent)||v.recent.length>20||!v.recent.every(a=>a===1||a===-1))throw Error()
   if(!v.review||Object.getPrototypeOf(v.review)!==Object.prototype)throw Error()
   if(v.version<10&&!Object.hasOwn(v,'attempts'))v.attempts=[]
   if(!Array.isArray(v.attempts)||v.attempts.length>500||!v.attempts.every(a=>vec(a,2,t=>num(t,90))&&a[0]<=2))throw Error()
   const form=examForm(v.exam)
   coreExam.validate(v.exam,form?reservedGroups(k,form):examGroups(k),examWeights[k])
   if(v.version<6){
    if(Object.hasOwn(v,'parts'))throw Error()
    v.parts=ref.parts
   }
   if(!vec(v.parts,n*3,x=>num(x,100)))throw Error()
   if(v.version<5){
    if(Object.hasOwn(v,'videoAnswers'))throw Error()
    v.videoAnswers={}
   }
   if(!v.videoAnswers||Object.getPrototypeOf(v.videoAnswers)!==Object.prototype||
      !Object.entries(v.videoAnswers).every(([id,pair])=>videoItems.get(id)?.path===k&&vec(pair,2,a=>a===1||a===-1)))throw Error()
   if(v.version<4){
    if(Object.hasOwn(v,'videoBest'))throw Error()
    v.videoBest={}
   }else if(!topicVideos.validScores(k,v.videoBest))throw Error()
  }
  if([1,2].includes(v.version)){
   if(Object.hasOwn(v,'runs'))throw Error()
   v.runs=ref.runs
  }
  exact(v,ref)
  if(!vec(v.runs,n,(x,i)=>validRun(unitId(k,i),x)&&(!x||v.level[i]>=3&&(!x.passed||v.level[i]>=4))))throw Error()
  const legacy=v.version===1,size=v.version>=9?ref.first.length:v.version>=6?150+n*10:v.version>=3?n*15+guideCount(k):n*(legacy?5:10)
  if(!vec(v.level,n,a=>num(a,5))||!vec(v.best,n,a=>num(a,5))||!vec(v.notes,n,a=>typeof a==='string'&&a.length<=4000))throw Error()
  for(const key of ['first','last'])if(!vec(v[key],size,a=>[0,-1,1].includes(a)))throw Error()
  if(v.first.some((a,i)=>!!a!==!!v.last[i])||v.level.some((a,i)=>(a===5)!==(v.best[i]>=4)||a>0&&i>0&&v.level[i-1]!==5))throw Error()
  if(k!=='net')for(const [id,pair] of Object.entries(v.review)){
   const known=videoItems.has(id)?Object.hasOwn(v.videoAnswers,id):String(+id)===id&&num(+id,size-1)&&v.first[id]
   if(!known||!Array.isArray(pair)||pair.length!==2||!num(pair[0],8640000000000000)||!num(pair[1],2))throw Error()
  }
  const x=v.draft
  if(x!==null){
   exact(x,{type:0,unit:0,ids:0,picks:0,order:0,pos:0})
   const spaced=x.type==='spaced'&&v.version>=11&&k!=='net'
   const targeted=spaced||v.version>=5&&['missed','weak'].includes(x.type)
   if(spaced&&(!Array.isArray(x.ids)||x.ids.some(id=>typeof id==='number'&&!v.first[id])))throw Error()
   const allowed=id=>num(id,size-1)||(targeted&&videoItems.get(id)?.path===k&&Object.hasOwn(v.videoAnswers,id))
   if(!(['final','mixed','missed','domain','cases'].includes(x.type)||targeted)||!num(x.unit,n-1)||
      !Array.isArray(x.ids)||!x.ids.length||x.ids.length>10||!x.ids.every(allowed)||new Set(x.ids).size!==x.ids.length||
      !num(x.pos,x.ids.length)||!Array.isArray(x.picks)||![x.pos,x.pos+1].includes(x.picks.length)||x.picks.length>x.ids.length)throw Error()
   if(!vec(x.order,x.ids.length,(row,i)=>{
    const len=v.version>=6?choiceCount(k,x.ids[i]):videoItems.has(x.ids[i])?4:3
    return vec(row,len,a=>num(a,len-1))&&new Set(row).size===len
   })||!x.picks.every((a,i)=>num(a,x.order[i].length-1)))throw Error()
   if(x.type==='weak'&&x.ids.some(id=>owner(k,id)!==x.unit||(typeof id==='number'&&id>=5*n&&id<15*n)))throw Error()
   if(['final','domain'].includes(x.type)&&(x.ids.length!==5||!x.ids.every(id=>owner(k,id)===x.unit)))throw Error()
   if(x.type==='cases'&&!x.ids.every(id=>id>=15*n&&owner(k,id)===x.unit))throw Error()
   if(x.type==='domain'&&x.ids.some(id=>id>=5*n&&(v.version<6||id<15*n)))throw Error()
   if(x.type==='final'&&x.ids.some(id=>id>=15*n))throw Error()
   if(x.type==='final'&&v.level[x.unit]<4)throw Error()
  }
  if(legacy){
   // The old bank keeps its IDs. Only recover answers evidenced by a saved draft.
   v.version=2
   for(const name of ['first','last'])v[name].push(...Array(size).fill(0))
   if(inProgressDraft(x))x.picks.forEach((pick,i)=>mark(v,x.ids[i],pick))
  }
  for(const name of ['first','last'])v[name].push(...Array(ref.first.length-v[name].length).fill(0))
  if(x&&v.version<6)x.order.forEach((row,i)=>{
   // Leave marked options and their positions untouched in an older quiz.
   if(row.length===3&&choiceCount(k,x.ids[i])===4)row.push(3)
  })
  v.version=ref.version
  return v
 }
 function inProgressDraft(x){return x&&x.pos<x.ids.length}
 // A corrected miss comes back after a delay. Early retries never
 // substitute for delayed retrieval. Do not guess dates for old saves.
 function remember(r,id,result){
  const prior=videoItems.has(id)?r.videoAnswers[id]?.[1]:r.last[id]
  if(!prior)r.recent=[...r.recent,result].slice(-20)
  const now=Date.now(),item=r.review[id]
  if(result<0||(!item&&prior<0))r.review[id]=[now+86400000,0]
  else if(item&&item[0]<=now){
   if(item[1]===2)delete r.review[id]
   else r.review[id]=[now+[3,7][item[1]]*86400000,item[1]+1]
  }
 }
 // Round-robin within a small set. Oldest due topic first, then
 // alternate domains while retaining order within each domain.
 function interleave(ids){
  const groups=new Map(),out=[]
  for(const id of ids){
   const domain=owner(mode,id)
   if(!groups.has(domain))groups.set(domain,[])
   groups.get(domain).push(id)
  }
  for(let round=0;out.length<Math.min(ids.length,10);round++)
   for(const group of groups.values())if(round<group.length)out.push(group[round])
  return out.slice(0,10)
 }
 function dueIds(r){
  const now=Date.now()
  return Object.keys(r.review).filter(id=>r.review[id][0]<=now)
   .sort((a,b)=>r.review[a][0]-r.review[b][0]).map(id=>videoItems.has(id)?id:Number(id))
 }
 function reviewLine(r,results=false){
  const pending=Object.values(r.review||{})
  if(!pending.length)return ''
  const n=dueIds(r).length
  const next=Math.min(...pending.map(row=>row[0]))
  const when=new Date(next).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})
  const status=n?(results?n+' due now in Practice':button('spaced','Review due · '+n,'noteLink')):'Next review · '+escapeText(when)
  const tip=results?'Early retries keep the scheduled review.':n?'Try up to ten at a time, mixing topics when possible.':'Misses return in one day. After a correct review, try again in three days, then seven days. Three successful reviews finish the sequence.'
  return '<p>'+status+' · '+pending.length+' scheduled. '+tip+'</p>'
 }
 function mark(r,id,pick){
  const result=pick===0?1:-1
  if(r.version>=11)remember(r,id,result)
  if(videoItems.has(id)){
   r.videoAnswers[id]=[r.videoAnswers[id]?.[0]??result,result]
   return
  }
  if(!r.first[id])r.first[id]=result
  r.last[id]=result
 }
 const records={},saved={},warnings={},blocked={},migrateVideo={}
 let mode='choose',screen='overview',unit=0,step=0,reply=null,permutation=[],matchOrder=[],pending=null,upload=null
 function loadPath(k){
  records[k]=blank(k)
  migrateVideo[k]=k!=='net'
  try{
   const raw=localStorage.getItem(storeKey(k));saved[k]=raw
   const existing=raw===null?null:JSON.parse(raw)
   const current=existing?.version>=4
   if(raw!==null)records[k]=validatePath(k,existing)
   // Only a valid v4 or newer record takes precedence over the legacy key.
   if(current)migrateVideo[k]=false
  }catch{blocked[k]=true;warnings[k]='This record could not be read. It has been left untouched. You can restore a backup from settings.'}
  // A damaged exam record does not invalidate separately stored video scores.
  if(migrateVideo[k])try{records[k].videoBest=topicVideos.legacyScores(k)}
  catch{blocked[k]=true;warnings[k]='Video scores could not be read. Check storage before restoring.'}
 }
 paths.forEach(loadPath)
 function writePath(k,record,replace=false,keepVideo=false){
  let snapshot
  try{
   if(blocked[k]&&!replace)throw Error()
   if(localStorage.getItem(storeKey(k))!==saved[k])throw Error()
   if(k!=='net'&&(migrateVideo[k]||replace)){
    snapshot=topicVideos.prepareLegacy(k,record.videoBest,migrateVideo[k]&&(!replace||keepVideo))
   }
   const raw=JSON.stringify(record)
   localStorage.setItem(storeKey(k),raw)
   saved[k]=raw;blocked[k]=false;warnings[k]=''
   backupDue(k,hasWork(record))
  }catch{
   warnings[k]='Changes are in memory only. Check storage and other open windows. Save a backup before closing.'
   toast(warnings[k]);return false
  }
  // Inline retries and checkpoint answers keep the current page mounted.
  if(k===mode)main.querySelector(':scope > .alert44')?.remove()
  migrateVideo[k]=false
  if(k!=='net')topicVideos.saved(k,replace,snapshot)
  return true
 }
 const savePath=()=>writePath(mode,records[mode])
 const videoBest=v=>records[v.path].videoBest[v.video]
 function markVideo(v,index,pick){
  const r=records[v.path]
  mark(r,topicVideos.questionId(v,index),pick)
  return writePath(v.path,r)
 }
 function saveVideo(v,score){
  const r=records[v.path]
  r.videoBest[v.video]=Math.max(videoBest(v)??0,score)
  return writePath(v.path,r)
 }
 const count=k=>records[k].level.filter(n=>n===5).length
 const current=k=>Math.min(count(k),units(k).length-1)
 const openUnit=i=>i===0||records[mode].level[i-1]===5
 const button=(key,txt,cls='',label='',attrs='')=>B('course-'+key,txt,cls,label,attrs)
 const back=(act,text)=>button(act,I('ArrowLeft',16)+text,'courseBack')
 function choose(k,destination='overview'){
  if(!['choose','security',...paths].includes(k))return
  if(modal.open)modal.close()
  if(mode==='security'&&timer?.until){timer.seconds=left();timer.until=0}
  mode=k;page=0;screen=destination;pending=upload=null;previousPage=-1
  if(k==='security'){go(0);return}
  if(paths.includes(k))unit=current(k)
  render()
 }
 // Technical line drawings of the three subject areas.
 function cover(k){
  let shape=''
  if(k==='core1'){
   shape=`<rect x="42" y="16" width="128" height="78" rx="5"/><rect x="48" y="22" width="116" height="62" rx="1"/>
   <path d="M95 95l-3 14h28l-3 -14M82 110h47M57 63h17l7 -17 11 29 12 -41 10 29h46" />
   <rect x="183" y="20" width="36" height="90" rx="3"/><path d="M189 30h24m-24 6h24m-24 6h24M189 88h24m-24 5h24m-24 5h24"/><circle cx="201" cy="62" r="5"/>
   <path d="M35 121h139l-6 -6H42z"/><path d="M224 116v5h-33" stroke-dasharray="3 5"/>`
  }else if(k==='net'){
   const nodes=[[49,65],[96,24],[96,106],[160,24],[160,106],[207,65]]
   shape=`<path d="M49 65L96 24H160L207 65 160 106H96Z"/>
   <path d="M49 65H207M96 24L160 106M96 106L160 24" stroke-dasharray="4 4"/>
   <circle cx="128" cy="65" r="21" fill="var(--panel)"/><path d="M116 65h24m-4 -4 4 4 -4 4M128 77V53l-4 4m4 -4 4 4"/>
   ${nodes.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="var(--panel)"/><circle cx="${x}" cy="${y}" r="2.5" fill="currentColor"/>`).join('')}`
  }else{
   shape=`<circle cx="128" cy="46" r="39"/><circle cx="101" cy="89" r="39"/><circle cx="155" cy="89" r="39"/>
   <g fill="currentColor" stroke="none" text-anchor="middle" font-family="Newsreader,Georgia,serif" font-size="22"><text x="128" y="41">C</text><text x="88" y="102">I</text><text x="168" y="102">A</text></g>`
  }
  return `<svg class="certCover" viewBox="0 0 256 136" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.4">${shape}</svg>`
 }
 function hasWork(r){
  return r.desk?.some(x=>x.stage||x.best!==null)||r.exam||r.draft||r.parts?.some(Boolean)||r.first.some(Boolean)||r.notes.some(Boolean)||r.level.some(Boolean)||Object.keys(r.videoAnswers||{}).length>0||Object.keys(r.videoBest||{}).length>0
 }
 const trackReminder=k=>reminder(k,hasWork(records[k]),catalog[k][2])
 const runningExam=k=>records[k].exam&&!coreExam.done(records[k].exam)
 const timerLabel=k=>'A+ '+catalog[k][1]+' · '+(runningExam(k)?'Resume exam':'Review exam results')
 const coreLabel=k=>catalog[k][1]+' · '+catalog[k][2]+(runningExam(k)?' · Timer running':inProgress(records[k].draft)?' · In progress':'')
 function launch(){
  const cards=[
   ['core1','220-1201 / 220-1202','Hardware, operating systems and support troubleshooting.',count('core1')+count('core2'),9],
   ['net','N10-009','Addressing, routing and troubleshooting network faults.',count('net'),5],
   ['security','SY0-801','Security concepts, guided investigations and SOC projects.',total(),60]]
  return `<div class="launchZone"><div class="courseIntro"><h1 tabindex="-1">What are you studying?</h1>
  <p>Choose a certification. Each keeps its own progress.</p></div>
  ${cores.filter(runningExam).map(k=>button('returnExam:'+k,timerLabel(k),'noteLink')).join('')}
  ${guideBanner(!securityWork()&&!paths.some(k=>hasWork(records[k])))}${reminder('security',securityWork(),'CompTIA Security+')}${paths.map(trackReminder).join('')}<div class="certBooks">${cards.map(([id,code,blurb,n,max])=>{
   const target=id==='core1'&&((count('core1')===5&&count('core2')<4)||(!inProgress(records.core1.draft)&&inProgress(records.core2.draft)))?'core2':id
   const label=catalog[id][0],live=id==='security'?S.engine.exam&&!S.engine.exam.submitted||S.engine.final:id==='net'?inProgress(records.net.draft):inProgress(records.core1.draft)||inProgress(records.core2.draft)
   return button('pick:'+target,`${cover(id)}<span class="certName">${label}</span>
    <span class="certCode">${code}</span><span class="certDesc">${blurb}</span>
    <span class="certEnd"><span>${n} of ${max} ${id==='security'?'lessons':'units'}${live?' · In progress':''}</span>${I('ArrowRight',19)}</span>`,'certBook','Open '+label+', '+n+' of '+max+' complete')
  }).join('')}</div>
  <div class="courseBottom">${labLink()}<span>CompTIA A+ includes Core 1 and Core 2. You can start with either.</span>
   ${S.engine.exam&&!S.engine.exam.submitted?button('pick:security','CompTIA Security+ exam running · Return','noteLink'):''}</div>${guideTipLine()}</div>`
 }
 function frame(){
  return `<div class="certToolbar">
   ${mode==='choose'?'<div class="courseBrand">'+logo+'Driftdeck</div>':back('pick:choose','Certifications')}
   <div class="ddEnd">${mode==='choose'?B('signal',I('Radar',17)+'<span>Investigation lab</span>','signalEntry','Open investigation lab','title="Open the 14-case investigation queue"'):''}${B('helpGuide',I('CircleHelp',18),'ddTool','Guide and tips','title="Guide and tips (?)"')}${button('prefs',I('Settings',18),'ddTool','Settings and backups','title="Settings and backups"')}<span class="ddScreen">${screens45()}</span></div></div>`
 }
 const inProgress=inProgressDraft
 const grade=x=>x.picks.filter(i=>i===0).length
 // Level is the highest required step earned in each unit. A second attempt
 // can change a quiz score, but cannot add a step or undo a passed unit.
 function coreProgress(k){
  const r=records[k],n=r.level.length
  const checkpoints=r.level.reduce((sum,l)=>sum+Math.min(l,3),0)
  const repairs=r.level.filter(l=>l>=4).length,passed=count(k)
  const earned=checkpoints+repairs+passed,required=n*5
  const videos=topicVideoData.videos[k],answered=videos.filter(v=>videoBest(v)!==undefined).length
  const stat=(label,value,limit)=>`<div><dt>${label}</dt><dd>${value}<span> / ${limit}</span></dd></div>`
  const label=catalog[k][1]+' progress',percent=Math.round(earned*100/required)
  return `<section class="apProgress" aria-labelledby="apHeading">
    <div class="apMeasure"><div><h2 id="apHeading">${label}</h2><p>${earned} of ${required} required steps</p></div>
    <strong>${percent}%</strong></div>
    <progress max="${required}" value="${earned}" aria-label="${label}" aria-valuetext="${percent}% complete"></progress>
    <dl>${stat('Checkpoints',checkpoints,3*n)}${stat('Repairs',repairs,n)}${stat('Units passed',passed,n)}${stat('Video quizzes',answered,videos.length)}</dl>
    <details><summary>How progress works</summary><p>Each unit has five steps. Answer three checkpoints, verify one repair and score at least 4 out of 5 on the unit quiz. Practice and optional video quizzes do not change this percentage. Each completed video quiz counts once, whatever the score.</p></details>
   </section>`
 }
 // Two consecutive rows in each domain belong to different forms.
 function examForm(x){
  const first=x?.ids?.[0]
  return first>=10000?1+first%2:0
 }
 function reservedGroups(k,form){
  const groups=units(k).map(()=>[])
  reservedData[k].forEach((q,i)=>{if(i%2===form-1)groups[parseInt(q[0])-1].push(10000+i)})
  return groups
 }
 function examItem(id){
  if(id<10000)return getItem(id)
  const row=reservedData[mode][id-10000]
  return Object.assign(row.slice(1),{reviewId:row.reviewId,review:row.review})
 }
 function examOwner(id){
  return id>=10000?parseInt(reservedData[mode][id-10000][0])-1:owner(mode,id)
 }
 function examGroups(k){
  const offset=units(k).length*5
  const ids=Array.from({length:offset},(_,i)=>i).concat(extras(k).map((_,i)=>i+3*offset))
  return units(k).map((_,i)=>ids.filter(id=>owner(k,id)===i))
 }
 let examTicker
 function examView(){
  const x=records[mode].exam
  const body=coreExam.done(x)?coreExam.results(x,catalog[mode][2],units(mode),examOwner,examItem):coreExam.page(x,examItem)
  return '<div class="coursePage quizFolder apExam">'+crumb()+body+'</div>'
 }
 function watchExam(){
  clearInterval(examTicker)
  if(screen==='overview'&&(mode==='choose'||cores.includes(mode))){
   const watching=mode,active=new Set(cores.filter(runningExam))
   if(!active.size)return
   examTicker=setInterval(()=>{
    if(screen!=='overview'||mode!==watching){clearInterval(examTicker);return}
    if(modal.open)return
    const expired=[...active].filter(k=>!runningExam(k))
    if(!expired.length)return
    for(const k of expired){
     active.delete(k)
     const picker=main.querySelector('[data-act="course-returnExam:'+k+'"]')
     if(picker)picker.textContent=timerLabel(k)
     const tab=main.querySelector('.coreTabs [data-act="course-pick:'+k+'"]')
     if(tab)tab.textContent=coreLabel(k)
    }
    if(!active.size)clearInterval(examTicker)
    if(expired.includes(mode)){
     // Recompute history and readiness without losing the learner's place.
     const panels=['.apProgress details','.examHistory','.apEvidence']
     const open=panels.filter(sel=>main.querySelector(sel)?.open)
     const focus=document.activeElement,action=focus.dataset.act
     const summary=panels.find(sel=>main.querySelector(sel+' summary')===focus)
     const target=action?'[data-act="'+CSS.escape(action)+'"]':summary?summary+' summary':'h1'
     const restoreFocus=main.contains(focus)
     main.querySelector('.apOverview').outerHTML=overview()
     for(const sel of open)main.querySelector(sel).open=true
     if(restoreFocus)(main.querySelector(target)||main.querySelector('h1')).focus()
    }
    announceStudy(expired.map(k=>catalog[k][1]).join(' and ')+'. Time expired. Your exam results are ready.')
   },1000)
   return
  }
  if(screen!=='exam'||!$('#apClock'))return
  const x=records[mode].exam
  let last=coreExam.left(x)
  examTicker=setInterval(()=>{
   const clock=$('#apClock')
   if(!clock||screen!=='exam'||records[mode]?.exam!==x){clearInterval(examTicker);return}
   const seconds=coreExam.left(x)
   if(!seconds){
    clearInterval(examTicker)
    if(modal.open&&modal.querySelector('[data-act^="course-exam"]'))modal.close()
    render(!modal.open);announceStudy('Time expired. Your exam results are ready.')
    return
   }
   if(seconds!==last){
    clock.textContent=coreExam.time(seconds)
    for(const n of [600,300,60,10])if(last>n&&seconds<=n)announceStudy((n===60?'1 minute':n>=60?n/60+' minutes':n+' seconds')+' remaining')
    last=seconds
   }
  },500)
 }
 function examAction(action,i){
  if(!cores.includes(mode))return
  const r=records[mode],x=r.exam,code=catalog[mode][2]
  if(action==='examOpen'){
   if(!x)return coreExam.intro(code,false)
   screen='exam';return paint()
  }
  if(action==='examStart'&&(!x||coreExam.done(x))){
   const prior=r.attempts
   if(x)r.attempts=[...prior,[examForm(x),x.answers.filter(a=>a===0).length]].slice(-500)
   const form=examForm(x)===1?2:1
   r.exam=coreExam.create(reservedGroups(mode,form),examWeights[mode])
   if(!savePath()){
    r.exam=x;r.attempts=prior
    return show('Exam could not start','<p>Check storage and other open windows. Your previous work is unchanged.</p>',code)
   }
   screen='exam';return paint()
  }
  if(screen!=='exam'||!x)return
  if(coreExam.done(x)){
   if(action==='examAgain')return coreExam.intro(code,true)
   if(action==='examRead'&&num(i,x.ids.length-1)){
    const id=x.ids[i],j=examOwner(id),mod=units(mode)[j]
    const objective=id>=10000?reservedData[mode][id-10000][0]:extras(mode)[id-15*units(mode).length]?.objective
    const topic=mod.guide.find(g=>g[0]===objective)
    const info=topic?guideBody(topic[2]):mod.ideas.map(g=>'<h3>'+escapeText(g[0])+'</h3><p>'+escapeText(g[1])+'</p>').join('')
    return show(topic?escapeText(topic[0]+' · '+topic[1]):escapeText(mod.name),info+B('close','Back to results','secondary'),code)
   }
   return paint()
  }
  if(action==='examList')return coreExam.list(x,code)
  if(action==='examSubmit')return coreExam.confirm(x,code)
  const pos=x.pos
  if(action==='examJump'&&num(i,x.ids.length-1))x.pos=i
  else if(action==='examFlag')x.flags[pos]=!x.flags[pos]
  else if(action==='examPick'&&num(i,3))x.answers[pos]=x.order[pos][i]
  else if(action==='examFinish')x.submitted=true
  else return
  if(!savePath()&&action==='examFinish'){
   x.submitted=false
   $('#apSubmitError').textContent='Could not save your submission. Check storage and other windows, then try again. The timer is still running.'
   return
  }
  if(action==='examJump'||action==='examFinish')return paint()
  render(false)
  main.querySelector('[data-act="course-'+action+(action==='examPick'?':'+i:'')+'"]')?.focus({preventScroll:true})
 }
 function examHistory(r){
  const x=r.exam
  const rows=[...r.attempts]
  if(x&&coreExam.done(x))rows.push([examForm(x),x.answers.filter(a=>a===0).length])
  if(!rows.length)return ''
  const names=['Earlier practice','Form A','Form B']
  const labels=rows.map(([f,n],j)=>'<li>'+names[f]+' · '+n+'/90 · '+Math.round(100*n/90)+'%'+(f?(rows.slice(0,j).some(a=>a[0]===f)?' · Repeat':r.attempts.length===500?' · Earliest saved':' · First attempt'):'')+'</li>')
  return '<details class="examHistory"><summary>Exam history · '+rows.length+'</summary><ol>'+labels.reverse().join('')+'</ol></details>'
 }
 function corePractice(r,total,correct,miss,weakest,list){
  const videos=Object.values(r.videoAnswers)
  const videoMisses=videos.filter(pair=>pair[1]<0).length
  const score=(text,n)=>`<div><dt>${text}</dt><dd>${n} of ${total}</dd></div>`
  return `<section class="apPractice" aria-labelledby="apPracticeTitle"><h2 id="apPracticeTitle">Practice</h2>
    ${total?`<dl>${score('First try',r.first.filter(v=>v===1).length)}${score('Latest answer',correct)}</dl>
     <p>Correct answers on practice and unit quizzes. Each question counts once.${total<5?' Small sample.':''}</p>`:
     '<p>Try a topic to see your first and latest practice scores here.</p>'}
    ${videos.length?'<p>Video questions · '+(videos.length-videoMisses)+' of '+videos.length+' correct on last try · '+videoMisses+' to review'+(videos.length<5?' · Small sample':'')+'</p>':''}
    ${reviewLine(r)}<div class="courseActions">
     ${weakest<0?'':button('weak:'+weakest,'Practice my weakest domain','secondary','Practice my weakest domain · '+list[weakest].name)}
     ${inProgress(r.draft)||!r.level.every(l=>l===5)?button('mixed','Mixed quiz · 10','secondary'):''}
     ${miss+videoMisses?button('missed','Retry missed · '+(miss+videoMisses),'noteLink'):''}
    ${button('advanced','Select two and ordering','noteLink')}</div>${coreExam.entry(r.exam)}${examHistory(r)}</section>`
 }
 function readiness(r,groups,latest,list,weakest){
  const x=r.exam,attempts=[...r.attempts],recent=r.recent||[]
  if(x&&coreExam.done(x))attempts.push([examForm(x),x.answers.filter(a=>a===0).length])
  const independent=r.desk.map(t=>t.independent).filter(v=>v!==null)
  const pct=(n,d)=>Math.round(100*n/d)+'%'
  const scores=groups.map(ids=>ids.map(id=>latest[id]).filter(Boolean))
  const percentages=scores.filter(a=>a.length>=5).map(a=>Math.round(100*a.filter(v=>v===1).length/a.length))
  const complete=percentages.length===list.length
  const first=attempts.length>=500?[]:[1,2].map(f=>attempts.find(a=>a[0]===f)).filter(Boolean)
  return `<details class="apEvidence"><summary>Readiness evidence</summary>
   <p>Recent first tries · ${recent.length<5?'Not enough data':pct(recent.filter(n=>n===1).length,recent.length)} (${recent.length} of the last 20 new responses recorded)</p>
   <p>Domain range · ${complete?Math.min(...percentages)+'–'+Math.max(...percentages)+'%':'Not enough data · answer five questions in each domain'}. Latest answers, including video practice.</p>
   ${weakest<0?'':'<p>Lowest sampled domain · '+list[weakest].name+'</p>'}
   <p>Independent mode (hints allowed) · ${independent.length} of ${r.desk.length}${independent.length?' · average best score '+pct(independent.reduce((a,b)=>a+b,0),100*independent.length):''}</p>
   <p>First sitting per form · ${first.length?first.map(([f,n])=>'Form '+(f===1?'A':'B')+' '+pct(n,90)).join(' · '):'Not enough data'}. Repeat scores stay in exam history.</p>
   <p>Use these alongside completed steps. They cannot predict an exam result.</p></details>`
 }
 function overview(){
  const [name,part,code]=catalog[mode],r=records[mode],list=units(mode),i=current(mode),u=list[i],n=count(mode),x=r.draft
  const total=r.last.filter(Boolean).length,correct=r.last.filter(a=>a===1).length,miss=total-correct
  const groups=list.map((_,j)=>r.last.flatMap((v,id)=>owner(mode,id)===j?[id]:[]))
  const latest={...r.last}
  for(const [id,pair] of Object.entries(r.videoAnswers||{})){
   groups[owner(mode,id)].push(id)
   latest[id]=pair[1]
  }
  const weakest=weakestGroup(groups,latest)
  const status=r.level[i],heading=inProgress(x)?'Continue your quiz':n===list.length?'Review '+part:u.name
  const ap=mode==='core1'||mode==='core2'
  const timed=ap&&r.exam&&!coreExam.done(r.exam)
  const noteUnit=ap&&inProgress(x)?owner(mode,x.ids[x.pos]):i
  const context=ap?(inProgress(x)?part+' · In progress':n===list.length?part+' complete':part+' · Unit '+(i+1)+' of '+list.length):n+' of '+list.length+' units complete'
  return `<div class="coursePage${ap?' apOverview':''}">
   <div class="courseTop"><div>${ap?`<h1 tabindex="-1">${name}</h1><div class="courseMeta">${(count('core1')+count('core2'))+' of '+(units('core1').length+units('core2').length)} units passed across both cores</div>`:`<div class="courseMeta"><span class="objective">${code}</span></div><h1 tabindex="-1">${name}</h1>`}</div>
   ${mode==='net'?'':'<div class="coreTabs" role="group" aria-label="Choose a CompTIA A+ exam">'+cores.map(k=>button('pick:'+k,coreLabel(k),'','','aria-pressed="'+(mode===k)+'"')).join('')+'</div>'}</div>
   ${trackReminder(mode)}<div class="courseColumns">
   <section class="courseNext"><span class="courseMeta">${timed?part+' · Timer running':context}</span><h2>${timed?'Continue practice exam':heading}</h2>
    <p>${timed?r.exam.answers.filter(v=>v!==null).length+' of 90 answered. The clock continues while away.':inProgress(x)?'Question '+(x.pos+1)+' of '+x.ids.length+' · '+quizName(x):n===list.length?'All unit quizzes passed. Try a mixed set to check recall.':status===0?u.goal:status<3?'Continue with '+u.ideas[status][0]:status===3?'Complete the support ticket and verify the repair.':'Take the five-question unit quiz.'}</p>
    <div class="courseActions">${ap&&!timed&&!inProgress(x)&&status<3?'<p>Next checkpoint · allow 5–8 minutes, plus optional videos</p>':''}
    ${timed?button('examOpen','Resume exam','primary'):inProgress(x)?button('resume','Resume quiz','primary'):n===list.length?button('mixed','Start mixed practice','primary'):button('unit:'+i,status?'Continue unit':'Start unit','primary')}
    ${button('notes:'+noteUnit,'Notes','noteLink')}</div></section>
   ${ap?coreProgress(mode):`<section class="coursePractice"><h2>Practice</h2>
   <p>${total?correct+' of '+total+' correct on the latest attempt · '+r.first.filter(v=>v===1).length+' of '+total+' on the first.'+(total<5?' Small sample.':''):'Start a short quiz on any topic. Practice does not affect unit locks.'}</p>
   <div class="courseActions">${weakest<0?'':button('domain:'+weakest,'Practice my weakest domain','secondary','Practice my weakest domain · '+list[weakest].name)}${button('mixed','Mixed quiz · 10','secondary')}${button('missed','Retry missed · '+miss,'noteLink','',miss?'':'disabled')}</div></section>`}
   </div>
   <div class="studyLayout"><div class="studyUnits">
   <div class="courseTop courseIndex"><h2>Study plan</h2><div class="courseActions">${ap?button('desk','Help desk','noteLink')+button('find','Search A+','noteLink')+button('reports','Question reports','noteLink'):''}${button('guide','Study guide','secondary')}${button('prefs','Save or restore progress','noteLink')}</div></div>
   <div class="courseList">${list.map((mod,j)=>{
    const lvl=r.level[j],allowed=openUnit(j)
    const meta=lvl===5?'Passed · '+r.best[j]+'/5':!allowed?'After unit '+j:lvl===4?'Quiz ready':lvl===3?'Lab ready':lvl?lvl+' of 3 checkpoints':'Start'
    return `<div class="unitRow">${button('unit:'+j,'<span class="unitNum">'+(lvl===5?I('Check',16):j+1)+'</span><span>'+mod.name+'<span class="trackSample">'+examWeights[mode][j]+'% of exam · '+mod.guide.length+' topics · '+evidenceScore(groups[j],latest).text+'</span></span><small>'+meta+'</small>','unitName',mod.name+' · '+meta+' · '+evidenceScore(groups[j],latest).text)}
    ${button('domain:'+j,'Practice '+I('ArrowUpRight',15),'unitQuiz','Practice '+mod.name)}</div>`
   }).join('')}</div>
   </div>
   ${ap?'<div>'+corePractice(r,total,correct,miss,weakest,list)+readiness(r,groups,latest,list,weakest)+'</div>':''}
   </div>
   <p class="courseFine">Original practice · ${list.length*5+extras(mode).length} practice questions and ${list.length*10} reserved final questions. Missed questions can be reviewed after answering. These units do not predict an exam score.</p>
   </div>`
 }
 function startUnit(i,j){
  if(!openUnit(i))return show('Finish unit '+i+' first','<p>Pass its quiz with at least four correct answers to unlock this unit. You can already practice these questions.</p><div class="courseActions">'+button('unit:'+current(mode),'Open current unit','primary')+button('domain:'+i,'Practice this topic','secondary')+'</div>',catalog[mode][0])
  unit=i
  const progress=records[mode].level[i]
  if(j!==undefined&&j>progress)return toast('Complete the current checkpoint first.')
  step=j??(progress===5?0:progress)
  screen=step===3&&records[mode].runs[unit]?'bench':'unit';reply=null;permutation=shuffle([0,1,2]);matchOrder=shuffle([0,1,2]);paint()
 }
 const quizName=x=>({weak:'Targeted practice · '+units(mode)[x.unit].name,cases:units(mode)[x.unit]?.name+' · Objectives',mixed:'Mixed quiz',spaced:'Spaced review',missed:'Review missed questions',domain:units(mode)[x.unit].name,final:'Unit quiz · '+units(mode)[x.unit].name})[x.type]
 const crumb=()=>`<div class="courseTrail">${back('home',catalog[mode][0]+(mode==='net'?'':' · '+catalog[mode][1]))}<span class="objective">${catalog[mode][2]}</span></div>`
 function lessonSteps(mod){
  const level=records[mode].level[unit]
  const labels=[...mod.ideas.map(q=>q[0]),'Lab & simulation','Unit quiz']
  return labels.map((text,j)=>button('step:'+j,'<span>'+(j<level?I('Check',15):j+1)+'</span>'+text,'','',j>level?'disabled':step===j?'aria-current="step"':'')).join('')
 }
 function checkpoint(mod){
  const [name,,,,actions,reason]=mod.ideas[step]
  const explain=actions?escapeText(reason):name+' fits this situation.'
  const hint=reply===null?'':actions?'Incorrect. '+explain:'Review '+mod.ideas[reply][0]+'. '+mod.ideas[reply][1].split('. ')[0]+'.'
  return `<div class="courseChoices">${permutation.map(n=>button('check:'+n,escapeText(actions?actions[n]:mod.ideas[n][0]),'answer'+(reply===n?' chosen':''),'',reply===step?'disabled':'')).join('')}</div>
   <div class="courseFeedback" role="status">${reply===null?'':reply===step?'Correct. '+explain:hint+' Try again.'}</div>
   ${reply===step?button('step:'+(step+1),step===2?'Open lab':'Next checkpoint','primary'):''}`
 }
 function lesson(){
  const mod=units(mode)[unit]
  let body=''
  if(step<3){
   const [name,info,prompt]=mod.ideas[step]
   const [caption,...sequence]=mod.examples[step]
   const diagram=`<figure class="lessonFigure"><figcaption>${caption}</figcaption><ol>${sequence.map((text,i)=>'<li>'+(i?I('ChevronRight',16):'')+'<span>'+text+'</span></li>').join('')}</ol></figure>`
   const intro=step===0&&unit===0&&cores.includes(mode)
   const route=intro?'<p class="courseRoute">Answer the required question at the end of each of the three checkpoints. Then complete the support simulation and score at least 4 of 5 on the unit quiz to unlock the next unit. Videos, recall questions and extra labs are optional.</p>':''
   const service=intro&&mode==='core1'?'<p>Before opening a laptop, guard against static electricity. A small electric discharge can damage parts. The digitizer is the sensor that detects touch on a screen.</p>':''
   const label=cores.includes(mode)?'<h2 class="courseRequired">Required question · Checkpoint '+(step+1)+'</h2>':''
   body=`<p class="courseMeta">Checkpoint ${step+1} of 3</p><h1 tabindex="-1">${name}</h1>${route}${step===0?workedSteps.foundations(mode,unit+1):''}<p class="courseReading">${escapeText(info)}</p>${diagram}${service}${guideRows(mod,step)}${label}<h3>${escapeText(prompt)}</h3>
   <div id="unitCheck">${checkpoint(mod)}</div>${apTools.report(mod.ideas[step])}`
  }else if(step===3){
   body=`<p class="courseMeta">Optional matching practice</p><h1 tabindex="-1">${mod.name}</h1><p>Matching is optional. To unlock the unit quiz, complete the support simulation. The advanced lab is extra practice.</p><div class="courseActions">${button('skipMatch','Start simulation','primary')}${labLink(Repair.ids[unitId(mode,unit)],'Advanced lab')}</div><p></p>
   ${matchOrder.map(id=>`<label class="ticketSelect">${escapeText(mod.ideas[id][3])}<select data-match-unit="${id}"><option value="">Choose a concept</option>${permutation.map(j=>'<option value="'+j+'">'+mod.ideas[j][0]+'</option>').join('')}</select></label>${apTools.report(mod.ideas[id].match)}`).join('')}
   <div class="courseFeedback" role="status" id="unitFeedback"></div><div id="unitSubmit">${button('lab','Check matches','secondary')}</div>`
  }else{
   body=`<p class="courseMeta">Unit quiz</p><h1 tabindex="-1">${mod.name}</h1><p class="courseReading">Answer five questions. Four correct answers complete the unit. Your attempt is saved as you go. A direct retry switches to a different five-question set.</p>${button('final:'+unit,'Start quiz','primary')}`
  }
  return `<div class="coursePage">${crumb()}<div class="unitLayout">
   <aside><h2>${mod.name}</h2><div class="courseSteps">${lessonSteps(mod)}</div>${button('cases:'+unit,mode==='net'?'Practice objectives':'Practice more questions','noteLink')}${button('notes:'+unit,'Unit notes','noteLink')}</aside>
   <article class="courseArticle">${body}</article>
  </div></div>`
 }

 function makeQuiz(type,i=0,replace=false){
  const r=records[mode]
  if(type==='final'&&r.level[i]<4)return
  if(!replace&&inProgress(r.draft)){
   const current=r.draft
   if(current.type===type&&current.unit===i){screen='quiz';paint();return}
   pending=[type,i]
   return show('Keep your current quiz?',`<p>You have a saved attempt in ${quizName(current)}. Starting another quiz in this exam replaces it. Your scores and completed units stay saved.</p><div class="courseActions">${button('resume','Resume saved quiz','primary')}${button('replace','Start new quiz','secondary')}</div>`,catalog[mode][0])
  }
  const offset=r.level.length*5
  let ids=r.last.map((_,j)=>j).filter(j=>{
   if(type==='missed')return true
   if(type==='cases')return j>=3*offset&&owner(mode,j)===i
   if(type==='final')return j>=offset&&j<3*offset
   return j<offset||(type==='mixed'&&j>=3*offset)
  })
  if(type==='domain'||type==='final')ids=ids.filter(j=>Math.floor((j%offset)/5)===i)
  if(type==='final'){
   // Hold both forms out of practice. A direct retake uses the opposite form.
   const prior=r.draft
   const second=prior?.type==='final'&&prior.unit===i?prior.ids[0]<2*offset:
    ids.filter(j=>j<2*offset&&r.last[j]).length>ids.filter(j=>j>=2*offset&&r.last[j]).length
   ids=ids.filter(j=>(j>=2*offset)===second)
  }
  if(type==='missed')ids=ids.filter(j=>r.last[j]<0)
  // Keep the familiar five introductory items on a first visit. Subsequent
  // topic sets revisit one miss and rotate in unseen questions from that unit.
  const rotate=type==='domain'&&mode!=='net'&&ids.every(id=>r.last[id])
  if(type==='weak'||rotate)ids=ids.concat(r.last.flatMap((_,j)=>j>=3*offset?[j]:[])).filter(j=>owner(mode,j)===i)
  if(type==='weak'||type==='missed'){
   for(const [id,pair] of Object.entries(r.videoAnswers||{})){
    if(pair[1]<0&&(type==='missed'||owner(mode,id)===i))ids.push(id)
   }
  }
  if(type==='spaced')ids=dueIds(r)
  if(!ids.length)return toast(type==='spaced'?'No review is due yet.':'There are no missed questions.')
  if(type!=='spaced')ids=shuffle(ids)
  if(type==='mixed'||type==='cases')ids.sort((a,b)=>Number(!!r.last[a])-Number(!!r.last[b]))
  if(type==='spaced'||(type==='mixed'&&cores.includes(mode)))ids=interleave(ids)
  if(type==='weak'){
   const rank=id=>videoItems.has(id)?0:r.last[id]<0?1:r.last[id]?3:2
   ids.sort((a,b)=>rank(a)-rank(b))
  }
  if(rotate){
   const retry=ids.find(id=>r.last[id]<0)
   const rank=id=>id===retry?0:!r.last[id]?1:2
   ids.sort((a,b)=>rank(a)-rank(b))
  }
  ids=ids.slice(0,type==='domain'?5:10)
  r.draft={ids,type,unit:i,picks:[],order:ids.map(choiceOrder),pos:0}
  savePath();screen='quiz';paint()
 }
 function getItem(id){
  if(videoItems.has(id))return videoItems.get(id).item
  const list=units(mode),offset=list.length*5
  if(id>=3*offset)return extras(mode)[id-3*offset].item
  return list[Math.floor((id%offset)/5)][id<offset?'questions':id<2*offset?'finals':'alternate'][id%5]
 }
 function quizPage(){
  const r=records[mode],x=r.draft
  if(!x)return overview()
  const title=quizName(x),len=x.ids.length
  let body
  if(x.pos===len){
   const score=grade(x),passed=score>=4,nextIndex=x.unit+1
   const next=x.type==='final'&&passed&&nextIndex<r.level.length
   body=`<div class="courseMeta">${title}</div><h1 tabindex="-1">${score} of ${len} correct</h1>
    <p>${x.type==='final'?passed?'Unit complete.':'Review the explanations, then retry. You need four correct answers.':'Practice result. Your study plan has not changed.'}</p>
    ${reviewLine(r,true)}
    <div class="courseActions">${next?button('unit:'+nextIndex,'Next unit','primary'):button('home','Study plan','primary')}
    ${button('repeat','Retry quiz','secondary')}</div>
    <h2>Review answers</h2>${x.ids.map((id,j)=>{
     const q=getItem(id),a=x.picks[j]
     return `<details class="unitReview"><summary>${a===0?'Correct':'Review'} · ${escapeText(q[0])}</summary><p>Your answer · ${escapeText(q[1+a])}</p><p>Correct answer · ${escapeText(q[1])}</p><p>${escapeText(q.at(-1))}</p>${apTools.report(q)}</details>`
    }).join('')}`
  }else{
   const id=x.ids[x.pos],q=getItem(id),chosen=x.picks[x.pos],answered=chosen!==undefined
   const ref=typeof id==='number'&&id>=15*r.level.length?extras(mode)[id-15*r.level.length]?.objective:null
   const reading=ref&&cores.includes(mode)&&answered?button('practiceReading:'+id,'Review lesson '+ref,'noteLink'):''
   body=`<p class="courseMeta">${title}${videoItems.has(id)?' · Video · '+escapeText(videoItems.get(id).title):''} · Question ${x.pos+1} of ${len}</p>
   <h1 class="questionTitle" tabindex="-1">${escapeText(q[0])}</h1>
   ${x.type==='spaced'&&!answered&&r.review[id]?.[1]===0?'<p>Before choosing, recall the rule and the clue that makes it apply. Then rule out the closest alternative.</p>':''}
   <div class="courseChoices">${x.order[x.pos].map((j,n)=>button('answer:'+(mode==='net'?j:n),'<span class="letter">'+String.fromCharCode(n+65)+'</span><span>'+escapeText(q[j+1])+(answered?(j===0?' · Correct':j===chosen?' · Your choice':''):'')+'</span>','answer'+(answered&&j===chosen?' chosen':''),'',answered?'disabled':'')).join('')}</div>
   ${answered?'<div class="courseFeedback" role="status"><strong>'+(chosen===0?'Correct. ':'Incorrect. Review this. ')+'</strong>'+escapeText(q.at(-1))+'</div>'+button('next',x.pos+1===len?'View results':'Next question','primary'):''}${reading}${apTools.report(q)}`
  }
  return `<div class="coursePage quizFolder">${crumb()}<article class="courseArticle">${body}</article></div>`
 }
 function noteRecovery(){
  return button('retryNote','Retry save','secondary')+button('backup','Save backup','secondary')
 }
 function saveNote(){
  const ok=savePath()
  $('#noteStatus').textContent=ok?'Saved on this device.':warnings[mode]
  $('#noteRecovery').innerHTML=ok?'':noteRecovery()
  if(!ok&&!main.querySelector(':scope > .alert44')){
   const warning=document.createElement('p')
   warning.className='alert44';warning.setAttribute('role','alert')
   warning.textContent=warnings[mode];main.prepend(warning)
  }
 }
 function notes(i){
  show(units(mode)[i].name,`<label class="field">Unit notes<textarea maxlength="4000" id="unitNote" data-unit-note="${i}" spellcheck="false" placeholder="Which clues helped you decide?">${escapeText(records[mode].notes[i])}</textarea></label><p>Use fictional information.</p><p id="noteStatus" role="status">${warnings[mode]||''}</p><div id="noteRecovery">${warnings[mode]?noteRecovery():''}</div>${B('close','Done','primary')}`,catalog[mode][2])
 }
 function preferences(){
  const k=mode
  const label=k==='choose'?'Display settings':'Settings · '+catalog[k][2]
  const toggles=[['large','Larger text'],['contrast','Higher contrast'],['reduce','Reduce motion']].map(([pref,name])=>`<label class="toggle">${name}<input type="checkbox" data-pref="${pref}" ${(pref==='reduce'?S.engine.reduce:S[pref])?'checked':''}></label>`).join('')
  const buttons=k==='choose'?'<p>Choose a certificate to open its backup controls. Display preferences are shared across tracks.</p>':`<h3>${k==='net'?'Exam backup':'CompTIA A+ backup'}</h3>
  <p>${k==='net'?'Save this exam’s notes, progress, simulator state, practice results and current quiz.':'One file saves Core 1 and Core 2, including notes, progress, repair tickets, video scores, question history, quiz drafts and timed exams. You can also restore an older file in its matching core.'} Backups are plain text. Keep them private.</p>
  <div class="courseActions">${k==='net'?button('backup','Save backup','primary'):button('both','Save both cores','primary')}${button('upload','Restore','secondary')}
   ${k==='net'?'':button('backup','Save '+catalog[k][1]+' only','noteLink')}${button('reset','Reset exam','noteLink')}</div>
  <input id="courseImport" type="file" accept=".json" hidden><p role="status" id="courseMessage"></p>`
  show(label,toggles+buttons+aboutDriftdeck,'Driftdeck')
 }
 function exportBoth(){
  // Do not advertise a fallback blank profile or another tab's stale data
  // as a complete backup. Keep single-core recovery available in Settings.
  for(const k of cores){
   try{
    if(blocked[k]||localStorage.getItem(storeKey(k))!==saved[k])throw Error()
    if(migrateVideo[k])topicVideos.prepareLegacy(k,records[k].videoBest,true)
   }catch{
    const message=catalog[k][1]+' changed elsewhere or could not be read. No combined backup was created. Save each open core separately before reloading.'
    if($('#courseMessage'))$('#courseMessage').textContent=message
    else toast(message)
    return
   }
  }
  const {core1,core2}=records
  download('Driftdeck-Aplus.json',JSON.stringify({format:'Driftdeck-Aplus',version:1,core1,core2}))
  for(const k of cores)remindLater(k,7)
  if(!modal.open)render(false)
  toast('Both cores requested. Check that Driftdeck-Aplus.json was saved.')
 }
 function reviewBoth(file){
  exact(file,{format:0,version:0,core1:0,core2:0})
  if(file.version!==1)throw Error()
  for(const k of cores){
   if(!(file[k]?.version>=5))throw Error()
   validatePath(k,file[k])
  }
  upload={both:file}
  const counts=cores.map(k=>'<li>'+catalog[k][1]+' · '+file[k].level.filter(x=>x===5).length+' of '+units(k).length+' units passed</li>').join('')
  show('Restore both cores?',`<ul>${counts}</ul><p>This replaces both cores’ progress, notes, video answers, timed exams and quiz drafts on this device, even if this backup predates timed exams. Save your current work first if you need a copy.</p>
   <div class="courseActions">${button('prefs','Cancel','secondary')}${button('apply','Restore both cores','primary')}</div><p role="status" id="courseMessage"></p>`,'CompTIA A+')
 }
 // Keep the existing two storage keys. Check both snapshots first, and defer
 // in-memory replacement and legacy cleanup until both writes have succeeded.
 function restoreBoth(file){
  const written=[],raw={}
  try{
   for(const k of cores){
    if(localStorage.getItem(storeKey(k))!==saved[k])throw Error()
    raw[k]=JSON.stringify(file[k])
   }
   for(const k of cores){
    if(localStorage.getItem(storeKey(k))!==saved[k])throw Error()
    localStorage.setItem(storeKey(k),raw[k])
    written.push(k)
   }
  }catch{
   try{
    for(const k of written){
     if(localStorage.getItem(storeKey(k))!==raw[k])throw Error()
     if(saved[k]===null)localStorage.removeItem(storeKey(k))
     else localStorage.setItem(storeKey(k),saved[k])
    }
    $('#courseMessage').textContent='Restore cancelled. Check available storage and other open windows. Your current work is still here.'
   }catch{
    $('#courseMessage').textContent='Storage changed during restore. Save a backup of your current work before closing and check both cores.'
   }
   return
  }
  for(const k of cores){
   records[k]=file[k];saved[k]=raw[k];warnings[k]='';blocked[k]=migrateVideo[k]=false
   topicVideos.saved(k,true)
   backupDue(k,hasWork(file[k]))
  }
  upload=null;screen='overview';paint()
 }
 function reviewImport(obj,erase,keepVideo=false,keepAnswers=false){
  upload={obj,erase,keepVideo}
  const video=mode==='net'?'':(erase?'':' This replaces the current timed exam, if any.')+(keepVideo?' This older backup keeps your current video scores.':erase?' Video scores and the timed exam will also be cleared.':' This includes video scores.')
  show(erase?'Reset this exam?':'Restore this exam?',`<p>${erase?'This clears the selected exam’s notes, practice history and quiz draft.':'This file contains '+obj.level.filter(x=>x===5).length+' completed units. It will replace this exam’s saved data.'}${video}${keepAnswers?' Your current per-question video history stays on this device.':''} Other exams are unaffected.</p>
   <div class="courseActions">${button('prefs','Cancel','secondary')}${button('apply',erase?'Reset '+catalog[mode][2]:'Restore '+catalog[mode][2],'primary')}</div><p role="status" id="courseMessage"></p>`,catalog[mode][2])
 }
 document.addEventListener('change',async e=>{
  const el=e.target
  if(el.id!=='courseImport'||!el.files.length)return
  const k=mode,f=el.files[0];el.value=''
  try{
   if(!paths.includes(k)||f.size>(cores.includes(k)?400000:200000))throw Error()
   const parsed=JSON.parse(await f.text()),keepVideo=k!=='net'&&parsed.version<4
   if(mode!==k||!modal.open||!el.isConnected)return
   if(cores.includes(k)&&parsed.format==='Driftdeck-Aplus')return reviewBoth(parsed)
   const keepAnswers=cores.includes(k)&&parsed.version<5
   const obj=validatePath(k,parsed)
   if(keepAnswers)obj.videoAnswers={...records[k].videoAnswers}
   if(keepVideo)obj.videoBest={...records[k].videoBest}
   if(mode===k&&modal.open&&el.isConnected)reviewImport(obj,false,keepVideo,keepAnswers)
  }catch{if(el.isConnected&&$('#courseMessage'))$('#courseMessage').textContent='Invalid file or different exam. Your data is unchanged.'}
 })
 document.addEventListener('input',e=>{
  const el=e.target
  if(el.id==='unitNote'&&paths.includes(mode)){records[mode].notes[Number(el.dataset.unitNote)]=el.value;saveNote()}
 })
 function draw(focus){
  // Closing notes or settings doesn't navigate away from a playing lesson.
  if(!focus&&screen==='unit'&&main.querySelector('.tvFrame iframe'))return
  // Retire the previous checkpoint announcement without erasing timer or save notices.
  const previous=main.querySelector('#unitCheck .courseFeedback')?.textContent
  if(previous&&$('#studyStatus')?.textContent===previous)announceStudy('')
  // A new page must wait for a new Play gesture before loading a player.
  topicVideos.stopPlayback()
  document.body.dataset.path=mode
  $('header').innerHTML=frame()
  main.innerHTML=(warnings[mode]?'<p class="alert44" role="alert">'+warnings[mode]+'</p>':'')+(mode==='choose'?launch():screen==='bench'?'<div class="coursePage">'+crumb()+'<article class="courseArticle bench">'+bench()+'</article></div>':screen==='unit'?lesson():screen==='quiz'?quizPage():screen==='exam'?examView():overview())
  watchExam()
  if(focus){window.scrollTo(0,0);$('h1').focus({preventScroll:true})}
 }
 function paint(){
  if(modal.open)modal.close()
  render()
 }
 function checkMatches(){
  const els=[...main.querySelectorAll('[data-match-unit]')]
  if(els.length!==3)return
  const errors=els.filter(el=>el.value!==el.dataset.matchUnit)
  els.forEach(el=>el.setAttribute('aria-invalid',String(errors.includes(el))))
  if(errors.length){
   $('#unitFeedback').textContent=(3-errors.length)+' of 3 matched. Revisit the highlighted tickets and try again.'
   errors[0].focus();return
  }
  screen='bench';paint()
 }
 // Parts are optional reading positions within a checkpoint, never new gates.
 function lessonPages(mod,part){
  if(part===undefined||mode==='net')return []
  const codes=mod.guide.filter((g,j)=>Math.floor(j*3/mod.guide.length)===part).map(g=>g[0])
  const videos=topicVideoData.videos[mode].filter(v=>codes.includes(v.objective))
  const pages=[]
  for(let i=0;i<videos.length;i+=4){
   const page=new Map()
   for(const v of videos.slice(i,i+4)){
    if(!page.has(v.objective))page.set(v.objective,[])
    page.get(v.objective).push(v)
   }
   pages.push(page)
  }
  return pages
 }
 function partIndex(pages){
  return Math.max(0,Math.min(records[mode].parts?.[unit*3+step]||0,pages.length-1))
 }
 function guideBody(text){
  return text.split('\n').map(line=>'<p>'+escapeText(line)+'</p>').join('')
 }
 function guideRows(mod,part){
  const pages=lessonPages(mod,part),index=partIndex(pages),page=pages[index]
  const html=mod.guide.map((g,j)=>{
   const [code,title,body,prompt,answer]=g,why=g.at(-1)
   if(part!==undefined&&(Math.floor(j*3/mod.guide.length)!==part||page&&!page.has(code)))return ''
   const id=units(mode).length*15+extras(mode).findIndex(g=>g.item[0]===prompt)
   const mark=records[mode].last[id]
   const status=mark===1?'Last answer correct':mark===-1?'Review missed question':'Not tested'
   return `<section class="fieldGuide"><h3><span class="objective">${code}</span> ${escapeText(title)}</h3>${guideBody(body)}${workedSteps.render(mode,code)}${part===undefined?'':topicVideos.html(mode,code,page?.get(code))}
    <details class="guideRecall"><summary>Recall · ${status}</summary><p>${escapeText(prompt)}</p>
    <details><summary>Reveal explanation</summary><p><strong>${escapeText(answer)}</strong> · ${escapeText(why)}</p></details>${apTools.report(g)}</details></section>`
  }).join('')
  if(pages.length<2)return html
  const nav=pages.map((_,j)=>button('part:'+j,String(j+1),'secondary','Part '+(j+1),index===j?'aria-current="page"':'')).join('')
  return '<div class="courseActions lessonParts" role="group" aria-label="Lesson parts"><span>Part '+(index+1)+' of '+pages.length+'</span>'+nav+'</div>'+html+
   (index+1<pages.length?button('part:'+(index+1),'Next part','secondary'):'')
 }
 function findStudy(){
  const allowed=x=>{
   const levels=records[x.path].level
   return (x.unit===0||levels[x.unit-1]===5)&&levels[x.unit]>=x.step
  }
  apTools.search(allowed,x=>{
   if(!allowed(x))return
   mode=x.path
   pending=upload=null
   const pages=lessonPages(units(mode)[x.unit],x.step)
   const part=pages.findIndex(page=>x.video?page.get(x.code)?.some(v=>v.id===x.video):page.has(x.code))
   if(part>=0){records[mode].parts[x.unit*3+x.step]=part;savePath()}
   startUnit(x.unit,x.step)
   const target=x.video?main.querySelector('[data-tv-box="'+x.video+'"] :is(.tvTitle,.tvHeading)'):
    Array.from(main.querySelectorAll('.fieldGuide h3')).find(h=>h.querySelector('.objective')?.textContent===x.code)
   if(target){target.tabIndex=-1;target.focus();target.scrollIntoView({block:'center'})}
  })
 }
 function guideIndex(){
  const hasVideos=mode!=='net'
  const rows=units(mode).map((mod,j)=>{
   const level=records[mode].level[j],part=level<3?level:0
   const link=openUnit(j)?button('readUnit:'+j,'Open checkpoint '+(part+1)+(hasVideos?' and videos':''),'secondary'):
    '<span class="courseMeta">Pass unit '+j+' to open these checkpoints.</span>'
   return `<details class="objectiveRow"><summary>${mod.name}<small>${examWeights[mode][j]}% of exam · ${mod.guide.length} objectives</small></summary>
    <div class="courseActions">${link}${button('cases:'+j,'Practice these objectives','noteLink')}</div>${workedSteps.foundations(mode,j+1)}${guideRows(mod)}</details>`
  }).join('')
  show(catalog[mode][2]+' study guide','<p>Expand a unit to read its topics. '+(hasVideos?'Open a checkpoint to find videos under each topic. ':'')+'Practice is available even for locked units.</p>'+rows,'Study plan')
 }
 function benchHelp(id){
  const example=id===9?`<p><strong>Example with a /26 network.</strong> A subnet mask has 32 bits. The first 24 are already on. Turn on two more from the left to make 26. The last eight now read 11000000, or 128 + 64 = 192.</p>
   <p>Blocks contain 256 − 192 = 64 addresses. A host ending in 75 is in the 64–127 block. The first usable address is 65 and the broadcast is 127. Enter only the last number for each address. Use your own ticket’s prefix and host below.</p>`:''
  return `<details class="benchHelp"><summary>How to solve this ticket${id===9?' · subnet example':''}</summary>
   <ol><li>Press <strong>Run</strong> to inspect the problem. This is a simulation. No commands run on your computer.</li>
   <li>Compare the evidence with the settings below. Change only the settings that do not match.</li>
   <li>Use the diagnostic command to test your changes, then press <strong>Verify repair</strong>. If a check fails, adjust the settings and try again.</li></ol>${example}</details>`
 }
 function bench(){
  const id=unitId(mode,unit),run=records[mode].runs[unit]
  const {name,goal}=ticketSpec(id,1)
  const modes=button('ticket:0','Guided','primary')+button('ticket:1','Independent','secondary')
  const heading=`<p class="courseMeta">Offline simulation · ${units(mode)[unit].name}</p><h1 tabindex="-1">${name}</h1><p>${goal}</p>`
  if(!run)return heading+'<p>Start with Guided for hints after a failed check. Choose Independent to practice without hints. Both modes save your work and unlock the quiz after a successful repair.</p><div class="courseActions">'+modes+'</div>'
  const s=panelState(id,run),locked=run.passed,disabled=locked?'disabled':''
  const select=s.fields.map(([label,want,others],j)=>{
   if(id===9&&j===0)return ''
   const options=[want,...others].map((v,k)=>[v,k]).sort(([a],[b])=>a.localeCompare(b,'en',{numeric:true}))
   return `<label class="ticketSelect">${label}<select data-setting="${j}" ${disabled}>${options.map(([text,k])=>'<option value="'+k+'" '+(k===run.values[j]?'selected':'')+'>'+text+'</option>').join('')}</select></label>`
  }).join('')
  const [probe]=diagnostics(id,s,run)
  const command=run.read?probe:s.command
  const output=locked?(mode==='net'?s.ok:'Verified · '+diagnostics(id,s,run).join(' · ')):run.checks&&!s.ready?(run.independent?'Verification failed. Review the ticket and run a diagnostic.':s.result+' · '+s.fields[s.errors[0]][3]):'Press Verify repair to check your settings.'
  return heading+`<p class="courseMeta">Ticket ${run.seed} · ${run.independent?'Independent':'Guided'} · ${run.checks} verification attempt${run.checks===1?'':'s'}</p>
  ${locked||run.independent?'':benchHelp(id)}
  <section class="benchConsole" aria-label="Simulated console">
  <p>${run.read?'<strong>Evidence</strong> · '+s.evidence:'Press Run to inspect this ticket. The first command is ready.'}</p>
  ${run.read&&!locked?'<p>Change the settings below, then run the diagnostic to test them.</p>':''}
  ${locked?'':`<form id="benchForm"><label>Simulated command<input id="benchInput" maxlength="48" autocomplete="off" spellcheck="false" value="${command}"></label><button type="submit" class="secondary">Run</button></form>
  <div class="courseActions">${button('inspect',s.command,'noteLink')}${run.read?button('probe',probe,'noteLink')+(mode==='net'?button('verify','verify','noteLink'):''):''}</div><output id="probeResult" role="status"></output>`}</section>
  ${run.read?labVisual(id,s,run)+'<div class="benchFields">'+select+'</div>':''}
  <p class="courseFeedback" id="benchResult" tabindex="-1" role="status">${run.read?output:''}</p>
  <div class="courseActions">${locked?button('step:4','Continue to unit quiz','primary'):run.read?button('verify','Verify repair','primary'):''}
  ${button('newTicket','New attempt','noteLink')}${labLink(Repair.ids[id],'Advanced lab')}</div>`
 }
 function updateBench(action,i){
  const r=records[mode],id=unitId(mode,unit)
  if(screen!=='bench'||r.level[unit]<3)return
  const old=r.runs[unit],prior=r.level[unit]
  let run=old&&{...old,values:old.values.slice()}
  if(action==='ticket'&&!old)run=freshRun(id,1+Math.floor(Math.random()*999999),i===1)
  else if(action==='newTicket'){
   if(old&&!old.passed&&i!==1)return show('Replace this ticket?',`<p>A new attempt replaces this ticket and its settings. Your checkpoints stay complete.</p>
    <div class="courseActions">${button('keepTicket','Keep working','primary')}${button('newTicket:1','Replace ticket','secondary')}</div>`,'Support simulation')
   if(modal.open)modal.close()
   run=null
  }
  else if(!run||run.passed)return
  else if(action==='inspect')run.read=true
  else if(!run.read){$('#probeResult').textContent='Inspect the ticket before testing. Press '+ticketSpec(id,run.seed).command+'.';return}
  else if(action==='probe'){
   const [command,...lines]=diagnostics(id,panelState(id,run),run)
   $('#probeResult').textContent=[command,...lines].join(' · ')
   return
  }
  else if(action==='verify'){
   run.checks++
   if(panelState(id,run).ready){run.passed=true;r.level[unit]=Math.max(prior,4)}
  }else if(action==='bit'&&id===9){
   const s=panelState(id,run),f=s.fields[0]
   run.values[0]=[f[1],...f[2]].indexOf(String(Number(s.values[0])^i))
  }else if(action==='setting'){
   const el=main.querySelector('[data-setting="'+i+'"]')
   if(!el)return
   run.values[i]=Number(el.value)
  }else return
  r.runs[unit]=run
  if(!savePath()){r.runs[unit]=old;r.level[unit]=prior;render(false);return}
  const y=window.scrollY
  render(false)
  const selector=action==='setting'?'[data-setting="'+i+'"]':action==='bit'?'[data-act="course-bit:'+i+'"]':action==='verify'?'#benchResult':action==='inspect'?'#benchInput':'h1'
  main.querySelector(selector)?.focus({preventScroll:true})
  if(action==='setting'||action==='bit'){
   $('#benchResult').textContent='Settings updated. Press Verify repair to check your changes.'
   window.scrollTo(0,y)
  }
  else if(action==='verify')$('#benchResult').scrollIntoView({block:'center'})
  else if(action==='inspect')announceStudy(panelState(id,run).evidence)
  else window.scrollTo(0,0)
 }
 document.addEventListener('submit',e=>{
  if(e.target.id!=='benchForm')return
  e.preventDefault()
  const cmd=$('#benchInput').value.trim().toLowerCase(),run=records[mode].runs[unit]
  const inspect=ticketSpec(unitId(mode,unit),run.seed).command
  const probe=diagnostics(unitId(mode,unit),panelState(unitId(mode,unit),run),run)[0]
  if(cmd===probe)return updateBench('probe')
  if(cmd===inspect||cmd==='verify')updateBench(cmd==='verify'?'verify':'inspect')
  else $('#probeResult').textContent=run.read?'Available commands · '+inspect+', '+probe+' and verify':'To inspect this ticket, type '+inspect+' or press its button.'
 })
 document.addEventListener('change',e=>{
  if(e.target.matches('[data-setting]'))updateBench('setting',Number(e.target.dataset.setting))
 })

 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-act^="course-"]');if(!b||b.disabled)return
  const [act,arg]=b.dataset.act.slice(7).split(':'),i=Number(arg)
  if(act==='backupTrack'&&cores.includes(arg))return exportBoth()
  if(act==='backupTrack'&&[...paths,'security'].includes(arg))return exportTrack(arg,arg==='security'?S:records[arg])
  if(act==='snoozeTrack'){remindLater(arg,1);render(false);return}
  if(act==='pick')return choose(arg)
  if(act==='returnExam'&&mode==='choose'&&cores.includes(arg)&&records[arg].exam){
   return choose(arg,'exam')
  }
  if(act==='prefs')return preferences()
  if(!paths.includes(mode))return
  const r=records[mode],x=r.draft
  if(act.startsWith('exam'))return examAction(act,i)
  switch(act){
   case 'desk':if(cores.includes(mode))return serviceDesk.open(mode,r.desk,savePath)
    return
   case 'practiceReading':{
    if(!x||x.ids[x.pos]!==i||x.picks[x.pos]===undefined||!cores.includes(mode))return
    const row=extras(mode)[i-15*r.level.length]
    const topic=units(mode)[row.unit].guide.find(g=>g[0]===row.objective)
    return show(escapeText(topic[1]),guideBody(topic[2])+workedSteps.render(mode,topic[0]),catalog[mode][2]+' · '+topic[0])
   }
   case 'advanced':return advanced.open(mode)
   case 'find':return findStudy()
   case 'reports':return apTools.list()
   case 'guide':return guideIndex()
   case 'cases':if(modal.open)modal.close();return makeQuiz('cases',i)
   case 'ticket':case 'probe':case 'verify':case 'bit':case 'inspect':case 'newTicket':return updateBench(act,i)
   case 'home':screen='overview';return paint()
   case 'keepTicket':modal.close();return main.querySelector('[data-act="course-newTicket"]')?.focus()
   case 'readUnit':return startUnit(i,r.level[i]<3?r.level[i]:0)
   case 'unit':return startUnit(i)
   case 'step':return startUnit(unit,i)
   case 'part':{
    if(screen!=='unit'||step>=3||!lessonPages(units(mode)[unit],step)[i])return
    r.parts[unit*3+step]=i
    savePath();paint()
    main.querySelector('.lessonParts [aria-current]')?.focus()
    return
   }
   case 'check':{
    if(reply===step||step>2)return
    // Updating the full page would restart the player and steal quiz focus.
    const mod=units(mode)[unit],check=main.querySelector('#unitCheck')
    if(i===step&&r.level[unit]===step){
     r.level[unit]++
     if(!savePath()){
      r.level[unit]--
      check.querySelector('.courseFeedback').textContent='Checkpoint not saved. Check storage and other open windows, then try again.'
      return
     }
     main.querySelector('.courseSteps').innerHTML=lessonSteps(mod)
    }
    reply=i
    check.innerHTML=checkpoint(mod)
    announceStudy((i===step||mode!=='net'?'':'Incorrect. ')+check.querySelector('.courseFeedback').innerText)
    check.querySelector(i===step?'.primary':'[data-act="course-check:'+i+'"]')?.focus()
    if(i!==step&&mode!=='net')check.querySelector('.courseFeedback').scrollIntoView({block:'nearest'})
    return
   }
   case 'skipMatch':if(step===3&&records[mode].level[unit]>=3){screen='bench';paint()}return
   case 'lab':return checkMatches()
   case 'retryNote':saveNote();$('#unitNote').focus();return
   case 'notes':return notes(i)
   case 'spaced':if(cores.includes(mode))return makeQuiz('spaced');return
   case 'weak':case 'domain':case 'final':case 'mixed':case 'missed':return makeQuiz(act,arg===undefined?0:i)
   case 'replace':if(pending)makeQuiz(...pending,true);return
   case 'repeat':
    if(x?.type==='final')return makeQuiz('final',x.unit,true)
    if(x){const ids=shuffle(x.ids.slice());r.draft={...x,ids,pos:0,picks:[],order:ids.map(choiceOrder)};savePath();paint()}return
   case 'resume':if(x){screen='quiz';paint()}return
   case 'answer':
    if(!inProgress(x)||x.picks.length!==x.pos)return
    {
     const id=x.ids[x.pos],first=r.first[id],last=r.last[id],pair=r.videoAnswers?.[id]
     const recent=r.recent,review=r.review?.[id]
     const choice=mode==='net'?i:x.order[x.pos][i]
     if(choice===undefined)return
     x.picks.push(choice);mark(r,id,choice)
     if(!savePath()){
      x.picks.pop()
      if(recent){
       r.recent=recent
       if(review)r.review[id]=review
       else delete r.review[id]
      }
      if(pair)r.videoAnswers[id]=pair
      else{r.first[id]=first;r.last[id]=last}
      warnings[mode]='Answer not saved. Check storage and other open windows, then select your answer again.'
      render(false);main.querySelector('[data-act="course-answer:'+i+'"]').focus();return
     }
     render(false);main.querySelector('[data-act="course-next"]').focus()
     announceStudy(main.querySelector('.courseFeedback').innerText)
     return
    }
   case 'next':
    if(!inProgress(x)||x.picks.length!==x.pos+1)return
    const priorLevel=r.level[x.unit],priorBest=r.best[x.unit]
    x.pos++
    if(!inProgress(x)){

     if(x.type==='final'){
      r.best[x.unit]=Math.max(r.best[x.unit],grade(x))
      if(grade(x)>=4)r.level[x.unit]=5
     }
    }
    if(!savePath()){
     x.pos--;r.level[x.unit]=priorLevel;r.best[x.unit]=priorBest
     warnings[mode]='Could not save quiz progress. Check storage and try again.'
    }
    paint();return
   case 'both':if(cores.includes(mode))exportBoth();return
   case 'backup':return exportTrack(mode,r)
   case 'upload':return $('#courseImport').click()
   case 'reset':return reviewImport(blank(mode),true)
   case 'apply':
    if(upload?.both&&cores.includes(mode))return restoreBoth(upload.both)
    if(!upload||upload.obj.path!==mode)return
    if(!writePath(mode,upload.obj,true,upload.keepVideo)){$('#courseMessage').textContent='Could not save your changes. No data was replaced.';return}
    if(upload.erase)remindLater(mode,7);records[mode]=upload.obj;upload=null;screen='overview';paint();return
  }
 })
 return {draw,security:()=>mode==='security',videoBest,saveVideo,markVideo}
})()

