
const scenarios44=[
[17,'Route three reports to the right queue. Match each channel to the reported contact.',['A spoofed delivery text','A call requesting a verification code','A targeted email naming a project'],['Smishing','Vishing','Spear phishing'],'Text, voice and a targeted email use different channels.'],
[22,'Assign the most direct remediation to each exposure.',['An unwanted public sharing permission','A dependency with no future fixes','A system missing an available update'],['Restrict sharing','Plan a supported replacement','Test and deploy the patch'],'Permissions, product end-of-life and a missing update need different remedies.'],
[25,'Classify these inputs for an AI-assisted team before release.',['A fabricated source identifier','A private employee name in a public report','An agent requests a forbidden action'],['Verify the claim against the source','Remove the identifier','Deny at the permission boundary'],'Provenance, privacy and authorization are distinct controls.'],
[35,'Choose the most recent verified copy that meets each recovery policy. The outage started at noon. Copy A was made at 11:00 and needs 10 minutes to restore. B was made at 11:45 and needs 30 minutes. C was made at 11:55 and needs 50 minutes.',['RTO 15 min · RPO 65 min','RTO 35 min · RPO 20 min','RTO 60 min · RPO 10 min'],['Copy A','Copy B','Copy C'],'Check both restore duration and copy age. A loses 60 minutes, B loses 15, C loses 5.'],
[56,'Assign the triage decision required by policy. Escalate active risk, investigate missing context and document verified routine activity.',['Verified user denies a current session','Collector has stopped sending records','User confirms assigned device and planned activity'],['Escalate now','Investigate visibility','Document as routine'],'A denied session needs urgent response. A missing feed limits evidence. Verified routine activity can be documented.']
]
const examBank=[...scenarios44.map(([l,q,parts,choices,why])=>({l:l-1,q,parts,choices,why})),...QUESTIONDATA.map(([l,q,a,b,c,d,why])=>({l:+l-1,q,choices:[a,b,c,d],why}))]
const bitCount=a=>a.filter(Boolean).length
function checkMockState(x){
 if(!Array.isArray(x.history)||x.history.length>12)throw Error()
 for(const row of x.history)if(!vec(row,3,(v,k)=>num(v,[5e12,90,90][k])))throw Error()
 const r=x.exam;if(r===null)return
 exact(r,{order:0,arr:0,picks:0,flags:0,pos:0,start:0,end:0,submitted:0})
 if(!num(r.pos,89)||!num(r.start,5e12)||!num(r.end,5e12)||r.end&&r.end!==r.start+5400000||!num(r.submitted,5e12)||!vec(r.flags,90,v=>typeof v==='boolean')||!vec(r.order,90,v=>num(v,89))||new Set(r.order).size!==90)throw Error()
 if(!vec(r.arr,90,(a,j)=>{let n=examBank[j].choices.length;return vec(a,n,v=>num(v,n-1))&&new Set(a).size===n})||!vec(r.picks,90,(a,j)=>vec(a,j<5?3:1,v=>v===-1||num(v,j<5?2:3))))throw Error()
}
function newMock(timed){
 const t=Date.now()
 S.engine.exam={order:[...shuffle([0,1,2,3,4]),...shuffle(examBank.slice(5).map((_,k)=>k+5))],arr:examBank.map(v=>shuffle(v.choices.map((_,i)=>i))),picks:examBank.map(v=>v.parts?[-1,-1,-1]:[-1]),flags:Array(90).fill(false),pos:0,start:t,end:timed?t+5400000:0,submitted:0}
 save();go(10)
}
const mockDone=a=>a.every(v=>v>=0)
const mockCorrect=a=>a.every((v,k)=>v===k)
function mockClock(r){
 if(!r.end)return 'Untimed'
 const t=Math.max(0,Math.ceil((r.end-Date.now())/1000))
 return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
}
function expire44(){
 const r=S.engine.exam
 if(!r||r.submitted||!r.end)return false
 if(page===10&&courses.security())timeCue(r,Math.max(0,Math.ceil((r.end-Date.now())/1000)),'Practice exam',announceStudy)
 if(r.end<=Date.now()){scoreMock(true);return true}
 if($('#examClock'))$('#examClock').textContent=mockClock(r)
 return false
}
setInterval(expire44,750)
function scoreMock(expired=false){
 const r=S.engine.exam
 if(!r||r.submitted)return
 r.submitted=Date.now()
 S.engine.history.unshift([r.submitted,r.picks.filter(mockCorrect).length,r.picks.filter(mockDone).length])
 S.engine.history.length=Math.min(12,S.engine.history.length)
 activateDay();save()
 if(page===10){if(modal.open)modal.close();render()}
 if(expired)toast('Time ended. Your mock exam was scored automatically.')
}
function mockInfo(){
 show('Full practice exam',`<p>90 original questions including five matching tasks. Choose a 90-minute timer or work at your pace. Each item is worth one point. All three matches must be correct for a practical point.</p><p>Your answers save locally. The timer continues when the app closes. Unanswered questions score zero. Results stay separate from lesson locks.</p><p>Retakes shuffle the same set. Starting replaces the previous answer review and preserves your last 12 summaries.</p><div class="row">${B('newMock:1','Timed · 90 min','primary')}${B('newMock:0','Untimed','secondary')}</div>`,'Original practice · Form A')
}
function mockPage(){
 const r=S.engine.exam;if(!r)return reviewHub()
 if(r.submitted)return mockResult(r)
 const j=r.order[r.pos],m=examBank[j],p=r.picks[j],n=r.picks.filter(mockDone).length
 return `<div class="labTop">${B('page:2',I('ArrowLeft',16)+'Save & leave','link')} / Form A ${r.end?'· Timer keeps running':''}</div>
 ${title('Practice exam','<div class="examTime">'+I('Clock3')+'<span role="timer" aria-label="Exam time remaining" id="examClock">'+mockClock(r)+'</span></div>')}
 <div class="mockGrid"><section class="card"><div class="between"><strong class="eyebrow">Question ${r.pos+1} / 90</strong>${B('flag44',I('Flag',16)+(r.flags[j]?'Flagged':'Flag'),'secondary','','aria-pressed="'+r.flags[j]+'"')}</div>
 <h2 class="prompt44">${m.q}</h2>
 ${m.parts?m.parts.map((s,k)=>`<label class="labChoice">${s}<select data-match="${k}"><option value="-1">Choose a match</option>${r.arr[j].map(v=>'<option value="'+v+'" '+(p[k]===v?'selected':'')+'>'+m.choices[v]+'</option>').join('')}</select></label>`).join(''):'<div class="stack">'+r.arr[j].map((v,k)=>B('mockPick:'+v,'<span class="letter">'+String.fromCharCode(65+k)+'</span>'+m.choices[v],'answer '+(p[0]===v?'chosen':''),'','aria-pressed="'+(p[0]===v)+'"')).join('')+'</div>'}
 <div class="between shift44">${B('jump44:'+(r.pos-1),'Previous','secondary','',!r.pos?'disabled':'')}${r.pos===89?B('send44','Review & submit','primary'):B('jump44:'+(r.pos+1),'Next '+I('ArrowRight',15),'primary')}</div></section>
 <aside class="card jump44"><h2>Answer sheet</h2><p>${n} answered · ${bitCount(r.flags)} flagged</p><div>${r.order.map((id,k)=>B('jump44:'+k,(k+1)+(r.flags[id]?'•':''),[r.pos===k?'here':'',mockDone(r.picks[id])?'marked':'',r.flags[id]?'flagged':''].join(' '),'Question '+(k+1)+(mockDone(r.picks[id])?' answered':' incomplete')+(r.flags[id]?' flagged':''))).join('')}</div>${B('send44','Review & submit','secondary')}</aside></div>`
}
function mockResult(r){
 const hits=r.picks.filter(mockCorrect).length
 return `<div class="labTop">${B('page:2',I('ArrowLeft',15)+'Practice','link')} / Form A</div>${title('Exam review',B('showMock','Retake exam','secondary'))}
 <div class="card result44"><h2>${hits} / 90 correct · ${90-r.picks.filter(mockDone).length} unfinished</h2><p>${r.picks.slice(0,5).filter(mockCorrect).length} of 5 matching tasks correct. These are practice counts. CompTIA uses its own scoring scale.</p>
 ${domains.map((d,k)=>{const ids=r.order.filter(id=>+data[examBank[id].l].obj[0]===k+1);return '<div class="spMeta"><span>'+d+'</span><strong>'+ids.filter(id=>mockCorrect(r.picks[id])).length+' / '+ids.length+'</strong></div>'}).join('')}</div>
 <div class="between pathHead"><h2>Review answers</h2>${B('miss44','Show mistakes only','link','','aria-pressed="false"')}</div>
 <div class="stack" id="answers44">${r.order.map((id,k)=>{
 const m=examBank[id],v=r.picks[id],ok=mockCorrect(v)
 return `<details class="card answer44 ${ok?'hit44':''}"><summary>${k+1} · ${ok?'Correct':mockDone(v)?'Missed':'Unfinished'} · ${data[m.l].title} ${r.flags[id]?' · Flagged':''}</summary><p>${m.q}</p>${v.map((x,i)=>'<p>'+(m.parts?m.parts[i]+'<br>':'')+'Selected · '+(m.choices[x]||'Blank')+'<br><strong>Expected · '+m.choices[i]+'</strong></p>').join('')}<p>${m.why}</p>${B('pickDay:'+m.l,'Lesson '+(m.l+1)+' · '+data[m.l].obj,'link')}</details>`
 }).join('')}</div>`
}
document.addEventListener('change',e=>{
 const k=e.target.dataset.match
 if(page!==10||k===undefined||expire44())return
 const r=S.engine.exam;if(r.submitted)return
 r.picks[r.order[r.pos]][+k]=+e.target.value;save();render(false);$('[data-match="'+k+'"]').focus({preventScroll:true})
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return
 const [a,t]=b.dataset.act.split(':'),r=S.engine.exam,n=+t
 if(a==='showMock')return r&&!r.submitted?go(10):mockInfo()
 if(a==='newMock')return newMock(n)
 if(page!==10||!r||expire44())return
 if(a==='miss44'){
 const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);b.textContent=on?'Show all':'Show mistakes only'
 document.querySelectorAll('.hit44').forEach(d=>d.hidden=on);return
 }
 if(r.submitted)return
 if(a==='jump44'&&num(n,89)){r.pos=n;save();render()}
 if(a==='mockPick'||a==='flag44'){
 const j=r.order[r.pos]
 if(a==='mockPick')r.picks[j][0]=n;else r.flags[j]=!r.flags[j]
 save();render(false);$('[data-act="'+b.dataset.act+'"]').focus({preventScroll:true})
 }
 if(a==='send44')show('Submit this exam?',`<p>${90-r.picks.filter(mockDone).length} incomplete · ${bitCount(r.flags)} flagged. Unanswered items will score zero. You can review all explanations after submission.</p><div class="row">${B('close','Keep working','secondary')}${B('score44','Submit exam','primary')}</div>`)
 if(a==='score44')scoreMock()
})

