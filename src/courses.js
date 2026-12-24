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
 // Numeric IDs remain in the original banks. Lesson questions use the same
 // stable string IDs as the review inventory, regardless of display order.
 const cores=['core1','core2']
 const videoItems=new Map()
 for(const v of Object.values(topicVideos.topics))v.questions.forEach((item,i)=>{
  videoItems.set(topicVideos.questionId(v,i),{item,path:v.path,video:v.video,unit:parseInt(v.objective,10)-1})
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
  const schema=k==='net'?{version:3}:{version:12,lessons:{},check:null,at:'',attempts:[],recent:[],review:{},desk:serviceDesk.blank(k),exam:null,videoBest:{},videoAnswers:{},parts:Array(units(k).length*3).fill(0)}
  return {...schema,runs:fill(null),path:k,level:fill(0),best:fill(0),notes:fill(''),first:bank(),last:bank(),draft:null}
 }
 function validateLessons(k,v){
  const mine=id=>apCourse.get(id)?.path===k
  if(!v.lessons||Object.getPrototypeOf(v.lessons)!==Object.prototype||
     !Object.entries(v.lessons).every(([id,row])=>mine(id)&&vec(row,4,a=>num(a))&&row[3]>0&&row[2]<=apCourse.ASK&&row[0]<=row[2]&&row[1]<=row[2]))throw Error()
  if(v.at!==''&&!mine(v.at))throw Error()
  const x=v.check
  if(x===null)return
  exact(x,{id:0,ids:0,order:0,picks:0,pos:0})
  if(!mine(x.id))throw Error()
  const size=apCourse.get(x.id).v.questions.length
  if(!vec(x.ids,apCourse.ASK,j=>num(j,size-1))||new Set(x.ids).size!==apCourse.ASK||
     !vec(x.order,apCourse.ASK,row=>vec(row,4,j=>num(j,3))&&new Set(row).size===4)||!num(x.pos,apCourse.ASK)||
     !Array.isArray(x.picks)||![x.pos,x.pos+1].includes(x.picks.length)||x.picks.length>apCourse.ASK||!x.picks.every(a=>num(a,3)))throw Error()
 }
 function validatePath(k,v){
  const ref=blank(k),n=ref.level.length
  if(!num(v.version,ref.version)||v.version<1||v.path!==k)throw Error()
  if(k!=='net'){
   if(v.version<12){
    if(['lessons','check','at'].some(key=>Object.hasOwn(v,key)))throw Error()
    Object.assign(v,{lessons:{},check:null,at:''})
   }
   validateLessons(k,v)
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
  if(!vec(v.runs,n,(x,i)=>validRun(unitId(k,i),x)&&(!x||k!=='net'&&v.version>=12||v.level[i]>=3&&(!x.passed||v.level[i]>=4))))throw Error()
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
 let mode='choose',screen='overview',viewing='',from='',picked=null,problem='',unit=0,step=0,reply=null,permutation=[],matchOrder=[],pending=null,upload=null
 // An unfinished set that cannot be read is closed. Everything earned stays.
 function readable(k,raw){
  try{return validatePath(k,JSON.parse(raw))}
  catch(error){
   for(const parts of cores.includes(k)?[['draft'],['check'],['draft','check']]:[]){
    const r=JSON.parse(raw)
    if(!parts.every(name=>r?.[name]))continue
    for(const name of parts)r[name]=null
    try{return validatePath(k,r)}catch{}
   }
   throw error
  }
 }
 function loadPath(k){
  records[k]=blank(k)
  migrateVideo[k]=k!=='net'
  try{
   const raw=localStorage.getItem(storeKey(k));saved[k]=raw
   const current=raw!==null&&JSON.parse(raw)?.version>=4
   if(raw!==null)records[k]=readable(k,raw)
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
 const count=k=>records[k].level.filter(n=>n===5).length
 const current=k=>Math.min(count(k),units(k).length-1)
 const openUnit=i=>i===0||records[mode].level[i-1]===5
 const button=(key,txt,cls='',label='',attrs='')=>B('course-'+key,txt,cls,label,attrs)
 const back=(act,text)=>button(act,I('ArrowLeft',16)+text,'courseBack')
 function choose(k,destination='overview'){
  if(!['choose','security',...paths].includes(k))return
  if(modal.open)modal.close()
  if(mode==='security'&&timer?.until){timer.seconds=left();timer.until=0}
  mode=k;page=0;screen=destination;pending=upload=picked=null;problem='';previousPage=-1
  if(k==='security'){track();go(0);return}
  if(paths.includes(k))unit=current(k)
  render()
 }
 // Back and Forward move between screens instead of closing the app.
 // The next visit opens on the A+ core the learner used last.
 const lastKey='driftdeck.last'
 let placed='',courseView={}
 function track(){
  const spot={mode,screen,viewing,unit},id=JSON.stringify(spot)
  if(id===placed)return
  try{history[placed?'pushState':'replaceState']({driftdeck:spot},'')}catch{}
  placed=id
  try{
   if(cores.includes(mode))localStorage.setItem(lastKey,mode)
   else localStorage.removeItem(lastKey)
  }catch{}
 }
 window.addEventListener('popstate',e=>{
  const spot=e.state?.driftdeck;if(!spot)return
  placed=JSON.stringify(spot)
  if(modal.open)modal.close()
  if(spot.mode==='security')return choose('security')
  if(mode==='security')choose('choose')
  ;({mode,screen,viewing,unit}=spot)
  if(screen==='matching')screen='archive'
  picked=null;problem=''
  render()
 })
 // Another window saved newer work. Follow it unless this one holds unsaved changes.
 window.addEventListener('storage',e=>{
  const k=cores.find(k=>storeKey(k)===e.key)
  if(!k||warnings[k]||e.newValue===saved[k])return
  loadPath(k)
  if(!modal.open&&(mode===k||mode==='choose')){picked=null;problem='';render(false)}
 })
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
  return r.desk?.some(x=>x.stage||x.best!==null)||r.exam||r.draft||r.check||Object.keys(r.lessons||{}).length>0||r.parts?.some(Boolean)||r.first.some(Boolean)||r.notes.some(Boolean)||r.level.some(Boolean)||Object.keys(r.videoAnswers||{}).length>0||Object.keys(r.videoBest||{}).length>0
 }
 const trackReminder=k=>reminder(k,hasWork(records[k]),catalog[k][2])
 const runningExam=k=>records[k].exam&&!coreExam.done(records[k].exam)
 const minutesLeft=x=>{const n=Math.ceil(coreExam.left(x)/60);return n+(n===1?' minute':' minutes')}
 const timerLabel=k=>'A+ '+catalog[k][1]+' · '+(runningExam(k)?'Resume exam':'Review exam results')
  // Open A+ on the core the learner is working in.
 function preferCore2(){
  const [a,b]=cores.map(k=>records[k]),busy=r=>inProgress(r.draft)||apCourse.running(r.check)
  if(busy(a)!==busy(b))return busy(b)
  return count('core1')===5&&count('core2')<4||!hasWork(a)&&!a.at&&(hasWork(b)||!!b.at)
 }
 function launch(){
  const cards=[
   ['core1','220-1201 / 220-1202',(cores.some(k=>hasWork(records[k]))?'':'New to IT? Start here. ')+'Hardware, operating systems and support troubleshooting.',count('core1')+count('core2'),9],
   ['net','N10-009','Addressing, routing and troubleshooting network faults.',count('net'),5],
   ['security','SY0-801','Security concepts, guided investigations and SOC projects.',total(),60]]
  return `<div class="launchZone"><div class="courseIntro"><h1 tabindex="-1">What are you studying?</h1>
  <p>Choose a certification. Each keeps its own progress.</p></div>
  ${cores.filter(runningExam).map(k=>button('returnExam:'+k,timerLabel(k),'noteLink')).join('')}
  ${guideBanner(!securityWork()&&!paths.some(k=>hasWork(records[k])))}${reminder('security',securityWork(),'CompTIA Security+')}${paths.map(trackReminder).join('')}<div class="certBooks">${cards.map(([id,code,blurb,n,max])=>{
   const target=id==='core1'&&preferCore2()?'core2':id
   const label=catalog[id][0],live=id==='security'?S.engine.exam&&!S.engine.exam.submitted||S.engine.final:id==='net'?inProgress(records.net.draft):cores.some(k=>inProgress(records[k].draft)||apCourse.running(records[k].check))
   return button('pick:'+target,`${cover(id)}<span class="certName">${label}</span>
    <span class="certCode">${code}</span><span class="certDesc">${blurb}</span>
    <span class="certEnd"><span>${n} of ${max} ${id==='security'?'lessons':'units'}${live?' · In progress':''}</span>${I('ArrowRight',19)}</span>`,'certBook','Open '+label+', '+n+' of '+max+' '+(id==='security'?'lessons':'units')+' complete'+(live?', in progress':''))
  }).join('')}</div>
  <div class="courseBottom">${labLink()}<span>CompTIA A+ includes Core 1 and Core 2. You can start with either.</span>
   ${S.engine.exam&&!S.engine.exam.submitted?button('pick:security','CompTIA Security+ exam running · Return','noteLink'):''}</div>${guideTipLine()}</div>`
 }
 function frame(){
  if(cores.includes(mode))return coreFrame()
  return `<div class="certToolbar">
   ${mode==='choose'?'<div class="courseBrand">'+logo+'Driftdeck</div>':back('pick:choose','Certifications')}
   <div class="ddEnd">${mode==='choose'?B('signal',I('Radar',17)+'<span>Investigation lab</span>','signalEntry','Open investigation lab','title="Open the 14-case investigation queue"'):''}${B('helpGuide',I('CircleHelp',18),'ddTool','Guide and tips','title="Guide and tips (?)"')}${button('prefs',I('Settings',18),'ddTool','Settings and backups','title="Settings and backups"')}<span class="ddScreen">${screens45()}</span></div></div>`
 }
 const inProgress=inProgressDraft
 const grade=x=>x.picks.filter(i=>i===0).length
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
 let examTicker,readFrom=null
 function examView(){
  const x=records[mode].exam
  const body=coreExam.done(x)?coreExam.results(x,catalog[mode][2],units(mode),examOwner,examItem,(i,name)=>button('weak:'+i,'Practice '+name,'primary')):coreExam.page(x,examItem)
  return '<div class="apPage apExam"><p class="apWhere">'+back(coreExam.done(x)?'nav:practice':'nav:overview',coreExam.done(x)?'Practice':'Leave, clock keeps running')+'<span>'+catalog[mode][1]+' practice exam</span></p>'+body+'</div>'
 }
 function watchExam(){
  clearInterval(examTicker)
  if(mode==='choose'||cores.includes(mode)&&screen!=='exam'){
   const watching=mode,here=screen,active=new Set(cores.filter(runningExam))
   if(!active.size)return
   examTicker=setInterval(()=>{
    if(screen!==here||mode!==watching){clearInterval(examTicker);return}
    if(modal.open)return
    const expired=[...active].filter(k=>!runningExam(k))
    if(!expired.length)return
    for(const k of expired){
     active.delete(k)
     const picker=main.querySelector('[data-act="course-returnExam:'+k+'"]')
     if(mode==='choose'&&picker)picker.textContent=timerLabel(k)
    }
    if(!active.size)clearInterval(examTicker)
    const message=expired.map(k=>catalog[k][1]).join(' and ')+' practice exam: time expired. Your results are ready.'
    if(['course','lesson','ask','quiz'].includes(screen))toast(message)
    else if(mode!=='choose'&&['overview','practice','progress'].includes(screen)){
     // Redraw the page without losing the learner's place.
     const inside=document.activeElement!==document.body,act=document.activeElement.dataset.act
     render(false)
     if(inside)(act&&document.querySelector('[data-act="'+CSS.escape(act)+'"]')||main.querySelector('h1')).focus({preventScroll:true})
    }
    announceStudy(message)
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
   screen='exam';paint()
   // Come back to the answer the learner was reading about.
   const link=readFrom!==null&&main.querySelector('[data-act="course-examRead:'+readFrom+'"]')
   readFrom=null
   if(link){link.closest('details').open=true;link.focus();link.scrollIntoView({block:'center'})}
   return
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
   if(action==='examRead'&&num(i,x.ids.length-1)){readFrom=i;return openLesson(teaches(examItem(x.ids[i])).id)}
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
  if(!rows.length)return '<p>No practice exams yet.</p>'
  const names=['Earlier practice','Set A','Set B']
  const labels=rows.map(([f,n],j)=>'<li>'+names[f]+' · '+n+'/90 · '+Math.round(100*n/90)+'%'+(f?(rows.slice(0,j).some(a=>a[0]===f)?' · Repeat':r.attempts.length===500?' · Earliest saved':' · First attempt'):'')+'</li>')
  return '<ol class="examHistory">'+labels.reverse().join('')+'</ol>'
 }
 // CompTIA Network+ study plan. The A+ screens live in aplus-ui.js.
 function overview(){
  const [name,,code]=catalog[mode],r=records[mode],list=units(mode),i=current(mode),u=list[i],n=count(mode),x=r.draft
  const total=r.last.filter(Boolean).length,correct=r.last.filter(a=>a===1).length,miss=total-correct
  const groups=list.map((_,j)=>r.last.flatMap((v,id)=>owner(mode,id)===j?[id]:[]))
  const weakest=weakestGroup(groups,r.last)
  const status=r.level[i],heading=inProgress(x)?'Continue your quiz':n===list.length?'Review '+catalog[mode][1]:u.name
  return `<div class="coursePage">
   <div class="courseTop"><div><div class="courseMeta"><span class="objective">${code}</span></div><h1 tabindex="-1">${name}</h1></div></div>
   ${trackReminder(mode)}<div class="courseColumns">
   <section class="courseNext"><span class="courseMeta">${n+' of '+list.length+' units complete'}</span><h2>${heading}</h2>
    <p>${inProgress(x)?'Question '+(x.pos+1)+' of '+x.ids.length+' · '+quizName(x):n===list.length?'All unit quizzes passed. Try a mixed set to check recall.':status===0?u.goal:status<3?'Continue with '+u.ideas[status][0]:status===3?'Complete the support ticket and verify the repair.':'Take the five-question unit quiz.'}</p>
    <div class="courseActions">
    ${inProgress(x)?button('resume','Resume quiz','primary'):n===list.length?button('mixed','Start mixed practice','primary'):button('unit:'+i,status?'Continue unit':'Start unit','primary')}
    ${button('notes:'+i,'Notes','noteLink')}</div></section>
   <section class="coursePractice"><h2>Practice</h2>
   <p>${total?correct+' of '+total+' correct on the latest attempt · '+r.first.filter(v=>v===1).length+' of '+total+' on the first.'+(total<5?' Small sample.':''):'Start a short quiz on any topic. Practice does not affect unit locks.'}</p>
   <div class="courseActions">${weakest<0?'':button('domain:'+weakest,'Practice my weakest domain','secondary','Practice my weakest domain · '+list[weakest].name)}${button('mixed','Mixed quiz · 10','secondary')}${button('missed','Retry missed · '+miss,'noteLink','',miss?'':'disabled')}</div></section>
   </div>
   <div class="studyLayout"><div class="studyUnits">
   <div class="courseTop courseIndex"><h2>Study plan</h2><div class="courseActions">${button('guide','Study guide','secondary')}${button('prefs','Save or restore progress','noteLink')}</div></div>
   <div class="courseList">${list.map((mod,j)=>{
    const lvl=r.level[j],allowed=openUnit(j)
    const meta=lvl===5?'Passed · '+r.best[j]+'/5':!allowed?'After unit '+j:lvl===4?'Quiz ready':lvl===3?'Lab ready':lvl?lvl+' of 3 checkpoints':'Start'
    return `<div class="unitRow">${button('unit:'+j,'<span class="unitNum">'+(lvl===5?I('Check',16):j+1)+'</span><span>'+mod.name+'<span class="trackSample">'+examWeights[mode][j]+'% of exam · '+mod.guide.length+' topics · '+evidenceScore(groups[j],r.last).text+'</span></span><small>'+meta+'</small>','unitName',mod.name+' · '+meta+' · '+evidenceScore(groups[j],r.last).text)}
    ${button('domain:'+j,'Practice '+I('ArrowUpRight',15),'unitQuiz','Practice '+mod.name)}</div>`
   }).join('')}</div>
   </div>
   </div>
   <p class="courseFine">Original practice · ${list.length*5+extras(mode).length} practice questions and ${list.length*10} reserved final questions. Missed questions can be reviewed after answering. These units do not predict an exam score.</p>
   </div>`
 }

 /* CompTIA A+ */
 const destinations=[['overview','Home'],['course','Course'],['practice','Practice'],['progress','Progress']]
 const settingsButton=()=>button('prefs',I('Settings',18)+'<span>Settings</span>','apSettings','Settings and backups')
 function coreFrame(){
  // Questions in progress and running exams hide the tabs. Results bring them back.
  const x=records[mode].draft,results=screen==='ask'?!apCourse.running(records[mode].check):screen==='quiz'&&!inProgress(x)
  const reviewing=screen==='exam'&&coreExam.done(records[mode].exam)
  const place=screen==='lesson'||screen==='ask'||results&&x?.type==='final'?'course':results||reviewing?'practice':screen
  const tabs=results||reviewing||screen==='lesson'||destinations.some(d=>d[0]===screen)
  const nav=destinations.map(([id,name])=>button('nav:'+id,name,'','',place===id?'aria-current="page"':'')).join('')
  const swap=cores.map(k=>button('pick:'+k,catalog[k][1],'',catalog[k][1]+(runningExam(k)?', exam timer running':''),'aria-pressed="'+(mode===k)+'"')).join('')
  return `<div class="certToolbar apBar${tabs?'':' apFocus'}">${tabs?back('pick:choose','<span>Certifications</span>'):'<div class="courseBrand">'+logo+'Driftdeck</div>'}
   ${tabs?`<nav class="apNav" aria-label="CompTIA A+">${nav}</nav>`:''}
   <div class="ddEnd">${place===screen&&tabs?`<div class="apCores" role="group" aria-label="Exam">${swap}</div>`:''}${settingsButton()}</div></div>`
 }
 function wrongIds(r){
  const ids=r.last.flatMap((a,id)=>a<0?[id]:[])
  for(const [id,pair] of Object.entries(r.videoAnswers))if(pair[1]<0)ids.push(id)
  const due=dueIds(r)
  return [...due,...ids.filter(id=>!due.includes(id))]
 }
 // Latest answer to each question, grouped by exam domain.
 function evidence(k){
  const r=records[k],latest={},groups=units(k).map(()=>[])
  r.last.forEach((a,id)=>{if(a){latest[id]=a;groups[owner(k,id)].push(id)}})
  for(const [id,pair] of Object.entries(r.videoAnswers)){latest[id]=pair[1];groups[owner(k,id)].push(id)}
  const scores=groups.map(ids=>evidenceScore(ids,latest))
  // One tested topic, or several with the same score, cannot be a weakest one.
  const tested=scores.filter(s=>s.n>=5),compare=new Set(tested.map(s=>s.rate)).size>1
  return {scores,weakest:compare?weakestGroup(groups.map(ids=>ids.length<5?[]:ids),latest):-1}
 }
 const examTries=r=>r.attempts.length+(r.exam&&coreExam.done(r.exam)?1:0)
 function homeStep(k){
  const r=records[k],[,part,code]=catalog[k],x=r.draft,s=apCourse.next(k,r)
  const step=(kicker,title,lines,act,label)=>({kicker,title,lines,act,label})
  if(runningExam(k))return step('Practice exam','Your exam is still running',[r.exam.answers.filter(a=>a!==null).length+' of 90 answered. '+minutesLeft(r.exam)+' left.'],'examOpen','Return to exam')
  if(s.kind==='check')return step('Continue',escapeText(s.L.title),['Question '+(r.check.pos+1)+' of '+r.check.ids.length+'.'],'ask:'+s.L.id,'Continue questions')
  if(inProgress(x)&&x.type==='final')return step('Continue',escapeText(units(k)[x.unit].name)+' quiz',['Question '+(x.pos+1)+' of '+x.ids.length+'.'],'resume','Continue quiz')
  if(s.kind==='lesson'){
   const where=escapeText(units(k)[s.L.unit].name)+' · Lesson '+(s.L.n+1)+' of '+s.L.of
   if(!hasWork(r)&&!r.at)return step('Exam '+code,'Start CompTIA A+ '+part,['A+ has two exams. Core 1 covers devices, networks and hardware. Core 2 covers operating systems, security and support.',
    k==='core1'?'New to IT? Begin here. Each lesson is a short video or reading, then five questions.':'If you are new to IT, we suggest Core 1 first. You can also begin here.','First lesson: '+escapeText(s.L.title)+'. '+apCourse.time(s.L)+'.'],'lesson:'+s.L.id,'Start first lesson')
   return step('Up next',escapeText(s.L.title),[where,apCourse.time(s.L)+'.'],'lesson:'+s.L.id,r.at===s.L.id?'Continue lesson':'Start lesson')
  }
  if(s.kind==='quiz')return step('Up next',escapeText(units(k)[s.unit].name)+' quiz',['You have finished the lessons in this unit. Answer 4 of 5 questions correctly to complete it. About 4 minutes.'],'final:'+s.unit,'Start unit quiz')
  if(!examTries(r))return step(part+' course complete','Take a practice exam',['90 questions in 90 minutes, like the time limit on exam day.'],'examOpen','Set up practice exam')
  const other=cores.find(c=>c!==k)
  if(count(other)<units(other).length)return step(part+' course complete','Continue with '+catalog[other][1],['Keep '+part+' fresh with practice while you study.'],'pick:'+other,'Open '+catalog[other][1])
  return step('Both courses complete','Keep it fresh',['A short mixed set helps you remember.'],'mixed','Start quick practice')
 }
 function coreHome(){
  const r=records[mode],x=r.draft,other=cores.find(k=>k!==mode)
  const step=homeStep(mode)
  return apCourse.home({path:mode,r,core:catalog[mode][1],code:catalog[mode][2],step,fresh:!hasWork(r)&&!r.at,
   nudge:(runningExam(other)?'<p class="apLine"><span>'+catalog[other][1]+' practice exam is running</span>'+button('returnExam:'+other,'Return to exam','noteLink')+'</p>':'')+trackReminder(mode),
   set:inProgress(x)&&step.act!=='resume'?x:null,review:wrongIds(r).length})
 }
 function corePracticePage(){
  const r=records[mode],x=r.draft,running=runningExam(mode)
  return apCourse.practice({path:mode,set:inProgress(x)?x:null,review:wrongIds(r).length,due:dueIds(r).length,later:Object.keys(r.review).length,weakest:evidence(mode).weakest,
   exam:running?'Running now. '+minutesLeft(r.exam)+' left':r.exam?'See your last results or start another':'90 questions, best near the end of the course'})
 }
 function coreProgressPage(){
  const r=records[mode],{scores,weakest}=evidence(mode),list=units(mode)
  const rate=(n,d)=>n+' of '+d+(d<5?' · Limited data':' ('+Math.round(100*n/d)+'%)')
  const firsts=[...r.first.filter(Boolean),...Object.values(r.videoAnswers).map(pair=>pair[0])]
  return apCourse.progress({path:mode,r,core:catalog[mode][1],code:catalog[mode][2],weakest,answered:firsts.length,
   firstTry:rate(firsts.filter(a=>a===1).length,firsts.length),recent:firsts.length>20&&r.recent.length===20?rate(r.recent.filter(a=>a===1).length,20):'',
   review:wrongIds(r).length,domains:list.map((u,i)=>({name:u.name,weight:examWeights[mode][i],text:scores[i].n?rate(scores[i].correct,scores[i].n):'Not tested'})),
   exams:examHistory(r),reviewExam:!!r.exam&&coreExam.done(r.exam)})
 }
 function openLesson(id){
  const L=apCourse.get(id);if(!L)return
  if(mode!==L.path){mode=L.path;unit=current(mode)}
  const r=records[mode]
  // A lesson opened from a set or an exam offers the way back.
  if(screen!=='lesson')from=screen==='exam'||screen==='quiz'&&!(r.draft?.type==='final'&&r.level[r.draft.unit]===5)?screen:''
  viewing=id
  if(openUnit(L.unit)&&r.at!==id){r.at=id;savePath()}
  screen='lesson';paint()
 }
 // Missed and unseen questions come first. Easier questions open each set.
 function openQuestions(id,replace=false){
  const L=apCourse.get(id),r=records[mode]
  if(L?.path!==mode||!apCourse.open(r,L.unit))return
  const other=r.check
  if(!replace&&apCourse.running(other)&&other.id!==id&&other.picks.length&&other.picks.length<other.ids.length)
   return show('Leave your other questions?',`<p>You are on question ${other.pos+1} of ${other.ids.length} in “${escapeText(apCourse.get(other.id).title)}”. If you start this lesson’s questions, that set ends. The answers you gave still count.</p>
    <div class="courseActions">${button('ask:'+other.id,'Continue that set','primary')}${button('askNew:'+id,'Start these questions','secondary')}</div>`,'CompTIA A+')
  viewing=id;picked=null;problem=''
  if(!(apCourse.running(other)&&other.id===id)){
   const prior=r.check,at=r.at,rank={recall:0,apply:1,diagnose:2,reason:3}
   const last=j=>r.videoAnswers[topicVideos.questionId(L.v,j)]?.[1]??0
   const ids=shuffle(L.v.questions.map((_,j)=>j)).sort((a,b)=>last(a)-last(b)).slice(0,apCourse.ASK)
    .sort((a,b)=>rank[L.v.questions[a].level]-rank[L.v.questions[b].level])
   r.check={id,ids,order:ids.map(()=>shuffle([0,1,2,3])),picks:[],pos:0};r.at=id
   if(!savePath()){r.check=prior;r.at=at;return toast('The questions could not start. Check storage and other open windows.')}
  }
  screen='ask';paint()
 }
 function lessonAsk(){
  const c=records[mode].check,L=apCourse.get(viewing)
  if(c?.id!==viewing)return coreHome()
  if(!apCourse.running(c))return lessonResults(L,c)
  return apCourse.ask({q:L.v.questions[c.ids[c.pos]],order:c.order[c.pos],reply:c.picks[c.pos],pos:c.pos,len:c.ids.length,picked,problem,
   back:'lesson:'+L.id,backLabel:'Back to lesson',where:escapeText(L.title),next:'askNext'})
 }
 function lessonResults(L,c){
  const r=records[mode],score=grade(c),passed=score>=apCourse.PASS,x=apCourse.after(L,r)
  return apCourse.results({where:escapeText(L.title),rows:c.ids.map((j,n)=>[L.v.questions[j],c.picks[n]]),
   lines:passed?['Lesson completed.',...apCourse.upNext(x)]:
    [apCourse.done(r,L)?'This lesson stays completed.':'You need '+apCourse.PASS+' right to finish this lesson. Go over what you missed, then try again. There is no limit on tries.'],
   actions:passed?apCourse.go(x)+button('lesson:'+L.id,'Back to lesson','noteLink'):button('lesson:'+L.id,'Read the lesson again','primary')+button('ask:'+L.id,'Try again','secondary')})
 }
 const teaches=q=>apCourse.get(practiceLessons[q.reviewId]||unitQuizLessons[q.reviewId])
 // The lesson that teaches a practice question.
 function lessonFor(id){
  return videoItems.has(id)?apCourse.get(videoItems.get(id).video):teaches(getItem(id))
 }
 function coreQuiz(){
  const r=records[mode],x=r.draft
  if(!x)return corePracticePage()
  const title=escapeText(quizName(x)),final=x.type==='final',len=x.ids.length
  if(inProgress(x)){
   const id=x.ids[x.pos],L=x.picks[x.pos]===undefined||final?null:lessonFor(id)
   return apCourse.ask({q:getItem(id),order:x.order[x.pos],reply:x.picks[x.pos],pos:x.pos,len,picked,problem,
    back:final?'nav:overview':'nav:practice',backLabel:'Save and leave',where:title,next:'next',read:L?button('lesson:'+L.id,'Read the lesson','noteLink','Read the lesson. '+L.title):''})
  }
  const score=grade(x),rows=x.ids.map((id,j)=>[getItem(id),x.picks[j],lessonFor(id)]),passed=score>=apCourse.PASS
  if(!final)return apCourse.results({where:title,rows,lines:[score===len?'Nothing to revisit from this set.':'The questions you missed are saved in Review mistakes.'],
   actions:button('nav:overview','Go to Home','primary')+button('again','New set','secondary')})
  const next=apCourse.next(mode,r),missed=rows.find(row=>row[1]!==0&&row[2])
  return apCourse.results({where:title,rows,lines:passed?['Unit completed.',...(next.kind==='lesson'?['Next unit: '+escapeText(units(mode)[next.L.unit].name)]:[])]:
    [r.level[x.unit]===5?'This unit stays completed.':'You need '+apCourse.PASS+' right to complete this unit. Go over what you missed. The next try uses different questions.'],
   actions:passed?apCourse.go(next):(missed?button('lesson:'+missed[2].id,'Read: '+escapeText(missed[2].title),'primary'):'')+button('final:'+x.unit,'Try the quiz again',missed?'secondary':'primary')})
 }
 function submitAnswer(){
  const lesson=screen==='ask',r=records[mode],x=lesson?r.check:r.draft
  if(!inProgress(x)||x.picks.length!==x.pos)return
  if(picked===null){
   problem='Choose an answer first.'
   $('#apNeed').textContent=problem;main.querySelector('[name=apChoice]').focus();return
  }
  const id=lesson?topicVideos.questionId(apCourse.get(x.id).v,x.ids[x.pos]):x.ids[x.pos]
  const row=lesson?r.lessons[x.id]:null,level=lesson?0:r.level[x.unit],best=lesson?0:r.best[x.unit]
  const before=structuredClone({first:r.first[id],last:r.last[id],pair:r.videoAnswers[id],recent:r.recent,review:r.review[id]})
  x.picks.push(x.order[x.pos][picked]);mark(r,id,x.picks.at(-1))
  // The last answer counts at once, so leaving before the results page loses nothing.
  if(x.picks.length===x.ids.length){
   const score=grade(x)
   if(lesson)r.lessons[x.id]=[row?.[0]??score,score,Math.max(row?.[2]??0,score),(row?.[3]??0)+1]
   else if(x.type==='final'){
    r.best[x.unit]=Math.max(best,score)
    if(score>=apCourse.PASS)r.level[x.unit]=5
   }
  }
  if(!savePath()){
   x.picks.pop();r.recent=before.recent
   if(lesson){if(row)r.lessons[x.id]=row;else delete r.lessons[x.id]}
   else{r.level[x.unit]=level;r.best[x.unit]=best}
   const put=(o,v)=>{if(v)o[id]=v;else delete o[id]}
   put(r.review,before.review)
   if(videoItems.has(id))put(r.videoAnswers,before.pair)
   else{r.first[id]=before.first;r.last[id]=before.last}
   problem='Your answer was not saved. Check storage and other open windows, then try again.'
   render(false);main.querySelector('#apForm .primary').focus();return
  }
  picked=null;problem=''
  render(false)
  $('#apResult').focus({preventScroll:true});$('.apFeedback').scrollIntoView({block:'nearest'})
 }
 function nextLessonQuestion(){
  const r=records[mode],c=r.check
  if(!apCourse.running(c)||c.picks.length!==c.pos+1)return
  c.pos++
  if(!savePath()){
   c.pos--
   warnings[mode]='Could not save your progress. Check storage and try again.'
   render(false);return
  }
  paint()
 }
 // Simulations and matching from earlier versions. Reached from Settings only.
 function archive(){
  const r=records[mode],tickets=r.desk.filter(t=>t.best!==null).length
  return `<div class="apPage"><p class="apWhere">${back('nav:overview','Home')}</p><h1 tabindex="-1">Archived activities</h1>
   <p>These older ${catalog[mode][1]} activities are no longer part of the course. They never affect your lessons, progress or unit quizzes. Work you saved earlier is still here.</p>
   <h2>Repair simulations</h2><ul class="apChoices">${units(mode).map((u,i)=>`<li>${button('oldLab:'+i,`<span class="apName">${escapeText(u.name)}<small>${escapeText(ticketSpec(unitId(mode,i),1).name)}</small></span><span class="apState">${r.runs[i]?.passed||r.level[i]>=4&&!r.runs[i]&&!r.lessons[apCourse.inUnit(mode,i)[0].id]?'Completed':r.runs[i]?'Started':'Open'}</span>`,'apChoice')}</li>`).join('')}</ul>
   <h2>Other activities</h2><ul class="apChoices"><li>${button('desk',`<span class="apName">Help desk tickets<small>${tickets} of ${r.desk.length} tried</small></span><span class="apState">Open</span>`,'apChoice')}</li></ul>
   <h2>Matching</h2><div class="apChips">${units(mode).map((u,i)=>button('oldMatch:'+i,escapeText(u.name),'secondary')).join('')}</div>
   <h2>Practice labs</h2><div class="apChips">${units(mode).map((u,i)=>labLink(Repair.ids[unitId(mode,i)],escapeText(u.name))).join('')}</div></div>`
 }
 function matching(){
  const mod=units(mode)[unit]
  return `<div class="apPage"><p class="apWhere">${back('archive','Archived activities')}</p><h1 tabindex="-1">Matching · ${escapeText(mod.name)}</h1>
   ${matchOrder.map(id=>`<label class="ticketSelect">${escapeText(mod.ideas[id][3])}<select data-match-unit="${id}"><option value="">Choose a concept</option>${permutation.map(j=>'<option value="'+j+'">'+mod.ideas[j][0]+'</option>').join('')}</select></label>`).join('')}
   <div class="courseFeedback" role="status" id="unitFeedback"></div><div id="unitSubmit">${button('lab','Check matches','primary')}</div></div>`
 }
 function corePage(){
  return ({overview:coreHome,course:()=>apCourse.course(mode,records[mode],catalog[mode][1],catalog[mode][2]),practice:corePracticePage,progress:coreProgressPage,
   lesson:()=>apCourse.lesson(apCourse.get(viewing),records[mode],from==='quiz'&&records[mode].draft?button('resume',I('ArrowLeft',16)+'Back to '+(records[mode].draft.type==='final'?'unit quiz':'practice'),'courseBack'):from==='exam'&&records[mode].exam?button('examOpen',I('ArrowLeft',16)+'Back to exam results','courseBack'):''),ask:lessonAsk,quiz:coreQuiz,exam:examView,archive,matching,
   bench:()=>'<div class="coursePage"><div class="courseTrail">'+back('archive','Archived activities')+'</div><article class="courseArticle bench">'+bench()+'</article></div>'})[screen]()
 }
 function startUnit(i,j){
  if(!openUnit(i))return show('Finish unit '+i+' first','<p>Pass its quiz with at least four correct answers to unlock this unit. You can already practice these questions.</p><div class="courseActions">'+button('unit:'+current(mode),'Open current unit','primary')+button('domain:'+i,'Practice this topic','secondary')+'</div>',catalog[mode][0])
  unit=i
  const progress=records[mode].level[i]
  if(j!==undefined&&j>progress)return toast('Complete the current checkpoint first.')
  step=j??(progress===5?0:progress)
  screen=step===3&&records[mode].runs[unit]?'bench':'unit';reply=null;permutation=shuffle([0,1,2]);matchOrder=shuffle([0,1,2]);paint()
 }
 const quizName=x=>({weak:'Weakest topic · '+units(mode)[x.unit].name,cases:units(mode)[x.unit]?.name+(mode==='net'?' · Objectives':' practice'),mixed:mode==='net'?'Mixed quiz':'Quick practice',spaced:'Review mistakes',missed:mode==='net'?'Review missed questions':'Review mistakes',domain:units(mode)[x.unit].name,final:'Unit quiz · '+units(mode)[x.unit].name})[x.type]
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
   body=`<p class="courseMeta">Checkpoint ${step+1} of 3</p><h1 tabindex="-1">${name}</h1><p class="courseReading">${escapeText(info)}</p>${diagram}${guideRows(mod,step)}<h3>${escapeText(prompt)}</h3>
   <div id="unitCheck">${checkpoint(mod)}</div>`
  }else if(step===3){
   body=`<p class="courseMeta">Optional matching practice</p><h1 tabindex="-1">${mod.name}</h1><p>Matching is optional. To unlock the unit quiz, complete the support simulation. The advanced lab is extra practice.</p><div class="courseActions">${button('skipMatch','Start simulation','primary')}${labLink(Repair.ids[unitId(mode,unit)],'Advanced lab')}</div><p></p>
   ${matchOrder.map(id=>`<label class="ticketSelect">${escapeText(mod.ideas[id][3])}<select data-match-unit="${id}"><option value="">Choose a concept</option>${permutation.map(j=>'<option value="'+j+'">'+mod.ideas[j][0]+'</option>').join('')}</select></label>`).join('')}
   <div class="courseFeedback" role="status" id="unitFeedback"></div><div id="unitSubmit">${button('lab','Check matches','secondary')}</div>`
  }else{
   body=`<p class="courseMeta">Unit quiz</p><h1 tabindex="-1">${mod.name}</h1><p class="courseReading">Answer five questions. Four correct answers complete the unit. Your attempt is saved as you go. A direct retry switches to a different five-question set.</p>${button('final:'+unit,'Start quiz','primary')}`
  }
  return `<div class="coursePage">${crumb()}<div class="unitLayout">
   <aside><h2>${mod.name}</h2><div class="courseSteps">${lessonSteps(mod)}</div>${button('cases:'+unit,'Practice objectives','noteLink')}${button('notes:'+unit,'Unit notes','noteLink')}</aside>
   <article class="courseArticle">${body}</article>
  </div></div>`
 }

 function makeQuiz(type,i=0,replace=false){
  const r=records[mode],core=cores.includes(mode),level=r.level[i]
  if(type==='final'&&(core?!apCourse.quizReady(mode,r,i):level<4))return
  // Unfinished practice can be replaced. Its answers are already recorded.
  if(core&&r.draft?.type!=='final')replace||=!(r.draft?.type===type&&r.draft.unit===i)
  if(core&&inProgress(r.draft)&&r.draft.picks.length===r.draft.ids.length)replace=true
  if(!replace&&inProgress(r.draft)){
   const current=r.draft
   if(current.type===type&&current.unit===i){screen='quiz';picked=null;paint();return}
   pending=[type,i]
   if(core)return show('Leave your unit quiz?',`<p>You are on question ${current.pos+1} of ${current.ids.length} in the ${escapeText(units(mode)[current.unit].name)} quiz. If you start another set, that quiz ends. Completed units stay completed.</p><div class="courseActions">${button('resume','Continue unit quiz','primary')}${button('replace','Start the new set','secondary')}</div>`,'CompTIA A+')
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
  if(type==='missed')ids=core?wrongIds(r):ids.filter(j=>r.last[j]<0)
  // Keep the familiar five introductory items on a first visit. Subsequent
  // topic sets revisit one miss and rotate in unseen questions from that unit.
  const rotate=type==='domain'&&mode!=='net'&&ids.every(id=>r.last[id])
  if(type==='weak'||rotate)ids=ids.concat(r.last.flatMap((_,j)=>j>=3*offset?[j]:[])).filter(j=>owner(mode,j)===i)
  if(type==='weak'&&core)for(const [id,pair] of Object.entries(r.videoAnswers))if(pair[1]<0&&owner(mode,id)===i)ids.push(id)
  if(type==='mixed'&&core)ids=ids.filter(j=>openUnit(owner(mode,j)))
  if(!ids.length)return toast('There are no missed questions.')
  // Reviews that are due come first in a set of mistakes.
  if(!(core&&type==='missed'))ids=shuffle(ids)
  if(type==='mixed'||type==='cases')ids.sort((a,b)=>Number(!!r.last[a])-Number(!!r.last[b]))
  if(core&&['missed','mixed'].includes(type))ids=interleave(ids)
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
  const prior=r.draft
  r.draft={ids,type,unit:i,picks:[],order:ids.map(choiceOrder),pos:0}
  if(type==='final')r.level[i]=Math.max(level,4)
  if(!savePath()&&core){r.draft=prior;r.level[i]=level;return toast('The questions could not start. Check storage and other open windows.')}
  picked=null;problem='';screen='quiz';paint()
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
    <div class="courseActions">${next?button('unit:'+nextIndex,'Next unit','primary'):button('home','Study plan','primary')}
    ${button('repeat','Retry quiz','secondary')}</div>
    <h2>Review answers</h2>${x.ids.map((id,j)=>{
     const q=getItem(id),a=x.picks[j]
     return `<details class="unitReview"><summary>${a===0?'Correct':'Review'} · ${escapeText(q[0])}</summary><p>Your answer · ${escapeText(q[1+a])}</p><p>Correct answer · ${escapeText(q[1])}</p><p>${escapeText(q.at(-1))}</p></details>`
    }).join('')}`
  }else{
   const id=x.ids[x.pos],q=getItem(id),chosen=x.picks[x.pos],answered=chosen!==undefined
   body=`<p class="courseMeta">${title} · Question ${x.pos+1} of ${len}</p>
   <h1 class="questionTitle" tabindex="-1">${escapeText(q[0])}</h1>
   <div class="courseChoices">${x.order[x.pos].map((j,n)=>button('answer:'+j,'<span class="letter">'+String.fromCharCode(n+65)+'</span><span>'+escapeText(q[j+1])+(answered?(j===0?' · Correct':j===chosen?' · Your choice':''):'')+'</span>','answer'+(answered&&j===chosen?' chosen':''),'',answered?'disabled':'')).join('')}</div>
   ${answered?'<div class="courseFeedback" role="status"><strong>'+(chosen===0?'Correct. ':'Incorrect. Review this. ')+'</strong>'+escapeText(q.at(-1))+'</div>'+button('next',x.pos+1===len?'View results':'Next question','primary'):''}`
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
  const k=mode,core=cores.includes(k)
  const label=k==='choose'?'Display settings':core?'Settings':'Settings · '+catalog[k][2]
  const toggles=[['large','Larger text'],['contrast','Higher contrast'],['reduce','Reduce motion']].map(([pref,name])=>`<label class="toggle">${name}<input type="checkbox" data-pref="${pref}" ${(pref==='reduce'?S.engine.reduce:S[pref])?'checked':''}></label>`).join('')
  const file='<input id="courseImport" type="file" accept=".json" hidden><p role="status" id="courseMessage"></p>'
  const buttons=k==='choose'?'<p>Choose a certificate to open its backup controls. Display preferences are shared across tracks.</p>':core?`<h3>Backup</h3>
  <p>Your progress is saved on this device only. A backup file keeps both cores: lessons, answers, notes and practice exams. It is plain text, so keep it private.</p>
  <div class="courseActions">${button('both','Save backup','primary')}${button('upload','Restore','secondary')}${button('backup',blocked[k]&&saved[k]?'Save unreadable copy':'Save '+catalog[k][1]+' only','noteLink')}</div>${file}
  <h3>More</h3><div class="apMoreList">${B('helpGuide','Guide and tips','noteLink')}${button('reports','Question reports','noteLink')}${button('archive','Archived activities','noteLink')}</div>
  <h3>Start over</h3><div class="apMoreList">${button('reset','Erase '+catalog[k][1]+' progress','noteLink')}</div>`:`<h3>Exam backup</h3>
  <p>Save this exam’s notes, progress, simulator state, practice results and current quiz. Backups are plain text. Keep them private.</p>
  <div class="courseActions">${button('backup','Save backup','primary')}${button('upload','Restore','secondary')}
   ${button('reset','Reset exam','noteLink')}</div>
  ${file}`
  show(label,toggles+buttons+(core?'<details class="apMore"><summary>About Driftdeck and privacy</summary>'+aboutDriftdeck+'</details>':aboutDriftdeck),'Driftdeck')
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
  inform('Download requested. Check that Driftdeck-Aplus.json was saved. It holds both cores.')
 }
 function reviewBoth(file){
  exact(file,{format:0,version:0,core1:0,core2:0})
  if(file.version!==1)throw Error()
  for(const k of cores){
   if(!(file[k]?.version>=5))throw Error()
   validatePath(k,file[k])
  }
  upload={both:file}
  const counts=cores.map(k=>'<li>'+catalog[k][1]+' · '+apCourse.finished(k,file[k])+' of '+apCourse.lists[k].length+' lessons · '+file[k].level.filter(x=>x===5).length+' of '+units(k).length+' units</li>').join('')
  show('Restore both cores?',`<ul>${counts}</ul><p>This replaces both cores’ progress, notes, answers, timed exams and unfinished quizzes on this device, even if this backup is older than some of them. Save a backup of your current work first if you may need it.</p>${unreadable()}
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
  upload=null;screen='overview';paint();toast('Backup restored for both cores.')
 }
 const unreadable=()=>cores.some(k=>blocked[k]&&saved[k])?'<p><strong>This also replaces the saved record that could not be read.</strong> Use “Save unreadable copy” in Settings first if you may want it.</p>':''
 function reviewImport(obj,erase,keepVideo=false,keepAnswers=false){
  upload={obj,erase,keepVideo}
  const core=cores.includes(mode),name=core?catalog[mode][1]:catalog[mode][2],message='<p role="status" id="courseMessage"></p>'
  if(erase&&core)return show('Erase all '+name+' progress?',`<p>This permanently removes your ${name} lessons, unit quizzes, answers, notes, practice exams and archived activities from this device. ${catalog[cores.find(k=>k!==mode)][1]} is not affected.</p><p>You cannot undo this. Save a backup first if you may want it back.</p>${unreadable()}
   <div class="courseActions">${button('prefs','Cancel','primary')}${button('apply','Erase '+name+' progress','secondary danger')}</div>${message}`,'CompTIA A+')
  const video=mode==='net'?'':' This replaces the current timed exam, if any.'+(keepVideo?' This older backup keeps your current video scores.':' This includes video scores.')
  show(erase?'Reset this exam?':'Restore this exam?',`<p>${erase?'This clears the selected exam’s notes, practice history and quiz draft.':'This file contains '+obj.level.filter(x=>x===5).length+' completed units. It will replace this exam’s saved data.'}${video}${keepAnswers?' Your current per-question video history stays on this device.':''} Other exams are unaffected.</p>${core?unreadable():''}
   <div class="courseActions">${button('prefs','Cancel','secondary')}${button('apply',erase?'Reset '+catalog[mode][2]:'Restore '+catalog[mode][2],'primary')}</div>${message}`,catalog[mode][2])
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
 function pageTitle(){
  if(!cores.includes(mode))return 'Driftdeck'
  const x=records[mode].draft
  const name={overview:'Home',course:'Course',practice:'Practice',progress:'Your progress',lesson:apCourse.get(viewing)?.title,ask:'Questions · '+apCourse.get(viewing)?.title,
   quiz:x&&quizName(x),exam:'Practice exam',archive:'Archived activities',matching:'Archived activities',bench:'Archived activities'}[screen]
  return name+' · A+ '+catalog[mode][1]+' · Driftdeck'
 }
 function draw(focus){
  // Closing notes or settings doesn't navigate away from a playing lesson.
  if(!focus&&screen==='lesson'&&main.querySelector('.apLesson')?.dataset.lesson===viewing)return
  // Retire the previous checkpoint announcement without erasing timer or save notices.
  const previous=main.querySelector('#unitCheck .courseFeedback')?.textContent
  if(previous&&$('#studyStatus')?.textContent===previous)announceStudy('')
  const list=main.querySelector('#apList')
  if(list&&courseView.mode){
   courseView.q=$('#apFind').value
   if(!courseView.q.trim())courseView.open=[...list.querySelectorAll('.apUnit')].map(el=>el.open)
  }
  // A new page must wait for a new Play gesture before loading a player.
  topicVideos.stopPlayback()
  document.body.dataset.path=mode
  document.title=pageTitle()
  $('header').innerHTML=frame()
  main.innerHTML=(warnings[mode]?'<p class="alert44" role="alert">'+warnings[mode]+'</p>':'')+(mode==='choose'?launch():cores.includes(mode)?corePage():screen==='bench'?'<div class="coursePage">'+crumb()+'<article class="courseArticle bench">'+bench()+'</article></div>':screen==='unit'?lesson():screen==='quiz'?quizPage():overview())
  if(cores.includes(mode)&&screen==='course'){
   // Keep the units and search the learner left open.
   if(courseView.mode!==mode)courseView={mode,q:''}
   main.querySelectorAll('.apUnit').forEach((el,i)=>{el.open||=!!courseView.open?.[i]})
   if(courseView.q){$('#apFind').value=courseView.q;apCourse.search(courseView.q,mode,records)}
  }
  track()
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
  if(cores.includes(mode)){$('#unitFeedback').textContent='All three matched.';return}
  screen='bench';paint()
 }
 function guideBody(text){
  return text.split('\n').map(line=>'<p>'+escapeText(line)+'</p>').join('')
 }
 function guideRows(mod,part){
  return mod.guide.map((g,j)=>{
   const [code,title,body,prompt,answer]=g,why=g.at(-1)
   if(part!==undefined&&Math.floor(j*3/mod.guide.length)!==part)return ''
   const id=units(mode).length*15+extras(mode).findIndex(g=>g.item[0]===prompt)
   const mark=records[mode].last[id]
   const status=mark===1?'Last answer correct':mark===-1?'Review missed question':'Not tested'
   return `<section class="fieldGuide"><h3><span class="objective">${code}</span> ${escapeText(title)}</h3>${guideBody(body)}
    <details class="guideRecall"><summary>Recall · ${status}</summary><p>${escapeText(prompt)}</p>
    <details><summary>Reveal explanation</summary><p><strong>${escapeText(answer)}</strong> · ${escapeText(why)}</p></details></details></section>`
  }).join('')
 }
 function guideIndex(){
  const rows=units(mode).map((mod,j)=>{
   const level=records[mode].level[j],part=level<3?level:0
   const link=openUnit(j)?button('readUnit:'+j,'Open checkpoint '+(part+1),'secondary'):
    '<span class="courseMeta">Pass unit '+j+' to open these checkpoints.</span>'
   return `<details class="objectiveRow"><summary>${mod.name}<small>${examWeights[mode][j]}% of exam · ${mod.guide.length} objectives</small></summary>
    <div class="courseActions">${link}${button('cases:'+j,'Practice these objectives','noteLink')}</div>${guideRows(mod)}</details>`
  }).join('')
  show(catalog[mode][2]+' study guide','<p>Expand a unit to read its topics. Practice is available even for locked units.</p>'+rows,'Study plan')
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
  if(!run)return heading+'<p>Start with Guided for hints after a failed check. Choose Independent to practice without hints. '+(mode==='net'?'Both modes save your work and unlock the quiz after a successful repair.':'Both modes save your work.')+'</p><div class="courseActions">'+modes+'</div>'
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
  <div class="courseActions">${locked?(mode==='net'?button('step:4','Continue to unit quiz','primary'):button('archive','Back to archived activities','primary')):run.read?button('verify','Verify repair','primary'):''}
  ${button('newTicket','New attempt','noteLink')}${labLink(Repair.ids[id],'Advanced lab')}</div>`
 }
 function updateBench(action,i){
  const r=records[mode],id=unitId(mode,unit)
  if(screen!=='bench'||mode==='net'&&r.level[unit]<3)return
  const old=r.runs[unit],prior=r.level[unit]
  let run=old&&{...old,values:old.values.slice()}
  if(action==='ticket'&&!old)run=freshRun(id,1+Math.floor(Math.random()*999999),i===1)
  else if(action==='newTicket'){
   if(old&&!old.passed&&i!==1)return show('Replace this ticket?',`<p>A new attempt replaces this ticket and its settings. Your completed lessons stay complete.</p>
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
   if(panelState(id,run).ready){run.passed=true;if(mode==='net')r.level[unit]=Math.max(prior,4)}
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
 // The second half of a double-click must not act on whatever replaced the first target.
 document.addEventListener('click',e=>{
  if(e.detail>1&&cores.includes(mode)&&['ask','quiz','exam'].includes(screen)&&e.target.closest('button,summary,label,input')){e.preventDefault();e.stopImmediatePropagation()}
 },true)
 document.addEventListener('submit',e=>{
  if(e.target.id!=='apForm')return
  e.preventDefault();submitAnswer()
 })
 document.addEventListener('change',e=>{
  if(e.target.name==='apChoice'){picked=Number(e.target.value);problem='';if($('#apNeed'))$('#apNeed').textContent=''}
 })
 document.addEventListener('input',e=>{
  if(e.target.id==='apFind')apCourse.search(e.target.value,mode,records)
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
  if(act==='pick')return choose(arg,cores.includes(arg)&&cores.includes(mode)&&destinations.some(d=>d[0]===screen)?screen:'overview')
  if(act==='returnExam'&&cores.includes(arg)&&records[arg].exam){
   return choose(arg,'exam')
  }
  if(act==='prefs')return preferences()
  if(!paths.includes(mode))return
  const r=records[mode],x=r.draft
  if(act.startsWith('exam'))return examAction(act,i)
  switch(act){
   case 'desk':if(cores.includes(mode))return serviceDesk.open(mode,r.desk,savePath)
    return
   case 'nav':if(destinations.some(d=>d[0]===arg)){if(screen!=='lesson')courseView.q='';screen=arg;paint()}return
   case 'lesson':return openLesson(arg)
   case 'ask':return openQuestions(arg)
   case 'askNew':return openQuestions(arg,true)
   case 'askNext':picked=null;problem='';return nextLessonQuestion()
   case 'continue':{
    const s=apCourse.next(mode,r)
    if(s.kind==='lesson'||s.kind==='check')return openLesson(s.L.id)
    screen='overview';return paint()
   }
   case 'quizInfo':return toast(openUnit(i)?'Complete the lessons in this unit to open its quiz.':'Pass the '+units(mode)[i-1].name+' quiz first.')
   case 'again':if(x)return makeQuiz(x.type==='spaced'?'missed':x.type,x.unit,true);return
   case 'archive':if(cores.includes(mode)){screen='archive';paint()}return
   case 'oldLab':case 'oldMatch':
    if(!cores.includes(mode)||!units(mode)[i])return
    unit=i;permutation=shuffle([0,1,2]);matchOrder=shuffle([0,1,2]);screen=act==='oldLab'?'bench':'matching';return paint()
   case 'advanced':return advanced.open(mode)
   case 'reports':return apTools.list()
   case 'guide':return guideIndex()
   case 'cases':if(modal.open)modal.close();return makeQuiz('cases',i)
   case 'ticket':case 'probe':case 'verify':case 'bit':case 'inspect':case 'newTicket':return updateBench(act,i)
   case 'home':screen='overview';return paint()
   case 'keepTicket':modal.close();return main.querySelector('[data-act="course-newTicket"]')?.focus()
   case 'readUnit':return startUnit(i,r.level[i]<3?r.level[i]:0)
   case 'unit':return startUnit(i)
   case 'step':return startUnit(unit,i)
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
   case 'weak':case 'domain':case 'final':case 'mixed':case 'missed':return makeQuiz(act,arg===undefined?0:i)
   case 'replace':if(pending)makeQuiz(...pending,true);return
   case 'repeat':
    if(x?.type==='final')return makeQuiz('final',x.unit,true)
    if(x){const ids=shuffle(x.ids.slice());r.draft={...x,ids,pos:0,picks:[],order:ids.map(choiceOrder)};savePath();paint()}return
   case 'resume':if(x){picked=null;problem='';screen='quiz';paint()}return
   case 'answer':
    if(mode!=='net'||!inProgress(x)||x.picks.length!==x.pos)return
    {
     const id=x.ids[x.pos],first=r.first[id],last=r.last[id]
     x.picks.push(i);mark(r,id,i)
     if(!savePath()){
      x.picks.pop();r.first[id]=first;r.last[id]=last
      warnings[mode]='Answer not saved. Check storage and other open windows, then select your answer again.'
      render(false);main.querySelector('[data-act="course-answer:'+i+'"]').focus();return
     }
     render(false);main.querySelector('[data-act="course-next"]').focus()
     announceStudy(main.querySelector('.courseFeedback').innerText)
     return
    }
   case 'next':
    if(!inProgress(x)||x.picks.length!==x.pos+1)return
    picked=null;problem=''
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
   case 'backup':
    if(blocked[mode]&&saved[mode]){
     download('Driftdeck-'+mode+'-unreadable.json',saved[mode])
     return inform('Download requested. Keep this file. A later version of Driftdeck may be able to read it.')
    }
    return exportTrack(mode,r)
   case 'upload':return $('#courseImport').click()
   case 'reset':return reviewImport(blank(mode),true)
   case 'apply':
    if(upload?.both&&cores.includes(mode))return restoreBoth(upload.both)
    if(!upload||upload.obj.path!==mode)return
    if(!writePath(mode,upload.obj,true,upload.keepVideo)){$('#courseMessage').textContent='Could not save your changes. No data was replaced.';return}
    if(upload.erase)remindLater(mode,7);records[mode]=upload.obj;const done=upload.erase?'Progress erased.':'Backup restored.';upload=null;screen='overview';paint();if(cores.includes(mode))toast(done);return
  }
 })
 try{const k=localStorage.getItem(lastKey);if(cores.includes(k)){mode=k;unit=current(k)}}catch{}
 return {draw,security:()=>mode==='security'}
})()

