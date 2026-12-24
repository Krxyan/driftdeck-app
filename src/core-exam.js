// CompTIA A+ timed practice. Deadlines use wall time so closing the app
// cannot reset the clock. New forms use disjoint reserved IDs. Earlier exams retain their original item IDs.
const coreExam=(()=>{
 const limit=90,duration=limit*60000
 function counts(weights){
  const shares=weights.map(w=>w*limit),n=shares.map(x=>Math.floor(x/100))
  const byRemainder=weights.map((_,i)=>i).sort((a,b)=>shares[b]%100-shares[a]%100)
  for(const i of byRemainder.slice(0,limit-n.reduce((a,b)=>a+b)))n[i]++
  return n
 }
 function create(groups,weights){
  const ids=shuffle(counts(weights).flatMap((n,i)=>shuffle(groups[i].slice()).slice(0,n)))
  return {ids,pos:0,order:ids.map(()=>shuffle([0,1,2,3])),answers:ids.map(()=>null),
   flags:ids.map(()=>false),until:Date.now()+duration,submitted:false}
 }
 function validate(x,groups,weights){
  if(x===null)return
  exact(x,{ids:0,pos:0,order:0,answers:0,flags:0,until:0,submitted:0})
  if(!vec(x.ids,limit,id=>num(id))||new Set(x.ids).size!==limit||!num(x.pos,limit-1)||
     !vec(x.flags,limit,v=>typeof v==='boolean')||!vec(x.answers,limit,v=>v===null||num(v,3))||
     !vec(x.order,limit,row=>vec(row,4,j=>num(j,3))&&new Set(row).size===4)||
     !num(x.until,8640000000000000)||typeof x.submitted!=='boolean'||
     counts(weights).some((n,i)=>x.ids.filter(id=>groups[i].includes(id)).length!==n))throw Error('Invalid exam')
  // A clock that ran fast must not lock the record. No exam lasts longer than its limit.
  if(!x.submitted)x.until=Math.min(x.until,Date.now()+duration)
 }
 const left=x=>Math.max(0,Math.min(5400,Math.ceil((x.until-Date.now())/1000)))
 const done=x=>x.submitted||!left(x)
 const time=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
 const pct=(score,n)=>Math.round(score*100/n)+'%'
 const answered=x=>x.answers.filter(v=>v!==null).length
 const flagged=x=>x.flags.filter(Boolean).length
 const btn=(key,text,cls='secondary',label='',attr='')=>B('course-exam'+key,text,cls,label,attr)
 function intro(code,replace){
  show('Practice exam','<p>90 questions in 90 minutes, shared across the topics like the real exam. It works best after most of the course.</p><ul class="apPoints"><li>The clock keeps running if you leave or close the app. Home shows a button to return.</li><li>You can change answers and flag questions until you finish. Blank answers count as wrong.</li><li>The result is a practice percentage. It never changes your lessons.</li></ul>'+
   (replace?'<p>Your last score stays in your history. There are two sets of questions, and they take turns.</p>':'')+
   '<div class="courseActions">'+btn('Start','Start exam','primary')+B('close','Not now','secondary')+'</div>',code)
 }
 function confirm(x,code){
  show('Finish this exam?',`<p>${limit-answered(x)} unanswered · ${flagged(x)} flagged for review</p><p>Unanswered questions count as wrong. You cannot change answers after you finish.</p><div class="courseActions">${B('close','Keep working',answered(x)<limit?'primary':'secondary')}${btn('Finish','Finish exam',answered(x)<limit?'secondary':'primary')}</div><p role="alert" id="apSubmitError"></p>`,code)
 }
 function list(x,code){
  const grid=x.ids.map((_,i)=>{
   const status=(x.answers[i]===null?'Unanswered':'Answered')+(x.flags[i]?', flagged':'')
   return btn('Jump:'+i,(i+1)+(x.flags[i]?' F':''),x.answers[i]===null?'examBlank':'examMarked','Question '+(i+1)+', '+status,i===x.pos?'aria-current="step"':'')
  }).join('')
  show('Question list',`<p>${limit-answered(x)} unanswered · ${flagged(x)} flagged</p><p>Filled boxes are answered. F marks a flag.</p><div class="examMap">${grid}</div><div class="courseActions">${B('close','Back to question','primary')}${btn('Submit','Finish exam…')}</div>`,code)
 }
 function page(x,item){
  const i=x.pos,q=item(x.ids[i])
  return `<div class="examLine"><strong>Question ${i+1} of ${limit}</strong>
   <span role="timer" aria-label="Time remaining" id="apClock">${time(left(x))}</span>
   <span class="examTools">${btn('List','Question list','noteLink')}${btn('Submit','Finish exam…','noteLink')}</span></div>
   <article><h1 tabindex="-1" class="questionTitle">${escapeText(q[0])}</h1>
   <div class="courseChoices">${x.order[i].map((a,j)=>btn('Pick:'+j,'<span class="letter">'+String.fromCharCode(65+j)+'</span><span>'+escapeText(q[a+1])+'</span>'+(x.answers[i]===a?'<strong>'+I('Check',16)+'Selected</strong>':''),'answer','','aria-pressed="'+(x.answers[i]===a)+'"')).join('')}</div>
   <div class="courseActions">${btn('Jump:'+(i-1),'Previous','secondary','',i?'':'disabled')}
   ${i+1<limit?btn('Jump:'+(i+1),'Next question','primary'):btn('List','Review questions','primary')}
   ${btn('Flag',x.flags[i]?'Flagged':'Flag for review','noteLink','','aria-pressed="'+x.flags[i]+'"')}</div>${apTools.report(q)}</article>`
 }
 function results(x,code,units,owner,item,practise){
  const score=x.answers.filter(a=>a===0).length
  const rates=units.map((u,i)=>{
   const mine=x.ids.map((_,n)=>n).filter(n=>owner(x.ids[n])===i)
   return mine.filter(n=>x.answers[n]===0).length/mine.length
  })
  // Several topics can share the lowest score. Then start with the largest one.
  const low=Math.min(...rates),lowest=units.map((_,i)=>i).filter(i=>rates[i]===low)
  const size=i=>x.ids.filter(id=>owner(id)===i).length
  const weak=lowest.slice().sort((a,b)=>size(b)-size(a))[0]
  // Wrong answers come before blanks and correct ones.
  const wrong=n=>x.answers[n]!==null&&x.answers[n]!==0
  const groups=units.map((u,i)=>{
   const numbers=x.ids.map((_,n)=>n).filter(n=>owner(x.ids[n])===i)
   const right=numbers.filter(n=>x.answers[n]===0).length
   return `<details class="unitReview"><summary>${escapeText(u.name)} · ${right}/${numbers.length} · ${pct(right,numbers.length)}</summary>
    ${[...numbers.filter(wrong),...numbers.filter(n=>!wrong(n))].map(n=>{
     const q=item(x.ids[n]),a=x.answers[n]
     return `<section class="examAnswer"><h3>${n+1}. ${a===null?'Unanswered':a===0?'Correct':'Incorrect'}${x.flags[n]?' · Flagged':''}</h3>
       <p>${escapeText(q[0])}</p>${a!==null&&a!==0?'<p>Your answer · '+escapeText(q[a+1])+'</p>':''}
       <p><strong>Correct · ${escapeText(q[1])}</strong></p><p>${escapeText(q.at(-1))}</p>
       ${btn('Read:'+n,'Read the lesson','noteLink','Read the lesson for question '+(n+1))}${apTools.report(q)}</section>`
    }).join('')}</details>`
  }).join('')
  return `<article><p class="courseMeta">${code} · ${x.submitted?'Submitted':'Time expired'}</p>
   <h1 tabindex="-1">${pct(score,limit)} · ${score} of ${limit} correct</h1>
   <p>This is a practice percentage. CompTIA uses a different scale. ${limit-answered(x)} unanswered.</p>
   ${low<1?'<p>'+(lowest.length>1?lowest.length+' topics share the lowest score, '+Math.round(low*100)+'%. '+escapeText(units[weak].name)+' has the most questions, so start there.':'Lowest score in this exam: '+escapeText(units[weak].name)+', '+Math.round(low*100)+'%.')+'</p>':''}
   <div class="courseActions">${low<1?practise(weak,escapeText(units[weak].name)):''}${btn('Again','New exam')}</div>
   <h2>Review by topic</h2>${groups}</article>`
 }
 return {validate,create,left,time,done,intro,confirm,list,page,results}
})()
