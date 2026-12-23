let chartMode=null,monthPage=0,folded45=false
let native45=location.origin==='https://daywatch.invalid'&&!!window.chrome?.webview,full45=native45
function screens45(){
 const full=native45?full45:!!document.fullscreenElement
 const label=(full?'Exit':'Enter')+' full screen (F11)',icon=full?'Minimize':'Maximize'
 const ctl=(action,key,name)=>`<a href="https://daywatch.invalid/display/${action}" target="_blank" rel="noopener noreferrer" class="ddTool win-${action}" aria-label="${name}" title="${name}">${I(key,17)}</a>`
 return native45?(full?ctl('minimize','Minus','Minimize window'):'')+ctl('toggle',icon,label)+(full?ctl('close','X','Close Driftdeck'):''):B('screen45',I(icon,17),'ddTool',label,'title="'+label+'"')
}
function syncScreen45(){
 const el=document.getElementById('signalHost')?.shadowRoot.querySelector('.ddScreen')||$('.ddScreen')
 if(!el)return
 const focus=el.contains(document.activeElement)
 el.innerHTML=screens45()
 if(focus)el.querySelector('.win-toggle,button')?.focus({preventScroll:true})
}
window.syncDriftScreen=full=>{native45=true;full45=full;syncScreen45()}
document.addEventListener('fullscreenchange',syncScreen45)
async function fullscreen45(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{toast('Use F11 to toggle full screen in your browser.')}
}
const groups45=[[[0,'Overview','LayoutGrid'],[1,'Study plan','Route'],[2,'Practice','Target'],[9,'Review','Layers'],[4,'Notes','NotebookPen']],[[7,'Weekly labs','SquareTerminal'],[3,'Projects','FolderClosed'],[11,'SOC cases','Radar']]]
function navigation45(){
 const here=[0,1,2,3,4,0,3,7,7,9,2,11,11][page]
 const item=(act,name,key,current=false,extra='')=>B(act,I(key,18)+'<span>'+name+'</span>'+extra,'ddLink',name,'title="'+name+'"'+(current?' aria-current="page"':''))
 const links=groups45.map(items=>'<div class="ddGroup">'+items.map(([p,label,key])=>item('page:'+p,label,key,p===here,p===9&&dueList().length?'<b>'+dueList().length+'</b>':'')).join('')+'</div>').join('')
 const cells=progressDots()
 const n=total(),blank=n===0&&S.levels.every(v=>!v)
 const status=n+' of 60 sessions complete. Open progress'
 const cue=blank?'<small class="firstDot">Pass the first quiz to fill a dot.</small>':''
 return `${links}
 <div class="ddBase">
 ${B('stats',I('ChartColumn',19)+'<span>Course progress <b>'+n+'/60</b></span><span class="domainDots" aria-hidden="true">'+cells+'</span>'+cue,'ddProgress',status,'title="'+status+'"')}
 ${item('resources','Resources','Library')+item('settings','Settings','Settings')}</div>`
}
function topBar(){
 const heading=['Overview','Study plan','Practice','Projects','Notes','Lesson','Project lab','Weekly labs','Weekly lab','Review','Practice exam','SOC cases','Investigation'][page]
 const exp=folded45?'Expand sidebar':'Collapse sidebar'
 const calendarDate=fmt(now(),{weekday:'short',month:'short',day:'numeric'})
 return `<aside class="ddRail" aria-label="Study navigation">
 ${B('page:0',logo+'<span>Driftdeck</span>','ddMark','Driftdeck home')}
 <div class="ddMenu" role="navigation" aria-label="Main">${navigation45()}</div></aside>
 <div class="ddBar">
 ${B('fold45',I(folded45?'PanelLeftOpen':'PanelLeftClose',18),'ddTool ddFold',exp,'title="'+exp+'" aria-expanded="'+!folded45+'"')}
 ${B('menu45',I('Menu',21),'ddTool ddBurger','Open navigation')}
 <div class="ddCrumb">${B('course-pick:choose','CompTIA Security+ '+I('ChevronDown',14),'certSwitch','Switch certification','title="Switch certification"')}${I('ChevronRight',15)}<b>${heading}</b></div>
 <div class="ddEnd">
 ${B('find',I('Search',16)+'<span>Search</span><kbd>Ctrl K</kbd>','ddFind','Search lessons and projects','title="Search (Ctrl + K)"')}
 ${B('helpGuide',I('CircleHelp',17),'ddTool ddHelp','Guide and tips','title="Guide and tips (?)"')}
 ${B('calendar45',I('CalendarDays',16)+'<span>'+calendarDate+'</span>','ddDate','Study calendar, '+calendarDate,'title="Study calendar"')}
 <span class="ddScreen">${screens45()}</span></div>
 </div>`
}
const series45=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
function timeParts(){
 const items=[['Lesson',hasReview()?20:25,'#afb4b9'],['Lab',day%5===4?15:25,'#c5c9cd'],['Quiz',10,'#f7f8f9']]
 if(hasReview())items.splice(0,0,['Recall',5,'#afb4b9']);if(day%5===4)items.push(['Sprint',10,'#afb4b9'])
 return items
}
function scores(){
 return weights.map((w,i)=>{const answered=pool(i).filter(j=>S.answers[j]);return answered.length?Math.round(1000*answered.filter(j=>S.answers[j]>0).length/answered.length)/10:null})
}
function detailsFor(i){
 const j=pool(i),tried=j.filter(k=>S.answers[k]),correct=tried.filter(k=>S.answers[k]>0)
 show(domains[i],`<p>${weights[i]}% of the CompTIA Security+ V8 exam · ${tried.length} of ${j.length} questions attempted.</p><div class="major">${scores()[i]===null?'Not tested':scores()[i]+'%'}</div><p>Latest results · ${evidenceScore(j,S.answers).text}.</p>${B('focusQuiz:'+i,'Practice this domain','primary')} ${B('map801','SY0-801 objective map','secondary')}<h3 class="more">Related lessons</h3>${data.map((d,n)=>d.obj[0]===String(i+1)?B('pickDay:'+n,'<span class="desc"><strong>'+d.title+'</strong><small>'+slot(n)+'</small></span>'+I(n>next()?'LockKeyhole':'ChevronRight',17),'task'):'').join('')}`,'Exam domain '+(i+1))
}
function calendar(){
 const start=now();start.setDate(1);start.setMonth(start.getMonth()+monthPage)
 const n=new Date(start.getFullYear(),start.getMonth()+1,0).getDate()
 const plans=dates().map(localDate)
 const marks=S.tasks.filter(Boolean).map(t=>localDate(new Date(t)))
 const today=localDate(now())
 return `<div class="between"><h2>${fmt(start,{month:'long',year:'numeric'})}</h2><div class="turn">${B('month:-1',I('ChevronLeft',15),'mini','Previous month')}${B('month:1',I('ChevronRight',15),'mini','Next month')}</div></div>
 <div class="dates">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>'<span>'+x+'</span>').join('')}${'<i></i>'.repeat((start.getDay()+6)%7)}
 ${Array.from({length:n},(_,i)=>{
 let d=new Date(start);d.setDate(i+1)
 let key=localDate(d),j=plans.indexOf(key),plan=j!==-1,activity=marks.includes(key)
 return B('dateInfo:'+(i+1),i+1,(plan?'planned ':'')+(activity?'logged ':'')+(today===key?'now':''),fmt(d)+' · '+(activity?'Studied · ':'')+(plan?data[j].title:'No planned session'),'title="'+fmt(d)+' · '+(plan?data[j].title:'No planned session')+'"')
 }).join('')}</div><div class="calKey"><span>Today</span><span>Planned</span><span>Studied</span></div>`
}
function dayInfo(i){
 let d=now();d.setDate(1);d.setMonth(d.getMonth()+monthPage);d.setDate(i)
 let index=dates().map(localDate).indexOf(localDate(d)),completed=S.tasks.map((v,j)=>v&&localDate(new Date(v))===localDate(d)?data[Math.floor(j/3)].title+' · '+['Lesson','Lab','Final quiz'][j%3]:'').filter(Boolean)
 show(fmt(d,{month:'long',day:'numeric',year:'numeric'}),`${index>=0?'<h3>'+slot(index)+' · '+data[index].title+'</h3><p>'+data[index].goal+'</p>'+B(index>next()?'resume':'pickDay:'+index,index>next()?'Resume current lesson':'Open session','primary')+(index>next()?'<p>This session unlocks after '+data[index-1].title+'.</p>':''):'<p>No scheduled session. You can use this day for review.</p>'+B('page:2','Open practice','primary')}${completed.length?'<h3>Completed tasks</h3>'+completed.map(t=>'<p>'+t+'</p>').join(''):''}`,'Study calendar')
}
function domainLessons(index){
 return data.flatMap((lesson,i)=>Number(lesson.obj[0])===index+1?[i]:[])
}
function progressDots(){
 return domains.map((title,j)=>{
  const ids=domainLessons(j),n=ids.filter(i=>done(i)===3).length
  const dots=ids.map(i=>'<i class="'+(done(i)===3?'passed':i===next()?'here':'')+'"></i>').join('')
  return `<span title="${title} · ${n} of ${ids.length}"><b>${j+1}</b>${dots}</span>`
 }).join('')
}
function agenda45(d,step){
 const w=Math.floor(day/5)
 const phase=(act,name,sub,time,state='later')=>B(act,`<span class="phaseName">${state==='done'?I('Check',15):''}${name}</span><span class="detail">${sub}</span><span class="phaseTime">${time} min</span>`,'phase '+state)
 const items=timeParts().map(([name,m])=>{
  if(name==='Recall')return phase('dueRun','Review',dueList().length+(dueList().length===1?' question due':' questions due'),m,'available')
  if(name==='Lesson'){
   if(step>=3)return phase('task:0','Lesson','3 of 3 checkpoints complete',m,'done')
   return `<div class="checkpoints">
    ${phase('task:0','Lesson',step+' of 3 checkpoints',m,'active')}
    <div class="topicsList">${d.units.map(([title],i)=>{
     const status=i===step?'current':i<step?'passed':'upcoming'
     const hint=i===step?'Current checkpoint':i<step?'Completed':'Unlocks after '+d.units[i-1][0]
     return B('layer45:'+i,`<span class="marker">${i<step?I('Check',13):''}</span><span>${title}</span>`,status,title+', '+hint,'title="'+escapeText(hint)+'"'+(i===step?' aria-current="step"':''))
    }).join('')}</div></div>`
  }
  if(name==='Lab')return phase('task:1','Guided case',step<3?'Unlocks after the lesson':step===3?d.lab:'Case complete',m,step<3?'later':step===3?'active':'done')
  if(name==='Quiz')return phase('task:2','Final quiz',step<4?'Unlocks after the case':step===4?'Pass with 4 of 5 correct':'Best score '+S.best[day]+' / 5',m,step<4?'later':step===4?'active':'done')
  const pass=S.sprintData[w].passed
  return phase('openSprint:'+w,'Weekly lab',sprintReady(w)?sprints[w].name:'Practice early or take it after the quiz',m,pass?'done':sprintReady(w)?'active':'later')
 })
 return `<section class="ddAgenda count${items.length}" aria-label="Session plan">
 <div class="ddHeading"><h2>Session plan</h2>${B('tips','60 min '+I('CircleHelp',15),'ddMins','Study tips for a 60 minute session','title="Study tips"')}</div>
 <div class="schedule">${items.join('')}</div></section>`
}
function chart45(){
 const results=scores(),available=results.filter(v=>v!==null)
 const mode=chartMode??Number(available.length>0)
 const values=mode?results:weights
 const names=['General security concepts','Threats and attacks','Security architecture','Security operations','Program management']
 const weak=mode?weakestDomain():-1
 const switches=['Exam weight','My scores'].map((title,i)=>B('chart:'+i,title,'','','aria-pressed="'+(i===mode)+'"')).join('')
 const rows=values.map((value,i)=>{
  const low=weak===i, sample=evidenceScore(pool(i),S.answers)
  const label=value===null?'Not tested':value+'%'
  const description=domains[i]+' · '+(value===null?'Not tested':label+(mode?' practice accuracy · '+sample.text:' of exam'))+(low?' · Lowest score':'')
  const bar=`<svg aria-hidden="true" width="100%" height="4"><rect width="100%" height="4" rx="2" fill="var(--hair)"/><rect width="${value||0}%" height="4" rx="2" fill="currentColor"/></svg>`
  return B('detail:'+i,`<span>${names[i]}${mode&&sample.n?'<small>'+sample.correct+'/'+sample.n+(sample.n<5?' · Limited':'')+'</small>':''}</span><b>${label}</b>${bar}`,'domainLine'+(low?' weakest':''),description+', open details','title="'+escapeText(description)+'"')
 }).join('')
 return `<div class="ddHeading"><h2>Exam domains</h2><div class="scoreSwitch">${switches}</div></div><div class="domainTable">${rows}</div>`
}

// Estimated work comes from the same schedule as the lesson timers.
// A completed checkpoint reduces the estimate. Time spent is measured separately.
function remainingMinutes(step){
 const week=Math.floor(day/5),draft=S.engine.final
 let mins=0
 for(const [name,m] of timeParts()){
  if(name==='Recall'){mins+=m;continue}
  if(name==='Sprint'){if(!S.sprintData[week].passed)mins+=m;continue}
  const part=['Lesson','Lab','Quiz'].indexOf(name)
  const fraction=[Math.max(0,3-step)/3,Number(step<4),step<5?1-(draft?.day===day?draft.pos/5:0):0][part]
  const budget=m*fraction
  mins+=timer?.k===day*3+part?Math.min(budget,left()/60):budget
 }
 return Math.ceil(mins)
}
// The same three concepts and lock rules are used on the lesson page.
function triad(step,mode){
 const points=[[94,56],[61,113],[127,113]]
 return `<div class="triad" role="group" aria-label="CIA triad">
 <svg viewBox="0 0 188 174" aria-hidden="true">
 ${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="53" fill="${step===i?'#d4886b':'#f3f4ed'}" fill-opacity="${step===i?'.085':'.018'}" stroke="${step===i?'#d4886b':'#86888b'}" stroke-width="${step===i?1.45:1}" />`).join('')}
 </svg>
 ${data[0].units.map(([name],i)=>{
  const locked=i>S.levels[0]
  const label=locked?name+' · Unlocks after checkpoint '+i:name
  const state=mode==='flip'?' aria-expanded="'+!!flipped[i]+'"':''
  return B(mode+':'+i,name[0],'initial initial'+i+(i===step?' now':''),label,'title="'+escapeText(label)+'"'+state+(locked?' disabled':''))
 }).join('')}
 </div>`
}
function resumePanel(d,step){
 const finished=step===5,first=step===0&&!finished
 const action=finished?(total()<60?'Next session':'Review lesson'):first?'Start lesson':step===3?'Resume case':step===4?'Resume quiz':'Resume lesson'
 const draft=S.engine.final
 let point=step<3?d.units[step][0]:step===3?d.lab:draft?.day===day?'Question '+(draft.pos+1)+' of 5':'Final quiz'
 const note=finished?'You’ve finished the lesson, guided case and quiz.':first?d.goal:
   step<3?'Continue with '+point+' · Checkpoint '+(step+1)+' of 3':step===3?'Guided case · '+point:draft?.day===day?'Final quiz · '+point:'Final quiz · 5 questions'
 const leftMins=remainingMinutes(step)
 return `<section class="resumePanel" aria-label="Current lesson">
 <div class="resumeText">
  <div class="courseLine">${slot(day)}<span>Objective <span class="objective">${d.obj}</span></span></div>
  <h1 tabindex="-1">${d.title}</h1>
  <p>${note}</p>
  <div class="resumeActions">${B(finished&&total()<60?'next':'start',action,'ddGo')}
   ${B('note:'+day,'Notes','noteLink','Notes for '+d.title)}
   ${leftMins>0?' <span class="duration" title="Estimate based on the remaining scheduled steps">'+(first?leftMins+' min planned':'About '+leftMins+' min left')+'</span>':''}
  </div>
 </div>
 ${day===0?triad(step,'layer45'):''}
 </section>`
}

function today(){
 const d=data[day],fin=done(day)===3,step=fin?5:S.levels[day],eng=S.engine
 const j=eng.lastProject,k=eng.lastCase
 const active=eng.exam&&!eng.exam.submitted?['page:10','Resume exam']:k>=0&&!eng.cases[k].passed?['room:'+k,'Resume case '+missions[k>>1].id]:j>=0&&S.labData[j].stage!==3?['mission:'+j,'Resume '+missions[j].id]:sprintOpen()>=0?['openSprint:'+sprintOpen(),'Weekly lab ready']:null
 return `<div class="ddHome">
 ${resumePanel(d,step)}
 ${studyLog()}
 ${agenda45(d,step)}
 <section class="ddExam" aria-label="Exam domains">${chart45()}</section>
 <div class="ddFoot">${weakestAction()||`<span>CompTIA Security+ <span class="objective">SY0-801</span></span>`}<div>${active?B(active[0],active[1]+I('ArrowUpRight',14),'ddJump'):''}${B('keys44',I('Keyboard',16)+'Shortcuts','','Keyboard shortcuts')}</div></div></div>`
}
function radar45(){
 return `<svg class="ddRadar" viewBox="-142 -142 284 284" aria-hidden="true">
 <defs><linearGradient id="sweep45" x2="0" y2="1"><stop stop-color="#afb4b9" stop-opacity="0"/><stop offset="1" stop-color="#afb4b9" stop-opacity=".6"/></linearGradient></defs>
 <g fill="none" stroke="#6b7077" stroke-width=".8">${series45(4,i=>'<circle r="'+(30+i*28)+'"/>')}
 <path d="M-125 0h250M0 -125v250M-86 -86l172 172M-86 86L86 -86" stroke-dasharray="2 3"/>
 ${series45(72,i=>`<path transform="rotate(${i*5})" d="M0 120v${i%3===0?8:4}"/>`)}
 </g><path d="M0 0V-114A114 114 0 0 1 103 -49Z" fill="url(#sweep45)"/><path d="M0 0L103 -49" stroke="#afb4b9" stroke-width="2"/>
 ${[[65,-31],[-42,18],[38,81],[-19,-53]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><circle r="${i?4:6}" fill="${i?'#afb4b9':'#afb4b9'}"/><circle r="${i?8:14}" fill="none" stroke="${i?'#afb4b9':'#afb4b9'}" opacity=".7"/></g>`).join('')}</svg>`
}
function searchResults(x){
 x=x.trim().toLowerCase()
 const objective=x.match(/^(?:objective\s+)?(\d+\.\d+)$/)
 const week=x.match(/^week\s+(\d+)$/)
 const found=data.map((d,i)=>[d,i]).filter(([d,i])=>{
  if(objective)return d.obj===objective[1]
  if(week)return Math.floor(i/5)+1===Number(week[1])
  return [d.title,d.goal,d.lab,...d.units.map(a=>a[0]),'week '+(Math.floor(i/5)+1)].join(' ').toLowerCase().includes(x)
 })
 let proj=projects.map(([i,name],j)=>[name,j]).filter(([name])=>name.toLowerCase().includes(x))
 return (sprintSearch(x)+labSearch(x)+proj.map(([name,i])=>B('project:'+i,I('FolderOpen')+'<span class="desc"><strong>'+name+previewLabel(projects[i])+'</strong><small>Portfolio project</small></span>'+I('ChevronRight',16),'task')).join('')+found.map(([d,i])=>B('pickDay:'+i,I('BookOpen')+'<span class="desc"><strong>'+d.title+'</strong><small>'+slot(i)+' · Objective '+d.obj+'</small></span>'+I(i>next()?'LockKeyhole':'ChevronRight',16),'task')).join(''))||'<p>No results. Try a topic such as confidentiality, an objective number like 1.1 or a week like Week 2.</p>'
}
function finder(){
 show('Search your study plan','<label class="search">'+I('Search')+'<input id="finder" type="search" placeholder="Concept, objective, week or project" aria-label="Search lessons and projects" autocomplete="off"></label><div class="found">'+searchResults('')+'</div>','CompTIA Security+ library')
 $('#finder').focus()
}
document.addEventListener('keydown',e=>{if(courses.security()&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!modal.open){e.preventDefault();finder()}})
document.addEventListener('input',e=>{if(e.target.id==='finder')$('.found').innerHTML=searchResults(e.target.value)})
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-act]');if(!a)return;const [act,n]=a.dataset.act.split(':'),i=Number(n)
 switch(act){
 case 'fold45':
   folded45=!folded45;document.body.toggleAttribute('data-folded',folded45);$('header').innerHTML=topBar();$('.ddFold').focus({preventScroll:true});break
 case 'menu45':show('Navigation','<div class="ddMenu">'+B('course-pick:choose','Switch certification','ddLink')+navigation45()+'</div>');break
 case 'calendar45':monthPage=0;show('Study calendar','<div class="diary">'+calendar()+'</div>');break
 case 'screen45':fullscreen45();break
 case 'layer45':enter(i);break
 case 'chart':chartMode=i;$('.ddExam').innerHTML=chart45();document.querySelector('[data-act="chart:'+i+'"]').focus({preventScroll:true});break
 case 'map801':objectiveMap();break
 case 'detail':detailsFor(i);break
 case 'month':monthPage+=i;$('.diary').innerHTML=calendar();document.querySelector('[data-act="month:'+i+'"]').focus({preventScroll:true});break
 case 'dateInfo':dayInfo(i);break
 case 'find':finder();break
 case 'pickDay':go(0,i);break
 case 'focusQuiz':begin(shuffle(pool(i)));break
 }
})
