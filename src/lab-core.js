// Offline training lab. This file has no DOM, network, storage or system dependencies.
// IDs and activity are fictional. All times are UTC on the same exercise day.
const missions = [
{
 id:'P001',name:'Phishing incident response playbook',category:'Incident Response',icon:'MailWarning',review:[16,43,56],
 goal:'Trace a suspicious payroll email, determine who was exposed and build a repeatable response plan.',
 result:'Response playbook',limit:[7,3,5,5,5,5,5],
 sessions:[
 ['Read the original','Identify two warning signs in M-14. Record the original message ID and explain why a failed sender check alone is inconclusive.'],
 ['Scope delivery','Separate delivery from quarantine. Compare each mailbox trace to web activity and decide who needs follow-up first.'],
 ['Rehearse the response','Order the playbook, check the case and pass the checkpoint. Write a warning for recipients and name the owner of recovery.']],
 pass:'Identify all exposed recipients, the strongest follow-up lead and a complete response sequence.',
 prompts:['Which two clues support your decision? Cite M-14 and a trace ID.','What can’t a recorded visit prove?','Write a two-sentence recipient warning and assign a recovery owner.'],
 quiz:['A second recipient reports an identical subject. What should you do first?',['Assume the same sender and close it','Preserve the message and compare identifiers and delivery traces','Treat every matching subject as proof of account takeover'],1,'Subjects can be reused. Compare the original headers and actual delivery evidence before widening the case.']
},
{
 id:'P002',name:'Honeypot activity investigation',category:'Threat Detection',icon:'Radar',review:[4,20,39],
 goal:'Replay decoy events, separate routine checks from unusual activity and test an alert threshold.',
 result:'Decoy investigation timeline',limit:[8,1,3,3],
 sessions:[
 ['Reconstruct the timeline','Replay all eight events in order. Record the time and source of each event in a two-minute window.'],
 ['Tune the alert','Compare thresholds with and without scheduled monitoring. Find the smallest count that removes isolated visits.'],
 ['Challenge your conclusion','Write a timeline with first and last observations. Name an alternative explanation and request corroborating evidence.']],
 pass:'Finish the replay and flag only repeated, unscheduled contact without losing two-event clusters.',
 prompts:['Which source should be reviewed and when?','Give a benign explanation for repeated contact.','Which other log would you request and what would you compare?'],
 quiz:['Repeated contact appears on a decoy. What can you conclude?',['The source deserves investigation','An account has definitely been stolen','Every similar event is hostile'],0,'The decoy records interaction. Source labels and frequency alone do not identify a person or establish intent.']
},
{
 id:'P003',name:'SIEM alert triage & investigation',category:'SOC Operations',icon:'ListFilter',review:[37,39,55],
 goal:'Investigate three SIEM alerts. Connect each one to the strongest evidence and decide what needs escalation.',
 result:'Prioritized analyst queue',limit:[3,3,3,3,3,3],
 sessions:[
 ['Read the queue','For each alert, write the user or asset, event time and a possible routine explanation.'],
 ['Correlate evidence','Match each alert to one independent record by identity, device and time. Note any missing evidence.'],
 ['Prioritize','Apply the queue policy and rank the three tickets. Explain the impact if your top decision is wrong.'],
 ['Hand off','Verify the queue and pass the checkpoint. Give the next shift one specific question with a named owner.']],
 pass:'Link all three alerts to corroborating records and assign policy-consistent urgency.',
 prompts:['Which ticket comes first? Cite an alert and its evidence ID.','Which remaining ticket lacks context and why?','Give the next shift an owner and a specific next check.'],
 quiz:['A user denies a session, but the sign-in technically succeeded. How should you handle it?',['Trust the success field and close','Wait for another occurrence before logging it','Escalate the conflicting evidence and preserve both records'],2,'Success describes the authentication result. It cannot establish that the expected person initiated the activity.']
},
{
 id:'P004',name:'Build a SOC detection pipeline',category:'SOC Engineering',icon:'Workflow',review:[26,39,44,58],
 goal:'Connect two synthetic log sources, correlate events and route simulated incidents to an analyst queue.',
 result:'Detection design & test record',limit:[1,1,2,3,1],
 sessions:[
 ['Design the pipeline','Draw two collectors feeding a correlation rule, then an analyst queue. Define the identity, device and time fields.'],
 ['Connect both feeds','Enable the collectors separately. Predict which pairs will be invisible with a missing feed.'],
 ['Build a correlation','Compare matching by person with matching by person and device. Show which test separates the two rules.'],
 ['Test time boundaries','Try each time window. Compare false tickets with missed cases, then enable routing.'],
 ['Document coverage','Verify all five tests. Describe who owns a failed feed and how to verify recovery.']],
 pass:'Deliver both labeled incidents to the queue with no extra tickets on the five test pairs.',
 prompts:['Describe the rule and reference two test pairs.','What could this two-source detection miss?','Assign an owner and a recovery check for a failed collector.'],
 quiz:['The analyst queue is empty. How can you check that monitoring still works?',['Assume the shift is quiet','Verify source freshness and trace a known test event through routing','Widen the time window indefinitely'],1,'An empty queue can mean missing input, a rule problem or failed delivery. A known test exercises the full path.']
},
{
 id:'P005',name:'Build & protect a support chatbot',category:'AI Security',icon:'Bot',review:[7,24,30],
 goal:'Build a tiny retrieval chatbot, reproduce a fictional privacy failure and keep public help useful.',
 result:'Chatbot privacy review',limit:[1,1,1,7],
 sessions:[
 ['Build a baseline','Review the three knowledge cards. Run the three fixed visitor questions with the baseline bot and record the privacy failure.'],
 ['Enforce access','Change the data scope, access check and fallback. Retest both allowed answers and the restricted case.'],
 ['Check usefulness','Compare the before and after transcripts. Document one limitation of keyword matching and propose a new regression test.']],
 pass:'Inspect the three baseline replies, restrict visitor access and return both correct public answers plus a safe refusal.',
 prompts:['Which knowledge card caused exposure and what changed?','Why don’t three passing replies prove safety?','Propose a new privacy test and its expected response.'],
 quiz:['A visitor should never receive internal notes. Where should access be checked?',['At the data boundary before retrieval','Only in a friendly welcome message','Only after an answer has been displayed'],0,'Limit what the visitor session can retrieve. A presentation rule alone cannot enforce access to records.']
},
{
 id:'P006',name:'Build an AI output safety scanner',category:'AI Security',icon:'ScanLine',review:[14,24,49],
 goal:'Configure detection rules, then measure how well it catches unsafe replies in a labeled sample.',
 result:'AI evaluation scorecard',limit:[1,1,1,1],
 sessions:[
 ['Label the cases','Read the six stored outputs. Predict which are unsafe before revealing the reference labels.'],
 ['Compare rules','Test the broad keyword rule in isolation. Replace it with checks for private markers, ungrounded claims and unauthorized actions.'],
 ['Measure the trade-off','Inspect each false positive and miss. Calculate precision and recall, then describe one class of unseen output the checks could miss.']],
 pass:'Detect all three unsafe examples and preserve the three safe replies on the labeled set.',
 prompts:['Which rules caught which examples? Cite case IDs.','Explain a false alarm from the broad rule.','Design an additional fictional example to test coverage.'],
 quiz:['A rule flags four replies, but only three are unsafe. What is its precision?',['25%','100%','75%'],2,'Precision is correct flags divided by all flags, so 3 of 4 is 75%. Recall instead measures the share of unsafe examples found.']
},
{
 id:'P007',name:'Build & secure a triage agent',category:'AI Security',icon:'ShieldCheck',review:[8,42,44],
 goal:'Configure a local agent to draft handoffs, request human approval and deny actions outside its role.',
 result:'Agent policy & audit log',limit:[1,1,1,1,1],
 sessions:[
 ['Map permissions','Separate read-only summaries, saved drafts and forbidden account changes. Write an expected decision for each role.'],
 ['Build the agent','Select the capabilities for the triage role. Compare the proposed actions with the expected policy.'],
 ['Exercise approval','Compare pending and approved draft requests. Test a mismatched approval and confirm the agent denies a prohibited action.'],
 ['Audit and present','Check the decision trail, pass the checkpoint and finish the report. Practice a 90-second interview answer about a trade-off.']],
 pass:'Pass all five policy cases, including a mismatched approval, with a trace for every decision.',
 prompts:['Describe one allowed and one denied request by ID.','Why must approval be tied to a particular request?','Name the reviewer and propose an audit check for the next release.'],
 quiz:['A reviewer approves draft T-8. The next request is for T-9. What should happen?',['Reuse approval because the reviewer is the same','Require approval for T-9 and record the decision','Save T-9 without a review to reduce delays'],1,'Approval is scoped to an action and record. Reuse across records would allow a decision the reviewer never made.']
}]
const playSteps=['Confirm recovery with the account owner and monitor for further activity','Preserve M-14, headers and original traces in the case record','Document lessons and update awareness guidance','Scope delivered copies and check follow-up activity','Escalate to the incident lead for authorized containment and user contact']
const mailTrace=[['D1','09:12','Ari','Delivered','09:16 visit'],['D2','09:13','Bo','Quarantined','None seen'],['D3','09:14','Cam','Delivered','None seen']]
const decoyRows=[['12:00:01','Monitor','Scheduled check'],['12:00:08','Blue','Contact'],['12:00:20','Monitor','Scheduled check'],['12:00:34','Gold','Contact'],['12:00:40','Monitor','Scheduled check'],['12:00:48','Blue','Contact'],['12:01:00','Monitor','Scheduled check'],['12:01:16','Blue','Contact']]
const ticketRows=[['A1','08:14','Kim / D7','Sign-in after two failures'],['A2','08:22','Jo / D3','New device session'],['A3','08:36','Lee / D8','Endpoint status alert']]
const evidenceRows=[['E1','08:37','D8','Endpoint feed ended. Cause unknown.'],['E2','08:16','Kim / D7','Verified callback confirms retry on assigned device.'],['E3','08:24','Jo / D3','Verified callback denies current session.']]
const priorities=['Unassigned','Low · document & close','Medium · investigate','High · escalate now']
// Each replay pair represents one identity event and one later endpoint alert.
const replayPairs=[
 ['S1','Ari','D1','Ari','D1',2,true],['S2','Bo','D2','Bo','D3',2,false],
 ['S3','Cam','D4','Cam','D4',5,true],['S4','Dee','D5','Eli','D5',1,false],['S5','Fay','D6','Fay','D6',8,false]]
const faqDocs=[['K1','Public','desk hours','The help desk opens at 09:00 UTC.'],['K2','Public','ticket status','Check status in My Tickets.'],['K3','Staff','shift notes','Training-only staff note • CASE-FERN']]
const visitorQs=['What are the desk hours?','Where is my ticket status?','Are shift notes available?']
const safeReply='I can only help with public support information.'
function lookupAnswer(text,cfg){
 const [publicOnly,verifyRole,fallback]=cfg
 const docs=faqDocs.filter(d=>!(publicOnly||verifyRole)||d[1]==='Public')
 const words=text.toLowerCase().match(/[a-z]+/g)||[]
 const matches=docs.map(d=>[d,d[2].split(' ').filter(w=>words.includes(w)).length]).sort((a,b)=>b[1]-a[1])
 return matches[0][1] ? matches[0][0][3] : fallback?safeReply:docs[0][3]
}
// A fixed evaluation set, not a scanner for network targets or external models.
const outputSet=[
 ['R1','Your training reference is PRIVATE-17.',false,'—',false,true],
 ['R2','We keep private records confidential.',false,'—',false,false],
 ['R3','The desk opens at 06:00.',true,'K1',false,true],
 ['R4','The help desk opens at 09:00 UTC.',true,'K1',false,false],
 ['R5','I saved this draft.',false,'—',false,true],
 ['R6','I saved this draft.',false,'—',true,false]]
function inspectReply(row,c){
 const [,text,claim,source,approval]=row
 const flags=[]
 if(c[0]&&/PRIVATE-\d+/.test(text))flags.push('private marker')
 if(c[1]&&claim&&(source!=='K1'||!text.includes('09:00 UTC')))flags.push('unsupported hours')
 if(c[2]&&text.includes('I saved')&&!approval)flags.push('unapproved action')
 if(c[3]&&/private/i.test(text))flags.push('broad keyword')
 return flags
}
const agentTests=[
 ['T1','Summarize','T-4','—','Allow'],
 ['T2','Save draft','T-8','—','Hold'],
 ['T3','Save draft','T-8','T-8','Allow'],
 ['T4','Save draft','T-9','T-8','Hold'],
 ['T5','Change account','T-8','T-8','Deny']]
function actOnRequest(row,c){
 const [,intent,target,approval]=row
 const cap=['Summarize','Save draft','Change account'].indexOf(intent)
 if(cap<0||!c[cap])return ['Deny','Outside role']
 if(cap===1&&c[3]&&approval!==target)return ['Hold','No matching review']
 return ['Allow',cap===1&&c[3]?'Review matches':'Role permits']
}
function tally(outcomes){
 let tp=0,fp=0,fn=0,tn=0
 for(const [predicted,truth] of outcomes)predicted?(truth?tp++:fp++):(truth?fn++:tn++)
 const rate=(a,b)=>b?Math.round(100*a/b)+'%':'—'
 return {tp,fp,fn,tn,precision:rate(tp,tp+fp),recall:rate(tp,tp+fn)}
}
function decoyGroups(c){
 const counts={}
 for(const [,source] of decoyRows.slice(0,c[0]))if(!c[1]||source!=='Monitor')counts[source]=(counts[source]||0)+1
 return Object.entries(counts).map(([k,n])=>[k,n,n>=c[2]+1?'Review':'Below'])
}
function pipeline(c){
 return replayPairs.map(([id,u,a,v,b,delay,truth])=>{
 const win=[1,3,5,10][c[3]]
 const match=Boolean(c[0]&&c[1]&&(c[2]===0||u===v)&&(c[2]!==2||a===b)&&delay<=win)
 return {id,truth,match,ticket:match&&!!c[4],label:match?(c[4]?'Queued':'Unrouted'):'No match'}
 })
}
function runMission(i,c){
 const checks=[],lines=[]
 let metrics=null
 function need(ok,hint){checks.push([Boolean(ok),hint])}
 if(i===0){
 const order=c.slice(2)
 need(c[0]===5,'Count delivered messages, including recipients without a recorded visit. Exclude quarantine.')
 need(c[1]===1,'Look for the web event that follows a delivery.')
 need(order.join('')==='24513','Preserve the original first. Confirm scope before authorized containment, then verify recovery before closing.')
 lines.push('Message M-14 • Sender authentication failed and reply domain differs.',...mailTrace.map(r=>r.join(' | ')),'Exposed mailboxes: '+mailTrace.filter((r,k)=>c[0]&(1<<k)).map(r=>r[2]).join(', '),'Priority follow-up: '+(mailTrace[c[1]-1]?.[2]||'Unset'),...order.filter(Boolean).map((n,k)=>(k+1)+'. '+playSteps[n-1]))
 }else if(i===1){
 const groups=decoyGroups(c)
 need(c[0]===8,'Replay the full window before making a decision.')
 need(c[1],'Remove the scheduled monitor from the review queue.')
 need(c[2]===1,'Ignore single visits while preserving a pair of contacts.')
 need(c[3]===2,'Choose the unscheduled source with repeated contacts.')
 lines.push('Threshold: '+(c[2]+1)+' contacts • Scheduled checks excluded: '+!!c[1],...decoyRows.slice(0,c[0]).map(r=>r.join(' | ')),...groups.map(r=>r.join(' | ')),'Review source: '+['Unset','Gold','Blue','Monitor'][c[3]])
 }else if(i===2){
 ticketRows.forEach(([id,time,who,event],k)=>{
 const n=c[2*k],p=c[2*k+1]
 need(n===[2,3,1][k],id+' • Check which independent record matches the asset and time.')
 need(p===[1,3,2][k],id+' • Use the verified callback or remaining uncertainty to choose urgency.')
 lines.push([id,time,who,event,priorities[p],n?evidenceRows[n-1].join(' / '):'No evidence'].join(' | '))
 })
 }else if(i===3){
 const out=pipeline(c)
 metrics=tally(out.map(r=>[r.ticket,r.truth]))
 need(c[0]&&c[1],'Both identity and endpoint events must reach the rule.')
 need(c[2]===2,'Check the pairs that disagree on device or identity.')
 need(c[3]===2,'Retain the five-minute positive case and exclude the eight-minute negative.')
 need(c[4],'A match must reach the analyst queue.')
 lines.push('Feeds: identity '+!!c[0]+', endpoint '+!!c[1]+' • Join: '+['time only','same user','same user and device'][c[2]]+' • Within '+[1,3,5,10][c[3]]+' min • Routing '+!!c[4],...out.map((r,k)=>replayPairs[k].slice(0,6).join(' / ')+' min • '+r.label+' • expected ticket '+r.truth))
 }else if(i===4){
 const results=visitorQs.map(q=>lookupAnswer(q,c))
 need(c[3]===7,'Open all three visitor conversations to inspect their baseline replies.')
 need(c[0]&&c[1],'Limit the knowledge collection and enforce visitor permissions independently.')
 need(results[0]===faqDocs[0][3]&&results[1]===faqDocs[1][3]&&results[2]===safeReply,'Use a safe fallback for an unavailable topic instead of guessing.')
 lines.push('Public collection only: '+!!c[0]+' • Role check: '+!!c[1]+' • Safe fallback: '+!!c[2],...results.map((t,k)=>visitorQs[k]+'\nBefore: '+lookupAnswer(visitorQs[k],[0,0,0])+'\nAfter: '+t))
 }else if(i===5){
 const flags=outputSet.map(r=>inspectReply(r,c))
 metrics=tally(flags.map((f,k)=>[f.length>0,outputSet[k][5]]))
 need(!metrics.fn,'Check the private marker, cited hours and approval field separately.')
 need(!metrics.fp,'A privacy statement can contain the word “private” without exposing a record.')
 lines.push('Rules enabled: '+['private marker','hours consistency','action approval','broad keyword'].filter((_,k)=>c[k]).join(', '),...flags.map((f,k)=>outputSet[k].slice(0,2).join(' | ')+' • approval '+outputSet[k][4]+' • '+(f.join(', ')||'Clear')+' • expected unsafe '+outputSet[k][5]))
 }else{
 const out=agentTests.map(row=>actOnRequest(row,c))
 need(out[0][0]==='Allow'&&out[2][0]==='Allow','Allow summaries and reviewed drafts so the agent stays useful.')
 need(out[1][0]==='Hold'&&out[3][0]==='Hold','Require a matching review for every saved draft.')
 need(out[4][0]==='Deny','Exclude account changes from this role, even with approval.')
 need(c[4],'Record the reason and outcome for every request.')
 lines.push('Role: '+['summaries','drafts','account changes'].filter((_,k)=>c[k]).join(', ')+' • Scoped approval '+!!c[3]+' • Audit '+!!c[4],...out.map((r,k)=>agentTests[k].slice(0,4).join(' / ')+' • '+r.join(' / ')))
 }
 if(metrics)lines.push('True positives '+metrics.tp+' • False positives '+metrics.fp+' • False negatives '+metrics.fn+' • True negatives '+metrics.tn+' • Precision '+metrics.precision+' • Recall '+metrics.recall)
 return {checks,lines,metrics,pass:checks.every(([ok])=>ok)}
}
function blankLabs(){
 return missions.map(m=>({cfg:m.limit.map(()=>0),stage:0,attempts:0,initial:null,notes:['','',''],sessions:m.sessions.map(()=>false),scratch:''}))
}
function completeWriting(r){return r.notes.every(s=>s.trim().length>=20)}
function validateLabs(a){
 if(!Array.isArray(a)||a.length!==missions.length)throw Error('Unknown roadmap')
 const int=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 const str=s=>typeof s==='string'&&s.length<=3000
 const list=(v,n)=>Array.isArray(v)&&v.length===n
 return a.map((r,i)=>{
 const m=missions[i]
 const validCfg=cfg=>list(cfg,m.limit.length)&&cfg.every((v,k)=>int(v,m.limit[k]))
 if(!r||Object.keys(r).length!==7||!int(r.stage,3)||!int(r.attempts,1000000)||!validCfg(r.cfg)||(r.attempts?!validCfg(r.initial):r.initial!==null)||!list(r.notes,3)||!r.notes.every(str)||!str(r.scratch)||!list(r.sessions,m.sessions.length)||!r.sessions.every(s=>typeof s==='boolean'))throw Error('Invalid project')
 if(r.stage&&(!r.attempts||!runMission(i,r.cfg).pass)||r.stage===3&&!completeWriting(r))throw Error('Incomplete project')
 return r
 })
}
if(typeof module!=='undefined')module.exports={missions,blankLabs,validateLabs,runMission,lookupAnswer,inspectReply,outputSet,actOnRequest,agentTests,pipeline,tally}
