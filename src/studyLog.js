// A small device-only companion record. No changes to the course profile,
// imported data, grading, scheduling or the schema-5 backup reader.
const logKey='driftdeck.studyLog.1'
const emptyLog=()=>({date:'',week:'',seconds:0,last:null})
function validDate(s){
 return typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&localDate(new Date(s+'T12:00:00'))===s
}
function weekKey(){
 const d=now()
 d.setDate(d.getDate()-(d.getDay()+6)%7)
 return localDate(d)
}
function readLog(){
 const out=emptyLog()
 try{
  const a=JSON.parse(localStorage.getItem(logKey))
  if(!a)return out
  if(validDate(a.date))out.date=a.date
  if(a.week===weekKey()&&Number.isFinite(a.seconds)&&a.seconds>=0&&a.seconds<=604800){
   out.week=a.week;out.seconds=a.seconds
  }
  const l=a.last
  if(l&&Number.isSafeInteger(l.time)&&l.time>0&&l.time<=5e12&&Number.isInteger(l.n)&&l.n>=1&&l.n<=306&&Number.isInteger(l.score)&&l.score>=0&&l.score<=l.n)out.last={time:l.time,n:l.n,score:l.score}
 }catch{}
 return out
}
let localLog=readLog(),pendingTime=0,lastSample=Date.now(),lastInput=0,reading=false
function storeLog(){
 if(conflict||sourceBroken)return false
 try{localStorage.setItem(logKey,JSON.stringify(localLog));pendingTime=0;return true}
 catch{return false}
}
function onProfileChange(erased){
 if(erased){
  try{localStorage.removeItem(logKey)}catch{}
  localLog=emptyLog()
 }else{
  localLog.last=null;storeLog()
 }
 pendingTime=0;reading=false;lastInput=0
}
function practiceResult(){
 localLog.last={time:Date.now(),score:quiz.score,n:quiz.ids.length}
 storeLog()
}
function noteActivity(active=false){
 const t=Date.now(),week=weekKey()
 if(localLog.week!==week){localLog.week=week;localLog.seconds=0;pendingTime=0}
 const delta=t-lastSample
 // Skip background windows, suspended machines and idle stretches.
 if(reading&&delta>0&&delta<15000){
  const elapsed=Math.max(0,Math.min(t,lastInput+120000)-lastSample)/1000
  localLog.seconds+=elapsed;pendingTime+=elapsed
 }
 lastSample=t
 if(active)lastInput=t
 reading=!document.hidden&&document.hasFocus()&&(modal.open?
  !!modal.querySelector('[data-act^="answer:"],.flash44,textarea[data-field]'):
  [5,6,8,12].includes(page)||page===10&&!S.engine.exam?.submitted)
 if(pendingTime>=15||(!reading&&pendingTime>0))storeLog()
}
for(const evt of ['keydown','click','wheel','input','pointerdown']){
 document.addEventListener(evt,()=>noteActivity(true),{passive:true})
}
document.addEventListener('visibilitychange',()=>noteActivity())
window.addEventListener('blur',()=>{noteActivity();reading=false;if(pendingTime)storeLog()})
window.addEventListener('focus',()=>noteActivity(true))
window.addEventListener('pagehide',()=>{noteActivity();if(pendingTime)storeLog()})
setInterval(()=>noteActivity(),5000)
function displayTime(seconds){
 const m=Math.floor(seconds/60)
 return !m?(seconds>=1?'Under 1 min':'0 min'):m<60?m+' min':Math.floor(m/60)+' hr '+m%60+' min'
}
function countdown(){
 if(!localLog.date)return 'Set date'
 const n=Math.round((Date.parse(localLog.date)-Date.parse(localDate(now())))/86400000)
 return n<0?'Update date':n===0?'Today':n===1?'Tomorrow':n+' days left'
}
function dateOptions(){
 show('Exam date',`<p>Set your exam date to see the countdown. Your study plan stays the same.</p>
 <label class="field">Exam date<input type="date" id="examDate" min="${localDate(now())}" max="2099-12-31" value="${localLog.date}"></label>
 <p id="dateMessage" role="status"></p>
 <div class="row">${B('saveDate','Save date','primary')}${localLog.date?B('clearDate','Clear date','secondary'):''}</div>`,'Study schedule')
}
function lastResult(){
 const mock=S.engine.history[0],last=localLog.last
 if(mock&&mock[0]>=(last?.time||0))return mock[1]+' / 90'
 return last?last.score+' / '+last.n:'No results yet'
}
function studyLog(){
 const cardCount=S.engine.flash.filter(x=>x<0).length, due=dueList().length
 const row=(act,label,value,title)=>B(act,'<span>'+label+'</span><strong>'+value+'</strong>','logRow',label+', '+value,'title="'+escapeText(title)+'"')
 return `<section class="studyLog" aria-label="Study log">
 <h2>Study log</h2>
 ${row('deckReview','Review today',cardCount?cardCount+(cardCount===1?' card due':' cards due'):'No cards due','Flashcards marked Again. '+due+' separate questions scheduled for review.')}
 ${row('examDate','Exam date',countdown(),localLog.date||'Set an exam date')}
 ${row('page:2','Last practice score',lastResult(),'Latest completed practice set or mock exam')}
 ${row('logInfo','Studied this week',displayTime(localLog.week===weekKey()?localLog.seconds:0),'Time spent actively studying since Monday')}
 </section>`
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-act]')?.dataset.act
 if(a==='deckReview')return S.engine.flash.some(v=>v<0)?startDeck(2):go(9)
 if(a==='examDate')dateOptions()
 if(a==='clearDate'||a==='saveDate'){
  const el=$('#examDate')
  if(!el)return
  if(a==='saveDate'&&(!el.validity.valid||!validDate(el.value)||el.value<localDate(now()))){
   $('#dateMessage').textContent='Choose today or a future date.';el.focus();return
  }
  localLog.date=a==='clearDate'?'':el.value
  const stored=storeLog()
  close();if(!stored)toast('Exam date saved for this session only.')
 }
 if(a==='logInfo')show('Studied this week','<p>Time counts when you study a lesson, take a quiz, use flashcards, edit notes or work on a case. It pauses in the background and after two minutes without interaction. Each week starts on Monday.</p><p>Your exam date, active time and short practice scores stay on this device, outside your course backup. Earlier sessions have no time records.</p>'+B('stats','Course progress','secondary'),'Study log')
})

