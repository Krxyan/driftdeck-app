// Offline activities keep a separate record so practice cannot change course gates.
const Studio=(()=>{
 const groupName=x=>/^(A\+|Network\+)/.test(x)?'CompTIA '+x+(x.startsWith('A+')?' (archived)':''):x
 const esc=escapeText,catalog=new Map(),prefix='driftdeck.workspaces.v1.'
 const pad=i=>String(i).padStart(2,'0')
 const btn=(action,text,cls='')=>`<button type="button" data-job="${esc(action)}" class="${cls}">${esc(text)}${action.startsWith('follow:')?previewLabel(catalog.get(action.slice(7))):''}</button>`
 const add=(id,name,group,make)=>catalog.set(id,{id,name,group,make,preview:previewIds.has(id)})
 // Keep failed writes available for resume and encrypted export until explicit discard.
 const pending=new Map()
 function read(id){
  if(!catalog.has(id))return null
  if(privateRows)return privateRows.get(id)
  if(pending.has(id))return pending.get(id)
  try{
   const stored=JSON.parse(localStorage.getItem(prefix+id))
   return stored?.id===id?stored:null
  }catch{return null}
 }
 function fresh(id,seed=crypto.getRandomValues(new Uint32Array(1))[0]){
  return {id,seed,started:Date.now(),v:{},log:[],guided:true,hints:0}
 }
 function context(r){
  const {id,seed,v}=r,random=SignalWorld.seedSource(seed)
  const mix=list=>{
   const a=[...list]
   for(let i=a.length-1;i;i--){const j=random(i+1);[a[i],a[j]]=[a[j],a[i]]}
   return a
  }
  const select=(k,label,options,init='')=>`<label>${esc(label)}<select data-k="${k}">${(init?[]:['']).concat(options).map(x=>`<option value="${esc(x)}" ${String(v[k]??init)===String(x)?'selected':''}>${esc(x||'Choose…')}</option>`).join('')}</select></label>`
  const input=(k,label,def='',type='text')=>`<label>${esc(label)}<input data-k="${k}" type="${type}" maxlength="600" value="${esc(v[k]??def)}"></label>`
  const area=(k,label,def='')=>`<label>${esc(label)}<textarea data-k="${k}" rows="4" maxlength="5000">${esc(v[k]??def)}</textarea></label>`
  const toggle=(k,label)=>`<label class="wkCheck"><input data-k="${k}" type="checkbox" ${v[k]?'checked':''}>${esc(label)}</label>`
  const range=(k,label,max,step=1,def=0)=>`<label>${esc(label)} · ${esc(v[k]??def)}<input data-k="${k}" type="range" min="0" max="${max}" step="${step}" value="${esc(v[k]??def)}"></label>`
  const table=(headers,rows)=>`<div class="wkScroll" tabindex="0" role="region" aria-label="Results"><table><thead><tr>${headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
  const order=(k,list)=>{
   const initial=mix(list.map((_,i)=>i))
   if(initial.every((x,i)=>x===i))initial.reverse()
   const indices=v[k]||initial
   const body=indices.map((x,i)=>`<div class="wkItem" draggable="true" data-place="${i}"><span>${i+1}. ${esc(list[x])}</span>${i?btn('move:'+i+':'+(i-1),'Up'):''}${i+1<list.length?btn('move:'+i+':'+(i+1),'Down'):''}</div>`).join('')
   return {body,indices,ok:indices.every((x,i)=>x===i),action(a,i,j){
    if(a!=='move'||!indices[+i]&&indices[+i]!==0||indices[+j]===undefined)return
    const copy=[...indices];copy.splice(+j,0,...copy.splice(+i,1));v[k]=copy
   }}
  }
  return {id,r,seed,v,random,mix,btn,select,input,area,toggle,range,table,order,esc,read,pad}
 }
 const model=r=>catalog.get(r.id).make(context(r))
 let panel,r,m,group='',message='',timer
 const q=s=>panel.querySelector(s)
 // Opening a practice file never imports or modifies this profile's local rows.
 // Decrypted private records live only in memory until the dialog closes.
 let privateRows=null,privateDirty=false
 const status=()=>pending.size?'Save failed · keep open':privateRows?(privateDirty?'Private · save a copy before closing':'Private file'):'Saved locally'
 const warning=()=>'<div id="wkRetry" '+(pending.size?'':'hidden')+'><span role="alert">Unsaved work. Retry or save a copy in Practice files.</span> '+btn('retrySave','Retry save')+'</div>'
 function fileScreen(){
  panel.innerHTML=`<header>${btn('home','Back to labs')}<strong>Practice files</strong></header><main>
   <h1 tabindex="-1">Encrypted practice files</h1>${warning()}
   <p>Includes the new labs, shift, notes and editable reports. Export course progress and Investigation lab history separately. A lost passphrase cannot be recovered.</p>
   <article><h2>Save a copy</h2><p>Choose a unique passphrase of at least 12 characters. Verify the file before leaving. Saving a copy leaves existing local records in place.</p>
   <label>Passphrase<input id="wkPass" type="password" maxlength="256" autocomplete="off"></label>
   <label>Repeat passphrase<input id="wkRepeat" type="password" maxlength="256" autocomplete="off"></label>
   ${btn('seal','Download encrypted file','next')}</article>
   ${privateRows?'':'<article><h2>Private session</h2><p>Open your own file or start empty. This session stays in memory. Save another encrypted copy to keep changes. Local attempts remain separate.</p><label>Practice file<input id="wkFile" type="file" accept=".json"></label><label>File passphrase<input type="password" id="wkKey" maxlength="256" autocomplete="off"></label>'+btn('unlock','Open private copy')+btn('empty','Start empty session')+'</article>'}
   </main><footer><span id="wkFileMsg" role="status"></span></footer>`
  q('h1').focus()
 }
 async function handleFile(a){
  const message=q('#wkFileMsg'),buttons=panel.querySelectorAll('button')
  for(const b of buttons)b.disabled=true
  try{
   if(a==='seal'){
    const pass=q('#wkPass').value
    if(pass.length<12||pass!==q('#wkRepeat').value){message.textContent='Match both entries using at least 12 characters.';return}
    const rows=[...catalog.keys()].map(read).filter(Boolean)
    if(!rows.length){message.textContent='No saved activities yet.';return}
    const encrypted=await SignalBackup.protectPractice(rows,pass)
    if(!message.isConnected)return
    download('Driftdeck-practice-backup.json',encrypted)
    q('#wkPass').value=q('#wkRepeat').value=''
    message.textContent='Download requested. Confirm the file is saved before closing.'
   }else{
    if(pending.size){message.textContent='Save the pending local changes before starting a private session.';return}
    const entries=a==='empty'?[]:await SignalBackup.openPractice(q('#wkFile').files[0],q('#wkKey').value)
    if(!message.isConnected)return
    if(!Array.isArray(entries)||entries.length>catalog.size)throw Error()
    const map=new Map()
    for(const item of entries){
     if(!catalog.has(item.id)||map.has(item.id)||!Number.isInteger(item.seed)||item.seed<0||item.seed>4294967295||
       !Number.isSafeInteger(item.started)||!Array.isArray(item.log)||item.log.length>120||!item.log.every(row=>Array.isArray(row)&&Number.isSafeInteger(row[0])&&typeof row[1]==='string')||
       !item.v||Object.getPrototypeOf(item.v)!==Object.prototype||Object.keys(item.v).some(k=>['__proto__','constructor','prototype'].includes(k))||
       ![item.first,item.last].every(n=>n===undefined||Number.isInteger(n)&&n>=0&&n<=100))throw Error()
     if(item.replay){
      if(!Array.isArray(item.replay)||item.replay.length>24)throw Error()
      for(const [stamp,label,values] of item.replay){
       if(typeof label!=='string'||!Number.isSafeInteger(stamp)||typeof values!=='string'||values.length>5000)throw Error()
       const state=JSON.parse(values)
       if(!state||Object.getPrototypeOf(state)!==Object.prototype)throw Error()
       model({...item,v:state})
      }
     }
     model(item)
     map.set(item.id,item)
    }
    privateRows=map;privateDirty=false;home();q('h1').focus()
   }
  }catch{message.textContent='Cannot process this practice file. Check the format, size and passphrase.'}
  finally{for(const b of buttons)b.disabled=false}
 }
 function warnUnsaved(e){
  if(privateDirty||pending.size){e.preventDefault();e.returnValue=true}
 }
 function requestClose(){
  if(!privateDirty&&!pending.size){panel.close();return}
  panel.innerHTML=`<main><h1 tabindex="-1">Close without saving?</h1><p>Changes outside your downloaded file will be lost. Check that you saved a recent copy.</p>
   ${btn('back','Keep working','next')}${btn('exitNow','Discard unsaved changes')}</main>`
  q('[data-job=back]').focus()
 }
 function persist(row){
  try{localStorage.setItem(prefix+row.id,JSON.stringify(row));pending.delete(row.id)}
  catch{pending.set(row.id,row)}
 }
 function refreshSave(){
  if(q('#wkSave'))q('#wkSave').textContent=status()
  if(q('#wkRetry'))q('#wkRetry').hidden=!pending.size
 }
 function commit(){
  if(!r)return
  if(privateRows){privateRows.set(r.id,r);privateDirty=true}
  else persist(r)
  refreshSave()
 }
 function record(text){
  // A bounded review history keeps older notes out of generated reports.
  const stamp=Date.now()
  if(r.id!=='SHIFT'){
   const snapshots=r.replay||=[]
   const fields=Object.fromEntries(Object.entries(r.v).filter(([key])=>!['memo','report','review'].includes(key)))
   const view=JSON.stringify(fields)
   if(view!==snapshots.at(-1)?.[2]&&view.length<5000){
    snapshots.push([stamp,String(text).slice(0,80),view])
    while(snapshots.length>24||snapshots.reduce((n,e)=>n+e[2].length,0)>18000)snapshots.shift()
   }
  }
  r.log.push([stamp,String(text).slice(0,180)])
  if(r.log.length>120)r.log.shift()
  commit()
 }
 // Beginner help opens by itself on the first visit and remembers if it is open.
 let helpOpen=false
 const helpBox=lab=>`<details class="wkHelp" ${helpOpen?'open':''}><summary>${lab?'How this lab works':'New here? How practice labs work'}</summary>${!lab?btn('starter:A2','Open A2 · SPL-style search','next'):''}${practiceHelp(lab)}</details>`
 const summary=x=>x?.last!=null?x.last+'% · '+(x.due<=Date.now()?'Review due':'Last check'):x?'Resume':'Open'
 function home(){
  r=null;m=null
  const entries=[...catalog.values()],groups=[...new Set(entries.map(x=>x.group))]
  if(!group)group=groups[0]
  const rows=entries.sort((a,b)=>a.id.localeCompare(b.id)).map(x=>({...x,save:read(x.id)}))
  const due=rows.filter(x=>counted(x)&&x.save?.due<=Date.now())
  const list=group==='Review'?due:rows.filter(x=>x.group===group)
  panel.innerHTML=`<header><strong>Driftdeck / Practice labs</strong>${btn('files',privateRows?'Save private file':'Practice files')}${btn('exit','Close')}</header>
  <main>${warning()}<h1 tabindex="-1">${privateRows?'Private practice':'Practice labs'}</h1><p>Fictional data · Separate from course scores. Resume an attempt or start a fresh scenario.</p>${helpBox(false)}
  <nav>${[...groups,'Review'].map(x=>btn('group:'+x,groupName(x)+(x==='Review'?' · '+due.length:''),group===x?'on':'')).join('')}</nav>
  <div class="wkList">${list.map(x=>`<button data-job="open:${x.id}"><code>${x.id}</code><span>${esc(x.name)}${previewLabel(x)}</span><small>${x.preview?(x.save?'Resume':'Open'):summary(x.save)}</small></button>`).join('')||'<p>No reviews due. A missed check adds the activity here.</p>'}</div></main>`
 }
 function draw(top=false){
  if(!r){home();return}
  m=model(r)
  const hints=top?[]:Array.from(panel.querySelectorAll('article details[open] summary'),el=>el.textContent)
  const scroll=q('.wkScroll')?.scrollTop||0
  const x=catalog.get(r.id),prev=q('main')?.scrollTop||0
  const last=x.preview?'Practice only':r.last==null?'No checks yet':`First ${r.first}% · Latest ${r.last}%`
  panel.innerHTML=`<header>${btn('home','All labs')}<span>${groupName(x.group)} / ${x.id}</span><small id="wkSave" role="status">${status()}</small>${btn('exit','Close')}</header>
  <main>${warning()}<div class="wkLine"><h1 tabindex="-1">${esc(x.name)}${previewLabel(x)}</h1>${btn('mode',r.guided?'Guided':'Independent')}${btn('new','New attempt')}</div>
  <p>${esc(m.goal)}</p>${helpBox(true)}<div class="wkGrid"><article>${m.body}</article>
  <aside><h2>Case file · ${r.seed}</h2><p>${last}</p>
  ${r.guided&&m.tip?'<p>'+esc(m.tip)+'</p>':''}
  ${m.evidence?'<h3>Evidence</h3><p class="wkWrap">'+esc(m.evidence)+'</p>':''}
  ${context(r).area('memo','Case notes')}
  ${r.replay?.length?btn('replay:0','Review decisions'):''}
  <details ${r.showLog?'open':''} id="wkLog"><summary>Timeline · ${r.log.length}</summary>${r.log.slice().reverse().map(([at,t])=>'<p>'+new Date(at).toLocaleTimeString()+' · '+esc(t)+'</p>').join('')}</details>
  </aside></div></main><footer><div tabindex="-1" role="status" id="wkStatus">${esc(message||m.status||'')}</div>${m.checks?.length?btn('grade',m.submit||'Check result','next'):''}</footer>`
  if(hints.length&&/^C[12]0/.test(r.id))for(const el of panel.querySelectorAll('article details summary')){
   if(hints.includes(el.textContent))el.parentElement.open=true
  }
  q('main').scrollTop=top?0:prev
  if(!top&&q('.wkScroll'))q('.wkScroll').scrollTop=scroll
  if(top)q('h1').focus()
 }
 function go(id){
  group=catalog.get(id).group
  r=read(id)||fresh(id);message=''
  if(!r.log.length)record('Opened '+id)
  draw(true)
 }
 function grade(){
  const checks=m.checks,missed=checks.filter(x=>!x[0])
  r.last=Math.round((checks.length-missed.length)*100/checks.length)
  r.first??=r.last
  // Keep attempt feedback and exportable evidence, never schedule preview mastery.
  const preview=catalog.get(r.id).preview
  if(preview)delete r.due
  else r.due=Date.now()+(missed.length?0:7*86400000)
  r.evidence=m.evidence||'';r.checked=true
  const hint=r.guided?missed[0]?.[1]:'Review the evidence and retry.'
  if(missed.length)message=(preview?'':r.last+'% · ')+missed.length+' checks left. '+hint
  else if(preview)message=m.why||'All checks passed.'
  else message='Passed · '+(m.why||'All checks passed. Review again in seven days.')
  record(message);draw();q('#wkStatus').focus()
 }
 async function act(code){
  const [a,i,j]=code.split(':')
  if(a==='retrySave'){
   for(const row of pending.values())persist(row)
   refreshSave()
   if(!pending.size)q('h1')?.focus()
   return
  }
  if(a==='exit')return requestClose()
  if(a==='exitNow'){panel.close();return}
  if(a==='back')return draw()
  if(a==='replay'){
   const pos=Number(i),[at,title,saved]=r.replay[pos]
   const view=model({...r,v:JSON.parse(saved)})
   panel.innerHTML=`<header><strong>Decision history · ${pos+1} / ${r.replay.length}</strong>${btn('back','Return to attempt')}</header>
    <main><h1 tabindex="-1">${esc(title)}</h1><p>${new Date(at).toLocaleTimeString()} · Read-only · ${view.checks.filter(x=>x[0]).length} of ${view.checks.length} checks met</p>
    <nav>${pos?btn('replay:'+(pos-1),'Earlier'):''}${pos<r.replay.length-1?btn('replay:'+(pos+1),'Later'):''}</nav>
    <article><fieldset disabled>${view.body}</fieldset><p>${esc(view.evidence||'')}</p></article></main>`
   q('h1').focus()
   return
  }
  if(a==='files')return fileScreen()
  if(['seal','unlock','empty'].includes(a))return handleFile(a)
  if(a==='home'||a==='group'){if(i)group=i;home();q('h1').focus();return}
  if(a==='open'||a==='starter')return go(i)
  message=''
  if(a==='follow'||a==='confirmFollow'){
   const other=read(i)
   if(other&&other.seed!==r.seed&&a==='follow'){
    q('#wkStatus').innerHTML='Replace the other lab’s current notes and attempt? '+btn('confirmFollow:'+i,'Replace')+btn('stay','Cancel')
    q('[data-job=stay]').focus();return
   }
   if(other?.seed!==r.seed){
    const origin=r.id
    r={...fresh(i,r.seed),guided:r.guided,first:other?.first,last:other?.last,due:other?.due}
    record('Linked from '+origin)
   }
   return go(i)
  }
  if(a==='new'){
   q('#wkStatus').innerHTML='Replace this attempt and notes? '+(catalog.get(r.id).preview?'':'First and latest scores stay. ')+btn('replace','Replace')+btn('stay','Cancel')
   q('[data-job=stay]').focus();return
  }
  if(a==='replace'){
   const {first,last,due,guided}=r
   r={...fresh(r.id),first,last,due,guided}
   record('New scenario');return draw(true)
  }
  if(a==='grade'){
   m=model(r)
   if(m.beforeCheck){
    q('#wkStatus').textContent=m.beforeCheck
    q('#wkStatus').focus()
    return
   }
   return grade()
  }
  if(a==='mode')r.guided=!r.guided
  else if(a!=='stay'){
   const prior=r
   try{message=await m.action?.(a,i,j)||''}catch{message='Action unavailable. Check browser support and try again.'}
   if(prior!==r)return
  }
  if(!r)return
  record(message||code.replaceAll(':',' '));draw()
  if(a==='details'&&q('#wkRecord'))q('#wkRecord').focus()
  else if(a==='execute')q('[data-k=command]')?.focus()
  else{
   const target=Array.from(panel.querySelectorAll('[data-job]')).find(el=>el.dataset.job===code)
   if(target)target.focus({preventScroll:true})
   else if(/^C[12]0/.test(r.id))q('[data-k=fix], [data-job=verify], #wkStatus')?.focus()
  }
 }
 function launch(id){
  if(panel?.isConnected)return
  panel=document.createElement('dialog');panel.id='wk';panel.setAttribute('aria-label','Practice labs')
  document.body.append(panel)
  const owner=panel
  window.addEventListener('beforeunload',warnUnsaved)
  panel.oncancel=e=>{e.preventDefault();requestClose()}
  panel.addEventListener('close',()=>{
   owner.remove()
   if(owner!==panel)return
   window.removeEventListener('beforeunload',warnUnsaved)
   clearInterval(timer);r=null;m=null;privateRows=null;privateDirty=false;pending.clear()
  },{once:true})
  panel.onkeydown=e=>{
   e.stopPropagation()
   if(e.key==='Enter'&&e.target.matches('input[data-k]')&&m?.enter){e.preventDefault();act(m.enter)}
  }
  panel.onclick=e=>{
   const b=e.target.closest('[data-job]')
   if(b){const code=b.dataset.job;act(code);if(!b.isConnected&&panel.open&&document.activeElement===document.body)q('h1')?.focus()}
  }
  let from
  panel.ondragstart=e=>{if(!q('#wkSave')){e.preventDefault();return}from=e.target.closest('[data-place]')?.dataset.place}
  panel.ondragover=e=>{if(e.target.closest('[data-place]'))e.preventDefault()}
  panel.ondrop=e=>{
   e.preventDefault()
   const to=e.target.closest('[data-place]')?.dataset.place
   if(q('#wkSave')&&from!=null&&to!=null)act('move:'+from+':'+to)
   from=null
  }
  panel.oninput=e=>{
   const el=e.target,k=el.dataset.k
   if(!k)return
   if(k==='report'){
    r.v.review=false
    if(q('[data-k=review]'))q('[data-k=review]').checked=false
   }
   // Never carry proof of an earlier configuration into a new test.
   if(r.id==='C201'&&['driver','service'].includes(k))r.v.print=false
   if(['C101','C102','C104','C202'].includes(r.id)&&/^(f[0-9]+|dock|wifi|test)$/.test(k)){
    delete r.v.verified
    if(r.id==='C102'&&k!=='wifi')delete r.v.wired
    if(r.id==='C202'&&k!=='test')delete r.v.test
   }
   if(r.id==='C204'&&k.startsWith('plan')&&r.v.step>2)r.v.step=2
   r.v[k]=el.type==='checkbox'?el.checked:el.value
   commit()
   if(el.type==='range')el.parentNode.firstChild.textContent=el.parentNode.firstChild.textContent.split(' · ')[0]+' · '+el.value
  }
  panel.onchange=e=>{
   const el=e.target,k=el.dataset.k
   if(!k)return
   message=''
   record(el.parentElement.firstChild.textContent.slice(0,50)+' · '+(el.type==='checkbox'?(el.checked?'on':'off'):el.matches('textarea,input[type=text]')?'edited':el.value))
   // Text fields may lose focus to a button. Keep that button mounted.
   if(el.matches('textarea,input[type=text]')){m=model(r);return}
   draw();q('[data-k="'+k+'"]')?.focus({preventScroll:true})
  }
  panel.addEventListener('toggle',e=>{if(e.target.id==='wkLog'&&r)r.showLog=e.target.open;if(e.target.classList.contains('wkHelp'))helpOpen=e.target.open},true)
  helpOpen=!guideSeen('practice');markGuideSeen('practice')
  panel.showModal()
  if(id)go(id);else{home();q('h1').focus()}
  timer=setInterval(()=>{if(q('#wkSave')&&r&&m?.tick&&m.tick(panel))draw()},1000)
 }
 document.addEventListener('click',e=>{const el=e.target.closest('[data-studio]');if(el)launch(el.dataset.studio)})
 return {add,launch,catalog,context,read,model,fresh,pad,btn}
})()
const labLink=(id='',label='Practice labs')=>`<button type="button" class="secondary" data-studio="${id}">${label}${previewLabel(Studio.catalog.get(id))}</button>`
