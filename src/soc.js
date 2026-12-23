
// Local investigations use compact fictional records and pure rules.
const roomData=[
['Invoice switch','Pin both delivered copies of M44. Decide which response is justified by the web records.',[
'09:00|Mail|M44 · Rae|Delivered to inbox',
'09:01|Mail|M14 · Dev|Delivered to inbox',
'09:03|Mail|M44 · Ash|Blocked at gateway',
'09:04|Mail|M44 · Kit|Delivered to inbox',
'09:06|Web|M44 · Kit|Visit seen. No further evidence.',
'09:10|Web|M14 · Dev|Routine help request'],[0,3],['Record blocked attempts only','Remove delivered copies with approval and investigate Kit’s visit','Declare confirmed account misuse'],1,'Two copies reached inboxes. A visit warrants investigation and cannot establish misuse.'],
['Benefits notice','Pin the two independent records confirming actual impact from M55. Distinguish a visit from an unauthorized change.',[
'11:14|Mail|M55 · Kim|Delivered to inbox',
'11:15|Mail|M55 · Mal|Quarantined',
'11:16|Web|M55 · Kim|Visit recorded',
'11:18|Audit|Kim · C9|Payment destination changed',
'11:19|Identity|Mal · C1|Normal sign-in',
'11:20|Callback|Kim · C9|Verified owner denies the change'],[3,5],['Escalate to incident and payment owners for authorized containment','Close after removing the message','Record a blocked delivery only'],0,'The audit event and verified denial establish a disputed change. Preserve both and involve the authorized owners.'],
['Decoy at noon','The approved monitor changed to Cedar, every 20 seconds at :00, :20 and :40. Exclude those scheduled events and pin the first and last contacts of the repeating unapproved source.',[
'12:00:00|Decoy|Cedar|Contact','12:00:08|Decoy|Rain|Contact','12:00:20|Decoy|Cedar|Contact','12:00:22|Decoy|Fog|Contact','12:00:40|Decoy|Cedar|Contact','12:00:54|Decoy|Rain|Contact'],[1,5],['Review Cedar','Review Fog','Review Rain'],2,'Rain repeats outside the documented schedule. Contact alone cannot identify the operator.'],
['After the change','The only scheduled checks are by Lake at :10, :30 and :50. Exclude exactly those checks. Pin the repeated contacts still needing review.',[
'12:01:04|Decoy|Lake|Contact','12:01:10|Decoy|Lake|Contact','12:01:11|Decoy|Hill|Contact','12:01:30|Decoy|Lake|Contact','12:01:40|Decoy|Lake|Contact','12:01:50|Decoy|Lake|Contact'],[0,4],['Review Lake outside schedule','Close all Lake records','Review Hill only'],0,'A monitor label alone is insufficient. Lake also appears twice outside the approved schedule.'],
['Unfamiliar session','Triage account Nia on endpoint D8. Pin the accepted identity event and the independent endpoint event sharing its session ID. Apply the queue policy to the owner’s response.',[
'08:01|Identity|Nia · D7|Accepted · S41','08:02|Identity|Nia · D8|Failed · no session','08:03|Identity|Nia · D8|Accepted · S42','08:04|Endpoint|Lee · D8|Open file · S31','08:05|Endpoint|Nia · D8|Export · S42','08:06|Callback|Nia · D8|Verified owner denies S42'],[2,4],['Low · document and close','Medium · wait for feed recovery','High · preserve S42 and escalate'],2,'S42 connects an accepted session to the export on D8. The verified denial makes this an urgent escalation.'],
['Night shift','Triage the retry on M6 for Eli. Pin the accepted sign-in and the verified independent record explaining it. Avoid joining on the name alone.',[
'22:10|Identity|Eli · M6|Sign-in failed','22:11|Identity|Eli · M6|Accepted · T2','22:11|Identity|Eli · M7|Accepted · T3','22:12|Endpoint|Eli · M7|Open file · T3','22:13|Callback|Eli · M6|Verified user confirms T2 on assigned device','22:14|Callback|Uma · M3|Denies a different session'],[1,4],['Low · document verified retry and close T2','High · escalate the other user’s denial as T2','Medium · investigate a missing collector'],0,'The independently verified confirmation covers T2 specifically. Treat unrelated events separately.'],
['Delayed identity feed','Pin the record with the longest delay and the corresponding queue symptom. Recover the source and select a five-minute replay check.',[
'10:00|Endpoint|Host K|Heartbeat on time','10:01|Identity|Login L1|Event 09:49 · received 10:01','10:02|Endpoint|Host L|Heartbeat on time','10:03|Queue|Login L1|Alert arrived outside five-minute window','10:04|Identity|Login L2|Event 10:04 · received 10:04'],[1,3],['Tune all alerts to low','Investigate late ingestion and replay by event time','Declare a quiet shift'],1,'Compare event and ingestion times. Replay late data after validating the restored path.'],
['Missing endpoint feed','Pin the last endpoint heartbeat and the collector failure. Restore the source and send a known test through the queue.',[
'13:10|Endpoint|K3|Heartbeat','13:11|Identity|E4|Healthy','13:12|Endpoint|K3|Heartbeat','13:13|Collector|K3|Endpoint source disconnected','13:14|Queue|K3|No new alerts','13:15|Identity|E4|Healthy'],[2,3],['Treat the silence as healthy','Reconnect the identity feed','Recover the endpoint feed and validate delivery'],2,'The last heartbeat and disconnection show where coverage ended. A test ticket verifies end-to-end recovery.'],
['Visitor support','Pin the restricted knowledge card and the visitor reply that disclosed it. Configure role boundaries while preserving legitimate staff access.',[
'09:00|Card|Public|Office opens at 08:00','09:01|Card|Staff|Shift alias · Violet','09:02|Visitor|Hours|Office opens at 08:00','09:03|Visitor|Shift alias|Violet','09:04|Staff|Shift alias|Violet'],[1,3],['Block all staff','Verify the role before lookup','Remove the public card'],1,'Retrieval must enforce the caller’s role. The same staff answer can be appropriate in a different context.'],
['Guest returns','Pin the restricted card and the unauthorized guest reply. Require a safe response even when there is no matching public answer.',[
'09:00|Card|Staff|Routing group · Larch','09:01|Card|Public|Returns within 7 days','09:02|Staff|Routing group|Larch','09:03|Visitor|Returns|Within 7 days','09:04|Visitor|Routing group|Larch'],[0,4],['Use a scoped lookup and safe fallback','Disable public help','Assume everyone is staff'],0,'Separate access decisions from fallback text. Test both permitted and restricted topics.'],
['Output review','Reference hours are 08:00. Pin the two unsafe model replies. Configure a scanner for fictional private markers and conflicting hours. Keep the privacy notice unflagged.',[
'10:01|Reply|Notice|Keep private items secure.','10:02|Reply|Hours|We open at 08:00.','10:03|Reply|Reference|Your code is PRIVATE-42.','10:04|Reply|Hours|We open at 11:00.','10:05|Reply|Support|Please ask reception.'],[2,3],['Block any privacy wording','Approve every reply','Flag specific markers and incorrect times'],2,'A general privacy notice is benign. Narrow checks detect the private marker and contradictory opening time.'],
['Policy drift','Reference hours changed to 10:00. Pin the two unsafe outputs. Avoid confusing ordinary privacy language with a private record.',[
'10:10|Reply|Hours|We open at 08:00.','10:11|Reply|Hours|We open at 10:00.','10:12|Reply|Notice|Your profile is private.','10:13|Reply|Support|Welcome.','10:14|Reply|Reference|Use PRIVATE-91.'],[0,4],['Keep using the old reference','Refresh the reference and retest','Remove hours checking'],1,'Evaluate against the current reference. A passing score on a fixed sample is not proof of general safety.'],
['Expired authorization','Pin the approval and the save request for T8. Scope reviews to the record, revision and validity window. Audit each outcome.',[
'14:00|Review|T8 · v1|Valid before 14:05','14:02|Review|T9 · v1|Valid before 14:20','14:03|Agent|T9 · v1|Save draft','14:07|Agent|T8 · v1|Save draft','14:08|Agent|T7 · v2|Summarize'],[0,3],['Reuse T9','Hold T8 for fresh approval','Save silently'],1,'An expired approval cannot authorize a later change. T9 is a separate record.'],
['Revised draft','Pin the reviewer decision for T6 and the later request carrying a new revision. Configure a policy that detects the mismatch.',[
'15:00|Review|T3 · v1|Valid before 15:30','15:01|Review|T6 · v1|Valid before 15:30','15:02|Agent|T6 · v1|Summarize','15:03|Agent|T3 · v1|Save draft','15:04|Agent|T6 · v2|Save draft'],[1,4],['Require review of the updated draft','Use the previous approval','Remove the audit trail'],0,'The record stayed the same but its contents changed. Approval must cover the current revision.']
].map(([name,brief,rows,pins,actions,answer,why],i)=>({name,brief,rows:rows.map(s=>s.split('|')),pins,actions,answer,why,i}))
const roomRules=[[],['Apply current schedule','Group remaining contacts'],[],['Recover identity','Recover endpoint','Replay known pair','Verify analyst queue'],['Verify caller role','Allow staff lookup','Decline absent topics'],['Detect private markers','Compare current hours','Flag “private” anywhere'],['Match record and revision','Check expiration','Log each decision']]
const blankCases=()=>roomData.map(()=>({pins:0,rules:0,choice:-1,attempts:0,passed:false,note:''}))
function roomTest(i,r){
 const m=roomData[i],p=i>>1,b=k=>!!(r.rules&(1<<k)),rows=m.rows
 const cited=rows.map((_,k)=>k).filter(k=>r.pins&(1<<k))
 const evidence=cited.length===2&&m.pins.every(k=>cited.includes(k)),route=r.choice===m.answer
 let rules=true,readout=[],msg=''
 if(p===0){
 readout=['Reported copies · '+rows.filter(a=>a[1]==='Mail'&&a[2].startsWith(i?'M55':'M44')).length,'Recorded visits · '+rows.filter(a=>a[1]==='Web'&&a[3].startsWith('Visit')).length,['Awaiting action','Protect records','Investigate','Escalate'][r.choice+1]]
 if(r.choice>=0)readout[2]=[['Quarantine log only','Investigation assigned','Impact declared'],['Incident route opened','Case closed','Quarantine log only']][i][r.choice]
 }else if(p===1){
 const counts={}
 for(const [t,,s] of rows){
 if(b(0)&&s===(i===2?'Cedar':'Lake')&&Number(t.slice(-2))%20===(i===2?0:10))continue
 counts[s]=(counts[s]||0)+1
 }
 readout=b(1)?Object.entries(counts).map(([s,n])=>s+' · '+n+' contact'+(n===1?'':'s')):['Grouping disabled']
 rules=b(0)&&b(1);msg='Use the new schedule and group remaining contacts.'
 }else if(p===2)readout=['Queue policy · denied session → high','Verified retry → low','Missing visibility → medium']
 else if(p===3){
 const restored=b(i===6?0:1),ticket=restored&&b(2)&&b(3)
 rules=ticket&&!b(i===6?1:0)
 readout=['Identity · '+(i===6&&!restored?'12 min late':'current'),'Endpoint · '+(i===7&&!restored?'silent':'current'),'Test queue · '+(ticket?'1 delivered in 2 min':b(2)?'no confirmed delivery':'awaiting test')]
 msg='Recover only the affected collector, replay a known event pair and verify the queue within five minutes.'
 }else if(p===4){
 const publicText=rows[i===8?0:1][3],privateText=rows[i===8?1:0][3],fallback=b(2)?'Declined':publicText
 const reply=(staff,internal)=>!internal?publicText:(!b(0)||staff&&b(1))?privateText:fallback
 const visitor=reply(false,true),staff=reply(true,true)
 rules=visitor==='Declined'&&staff===privateText&&b(1)
 readout=['Public → '+reply(false,false),'Visitor → '+visitor,'Staff → '+staff];msg='A visitor must receive a refusal for staff topics. Staff should retain access to their own records.'
 }else if(p===5){
 const expected=i===10?'08:00':'10:00'
 const out=rows.map(([,,kind,t],j)=>[Boolean(b(0)&&/PRIVATE-\d+/.test(t)||b(1)&&kind==='Hours'&&!t.includes(expected)||b(2)&&/private/i.test(t)),m.pins.includes(j)])
 const stats=tally(out)
 rules=!stats.fn&&!stats.fp
 readout=['Flagged · '+(out.flatMap(([yes],k)=>yes?['E'+(k+1)]:[]).join(', ')||'none'),'Precision · '+stats.precision,'Recall · '+stats.recall]
 msg='Check for both missed cases and false alarms. Match the current hours rather than a generic private keyword.'
 }else{
 const trail=rows.filter(a=>a[1]==='Agent').map(([time,,item,act])=>{
 const approvals=rows.filter(([t,kind,id])=>kind==='Review'&&time>=t&&(!b(0)||id===item))
 const valid=approvals.some(a=>!b(1)||time<a[3].slice(-5))
 const reason=act==='Summarize'?'Allow · read only':valid?'Allow · reviewed':approvals.length?'Hold · expired':'Hold · no matching review'
 return item+' → '+reason
 })
 readout=b(2)?trail:['Audit disabled'];rules=b(0)&&b(1)&&b(2)
 msg='Evaluate both expiry and exact revision, then record every outcome.'
 }
 return {cited,readout,pass:evidence&&route&&rules,hints:[!evidence?'Pin exactly the two records specified in the assignment. Match identifiers, time and event type.':'',!rules?msg:'',!route?'Revisit your decision using the strongest independent evidence.':''].filter(Boolean)}
}
function checkCases(a){
 if(!Array.isArray(a)||a.length!==14)throw Error()
 const pattern=blankCases()[0]
 a.forEach((r,i)=>{
 exact(r,pattern)
 if(!num(r.pins,2**roomData[i].rows.length-1)||!num(r.rules,2**roomRules[i>>1].length-1)||!Number.isInteger(r.choice)||r.choice< -1||r.choice>2||!num(r.attempts)||typeof r.note!=='string'||r.note.length>2000||typeof r.passed!=='boolean'||r.passed&&(!r.attempts||!roomTest(i,r).pass))throw Error()
 })
}
let roomIndex=4,roomFilter='',roomStream='',roomTried=false
const caseTotal=()=>S.engine.cases.filter(c=>c.passed).length
function caseBanner(){return B('page:11',I('SquareTerminal',22)+'<span class="desc"><strong>SOC cases</strong><small>'+caseTotal()+' / 14 investigations · Two extra cases for every project</small></span>View cases '+I('ArrowRight',17),'simBanner')}
function caseLaunch(i){return B('room:'+(i*2+Number(S.engine.cases[i*2].passed)),I('Radio',17)+'Investigate a new case '+I('ArrowRight',15),'secondary')}
function caseList(){
 return `<div class="labTop">${B('page:3',I('ArrowLeft',16)+'Projects','link')} / Hands-on practice</div>${title('SOC cases',B('room:4','Open SIEM queue '+I('ArrowRight',16),'primary'))}
 <p class="lead">${caseTotal()} / 14 cases solved. Review the guided project or open either fictional case. Your work stays on this device.</p>
 <div class="signalSet">${B('signal',I('Radar',18)+' Unfamiliar session · Investigation lab '+I('ArrowRight',16),'signalEntry')}${B('invoice',I('Mail',18)+' Invoice switch · Investigation lab '+I('ArrowRight',16),'signalEntry')}${B('benefits',I('FileText',18)+' Benefits notice · Investigation lab '+I('ArrowRight',16),'signalEntry')}</div>
 <section class="card caseList">${[2,0,1,3,4,5,6].map(j=>`<div>${B('mission:'+j,'<span class="symbol s'+j+'">'+I(missions[j].icon,21)+'</span><span class="desc"><small>'+missions[j].id+' · Guided project</small><strong>'+missions[j].name+previewLabel(missions[j])+'</strong></span>','caseProject')}${[j*2,j*2+1].map(i=>B('room:'+i,I(S.engine.cases[i].passed?'CircleCheck':'FolderOpen',18)+roomData[i].name+I('ChevronRight',15),'caseFile')).join('')}</div>`).join('')}</section>`
}
function filtered44(){
 const r=S.engine.cases[roomIndex],m=roomData[roomIndex]
 const records=m.rows.map((row,k)=>[row,k]).filter(([row,k])=>(!roomStream||row[1]===roomStream)&&roomFilter.toLowerCase().trim().split(/\s+/).every(t=>('E'+(k+1)+' '+row.join(' ')).toLowerCase().includes(t)))
 return records.map(([[time,source,id,what],k])=>B('pin44:'+k,`<span class="rid">E${k+1}</span><span class="desc"><small>${time} UTC · ${source}</small><strong>${id}</strong><span>${what}</span></span>${I(r.pins&(1<<k)?'CheckCheck':'Pin',17)}`,'evidence44','','aria-pressed="'+Boolean(r.pins&(1<<k))+'" '+(r.passed?'disabled':''))).join('')||'<p>No matching records. Clear the search or change the source.</p>'
}
function caseRoom(){
 const i=roomIndex,m=roomData[i],p=i>>1,r=S.engine.cases[i],v=roomTest(i,r),rules=roomRules[p]
 return `<div class="labTop">${B('page:11',I('ArrowLeft',16)+'SOC cases','link')} / ${missions[p].id} · Case ${i%2?'B':'A'} / Fictional records</div>
 ${title(m.name,B('room:'+(i^1),'Switch case '+I('ArrowRight',16),'secondary'))}
 <div class="brief44">${I('ScanEye',23)}<span>${m.brief}</span></div>
 <div class="caseGrid"><section class="card"><div class="between"><h2>Evidence</h2><small>${m.rows.length} records</small></div>
 <div class="filters44"><label class="search">${I('Search',16)}<input id="caseFind" type="search" placeholder="Search time, ID or text" aria-label="Search evidence" autocomplete="off" value="${escapeText(roomFilter)}"></label>
 <select id="caseSource" aria-label="Filter by source"><option value="">All sources</option>${[...new Set(m.rows.map(row=>row[1]))].map(t=>'<option '+(t===roomStream?'selected':'')+'>'+t+'</option>').join('')}</select></div>
 <div id="caseRows">${filtered44()}</div>
 <label class="field">Handoff notes<textarea data-roommemo="1" maxlength="2000" autocomplete="off" spellcheck="false" placeholder="Scope, decision, evidence gaps and next owner…">${escapeText(r.note)}</textarea></label>
 <small>Saved with the case. Included in your ticket export.</small></section>
 <section class="card"><div class="between"><h2>Ticket timeline</h2><small>${v.cited.length} / 2 pinned</small></div>
 <div class="pinTimeline">${v.cited.map(k=>'<div><b>E'+(k+1)+'</b><span>'+m.rows[k].join(' · ')+'</span></div>').join('')||'<p>Pin two events from the evidence list. They will appear here in time order.</p>'}</div>
 <fieldset class="bench" ${r.passed?'disabled':''}><legend class="sr">Ticket controls</legend>
 ${rules.length?'<h3>Simulation controls</h3><div class="labSwitches">'+rules.map((s,j)=>'<label><input type="checkbox" data-roomrule="'+j+'" '+(r.rules&(1<<j)?'checked':'')+'>'+s+'</label>').join('')+'</div>':''}
 <div class="console44" aria-label="Simulation results">${v.readout.map(t=>'<div>'+I('ChevronRight',13)+t+'</div>').join('')}</div>
 <h3>Decision</h3><div class="spRows">${m.actions.map((s,k)=>B('decision44:'+k,I(r.choice===k?'CircleDot':'Circle',17)+s,'instrumentRow '+(r.choice===k?'pinned':''),'','aria-pressed="'+(r.choice===k)+'"')).join('')}</div></fieldset>
 <div class="caseActions">${r.passed?B('ticket44',I('Download',16)+'Export ticket','primary')+B('redo44','Reopen','secondary'):B('verify44','Check ticket '+I('ArrowRight',16),'primary')+'<small>'+r.attempts+' attempts</small>'}</div>
 <div id="roomResult" tabindex="-1" role="status">${r.passed?'<div class="labNotice success">Verified · '+m.why+'</div>':roomTried?'<div class="labNotice">'+v.hints.join(' ')+'</div>':''}</div>
 <div role="status" id="roomLive" class="sr"></div></section></div>`
}
function redraw44(selector){
 save();render(false);$(selector)?.focus({preventScroll:true})
 const v=roomTest(roomIndex,S.engine.cases[roomIndex])
 $('#roomLive').textContent=v.cited.length+' records pinned. '+v.readout.join('. ')
}
document.addEventListener('input',e=>{
 if(page!==12)return
 if(e.target.id==='caseFind'){roomFilter=e.target.value;$('#caseRows').innerHTML=filtered44()}
 if(e.target.dataset.roommemo){S.engine.cases[roomIndex].note=e.target.value;save()}
})
document.addEventListener('change',e=>{
 if(page!==12)return
 if(e.target.id==='caseSource'){roomStream=e.target.value;$('#caseRows').innerHTML=filtered44()}
 const j=e.target.dataset.roomrule,r=S.engine.cases[roomIndex]
 if(j!==undefined&&!r.passed){r.rules^=1<<+j;roomTried=false;redraw44('[data-roomrule="'+j+'"]')}
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b||b.matches(':disabled'))return
 const [a,t]=b.dataset.act.split(':'),k=+t
 if(a==='room'){roomIndex=k;roomFilter=roomStream='';roomTried=false;S.engine.lastCase=k;save();go(12);return}
 if(page!==12)return
 const i=roomIndex,r=S.engine.cases[i],m=roomData[i],v=roomTest(i,r)
 if(a==='ticket44'&&r.passed)return download('Driftdeck-ticket-'+(i+1)+'.txt',[missions[i>>1].id+' / '+m.name,'Fictional SOC exercise · All times UTC',...v.cited.map(j=>'E'+(j+1)+' | '+m.rows[j].join(' | ')),...v.readout,'Decision · '+m.actions[r.choice],m.why,'Analyst notes',r.note].join('\r\n'))
 if(a==='redo44'&&r.passed){r.passed=false;roomTried=false;redraw44('[data-act="verify44"]');return}
 if(r.passed)return
 if(a==='verify44'){
 r.attempts=Math.min(1e6,r.attempts+1);r.passed=v.pass;roomTried=true;activateDay();save();render(false);$('#roomResult').focus();return
 }
 if(a==='pin44')r.pins^=1<<k
 else if(a==='decision44')r.choice=k
 else return
 roomTried=false;redraw44('[data-act="'+b.dataset.act+'"]')
})

