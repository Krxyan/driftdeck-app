// Editorial metadata belongs to the question, never to a learner's attempt.
// Keep identifiers stable when changing wording. The bank indices also key saved answers.
const checkpointPrompt=unit=>'Which example best illustrates “'+unit[0]+'”?'
const reviewInventory=(()=>{
 const statuses=REVIEWDATA
 const rows=[]
 function add(item,id,bank,objective,prompt){
  const review=statuses[id]?.review??'unreviewed'
  if(/^220-120[12]-/.test(id))item.reviewId=id
  item.review=review
  rows.push({id,bank,objective,review,prompt})
 }
 bank.forEach((item,i)=>add(item,'sec-'+i,'SY0-801 practice',item.obj,item.q))
 examBank.forEach((item,i)=>add(item,'exam-'+i,'SY0-801 exam',data[item.l].obj,item.q))
 data.forEach((lesson,i)=>lesson.units.forEach((unit,j)=>
  add(unit,'check-'+i+'-'+j,'SY0-801 checkpoints',lesson.obj,checkpointPrompt(unit))))
 for(const unit of courseUnits){
  const code={core1:'220-1201',core2:'220-1202',net:'N10-009'}[unit.path]
  // Unit-wide items have a domain only. Never infer a more specific mapping.
  const domain=unit.guide[0][0].split('.')[0]+'.0'
  for(const key of ['ideas','questions','finals','alternate','guide']){
   unit[key].forEach((item,i)=>{
    const objective=key==='guide'?item[0]:domain
    const label={ideas:'checkpoints',questions:'practice',finals:'final',alternate:'alternate final',guide:'guide'}[key]
    add(item,[code,domain,key,i].join('-'),code+' '+label,objective,item[key==='guide'?3:key==='ideas'?2:0])
    if(key==='ideas'){
     item.match={}
     add(item.match,[code,domain,'matching',i].join('-'),code+' matching',domain,item[3])
    }
   })
  }
 }
 for(const [path,items] of Object.entries(coursePractice)){
  const code=path==='core1'?'220-1201':'220-1202'
  items.forEach((item,i)=>{
   add(item,code+'-applied-'+i,code+' practice',item[0],item[1])
   item.meta={core:path,domain:parseInt(item[0]),objective:item[0],type:'single',correct:0,
    difficulty:practiceLevels[path][i],reading:code+' '+item[0]}
  })
 }
 for(const item of transferData){
  const exam='220-120'+item.core
  add(item,exam+'-transfer-'+item.id,exam+' applied readings',item.objective,item.question)
 }
 for(const [path,cards] of Object.entries(workedData)){
  const exam=path==='core1'?'220-1201':'220-1202'
  for(const [code,card] of Object.entries(cards))
   card.questions.forEach((q,i)=>add(q,exam+'-worked-'+code+'-'+i,exam+' worked checks',code,q[0]))
 }
 for(const [path,domains] of Object.entries(foundationData)){
  const exam=path==='core1'?'220-1201':'220-1202'
  for(const [domain,chapters] of Object.entries(domains))
   chapters.forEach((c,i)=>c.questions.forEach((q,j)=>add(q,exam+'-basics-'+domain+'-'+i+'-'+j,exam+' foundations',domain+'.0',q[0])))
 }
 bootCases.forEach((row,i)=>add(row,'220-1201-boot-'+i,'220-1201 Boot cases','5.0',row[0]))
 serviceData.forEach((c,i)=>{
  const exam=i<10?'220-1201':'220-1202'
  for(const field of ['diagnosis','action','retest'])
   add(c[field],exam+'-service-'+i+'-'+field,exam+' help desk',c.code,c.title+' · '+field)
 })
 for(const [path,rows] of Object.entries(reservedData)){
  const code=path==='core1'?'220-1201':'220-1202'
  rows.forEach((row,i)=>add(row,code+'-reserved-'+i,code+' exam',row[0],row[1]))
 }
 advanced.register(add)
 windowsTools.register(add)
 topicVideos.inventory(add)
 sprints.forEach((s,i)=>add(s,'weekly-'+i,'Weekly checkpoints','',s.ask))
 missions.forEach(m=>add(m.quiz,m.id,'Portfolio checkpoints','',m.quiz[0]))
 roomData.forEach((m,i)=>add(m,'soc-'+i,'SOC decisions','',m.brief))
 return rows
})()
