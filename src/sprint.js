
let sprintIndex=0,sprintTried=false
const sprintCount=()=>S.sprintData.filter(r=>r.passed).length
const sprintCode=i=>'S'+String(i+1).padStart(2,'0')
const sprintType={trace:'Evidence review',policy:'Policy simulator',digest:'Integrity check',planner:'Decision model'}
const sprintReady=i=>done(i*5+4)===3
const sprintOpen=()=>S.sprintData.findIndex((r,k)=>!r.passed&&sprintReady(k))
const sprintEntry=i=>B('openSprint:'+i,`<span class="symbol s0">${I(sprints[i].icon,22)}</span><span class="desc"><small>Week ${i+1} · Weekly lab · 10 min</small><strong>${sprints[i].name}</strong></span><span class="sprintGo">${S.sprintData[i].passed?'Review lab':'Open lab'} ${I('ArrowRight',17)}</span>`,'sprintCTA')
function sprintNudge(){
 const i=sprintOpen()
 return i<0?'':'<div class="dueLab">'+sprintEntry(i)+'</div>'
}
function sprintShelfLink(){
 return B('page:7',I('SquareTerminal',22)+'<span class="desc"><strong>Weekly labs</strong><small>Short practical exercises · '+sprintCount()+' of 12 complete</small></span>'+I('ArrowRight'),'sprintCTA')
}
function sprintSearch(x){
 if(!x)return ''
 const week=x.match(/^week\s+(\d+)$/)
 return sprints.map((m,i)=>[m,i]).filter(([m,k])=>week?k+1===Number(week[1]):[m.name,m.kind,sprintCode(k),'sprint lab','weekly lab','week '+(k+1)].join(' ').toLowerCase().includes(x)).map(([m,k])=>B('openSprint:'+k,I(m.icon)+'<span class="desc"><strong>'+m.name+'</strong><small>Week '+(k+1)+' · Weekly lab</small></span>'+I('ChevronRight',16),'task')).join('')
}
// Compact original vector illustrations. All geometry is constructed from local exercise state.
function panelArt(i,full=false){
 const d=sprints[i],r=S.sprintData[i],color=r.passed?'#dadde0':'#afb4b9'
 const line=(a,b,x,y,stroke='#6b7077',w=1.5)=>`<path d="M${a} ${b} L${x} ${y}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`
 const dot=(x,y,n=5,fill=color)=>`<circle cx="${x}" cy="${y}" r="${n}" fill="${fill}"/>`
 const box=(x,y,w,h,f,rad=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${f}"/>`
 let out=''
 if(d.kind==='trace'){
 const pts=d.rows.map((_,k)=>[19+k*28,20+(i*13+k*23+k*k*13)%49])
 pts.forEach(([x,y],k)=>{
 if(k)out+=line(...pts[k-1],x,y,color,2)
 out+=line(x,77,x,y,'#565b61',1)+dot(x,y,6,'#1f2226')+dot(x,y,sprintMask(r.bits,k)?6:3.8,sprintMask(r.bits,k)?'#f7f8f9':color)
 })
 }else if(d.kind==='policy'){
 const v=sprintEval(i,r).flow
 out+=line(20,45,70,45,color,2)+dot(20,45,9,color)
 v.forEach((t,k)=>{
 const y=10+k*70/(v.length-1)
 out+=`<path d="M80 45H95C120 45 110 ${y} 139 ${y}H157" stroke="${t?color:'#6b7077'}" ${t?'':'stroke-dasharray="3 4"'} stroke-width="2" fill="none"/>`+dot(158,y,4,t?color:'#6b7077')
 })
 out+=box(57,29,34,32,'#1f2226',8)+box(62,33,24,24,color,5)+line(68,45,80,45,'#191c1f',3)+line(74,39,74,51,'#191c1f',3)
 }else if(d.kind==='planner'){
 d.rows.forEach((row,k)=>{
 let width=130*row[1]/d.limit
 out+=box(15,12+k*19,150,11,'#2e3236',3)+box(15,12+k*19,Math.min(150,width),11,sprintMask(r.bits,k)?'#f7f8f9':color,3)
 })
 out+=line(145,6,145,86,'#f7f8f9',1.2)
 }else{
 for(let j=0;j<3;j++)for(let k=0;k<27;k++){
 const val=parseInt(d.rows[j][2][k],16)
 out+=box(12+5.9*k,14+j*24,3,6+val,sprintMask(r.bits,j)?'#f7f8f9':val>8?color:'#565b61',1)
 }
 }
 return `<svg aria-hidden="true" class="vectorPanel" viewBox="0 0 180 90" fill="none">${out}</svg>`
}
function sprintShelf(){
 const focus=sprintOpen()>=0?sprintOpen():Math.floor(next()/5)
 return `<div class="labTop">${B('page:1',I('ArrowLeft',17)+'Study plan','link')} / Hands-on practice</div>${title('Weekly labs','<span class="labHour">'+I('CircleCheck',18)+sprintCount()+' of 12 complete</span>')}
 <p class="lead">Plan 10 minutes for each weekly lab. You can practice early. Lab results do not change your quiz scores.</p>
 <div class="sprintGrid">${sprints.map((m,i)=>{
 const r=S.sprintData[i],status=r.passed?'Complete':r.checks||r.bits||r.choice?'Resume':i===focus?'Up next':'Open lab'
 return B('openSprint:'+i,`<span class="shelfVisual"><span>${sprintCode(i)}<small>${sprintType[m.kind]}</small></span>${panelArt(i)}</span><strong>${m.name}</strong><span class="shelfStatus"><small>Week ${i+1} · ${weeks[i]}</small><span>${status} ${I(r.passed?'CircleCheck':'ArrowUpRight',15)}</span></span>`,'shelfCard '+(i===focus?'recommended':''))
 }).join('')}</div>`
}
function money(n){return '$'+n.toLocaleString('en-US')}
function sprintExercise(i,r,v){
 const d=sprints[i],on=j=>sprintMask(r.bits,j)
 const action=(j,body,cls='')=>B('spin:'+j,body,'instrumentRow '+(on(j)?'pinned ':'')+cls,'','aria-pressed="'+on(j)+'"')
 const marker=j=>I(on(j)?'CircleCheck':'Circle',17)
 if(d.kind==='trace')return `<div class="between scopeTop"><h3>Event stream</h3><small>${v.selected.length} of 2 pinned</small></div>
 <div class="traceLine">${d.rows.map(([time],k)=>B('spin:'+k,`<span>${time}</span><i></i><span>E${k+1}</span>`,on(k)?'isPin':'','Pin event '+(k+1)+' at '+time,'aria-pressed="'+on(k)+'"')).join('')}</div>
 <div class="spRows">${d.rows.map(([time,source,msg],k)=>action(k,`${marker(k)}<span class="evId">E${k+1}</span><time>${time}</time><strong>${source}</strong><span>${msg}</span>`,'evRow')).join('')}</div><p class="helper">All times are UTC. Choose an event to pin it. Choose it again to remove it.</p>`
 if(d.kind==='policy')return `<div class="policyLayout"><div><h3>Policy controls</h3><div class="spRows">${d.rules.map((s,k)=>action(k,`<span class="spSwitch" aria-hidden="true"><i></i></span>${s}`)).join('')}</div></div><div class="spOut">
 <div class="between"><h3>Test traffic</h3><small>${v.flow.filter((y,k)=>y===d.rows[k][1]).length} / ${d.rows.length} match</small></div>
 ${d.rows.map(([label,t],j)=>`<div class="traffic"><strong>${label}</strong><div class="between"><small>Need ${t?'allow':'deny'}</small><span class="${v.flow[j]===t?'spGood':'spBad'}">${I(v.flow[j]===t?'Check':'X',15)} ${v.flow[j]?'Allow':'Deny'}</span></div></div>`).join('')}</div></div>`
 if(d.kind==='digest')return `<h3>Trusted manifest · SHA-256</h3><code class="spHash">${d.rows[2][2]}</code><p class="helper">Inspect all three byte strings. The symbol ␣ marks one trailing space. The digests were computed from UTF-8 bytes without a newline.</p>
 <div class="spRows">${d.rows.map(([label,s,digest],j)=>B('spin:'+j,`<span class="row">${marker(j)}<strong>${label}</strong><code>${s.replace(' ','␣')}</code><span>${s.length} bytes</span></span>${on(j)?'<code class="spHash">'+digest+'</code>':'<span class="link">Reveal digest</span>'}`,'instrumentRow digestRow','','aria-expanded="'+on(j)+'"')).join('')}</div>`
 const fmt=x=>d.unit==='$'?money(x):x+' min',allowed=v.cost<=d.limit
 return `<div class="spBudget"><div class="between"><strong>${fmt(v.cost)} / ${fmt(d.limit)}</strong><span class="${allowed?'spGood':'spBad'}">${allowed?fmt(d.limit-v.cost)+' left':'Over by '+fmt(v.cost-d.limit)}</span></div>
 <svg viewBox="0 0 420 14" width="100%" aria-hidden="true"><rect x="0" y="0" width="420" height="14" fill="#383c41" rx="4"/><rect x="0" y="0" width="${Math.min(420,420*v.cost/d.limit)}" height="14" rx="4" fill="${allowed?'#afb4b9':'#afb4b9'}"/></svg>
 <span>${i===9?money(v.value):i===6&&!v.selected.length?'—':v.value} ${d.gain}</span></div>
 <div class="spRows">${d.rows.map(([t,c,g],j)=>action(j,`${marker(j)}<span class="desc"><strong>${t}</strong><small>${i===9?money(g)+' avoided loss':i===6?g+' minutes of data loss':g+' points removed'}</small></span><b>${fmt(c)}</b>`)).join('')}</div>`
}
function sprintPage(){
 const i=sprintIndex,d=sprints[i],r=S.sprintData[i],v=sprintEval(i,r)
 const msg=!v.task?d.hint:!r.choice?'Finish by choosing a conclusion.':!v.correct?'Your setup works. Revisit the conclusion using the case evidence.':''
 return `<div class="labTop">${B('page:7',I('ArrowLeft',17)+'Weekly labs','link')} / Week ${i+1} · ${weeks[i]}</div>${title(d.name,'<span class="labHour">'+I('Clock3',17)+'10 minutes · Offline</span>')}
 <div class="instrument"><aside class="spBrief card">
 <div class="spIllustration">${panelArt(i,true)}<div class="spLabel"><span>${sprintCode(i)}</span>${sprintType[d.kind]}</div></div>
 <h2>Assignment</h2>${Studio.catalog.has('W'+Studio.pad(i+1))?labLink('W'+Studio.pad(i+1),'Open weekly workspace'):''}<p>${d.goal}</p>
 <div class="spMeta"><span>Case data</span><strong>Fictional</strong></div><div class="spMeta"><span>Checks</span><strong>${r.checks}</strong></div>
 <div class="spMeta"><span>Progress</span><strong>${r.passed?'Passed':r.bits||r.checks||r.choice?'In progress':'Ready'}</strong></div>
 <details><summary>Need a hint?</summary><p>${d.hint}</p></details>
 </aside>
 <section class="card spDesk"><div class="between"><h2>${sprintType[d.kind]}</h2>${r.passed?'<span class="spGood">'+I('CircleCheck',17)+' Passed</span>':B('sClear',I('RotateCcw',15)+'Clear choices','link')}</div>
 <fieldset class="bench" ${r.passed?'disabled':''}><legend class="sr">${d.name}</legend>${sprintExercise(i,r,v)}
 <h3 class="spAsk">${d.ask}</h3><div class="spRows">${d.choices.map((s,k)=>B('spick:'+(k+1),I(r.choice===k+1?'CircleDot':'Circle',18)+s,'instrumentRow '+(r.choice===k+1?'pinned':''),'','aria-pressed="'+(r.choice===k+1)+'"')).join('')}</div></fieldset>
 <div class="caseActions">${r.passed?B('mission:'+d.project,'Try '+missions[d.project].id+I('ArrowRight',16),'primary')+B('page:7','All weekly labs','secondary')+B('sAgain','Practice again','link'):B('sVerify','Check result '+I('ArrowRight',17),'primary')+B('sPlan','Back to week '+(i+1),'secondary')}</div>
 <div id="spMsg" role="status" tabindex="-1">${r.passed?'<div class="labNotice success"><strong>Lab complete · Why it works</strong><p>'+d.why+'</p><p>Apply this skill in '+missions[d.project].id+' · '+missions[d.project].name+previewLabel(missions[d.project])+'.</p></div>':sprintTried?'<div class="labNotice">'+msg+'</div>':''}</div>
 <div id="spLive" class="sr" role="status"></div>
 <label class="field">Field notes<textarea data-smemo="yes" maxlength="2000" spellcheck="false" autocomplete="off" placeholder="What did you observe? What would you verify next?">${escapeText(r.memo)}</textarea></label>
 <small>Stored with your backup. Keep notes fictional.</small></section></div>`
}
document.addEventListener('input',e=>{
 if(page===8&&e.target.dataset.smemo){S.sprintData[sprintIndex].memo=e.target.value;save()}
})
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el||el.matches(':disabled'))return
 const [act,k]=el.dataset.act.split(':'),n=+k
 if(act==='openSprint'){sprintIndex=n;sprintTried=false;go(8);return}
 if(page!==8)return
 const i=sprintIndex,d=sprints[i],r=S.sprintData[i]
 if(act==='sPlan'){page=1;weekOpen=i;render();$('[data-act="week:'+i+'"]').focus();return}
 if(act==='sAgain')return show('Repeat this lab?',`<p>This resets your lab choices and completion mark. Your field notes, check count and CompTIA Security+ progress stay in place.</p><div class="row">${B('close','Cancel','secondary')}${B('sReplay','Start again','primary')}</div>`)
 if(r.passed&&act!=='sReplay')return
 let second=el.closest('.evRow'),summary=$('.spBrief details')?.open
 if(act==='spin'){
 if(d.kind==='digest')r.bits|=1<<n
 else if(i===6)r.bits=r.bits===1<<n?0:1<<n
 else r.bits^=1<<n
 }else if(act==='spick')r.choice=n
 else if(act==='sVerify'){r.checks=Math.min(1000000,r.checks+1);r.passed=sprintEval(i,r).correct}
 else if(act==='sClear'||act==='sReplay'){if(modal.open)modal.close();r.passed=false;r.bits=0;r.choice=0}
 else return
 sprintTried=act==='sVerify';save();render(act==='sReplay');$('.spBrief details').open=summary
 if(sprintTried){$('#spMsg').focus();return}
 const selector=(second?'.evRow':'')+'[data-act="'+el.dataset.act+'"]'
 $(selector)?.focus({preventScroll:true})
 const v=sprintEval(i,r)
 $('#spLive').textContent=d.test?v.flow.filter((x,j)=>x===d.rows[j][1]).length+' test cases match':d.kind==='planner'?$('.spBudget').innerText:v.selected.length+' items selected'
})

