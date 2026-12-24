// Per-track reminders stay on this device. A download request is not proof of a saved file.
const reminderKey=track=>'driftdeck.backupReminder.'+track
function remindLater(track,days){
 try{localStorage.setItem(reminderKey(track),String(Date.now()+days*dayMS))}catch{}
}
function backupDue(track,active){
 if(!active)return false
 try{
  const at=Number(localStorage.getItem(reminderKey(track)))
  if(!at){remindLater(track,7);return false}
  return at<=Date.now()
 }catch{return false}
}
function securityWork(){
 return [S.tasks,S.levels,S.notes,S.reports,S.answers,S.port,S.finished,S.engine.flash].some(a=>a.some(Boolean))||
  !!(S.labData.some(touched)||S.engine.exam||S.engine.final||S.engine.history.length||S.engine.lastProject>=0||S.engine.lastCase>=0||S.sprintData.some(x=>x.bits||x.choice||x.checks||x.memo))
}
function reminder(track,active,label){
 if(!backupDue(track,active))return ''
 return `<aside class="backupNudge" aria-label="Weekly backup reminder"><span><strong>Save a ${label} backup</strong> · Moving the folder or clearing browser data can hide your progress. Investigations are separate.</span>
 ${B('course-backupTrack:'+track,'Save backup','secondary')}${B('course-snoozeTrack:'+track,'Tomorrow','noteLink')}</aside>`
}
function exportTrack(track,record){
 download('Driftdeck-'+(track==='security'?'backup':track)+'.json',JSON.stringify(record))
 remindLater(track,7)
 if(!modal.open)render(false)
 inform('Download requested. Check that the JSON file was saved.')
}
// A toast would sit behind an open dialog. Use its message line when it has one.
function inform(text){
 const line=modal.open&&$('#courseMessage')
 if(line){line.textContent=text;line.scrollIntoView({block:'nearest'})}else toast(text)
}
function announceStudy(text){
 const el=$('#studyStatus')
 if(el)el.replaceChildren(document.createTextNode(text))
}
// Announce crossed thresholds only, including when a background timer skips a tick.
const clockHistory=new WeakMap()
function timeCue(attempt,seconds,label,notify){
 const before=clockHistory.get(attempt)??Infinity
 clockHistory.set(attempt,seconds)
 const mark=[0,10,60,300,900].find(n=>before>n&&seconds<=n)
 if(mark===undefined)return
 const remaining=seconds>=60?Math.ceil(seconds/60)+' minutes':seconds+(seconds===1?' second':' seconds')
 notify(label+(seconds?' · '+(seconds===60?'1 minute':remaining)+' remaining':' · Time is up'))
}
function evidenceScore(ids,answers){
 const tried=ids.filter(j=>answers[j]),n=tried.length,correct=tried.filter(j=>answers[j]>0).length
 return {n,correct,rate:n?correct/n:null,text:n?correct+' of '+n+' correct'+(n<5?' · Small sample':''):'Not tested'}
}
function weakestGroup(groups,answers){
 const ranked=groups.map((ids,i)=>({...evidenceScore(ids,answers),i})).filter(a=>a.n)
 // Prefer more distinct evidence for a tie. Never treat an unseen topic as 0%.
 return ranked.sort((a,b)=>a.rate-b.rate||b.n-a.n||a.i-b.i)[0]?.i??-1
}
function weakestDomain(){return weakestGroup(domains.map((_,i)=>pool(i)),S.answers)}
function weakestAction(){
 const i=weakestDomain()
 return i<0?'':B('weakSet','Practice my weakest domain','noteLink','Practice my weakest domain · '+domains[i],'title="'+domains[i]+'"')
}
function startWeakSet(){
 const i=weakestDomain()
 if(i<0)return
 const rank=j=>S.answers[j]<0?0:!S.answers[j]?1:2
 begin(shuffle(pool(i)).sort((a,b)=>rank(a)-rank(b)).slice(0,10))
}
