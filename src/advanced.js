// Optional objective drills. Only the first submission per exercise in this session counts.
const advanced=(()=>{
 const e=escapeText
 // Select two uses the first two entries. Sequences use every entry in listed order.
 const banks={
  core1:[
   ['2.1','pair','A replacement firewall must allow secure web browsing over TCP and Windows file sharing over direct SMB. DNS already works. Which two standard destination ports should the test plan include?',[
    ['TCP 443','HTTPS uses this port for encrypted web traffic over TCP.'],
    ['TCP 445','Direct SMB uses this port for Windows file sharing.'],
    ['TCP 80','HTTP uses this for ordinary web traffic. The request specifies HTTPS.'],
    ['TCP 3389','Remote Desktop lets a user operate another desktop. It does not provide this file share.']
   ]],
   ['3.8','order','A laser printer has already charged its drum. Trace how an image reaches a sheet and becomes permanent. Put the next four stages in order.',[
    ['Expose the drum','A laser changes the charge pattern to form an invisible image.'],
    ['Develop the image','Toner adheres to the pattern on the drum before it can move to paper.'],
    ['Transfer toner to paper','The sheet receives loose toner. Marks can still rub off at this stage.'],
    ['Fuse the toner','Heat and pressure bond the transferred toner to the page.']
   ]],
   ['3.4','pair','A laptop accepts only M.2 2280 PCIe NVMe drives. Every candidate meets the vendor’s capacity and clearance limits. Which two properties still need to match?',[
    ['The M.2 2280 board dimensions','The module must physically fit the socket and mounting point.'],
    ['The PCIe connection and NVMe protocol','The laptop needs the correct electrical interface and storage protocol as well as a physical fit.'],
    ['The original drive’s exact capacity','Different capacities can work within the approved limits.'],
    ['The original drive’s peak read speed','Speed affects performance but matching the old benchmark does not establish compatibility.']
   ]],
   ['5.2','order','A second SATA disk vanished after case work. The manual requires the case to be closed before power returns. Arrange the checks from the first restart through a confirmed repair.',[
    ['Check the drive list in firmware','Establish whether the computer detects the disk before Windows loads.'],
    ['If absent, shut down and isolate power','The missing device calls for a physical check. Disconnect power before internal work.'],
    ['With static protection, reseat both leads and close the case','SATA requires power and data. Secure the leads while disconnected.'],
    ['Restart, check detection and open a known file','Verify the physical connection and readable data without formatting the disk.']
   ]]
  ],
  core2:[
   ['1.4','pair','A designer wants to know which process is busy now and which application error was recorded at 09:15 yesterday. Select the Windows tools for these two tasks.',[
    ['Task Manager','The Processes view compares current processor use across running programs.'],
    ['Event Viewer','The Application log lets a technician match an error to a past time.'],
    ['Device Manager','Hardware and driver status do not answer either process or application history question.'],
    ['Disk Management','Partition sizes and drive letters do not identify active processes or past application errors.']
   ]],
   ['4.3','order','A project needs its Wednesday evening version. Sunday was a full backup. Monday through Wednesday were daily incrementals with no other backups. The isolated restore folder is empty. Rebuild the chain in order.',[
    ['Sunday full copy','Begin with all files at the original restore point.'],
    ['Monday incremental','Monday adds changes since Sunday, including files later increments might leave untouched.'],
    ['Tuesday incremental','Tuesday contains changes since Monday and therefore needs Monday’s state.'],
    ['Wednesday incremental','Apply the last changes after Tuesday, then verify the requested version.']
   ]],
   ['2.2','pair','A travelling employee needs protection against offline reading of the whole Windows volume if the laptop is stolen. The help desk also needs a recovery route after hardware service. Choose two measures.',[
    ['Enable and verify BitLocker protection','Full-volume encryption with active protection helps keep an offline reader from accessing the disk.'],
    ['Store the recovery key in approved separate custody','A verified recovery key outside the laptop supports authorized recovery when normal startup is interrupted.'],
    ['Enable encryption for one document folder','File-level encryption alone leaves the rest of the volume outside that protection.'],
    ['Turn on the Windows host firewall','A firewall filters connections while the system runs. It does not encrypt an offline volume or store recovery keys.']
   ]],
   ['2.9','order','The asset team needs a sanitization record for an SSD. The policy requires a validated result before transfer, and the receiving team signs at handoff. Put the retirement steps in order.',[
    ['Match the serial number and confirm release authority','Identify the exact device and check retention requirements before an irreversible operation.'],
    ['Perform the approved flash sanitization procedure','Use the authorized method for the SSD. Removing a directory cannot establish that data is unrecoverable.'],
    ['Validate the result and attach evidence to the asset record','Review completion and errors before release. Quarantine a device if validation fails.'],
    ['Record the receiving team’s signed handoff','Document the custody transfer only after the approved result is on file.']
   ]]
  ]
 }
 const code=path=>path==='core1'?'220-1201':'220-1202'
 function register(add){
  for(const [path,bank] of Object.entries(banks))
   bank.forEach((q,i)=>add(q,code(path)+'-advanced-'+i,code(path)+' advanced',q[0],q[2]))
 }
 function open(path){
  const bank=banks[path],first=[]
  if(!bank)return
  const guides=courseUnits.filter(u=>u.path===path).flatMap(u=>u.guide)
  let i=0
  function draw(){
   const q=bank[i],[objective,kind,prompt,rows]=q
   const order=kind==='order',limit=order?rows.length:2
   const options=shuffle(rows),picks=[]
   const guide=guides.find(g=>g[0]===objective)
   const directions=order?'Select all four steps in the order you would perform them.':'Select exactly two answers. Either order counts.'
   const tag='CompTIA A+ · '+code(path)+' · '+objective
   const button=(id,text,cls='secondary')=>`<button type="button" class="${cls}" data-drill="${id}">${text}</button>`
   show((order?'Put in order':'Select two')+' · '+(i+1)+' of '+bank.length,
    `<section id="apDrill">
     <p>Optional practice. No change to course progress. Closing ends this session.</p>
     <h3>${e(prompt)}</h3>
     <p id="drillInstructions">${directions} Select an item again to remove it.</p>
     <div class="courseChoices" role="group" aria-label="Choices" aria-describedby="drillInstructions">${options.map(([name],j)=>`<button type="button" class="answer" data-option="${j}" aria-pressed="false">${e(name)}</button>`).join('')}</div>
     <p role="status" tabindex="-1">0 of ${limit} selected.</p>
     <div class="courseActions">${button('submit','Check answer','primary')}${button('clear','Clear selection','noteLink')}</div>
     <div class="drillReview"></div>
     ${apTools.report(q)}
    </section>`,tag)
   const panel=modal.querySelector('#apDrill'),status=panel.querySelector('[role=status]')
   const buttons=[...panel.querySelectorAll('[data-option]')]
   function sync(){
    buttons.forEach((btn,j)=>{
     const row=options[j],pos=picks.indexOf(row)
     btn.setAttribute('aria-pressed',String(pos>=0))
     btn.textContent=(pos<0?'':order?(pos+1)+'. ':'Selected · ')+row[0]
    })
    status.textContent=picks.length+' of '+limit+' selected.'+(picks.length?' '+picks.map(r=>r[0]).join(order?' → ':' and '):'')
   }
   let submitted=false
   panel.onclick=ev=>{
    const btn=ev.target.closest('button')
    if(!btn)return
    const action=btn.dataset.drill
    if(action==='retry')return draw()
    if(action==='next'){i++;return draw()}
    if(action==='again')return open(path)
    if(submitted)return
    if(action==='clear'){picks.length=0;sync();buttons[0].focus();return}
    if(btn.hasAttribute('data-option')){
     const row=options[Number(btn.dataset.option)],pos=picks.indexOf(row)
     if(pos>=0)picks.splice(pos,1)
     else if(picks.length===limit){status.textContent='Remove a selection before choosing another.';return}
     else picks.push(row)
     sync()
     return
    }
    if(action!=='submit')return
    if(picks.length!==limit){
     status.textContent=directions+' Currently selected: '+picks.length+'.'
     status.focus()
     return
    }
    submitted=true
    const correct=order?picks.every((r,j)=>r===rows[j]):rows.slice(0,2).every(r=>picks.includes(r))
    first[i]??=correct
    const result=(correct?'Correct. ':'Incorrect. ')+(order?'All four steps must be in sequence.':'Both choices must match.')+
     ' First attempts this session: '+first.filter(Boolean).length+' of '+first.length+' correct.'
    status.textContent=result
    panel.querySelector('.courseChoices').remove()
    panel.querySelector('.courseActions').remove()
    const feedback=rows.map(([name,why],j)=>{
     const pos=picks.indexOf(rows[j])
     const text=order?'Step '+(j+1)+' · You chose '+(pos+1):(j<2?'Required':'Not required')+' · '+(pos<0?'Not selected':'Selected')
     return `<p><strong>${text} · ${e(name)}</strong><br>${e(why)}</p>`
    }).join('')
    panel.querySelector('.drillReview').innerHTML=`${feedback}
     <details class="guideRecall"><summary>Read ${objective} · ${e(guide[1])}</summary><p>${e(guide[2])}</p></details>
     <div class="courseActions">${button('retry','Retry')}${i+1<bank.length?button('next','Next question','primary'):button('again','Start new session','primary')}</div>`
    status.focus()
   }
  }
  draw()
 }
 return {register,open}
})()
