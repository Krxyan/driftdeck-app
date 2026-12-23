icons.Youtube='<rect x="1" y="4.3" width="22" height="15.4" rx="4.5" stroke="none" fill="currentColor"/><path d="M10 8.5v7l6-3.5z" stroke="none" fill="white"/>'

const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),key='daywatch.v5',dayMS=86400000
const logo='<svg width="42" height="42" viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect width="48" height="48" rx="14" fill="#141619"/><path d="M12 9h14a15 15 0 1 1 0 30H8l3-7h15a8 8 0 1 0 0-16H9z" fill="#afb4b9"/><path d="M8 21h16l-2.6 6H5.4z" fill="#afb4b9"/><circle cx="29" cy="24" r="3.2" fill="#afb4b9"/></svg>'
const nav=[['Overview','LayoutDashboard'],['Study plan','Map'],['Practice','BrainCircuit'],['Projects','FolderKanban'],['Notes','NotebookPen']]
const weeks=['Security foundations','Security controls','Cryptography','Threats and social engineering','Vulnerabilities and AI','Secure architecture','Data and resilience','Security operations','Identity and automation','Risk and governance','CompTIA Security+ review','SOC job practice']
const domains=['General security concepts','Threats, vulnerabilities and attacks','Security architecture','Security operations','Program management and oversight']
const weights=[16,24,19,27,14]
const projects=[
[4,'Your first SOC ticket',0,'Complete the introductory section on SOC roles. Identify who would investigate this sign-in and who could authorize closure.','Write a ticket with a title, UTC timeline, evidence, a possible benign cause and your decision. Add one question for the next analyst.'],
[11,'File integrity report',4,'Use the SHA2 operation on the two supplied strings. Save both fingerprints and identify the algorithm and input encoding.','Include the exact inputs, both outputs, what changed and why a trusted reference matters. Repeat once to verify your results.'],
[16,'Phishing case report',3,'Study the introductory phishing examples. Compare their warning signs with the fictional message below.','Document the sender, reply address, requested action, confidence, evidence gaps, recommended response and a short warning for the recipient.'],
[39,'Monitoring gap review',0,'Review how a SOC uses a SIEM. Identify what monitoring staff and endpoint owners each need to know.','Write a timeline, note which evidence is still available, assign an owner and propose a check that would prove logging works again.'],
[57,'Incident handoff',3,'Review how email evidence supports a phishing investigation. Use fictional details only in your report.','Write an executive summary followed by an analyst handoff with scope, timeline, evidence, unknowns, next steps and a named role for follow-up.'],
[59,'Interview case study',0,'Review the SOC analyst role and choose one investigation from this workspace that demonstrates it.','Prepare a 90-second answer. Include one trade-off, what you would do differently, and a skill you want to develop. Label the example as simulated.']]
const escapeText=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const I=(k,s=19)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]||''}</svg>`
const B=(act,txt,cls='',label='',attr='')=>`<button data-act="${act}" class="${cls}" ${label?'aria-label="'+escapeText(label)+'"':''} ${attr}>${txt}</button>`
const A=(url,text,cls='link')=>`<a class="${cls}" href="${url}" rel="noopener noreferrer" target="_blank">${text}<span class="sr"> (opens in browser)</span></a>`
const now=()=>{let d=new Date;return new Date(d.getFullYear(),d.getMonth(),d.getDate(),12)}
const oldDefaults=()=>({version:1,start:now().getTime(),tasks:Array(180).fill(0),notes:Array(60).fill(''),reports:Array(60).fill(''),port:Array(6).fill(''),finished:Array(6).fill(false),answers:Array(62).fill(0),large:false,contrast:false})
const baseDefaults=()=>({...oldDefaults(),version:2,levels:Array(60).fill(0),best:Array(60).fill(0),legacy:Array(180).fill(0),answers:Array(306).fill(0)})
const legacyDefaults=()=>({...baseDefaults(),version:4,labData:blankLabs(),sprintData:blankSprints()})
function validateOld(s){
if(s?.version===4){const {labData,sprintData,...core}=s;return {...validateOld({...core,version:2}),labData:validateLabs(labData),sprintData:sprintData===undefined?blankSprints():validateSprints(sprintData)}}
const old=s?.version===1,d=old?oldDefaults():baseDefaults()
if(!s||s.version!==d.version||Object.keys(s).length!==Object.keys(d).length)throw Error()
for(const [k,v] of Object.entries(d)){
 const a=s[k];if(Array.isArray(v)){
 if(!Array.isArray(a)||a.length!==v.length||!a.every(x=>typeof x===typeof v[0]&&(typeof x!='string'||x.length<=5000)&&(typeof x!='number'||Number.isSafeInteger(x)&&(k=='answers'?[0,1,-1].includes(x):k=='levels'?x>=0&&x<=4:k=='best'?x>=0&&x<=5:x==0||x>1e12&&x<5e12))))throw Error()
 }else if(typeof v!==typeof a)throw Error()
}
if(!Number.isSafeInteger(s.start)||s.start<1e12||s.start>5e12)throw Error()
if(old)return {...legacyDefaults(),start:s.start,legacy:s.tasks,notes:s.notes,reports:s.reports,port:s.port,finished:s.finished,large:s.large,contrast:s.contrast,answers:s.answers.concat(Array(244).fill(0))}
for(let i=0;i<60;i++){
 const l=s.levels[i],b=s.best[i]
 if(Boolean(s.tasks[i*3])!==(l>=3)||Boolean(s.tasks[i*3+1])!==(l===4)||Boolean(s.tasks[i*3+2])!==(b>=4)||b&&l<4||i>0&&l&&s.best[i-1]<4)throw Error()
}
return {...legacyDefaults(),...s,version:4}
}
let S=legacyDefaults(),storageIssue=false

let page=0,weekOpen=0,quiz=null,restore=null,timer=null,returnFocus,tid
const done=i=>S.tasks.slice(i*3,i*3+3).filter(Boolean).length
const next=()=>{let i=data.findIndex((_,i)=>done(i)<3);return i<0?59:i}
let day=next();weekOpen=Math.floor(day/5)
const total=()=>data.filter((_,i)=>done(i)==3).length
function dates(){let d=new Date(S.start),a=[];while(a.length<60){if(d.getDay()!=6&&d.getDay()!=0)a.push(new Date(d));d.setDate(d.getDate()+1)}return a}
const fmt=(date,options={month:'short',day:'numeric'})=>date.toLocaleDateString('en-US',options)
function streak(){let set=new Set(S.tasks.filter(Boolean).map(t=>new Date(t).toDateString())),d=now(),n=0;for(let i=0;i<500;i++){if(set.has(d.toDateString()))n++;else if(i&&d.getDay()!=0&&d.getDay()!=6)break;d.setDate(d.getDate()-1)}return n}
function toast(msg){let el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(tid);tid=setTimeout(()=>el.classList.remove('show'),3500)}

function theme(){document.documentElement.className=(S.large?'large ':'')+(S.contrast?'contrast ':'')+(page===5?'learning':page===0?'home':'')+(S.engine.compact?' compact':'')+(S.engine.reduce?' calm':'')+(page===5&&S.engine.focus?' deepRead':'')}
let previousPage=-1
function render(focus=true){
theme()
noteActivity()
if(!courses.security())return courses.draw(focus)
document.body.removeAttribute('data-path')
$('header').innerHTML=topBar()
main.innerHTML=(page===0?reminder('security',securityWork(),'CompTIA Security+'):'')+(storageNote()?'<p class="alert44" role="alert">'+storageNote()+'</p>':'')+[today,plan,practice,portfolio,notes,study,labPage,sprintShelf,sprintPage,reviewHub,mockPage,caseList,caseRoom][page]()
if(page===0&&previousPage!==0)main.querySelector('.ddHome').classList.add('enterDesk')
previousPage=page
if(page===5){updateTimer();restoreControls();refreshLab()}if(focus){window.scrollTo(0,0);$('h1').focus({preventScroll:true})}
}
const title=(t,sub='')=>`<div class="title"><h1 tabindex="-1">${t}</h1>${sub}</div>`
const slot=i=>'Week '+(Math.floor(i/5)+1)+' · Day '+(i%5+1)
function resource(i){
let [name,sub,u,hint]=links[i],marks=['<svg width="24" height="25" viewBox="0 0 24 25" aria-hidden="true"><path fill="#afb4b9" d="M2 3l9-3v5L7 7v9l5 3 5-3v-3l5-2v8l-10 6-10-6zM13 1l9 3v4l-9 4Z"/></svg>',I('Youtube',23),'C+',null,I('FlaskConical',20),'C+']
return A(u,`<span class="logo l${i}">${i===6?'C+':i>=7?I('BookOpen'):marks[i]||marks[0]}</span><span class="desc"><strong>${name}</strong><small>${sub}${i===0||i===3?' · '+hint:''}</small></span>${I('ExternalLink',16)}`,'resource')
}
function plan(){
let dt=dates();return title('Study plan',B('map801','SY0-801 objective map','secondary')+B('page:7',I('SquareTerminal')+'Weekly labs · '+sprintCount()+'/12','secondary'))+`<p class="lead">Five one-hour sessions each week. Finish each week with a short hands-on lab.</p><div class="stack">${weeks.map((name,w)=>`<section class="card fold">${B('week:'+w,`<b>Week ${w+1}</b><strong>${name}</strong><span>${fmt(dt[w*5])} – ${fmt(dt[w*5+4])}</span><span>${[0,1,2,3,4].filter(i=>done(w*5+i)==3).length}/5 done</span>${I('ChevronDown')}`,'weekbtn','','aria-expanded="'+(weekOpen===w)+'"')}${w===weekOpen?data.slice(w*5,w*5+5).map((d,i)=>{let j=w*5+i;return B('day:'+j,`${done(j)==3?I('CircleCheck'):j>next()?I('LockKeyhole'):I('BookOpen')}<span class="desc"><strong>${d.title}</strong><small>${fmt(dt[j])} · Objective ${d.obj}</small></span>${done(j)}/3 ${I('ChevronRight')}`,'task')}).join('')+sprintEntry(w):''}</section>`).join('')}</div>`
}
function practice(){let num=S.answers.filter(x=>x<0).length;return title('Practice',B('map801','SY0-801 objective map','secondary')+B('resources','Free resources','secondary'))+`<p class="lead">Review missed questions, revisit earlier lessons or choose an exam domain. Practice scores do not change lesson locks.</p>${practiceTools()}${sprintShelfLink()}${reviewCards()}<div class="pair"><section class="card box"><h2>Mixed review</h2><p>10 questions from the full practice bank.</p>${B('mix',I('Play',17)+'Start quiz','primary')}</section><section class="card box"><h2>Review mistakes</h2><p>${num} question${num===1?'':'s'} to revisit. A correct answer clears a mistake.</p>${B('miss','Retry missed questions','secondary','',num?'':'disabled')}</section></div>
<section class="card box"><h2>CompTIA Security+ domains</h2>${weakestAction()}<p>Percentages show each domain’s share of the SY0-801 exam.</p>${domains.map((name,i)=>B('domain:'+i,`<b>${weights[i]}%</b><span class="desc"><strong>${name}</strong><small>${evidenceScore(pool(i),S.answers).text}</small></span>${I('ChevronRight')}`,'task')).join('')}</section><section class="card box"><h2>Exam checklist</h2><p>Compare your notes with the official objectives and explain each skill without prompts. Practice performance-based scenarios and a timed mock before booking. These short quizzes cannot predict your scaled exam score.</p>${resource(2)}${resource(5)}</section>`}
function portfolio(){if(!quickView)return roadmap();return title('Quick projects',projectNav())+`<p class="lead">Build a portfolio with fictional evidence. Optional practice links open in your browser. Each project also works offline.</p><div class="pair">${projects.map(([i,name,r],p)=>`<section class="card box"><div class="eyebrow">Week ${Math.floor(i/5)+1} · ${links[r][0]}</div><h2>${name}${previewLabel(projects[p])}</h2><p>${data[i].goal}</p>${B('project:'+p,I(S.finished[p]?'CircleCheck':'FolderOpen')+(S.finished[p]?'View completed project':S.port[p]?'Continue project':'Open project'),'secondary')}</section>`).join('')}</div>`}
function notes(){return title('Notes',B('export',I('Download')+'Export notes','secondary'))+`<p class="lead">Your notes and case responses stay on this device. Use fictional data only.</p><label class="search">${I('Search')}<input type="search" autocomplete="off" placeholder="Search topics, notes and case responses" aria-label="Search notes and cases" id="search"></label><div class="card box" id="results">${results('')}</div>`}
function results(s){return data.map((d,i)=>[d,i]).filter(([d,i])=>[d.title,S.notes[i],S.reports[i]].join(' ').toLowerCase().includes(s.toLowerCase())).sort(([,a],[,b])=>Number(!!(S.notes[b]||S.reports[b]))-Number(!!(S.notes[a]||S.reports[a]))||a-b).map(([d,i])=>B('note:'+i,`${I('NotebookPen')}<span class="desc"><strong>${d.title}</strong><small>${escapeText((S.notes[i]||S.reports[i]).slice(0,110))||slot(i)+' · Add a note'}</small></span>${I('ChevronRight')}`,'task')).join('')||'<p>No matching notes or topics.</p>'}
function show(name,body,tag='Driftdeck'){
 if(!modal.open)returnFocus=document.activeElement?.dataset.act
 modal.setAttribute('aria-labelledby','dialogName')
 modal.innerHTML=`<div class="modalHead"><span class="eyebrow">${tag}</span>${B('close',I('X',22),'icon','Close dialog')}</div><div class="inside"><h2 tabindex="-1" id="dialogName">${name}</h2>${body}</div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;$('#dialogName').focus({preventScroll:true})
}
function close(){
 // Help is read-only. Leave the live form, focus target and scroll position intact.
 if(modal.querySelector('.guideTabs'))return dismissGuide()
 if(main.querySelector('.examAnswer')&&/^course-exam(Read|Again)/.test(returnFocus)){
  modal.close()
  main.querySelector('[data-act="'+returnFocus+'"]')?.focus({preventScroll:true})
  return
 }
 let search=$('#search')?.value;modal.close();render(false);if(search){$('#search').value=search;$('#results').innerHTML=results(search)}(returnFocus&&document.querySelector('[data-act="'+returnFocus+'"]')||$('h1')).focus({preventScroll:true})}
const area=(field,i,label,ph='Write in your own words…')=>`<label class="field">${label}<textarea data-index="${i}" data-field="${field}" maxlength="5000" placeholder="${ph}" spellcheck="false" autocomplete="off">${escapeText(S[field][i])}</textarea></label><small>${storageIssue?'Local saving unavailable. Export a backup.':'Saved on this device · Use fictional data only'}</small>`
const aboutDriftdeck=`<h3>About Driftdeck</h3><p>Driftdeck is an independent study tool. It is not affiliated with, endorsed by, or sponsored by CompTIA. CompTIA, Security+, Network+ and A+ are trademarks of CompTIA, Inc.</p><h3>Video lessons</h3><p>The A+ videos are free lessons by Professor Messer, played from YouTube. Driftdeck links to them with credit and is not affiliated with Professor Messer. ${A('https://www.youtube.com/@professormesser','Professor Messer on YouTube')}</p><h3>Privacy</h3><p>All progress stays on this device. Driftdeck sends nothing anywhere on its own. A+ videos load from YouTube’s privacy-enhanced player only after you press Play, and YouTube handles that viewing under Google’s privacy policy. Other optional links open external websites in your browser.</p><p>Use Settings → Save backup for each exam. Save investigations separately with Back up investigations and use Practice labs → Practice files for other labs. To erase everything in a browser, clear Driftdeck’s site data. For the Microsoft Store app, uninstall Driftdeck, which removes its saved data. For the downloaded Windows app, close it and delete %LOCALAPPDATA%\\Daywatch\\Profile. The Store app copies that folder on first start and never changes it, so delete it too if you used the downloaded app before. Delete exported files separately.</p>`
function settings(){
restore=null;show('Settings & accessibility',`<h3>Display</h3>${[['large','Larger text'],['contrast','Higher contrast'],['compact','Compact layout'],['reduce','Reduce motion'],['focus','Focus mode in lessons']].map(([k,v])=>`<label class="toggle">${v}<input type="checkbox" data-pref="${k}" ${(['compact','reduce','focus'].includes(k)?S.engine[k]:S[k])?'checked':''}></label>`).join('')}
<p>Press Ctrl + K to search. Use Tab and Shift + Tab to move, Enter or Space to select buttons, and Escape to close a dialog. Ctrl + plus or minus adjusts zoom. Motion follows your operating system.</p>
${B('keys44',I('Keyboard')+'Keyboard shortcuts','secondary')}<h3>Schedule</h3>${B('examDate','Exam date · '+countdown(),'secondary')}<label class="field">Plan start date<input type="date" id="startDate" min="2020-01-01" max="2099-12-31" value="${localDate(new Date(S.start))}"></label><p>Five weekdays per week. Weekend starts move to Monday. Changing dates preserves your progress.</p>
<h3>CompTIA Security+ data on this computer</h3>${backupActions()}<p>Your notes and progress are stored locally without app-level encryption. Keep real passwords, personal information and work logs out of the app. Backups are plain JSON.</p>
<div class="row">${B('backup',I('Download')+'Save backup','secondary')}${B('load',I('Upload')+'Restore','secondary')}${B('reset','Erase CompTIA Security+ data','link')}</div><p id="message" role="status"></p>${aboutDriftdeck}`)
}
function localDate(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function stats(){show('Your progress',`<p>${total()} of 60 sessions completed · ${streak()} study days in a row. Complete a task to count a study day. Weekends are optional.</p>
${S.legacy.some(Boolean)?'<p>Previous version · '+S.legacy.filter(Boolean).length+' completed tasks saved. New lessons require fresh checkpoints.</p>':''}<h3>Lessons by exam domain</h3>${domains.map((name,i)=>{const ids=domainLessons(i);return '<div class="spMeta"><span>'+(i+1)+'. '+name+'</span><strong>'+ids.filter(k=>done(k)===3).length+' / '+ids.length+'</strong></div>'}).join('')}<h3>Latest practice results</h3><p>${S.answers.filter(x=>x>0).length} correct · ${S.answers.filter(x=>x<0).length} to review · ${S.answers.filter(x=>x===0).length} unattempted</p>
<h3>Hands-on work</h3><p>${sprintCount()} of 12 weekly labs · ${labCount()} of ${reportTotal()} roadmap reports${quickProgress()}</p>
<div class="row">${B('page:1','Study plan','primary')}${B('page:2','Practice','secondary')}</div>`)}
function project(p){
 let [i,name,r,instr,out]=projects[p]
 show(name+previewLabel(projects[p]),`${labLink("Q"+Studio.pad(p+1),"Open project case file")}<p>${data[i].goal}</p><h3>1. Review the case</h3><p class="case">${data[i].case}</p>
 ${i===4?drill(true):''}<h3>2. Try an optional free lab</h3><p>${instr}</p>${resource(r)}
 <h3>3. Create your portfolio entry</h3><p>${out}</p>
 ${S.reports[i]?'<details><summary>Previous case response</summary><p class="wraptext">'+escapeText(S.reports[i])+'</p></details>':''}
 ${area('port',p,'Your write-up')}<details><summary>Check your reasoning</summary><p>${data[i].model}</p></details>
 <div class="row">${B('finish:'+p,S.finished[p]?'Reopen project':'Complete project','primary')}${B('report:'+p,I('FileDown')+'Export report','secondary')}</div><p role="status" id="message"></p>`,'Portfolio · '+slot(i))
}
function left(){return timer.until?Math.max(0,Math.ceil((timer.until-Date.now())/1000)):timer.seconds}
function updateTimer(){let el=$('#time');if(!timer||!el)return;let s=left();el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(s===0&&timer.until){timer.until=0;timer.seconds=0;$('#playTimer').textContent='Restart';$('#timeAlert').textContent='Timer finished. Take the time you need.'}}
setInterval(updateTimer,500)
const records=[
 ['08:57','jo','L20','Sign-in','Success'],
 ['09:02','lee','L17','Sign-in','Failed'],
 ['09:03','lee','L17','Sign-in','Success'],
 ['09:04','kim','L30','Sign-in','Failed'],
 ['09:05','jo','L20','Read file','Allowed'],
 ['09:06','kim','L30','Sign-in','Success'],
 ['09:07','lee','L17','View report','Allowed'],
 ['09:08','kim','L30','Sign-out','Success']]
function table(user='all',result='all'){
 const rows=records.filter(r=>(user==='all'||r[1]===user)&&(result==='all'||r[4]===result))
 return '<table><caption>'+rows.length+' matching events · Fictional data</caption><thead><tr>'+['UTC','User','Device','Event','Result'].map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
const choose=(id,label,options)=>'<label>'+label+'<select id="'+id+'"><option value="">Choose…</option>'+options.map(v=>'<option>'+v+'</option>').join('')+'</select></label>'
function drill(log){
 return '<div class="drill"><h3>'+(log?'Investigate the sign-in':'Try the classification')+'</h3>'+(log?
 '<p>Filter the log to Lee. Identify the device and count the failed sign-ins. Try the result filter to check your work.</p><div class="row"><label>User<select id="who"><option value="all">All users</option><option>lee</option><option>jo</option><option>kim</option></select></label><label>Result<select id="which"><option value="all">All results</option><option>Success</option><option>Failed</option><option>Allowed</option></select></label></div><div id="log" aria-live="polite">'+table()+'</div><div class="row">'+choose('a0','Lee’s device',['L20','L17','L30'])+choose('a1','Failed sign-ins for Lee',['0','1','2'])+'</div>':
 ['Public payroll file','Changed invoice','Unreachable clinic portal'].map((x,i)=>choose('a'+i,x,['Availability','Confidentiality','Integrity'])).join(''))+
 B('checkDrill:'+(log?1:0),'Check answers','secondary')+'<p id="drillStatus" role="status"></p></div>'
}
function checkDrill(log){
 let key=log?['L17','1']:['Confidentiality','Integrity','Availability'],bad=key.findIndex((ans,j)=>$('#a'+j).value!==ans)
 $('#drillStatus').textContent=bad<0?'Correct. Now explain your decision in the write-up below.':log?['Check the Device column for Lee’s events.','Count only failed events for Lee.'][bad]:['Think about who is allowed to see payroll.','Which property protects the accuracy of the invoice?','Which property lets people use the portal when they need it?'][bad]
}
document.addEventListener('change',e=>{if(['who','which'].includes(e.target.id))$('#log').innerHTML=table($('#who').value,$('#which').value)})

const bank=data.concat([{obj:'1.1',q:'Only the medical team may read a patient record. Which goal is this?',choices:['Confidentiality','Integrity','Availability'],why:'Confidentiality limits disclosure to authorized people.'},{obj:'1.1',q:'A backup service keeps booking online during an outage. What does it support?',choices:['Availability','Integrity','Confidentiality'],why:'Availability means authorized users can access a service when needed.'}])
const pool=i=>bank.map((d,j)=>+d.obj[0]===i+1?j:-1).filter(j=>j>=0)
function shuffle(a){let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function begin(ids){if(!ids.length)return;quiz={ids,pos:0,score:0,choice:null};ask()}
function ask(){
 const {ids,pos,choice}=quiz,k=ids[pos],d=bank[k]
 if(!d)practiceResult()
 if(!d)return show(quiz.score+' of '+ids.length+' correct','<p>Missed questions are available in Practice. Correct answers clear them from the queue.</p><div class="row">'+B('close','Done','primary')+B('again','Try again','secondary')+'</div>','Practice review')
 if(choice===null)quiz.order=shuffle(d.choices.map((_,i)=>i))
 show(d.q,sourceLabel(d)+answerList(d,quiz.order,choice,'answer')+(choice===null?'':'<p role="status"><strong>'+(choice===0?'Correct. ':'Incorrect. Review this idea. ')+ '</strong>'+d.why+'</p>'+B('forward',pos===ids.length-1?'View results':'Next question','primary')),'Question '+(pos+1)+' of '+ids.length+' · Objective '+d.obj)
}
function download(name,body){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:name.endsWith('.txt')?'text/plain':'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function go(p,d){
 if(p===0)monthPage=0;if(p===3)quickView=false;
 if(p===0&&d>next()){locked('Finish '+data[next()].title+' with at least 4 out of 5 to unlock the next lesson.');return}
 if(modal.open)modal.close();page=p;if(p===0)day=d??next();weekOpen=Math.floor(day/5);render()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-act]');if(!el||el.disabled)return
 let [action,val]=el.dataset.act.split(':'),i=Number(val)
 switch(action){
 case 'page':go(i);break
 case 'day':go(0,i);break
 case 'next':go(0);break
 case 'stats':stats();break
 case 'settings':settings();break
 case 'resources':show('Free resources','<p>Videos and labs open in your default browser. Choose the free lessons on external platforms. Skip any optional upgrades.</p>'+[0,3,4,1,6,2,5].map(resource).join(''),'Library');break
 case 'week':weekOpen=weekOpen===i?-1:i;render(false);document.querySelector('[data-act="week:'+i+'"]').focus();break
 case 'start':resumeLesson();break
 case 'task':openTask(i);break
 case 'close':close();break
 case 'tips':tips();break
 case 'review':begin(reviewIds());break
 case 'samples':begin(shuffle([302,303,304,305]));break
 case 'resume':modal.close();day=next();enter();break
 case 'step':enter(i);break
 case 'check':checkpoint(i);break
 case 'retry':enter(section);break
 case 'final':startFinal();break
 case 'pick':pick(i);break
 case 'advance':advance();break
 case 'recall':recall();break
 case 'flip':flip(i);break
 case 'return':go(0,day);break
 case 'playTimer':if(timer.until){timer.seconds=left();timer.until=0;el.textContent='Resume'}else{timer.until=Date.now()+(timer.seconds||(sectionTime(section)))*1000;el.textContent='Pause';$('#timeAlert').textContent=''}updateTimer();break
 case 'resetTimer':timer.seconds=sectionTime(section);timer.until=0;$('#playTimer').textContent='Start timer';$('#timeAlert').textContent='';updateTimer();break
 case 'checkDrill':checkDrill(i);break
 case 'project':project(i);break
 case 'finish':if(!S.port[i].trim()&&!S.finished[i]){$('#message').textContent='Add your write-up first.';return}S.finished[i]=!S.finished[i];save();close();break
 case 'report':download('Driftdeck-project-'+(i+1)+'.txt',projects[i][1]+'\nSimulated training case\n\n'+data[projects[i][0]].case+'\n\n'+S.port[i]);break
 case 'note':show(data[i].title,area('notes',i,'Study notes')+area('reports',i,'Case response')+'<div class="bottom">'+B('close','Done','primary')+'</div>',slot(i));break
 case 'export':download('Driftdeck-notes.txt',data.map((d,i)=>S.notes[i]||S.reports[i]?d.title+'\n'+S.notes[i]+'\n'+S.reports[i]+'\n':'').filter(Boolean).join('\n')||'No notes yet.');break
 case 'mix':begin(shuffle(bank.map((_,i)=>i)).slice(0,10));break
 case 'miss':begin(S.answers.map((x,i)=>x<0?i:-1).filter(i=>i>=0));break
 case 'weakSet':startWeakSet();break
 case 'domain':begin(shuffle(pool(i)));break
 case 'answer':if(quiz.choice!==null)return;quiz.choice=i;if(!i)quiz.score++;logAnswer(quiz.ids[quiz.pos],!i);save();ask()
  {const feedback=modal.querySelector('p[role="status"]')
   if(feedback){feedback.tabIndex=-1;feedback.focus()}}
  break
 case 'forward':quiz.pos++;quiz.choice=null;ask();break
 case 'again':begin(quiz.ids);break
 case 'backup':exportTrack('security',S);break
 case 'load':$('#upload').click();break
 case 'reset':restoreOrigin='erase';restore=defaults();show('Erase CompTIA Security+ data?', '<p>This clears CompTIA Security+ progress, projects, notes and shared display preferences on this device. CompTIA A+ and CompTIA Network+ records stay separate. Export a backup first if you want a copy.</p><div class="row">'+B('settings','Cancel','secondary')+B('replace','Erase CompTIA Security+ data','danger')+'</div><p id="message" role="status"></p>');break
 case 'replace':applyRestore();break
 }
})
document.addEventListener('input',e=>{
 const t=e.target,ds=t.dataset
 if(ds.field){S[ds.field][Number(ds.index)]=t.value;if(ds.field==='port'){S.finished[Number(ds.index)]=false;modal.querySelector('button[data-act^="finish:"]').textContent='Complete project'}save();if(storageIssue)t.parentElement.nextElementSibling.textContent='Saving unavailable. Export a backup in Settings.'}
 if(t.id==='search')$('#results').innerHTML=results(t.value)
 if(ds.pref){const prefs=['compact','reduce','focus'].includes(ds.pref)?S.engine:S;prefs[ds.pref]=t.checked;theme();save()}
})
document.addEventListener('change',async e=>{
 let t=e.target
 if(t.id==='startDate'&&t.validity.valid&&t.value){S.start=new Date(t.value+'T12:00:00').getTime();save();$('#message').textContent='Schedule updated.'}
 if(t.id==='upload'&&t.files.length){
 let f=t.files[0];t.value=''
 try{if(f.size>12000000)throw Error();previewProfile(JSON.parse(await f.text()),'Imported file')}
 catch{restore=null;$('#message').textContent='Invalid or oversized backup. Nothing was changed.'}
 }
})
modal.addEventListener('cancel',e=>{e.preventDefault();close()})

