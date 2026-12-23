let section=0,checkpointState,finalRun=null,flipped=[],hiddenMap=false
const tests=[]
for(const [idx,d] of data.entries()){
 const ids=[]
 for(const [k,unit] of d.units.entries()){
    const scenario=unit[3]
    const q=scenario.includes('?')?scenario:scenario+' Which concept fits best?'
    ids.push(bank.push({obj:d.obj,q,choices:[unit[0],...d.units.filter((_,j)=>j!==k).map(a=>a[0])],why:unit[1]})-1)
 }
 const caseId=bank.push({obj:d.obj,context:d.case,q:d.cs[0],choices:d.cs.slice(1),why:d.model})-1
 tests.push([...ids,caseId,idx])
}
const sourced={
 6:'Availability is the goal of keeping an application accessible when people need it. Scalability can help meet that goal as demand grows.',
 8:'The asset management life cycle includes planned refresh and replacement before hardware becomes unsupported.',
 15:'Classification assigns a sensitivity label. The chosen label then informs the handling rules.',
 3:'Separating an affected device on a private network segment limits further spread during containment.'
}
for(const [idx,[number,[q,...answers]]] of Object.entries(samples)){
 const keyIndex=number===3?0:1
 const item={obj:data[idx].obj,q,choices:[answers[keyIndex],...answers.filter((_,j)=>keyIndex!==j)],why:sourced[number],original:true}
 tests[idx][4]=bank.push(item)-1
}
function sourceLabel(d){
 if(d.context)return '<div class="case">'+d.context+'</div>';return ''}
function answerList(d,order,choice,action){
 return '<div class="stack choices">'+order.map((i,j)=>B(action+':'+i,'<span class="letter">'+String.fromCharCode(65+j)+'</span><span>'+d.choices[i]+(choice===null?'':!i?' · Correct':choice===i?' · Your choice':'')+'</span>','answer '+(choice===null?'':i===0?'correct':i===choice?'wrong':''),'',choice===null?'':'disabled')).join('')+'</div>'
}
function reviewIds(){
 const n=total(),ids=[...new Set([n-1,n-3,n-7,n-14].filter(i=>i>=0))]
 return shuffle(ids.flatMap(i=>shuffle(tests[i]).slice(0,2)))
}
function reviewCards(){
 const len=reviewIds().length
 return `<div class="pair"><section class="card box"><h2>Earlier lessons</h2><p>${len?'Recall '+len+' ideas from earlier points in your study plan. Try them without your notes.':'After your first pass, revisit material from 1, 3, 7 and 14 sessions ago.'}</p>${B('review',I('History')+'Review past lessons','secondary','',len?'':'disabled')}</section><section class="card box"><h2>Scenario practice</h2><p>Four original scenarios. Visit CompTIA for their public practice questions.</p><div class="row">${B('samples','Try four questions','secondary')}${A(links[6][2],'Public questions at CompTIA '+I('ExternalLink',15))}</div></section></div>`
}
const tipsData=[
 ['Recall before rereading','Hide the diagram. Write the three ideas in your own words, then bring it back and check what you missed.'],
 ['Draw from memory','Sketch the three labels with simple shapes. Explain aloud how the example connects to each label.'],
 ['Explain the difference','Pick two ideas that seem similar. Make up a situation where one fits and the other does not.'],
 ['Learn from a worked example','Try the case on your own, compare it with the sample reasoning and explain one change you would make.'],
 ['Space your practice','After a break, use Spaced review in Practice. Try to remember the answer before reading the choices.']]
function tips(){show('How to study',"<p>Preview items are still being built and don't count toward your progress.</p>"+tipsData.map(([t,x])=>'<h3>'+t+'</h3><p>'+x+'</p>').join('')+'<h3>Research and study guides</h3>'+[7,8,9,10].map(resource).join(''),'Study skills')}
function locked(txt){show('Keep going',`<p>${txt}</p><div class="row">${B('resume','Resume current lesson','primary')}${B('close','Close','secondary')}</div>`,'Locked')}
function openTask(i){enter(i===0?(S.levels[day]<3?S.levels[day]:0):i+2)}
function sectionTime(i){return i===4?600:i===3&&day%5===4?900:i<3&&hasReview()?1200:1500}
function enter(i){
 if(day>next())return
 if(i===undefined)i=done(day)===3?0:S.levels[day]
 if(i>S.levels[day]||i>4)return locked('Pass the current checkpoint first. You can retry as often as you need.')
 demoOn=false;page=5;section=i;finalRun=null;flipped=[];hiddenMap=false
 const d=data[day],u=d.units[i]
 if(i<3){
 const others=d.units.filter((_,j)=>j!==i)
 checkpointState={q:checkpointPrompt(u),review:u.review,choices:[u[2],...others.map(x=>x[2])],why:u[1],order:shuffle([0,1,2]),choice:null,others}
 }else if(i===3)checkpointState={...d,order:shuffle([0,1,2]),choice:null}
 const k=day*3+Math.max(0,i-2)
 if(i===4&&S.engine.final?.day===day)finalRun=S.engine.final
 if(timer?.k!==k)timer={k,seconds:sectionTime(i)}
 render()
}
function checkpoint(i){
 if(page!==5||section>=4||checkpointState.choice!==null||section>S.levels[day])return
 activateDay();const st=checkpointState;st.choice=i
 if(i===0){
  S.levels[day]=Math.max(S.levels[day],section+1)
  if(section>=2)S.tasks[day*3+section-2] ||= Date.now()
 }
 save()
 render(false)
 $('#feedback').focus()
}
function stageName(i){return i<3?data[day].units[i][0]:i===3?'Guided case':'Final quiz'}
function sidebar(){
 const d=data[day],level=S.levels[day],pass=done(day)===3,n=pass?5:level
 return `<aside><div class="card outline"><div class="between"><h2>Lesson outline</h2><span>${n}/5</span></div><div class="steps">${[0,1,2,3,4].map(i=>'<i class="'+(i<n?'filled':i===section?'current':'')+'"></i>').join('')}</div>
 ${[0,1,2,3,4].map(i=>B('step:'+i,I(i<n?'CircleCheck':i>level?'LockKeyhole':i===3?'SquareTerminal':i===4?'BrainCircuit':'CircleDot',18)+'<span>'+stageName(i)+'</span>',(i===section?'here ':'')+(i<n?'passed':''),'',(i>level?'disabled ':'')+(i===section?'aria-current="step"':''))).join('')}</div>
 <div class="card coach"><h3>Study tip</h3><p>${tipsData[(day+section)%5][1]}</p>${B('tips','Study strategies','link')}</div>
 <details class="card extras"><summary>Optional resources</summary><p>${d.vtitle} · ${d.source==='Network+'?'CompTIA Network+':d.source} · ${d.duration}</p>${A('https://www.youtube.com/watch?v='+d.video,'Watch on YouTube '+I('ExternalLink',15))}${A(d.link,'Professor Messer’s notes '+I('ExternalLink',15))}${A(links[2][2],'Exam objectives '+I('ExternalLink',15))}</details></aside>`
}
function visual(){
 const d=data[day]
 const cards=d.units.map((u,i)=>{
  const locked=i>S.levels[day]
  const cue=locked?'Unlocks after checkpoint '+i:flipped[i]?u[1].split(/\. (?=[A-Z])/)[0].replace(/\.$/,'')+'.':u[5]
  const symbol=day===0?'':'<span class="glyph">'+I(u[4],29)+'</span>'
  const style=day===0?'concept':(section===i?'lit ':'')+'node'
  const state=locked?'disabled':'aria-expanded="'+!!flipped[i]+'"'+(section===i?' aria-current="step"':'')
  return B('flip:'+i,symbol+'<strong>'+u[0]+'</strong><span>'+cue+'</span>',style,'',state)
 }).join('')
 const map=day===0?`<div class="ciaExplanation">${triad(section,'flip')}<div>${cards}</div></div>`:`<div class="nodes">${cards}</div>`
 return `<div class="mapBox"><div class="between"><span class="micro">Concept map</span>${B('recall',I(hiddenMap?'Eye':'EyeOff',16)+(hiddenMap?'Show map':'Hide to recall'),'link')}</div>
 ${hiddenMap?'<div class="conceal">Name the three ideas and explain the highlighted one from memory.</div>':map+'<small>Select an unlocked term to review its meaning.</small>'}
 </div>`
}
function recall(){hiddenMap=!hiddenMap;$('#visual').innerHTML=visual();document.querySelector('[data-act=recall]').focus()}
function flip(i){
 if(i>S.levels[day])return
 const group=document.activeElement?.matches('.concept')?'.concept':''
 flipped[i]=!flipped[i]
 $('#visual').innerHTML=visual()
 document.querySelector(group+'[data-act="flip:'+i+'"]').focus({preventScroll:true})
}
function checkCard(){
 const st=checkpointState,val=st.choice,ok=val===0
 return `<div class="checkBox"><div class="micro">${I('Target',16)} ${section===3?'Case checkpoint':'Quick check'}</div><h2>${st.q}</h2>
 ${val===null?'<p class="hint">Choose the correct answer to unlock '+stageName(section+1)+'.</p>':''}
 <div class="stack choices">${st.order.map((v,i)=>B('check:'+v,'<span class="letter">'+String.fromCharCode(65+i)+'</span>'+st.choices[v], 'answer '+(v===val?ok?'correct':'wrong':''),'',val===null?'':'disabled')).join('')}</div>
 ${val===null?'':`<div id="feedback" tabindex="-1" role="status" class="${ok?'good':'bad'}"><h3>${ok?'Correct. '+stageName(section+1)+' is unlocked.':'Incorrect. Try again. '+(section+1>S.levels[day]?'The next step is still locked.':'')}</h3><p>${ok?st.why:section<3?'That example fits '+st.others[val-1][0]+'. Think about the cue “'+data[day].units[section][5]+'” and try again.':st.why}</p>
 ${ok?B('step:'+(section+1),section===3?'Continue to final quiz':'Continue','primary'):B('retry',I('RotateCcw',16)+'Retry checkpoint','primary')}</div>`}
 </div>`
}
function study(){
 const d=data[day],u=d.units[section],studying=section<3
 const top=`<div class="crumb">${B('return',I('ChevronLeft',18)+'Session plan','link')}<span>/</span>${slot(day)}<span>/</span>${d.title}${B('readingMode',I(S.engine.focus?'Minimize2':'Maximize2',15)+(S.engine.focus?'Exit focus':'Focus'),'link')}<div class="timer">${I('Timer',18)}<span id="time" role="timer"></span>${B('playTimer',timer.until?'Pause':'Start timer','link','','id="playTimer"')}${B('resetTimer',I('RotateCcw',16),'icon','Reset timer')}<span id="timeAlert" role="status"></span></div></div>`
 const body=studying?`<div class="micro">Section ${section+1} of 3 · Objective ${d.obj}</div><h1 tabindex="-1">${u[0]}</h1><p class="reading">${u[1]}</p><div id="visual">${visual()}</div>${experiment()}
 <details class="notebook"><summary>My study notes</summary>${area('notes',day,'Notes for '+d.title)}</details>${checkCard()}`:
 section===3?`<div class="micro">Guided case · ${sectionTime(3)/60} min</div><h1 tabindex="-1">${d.lab}</h1><p class="reading">Read the fictional evidence. Decide what you know and what you would verify next.</p><div class="case">${d.case}</div>${experiment()}
 ${day===0||day===4?drill(day===4):''}${day===11?resource(4):day===4||day===16?resource(day===4?0:3):day===54?resource(2):''}
 ${Studio.catalog.has('G'+Studio.pad(day+1))?labLink('G'+Studio.pad(day+1),'Open guided workspace'):''}
 ${area('reports',day,'Your case notes','Evidence, decision and next step…')}
 <details class="notebook"><summary>Compare with a worked example</summary><p>${d.model}</p></details>${checkCard()}`:examView()
 return top+'<div class="workspace">'+sidebar()+'<article class="card lesson">'+body+'</article></div>'
}
function startFinal(){
 if(page!==5||section!==4||S.levels[day]!==4)return
 S.engine.final=finalRun={day,ids:shuffle(tests[day]),pos:0,selected:[],score:0,order:null}
 render();save()
}
function pick(i){
 const f=finalRun;if(!f||f.pos>=5)return
 f.selected[f.pos]=i;save();render(false);document.querySelector('[data-act="pick:'+i+'"]').focus()
}
function advance(){
 const f=finalRun;if(!f||f.pos>=5||f.selected.length!==f.pos+1)return
 f.pos++;f.order=null
 if(f.pos<5)save()
 if(f.pos===5){
 f.score=f.selected.filter(a=>!a).length
 S.engine.final=null;f.ids.forEach((id,i)=>logAnswer(id,!f.selected[i]))
 S.best[day]=Math.max(S.best[day],f.score)
 if(f.score>=4)S.tasks[day*3+2] ||= Date.now()
 save()
 }
 render()
}
function examView(){
 const d=data[day],f=finalRun
 if(!f)return `<span class="micro">Final quiz · 10 min</span><h1 tabindex="-1">${d.title}</h1><p class="reading">Answer five questions on the three sections and the guided case. Score 4 out of 5 (80%) to pass. Review explanations at the end and retry as often as needed.</p>
 <ul class="topics">${d.units.map(x=>'<li>'+I(x[4],21)+x[0]+'</li>').join('')}</ul>
 <p>Try without notes. Your current attempt resumes when you return to this quiz. Starting another lesson’s final replaces this draft. Your completed checkpoints stay saved.</p>
 ${S.best[day]?'<p>Best result · '+S.best[day]+'/5</p>':''}${B('final','Start final quiz','primary')}`
 if(f.pos===5){
 const pass=f.score>=4
 return `<span class="micro">Final quiz · Results</span><h1 tabindex="-1">${f.score*20}% · ${pass?'Lesson passed':'Try again'}</h1><p>${f.score} of 5 correct. ${pass?day===59?'You completed the study plan. Review weak domains before booking.':'Your next lesson is unlocked.':done(day)===3?'Your previous pass still counts.':'You need 4 correct to unlock the next lesson. Review the explanations and retry.'}</p>
 ${pass&&day%5===4?sprintEntry(Math.floor(day/5)): ''}
 <div class="row">${pass?B(day<59?'resume':'page:2',day<59?'Next lesson':'Review practice','primary'):''}${B('final','Retry quiz',pass?'secondary':'primary')}${B('step:0','Review lesson','secondary')}</div>
 ${f.ids.map((id,i)=>{const a=bank[id],v=f.selected[i];return `<div class="evaluation"><h3>${a.q}</h3>${sourceLabel(a)}<p class="${v?'bad':'good'}">${v?'Your answer · ':'Correct · '}${a.choices[v]}</p>${v?'<strong>Correct answer · '+a.choices[0]+'</strong>':''}<p>${a.why}</p></div>`}).join('')}`
 }
 const a=bank[f.ids[f.pos]],selected=f.selected[f.pos]
 f.order??=shuffle(a.choices.map((_,i)=>i))
 return `<div class="micro">Final quiz · Question ${f.pos+1} of 5</div><h1 tabindex="-1" class="quiztitle">${a.q}</h1>${sourceLabel(a)}
 <div class="stack choices">${f.order.map((v,i)=>B('pick:'+v,'<span class="letter">'+String.fromCharCode(65+i)+'</span>'+a.choices[v], 'answer '+(v===selected?'chosen':''),'','aria-pressed="'+(v===selected)+'"')).join('')}</div>${B('advance',f.pos===4?'Submit quiz':'Next question','primary','',selected===undefined?'disabled':'')}`
}
