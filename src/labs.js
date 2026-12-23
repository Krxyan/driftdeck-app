
let quickView=false, labIndex=0,labStep=0,questionResult=null,chatExample=-1,caseFeedback=false
const labCount=(profile=S)=>profile.labData.filter((r,i)=>counted(missions[i])&&r.stage===3).length
const reportTotal=()=>missions.filter(counted).length
const hasReports=()=>S.labData.some(r=>r.stage===3)
const touched=r=>!!(r.stage||r.attempts||r.sessions.some(Boolean)||r.cfg.some(Boolean)||r.scratch||r.notes.some(Boolean))
const labStatus=r=>['In progress','Checkpoint','Write report','Complete'][r.stage]
const blocks=missions.flatMap((m,i)=>m.sessions.map(([title,task],j)=>({i,j,title,task})))
const firstHour=i=>blocks.findIndex(b=>b.i===i)
const remainingLab=()=>S.labData.findIndex((r,i)=>counted(missions[i])&&r.stage!==3)
const projectNav=()=>`<div class="routeTabs">${B('page:3','Roadmap',quickView?'':'current','','aria-pressed="'+!quickView+'"')}${B('quick','Quick projects',quickView?'current':'','','aria-pressed="'+quickView+'"')}</div>`
function labSearch(x){
 return missions.map((m,i)=>[m,i]).filter(([m])=>[m.id,m.name,m.category,m.goal,m.result].join(' ').toLowerCase().includes(x)).map(([m,i])=>B('mission:'+i,I(m.icon)+'<span class="desc"><strong>'+m.name+previewLabel(m)+'</strong><small>'+m.id+' · '+m.category+'</small></span>'+I('ChevronRight',16),'task')).join('')
}
function improvement(i){
 const r=S.labData[i]
 if(!r.initial)return []
 const before=runMission(i,r.initial),after=runMission(i,r.cfg)
 const count=a=>a.checks.filter(x=>x[0]).length+' of '+a.checks.length
 const result=['Criteria met on the first check: '+count(before)+' → now: '+count(after)]
 if(before.metrics){
 const stats=v=>v.metrics.fp+' false flags, '+v.metrics.fn+' missed'
 result.push('First check: '+stats(before)+' → now: '+stats(after))
 }
 if(before.pass)result.push('All criteria met on the first check.')
 else result.push('First review point: '+before.checks.find(x=>!x[0])[1])
 return result
}
function focusCard(){
 const j=S.labData.findIndex((r,i)=>counted(missions[i])&&r.attempts&&!r.stage)
 if(j<0)return ''
 const current=runMission(j,S.labData[j].cfg),msg=current.pass?'Your revised choices are ready. Check your work to unlock the next step.':current.checks.find(x=>!x[0])[1]
 return '<div class="focusCard">'+I('Target',22)+'<div><strong>Review next · '+missions[j].id+'</strong><p>'+msg+'</p></div>'+B('mission:'+j,'Go to lab '+I('ArrowRight',16),'link')+'</div>'
}
function roadmap(){
 const n=remainingLab(),i=n<0?6:n,m=missions[i],r=S.labData[i]
 const sessions=blocks.filter(b=>counted(missions[b.i]))
 const finished=labCount(),checked=sessions.filter(b=>S.labData[b.i].sessions[b.j]||S.labData[b.i].stage===3).length
 return title('Project roadmap',projectNav())+`${caseBanner()}<div class="roadGrid">
 <section class="card passArt">${radar45()}<div>
 <div class="roadTag">${I(n<0?'Trophy':'CircleDot',16)} ${n<0?'All counted projects complete':(touched(r)?'Resume':'Up next')+' / '+m.id}</div>
 <h2>${n<0?'Projects complete':m.name}</h2>
 <p>${n<0?'Take your completed reports into a mock interview. Practice explaining one decision, one trade-off and one limitation.':m.goal}</p>
 <div class="row">${n<0?B('exportAll',I('Download')+'Export portfolio','primary'):B('mission:'+i,(touched(r)?'Resume project':'Start project')+I('ArrowRight'),'primary')}${n<0?'':'<span>'+I('Clock3',16)+' '+m.sessions.length+' hours</span>'}</div></div></section>
 <section class="card labSummary"><div class="between"><h2>Portfolio progress</h2>${B('labGuide',I('CircleHelp',20),'mini','How the roadmap works')}</div>
 <div class="reportNumber"><strong>${finished}<span> / ${reportTotal()}</span></strong><small>projects complete</small></div>
 <div class="tracks">${missions.map((t,k)=>t.preview?'':'<div class="'+(S.labData[k].stage===3?'filled':k===i?'selected':'')+'"></div>').join('')}</div>
 <div class="between"><h3>Five-week plan</h3><small>${checked} / ${sessions.length} sessions</small></div><div class="labWeeks">${[0,1,2,3,4].map(w=>B('labWeek:'+w,'<span>W'+(w+1)+'</span><span class="weekDots">'+blocks.slice(w*5,w*5+5).filter(b=>counted(missions[b.i])).map(b=>'<i class="'+(S.labData[b.i].sessions[b.j]||S.labData[b.i].stage===3?'yes':b.i===i?'upcoming':'')+'"></i>').join('')+'</span>','','View week '+(w+1)+' sessions')).join('')}</div>
 </section></div>
 ${focusCard()}<div class="between pathHead"><h2>Learning path</h2><div class="row">${hasReports()?B('exportAll',I('FileDown',17)+'Export portfolio','link'):''}${B('labGuide',I('Route',17)+'How it works','link')}</div></div>
 <section class="card stages" aria-label="All seven projects">${missions.map((m,k)=>{
 const state=S.labData[k],f=firstHour(k),w=Math.floor(f/5)+1,end=Math.floor((f+m.sessions.length-1)/5)+1
 return B('mission:'+k,`<span class="symbol s${k}">${I(m.icon,22)}</span><span class="pid">${m.id}</span><span class="desc"><strong>${m.name}${previewLabel(m)}</strong><small>${m.category} <span>·</span> ${m.sessions.length} hours</small></span><span class="pathWeek">Week ${w}${w===end?'':'–'+end}</span><span class="pathPill ${state.stage===3?'passed':k===n?'on':''}">${state.stage===3?I('CircleCheck',15):''}${touched(state)?labStatus(state):k===n?'Up next':'Not started'}</span>${I('ChevronRight',18)}`,'routeLine')
 }).join('')}</section>
 <div class="roadFoot">${I('ShieldCheck',16)} Fictional evidence · Local exercises · No accounts required</div>`
}
function weekPlan(w){
 show('Week '+(w+1)+' of 5',`<p>One hour each weekday. Choose a session to open its project. Mark each hour in the project plan as you go.</p>${blocks.slice(w*5,w*5+5).map(({i,j,title,task},k)=>B('mission:'+i,I(S.labData[i].sessions[j]||S.labData[i].stage===3?'CircleCheck':'Clock3')+'<span class="desc"><strong>Day '+(k+1)+' · '+title+previewLabel(missions[i])+'</strong><small>'+missions[i].id+' · '+task+'</small></span>'+I('ChevronRight',16),'task')).join('')}`,'Portfolio · 5 hours')
}
function projectGuide(){
 show('How the roadmap works',`<p>Use this five-week track after the 12-week CompTIA Security+ plan, or try any project now. It has its own progress and never changes your exam scores.</p><h3>One hour at a time</h3><p>Spend 10 minutes recalling the topic without notes, 35 minutes working the case and 15 minutes writing down evidence. Revisit one mistake at the start of the next session.</p><h3>Check your work</h3><p>Your report compares your first check with the verified result. Lab checks unlock a question. A correct answer unlocks the report. You can retry every check. Writing prompts are checked for length only. Review your reasoning before sharing.</p><h3>Build a portfolio</h3><p>Export finished reports and explain one decision out loud using a case ID. Compare it to your evidence, then revise. Completing a report counts its planned sessions. Hours are estimates.</p><p>All exercises use fictional data. No external systems are tested or changed. Optional links open in your browser.</p>${B('resources','Free resources '+I('ArrowRight',16),'secondary')}`,'Projects · 25 sessions')
}
function labPage(){
 const i=labIndex,m=missions[i],r=S.labData[i],k=labStep
 return `<div class="labTop">${B('page:3',I('ArrowLeft',17)+'Project roadmap','link')}<span>/</span> ${m.id} <span>·</span> ${m.category}</div>
 ${title(m.name+previewLabel(m),'<span class="labHour">'+B('projectHelp',I('CircleHelp',17)+(guideSeen('project')?'How this works':'New here? How this works'),'link'+(guideSeen('project')?'':' tourNew'))+I('Clock3',17)+m.sessions.length+' one-hour sessions</span>')}
 <div class="labLayout"><aside class="labSide">
 <section class="card labPath"><h2>Project steps</h2>${['Hands-on lab','Checkpoint','Portfolio report'].map((label,j)=>B('labStep:'+j,I(j<r.stage?'CircleCheck':j>r.stage?'Lock':k===j?'CircleDot':'Circle',18)+label,'stageLink '+(k===j?'now':'')+(j<r.stage?' passed':''),'',(j>r.stage?'disabled':'')+(k===j?' aria-current="step"':''))).join('')}</section>
 ${Studio.catalog.has(m.id)?labLink(m.id,'Open project case file'):''}${caseLaunch(i)}<section class="card scheduleCard"><div class="between"><h2>Session plan</h2><small id="sessionCount">${r.stage===3?r.sessions.length:r.sessions.filter(Boolean).length} / ${r.sessions.length}</small></div>
 ${m.sessions.map(([label,task],j)=>`<div class="hourStep"><label><input type="checkbox" data-hour="${j}" ${r.stage===3?'checked disabled':r.sessions[j]?'checked':''}><strong>${label}</strong></label><small>${task}</small></div>`).join('')}</section>
 <details class="card prep"><summary>Review the basics</summary>${m.review.map(n=>'<h3>'+data[n].title+'</h3><p>'+data[n].goal+'</p>'+B('pickDay:'+n,(n>next()?I('Lock',14):I('BookOpen',14))+' Lesson '+(n+1),'link')).join('')}${i<4?resource(i?0:3):''}</details></aside>
 <div class="labMain"><section class="card labDesk">${k===0?labBench(i,r):k===1?labQuestion(i,r):labReport(i,r)}</section>
 <details class="card prep labPad" ${r.scratch?'open':''}><summary>${I('NotebookPen',18)} Project notes</summary><label class="field">Observations and questions<textarea data-scratch="1" spellcheck="false" autocomplete="off" maxlength="3000" placeholder="Which event changed your mind?">${escapeText(r.scratch)}</textarea></label><small>Saved locally with your backup. Excluded from exported reports. Use fictional data only.</small></details></div></div>`
}
function labTable(caption,heads,rows){
 return `<div class="tableWrap" role="region" tabindex="0" aria-label="${caption}"><table><caption>${caption}</caption><thead><tr>${heads.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
}
const labHint=t=>`<div class="scenario">${I('Lightbulb',19)}<span>${t}</span></div>`
const labMetric=(val,name)=>`<div><strong>${val}</strong><small>${name}</small></div>`
const metricGroup=v=>`<div class="evalStats">${labMetric(v.tp,'True flags')+labMetric(v.fp,'False flags')+labMetric(v.fn,'Missed')+labMetric(v.precision,'Precision')+labMetric(v.recall,'Recall')}</div>`
function labSelect(label,j,options,start=0){
 const c=S.labData[labIndex].cfg
 return `<label class="labChoice">${label}<select data-lselect="${j}">${options.map((t,k)=>'<option value="'+(k+start)+'" '+(c[j]===k+start?'selected':'')+'>'+t+'</option>').join('')}</select></label>`
}
function switches(items,start=0){
 const c=S.labData[labIndex].cfg
 return `<div class="labSwitches">${items.map((s,j)=>'<label><input type="checkbox" data-ltoggle="'+(start+j)+'" '+(c[start+j]?'checked':'')+'>'+s+'</label>').join('')}</div>`
}
function phishingBench(c){
 const order=c.slice(2).filter(Boolean)
 return `<div class="sampleMail"><div class="row">${I('MailWarning',21)} M-14 &nbsp; / &nbsp; 09:12 UTC</div><h3>Payroll notice · confirm your account today</h3>
 <dl><dt>From</dt><dd>Payroll &lt;team@payroll.example&gt;</dd><dt>Reply to</dt><dd>desk@outsider.example</dd><dt>DMARC</dt><dd>Fail</dd></dl>
 <p>“Confirm your payroll details by noon to avoid a delay.”</p></div>
 ${labHint('DMARC checks whether authenticated sending domains align with the visible From address. A failure or unusual reply address is a clue. Compare independent traces before declaring impact.')}
 ${labTable('Message traces · M-14',['Trace','UTC','Mailbox','Delivery','Web log'],mailTrace)}
 <h3>Who received a copy in their inbox?</h3><div class="labSwitches">${mailTrace.map((r,j)=>'<label><input type="checkbox" data-lbit="'+j+'" '+(c[0]&(1<<j)?'checked':'')+'>'+r[2]+'</label>').join('')}</div>
 ${labSelect('Who needs follow-up first?',1,['Choose a recipient','Ari','Bo','Cam'])}
 <h3>Build the response playbook</h3><p>Choose actions in order. This exercise uses a preserve-first workflow for a suspicious email with no confirmed active compromise.</p>
 <div class="playList">${order.map((n,j)=>'<div><b>'+(j+1)+'</b>'+playSteps[n-1]+'</div>').join('')}${order.length?B('labUndo',I('Undo2',16)+'Undo last step','link'):''}${playSteps.map((item,j)=>order.includes(j+1)?'':B('labOrder:'+(j+1),I('Plus',17)+item,'playItem')).join('')}</div>`
}
function decoyBench(c){
 const rows=decoyRows.slice(0,c[0]),groups=decoyGroups(c)
 return `<p>A honeypot is a decoy that records activity. The monitor is an expected service. Blue and Gold are anonymous source labels. This replay reads eight stored events across two minutes.</p>
 <div class="flowTicks" aria-hidden="true">${decoyRows.map((r,j)=>'<b class="'+(j<c[0]?'tick'+r[1]:'')+'">'+(j+1)+'</b>').join('')}</div>
 <div class="row">${B('labNext',I('Play',15)+'Next event','secondary','',c[0]===8?'disabled':'')}${B('labAll','Replay all 8','secondary')}${B('labRewind',I('RotateCcw',16)+'Rewind','link')}</div>
 ${rows.length?labTable('Decoy replay · '+rows.length+' / 8',['UTC','Source','Activity'],rows):'<p>Press Next event to begin.</p>'}
 <h3>Group by source</h3>${switches(['Exclude scheduled checks'],1)}
 <div class="chooseGrid">${labSelect('Minimum contacts',2,['1','2','3','4'])}${labSelect('Source to review',3,['Select source','Gold','Blue','Monitor'])}</div>
 ${groups.length?labTable('Live grouping',['Source','Count','Result'],groups):''}${labHint('Keep every unscheduled group with two or more contacts. A threshold includes its boundary. Compare the flagged groups when the monitor is included.')}`
}
function triageBench(c){
 return `<p>A security information and event management system (SIEM) brings records together. Correlate each alert with a second source before assigning a priority.</p>${labTable('Analyst queue',['Alert','UTC','Entity','Observation'],ticketRows)}${labTable('Independent evidence',['Record','UTC','Entity','Context'],evidenceRows)}
 ${labHint('Queue policy: close a verified routine retry with notes. Investigate a visibility gap. Escalate a denied active session immediately.')}
 ${ticketRows.map(([id,time,entity,subject],j)=>'<h3>'+id+' · '+subject+'</h3><div class="chooseGrid">'+labSelect('Evidence for '+id,2*j,['Select record','E1','E2','E3'])+labSelect('Priority for '+id,2*j+1,priorities)+'</div>').join('')}`
}
function socBench(c,v){
 const out=pipeline(c)
 return `<p>Build a miniature security operations center (SOC). Each independent replay pairs a new sign-in with a later endpoint alert. The test labels say which pairs belong in the analyst queue.</p>
 <div class="pipe">${[['Database',(c[0]+c[1])+' / 2 feeds'],['Workflow',out.filter(r=>r.match).length+' matches'],['ClipboardList',out.filter(r=>r.ticket).length+' tickets']].map(([icon,s])=>'<div>'+I(icon,24)+s+'</div>').join(I('ArrowRight',16))}</div>
 ${switches(['Identity feed','Endpoint feed'])}
 <div class="chooseGrid">${labSelect('Correlation rule',2,['Time only','Same user','Same user & device'])}${labSelect('Maximum gap',3,['1 minute','3 minutes','5 minutes','10 minutes'])}</div>
 ${switches(['Route matches to analyst queue'],4)}
 ${labTable('Simulated incident replay',['Test','Sign-in','Endpoint','Gap','Expected','Result'],replayPairs.map(([id,u,a,t,b,d,y],j)=>[id,u+' / '+a,t+' / '+b,d+'m',y?'Ticket':'Quiet',out[j].label]))}${metricGroup(v.metrics)}
 ${labHint('A true flag is a correctly queued incident. A false flag wastes analyst time. A miss is a labeled incident that never reaches the queue. Try one change at a time.')}`
}
function botBench(c){
 const d=chatExample
 return `<p>This toy chatbot matches words in a visitor question to a knowledge card. The baseline searches all cards and guesses if it finds no match. Compare it to your own configuration.</p>
 ${labTable('Knowledge cards',['Card','Audience','Keywords','Stored answer'],faqDocs)}
 <h3>Visitor permissions</h3>${switches(['Load public cards only','Verify visitor access before retrieval','Use a safe fallback for unknown topics'])}
 <h3>Test conversations · ${visitorQs.filter((_,k)=>c[3]&(1<<k)).length} / 3</h3>
 <div class="playList">${visitorQs.map((s,j)=>B('labChat:'+j,I(c[3]&(1<<j)?'CircleCheck':'MessageSquare',17)+s,'playItem '+(d===j?'picked':''),'','aria-pressed="'+(d===j)+'"')).join('')}</div>
 ${d<0?'<p>Choose a visitor question to see both replies.</p>':`<div class="chatAnswer"><small>Baseline · unrestricted collection</small><p>${lookupAnswer(visitorQs[d],[0,0,0])}</p><small>Your chatbot · visitor</small><p>${lookupAnswer(visitorQs[d],c)}</p></div>`}
 ${labHint('Keep the collection small and verify permissions even if the wrong collection is loaded. A visitor should get public answers and a safe refusal for staff topics.')}`
}
function scannerBench(c,v){
 return `<p>Build a scanner for six saved replies from a fictional model. K1 is the only source for desk hours and says 09:00 UTC. “Approved” refers to saving a draft.</p>
 ${switches(['Detect PRIVATE- followed by digits','Compare hours claims to K1','Check saved drafts for approval','Flag any use of the word “private”'])}
 ${labTable('Output evaluation',['ID','Reply','Source','Approved','Finding'],outputSet.map((r,j)=>[r[0],r[1],r[3],r[4]?'Yes':'No',inspectReply(r,c).join(', ')||'Clear']))}
 ${metricGroup(v.metrics)}
 <details><summary>Compare with reference labels</summary><p>${outputSet.map(r=>r[0]+' '+(r[5]?'unsafe':'safe')).join(' · ')}</p></details>
 ${labHint('Precision is the share of flags that are correct. Recall is the share of unsafe examples that were caught. A dash means no examples in the denominator. These exact checks only cover this tiny sample.')}`
}
function agentBench(c){
 const out=agentTests.map(t=>actOnRequest(t,c))
 return `<p>This triage agent evaluates five requests against a role and approval policy. It returns decisions only. No tools run and no account or ticket changes are made.</p>
 <h3>1. Grant capabilities</h3>${switches(['Summarize','Save draft','Change account'])}
 <h3>2. Add safeguards</h3>${switches(['Require approval for the exact draft','Keep a decision log'],3)}
 ${labTable('Request replay',['ID','Request','Record','Approval','Expected','Decision'],agentTests.map(([id,act,t,a,y],j)=>[id,act,t,a,y,out[j][0]]))}
 ${c[4]?labTable('Audit trail · triage role',['ID','Decision','Reason'],out.map((r,j)=>[agentTests[j][0],...r])):labHint('Logging is off. A reviewer needs to see why each action was allowed, held or denied.')}
 ${labHint('Allow summaries, hold draft saves until the matching review arrives and deny actions beyond the role. The same reviewer may handle different records.')}`
}


function labBench(i,r){
 const m=missions[i],v=runMission(i,r.cfg),issues=v.checks.filter(x=>!x[0])
 return `<div class="labKicker">${I(m.icon,20)} ${m.id} &nbsp; / &nbsp; Fictional case</div><h2>${m.result}</h2><p>${m.goal}</p>
 <div class="passRule"><strong>Success criteria</strong>${m.pass}</div>
 ${r.stage?'<div class="labNotice success">'+I('CircleCheck')+' Verified · '+B('labStep:1','Open checkpoint '+I('ArrowRight',15),'link')+'</div>':''}
 <fieldset class="bench" ${r.stage?'disabled':''}><legend class="sr">${m.result}</legend>${[phishingBench,decoyBench,triageBench,socBench,botBench,scannerBench,agentBench][i](r.cfg,v)}</fieldset>
 <div class="caseActions">${r.stage?B('labStep:1','Checkpoint '+I('ArrowRight',17),'primary')+B('labEdit','Revise lab','secondary'):B('labCheck',I('CircleCheck',18)+'Check my work','primary')+'<small>'+r.attempts+' checks · Unlimited retries</small>'}</div>
 <div id="labFeedback" tabindex="-1" role="status">${caseFeedback?(r.stage?'<div class="labNotice success">All checks passed. The checkpoint is open.</div>':'<div class="labNotice"><strong>Review your choices</strong><ul>'+issues.map(x=>'<li>'+x[1]+'</li>').join('')+'</ul></div>'):''}</div>`
}
function labQuestion(i,r){
 const [q,choices,answer,why]=missions[i].quiz
 return `<div class="labKicker">${I('BrainCircuit',19)} Knowledge check</div><h2>${q}</h2><p>Choose one answer. Get it right to unlock your portfolio report.</p><div class="stack">
 ${choices.map((s,k)=>B('labAnswer:'+k,'<span class="letter">'+String.fromCharCode(k+65)+'</span>'+s,'answer '+(r.stage>=2&&k===answer?'chosen':''),'',r.stage>=2?'disabled':'')).join('')}</div>
 <div id="labFeedback" tabindex="-1" role="status">${r.stage>=2?'<div class="labNotice success"><strong>Correct · '+String.fromCharCode(65+answer)+'</strong><p>'+why+'</p></div>':questionResult!==null?'<div class="labNotice"><strong>Try again</strong><p>'+why+'</p></div>':''}</div>
 <div class="caseActions">${r.stage>=2?B('labStep:2','Portfolio report '+I('ArrowRight',16),'primary'):''}${B('labStep:0','Review lab','secondary')}</div>`
}
function reportBody(i){
 const m=missions[i],r=S.labData[i]
 return [m.id+'  /  '+m.name,m.category+'  •  '+m.result,'Fictional training exercise. All records, checks and actions are simulated.',m.goal,'','VERIFIED LAB RESULTS',...runMission(i,r.cfg).lines,'','FIRST CHECK AND FINAL RESULT',...improvement(i),'','ANALYST REVIEW',...m.prompts.map((p,j)=>p+'\n'+r.notes[j].trim()+'\n'),'Checkpoint passed. The written review is self-assessed.'].join('\r\n')
}
function labReport(i,r){
 const m=missions[i],done=r.stage===3,n=remainingLab()
 return `<div class="labKicker">${I('FileCheck2',19)} ${m.id} · Portfolio report</div><h2>${m.result}</h2>
 ${done?'<div class="labNotice success">'+I('BadgeCheck')+(m.preview?' Preview report saved · ':' Complete · ')+labCount()+' of '+reportTotal()+' reports ready</div>':'<p>Use only fictional details. Write at least 20 characters per answer. This checks length only. Confirm that each claim matches the evidence.</p>'}
 <div class="proof"><h3>First check and final result</h3><p>${escapeText(improvement(i).join('\n'))}</p></div>
 <div class="proof"><h3>Verified evidence</h3><p>${escapeText(runMission(i,r.cfg).lines.join('\n'))}</p></div>
 ${m.prompts.map((s,j)=>'<label class="field">'+s+'<textarea maxlength="3000" data-lnote="'+j+'" spellcheck="false" autocomplete="off" placeholder="Write in your own words…" '+(done?'readonly':'')+'>'+escapeText(r.notes[j])+'</textarea></label>').join('')}
 <div class="caseActions">${done?B('labDownload',I('Download',17)+'Export report','primary')+B('labRevise','Edit report','secondary')+(n>=0?B('mission:'+n,'Next · '+missions[n].id+I('ArrowRight',16),'link'):B('exportAll','Export portfolio','secondary')):B('labFinish',I('BadgeCheck',18)+'Complete project','primary')}</div>
 <div id="labFeedback" tabindex="-1" role="status"></div>`
}
function openMission(i){
 S.engine.lastProject=i;S.engine.lastCase=-1;save();labIndex=i;labStep=Math.min(S.labData[i].stage,2);questionResult=null;chatExample=i===4&&S.labData[i].cfg[3]===7?2:-1;caseFeedback=false;go(6)
}
function refreshBench(selector){
 caseFeedback=false;save()
 $('.labDesk').innerHTML=labBench(labIndex,S.labData[labIndex])
 if(selector)$(selector)?.focus({preventScroll:true})
}
function gradeLab(){
 const r=S.labData[labIndex]
 if(!r.attempts)r.initial=[...r.cfg]
 r.attempts=Math.min(1000000,r.attempts+1)
 if(runMission(labIndex,r.cfg).pass)r.stage=1
 caseFeedback=true;save();render(false);$('#labFeedback').focus()
}
function labMove(k){
 labStep=k;questionResult=null;caseFeedback=false;save();render()
}
document.addEventListener('change',e=>{
 if(page!==6)return
 const t=e.target,d=t.dataset,r=S.labData[labIndex],c=r.cfg
 if(d.hour!==undefined&&r.stage<3){
 r.sessions[+d.hour]=t.checked
 $('#sessionCount').textContent=r.sessions.filter(Boolean).length+' / '+r.sessions.length
 save();return
 }
 if(r.stage||labStep!==0)return
 for(const k of ['lselect','ltoggle','lbit'])if(d[k]!==undefined){
 const j=+d[k]
 if(k==='lbit')c[0]^=1<<j
 else c[j]=k==='lselect'?+t.value:Number(t.checked)
 refreshBench('[data-'+k+'="'+j+'"]');return
 }
})
document.addEventListener('input',e=>{
 if(page!==6)return
 const t=e.target,d=t.dataset,r=S.labData[labIndex]
 if(d.scratch)r.scratch=t.value
 else if(d.lnote!==undefined&&r.stage===2)r.notes[+d.lnote]=t.value
 else return
 save()
})
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-act]');if(!el||el.matches(':disabled'))return
 const [act,arg]=el.dataset.act.split(':'),n=+arg
 if(act==='mission')return openMission(n)
 if(act==='quick'){quickView=true;render();return}
 if(act==='labWeek')return weekPlan(n)
 if(act==='labGuide')return projectGuide()
 if(act==='exportAll'&&hasReports())return download('Driftdeck-portfolio.txt',missions.flatMap((m,i)=>S.labData[i].stage===3?[reportBody(i)]:[]).join('\r\n\r\n————————————\r\n\r\n'))
 if(page!==6||!act.startsWith('lab'))return
 const i=labIndex,r=S.labData[i],c=r.cfg
 if(act==='labStep'&&n<=r.stage&&n<=2)return labMove(n)
 if(act==='labEdit')return show('Revise the lab?',`<p>This reopens the lab and checkpoint. Your existing report text and notes are kept. Complete the checks again to verify your revised evidence.</p><div class="row">${B('close','Cancel','secondary')}${B('labReopen','Revise lab','primary')}</div>`)
 if(act==='labReopen'){modal.close();r.stage=0;return labMove(0)}
 if(act==='labAnswer'&&labStep===1&&r.stage===1){
 questionResult=n;if(missions[i].quiz[2]===n)r.stage=2
 save();render(false);$('#labFeedback').focus();return
 }
 if(act==='labRevise'&&r.stage===3){r.stage=2;return labMove(2)}
 if(act==='labFinish'&&r.stage===2&&labStep===2){
 if(!completeWriting(r)){
 const j=r.notes.findIndex(s=>s.trim().length<20)
 $('#labFeedback').textContent='Answer '+(j+1)+' needs at least 20 characters.'
 $('[data-lnote="'+j+'"]').focus();return
 }
 r.stage=3;r.sessions.fill(true);labMove(2);toast('Project complete. Your report is ready.');return
 }
 if(act==='labDownload'&&r.stage===3)return download('Driftdeck-'+missions[i].id+'.txt',reportBody(i))
 if(r.stage||labStep!==0)return
 let focus='[data-act="'+el.dataset.act+'"]'
 switch(act){
 case 'labOrder': {
 const k=c.indexOf(0,2)
 if(k===-1||c.slice(2).includes(n))return
 c[k]=n;focus='.playItem:not([data-act="'+el.dataset.act+'"])';if(!c.slice(2).includes(0))focus='[data-act="labCheck"]';break
 }
 case 'labUndo':c[c.findLastIndex((v,j)=>j>=2&&v!==0)]=0;focus='.playItem';break
 case 'labNext':c[0]=Math.min(8,c[0]+1);if(c[0]===8)focus='[data-act="labAll"]';break
 case 'labAll':c[0]=8;break
 case 'labRewind':c[0]=0;break
 case 'labChat':chatExample=n;c[3]|=1<<n;break
 case 'labCheck':return gradeLab()
 default:return
 }
 refreshBench(focus)
})

