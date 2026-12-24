// CompTIA A+ course model and screens. One lesson covers one topic: watch or read,
// answer five questions, go on. courses.js owns saved records and actions.
// Functions here only read a record and return markup.
const apCourse=(()=>{
 const ASK=5,PASS=4
 const e=escapeText
 const btn=(act,text,cls='',label='',attr='')=>B('course-'+act,text,cls,label,attr)
 const units={},lists={},byId=new Map()
 for(const path of ['core1','core2']){
  units[path]=courseUnits.filter(u=>u.path===path)
  lists[path]=units[path].flatMap((u,unit)=>{
   const codes=u.guide.map(g=>g[0])
   const videos=topicVideoData.videos[path].filter(v=>codes.includes(v.objective))
   return videos.map((v,n)=>{
    const c=v.lesson
    const words=[c.means,c.why,...c.how,c.example,c.mistake,...c.terms.flat()].join(' ').split(/\s+/).length
    const topic=codes.indexOf(v.objective)
    const L={id:v.video,path,unit,n,of:videos.length,v,title:c.title,objective:v.objective,topic:u.guide[topic][1],
     first:videos.findIndex(x=>x.objective===v.objective)===n,part:Math.floor(topic*3/codes.length),
     read:Math.ceil(words/170)+4,watch:Math.round(topicVideos.minutes(v))+4}
    byId.set(v.video,L)
    return L
   })
  })
 }
 const get=id=>byId.get(id)
 const inUnit=(path,i)=>lists[path].filter(L=>L.unit===i)
 const running=c=>!!c&&c.pos<c.ids.length
 const open=(r,i)=>i===0||r.level[i-1]===5
 // Work finished in an earlier version always counts. Levels 1 and 2 are the old
 // checkpoints, 3 and 4 mean all three were done, 5 is a passed unit.
 function done(r,L){
  return (r.lessons[L.id]?.[2]??0)>=PASS||r.level[L.unit]>=3||L.part<r.level[L.unit]||r.videoBest[L.id]>=L.v.base
 }
 const finished=(path,r)=>lists[path].filter(L=>done(r,L)).length
 const quizReady=(path,r,i)=>open(r,i)&&(r.level[i]>=3||inUnit(path,i).every(L=>done(r,L)))
 // The single next step in the course, before exams and review are considered.
 function next(path,r){
  if(running(r.check))return {kind:'check',L:get(r.check.id)}
  const i=r.level.findIndex(l=>l<5)
  if(i<0)return {kind:'done'}
  const L=inUnit(path,i).find(L=>!done(r,L))
  return L&&!quizReady(path,r,i)?{kind:'lesson',L}:{kind:'quiz',unit:i}
 }
 // After a lesson, prefer the one that follows it in the unit.
 function after(L,r){
  const rest=inUnit(L.path,L.unit).filter(x=>!done(r,x))
  if(quizReady(L.path,r,L.unit)&&r.level[L.unit]<5)return {kind:'quiz',unit:L.unit}
  const x=rest.find(x=>x.n>L.n)||rest[0]
  return x?{kind:'lesson',L:x}:next(L.path,r)
 }
 const time=L=>'About '+L.read+' minutes with the reading, or '+L.watch+' with the video'
 const bar=(value,max,label)=>`<progress max="${max}" value="${value}" aria-label="${label}"></progress>`
 const plural=(n,word)=>n+' '+word+(n===1?'':'s')

 const setName=x=>x.type==='final'?'Unfinished unit quiz':'Unfinished practice'

 /* Home */
 function home(m){
  const {path,r,core,code,step}=m,list=lists[path],n=finished(path,r),passed=r.level.filter(l=>l===5).length
  return `<div class="apPage apHome">${m.nudge}
   <section class="apNext"><p class="apKicker">${step.kicker}</p><h1 tabindex="-1">${step.title}</h1>
    ${step.lines.map(t=>'<p>'+t+'</p>').join('')}${btn(step.act,step.label,'primary')}</section>
   ${m.fresh?'':`<section class="apBlock"><h2>Course progress</h2>${bar(n,list.length,core+' lessons completed')}
    <p>${n} of ${list.length} lessons completed · ${passed} of ${r.level.length} unit quizzes passed</p></section>`}
   ${m.set||m.review?`<section class="apBlock"><h2>Review</h2>
    ${m.set?`<p class="apLine"><span>${setName(m.set)} · question ${m.set.pos+1} of ${m.set.ids.length}</span>${btn('resume',m.set.type==='final'?'Continue quiz':'Continue practice','noteLink')}</p>`:''}
    ${m.review?`<p class="apLine"><span>${plural(m.review,'question')} to revisit</span>${btn('missed','Review mistakes','noteLink')}</p>`:''}</section>`:''}
  </div>`
 }

 /* Course */
 function row(L,r,current,tag=''){
  const complete=done(r,L),status=complete?'Completed':current?(r.at===L.id||r.check?.id===L.id?'Continue':'Next'):Math.round(topicVideos.minutes(L.v))+' min video'
  return `<li>${btn('lesson:'+L.id,`<span class="apNum">${complete?I('Check',16):L.n+1}</span><span class="apName">${e(L.title)}${tag?'<small>'+tag+'</small>':''}</span><span class="apState">${status}</span>`,'apRow'+(current?' here':''),`Lesson ${L.n+1}. ${L.title}. ${tag?tag+'. ':''}${status}`,current?'aria-current="step"':'')}</li>`
 }
 function outline(path,r,i,here){
  const step=next(path,r),current=here||(step.L?.unit===i?step.L.id:''),ready=quizReady(path,r,i),level=r.level[i]
  let topic=''
  const rows=inUnit(path,i).map(L=>{
   const head=L.objective===topic?'':`<li class="apTopic">${L.objective} ${e(L.topic)}</li>`
   topic=L.objective
   return head+row(L,r,L.id===current)
  }).join('')
  const state=level===5?'Passed · '+r.best[i]+' of 5':ready?'Ready':'After the lessons'
  return `<ol class="apLessons">${rows}<li class="apTopic">Finish the unit</li>
   <li>${btn(ready?'final:'+i:'quizInfo:'+i,`<span class="apNum">${level===5?I('Check',16):''}</span><span class="apName">Unit quiz</span><span class="apState">${state}</span>`,'apRow'+(ready?level<5?' here':'':' off'),'Unit quiz. '+state,ready?'':'aria-disabled="true"')}</li></ol>`
 }
 function course(path,r,core,code){
  const active=r.level.findIndex(l=>l<5)
  return `<div class="apPage"><h1 tabindex="-1">CompTIA A+ ${core}</h1><p class="apSub">Exam ${code} · ${lists[path].length} lessons in ${r.level.length} units</p>
   <label class="apSearch">Find a lesson<input id="apFind" type="search" autocomplete="off" spellcheck="false" maxlength="100" placeholder="Try wifi, memory or 2.3"></label>
   <p id="apCount" role="status" class="sr"></p><div id="apList">${unitList(path,r,active)}</div>
   ${r.runs.some(Boolean)||r.desk.some(t=>t.best!==null)?`<p class="apHint">Labs are no longer part of the course. Your earlier work is kept.</p>${btn('archive','Archived activities','noteLink')}`:''}</div>`
 }
 function unitList(path,r,active){
  return units[path].map((u,i)=>{
   const all=inUnit(path,i),n=all.filter(L=>done(r,L)).length,isOpen=open(r,i)
   const state=r.level[i]===5?'Completed':!isOpen?'Opens after unit '+i:n?n+' of '+all.length+' lessons':all.length+' lessons'
   return `<details class="apUnit" ${i===active?'open':''}><summary><h2>${i+1}. ${e(u.name)}</h2><span>${state}</span></summary>
    ${isOpen?'':`<p class="apHint">You can read these lessons now. Their questions open after you pass the ${e(units[path][i-1].name)} quiz.</p>`}
    ${outline(path,r,i)}${r.notes[i].trim()?btn('notes:'+i,'Your notes for this unit','noteLink'):''}</details>`
  }).join('')
 }
 const squash=s=>s.toLowerCase().replace(/[’']/g,'').replace(/([a-z0-9])[-/](?=[a-z0-9])/g,'$1')
 const tokens=s=>squash(s).match(/[a-z0-9+#]+(?:\.[a-z0-9]+)*/g)||[]
 const filler=new Set('a an the is are what whats how do does i to of for in on and my with'.split(' '))
 let index
 function find(query,path){
  index??=[...byId.values()].map(L=>{
   const c=L.v.lesson
   return {L,title:new Set(tokens(L.title+' '+L.v.title+' '+L.objective+' '+L.topic)),terms:new Set(tokens(c.terms.map(t=>t[0]).join(' '))),
    text:new Set(tokens([c.means,c.why,...c.how,c.example,c.mistake,...c.terms.map(t=>t[1])].join(' ')))}
  })
  let words=tokens(query)
  if(words.some(w=>!filler.has(w)))words=words.filter(w=>!filler.has(w))
  if(!words.length)return []
  const score=(x,w)=>{
   const forms=[w,w+'s',w.replace(/s$/,'')]
   const whole=set=>forms.some(f=>set.has(f)),starts=set=>w.length>2&&[...set].some(t=>t.startsWith(w))
   return whole(x.title)?8:whole(x.terms)?6:starts(x.title)?4:whole(x.text)?2:starts(x.text)||starts(x.terms)?1:0
  }
  const hits=index.map(x=>{
   const s=words.map(w=>score(x,w)),matched=s.filter(Boolean).length
   return {L:x.L,matched,s:s.reduce((a,b)=>a+b)+(x.L.path===path?.5:0)}
  }).filter(x=>x.matched).sort((a,b)=>b.matched-a.matched||b.s-a.s)
  // A longer question rarely matches word for word. Then show the closest few.
  const full=hits.filter(x=>x.matched===words.length)
  return (full.length?full.slice(0,25):hits.filter(x=>x.matched*2>=words.length).slice(0,8)).map(x=>x.L)
 }
 function search(query,path,records){
  const list=$('#apList'),hits=find(query,path)
  if(!query.trim()){
   $('#apCount').textContent=''
   list.innerHTML=unitList(path,records[path],records[path].level.findIndex(l=>l<5));return
  }
  $('#apCount').textContent=hits.length?plural(hits.length,'lesson')+' found':'No lessons found'
  list.innerHTML=hits.length?'<ol class="apLessons">'+hits.map(L=>row(L,records[L.path],false,(L.path==='core1'?'Core 1':'Core 2')+' · '+e(units[L.path][L.unit].name))).join('')+'</ol>':
   '<p class="apHint">No lessons found. Try one word, such as printer, or an objective number, such as 2.3.</p>'
 }

 /* Lesson */
 const basics={core1:{'2-0':'0hd6_bx0ydo','2-1':'yubEz-ZEVwY','2-2':'HwUqCZFx6wk','2-3':'_qGlbfZ44hg','2-4':'RRFjKXxYJdM','2-5':'aTuaEk5hnAs','2-6':'nU5ko6cQWmc','3-0':'JylKt1N6o0I','3-1':'dbxM_LFMXpw','3-2':'UfLNl8-c9VM','3-3':'gK0SYCnWoIM','3-4':'TgUxAM8rjyg','3-5':'JGuVE-3CvT4','3-6':'ctAOL7WyEUY','3-7':'UjJwjjwa6Q0'},
  core2:{'1-0':'lwCu2rpXP1E','1-1':'iLgAwxmTSzI','1-2':'iyUyHTelPeQ','1-3':'1OlbYiS-xHY','1-4':'uvreKWR__FA','1-5':'e0KInDq-6Pw','1-6':'SoDrALxWWTg','1-7':'KUD7v9nHiL4','1-8':'ig0X_dR68Ac'}}
 // The former checkpoint readings, three per unit, now sit with the matching lesson.
 const checkpoints={core1:['14iM8lLBS0c','1LADZLBV3vo','Iis2-_89YvQ','HwUqCZFx6wk','lAHqO9sDVy4','nU5ko6cQWmc','JylKt1N6o0I','UfLNl8-c9VM','gK0SYCnWoIM','xXOIdDWUNGU','KZxAY5ssUxc','XzNnFbY0dMQ','KXZu72i1eX8','HgeURynWn_w','VBDS_kOHhVk'],
  core2:['iyUyHTelPeQ','e0KInDq-6Pw','kLIUVFTTdcA','4U0WRPkDPhM','xU_OoSXTVHA','SR7tw10W5YU','qIenQsBAg2U','B7JZ6rfH06Q','OCLOLvwgdMY','AhcQlR73Bo4','xJc7-KM-Fsk','EzjHn6vvrsI']}
 const figure=(labels,caption)=>`<figure class="lessonFigure">${caption?'<figcaption>'+caption+'</figcaption>':''}<ol>${labels.map((text,i)=>'<li>'+(i?I('ChevronRight',16):'')+'<span>'+e(text)+'</span></li>').join('')}</ol></figure>`
 function reading(L,level='h2'){
  const c=L.v.lesson,h=t=>`<${level}>${t}</${level}>`
  return `${h('What you need to know')}<p>${e(c.means)}</p><p>${e(c.why)}</p>
   ${h('How it works')}${c.flow?figure(c.flow):''}<ul class="apPoints">${c.how.map(t=>'<li>'+e(t)+'</li>').join('')}</ul>
   ${h('Example')}<p>${e(c.example)}</p>${h('Common mistake')}<p>${e(c.mistake)}</p>
   ${h('Words in this lesson')}<dl class="apTerms">${c.terms.map(([a,b])=>'<div><dt>'+e(a)+'</dt><dd>'+e(b)+'</dd></div>').join('')}</dl>`
 }
 function extra(L){
  const parts=[]
  for(const [key,id] of Object.entries(basics[L.path]))if(id===L.id){
   const [domain,chapter]=key.split('-').map(Number)
   parts.push(workedSteps.foundations(L.path,domain,chapter,true))
  }
  checkpoints[L.path].forEach((id,j)=>{
   if(id!==L.id)return
   const u=units[L.path][Math.floor(j/3)],s=j%3,item=u.ideas[s],[name,info,prompt,,actions,reason]=item
   const [caption,...sequence]=u.examples[s]
   const q=Object.assign([prompt,actions[s],...actions.filter((_,n)=>n!==s),reason],{reviewId:item.reviewId})
   parts.push(`<details class="apWorked"><summary>${e(name)} in practice</summary><p class="courseReading">${e(info)}</p>${figure(sequence,caption)}${workedSteps.exercise(q)}</details>`)
  })
  if(L.first){
   const g=units[L.path][L.unit].guide.find(g=>g[0]===L.objective)
   parts.push(workedSteps.render(L.path,L.objective),`<details class="apWorked"><summary>Objective ${L.objective} in brief</summary>${g[2].split('\n').map(t=>'<p>'+e(t)+'</p>').join('')}</details>`)
  }
  const html=parts.join('')
  return html?`<section class="apExtra"><h2>Optional extras</h2><p>Not needed for the questions. Open one if you want another example.</p>${html}</section>`:''
 }
 function finish(L,r){
  const complete=done(r,L),row=r.lessons[L.id],mine=running(r.check)&&r.check.id===L.id
  if(!open(r,L.unit))return `<section class="apFinish"><h2>You’re reading ahead</h2><p>Questions for this unit open after you pass the ${e(units[L.path][L.unit-1].name)} quiz.</p>${btn('continue','Go to my current lesson','primary')}</section>`
  if(complete&&!mine){
   const x=after(L,r)
   return `<section class="apFinish"><h2>Lesson completed</h2><p>${row?.[3]?'Best score '+row[2]+' of '+ASK+'.':'You finished this in an earlier version of Driftdeck.'}</p>
    <div class="courseActions">${go(x)}${btn('ask:'+L.id,'Practice these questions','secondary')}${btn('notes:'+L.unit,'Notes','noteLink')}</div></section>`
  }
  return `<section class="apFinish"><h2>Check your understanding</h2><p>${mine?'You are on question '+(r.check.pos+1)+' of '+ASK+'.':ASK+' questions. Get '+PASS+' right to finish this lesson. You can try as often as you like.'}</p>
   <div class="courseActions">${btn('ask:'+L.id,mine?'Continue questions':row?'Try the questions again':'Start questions','primary')}${btn('notes:'+L.unit,'Notes','noteLink')}</div></section>`
 }
 // One button for the step that follows, whatever it is.
 function go(x){
  return x.kind==='lesson'?btn('lesson:'+x.L.id,'Next lesson','primary','Next lesson. '+x.L.title):
   x.kind==='check'?btn('ask:'+x.L.id,'Continue questions','primary'):
   x.kind==='quiz'?btn('final:'+x.unit,'Take the unit quiz','primary'):btn('nav:overview','Go to Home','primary')
 }
 const upNext=x=>x.kind==='lesson'?['Next: '+e(x.L.title)]:x.kind==='quiz'?['All lessons in this unit are done. The unit quiz has 5 questions and you need 4 right.']:[]
 function lesson(L,r,origin=''){
  return `<div class="apPage apLesson" data-lesson="${L.id}">
   ${origin?'<p class="apWhere">'+origin+'</p>':''}<details class="apOutline"><summary>${L.path==='core1'?'Core 1':'Core 2'} · ${e(units[L.path][L.unit].name)} · Lesson ${L.n+1} of ${L.of}</summary>${outline(L.path,r,L.unit,L.id)}</details>
   <article><h1 tabindex="-1">${e(L.title)}</h1><p class="apSub">${time(L)}</p>
   ${topicVideos.html(L.v)}${reading(L)}${extra(L)}<p class="apSub">Exam objective ${L.objective}, ${e(L.topic)}</p>${finish(L,r)}</article></div>`
 }

 /* Questions. The key never reaches the page before an answer is submitted. */
 const quote=t=>'“'+e(t)+'”'
 function ask(a){
  const {q,order,reply,pos,len}=a,answered=reply!==undefined
  const rows=order.map((j,n)=>{
   const right=answered&&j===0,mine=answered&&j===reply
   const tag=right?I('Check',16)+(mine?'Your answer, correct':'Correct answer'):mine?I('X',16)+'Your answer':''
   return `<label class="apOption${right?' isRight':mine?' isWrong':''}"><input type="radio" name="apChoice" value="${n}" ${answered?'disabled':''} ${mine||!answered&&a.picked===n?'checked':''}><span>${e(q[j+1])}</span>${tag?'<strong>'+tag+'</strong>':''}</label>`
  }).join('')
  let result=''
  if(answered){
   const others=[1,2,3].filter(j=>j!==reply)
   result=`<section class="apFeedback ${reply===0?'isRight':'isWrong'}"><h2 tabindex="-1" id="apResult">${reply===0?'Correct':'Not quite'}</h2>
    ${reply&&q.wrong?'<p>You chose '+quote(q[reply+1])+'. '+e(q.wrong[reply-1])+'</p>':''}
    <p>${reply?'The answer is '+quote(q[1])+'. ':''}${e(q.at(-1))}</p>
    ${q.wrong?`<details><summary>Why the other answers don’t fit</summary><ul>${others.map(j=>'<li><strong>'+e(q[j+1])+'</strong> '+e(q.wrong[j-1])+'</li>').join('')}</ul></details>`:''}
    <div class="courseActions">${btn(a.next,pos+1===len?'See results':'Next question','primary')}${a.read||''}</div></section>`
  }
  return `<div class="apPage apAsk"><p class="apWhere">${btn(a.back,I('ArrowLeft',16)+a.backLabel,'courseBack')}<span>${a.where}</span></p>
   <p class="apCount" id="apCountText">Question ${pos+1} of ${len}</p>${bar(pos+(answered?1:0),len,'Questions answered')}
   <form id="apForm"><h1 id="apPrompt" tabindex="-1" aria-describedby="apCountText">${e(q[0])}</h1><div class="apOptions" role="radiogroup" aria-labelledby="apPrompt">${rows}</div>
   ${answered?'':`<p id="apNeed" role="alert">${a.problem||''}</p><button class="primary" type="submit">Check answer</button>`}</form>${result}${apTools.report(q)}</div>`
 }
 // rows: [question, chosen option index, lesson or undefined]
 function results(m){
  const missed=m.rows.filter(([,a])=>a!==0)
  return `<div class="apPage apResults"><p class="apKicker">${m.where}</p><h1 tabindex="-1">${m.rows.length-missed.length} of ${m.rows.length} correct</h1>
   ${m.lines.map(t=>'<p>'+t+'</p>').join('')}<div class="courseActions">${m.actions}</div>
   ${missed.length?`<h2>Go over these</h2>${missed.map(([q,a,L])=>`<section class="apMiss"><h3>${e(q[0])}</h3>
    <p>You chose ${quote(q[a+1])}.${q.wrong?' '+e(q.wrong[a-1]):''}</p><p>Answer: ${quote(q[1])}. ${e(q.at(-1))}</p>${L?btn('lesson:'+L.id,'Read the lesson: '+e(L.title),'noteLink'):''}</section>`).join('')}`:''}</div>`
 }

 /* Practice */
 function practice(m){
  const item=(act,name,text,time,off='')=>`<li>${off?`<div class="apChoice off"><span class="apName">${name}<small>${off}</small></span></div>`:
   btn(act,`<span class="apName">${name}<small>${text}</small></span><span class="apState">${time}</span>`,'apChoice')}</li>`
  const list=units[m.path]
  return `<div class="apPage"><h1 tabindex="-1">Practice</h1><p class="apSub">Practice never changes your lessons or locks anything.</p>
   ${m.set?`<p class="apLine"><span>${setName(m.set)} · question ${m.set.pos+1} of ${m.set.ids.length}</span>${btn('resume',m.set.type==='final'?'Continue quiz':'Continue practice','noteLink')}</p>`:''}
   <ul class="apChoices">
   ${item('mixed','Quick practice','10 mixed questions from the units you have opened','About 8 minutes')}
   ${item('missed','Review mistakes',plural(m.review,'question')+' to revisit'+(m.due?', '+m.due+' due today':''),'About '+plural(Math.max(1,Math.ceil(Math.min(m.review,10)*.8)),'minute'),m.review?'':m.later?'Nothing to review today. '+plural(m.later,'question')+' you missed will come back later for a quick check.':'Nothing to review. Questions you miss in lessons and practice appear here. Exam answers stay with the exam results.')}
   ${item('weak:'+m.weakest,'Weakest topic',m.weakest<0?'':e(list[m.weakest].name),'About 8 minutes',m.weakest<0?'Shows up after you answer 5 questions in two or more units.':'')}
   ${item('examOpen','Practice exam',m.exam,'90 minutes')}</ul>
   <details class="apMore"><summary>More options</summary><h2>Practice one unit</h2><div class="apChips">${list.map((u,i)=>btn('cases:'+i,e(u.name),'secondary')).join('')}</div>
   <h2>Other question types</h2><p>Choose two answers, or put steps in order.</p>${btn('advanced','Select two and ordering','secondary')}</details></div>`
 }

 /* Progress */
 function progress(m){
  const {path,r}=m,list=lists[path],n=finished(path,r),passed=r.level.filter(l=>l===5).length
  const stat=(label,value)=>`<div><dt>${label}</dt><dd>${value}</dd></div>`
  return `<div class="apPage"><h1 tabindex="-1">Your progress</h1><p class="apSub">CompTIA A+ ${m.core} · ${m.code}</p>
   <section class="apBlock"><h2>Course</h2>${bar(n,list.length,m.core+' lessons completed')}<dl class="apStats">${stat('Lessons completed',n+' of '+list.length)}${stat('Unit quizzes passed',passed+' of '+r.level.length)}</dl></section>
   <section class="apBlock"><h2>Questions</h2>${m.answered?`<dl class="apStats">${stat('Different questions answered',m.answered)}${stat('Right on the first try',m.firstTry)}${m.recent?stat('Your latest 20 new questions',m.recent):''}${stat('To review',m.review)}</dl>${m.review?btn('missed','Review mistakes','secondary'):''}`:'<p>Your results appear here after you answer questions in a lesson or in practice.</p>'}</section>
   <section class="apBlock"><h2>Exam topics</h2><p>From lessons, unit quizzes and practice. Practice exams are listed below.</p><table class="apDomains"><thead><tr><th scope="col">Topic</th><th scope="col">Share of exam</th><th scope="col">Latest answers right</th></tr></thead><tbody>${m.domains.map(d=>`<tr><th scope="row">${e(d.name)}</th><td>${d.weight}%</td><td>${d.text}</td></tr>`).join('')}</tbody></table>
   <p>${m.weakest<0?'“Limited data” means fewer than 5 questions answered.':'Weakest so far: '+e(units[path][m.weakest].name)+'. '}</p>${m.weakest<0?'':btn('weak:'+m.weakest,'Practice this topic','secondary')}</section>
   <section class="apBlock"><h2>Practice exams</h2>${m.exams}${m.reviewExam?btn('examOpen','Review your latest exam','secondary'):''}<p>These are practice percentages. CompTIA uses a different scale, so they cannot predict your exam result.</p></section></div>`
 }
 return {ASK,PASS,lists,units,get,inUnit,open,done,finished,running,quizReady,next,after,go,upNext,time,home,course,search,find,lesson,reading,ask,results,practice,progress}
})()
