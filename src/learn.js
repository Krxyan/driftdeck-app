
const activeIndex=()=>S.engine.days+Number(S.engine.date!==localDate(now()))
function activateDay(){const x=S.engine;if(x.date!==localDate(now())){x.days++;x.date=localDate(now())}}
function logAnswer(id,right){
 activateDay()
 const x=S.engine,dayN=x.days
 if(!x.attempts[id])x.first[id]=right?1:-1
 x.attempts[id]++;S.answers[id]=right?1:-1
 if(!right){x.interval[id]=0;x.due[id]=dayN+1}
 else if(!x.due[id]&&!x.interval[id])x.due[id]=dayN+1
 else if(x.due[id]&&x.due[id]<=dayN){
 x.interval[id]++;x.due[id]=x.interval[id]>=4?0:dayN+[1,3,7,14][x.interval[id]]
 }
}
function dueList(){
 const x=S.engine,n=activeIndex()
 return x.due.map((v,k)=>v>0&&v<=n?k:-1).filter(k=>k>=0).sort((a,b)=>S.answers[a]-S.answers[b]||x.due[a]-x.due[b])
}
const hasReview=()=>dueList().length>0&&S.engine.defer!==activeIndex()
function adaptiveSet(){
 const byObj={}
 bank.forEach(({obj},j)=>{const a=byObj[obj]??=[0,0];if(S.answers[j]){a[0]+=Number(S.answers[j]<0);a[1]++}})
 const x=S.engine,due=new Set(dueList())
 return shuffle(bank.map((q,id)=>{
 const [miss,n]=byObj[q.obj],w=miss/(n+2)
 return [id,(due.has(id)?10:0)+(S.answers[id]<0?6:0)+w*4+(S.answers[id]?0:1)-Math.min(1,x.attempts[id]*.04)]
 })).sort((a,b)=>b[1]-a[1]).slice(0,10).map(x=>x[0])
}
function practiceTools(){
 const x=S.engine,live=x.exam&&!x.exam.submitted
 return `<div class="practiceStrip">
 ${[['hub44','BrainCircuit','Review',dueList().length+' due · 180 flashcards'],['adapt44','Target','Targeted practice','10 questions · Weak topics first'],['showMock','Timer',live?'Resume exam':'Full practice exam',live?(x.exam.pos+1)+' of 90 · '+mockClock(x.exam):'90 items · Timed or untimed']].map(([act,ic,t,s])=>B(act,I(ic,23)+'<span class="desc"><strong>'+t+'</strong><small>'+s+'</small></span>'+I('ChevronRight',16),'tool44')).join('')}</div>
 ${x.history.length?B('page:10',I('FileCheck2',17)+(live?'Resume current form':'Review latest exam · '+x.history[0][1]+'/90'),'link examLink'):''}`
}
let deck=[],cardPos=0,cardBack=false
function startDeck(mode){
 const x=S.engine
 deck=Array.from({length:180},(_,k)=>(x.flashAt+k)%180).filter(k=>mode===2?x.flash[k]<0:mode===1?k<Math.max(1,next()+1)*3:true)
 if(!deck.length)return toast('No cards marked for review.')
 cardPos=0;cardBack=false;openCard()
}
function openCard(){
 const x=S.engine,id=deck[cardPos]
 if(id===undefined)return show('Deck finished','<p>Cards marked Again are saved in your review list.</p>'+B('close','Done','primary'))
 const k=Math.floor(id/3),u=data[k].units[id%3]
 show(u[0],`<div class="flash44"><div>${I(u[4],32)}</div><strong>${cardBack?u[1]:'Explain this idea in your own words.'}</strong><p>${cardBack?u[2]:data[k].title+' · Objective '+data[k].obj}</p></div><div class="row">${cardBack?B('rate44:0','Again','secondary')+B('rate44:1','Got it','primary'):B('flip44','Reveal explanation','primary')}${B('close','Save & exit','link')}</div>`,'Card '+(cardPos+1)+' / '+deck.length+' · Lesson '+(k+1))
}
function reviewHub(){
 const x=S.engine,n=dueList().length,latest=S.answers.filter(v=>v).length,first=x.first.filter(Boolean).length
 const fmtRate=(a,n)=>n?Math.round(100*a/n)+'% · '+a+'/'+n:'Not tested'
 return `<div class="labTop">${B('page:2',I('ArrowLeft',16)+'Practice','link')} / Progress</div>${title('Review',B('adapt44','Targeted practice '+I('ArrowRight',16),'primary'))}
 <div class="pair feedback44"><section class="card"><div class="labKicker">${I('History',17)} Spaced practice</div><h2>${n} due for recall</h2>
 <p>Review in sets of five. A correct review moves the next check to the following interval. A miss restarts the sequence.</p>
 <div class="reviewTicks">${[1,3,7,14].map((v,j)=>'<div><strong>'+v+'</strong><small>study day'+(j?'s':'')+'</small><b>'+x.due.filter((d,k)=>d&&x.interval[k]===j).length+' queued</b></div>').join('')}</div>
 <p>Only days with study activity count. Deferral hides today’s reminder. Your queue stays available.</p>
 <div class="row">${B('dueRun','Review '+Math.min(5,n),'primary','',n?'':'disabled')}${B('defer44',x.defer===activeIndex()?'Show today':'Defer today','secondary','',n?'':'disabled')}</div></section>
 <section class="card"><div class="labKicker">${I('Layers',17)} Flashcards</div><h2>${x.flash.filter(v=>v===1).length} / 180 recalled</h2>
 <div class="flashDots" aria-hidden="true">${x.flash.map(v=>'<i class="'+(v>0?'know':v<0?'again':'')+'"></i>').join('')}</div>
 <p>Recall the definition, reveal a worked example and rate your answer. Your place is saved after each rating.</p>
 <div class="row">${B('deck44:1','Through this lesson','primary')}${B('deck44:0','All cards','secondary')}${B('deck44:2','Again · '+x.flash.filter(v=>v<0).length,'link')}</div></section></div>
 <section class="card result44"><h2>Question history</h2><p>First attempts since upgrade · ${fmtRate(x.first.filter(v=>v>0).length,first)}<br>Latest including prior work · ${fmtRate(S.answers.filter(v=>v>0).length,latest)}<br>Repeat attempts · ${x.attempts.reduce((n,a)=>n+Math.max(0,a-1),0)}</p>
 <p>Each row counts distinct questions. Fewer than five distinct answers give limited evidence. Select an objective to practice its questions.</p>
 ${[...new Set(bank.map(a=>a.obj))].sort().map(obj=>{
 const ids=bank.map((q,k)=>q.obj===obj?k:-1).filter(k=>k>=0),tried=ids.filter(k=>S.answers[k]),miss=tried.filter(k=>S.answers[k]<0)
 const score=tried.length?Math.round((1-miss.length/tried.length)*100):0
 return B('objective44:'+obj,`<b>${obj}</b><span class="desc"><strong>${data.find(d=>d.obj===obj)?.title||'Review'} &amp; related questions</strong><small>${tried.length?tried.length-miss.length+' correct of '+tried.length+(tried.length<5?' · Small sample':''):'Not tested'}</small></span>${tried.length?`<progress max="100" value="${score}" aria-label="Latest percent correct for ${obj}"></progress>`:''}${I('ChevronRight',15)}`,'task')
 }).join('')}</section>
 ${x.history.length?'<section class="card result44 history44"><h2>Mock exam history</h2>'+x.history.map(([t,s,a])=>'<div class="spMeta"><span>'+new Date(t).toLocaleString()+'</span><strong>'+s+'/90 correct · '+a+' answered</strong></div>').join('')+'</section>':''}`
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return
 const [a,arg]=b.dataset.act.split(':'),x=S.engine
 if(a==='hub44')go(9)
 if(a==='adapt44')begin(adaptiveSet())
 if(a==='objective44')begin(shuffle(bank.map((q,j)=>q.obj===arg?j:-1).filter(j=>j>=0)).slice(0,10))
 if(a==='dueRun')begin(dueList().slice(0,5))
 if(a==='defer44'){activateDay();x.defer=x.defer===x.days?0:x.days;save();render(false);$('[data-act="defer44"]')?.focus()}
 if(a==='deck44')startDeck(+arg)
 if(a==='flip44'){cardBack=true;openCard()}
 if(a==='rate44'&&cardBack){
 activateDay();x.flash[deck[cardPos]]=+arg?1:-1;x.flashAt=(deck[cardPos]+1)%180;save();cardPos++;cardBack=false;openCard()
 }
})

