
// Profile schema 5, separate from app and content versions.
const reserveKey='daywatch.recovery.5', legacyKeys=['daywatch.v4','daywatch.v2','daywatch.v1']
const num=(x,max=1e6)=>Number.isSafeInteger(x)&&x>=0&&x<=max
const vec=(a,n,p)=>Array.isArray(a)&&a.length===n&&a.every(p)
function exact(obj,pattern){
 if(!obj||Object.getPrototypeOf(obj)!==Object.prototype||Object.keys(obj).length!==Object.keys(pattern).length||Object.keys(pattern).some(k=>!Object.hasOwn(obj,k)))throw Error('Invalid record')
}
function freshEngine(){
 return {drills:Array.from({length:60},()=>[]),saved:0,content:'801.1',compact:false,reduce:false,focus:false,lastProject:-1,days:0,date:'',defer:0,
 first:Array(306).fill(0),attempts:Array(306).fill(0),due:Array(306).fill(0),interval:Array(306).fill(0),
 flash:Array(180).fill(0),flashAt:0,final:null,exam:null,history:[],cases:blankCases(),lastCase:-1}
}
function validateEngine(x,s){
 const e=freshEngine();exact(x,e)
 if(x.content!==e.content||!num(x.saved,5e12)||!num(x.lastProject+1,7)||!Number.isInteger(x.lastProject)||!Number.isInteger(x.lastCase)||!num(x.lastCase+1,14)||!num(x.days)||!num(x.defer)||typeof x.date!=='string'||!/^(\d{4}-\d\d-\d\d)?$/.test(x.date)||!num(x.flashAt,179)||['compact','reduce','focus'].some(k=>typeof x[k]!=='boolean'))throw Error('Profile')
 for(const [k,n,cap] of [['first',306,1],['attempts',306,1e6],['due',306,1e6],['interval',306,4],['flash',180,1]])if(!vec(x[k],n,v=>num(v,cap)||v===-1&&['first','flash'].includes(k)))throw Error('Study history')
 if(!vec(x.drills,60,v=>Array.isArray(v)&&v.length<=8&&v.every(t=>typeof t==='string'&&t.length<=64)))throw Error('Case controls')
 if(x.final!==null){
 const f=x.final;exact(f,{day:0,ids:0,pos:0,selected:0,score:0,order:0})
 if(!num(f.day,59)||s.levels[f.day]!==4||!num(f.pos,4)||!vec(f.ids,5,v=>tests[f.day].includes(v))||new Set(f.ids).size!==5||!Array.isArray(f.selected)||![f.pos,f.pos+1].includes(f.selected.length)||!f.selected.every((v,k)=>num(v,bank[f.ids[k]].choices.length-1))||f.score!==0)throw Error('Final')
 const count=bank[f.ids[f.pos]].choices.length
 if(f.order!==null&&(!vec(f.order,count,x=>num(x,count-1))||new Set(f.order).size!==count))throw Error('Order')
 }
 checkMockState(x);checkCases(x.cases)
 return x
}
const defaults=()=>({...legacyDefaults(),version:5,engine:freshEngine()})
function validate(s){
 let b,engine
 if(s?.version===5){
 const {engine:storedEngine,...core}=s
 const x={...storedEngine}
 // Some older builds wrote these three display flags at the top level.
 for(const flag of ['compact','reduce','focus']){
  if(Object.hasOwn(core,flag)&&typeof core[flag]==='boolean'){
   x[flag]=core[flag];delete core[flag]
  }
 }
 if(!core.sprintData)throw Error()
 b=validateOld({...core,version:4});engine=validateEngine(x,b)
 }else {b=validateOld(s);engine=freshEngine()
 // Old backups contain latest results only. Never infer first attempts.
 b.answers.forEach((a,j)=>{if(a<0)engine.due[j]=1})
 }
 return {...b,version:5,engine}
}
let committed=null,sourceBroken=false,backupFailed=false,conflict=false,restoreOrigin=''
function boot(){S=defaults()
 try{
 let raw=localStorage.getItem(key)
 committed=raw
 if(!raw)for(const k of legacyKeys){raw=localStorage.getItem(k);if(raw)break}
 if(raw)try{S=validate(JSON.parse(raw))}catch{sourceBroken=true;throw Error()}
 if(!committed){writeProfile(S);if(raw)reserve(committed)}
 else if(localDate(new Date(S.engine.saved))!==localDate(now()))reserve(committed)
 }catch{storageIssue=true}
 day=next();weekOpen=Math.floor(day/5)
}
function reserve(raw){
 if(!raw)return
 try{localStorage.setItem(reserveKey,raw);backupFailed=false}catch{backupFailed=true}
}
function writeProfile(s){
 if(conflict||localStorage.getItem(key)!==committed){conflict=true;throw Error('Concurrent update')}
 s.engine.saved=Date.now()
 const raw=JSON.stringify(s)
 localStorage.setItem(key,raw);committed=raw
}
function save(){
 try{if(sourceBroken)throw Error();writeProfile(S);storageIssue=false;backupDue('security',securityWork())}
 catch{storageIssue=true;toast('Changes are in memory only. Export a backup before closing.')}
}
window.addEventListener('storage',evt=>{if((evt.key===key||evt.key===null)&&evt.newValue!==committed){conflict=storageIssue=true;toast('Another window changed this profile. Save a backup and reopen.')}})
function storageNote(){
 if(conflict)return 'Another window changed this profile. Export this window’s changes and reopen before restoring.'
 if(sourceBroken)return 'The saved profile could not be read. It has been left untouched. Open Settings to recover or restore a backup.'
 if(storageIssue)return 'Local storage is unavailable or full. Export a backup before closing. Check available space and storage permissions.'
 return backupFailed?'The recovery copy could not be saved. Export a backup in Settings.':''
}
function describeProfile(s,ver){
 const entries=[['Lessons passed',s.best.filter(v=>v>=4).length],['Weekly labs',s.sprintData.filter(r=>r.passed).length],['Reports complete',labCount(s)],['Guided drafts',s.labData.filter(r=>r.stage<3&&touched(r)).length],['Study notes',s.notes.filter(Boolean).length],['Case challenges',s.engine.cases.filter(c=>c.passed).length]]
 return '<p>Schema '+ver+' · '+(s.engine.saved?new Date(s.engine.saved).toLocaleString():'Save date unavailable')+'</p><div class="restoreGrid">'+entries.map(([s,n])=>'<div>'+n+'<small>'+s+'</small></div>').join('')+'</div>'
}
function recovery(){
 try{const raw=localStorage.getItem(reserveKey);if(raw)return validate(JSON.parse(raw))}catch{}
 return null
}
function previewProfile(obj,origin){
 restore=validate(obj);restoreOrigin=origin
 show('Review backup',describeProfile(restore,obj.version)+'<p>Restoring replaces the current profile on this device. '+(sourceBroken?'The unreadable profile will be replaced. Keep a copy first.':'You can undo the change from Settings using the recovery copy.')+'</p><div class="row">'+B('settings','Cancel','secondary')+B('replace','Restore backup','primary')+'</div><p role="status" id="message"></p>',origin)
}
function applyRestore(){
 if(!restore)return
 const erasing=restoreOrigin==='erase'
 try{
 if(!erasing&&!sourceBroken){
 reserve(JSON.stringify(S))
 if(backupFailed)throw Error('Snapshot')
 }
 writeProfile(restore)
 }catch{
 $('#message').textContent='Could not safely save this change. Current progress was kept. Check space and storage permissions, or reopen if another window changed it.'
 return
 }
 if(erasing)for(const k of [...legacyKeys,reserveKey])try{localStorage.removeItem(k)}catch{}
 if(erasing)remindLater('security',7)
 onProfileChange(erasing)
 S=restore;restore=null;storageIssue=sourceBroken=backupFailed=false;timer=finalRun=quiz=null;restoreOrigin='';go(0);toast(erasing?'Local profile cleared.':'Backup restored.')
}
function backupActions(){
 const snap=recovery()
 return '<p>Content 801.1 · Backup schema 5</p>'+(storageNote()?'<p role="alert">'+storageNote()+'</p>':'')+
 (snap?'<p>Recovery copy · '+new Date(snap.engine.saved).toLocaleString()+'</p>'+B('recover','Review recovery copy','secondary'):'<p>A recovery copy is kept when you return on a new day or restore a backup. Keep a separate file for device loss.</p>')+
 (sourceBroken?B('rescue','Save unreadable copy','secondary'):'')
}
document.addEventListener('click',e=>{
 const act=e.target.closest('button')?.dataset.act
 if(act==='recover'){const s=recovery();if(s)previewProfile(s,'On-device recovery')}
 if(act==='rescue')download('Driftdeck-backup.json',committed||legacyKeys.map(k=>localStorage.getItem(k)).find(Boolean)||'')
})

