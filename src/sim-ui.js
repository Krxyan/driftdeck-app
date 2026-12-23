// The shadow root isolates workspace tools from existing course styles.
const SignalDesk=(()=>{
 const W=SignalWorld,E=SignalEngine,db=SignalStore,R=SignalReport,esc=escapeText
 const toolIcons=['FileSearch','Network','SlidersHorizontal','ShieldCheck','SquareTerminal','FileText']
 let current=W.base
 const toolIcon=i=>(s.ops?OpsDesk.keyIcon:s.pay?PayDesk.keyIcon:s.mail?InvoiceDesk.keyIcon:toolIcons)[i]
 const tabs=['Activity','Pins','Notebook','Messages'],sideIcons=['Activity','Pin','NotebookPen','MessagesSquare']
 let root,host,box,dialog,origin,w,s,run,history=[],page='brief',mode='Guided',tick,ctx,sound=true,reduced=false,draftConfig,toastTimer,selectedIds=[],termPos=0,blocked=false
 const q=sel=>root?.querySelector(sel),all=sel=>[...root.querySelectorAll(sel)]
 const val=id=>root.getElementById(id)?.value||''
 const {icon,b,ib,press,dis,tag,opt,strOpt,title,meter}=SignalKit
 const tip=text=>{if(!root)return;const el=q('#notice');el.textContent=text;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,4000)}
 function setPref(){
  host.classList.toggle('still',reduced)
  try{localStorage.setItem('driftdeck.case.preferences',JSON.stringify({sound,reduced}))}catch{}
 }
 function tone(low=false){
  if(!sound||!window.AudioContext)return
  try{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   const o=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
   o.connect(gain).connect(ctx.destination);o.frequency.value=low?260:494
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.028,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+.13);o.start(t);o.stop(t+.15)
  }catch{}
 }
 const fmtTime=v=>[Math.floor(v/60),v%60].map(n=>String(n).padStart(2,'0')).join(':')
 function timer(){
  if(!host||!run||page!=='work'||s.closed)return
  const delta=run.deadline?Math.max(0,Math.ceil((run.deadline-Date.now())/1000)):0
  if(q('#examTime')){
   q('#examTime').textContent=fmtTime(delta)
   timeCue(run,delta,'Investigation exam',text=>q('#caseClockStatus').textContent=text)
  }
  if(run.deadline&&delta===0){flushDrafts();dialog.close();step('timeout');page='debrief';draw(true)}
 }
 let pendingWrites=0,editing=false
 function status(){
  if(!host)return
  const el=q('#save')
  if(el)el.textContent=db.error?'Temporary':editing||pendingWrites?'Saving…':'Saved locally'
  if(db.error){const warn=q('#warning');warn.hidden=false;warn.textContent=db.error}
 }
 function write(prior){
  pendingWrites++
  status()
  db.save(run,prior,()=>{pendingWrites--;status()})
 }
 // Closing or refreshing can interrupt an asynchronous IndexedDB write.
 function warnUnsaved(e){
  flushDrafts()
  if(pendingWrites||(db.error&&page!=='brief')){e.preventDefault();e.returnValue=true}
 }
 function step(type,data={}){
  const prior=run.head,view=E.apply(run,w,s,type,data)
  if(view.responses.length||view.mentor){tone(!!view.error);if(s.side!==0&&!['pin','unpin','send'].includes(type))tip(view.responses.at(-1)||view.mentor)}
  if(['test','config','rollback','undo'].includes(type)||view.responses.some(m=>m.startsWith('Endpoint feed missing')))draftConfig=null
  write(prior)
  return view
 }
 function start(){
  let seed=crypto.getRandomValues(new Uint32Array(1))[0]
  if(seed===run?.seed)seed=(seed+1)>>>0
  w=W.definition(current).generate(seed);run=E.make(mode,seed,Date.now(),current);s=E.blank(w);page='work';draftConfig=null;selectedIds=[]
  step('start');draw(true);tone()
 }
 async function load(id,head){
  try{
   const stored=await db.load(id)
   if(!stored||stored.version!==1||stored.template!==current||!W.modes[stored.mode])throw Error()
   const data=W.definition(stored.template).generate(stored.seed),state=E.replay(stored,data,head||stored.head)
   run=stored;w=data;s=state;mode=stored.mode;page=s.closed?'debrief':'work';draftConfig=null;selectedIds=[]
   draw(true);timer()
  }catch{tip('Could not open this record. The stored copy is unchanged.')}
 }
 function nav(){
  const work=page==='work'
  return `<div class="bar"><div class="flex">
  ${ib('leave','ArrowLeft',work?'Save and leave':'Return to Driftdeck')}
  <div class="brand">${icon('Radar',21)}<span>${work||page==='debrief'?w.tag:'Driftdeck'}</span></div>
  <span class="sep"></span><b class="caseTitle">${work?w.title+' · Simulation':page==='debrief'?'Case debrief':'Investigation lab'}</b>${work?'<span class="small">'+(run.deadline?'Exam · <b id="examTime" role="timer" aria-label="Case time remaining">—</b>':mode)+'</span><span id="save" class="small">Saved locally</span>':tag('Simulation')}</div>
  <div class="flex controls">${work?b('tour',icon('CircleHelp')+'<span>'+(guideSeen('case')?'Guide':'<span class="tourIntro">New here? </span>Guide')+'</span>',guideSeen('case')?'quiet':'quiet tourNew','aria-label="Guide: How this case works" title="How this case works"')+b('palette',icon('Search')+'<span>Tools</span> <kbd>Ctrl K</kbd>','quiet','aria-label="Tools"')+b('undo',icon('Undo2')+'<span>Undo</span>','quiet',dis(!s.undo.length)+' aria-label="Undo" title="Undo latest reversible edit"')+(['Standard','Guided'].includes(mode)?b('hint',icon('Lightbulb')+'<span>Hint '+s.hints.length+'/3</span>','quiet','aria-label="Hints"'):''):''}
  ${ib('sound',sound?'AudioLines':'Bell',sound?'Sound on · mute':'Sound off · enable',sound?'':'muted')}
  ${ib('shortcuts','Keyboard','Shortcuts and motion settings')}<span class="ddScreen">${screens45()}</span></div></div>`
 }
 async function clearPreview(){
  const template=current,snapshot=await db.snapshot()
  const records=snapshot.attempts.filter(r=>r.template===template)
  if(!records.length||template!==current||page!=='brief'||!host)return
  pop('Delete saved history?',`<p>Delete all ${records.length} attempts for <strong>${esc(W.definition(template).title)}</strong>, including drafts, branches and first scores? This cannot be undone. Other cases and courses stay unchanged.</p>
   <p>Save an encrypted backup first if you want to recover these attempts.</p>
   <div class="row">${b('dismiss','Cancel','primary')}${b('deleteHistory','Delete these attempts','quiet')}</div>`)
  q('[data-do="dismiss"].primary').focus()
  const control=q('[data-do="deleteHistory"]')
  control.onclick=async event=>{
   event.stopPropagation()
   control.disabled=true
   try{
    await db.removeCase(template,records)
    history=await db.history()
    dialog.close();draw(true);tip('Case history deleted.')
   }catch{dialog.close();tip('Could not delete. Check for changes and preview again.')}
  }
 }
 function recoveryForm(importing){
  if(!globalThis.crypto?.subtle||db.error)return pop('Backup unavailable','<p>Open Driftdeck in a browser with secure storage and Web Crypto enabled.</p>')
  const title=importing?'Restore investigations':'Back up investigations'
  const password='<label>Backup passphrase<input type="password" id="backupPass" autocomplete="off" maxlength="256"></label>'
  const intro=importing?
   '<p>Choose an encrypted Driftdeck investigation backup. Course backups and event logs cannot restore investigations.</p><label>Backup file<input type="file" accept=".json" id="caseFile"></label>':
   '<p>Protect all saved attempts, scores, evidence, messages and drafts. Course progress is saved separately.</p><p>Use a unique passphrase of at least 12 characters. Keep it somewhere safe. Driftdeck cannot recover it.</p>'
  pop(title,'<div class="stack">'+intro+password+(importing?'':'<label>Confirm passphrase<input type="password" id="repeatPass" autocomplete="off" maxlength="256"></label>')+
   (importing?'':'<label><input id="caseOnly" type="checkbox"> Only '+esc(W.definition(current).title)+' · use for large histories</label>')+
   '<div id="backupStatus"  role="status" aria-live="polite"></div><div class="row">'+b('dismiss','Cancel','quiet')+
   b('archive',importing?'Preview restore':'Save encrypted backup','primary')+'</div></div>')
  const panel=dialog,button=q('[data-do="archive"]'),feedback=q('#backupStatus')
  button.onclick=async event=>{
   event.stopPropagation()
   const pass=val('backupPass'),file=q('#caseFile')?.files[0]
   if(importing&&(!file||file.size>SignalBackup.limit)){
    feedback.textContent='Choose a JSON file up to 16 MiB.';return
   }
   if(pass.length<12||(!importing&&pass!==val('repeatPass'))){
    feedback.textContent=importing?'Enter your backup passphrase.':'Enter at least 12 characters and match both entries.';return
   }
   button.disabled=true
   feedback.textContent=importing?'Checking history…':'Preparing backup…'
   const active=()=>panel.open&&panel.contains(button)
   try{
    if(importing){
     const archive=await SignalBackup.open(file,pass)
     const count=await db.preview(archive)
     if(active())confirmRecovery(archive,count)
    }else{
     const partial=q('#caseOnly').checked,template=current
     const snapshot=await db.snapshot()
     if(partial){
      snapshot.attempts=snapshot.attempts.filter(r=>r.template===template)
      if(!snapshot.attempts.length){feedback.textContent='No saved attempts for this case.';return}
      for(const key of ['first','latest'])snapshot[key]=snapshot[key].filter(rec=>snapshot.attempts.some(r=>r.id===rec.run))
     }
     const file=await SignalBackup.seal(snapshot,pass)
     if(!active())return
     download('Driftdeck-investigation-backup.json',file)
     panel.close()
     tip('Backup requested. Check that the file was saved.')
    }
   }catch(error){
    feedback.textContent=error?.message==='conflict'?'A saved attempt differs from this copy. Restore in a separate browser profile.':
     importing?'Cannot open this backup. Check the file and passphrase. No changes made.':
     'Could not back up this history. Keep this profile and check the size and storage limits in the recovery guide.'
   }finally{button.disabled=false}
  }
 }
 function confirmRecovery(archive,count){
  const runs=[...archive.runs.values()],templates=new Set(runs.map(r=>r.template))
  pop('Preview restore','<p>'+runs.length+' saved attempts across '+templates.size+' investigations. '+runs.filter(r=>r.receipts.length).length+' have scored submissions.</p>'+
   '<p><strong>'+count+' to add</strong> · '+(runs.length-count)+' identical copies skipped</p>'+
   '<p>Only restore your own backups. Existing attempts, first and latest scores and course profiles stay unchanged. Restored exams keep their original deadlines.</p>'+
   '<div id="backupStatus" role="status"></div><div class="row">'+b('dismiss','Cancel','quiet')+
   b('importCases','Restore investigations','primary',dis(!count))+'</div>')
  const button=q('[data-do="importCases"]'),panel=dialog,feedback=q('#backupStatus')
  button.focus()
  button.onclick=async event=>{
   event.stopPropagation()
   for(const control of panel.querySelectorAll('button'))control.disabled=true
   panel.oncancel=e=>e.preventDefault()
   feedback.textContent='Restoring…'
   try{
    await db.restore(archive,count)
    history=await db.history()
    panel.close();draw(true);tip('Restored '+count+' saved attempts.')
   }catch(error){
    feedback.textContent=error?.message==='conflict'?'History changed. Cancel and preview again.':'Restore failed. Check available storage and preview again.'
    for(const control of panel.querySelectorAll('button'))control.disabled=false
   }finally{panel.oncancel=null}
  }
 }
 function brief(){
  const entry=W.definition(current),previous=history.filter(h=>(h.template||W.base)===current)
  const draft=previous.find(h=>!h.closed)
  const resume=draft?b('resume:'+draft.id,'Resume '+esc(draft.mode)+' case','primary'):''
  const intro=mode==='Guided'?'Read the request, then open Guide for a walkthrough. Hint gives up to three clues.':W.modes[mode]
  return `<div class="scroll"><div class="brief">
   <div class="row spread"><span class="eyebrow">${icon('Ticket',18)} ${W.company.name} &nbsp;/&nbsp; Duty desk</span>${tag('Fictional case')}</div>
   <div class="caseChoice" role="group" aria-label="Choose investigation">${W.catalog().map((item,i)=>b('case:'+item.id,'<span>'+item.title+'</span><small>'+((h)=>h?(h.closed?h.points+'/100':'In progress'):'')(history.find(h=>(h.template||W.base)===item.id))+'</small>',item.id===current?'active':'',press(item.id===current))).join('')}</div>
   <h1 tabindex="-1">${entry.title}</h1>
   <div class="letter"><div class="avatar">MV</div><div><b>${W.company.lead}</b> <span class="small"> · Duty lead</span>
   <p>${entry.briefing}</p></div></div>
   <fieldset class="modes"><legend>Practice mode for a new case</legend><div class="modeChoices">${Object.keys(W.modes).map(k=>b('mode:'+k,k,k===mode?'picked':'',press(k===mode))).join('')}</div><p id="modeCopy" role="status">${intro}</p></fieldset>
   <div class="row spread">${resume||'<span class="small">New data each run · Saved on this device</span>'}${b('start',(draft?'Start new case':'Open case')+' '+icon('ArrowRight'),draft?'subtle':'primary')}</div>
   <div class="row caseBackups">${b('backupCases','Back up investigations','text',dis(!history.length))}${b('recoverCases','Restore investigations','text')}</div>
   ${previous.length?'<div class="prior"><div class="row spread"><h2>Case history</h2>'+b('clearPreview','Delete history…','text')+'</div>'+previous.map(h=>b('load:'+h.id,`<span><code>${esc(h.tag)}</code> &nbsp; ${esc(h.mode)} <span class="small">${new Date(h.start).toLocaleDateString()}</span></span><span>${h.closed?h.points+'/100 · Debrief':'Resume'} ${icon('ArrowRight')}</span>`,'previous')).join('')+'</div>':''}
   </div></div>`
 }
 function work(){
  return `<h1 class="sr" tabindex="-1">${w.title} investigation</h1>
  <div class="metrics">${s.ops?OpsDesk.badge(w,s):s.pay?PayDesk.badge(w,s):s.mail?InvoiceDesk.metrics(w,s):meter('Radar','Attacker',s.tip?'Secondary activity · '+s.progress+'/3':E.contained(w,s)?'Restricted · '+s.progress+'/3':E.consequences[s.progress]+' · '+s.progress+'/3',s.progress>0)}
  ${meter('Activity','Impact',s.loss+' staff-min',s.loss>0)}
  ${meter('ShieldCheck','Integrity',s.integrity+'%',s.damage)}
  ${meter('Clock3','Simulated',fmtTime(s.sim))}
  ${s.ops?b('tool:3',icon('ShieldCheck')+'Validation'):s.pay?b('tool:3',icon('ShieldCheck')+(s.pay.checked?'Reconciled':'Batch status')):s.mail?b('tool:1',icon('Route')+(s.proxy?'Web history ready':'Web history pending'),'','title="Message trace"'):b('tool:2',icon('Radio')+(s.verified?'Feed verified':s.fault?E.good(s)?'Unverified':'Feed missing':'Feeds online'),s.fault&&!s.verified?'warn':'','title="Collector"')}</div>
  <div class="splitDesk">
  <section class="toolbox"><nav class="toolTabs" aria-label="Tools">${w.tools.map((name,i)=>b('tool:'+i,icon(toolIcon(i))+name,s.tool===i?'active':'',press(s.tool===i))).join('')}</nav>
  <div id="pane" class="pane scroller">${(s.ops?[opsPanel,opsPanel,evidence,opsPanel,terminal,report]:s.pay?[payPanel,payPanel,evidence,payPanel,terminal,report]:s.mail?[()=>InvoiceDesk.mailbox(w,s,badgePin,guidance),()=>InvoiceDesk.trace(w,s,badgePin,guidance),evidence,()=>InvoiceDesk.response(w,s,guidance),terminal,report]:[evidence,network,collector,response,terminal,report])[s.tool]()}</div></section>
  <aside id="dock" class="dock" aria-label="Case file"><div class="dockTitle"><b>Case file</b>${b('ticket',w.tag+' '+icon('ExternalLink',13),'text')}</div>
  <nav class="dockTabs" aria-label="Case file panels">${tabs.map((name,i)=>b('side:'+i,icon(sideIcons[i],15)+(i===1?' '+s.pins.length:'')+'<span>'+name+'</span>',s.side===i?'active':'',press(s.side===i)+' title="'+name+'" aria-label="'+name+'"')).join('')}</nav>
  <div class="scroller sideContent" id="side">${[activity,pins,notebook,messages][s.side]()}</div>
  <div id="drop">${icon('Pin',15)}<span>Drop evidence here</span>${b('pinmenu','Pin record '+icon('Plus',14),'text')}</div>
  </aside></div>`
 }
 const pinned=id=>s.pins.some(p=>p.id===id)
 const badgePin=id=>b('pin:'+id,icon(pinned(id)?'Check':'Pin',15)+(pinned(id)?'Pinned':'Pin'),pinned(id)?'text':'subtle','aria-label="Pin '+id+'"')
 const guidance=txt=>mode==='Guided'?`<div class="guide">${icon('Lightbulb')}<span>${txt}</span></div>`:''

 function opsPanel(){return OpsDesk.panel(w,s,badgePin,guidance)}
 function payPanel(){return PayDesk.panel(w,s,badgePin,guidance)}
 function evidence(){
  const sources=['All',...new Set(E.visible(w,s).map(r=>r.source))],items=E.search(w,s)
  const pick=E.row(w,s,s.selected),split=E.row(w,s,s.split)
  return `<div class="evidence">
   <div class="toolHead"><div><h2>Evidence locker</h2><p class="small">${items.length} records · Event time in UTC</p></div>
   <div class="flex">${s.ops?OpsDesk.request(w,s):s.pay?b('tool:1','Staff directory','subtle'):s.mail?InvoiceDesk.proxy(s):`${b('callback',s.callback?'Callback received':'Directory callback · 65s','subtle',dis(s.callback))}${b('packet',s.packet?'Capture received':'Request capture · 95s','subtle',dis(s.packet))}`}</div></div>
   ${guidance('Compare independent sources. Open a record to inspect its original fields.')}
   <div class="filters"><label class="query">${icon('Search')}<input id="query" type="search" value="${esc(s.query)}" placeholder="Filter records, hosts, ${s.pay?'changes':s.mail?'messages':'sessions'}…" aria-label="Filter records">${b('search','Search','text')}</label><select id="source" aria-label="Evidence source">${strOpt(sources,s.source)}</select>${b('reset','Clear','text')}</div>
   ${SignalKit.logTable(w,s,items,mode,pinned)}
   <div class="inspect ${split&&pick&&s.split!==s.selected?'double':''}">${pick?artifact(pick):!split?'<div class="idle">'+icon('FileSearch',22)+' Select a record to inspect its source.</div>':''}${split&&s.split!==s.selected?artifact(split,true):''}</div>
   </div>`
 }
 function artifact(r,right=false){
  return `${SignalKit.record(r,w,right,badgePin,R)}`
 }
 function network(truth=false){return SignalKit.network(w,s,truth)}
 function collector(){
  const cfg=draftConfig||s.config
  const changes=s.changes.map(c=>`<div class="listRow"><span><b>${w.stamp(c.sim)} &nbsp; ${c.method}</b><br>${c.after.map((v,i)=>v!==c.before[i]?['Input','Route','Identity'][i]+' → '+W.configOptions[i][v]:'').filter(Boolean).join(' · ')}</span>${b('rollback:'+c.id,'Roll back · 16s','subtle',dis(c.before.every((v,i)=>s.config[i]===v)))}</div>`).reverse().join('')
  return `<div class="pad">${title('Aster Relay','edge-01 · Endpoint and identity streams')}
  <div class="pipeline">${['Endpoint input','Destination','Identity input'].map((n,i)=>'<div>'+icon(['Radio','Route','Fingerprint'][i],20)+'<span>'+n+'</span><b class="'+(s.config[i]?'attention':'')+'">'+W.configOptions[i][s.config[i]]+'</b></div>').join('')}</div>
  ${guidance('The approved baseline is in the locker. Test a single change in isolation.')}
  <div class="row">${b('diagnose','Diagnostics · 15s','subtle')}${b('test','Send test event · 25s','subtle')}${b('view:'+w.byKey.l,'Baseline','text')}${s.fault?b('view:'+w.byKey.h,'Change record','text'):''}</div>
  ${s.probe?'<p class="inset">'+s.probe+'</p>':''}
  <hr><h3>Connector settings</h3>
  <div class="cfg">${W.configOptions.map((arr,i)=>'<label>'+['Endpoint input','Destination','Identity input'][i]+'<select '+dis(!s.fault)+' data-cfg="'+i+'">'+opt(arr,cfg[i])+'</select></label>').join('')}</div>
  <div class="row spread"><span class="small">${s.fault?'Previous revisions can be restored.':'Read only while the approved revision is live.'}</span>${b('config','Apply changes · 22s','primary',dis(!s.fault))}</div>
  <div class="pair">${draft('plan','Change plan')}${draft('fix','Verification note')}</div>
  <hr><h3>Change log</h3>${changes||'<p>No local changes.</p>'}</div>`
 }
 function response(){
  return `<div class="pad">${title('Incident response','Linden Transit · '+w.user+' · Dispatch operations')}
  <div class="pair"><div class="inset"><h3>Requests</h3><p>Callback through the staff directory. Network captures need duty lead approval.</p>
  <div class="row">${b('callback',s.callback?'Callback received':'Callback · 65s','subtle',dis(s.callback))}${b('packet',s.packet?'Capture delivered':'Capture · 95s','subtle',dis(s.packet))}${b('side:3','Messages','text')}</div></div>
  <div class="inset"><h3>Disposition</h3><p>${s.escalated?'Duty lead notified.':'Ticket open · Duty lead assigned.'}</p><div class="row">${b('close','Close as routine · 22s','subtle')}${b('wait','Wait 1 min','text')}</div></div></div>
  <h3>Session controls</h3>${w.sessions.map(code=>`<div class="listRow"><span><code>${code}</code> · ${w.user}</span>${b('revoke:'+code,s.revoked.includes(code)?'Reinstate session':'Suspend · 15s','subtle')}</div>`).join('')}
  <hr><h3>Network restrictions</h3>${w.hosts.map((h,i)=>`<div class="listRow"><span><code>${h.name}</code> · ${h.type}</span>${b('contain:'+i,s.isolated.includes(i)?'Restore access':'Isolate · 17s','subtle')}</div>`).join('')}
  <hr><div class="row spread"><span>Sensor maintenance · clears volatile cache</span>${b('confirmRebuild',s.damage?'Cache overwritten':'Rebuild cache…','subtle',dis(s.damage))}</div></div>`
 }
 function terminal(){
  return `${SignalKit.console(s)}`
 }
 function draft(key,label,report=false){
  return `<label>${label}<textarea id="${key}" data-note="${report?'report':'draft'}" maxlength="2400" rows="3">${esc((report?s.report:s.draft)[key]||'')}</textarea></label>`
 }
 function activity(){
  return `<div class="row spread"><h3>Consequence feed</h3>${b('wait','Wait 1 min','text')}</div>
  <p class="small">Time advances with case actions.</p>${s.feed.slice().reverse().map(e=>`${SignalKit.feed(e,w,mode)}`).join('')}
  <div class="inset"><b>${w.company.lead}</b><p>${w.brief}</p></div>`
 }
 function pins(){
  return `<h3>Evidence board · ${s.pins.length}</h3>${s.pins.length?s.pins.map(p=>`${SignalKit.pin(p,w)}`).join(''):'<p>Pin a source with its pin button or drag a record here. Captures stay with this case.</p>'}`
 }
 function links(report){
  const ids=report?s.report.cite:selectedIds
  return `<fieldset class="references"><legend>${report?'Conclusion citations':'Linked evidence'}</legend>${s.pins.map(p=>`<label><input type="checkbox" data-link="${report?'report':'note'}" value="${p.id}" ${ids.includes(p.id)?'checked':''}>${p.id} · ${w.byId[p.id].summary}</label>`).join('')||'<p class="small">Your board is empty.</p>'}${b('pinmenu','Pin a source','text')}</fieldset>`
 }
 function notebook(){
  return `<h3>Investigation notebook</h3>${draft('note','Hypothesis')}${links(false)}
  <label>Confidence<select id="level">${opt(E.confidence,s.draft.level||0)}</select></label>${b('claim','Record hypothesis','primary')}
  ${s.claims.slice().reverse().map(c=>`<article class="inset"><b>#${c.id} · ${w.stamp(c.sim)}</b><p>${esc(c.text)}</p>${c.ids.map(id=>b('view:'+id,id,'text')).join('')}
   <label>Confidence<select data-level="${c.id}">${opt(E.confidence,c.level)}</select></label></article>`).join('')}`
 }
 function messages(){
  return `<h3>Case messages</h3>${s.pay?'<p>Selected change · '+Benefits.current(w,s).code+'</p>':''}<p class="small">All recipients are simulated.</p><div class="conversation">${s.chats.map(m=>`<article class="bubble ${m.own?'mine':''}"><b>${m.own?'You → ':''}${esc(m.who)}</b><time>${w.stamp(m.at)}</time><p>${esc(m.text)}</p></article>`).join('')}</div>
  <label>Recipient<select id="to">${opt(s.ops?Operations.audiences:s.pay?Benefits.audiences:s.mail?InvoiceCase.audiences:E.audiences,s.draft.to||0)}</select></label>
  <label>Message type<select id="intent">${opt(s.ops?Operations.intents:s.pay?Benefits.intents:s.mail?InvoiceCase.intents:E.intents,s.draft.intent||0)}</select></label>
  ${draft('chat','Message')}${b('send','Send · 18s '+icon('Send'),'primary')}`
 }
 function exportsRow(log=false){return `<div class="row">${b('export:pdf',icon('Download')+' PDF','subtle')}${b('export:md',icon('Download')+' Markdown','subtle')}${log?b('export:json',icon('Download')+' Event log','subtle'):''}</div>`}
 function report(){
  const r=s.report
  const field=(key,label,choices,strings=false)=>`<label>${label}<select data-r="${key}" id="r-${key}">${strings?'<option value="">Choose…</option>'+strOpt(choices,r[key]):opt(choices,r[key])}</select></label>`
  return `<div class="pad builder"><div class="row spread"><h2>Report builder</h2>${exportsRow()}</div>
  <p>Fictional simulation · Include only case information. ${r.template===5?'Executive exports omit the technical appendix. Review the narrative for identifiers.':'The appendix uses your pins, hypotheses, changes and actions.'}</p>
  <div class="pair">${field('template','Document',W.templates)}${field('verdict','Finding',s.ops?w.model.verdicts:s.pay?Benefits.verdicts:s.mail?InvoiceCase.verdicts:E.choices)}</div>
  ${s.ops?field('host',({decoy:'Source',night:'Session',feed:'Feed',access:'Affected role',scan:'Approved opening time',agent:'Record'})[w.model.family],w.model.choices,true):s.pay?PayDesk.fields(w,s,field):s.mail?InvoiceDesk.reportFields(w,s,field):`<div class="cfg">${field('host','Asset',w.hosts.map(h=>h.name),true)}${field('session','Session',w.sessions,true)}
  <label>Accepted at · UTC<input id="time" data-note="report" maxlength="12" placeholder="hh:mm:ss" value="${esc(r.time)}"></label></div>
  ${field('cause','Monitoring cause',E.labelCause)}`}
  ${draft('conclusion',R.fields[r.template][0],true)}${links(true)}
  <div class="pair">${draft('impact',R.fields[r.template][1],true)}${draft('advice',R.fields[r.template][2],true)}</div>
  <div class="row spread">${b('preview','Preview full report','subtle')}${b('finish','Submit for debrief '+icon('ArrowRight'),'primary')}</div></div>`
 }
 const rewind=id=>mode!=='Exam'&&id>1?b('rewind:'+id,icon('History',14)+' Replay from here','text'):''
 function point(event){
  const live=E.replay(run,w,event.id)
  return `<div class="row spread"><b>#${event.id} · ${w.stamp(event.sim)} UTC · ${esc(event.desc)}</b>${rewind(event.id)}</div><p>${esc(event.responses.join(' ')||event.observed||'No change to operating conditions.')}</p><p>${esc(event.hidden)}</p><div class="row"><span>${live.ops?'Changes · '+live.ops.changes.length:live.pay?(live.pay.sent?'Dispatched':'Batch open'):'Attacker '+live.progress+'/3'}</span><span>Impact ${live.loss} staff-min</span><span>Integrity ${live.integrity}%</span><span>${live.pins.length} pinned</span></div>`
 }
 function debrief(){
  const g=E.grade(w,s),record=run.receipts.find(a=>a.head===s.closedAt),branch=record?.branch||0
  const hints=s.hints.map(x=>['Nudge','Question','Reveal'][x.tier]).join(', ')||'None'
  const replay=s.events.map(e=>`${SignalKit.replayRow(e,w,rewind)}`).join('')
  return `<div class="scroll"><div class="debrief">
   <div class="row spread"><span>${mode} · ${branch?'Replay '+branch:'Original branch'} · ${fmtTime(s.sim)} simulated</span>${b('retry','Retry with a new scenario '+icon('RefreshCw'),'primary')}</div>
   <div class="scoreLine"><div><h1 tabindex="-1">${w.title}</h1><p>${s.events.at(-1).type==='timeout'?'Exam time elapsed. ':''}${s.ops?(Operations.pass(s.ops.verified)?'Active settings verified.':'Live check outstanding.'):s.pay?(Benefits.exposed(w,s)?'Disputed instruction unprotected.':'Disputed instruction held.'):s.mail?InvoiceDesk.outcome(w,s):`${s.tip?'Additional session activity requires follow-up.':E.contained(w,s)?'Source restricted.':'Source still available.'} ${s.verified?'Delivery verified.':'Delivery unverified.'}`} ${s.loss} staff-min of disruption.</p></div><div class="total">${g.total}<span>/100</span></div></div>
   <div class="summary">${[['First submission',db.firstFor(run.template)?.score.total??run.receipts[0].score.total],['Hints on this branch',hints],['Latest submission',db.latestFor(run.template)?.score.total??g.total],['Evidence integrity',s.integrity+'%']].map(([a,v])=>'<div><small>'+a+'</small><b>'+v+'</b></div>').join('')}</div>
   <h2>Outcome review</h2>${b('secondLook','Review a different outcome'+previewLabel(Studio.catalog.get('R'+Studio.pad(W.catalog().findIndex(x=>x.id===current)+1))),'subtle')}<p>Open a score for its rubric. Writing checks use linked sources, structured facts and basic wording checks. A person should review reasoning and clarity.</p>
   <div class="scores">${g.checks.map((items,i)=>`<details><summary>${E.dims[i]} · ${g.scores[i]}/25</summary>${items.map(c=>'<p><b>'+(c.pass?'5':'0')+'/5 · '+c.label+'</b> '+esc(c.reason)+'</p>').join('')}</details>`).join('')}</div>
   <div class="row">${w.objectives.map((c,i)=>b('card:'+i,'<code>'+c[0]+'</code> '+c[1]+(g.scores[i]<25?' · Review':''),'subtle')).join('')}</div>
   ${g.flags.map(t=>'<p class="attention">'+esc(t)+'</p>').join('')}
   ${s.ops?OpsDesk.truth(w,s):s.pay?PayDesk.truth(w,s):s.mail?InvoiceDesk.truth(w,s):`<div class="inset"><h3>What happened</h3><p>${w.stamp(w.truth.time)} UTC · ${w.session} signed in on ${w.truth.host}. The account owner denied that session. A ${w.asset} export followed at ${w.stamp(-80)}. The records do not prove that the transfer carried this file.</p><p>Vendor sync · ${E.labelCause[w.truth.fail+1]}. ${s.tip?'A disclosure alerted another session.':''}</p></div>
   <details class="pathReview"><summary>View confirmed session path</summary>${network(true)}</details>`}
   <h2>Decision review</h2>
   ${s.mistakes.map(m=>`<div class="listRow"><span><b>#${m.id} · ${m.category}</b><br>${esc(m.note)}</span>${rewind(m.id)}</div>`).join('')||'<p>No categorized mistakes on this branch.</p>'}
   <div class="row spread">${b('preview','View report','subtle')}${exportsRow(true)}</div>
   <hr><div class="row spread"><h2>Case replay</h2>${run.receipts.length>1?'<label>Submitted branch<select id="branch">'+run.receipts.map(a=>'<option value="'+a.head+'" '+(a.head===s.closedAt?'selected':'')+'>Branch '+a.branch+' · '+a.score.total+'/100</option>').join('')+'</select></label>':''}</div>
   <p>Replaying starts a separate branch just before that event. The original remains saved. Exam submissions are read only.</p>
   <div class="scrub"><label>Decision point<input id="scrub" type="range" min="1" max="${s.events.length}" value="${s.events.length}"></label><div id="point">${point(s.events.at(-1))}</div></div>
   <div class="moment legend"><b>UTC</b><b>What you saw and did</b><b>What happened</b></div>${replay}</div></div>`
 }
 function pop(label,body){
  dialog.innerHTML=`<div class="row spread"><h2 id="dlgName">${label}</h2>${ib('dismiss','X','Close dialog')}</div>${body}`
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  dialog.querySelector('input')?.focus()
 }
 function preview(){
  pop(W.templates[s.report.template],'<p>Fictional training simulation · Exports include the evidence register and case timeline. Event logs also include draft history.</p>'+exportsRow()+R.blocks(w,s,run).map(v=>v.kind==='image'?'<img alt="Captured evidence screen" src="'+R.capture(v.extra).toDataURL()+'">':v.kind==='h'||v.kind==='title'?'<h3>'+esc(v.text)+'</h3>':v.kind==='log'?'<pre>'+esc(v.text)+'</pre>':'<p>'+esc(v.text)+'</p>').join(''))
 }
 function draw(reset=false){
  if(reset){clearTimeout(toastTimer);q("#notice").hidden=true}
  const act=root.activeElement,was=act?.dataset.do,sel=act?.id,scrolls={}
  for(const el of all('.scroller[id],.scroll'))scrolls[el.id]=[el.scrollTop,el.scrollLeft]
  box.className=page
  box.innerHTML=nav()+(page==='brief'?brief():page==='work'?work():debrief())
  if(!reset){
   for(const el of all('.scroller[id],.scroll')){
    const pos=scrolls[el.id]
    if(pos)el.scrollTo(pos[1],pos[0])
   }
   const match=was?all('button[data-do]').find(n=>n.dataset.do===was):sel?root.getElementById(sel):null
   match?.focus({preventScroll:true})
  }else q('h1')?.focus({preventScroll:true})
  if(q('#history'))q('#history').scrollTop=q('#history').scrollHeight
  if(q('#signalLive'))q('#signalLive').textContent=page==='work'?(s.feed.at(-1)?.responses.join(' ')||''):''
  status()
 }
 let delayed
 function flushDrafts(){
  clearTimeout(delayed);editing=false
  if(page!=='work'||!host||s?.closed)return
  for(const el of all('[data-note]')){
   const type=el.dataset.note,key=el.id,value=el.value
   if((s[type][key]||'')!==value)step(type,{key,value,typing:true})
  }
  status()
 }
 function shortcut(){
  pop('Keyboard shortcuts','<div class="keys">'+[['Ctrl K','Jump to a tool or case panel'],['Ctrl Z','Undo latest reversible case edit'],['P','Pin the inspected record'],['?','Open this panel'],['Tab / Enter','Navigate and activate'],['↑ / ↓','Recall console commands'],['Esc','Close dialog'],['F11','Toggle full screen']].map(([a,t])=>'<div class="listRow"><kbd>'+a+'</kbd><span>'+t+'</span></div>').join('')+'</div><p>Pin buttons and the case file picker are keyboard alternatives to dragging. Undo preserves time, business impact and overwritten evidence.</p><div class="row">'+b('motion','Reduced motion · '+(reduced?'On':'Off'),'subtle')+b('sound','Sound · '+(sound?'On':'Off'),'subtle')+'</div>')
 }
 function palette(){
  pop('Jump to a tool','<input id="jump" type="search" aria-label="Filter tools" placeholder="Find tools and panels"><div class="stack">'+w.tools.map((v,i)=>b('tool:'+i,icon(toolIcon(i))+v,'jump')).join('')+tabs.map((v,i)=>b('side:'+i,icon(sideIcons[i])+v,'jump')).join('')+'</div>')
 }
 function goTool(n){
  step('tool',{n});draw();q('#pane').scrollTop=0
  if(n===4){q('#command').focus();termPos=s.history.length}
  else q('.toolTabs .active')?.focus()
 }
 function showSide(n){
  step('side',{n});draw();q('#side').scrollTop=n===3?q('#side').scrollHeight:0
  q('.dockTabs .active')?.focus()
 }
 function doCmd(){
  const text=val('command').trim();if(!text)return
  const {output,action}=E.terminal(w,s,text)
  step('command',{text,output})
  if(action)step(...action)
  termPos=s.history.length;draw();q('#command').focus()
 }

 async function action(code){
  const [a,arg]=code.split(':'),n=Number(arg)
  flushDrafts()
  if(page==='work'&&run.deadline&&Date.now()>=run.deadline){timer();return}
  if(dialog.open&&!['sound','motion','export','cardback'].includes(a))dialog.close()
  switch(a){
   case 'clearPreview':return clearPreview()
   case 'backupCases':return recoveryForm(false)
   case 'recoverCases':return recoveryForm(true)
   case 'dismiss':return
   case 'leave':case 'leaveUnsaved':return leave(a==='leaveUnsaved')
   case 'case':current=W.definition(arg).id;draw();q('h1')?.scrollIntoView({block:matchMedia('(max-width:900px)').matches?'start':'nearest'});return
   case 'mode':mode=arg;draw();return
   case 'start':return start()
   case 'resume':case 'load':return load(arg)
   case 'secondLook':return Studio.launch('R'+Studio.pad(W.catalog().findIndex(x=>x.id===current)+1))
   case 'retry':history=await db.history().catch(()=>[]);page='brief';draw(true);return
   case 'shortcuts':return shortcut()
   case 'tour':{
    // Opening help should never clear a partially typed search or command.
    markGuideSeen('case')
    const button=q('.controls [data-do="tour"]')
    button.classList.remove('tourNew')
    button.querySelector('span').textContent='Guide'
    return pop('How this case works',caseTour(w,mode))
   }
   case 'motion':reduced=!reduced;setPref();return shortcut()
   case 'sound':sound=!sound;setPref();tone();if(dialog.open)shortcut();else draw();tip(sound?'Sound on':'Sound off');return
   case 'ticket':return pop(w.tag+' · '+w.title,'<p>'+w.company.lead+' · Duty lead</p><p>'+esc(w.brief)+'</p><p>Fictional simulation · Seed '+w.seed+'</p>')
   case 'hint':{
    if(!['Guided','Standard'].includes(mode))return
    if(s.hints.length<3)step('hint')
    draw()
    return pop('Coaching · '+s.hints.length+'/3',s.hints.map(({tier,txt})=>'<div class="inset"><b>'+['Nudge','Question','Reveal'][tier]+'</b><p>'+esc(txt)+'</p></div>').join('')+'<p>Each tier is recorded separately from your score.</p>')
   }
   case 'collect':case 'activate':case 'validate':case 'trial':step(a);break
   case 'probe':case 'restore':step(a,{n});break
   case 'pickChange':step(a,{n});break
   case 'contact':case 'referLead':case 'referPay':case 'freeze':case 'thaw':case 'confirmBatch':case 'closePay':step(a);break
   case 'letter':step('selectMail',{mid:arg});draw();q('#reading').scrollTop=0;return
   case 'inspect':step(a,{view:arg});break
   case 'traceMail':step('trace',{mid:arg});return goTool(1)
   case 'scope':step('trace',{mid:arg});break
   case 'authorize':step(a,{mid:arg});break
   case 'proxy':case 'hold':case 'verifyMail':case 'stop':case 'dispose':step(a);break
   case 'follow':step(a,{n});break
   case 'release':step(a,{key:arg});break
   case 'purge':return pop('Purge the archive?','<p>All original mail records will be removed from this branch. Earlier snapshots remain available. Undo cannot restore originals.</p>'+b('dispose','Purge archive · 15s','subtle'))
   case 'tool':return goTool(n)
   case 'side':return showSide(n)
   case 'palette':return palette()
   case 'view':{
    const r=E.row(w,s,arg)
    if(!r){const pin=s.pins.find(p=>p.id===arg);if(pin)return pop('Preserved snapshot','<pre>'+esc(pin.excerpt)+'</pre>');return tip('Archive record unavailable.')}
    step('open',{id:arg});draw();return pop('Source record',artifact(r))
   }
   case 'open':case 'compare':step(a,{id:arg});break
   case 'search':step('search',{text:val('query').slice(0,160)});break
   case 'reset':step('filter',{text:'All'});step('search',{text:''});break
   case 'pinmenu':return pop('Pin a record','<input id="jump" type="search" placeholder="Filter records" aria-label="Filter records"><div class="stack">'+E.search(w,s,'','All').map(r=>b('pin:'+r.id,icon(pinned(r.id)?'Check':'Pin')+r.id+' · '+r.host+' · '+r.summary,'jump')).join('')+'</div>')
   case 'pin':case 'unpin':{
    if(a==='pin'&&pinned(arg))return tip(arg+' is already on the evidence board.')
    step(a,{id:arg});tip(a==='pin'?'Captured '+arg+' · '+s.pins.length+' pinned':'Unpinned '+arg)
    selectedIds=selectedIds.filter(pinned);break
   }
   case 'level':return
   case 'claim':{
    if(!E.hasText(val('note'),2)||!selectedIds.length)return tip('Write a hypothesis and attach a source.')
    step('claim',{text:val('note'),level:+val('level'),ids:selectedIds});selectedIds=[];break
   }
   case 'send':{
    if(!E.hasText(val('chat'),2))return tip('Write a message before sending.')
    step('send',{text:val('chat'),to:+val('to'),intent:+val('intent')});draw();q('#side').scrollTop=q('#side').scrollHeight;return
   }
   case 'config':{
    const values=all('[data-cfg]').map(n=>+n.value)
    if(values.every((v,i)=>v===s.config[i]))return tip('No settings have changed.')
    step('config',{value:values});break
   }
   case 'rollback':step(a,{id:n});break
   case 'packet':if(!s.approval){step('denied');draw();return pop('Authorization required','<p>Network captures require approval from the duty lead. Delivery costs 95 simulated seconds.</p>'+b('side:3','Open messages','primary'))}step(a);break
   case 'revoke':step(a,{text:arg});break
   case 'contain':step(a,{n});break
   case 'confirmRebuild':return pop('Rebuild the sensor cache?','<p>The local volatile trace will be overwritten. This cannot be undone on the current branch.</p>'+b('rebuild','Rebuild cache · 10s','subtle'))
   case 'exec':return doCmd()
   case 'undo':if(!s.undo.length)return tip('No reversible edits.');step(a);break
   case 'sort':case 'diagnose':case 'test':case 'rebuild':case 'wait':case 'close':case 'callback':step(a);break
   case 'finish':{
    let problem=E.requireSubmit(w,s)
    return problem?pop('Report held','<p>'+problem+'</p>'):pop('Submit this case?','<p>Your score and evidence will be retained. This ends the current branch.</p>'+b('submit','Submit case','primary'))
   }
   case 'submit':step('submit');page='debrief';draw(true);tone();return
   case 'preview':return preview()
   case 'export':R.save(w,s,run,arg);return
   case 'rewind':{
    const prior=run.head
    s=E.fork(run,w,n);selectedIds=[];draftConfig=null;page='work';write(prior);draw(true);tip('Branch opened before event #'+n);return
   }
   case 'card':case 'cardback':{
    const card=w.objectives[n]
    return pop(card[0]+' · '+card[1],'<p>'+card[2]+'</p><h3>'+card[3]+'</h3>'+(a==='card'?b('cardback:'+n,'Reveal answer','primary'):'<p>'+card[4]+'</p>'))
   }
  }
  draw()
  if(s.side===0&&q('#side'))q('#side').scrollTop=0
  if(['search','sort','reset'].includes(a)&&q('#logList'))q('#logList').scrollTop=0
 }
 function change(e){
  const el=e.target,d=el.dataset
  flushDrafts()
  if(el.id==='branch'){s=E.replay(run,w,+el.value);return draw(true)}
  if(el.id==='source'){step('filter',{text:el.value});draw();q('#logList').scrollTop=0;return}
  if(d.setting!=null){step('adjust',{n:+d.setting,value:+el.value});draw();return}
  if(d.copy){step('chooseCopy',{key:d.copy});draw();q('[data-copy="'+d.copy+'"]')?.focus({preventScroll:true});return}
  if(d.cfg!=null){draftConfig=all('[data-cfg]').map(n=>+n.value);return}
  if(d.link){
   const ids=all('[data-link="'+d.link+'"]:checked').map(x=>x.value)
   if(d.link==='note')selectedIds=ids
   else step('report',{key:'cite',value:ids})
  }else if(d.r){
   step('report',{key:d.r,value:['host','session'].includes(d.r)?el.value:+el.value})
   if(d.r==='template')draw()
  }else if(d.level){step('confidence',{id:+d.level,n:+el.value})}
  else if(['to','intent','level'].includes(el.id))step('draft',{key:el.id,value:+el.value})
  if(q('[data-do="undo"]'))q('[data-do="undo"]').disabled=!s.undo.length
 }
 function keydown(e){
  e.stopPropagation()
  const k=e.key.toLowerCase(),el=e.target
  if(k==='enter'&&el.id==='jump'){e.preventDefault();q('.jump:not([hidden])')?.click();return}
  if(dialog.open)return
  if(k==='?'&&!el.matches('textarea,input')){e.preventDefault();action('shortcuts');return}
  if(page!=='work')return
  if((e.ctrlKey||e.metaKey)&&k==='k'){e.preventDefault();action('palette');return}
  if(k==='enter'&&['query','command'].includes(el.id)){e.preventDefault();action(el.id==='command'?'exec':'search');return}
  if(el.id==='command'&&['arrowup','arrowdown'].includes(k)){
   e.preventDefault();termPos=Math.min(s.history.length,Math.max(0,termPos+(k==='arrowup'?-1:1)));el.value=s.history[termPos]?.line||'';return
  }
  if(el.matches('textarea,input,select'))return
  if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();action('undo')}
  if(!e.ctrlKey&&!e.metaKey&&k==='p'){
   const id=el.closest('[data-ev]')?.dataset.ev||(s.mail&&s.tool===0?q('.mailSheet')?.dataset.ev:s.selected)
   if(id){e.preventDefault();action('pin:'+id)}
  }
 }
 function setup(){
  root.addEventListener('keydown',keydown)
  root.addEventListener('click',e=>{
   const button=e.target.closest('[data-do]')
   if(e.target.closest('[data-act="screen45"]'))return fullscreen45()
   if(button&&!button.disabled)action(button.dataset.do).catch(()=>tip('That action is unavailable in this state.'))
   else if(!button&&e.target.closest('tr[data-ev]'))action((e.target.closest('.trace')?'view:':'open:')+e.target.closest('tr').dataset.ev)
  })
  root.addEventListener('input',e=>{
   if(e.target.id==='scrub'){q('#point').innerHTML=point(s.events[Number(e.target.value)-1]);return}
   if(e.target.id==='jump'){
    for(const b of all('.jump'))b.hidden=!b.textContent.toLowerCase().includes(e.target.value.toLowerCase())
   }
   if(e.target.dataset.note){editing=true;status();clearTimeout(delayed);delayed=setTimeout(flushDrafts,280)}
  })
  root.addEventListener('change',change)
  SignalKit.snap(root,'#dock','#drop',id=>E.row(w,s,id),id=>action('pin:'+id))
 }
 function onVis(){if(document.hidden)flushDrafts();else timer()}
 async function launch(template=W.base){
  if(host||blocked)return
  // A fresh visit always starts in Guided. Loading a saved case restores its own mode.
  mode='Guided';current=template;blocked=true;origin=document.activeElement
  await db.init();history=await db.history().catch(()=>[])
  host=document.createElement('div');host.id='signalHost';root=host.attachShadow({mode:'open'})
  root.append(document.querySelector('#labSkin').content.cloneNode(true))
  box=document.createElement('div');box.id='surface';root.append(box)
  for(const [id,role] of [['notice','status'],['warning','alert']]){
   const v=document.createElement('div');v.id=id;v.hidden=true;v.setAttribute('role',role);root.append(v)
  }
  const live=document.createElement('div');live.className='sr';live.id='signalLive';live.setAttribute('role','status');root.append(live)
  const clockStatus=live.cloneNode(false);clockStatus.id='caseClockStatus';clockStatus.setAttribute('aria-atomic','true');root.append(clockStatus)
  dialog=document.createElement('dialog');dialog.setAttribute('aria-labelledby','dlgName');root.append(dialog)
  dialog.addEventListener('close',e=>{if(!e.target.open)e.target.replaceChildren()})
  document.documentElement.classList.add('signalActive')
  main.inert=true;document.querySelector('header').inert=true;document.body.append(host)
  let prefs={}
  try{prefs=JSON.parse(localStorage.getItem('driftdeck.case.preferences'))||{}}catch{}
  sound=prefs.sound!==false;reduced=!!(prefs.reduced||S.engine.reduce||matchMedia('(prefers-reduced-motion:reduce)').matches)
  host.classList.toggle('still',reduced);setup();page='brief';draw(true);blocked=false
  tick=setInterval(timer,500)
  document.addEventListener('visibilitychange',onVis);window.addEventListener('pagehide',flushDrafts)
  window.addEventListener('beforeunload',warnUnsaved)
 }
 async function leave(discard){
  do{flushDrafts();await db.flush()}while(host&&(editing||pendingWrites))
  if(!host)return
  if(!discard&&db.error&&page!=='brief'){
   return pop('Leave without saving?', '<p>Driftdeck could not save this attempt. Stay to copy any work you need before leaving.</p><div class="row">'+b('dismiss','Stay in case','primary')+b('leaveUnsaved','Leave without saving','subtle')+'</div>')
  }
  clearInterval(tick);clearTimeout(delayed)
  document.removeEventListener('visibilitychange',onVis);window.removeEventListener('pagehide',flushDrafts)
  window.removeEventListener('beforeunload',warnUnsaved)
  host.remove();root=host=null;document.documentElement.classList.remove('signalActive')
  main.inert=false;document.querySelector('header').inert=false;syncScreen45();origin?.focus()
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-act="signal"]'))launch()
  if(e.target.closest('[data-act="invoice"]'))launch(InvoiceCase.id)
  if(e.target.closest('[data-act="benefits"]'))launch(Benefits.id)})
 return {launch}
})()
