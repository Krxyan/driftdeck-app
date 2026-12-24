// Reports have their own local file and never change a grade or travel in an exam backup.
const apTools=(()=>{
 const key='driftdeck.aplus.questionReports.1'
 const questions=new Map(reviewInventory.filter(q=>/^220-120[12]-/.test(q.id)).map(q=>[q.id,q]))
 const esc=escapeText
 const report=q=>questions.has(q?.reviewId)?`<button type="button" class="noteLink apReport" data-report="${q.reviewId}">This looks wrong</button>`:''
 function read(){
  const raw=localStorage.getItem(key)
  const notes=raw===null?{}:JSON.parse(raw)
  if(!notes||Object.getPrototypeOf(notes)!==Object.prototype||
   Object.entries(notes).some(([id,n])=>!questions.has(id)||typeof n!=='string'||n.length>1500))throw Error()
  return {notes,raw}
 }
 function editor(id){
  const q=questions.get(id)
  if(!q)return
  // A separate native dialog leaves a study guide, exam or playing lesson mounted.
  const dialog=document.createElement('dialog')
  dialog.id='apNote';dialog.setAttribute('aria-labelledby','reportTitle')
  document.body.append(dialog)
  let initial
  try{initial=read()}catch{}
  dialog.innerHTML=`<div class="inside"><h2 id="reportTitle">This looks wrong</h2>
   <p class="objective">${id}</p><p>${id.includes('-reserved-')?'Reserved exam item':esc(q.prompt)}</p>
   <label class="field">Note (optional)<textarea spellcheck="false" autocomplete="off" rows="4" maxlength="1500" placeholder="What seems off?"></textarea></label>
   <p>Only on this device. Nothing is sent. ${document.querySelector('#apClock')?'The exam timer keeps running.':''}</p>
   <p role="status"></p><div class="courseActions">
   <button class="primary" type="button" data-save>Save report</button>
   <button class="secondary" type="button" data-dismiss>Cancel</button></div></div>`
  const note=dialog.querySelector('textarea'),status=dialog.querySelector('[role=status]')
  note.value=initial?.notes[id]??''
  dialog.onkeydown=e=>e.stopPropagation()
  dialog.onclose=()=>{
   dialog.remove()
   if(document.activeElement===document.body)main.querySelector('h1')?.focus()
  }
  dialog.querySelector('[data-dismiss]').onclick=()=>dialog.close()
  dialog.querySelector('[data-save]').onclick=()=>{
   try{
    const current=read()
    if(!initial||current.notes[id]!==initial.notes[id]){
     status.textContent='This report changed elsewhere. Copy your note and reopen the report.'
     return
    }
    current.notes[id]=note.value.trim()
    localStorage.setItem(key,JSON.stringify(current.notes))
   }catch{
    status.textContent='Could not save. Check browser storage or copy your note before closing.'
    return
   }
   dialog.close()
   if(modal.open&&$('#apReports'))list()
   else{toast('Report saved on this device.');announceStudy('Report saved on this device.')}
  }
  dialog.showModal();note.focus()
 }
 function list(){
  let state
  try{state=read()}catch{return show('Question reports','<p>Reports could not be read. Stored data was left untouched.</p>','CompTIA A+')}
  const rows=Object.entries(state.notes).map(([id,note])=>({id,question:id.includes('-reserved-')?'Reserved exam item':questions.get(id).prompt,note}))
  show('Question reports',`<section id="apReports"><p>Both cores · ${rows.length} saved on this device. Reports stay separate from course backups. Export a private JSON copy before moving devices.</p>
   ${rows.length?'<button type="button" class="primary" id="exportReports">Export reports</button>':'<p>Choose “This looks wrong” on a question to add it here.</p>'}
   <p role="status"></p>${rows.map(r=>`<section class="apResult"><small>${r.id}</small><p>${esc(r.question)}</p>
   <p class="apText">${esc(r.note||'No note')}</p><div class="courseActions"><button class="noteLink" data-report="${r.id}">Edit note</button><button class="noteLink" data-remove="${r.id}">Remove</button></div></section>`).join('')}</section>`,'CompTIA A+')
  const panel=$('#apReports'),status=panel.querySelector('[role=status]')
  panel.onclick=e=>{
   const id=e.target.dataset.remove
   if(!id&&e.target.id!=='exportReports')return
   try{
    if(localStorage.getItem(key)!==state.raw){status.textContent='The list changed. Reopen Question reports.';return}
    if(!id){
     download('Driftdeck-Aplus-reports.json',JSON.stringify(rows,null,2))
     status.textContent='Download requested. Check your downloads.'
     return
    }
    if(e.target.textContent==='Remove'){e.target.textContent='Confirm removal';return}
    delete state.notes[id]
    if(Object.keys(state.notes).length)localStorage.setItem(key,JSON.stringify(state.notes))
    else localStorage.removeItem(key)
    list()
   }catch{status.textContent='Could not access reports. Check browser storage.'}
  }
 }
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-report]')
  if(el)editor(el.dataset.report)
 })
 return {list,report}
})()
