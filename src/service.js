// Optional help desk cases share course backups but never award a unit pass.
const serviceDesk=(()=>{
 const e=escapeText,steps=['diagnosis','action','retest']
 const items=k=>serviceData.slice(k==='core1'?0:10,k==='core1'?10:18)
 const fresh=()=>({stage:0,note:'',guided:false,seen:[],errors:0,hints:0,best:null,independent:null,order:shuffle([0,1,2])})
 const blank=k=>items(k).map(()=>fresh())
 function validate(k,rows){
  if(!vec(rows,items(k).length,x=>{
   exact(x,fresh())
   return typeof x.note==='string'&&x.note.length<=500&&typeof x.guided==="boolean"&&num(x.stage,5)&&num(x.errors)&&num(x.hints,2)&&
    [x.best,x.independent].every(n=>n===null||num(n,100))&&
    vec(x.order,3,n=>num(n,2))&&new Set(x.order).size===3&&
    Array.isArray(x.seen)&&x.seen.every(n=>num(n,2))&&new Set(x.seen).size===x.seen.length&&
    (x.independent===null||(x.best!==null&&x.independent<=x.best))&&
    (x.stage<2||x.seen.includes(0)&&x.seen.includes(1))&&(x.stage!==5||x.best!==null)
  }))throw Error('Invalid desk record')
 }
 const score=x=>Math.max(0,100-x.errors*15-x.hints*5)
 function open(path,rows,save){
  const all=items(path),tag='CompTIA A+ · '+(path==='core1'?'220-1201':'220-1202')
  const labels=['Identify the cause','Choose the least disruptive repair','Verify the repair']
  let i,confirm=false
  function list(){
   show('Help desk','<p>Optional offline tickets. Choose a case to begin or resume. Scores are separate from unit progress. Independent mode scores include attempts with hints.</p><div class="deskMenu">'+all.map((c,j)=>{
    const x=rows[j]
    return `<button class="secondary" data-desk="open" data-index="${j}">${e(c.title)}<small>${x.stage===5?'Closed':x.stage?'Resume':'Start'}${x.best===null?'':' · Best '+x.best+'%'}</small></button>`
   }).join('')+'</div>',tag)
   modal.querySelector('.deskMenu').onclick=event=>{
    const b=event.target.closest('[data-index]')
    if(b){i=Number(b.dataset.index);confirm=false;draw()}
   }
  }
  function draw(message='',focus=''){
   const x=rows[i],c=all[i]
   const btn=(id,name,cls='secondary',description='')=>`<button type="button" class="${cls}" data-desk="${id}"${description?' aria-describedby="'+description+'"':''}>${e(name)}</button>`
   const tools=x.order.map(n=>{
    const seen=x.seen.includes(n),id='deskTool'+n
    return `<div>${btn('tool'+n,c.tools[n][0]+(seen?' · Inspected':''),'secondary',seen?id:'')}${seen?'<pre id="'+id+'">'+e(c.tools[n][1])+'</pre>':''}</div>`
   }).join('')
   const feedback=`<p role="status" tabindex="-1">${e(message)}</p>`
   const step=steps[x.stage-1]
   const q=c[step],guided=x.stage&&x.guided
   const ready=x.seen.includes(0)&&x.seen.includes(1)
   const decisions=steps.slice(0,Math.max(0,x.stage-1)).map((s,n)=>'<p><strong>'+labels[n]+'</strong> · '+e(c[s][0][0])+'<br>'+e(c[s][0][1])+'</p>').join('')
   let body=''
   if(!x.stage)body=feedback+'<p>Guided adds a checklist. Independent uses the same evidence without the checklist. Both modes allow hints. Each hint costs 5 points and each incorrect decision costs 15. Only a verified, closed case earns a score.</p>'+btn('guided','Guided','primary')+btn('independent','Independent')
   else if(confirm)body='<p id="deskResetWarning">Discard this attempt'+(x.note?' and delete its resolution note':'')+'? Your best scores and course progress stay intact.</p>'+btn('cancel','Keep attempt','secondary','deskResetWarning')+btn('clear','Reset attempt')
   else{
    body=(guided&&x.stage<5?'<ol><li>Inspect the tools and compare two relevant sources.</li><li>Identify the cause and choose a safe change.</li><li>Test the original symptom and close the ticket.</li></ol>':'')+
     '<h3>Initial evidence</h3>'+tools+decisions+feedback
    if(q){
     const choices=x.order.map(n=>q[(n+x.stage)%3][0])
     body+=`<h3>${labels[x.stage-1]}</h3>`+(ready?'<div class="courseChoices">'+choices.map((name,j)=>btn('pick'+j,name,'answer')).join('')+'</div>'+apTools.report(q):'<p>Inspect the relevant evidence before diagnosing.</p>')+
      c.hints.slice(0,x.hints).map(t=>'<p>'+e(t)+'</p>').join('')+(x.hints<2?btn('hint','Hint '+(x.hints+1)+' (−5)','noteLink'):'')
    }else{
     body+='<h3>Fresh test result</h3><pre>'+e(c.after)+'</pre>'+(x.stage===4?'<label>Resolution note (optional, saved in backups)<textarea id="caseNote" maxlength="500" spellcheck="false" placeholder="Record the change and the measured result.">'+e(x.note)+'</textarea></label>'+btn('close','Document and close','primary'):'<h3>Resolution · '+(x.guided?'Guided':'Independent')+' · '+score(x)+'%</h3><p>'+e(c.resolution)+'</p><p>'+e(x.note)+'</p><p>'+x.errors+' incorrect decisions · '+x.hints+' hints used</p>')
    }
    body+=btn('reset',x.stage===5?'Try again':'Reset attempt','noteLink')
   }
   show(e(c.title),`<section class="deskCase"><p>${e(c.ticket)}</p>${body}${btn('list','All tickets','noteLink')}</section>`,tag+' · '+e(c.code))
   const panel=modal.querySelector('.deskCase')
   if(focus)panel.querySelector(focus)?.focus()
   panel.oninput=event=>{
    if(event.target.id==='caseNote'){
     x.note=event.target.value
     if(!save())panel.querySelector('[role=status]').textContent='Could not save your note. Check storage.'
    }
   }
   panel.onclick=event=>{
    const b=event.target.closest('[data-desk]')
    if(!b)return
    const a=b.dataset.desk
    if(a==='list')return list()
    if(a==='reset'||a==='cancel'){
     confirm=a==='reset'
     return draw('',confirm?'[data-desk="cancel"]':'[data-desk="reset"]')
    }
    let msg='',target=''
    if(a==='clear'&&confirm){rows[i]={...fresh(),best:x.best,independent:x.independent};confirm=false}
    else if(a==='guided'||a==='independent'){x.guided=a==='guided';x.stage=1}
    else if(a.startsWith('tool')){
     const n=Number(a.at(-1))
     if(!x.seen.includes(n))x.seen.push(n)
     target='[data-desk="'+a+'"]'
    }else if(a==='hint'){x.hints++;msg=c.hints[x.hints-1];target='[role=status]'}
    else if(a.startsWith('pick')&&ready&&q){
     const n=q.findIndex(row=>row[0]===b.textContent)
     msg=(n?'Review the evidence. ':'Correct. ')+q[n][1]
     if(n)x.errors=Math.min(100,x.errors+1)
     else x.stage++
     target='[role=status]'
    }else if(a==='close'&&x.stage===4){
     x.stage=5;x.best=Math.max(x.best||0,score(x))
     if(!x.guided)x.independent=Math.max(x.independent||0,score(x))
     msg='Ticket closed. '+score(x)+'%. '+c.resolution;target='[role=status]'
    }
    if(!save())msg='Could not save. Keep this window open and check storage.'
    draw(msg,target)
   }
  }
  list()
 }
 return {open,blank,validate}
})()
