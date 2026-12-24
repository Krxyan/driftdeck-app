// Short worked examples are ungraded. Opening them never changes a saved attempt.
const workedSteps=(()=>{
 const e=escapeText
 // inline: one closed chapter, for the end of a lesson.
 function foundations(path,domain,only,inline=false){
  const chapters=foundationData[path]?.[domain]
  if(!chapters)return ''
  const cards=chapters.map((c,i)=>{
   if(only!==undefined&&only!==i)return ''
   const stages=['Try it','Check your understanding','Apply it']
   return `<details class="apWorked apBasic" data-path="${path}" data-domain="${domain}" data-chapter="${i}"${only!==undefined&&!inline?' open':''}>
    <summary>${inline?'':i+1+'. '}${e(c.title)}</summary>
    <p>${e(c.intro)}</p><p>${e(c.why)}</p>
    <h4>How it works</h4><p>${e(c.how)}</p>
    <ol>${c.visual.map(label=>'<li>'+e(label)+'</li>').join('')}</ol>
    ${visualStudy.render(path,domain,i)}<h4>Worked example</h4><p>${e(c.example)}</p>
    <h4>Common mistake</h4><p>${e(c.mistake)}</p>
    ${c.questions.map((q,j)=>'<h4>'+stages[j]+'</h4>'+question(q)).join('')}
    <h4>Recap</h4><p>${e(c.recap)}</p>
   </details>`
  }).join('')
  if(inline)return cards
  if(only!==undefined)return '<p>Ungraded practice · Try each case before reading the feedback.</p>'+cards
  return `<details class="apBasics"><summary>Start with the basics · ${chapters.length} short lessons</summary>
   <p>Allow about 3–8 minutes per lesson. Try each case before reading the feedback. These exercises are ungraded.</p>${cards}</details>`
 }
 function address(){
  return `<fieldset class="apAddress"><legend>Which addresses can the laptop reach directly?</legend>
    <p>10.8.3.25 /24 · Choose a destination</p>
    <div class="courseActions">${['10.8.3.0','10.8.3.1','10.8.3.255','10.8.4.1'].map(ip=>`<button type="button" class="secondary" aria-pressed="false" data-ip="${ip}">${ip}</button>`).join('')}</div>
    <p role="status">The first three numbers identify this network.</p></fieldset>`
 }
 // Exercises from former lesson checkpoints have no card of their own to look up.
 const loose=new Map()
 function exercise(q){
  loose.set(q.reviewId,q)
  return question(q,q.reviewId)
 }
 function question(q,id=''){
  const options=shuffle(q.slice(1,-1))
  return `<details class="apExercise"${typeof id==='string'&&id?' data-loose="'+e(id)+'"':''}><summary>${e(q[0])}</summary>
    <div class="courseChoices">${options.map(option=>`<button type="button" class="answer" aria-pressed="false">${e(option)}</button>`).join('')}</div>
    <p role="status"></p>${apTools.report(q)}</details>`
 }
 function cases(path,code){
  return transferData.filter(c=>path==='core'+c.core&&c.objective===code).map(c=>
   `<details class="apWorked apTransfer" data-case="${c.id}">
    <summary>Try it · ${e(c.title)}</summary>
    <p class="apEvidence">${e(c.evidence)}</p>
    <fieldset><legend>${e(c.question)}</legend>
    <div class="courseChoices">${shuffle(c.options.map((_,i)=>i)).map(i=>
     `<button type="button" class="answer" aria-pressed="false" data-decision="${i}">${e(c.options[i])}</button>`).join('')}</div>
    <p role="status" aria-atomic="true"></p></fieldset>
    <small>Ungraded · Try any option to see why.</small> ${apTools.report(c)}</details>`
  ).join('')
 }
 function render(path,code){
  return example(path,code)+cases(path,code)
 }
 function example(path,code){
  const card=workedData[path]?.[code]
  if(!card)return ''
  const {title,intro,visual,example,mistake,questions}=card
  const timeline=path==='core2'&&code==='3.1'
  const diagram=visual.map(s=>{
   if(!timeline)return `<li>${e(s)}</li>`
   const [day,event]=s.split(' · ')
   return `<li><details><summary>${e(day)}</summary>${e(event)}</details></li>`
  }).join('')
  return `<details class="apWorked" data-path="${path}" data-topic="${code}"><summary>${e(title)}</summary>
   <p>${e(intro)}</p>${timeline?'<p>Open each day to find the first failure after the update.</p>':''}<ol>${diagram}</ol>
   ${path==='core1'&&code==='2.6'?address():''}
   <h4>Worked example</h4><p>${e(example)}</p>
   <h4>Common mistake</h4><p>${e(mistake)}</p>
   <h4>Try it without a score</h4>${questions.map(question).join('')}</details>`
 }
 document.addEventListener('click',event=>{
  const btn=event.target.closest('.apWorked button')
  if(!btn)return
  const block=btn.closest('.apAddress,.apExercise,.apTransfer')
  if(!block||!btn.hasAttribute('aria-pressed'))return
  for(const b of block.querySelectorAll('[aria-pressed]'))b.setAttribute('aria-pressed',String(b===btn))
  const status=block.querySelector('[role=status]')
  if(block.dataset.case){
   const item=transferData.find(c=>c.id===block.dataset.case)
   const choice=Number(btn.dataset.decision)
   status.textContent=(choice===item.correct?'Correct. ':'Incorrect. ')+item.feedback[choice]
   return
  }
  if(btn.dataset.ip){
   status.textContent={
    '10.8.3.0':'Network address. This identifies the entire /24 network.',
    '10.8.3.1':'Local host address. A router could use it. Check the configured gateway to confirm.',
    '10.8.3.255':'Broadcast address. This targets the entire local subnet, not a router alone.',
    '10.8.4.1':'Different /24 network. The laptop needs a route through a local gateway.'
   }[btn.dataset.ip]
   return
  }
  const reply=q=>{status.textContent=(btn.textContent===q[1]?'Correct. ':'Incorrect. ')+'You chose “'+btn.textContent+'”. '+q.at(-1)}
  if(block.dataset.loose)return reply(loose.get(block.dataset.loose))
  const card=btn.closest('.apWorked')
  const {path,domain,chapter,topic}=card.dataset
  const group=domain?foundationData[path][domain][chapter]:workedData[path][topic]
  reply(group.questions[Array.from(card.querySelectorAll('.apExercise')).indexOf(block)])
 })
 return {render,foundations,exercise}
})()
