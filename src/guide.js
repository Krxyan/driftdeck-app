// Beginner guide and tips. Opened from the "Guide" button in every toolbar,
// from the welcome banner on the certification picker, or with the ? key.
// Only the banner and first-visit hints remember presentation preferences.
const guideKey='driftdeck.guide.hidden'
let guideTab=0,hiddenHere=false,guideOpener
const guideTabs=['Start here','How it works','Tips','Words to know']
const guideTips=[
 'Study a little every weekday. One focused hour beats a long weekend cram.',
 'After each section, explain the idea out loud in one sentence without looking. If you can’t, read it again.',
 'Read the explanation for a missed question. Close it and explain why the other choices were wrong.',
 'Once a week, press Practice my weakest domain and spend that session there.',
 'Write notes in your own words. Copied notes are easy to forget.',
 'Save a backup every Friday and keep the file somewhere safe, such as OneDrive or a USB drive.',
 'Start the Investigation lab in Guided mode. Hints are recorded separately from your score.',
 'Missed a day? Nothing breaks. Open Driftdeck and continue with your next lesson.',
 'A passing lesson quiz unlocks the next lesson. Check your skills against the exam objectives before booking.',
 'Use made-up details only. Never type real passwords, personal information or work logs into the app.'
]
function guideHidden(){if(hiddenHere)return true;try{return localStorage.getItem(guideKey)==='1'}catch{return false}}
function tipOfDay(){return guideTips[Math.floor(now().getTime()/dayMS)%guideTips.length]}
// Shown on the certification picker until the person starts studying or hides it.
function guideBanner(fresh){
 if(!fresh||guideHidden())return ''
 return `<aside class="backupNudge guideWelcome" aria-label="Getting started"><span>${I('Compass',18)}<strong>Need a starting point?</strong> Compare the three tracks and see how to finish your first lesson.</span>
 ${B('helpGuide:0','Read the guide','primary')}${B('hideGuide','Hide','noteLink')}</aside>`
}
function guideTipLine(){return `<p class="guideTip">${I('Lightbulb',16)}<span><strong>Tip</strong> · ${tipOfDay()}</span>${B('helpGuide:2','More tips','noteLink')}</p>`}
const guideStep=(n,head,body)=>`<li><b>${n}</b><span><strong>${head}</strong>${body}</span></li>`
const guidePart=(icon,head,body)=>`<section class="guidePart"><h3>${I(icon,17)}${head}</h3>${body}</section>`
function guidePage(t){
 if(t===0){
  const picker=!!main.querySelector('.launchZone')
  const paths=[
   ['core1','CompTIA A+','Learn how computers work and how to fix them. Start with Core 1 for hardware or Core 2 for operating systems.'],
   ['net','CompTIA Network+','Learn how devices connect and how to trace a broken connection.'],
   ['security','CompTIA Security+','Learn to protect systems and investigate alerts. Start here for a security operations center (SOC) role.']
  ]
  const routes=paths.map(([id,name,why])=>{
   const label='<span><strong>'+name+'</strong>'+why+'</span>'
   return picker?B('course-pick:'+id,label+I('ChevronRight',18),'guidePath'):'<div class="guidePath">'+label+'</div>'
  }).join('')
  return `<h3>${picker?'Choose your starting point':'Find your track'}</h3>
   <p>${picker?'Select a track to open its overview. You can switch later without losing your place.':'Use Certifications to switch tracks. Each one saves progress separately.'}</p>
   <div class="guidePaths">${routes}</div>
   <h3>Your first session</h3><ol class="guideSteps">
   ${guideStep(1,'Start small.',' Choose Start lesson for Security+ or Start unit for A+ and Network+. Aim for one checkpoint if you only have a few minutes.')}
   ${guideStep(2,'Read and answer.',' Explain the idea in your own words. Answer each of the three checkpoints correctly to move on. Read the feedback and try again if needed.')}
   ${guideStep(3,'Apply it.',' Complete the guided case in Security+ or the repair simulation in A+ and Network+. Use only fictional details.')}
   ${guideStep(4,'Take the quiz.',' Get 4 of 5 correct to unlock the next lesson or unit. You can retry. Some reports keep both your first and latest scores.')}
   ${guideStep(5,'Back up weekly.',' Open Settings → Save backup, or Save both cores for A+. On a small Security+ screen, open Navigation first. Keep the file somewhere safe. The two labs have separate backups under How it works.')}
   </ol><p>Security+ has 60 one-hour lessons, or 12 weeks at five lessons a week. A+ has nine units across two cores. Network+ has five. Missing a day never locks you out.</p>
   <div class="courseActions">${B('helpGuide:1','How each part works '+I('ArrowRight',16),'secondary')}</div>`
 }
 if(t===1)return `<div class="guideParts">
 ${guidePart('BookOpen','Lessons and units','<p><strong>Security+:</strong> each lesson has three sections, a guided case and a five-question final quiz. <strong>A+ and Network+:</strong> each unit has three checkpoints, a hands-on support ticket lab and a five-question unit quiz. In both, 4 out of 5 passes and unlocks the next one.</p>')}
 ${guidePart('Target','Practice','<p>Try a mixed set of 10 or choose a domain. Revisit mistakes under Practice in Security+ or Retry missed in A+ and Network+. Practice never changes what is unlocked, so use it freely. Practice my weakest domain picks the area that needs the most work.</p>')}
 ${guidePart('MonitorPlay','A+ videos','<p>Open an A+ unit and look for <strong>Watch and check</strong> under an objective. Play loads a Professor Messer video from YouTube and opens 3 or 4 questions at the end. If you see Watch, return from the browser and choose Questions. Choose Read for a short offline explanation, then Questions to practice. Video quizzes are optional. The percentage on each core counts three checkpoints, a repair and the unit quiz for every unit.</p>')}
 ${guidePart('Layers','Review (Security+)','<p>Brings back ideas from earlier lessons so you don’t forget them. Try to answer without your notes. The sidebar shows a number when items are due.</p>')}
 ${guidePart('Radar','Investigation lab','<p>14 fictional cases in a pretend company. You read alerts and logs, collect evidence and decide what happened, like a junior SOC analyst. It opens in <strong>Guided</strong> mode, which highlights where to look and offers three levels of hints. Move to Standard when Guided feels easy, and try Exam (25 minutes, no hints) before interviews. Inside a case, the <strong>Guide</strong> button in the top bar explains every part of the screen.</p>')}
 ${guidePart('FlaskConical','Practice labs','<p>124 extra hands-on exercises with analyst tools such as Windows Event Viewer, log search, packet analysis and a Linux terminal. They are separate from your course scores. Items marked <em>Preview</em> are still being finished. Each lab has a <strong>How this lab works</strong> section under its goal.</p>')}
 ${guidePart('FolderClosed','Projects (Security+)','<p>Portfolio write-ups such as a phishing report or an incident handoff. Use fictional details, then export the report to show employers what you can do. <strong>How this works</strong> next to the title explains each part of a project page.</p>')}
 ${guidePart('NotebookPen','Notes and search','<p>Every lesson and unit has a notes box that saves as you type. On an A+ overview use Search A+ for lessons, readings, videos and labs. Use Question reports for the private notes saved through This looks wrong. In Security+, press Ctrl + K to search lessons, projects and labs.</p>')}
 ${guidePart('HardDrive','Backups','<p>Progress stays in this browser profile or desktop app. The two do not sync. Back up each area before moving or updating.</p><ul><li><strong>Each exam:</strong> Settings → Save backup. For A+, choose Save both cores. Restore this file from either core or open a single-core file in its matching core. These files are plain text. Use Restore in the same exam.</li><li><strong>Investigations:</strong> Investigation lab → Back up investigations. Use Restore investigations to load the file.</li><li><strong>Practice labs:</strong> Practice labs → Practice files → Download encrypted file. Open private copy starts a separate session in memory. Save another encrypted file before closing.</li></ul><p>Keep your lab passphrases safe. Use at least 12 characters. Lost passphrases cannot be recovered. Optional videos and external links use the internet.</p>')}
 </div><div class="courseActions">${B('signal',I('Radar',16)+'Open the Investigation lab','secondary')}${labLink()}</div>`
 if(t===2)return `<h3>Studying</h3><ul class="guideList">${guideTips.slice(0,5).concat(guideTips[8]).map(x=>'<li>'+x+'</li>').join('')}</ul>
 <h3>Using the app</h3><ul class="guideList"><li>${guideTips[5]}</li><li>${guideTips[7]}</li><li>Settings includes larger text, higher contrast and reduced motion. Security+ also offers focus mode.</li><li>Press <kbd>?</kbd> on a course page outside text fields and dialogs to open this guide. In Security+, <kbd>Ctrl</kbd> + <kbd>K</kbd> searches and <kbd>Alt</kbd> + <kbd>L</kbd> opens your next lesson. <kbd>F11</kbd> toggles full screen.</li></ul>
 <h3>Practising like an analyst</h3><ul class="guideList"><li>${guideTips[6]}</li><li>Write down why you made each decision in a case, not just what you chose. Interviewers ask about your reasoning.</li><li>Pair the app with free hands-on sites such as TryHackMe or LetsDefend. Security+ → Practice → Free resources has links.</li><li>Export finished projects and keep them in a portfolio. Label them as simulated.</li><li>${guideTips[9]}</li></ul>
 <h3>Before the exam</h3><ul class="guideList"><li>Take a full timed practice exam first. Short quizzes cannot predict your scaled score.</li><li>Compare your notes with the official CompTIA exam objectives and make sure you can explain each one without prompts.</li><li>Expect performance-based questions, where you work through a small scenario instead of picking one answer. The guided cases and labs are practice for these.</li></ul>`
 return `<p>Look up an unfamiliar term or search its definition.</p><label class="guideFind">Find a term<input type="search" id="guideQuery" placeholder="Try DNS or sign-in" autocomplete="off"></label><p role="status" id="guideCount"></p><dl class="guideWords">${[
  ['SOC','Security operations center. The team that watches for attacks and responds to them.'],
  ['CIA triad','Confidentiality limits who can see data. Integrity protects its accuracy. Availability keeps it accessible when needed.'],
  ['MFA','Multifactor authentication. Use different kinds of proof, such as a password and a security key.'],
  ['IP address','A number used to route data to a device on a network.'],
  ['DNS','Domain Name System. Looks up an address for a name such as example.com.'],
  ['DHCP','Dynamic Host Configuration Protocol. Gives a device an IP address and other network settings automatically.'],
  ['RAM','Random access memory. Temporary working space a computer uses while programs run.'],
  ['SPL','Search Processing Language. A way to filter and summarize logs. The practice lab simulates a small subset.'],
  ['KQL','Kusto Query Language. A way to ask questions about tables of data, including event logs.'],
  ['SIEM','Security information and event management. A tool that collects logs from many systems in one place so analysts can search them and get alerts.'],
  ['Log','A record a computer writes when something happens, such as a sign-in or a file being opened.'],
  ['Alert','A warning raised automatically when activity matches a rule. Not every alert is a real attack.'],
  ['Incident','An event that actually harms, or could harm, security. It needs a response.'],
  ['Triage','Deciding quickly how serious an alert is and what to look at first.'],
  ['False positive','An alert that looks bad but turns out to be harmless.'],
  ['IOC','Indicator of compromise. Evidence such as a suspicious IP address or file hash.'],
  ['Phishing','A fake message designed to trick someone into clicking a link, opening a file or giving away a password.'],
  ['Exam objective','One numbered skill on CompTIA’s official list, such as 4.2. Lessons and units are mapped to them.'],
  ['Domain','A group of objectives. Each domain is a set share of the exam.'],
  ['PBQ','Performance-based question. A small hands-on task in the real exam.']
 ].map(([a,b])=>'<dt>'+a+'</dt><dd>'+b+'</dd>').join('')}</dl>`
}
modal.addEventListener('input',e=>{
 if(e.target.id!=='guideQuery')return
 const query=e.target.value.trim().toLowerCase()
 let count=0
 for(const term of modal.querySelectorAll('.guideWords dt')){
  const def=term.nextElementSibling
  const match=(term.textContent+' '+def.textContent).toLowerCase().includes(query)
  term.hidden=def.hidden=!match
  if(match)count++
 }
 $('#guideCount').textContent=!query?'':count?count+(count===1?' match':' matches'):'No matches. Try a shorter word.'
})
function dismissGuide(){
 modal.close()
 if(guideOpener?.isConnected)guideOpener.focus({preventScroll:true})
 guideOpener=null
}
// The guide can duplicate the picker's actions. Remove them when the dialog closes.
modal.addEventListener('close',()=>{
 if(!modal.open&&modal.querySelector('.guideTabs')){modal.replaceChildren();guideOpener=null}
})
function helpGuide(t=guideTab){
 if(!modal.open)guideOpener=document.activeElement
 guideTab=guideTabs[t]?t:0
 show('Guide & tips',`<div class="coreTabs guideTabs" role="group" aria-label="Guide sections">${guideTabs.map((name,i)=>B('helpGuide:'+i,name,'','','aria-pressed="'+(i===guideTab)+'"')).join('')}</div><div class="guideBody">${guidePage(guideTab)}</div>`,'Driftdeck')
}
// Close before the lab records its opener, so Back returns to the course.
modal.addEventListener('click',e=>{
 if(e.target.closest('.guideBody [data-studio],.guideBody [data-act="signal"]'))dismissGuide()
})
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el||el.disabled)return
 const [act,arg]=el.dataset.act.split(':')
 if(act==='helpGuide'){
  const switching=modal.open&&el.closest('.guideTabs')
  helpGuide(arg===undefined?guideTab:Number(arg))
  if(switching)modal.querySelector('[data-act="helpGuide:'+guideTab+'"]')?.focus()
 }
 else if(act==='projectHelp')projectTour()
 else if(act==='hideGuide'){
  hiddenHere=true
  try{localStorage.setItem(guideKey,'1')}catch{toast('Guide hidden for this session. This preference could not be saved.')}
  render(false);$('h1')?.focus({preventScroll:true})
 }
})
document.addEventListener('keydown',e=>{
 if(e.key!=='?'||e.ctrlKey||e.metaKey||e.altKey||e.repeat||document.querySelector('dialog[open]'))return
 if(e.target.closest?.('input,textarea,select,[contenteditable],#signalHost'))return
 e.preventDefault();helpGuide()
})

// In-context walkthroughs for the hands-on areas. Each area remembers whether
// it has been opened so the first visit can point at its guide.
const seenKey=area=>'driftdeck.guide.seen.'+area
const seenHere=new Set()
function guideSeen(area){if(seenHere.has(area))return true;try{return localStorage.getItem(seenKey(area))==='1'}catch{return false}}
function markGuideSeen(area){seenHere.add(area);try{localStorage.setItem(seenKey(area),'1')}catch{}}
const toolHelp={
 Contacts:'compare repeated connections by source and time.',
 Schedule:'check which activity was planned for this time.',
 Exceptions:'compare observed activity with what was approved.',
 'Sign-ins':'compare failed and successful attempts with the handoff time.',
 Directory:'check who was assigned each device.',
 Ingestion:'compare when a record was created with when it arrived.',
 Pipeline:'inspect how records travel from the source to the queue.',
 Heartbeats:'look for gaps in the regular signals from a device.',
 Conversations:'compare what the requester asked with what the assistant returned.',
 'Access policy':'check what staff and visitors are allowed to see.',
 Fallback:'check what happens when an answer is missing.',
 'Reply queue':'read the proposed replies before publication.',
 Scanner:'inspect the checks applied to the reply batch.',
 References:'compare answers with the current source and its effective date.',
 Approvals:'check which actions were approved and for how long.',
 Validity:'compare approval conditions with the pending requests.',
 Revisions:'check what changed since a draft was approved.',
 'Write policy':'see which actions require a new approval.',
 Evidence:'every record in one table. Search or filter it, click a record to see its original fields, and pin the ones that matter.',
 Network:'which devices and sessions talked to each other.',
 Collector:'the health of the log feeds. A quiet feed can hide activity, so check it before you trust silence.',
 Response:'where you act, for example ending a session or changing access. Some actions cannot be undone, so gather evidence first.',
 Batch:'where you hold or release the payment batch. Releasing it locks the payments in.',
 Validation:'where you draft a change, test it and then apply it. Nothing goes live until you apply it.',
 Terminal:'a small pretend command line. Type help to see the commands.',
 Console:'a small pretend command line. Type help to see the commands.',
 Report:'where you write your finding, cite the evidence you pinned and submit.',
 Mail:'the messages involved, with their headers and saved link destinations.',
 Trace:'delivery records for each message and the web history request.',
 Register:'the list of payment changes you need to check.',
 Callbacks:'calls back to people on a number you already trust, to confirm a request is real.'
}
function caseTour(w,mode){
 const hints=mode==='Guided'||mode==='Standard'
 const tools=w.tools.map(name=>'<li><b>'+name+'</b> — '+toolHelp[name]+'</li>').join('')
 return `<p><b>${mode}</b> · ${SignalWorld.modes[mode]} ${mode==='Exam'?'The timer continues while this guide is open.':''}</p>
 <h3>Where to begin</h3><ol>
 <li>Read the request in <b>Case file → Activity</b>. On a phone, scroll below the tools. Pick one clue such as a name, a device or a time.</li>
 <li>Open <b>${w.tools[0]}</b> and look for that clue. In <b>Evidence</b>, open a related record and pin it. Check a second source before acting.</li>
 <li>Watch the status strip after each action. Impact measures disruption in staff-minutes. Integrity tracks the condition of the evidence. The simulated clock advances with actions.</li>
 <li>Open <b>Report</b>, choose a finding and cite your pins. After submitting, read the debrief.</li></ol>
 ${hints?'<p>Stuck? Press <b>Hint</b> for up to three clues. Hints are recorded separately from your score.</p>':''}
 <h3>Your tools</h3><p>Use the tool tabs or press Ctrl + K to switch tools. The back arrow saves and leaves.</p>
 <ul>${tools}</ul>
 <h3>Case file</h3><p>Check <b>Activity</b> for updates, <b>Pins</b> for saved evidence and <b>Notebook</b> for your reasoning. Use <b>Messages</b> to ask staff questions. All records are fictional.</p>`
}
function practiceHelp(lab){
 if(lab)return `<p><b>Start with the goal under the title.</b> Use fictional data only.</p><ul>
 <li><b>Tool panel</b> contains the task. Open any help sections inside it, such as <em>Syntax and fields</em>.</li>
 <li><b>Case file</b> on the right or below the tool contains your latest result, a hint when Guided is on, the evidence you collected, your notes and a timeline of what you did.</li>
 <li><b>Guided / Independent</b>: Guided shows hints. Switch to Independent once a lab feels easy.</li>
 <li><b>New attempt</b>: replaces the current work and notes. Save a copy in Practice files first if you need them. Your first and latest scores are kept.</li>
 <li><b>Follow this incident</b>, when shown, carries the same data into a related lab, the way an analyst follows one alert across tools.</li>
 <li><b>Check result</b> grades your work when available. Use the feedback to try again. The timed shift has its own controls.</li></ul>`
 return `<p>Short hands-on exercises with pretend data. They never change your course scores, so experiment freely.</p>
 <dl class="wkHelpList"><dt>Analyst tools</dt><dd>The tools SOC analysts use every day: Event Viewer, log search, packet analysis, a Linux terminal and more.</dd>
 <dt>Guided cases</dt><dd>One exercise for each Security+ lesson (G01 to G60), in lesson order.</dd>
 <dt>Weekly labs</dt><dd>Longer end-of-week labs (W01 to W12).</dd>
 <dt>Portfolio and Quick projects</dt><dd>Exercises that end with a report you can export for your portfolio.</dd>
 <dt>CompTIA A+ and Network+</dt><dd>Repair and network troubleshooting simulations.</dd>
 <dt>SOC review</dt><dd>Follow-up exercises for the Investigation lab cases.</dd>
 <dt>Review</dt><dd>Missed checks return immediately. Completed labs return after seven days. Preview activities are excluded.</dd></dl>
 <h3>Where to start</h3><ol><li>Open <b>Analyst tools → A2 SPL-style search</b>.</li><li>Read the goal under the title.</li><li>Keep <b>Guided</b> on so the Case file shows hints.</li><li>Do the task, then press <b>Check result</b> at the bottom.</li><li>Next, try <b>B3 Linux terminal</b>, then a Guided case that matches your current lesson.</li></ol>
 <p>Items marked <em>Preview</em> still work but are being finished, so they don’t count toward progress.</p>`
}
function projectTour(){
 markGuideSeen('project')
 show('How this project works',`<p>Each project is a small piece of realistic SOC work with made-up data. It ends with a report you can add to your portfolio.</p>
 <h3>The three steps</h3><ol><li><b>Hands-on lab</b>: the project exercise. Do what the <b>Success criteria</b> box describes.</li><li><b>Checkpoint</b>: one question about what you found.</li><li><b>Portfolio report</b>: write up your work in your own words and export it.</li></ol><p>Each step unlocks the next, and you can retry any check.</p>
 <h3>Other parts of the page</h3><ul><li><b>Open project case file</b> opens the same project in Practice labs, with fresh data each attempt and a notes area.</li><li><b>Investigate a new case</b> opens a related SOC case for extra practice.</li><li><b>Session plan</b> splits the project into one-hour sessions. Tick each one when you finish it.</li><li><b>Review the basics</b> links back to the lessons this project uses.</li></ul>
 <h3>How to start</h3><ol><li>Read the goal and the Success criteria at the top of the lab.</li><li>Work through the exercise one step at a time, for example with <b>Next event</b>.</li><li>Write down times, sources and anything unusual in your notes as you go.</li><li>Press the check button. If it says something is wrong, read the feedback and try again.</li><li>Answer the checkpoint, then write the report. Explain why, not just what.</li></ol>`,'Projects')
}
