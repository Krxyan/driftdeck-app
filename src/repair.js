const Repair=(()=>{
 const ids=['C101','C102','C103','C104','C105','C201','C202','C203','C204','N01','N02','N03','N04','N05']
 // Objective, orientation, procedure, two levels of coaching and a takeaway.
 const lessons=[
  ['1.2, 1.3','The uplink is the phone’s own connection to the internet. A hotspot shares it over Wi-Fi. Bluetooth pairs nearby devices. A dock connects the tablet to a display.',
   ['Open the radio report. Find the tablet frequency and scanner ID.','Set the phone connection, frequency, scanner and dock.','Retest the tablet, scanner and display.'],
   'The phone needs an internet connection before it can share one.','Use cellular data. Match the GHz value and the exact BT number. Charging alone cannot carry video.',
   'Sharing data, pairing the correct scanner and carrying video require three separate connections.'],
  ['2.6','The intranet is a private website. An adapter connects a PC to a network. DHCP assigns its numeric address, the gateway routes traffic and DNS looks up names.',
   ['Inspect the wired Ethernet adapter. Compare its current values with the administrator’s plan.','Set the wired values and choose Test Ethernet.','After Ethernet passes, the cable disconnects automatically. Choose staff Wi-Fi and test the same site.'],
   'Check the address first, then the router, then name lookup.','A reservation sets aside a specific address for a DHCP client. Use the router and DNS addresses from the plan. Guest Wi-Fi blocks internal sites.',
   'Both paths reached the intranet. A good link alone cannot prove that name lookup works.'],
  ['3.5, 3.6','This is a parts bench. The socket holds the processor. DDR is the memory generation. SATA and NVMe are storage interfaces. The PSU supplies power.',
   ['Read the board requirements above. Pick one button per part.','Size the power supply and cooler separately in watts (W).','Run the build check and simulated power-on self-test (POST).'],
   'Headroom is spare capacity above the peak load.','Multiply peak by 1.2 and round up to the first listed supply. Use the heat value directly for the cooler.',
   'The parts match the board. Power margin and cooler size are design checks performed before startup.'],
  ['4.1, 3.5','Firmware starts the computer. PXE starts it from a network instead of a local drive. A guest is a virtual computer running on the host. Secure Boot checks signatures. A TPM is a chip or firmware feature that protects keys.',
   ['Inspect firmware requirements.','Pick the image source and set the host protections.','Retest startup and the guest.'],
   'A boot image contains startup software. The boot source and virtualization control different stages.','PXE starts over a network. USB starts from attached media. This organization also requires TPM 2.0.',
   'The host booted trusted media and enabled hardware support for its guest. The TPM protects keys.'],
  ['5.1, 5.3, 5.5','This powered-off bench has three faults. A GPU sends video. HDMI and DisplayPort (DP) are display connections. A patch lead is a short network cable.',
   ['Read the diagnostic report. Restore cooling before powering up.','Test one change at a time. Fix the display and then the cable.','Read the three results and retest the whole system.'],
   'Follow the signal from output to input. The switch port already works.','Reconnect the fan with power removed. Match the GPU port and replace the cable with a broken wire.',
   'Restoring airflow first made startup safe. Separate tests isolated the display setting and faulty cable.'],
  ['1.4','These are simulated Windows tools. CPU usage measures processor load. The spooler queues print jobs. A driver lets Windows communicate with the printer.',
   ['Find the busy process in Task Manager. Change Startup for the next sign-in.','Check Event Viewer and Device Manager. Restore the old driver only if the update failed.','Start the spooler in Services and print a test page.'],
   'A stopped queue and a bad driver are different faults.','Disable the busy sync app at startup. Keep protection on. A healthy driver needs no rollback.',
   'The sync app is set to stay off at next sign-in. Check CPU usage again then. A printed page tests the service and driver together.'],
  ['2.2','BitLocker encrypts a drive. Escrow means storing a recovery key safely outside the laptop. A viewer can read the shared files without editing them.',
   ['Inspect the drive status and the separate policy.','Select the approved key store, drive protection and file access.','Verify key recovery and retest.'],
   'A locked drive needs a recovery path if normal sign-in fails.','Match the policy’s key store. Check for both full encryption and active protection. Give the borrower read-only access.',
   'Encryption protects a lost device. Escrow supports recovery and read-only permissions limit changes after sign-in.'],
  ['3.1','This is a Windows support call. A profile holds one user’s settings. An installation provides the shared application files.',
   ['Ask who is affected and read the caller’s reply.','Protect the work and get permission. Repair only the affected layer.','Call back to test the original file. Record the repair and the result.'],
   'Compare the failing account with a clean one.','A working second account points to the profile. A failed update affecting everyone points to the installation.',
   'The scope determined the repair. Reopening the original file with the caller verified the outcome.'],
  ['4.2, 4.3','This is a recovery rehearsal. A change window is an allowed time slot. A backup chain is the ordered set of copies needed to recover a file.',
   ['Ask for the window and request permission.','Select the time and backup chain. Test in an isolated copy.','Confirm the rollback plan and record the procedure and evidence.'],
   'Restore the full backup first. Determine what each later copy contains.','Incremental copies hold changes since the previous backup. A differential holds all changes since the full one.',
   'Consent and the approved slot controlled the change. Comparing restored files proved the recovery chain worked.']
 ]
 function make(c){
  const {id,seed,r,v,random,mix,btn,esc,select,toggle,input,table,area,order}=c,i=ids.indexOf(id)
  const spec=ticketSpec(i,seed),number=10+random(60),asset='PC-'+number
  let goal=asset+' · '+spec.goal,body='',checks=[],action,tick,tip='Inspect the ticket, make a change and verify the result.',evidence=''
  const require=(pass,reason)=>checks.push([!!pass,reason])
  const choose=(k,label,options,expected,why)=>{
   require(v[k]===expected,why||'Check '+label+'.')
   return select(k,label,options)
  }
  if(id==='C103'){
   const board=mix([['AM4','DDR4'],['AM5','DDR5'],['LGA1700','DDR4'],['LGA1700','DDR5']])[0]
   const load=300+random(5)*75,heat=[65,105,145][random(3)],nvme=random(2)
   const supplies=[400,500,600,750],coolers=[75,125,160]
   const slots=[
    ['Socket',['AM4','AM5','LGA1700'],board[0]],['Memory',['DDR4','DDR5'],board[1]],
    ['Storage',['SATA','NVMe'],nvme?'NVMe':'SATA'],
    ['PSU',supplies.map(x=>x+' W'),supplies.find(x=>x>=load*1.2)+' W'],
    ['Cooler',coolers.map(x=>x+' W'),coolers.find(x=>x>=heat)+' W']]
   goal=asset+' · '+board.join(' / ')+' · '+slots[2][2]+' only. Peak '+load+' W, heat '+heat+' W. Fit the smallest supply with 20% headroom and the smallest sufficient cooler.'
   const parts=slots.flatMap(([label,options],i)=>options.map(x=>[i,label+' · '+x,x]))
   tip='Drag a component onto its slot or choose it from the parts list. Check sizing before startup.'
   body='<h2>Parts list</h2><nav>'+parts.map((p,j)=>'<span draggable="true" data-place="'+j+'">'+btn('fit:'+j,p[1])+'</span>').join('')+'</nav><h2>System board</h2><div class="wkPair">'+slots.map(([label,options,need],j)=>{
    const reasons=['The processor must fit the board socket.','The memory generation must match the board.','The board accepts only '+slots[2][2]+' storage here.','Allow '+load*1.2+' W including headroom. Pick the smallest supply that meets it.','Choose the first cooler rated for at least '+heat+' W.']
    require(v[j]===need,reasons[j])
    return '<section data-place="'+j+'">'+label+'<h3>'+esc(v[j]||'Empty')+'</h3>'+(v.post?(v[j]===need?'Pass':'Outside ticket requirements or missing'):'')+'</section>'
   }).join('')+'</div>'+btn('post','Check build and run POST')
   body+=v.post?'<p>'+(checks.every(x=>x[0])?'Build approved · POST passed':'Preflight failed · POST skipped')+'</p>':''
   require(v.post,'Check build and run POST after each change.')
   action=(a,j,k)=>{
    if(a==='post'){v.post=true;return checks.slice(0,5).find(x=>!x[0])?.[1]||'Sizing and compatibility checks passed. POST complete.'}
    if(a==='fit'||a==='move'){
     const [slot,label,x]=parts[j]
     if(a==='move'&&slot!==+k)return 'That component needs a different slot.'
     v[slot]=x;v.post=false;return 'Fitted '+label
    }
   }
  }else if(id==='N01'){
   const prefix=21+random(10),size=2**(32-prefix),ip=random(30000)+2048
   const addr=x=>'192.168.'+Math.floor(x/256)+'.'+x%256
   const base=ip-ip%size,host=base+1+random(size-2),mask=Number(v.mask||0),correct=65536-size
   goal='Assign '+addr(host)+'/'+prefix+'. Flip the last 16 mask bits. Calculate the first usable address and broadcast.'
   body='<h2>255.255.'+(mask>>8)+'.'+(mask&255)+'</h2>'
   for(let j=15;j>=0;j--)body+=(j===15||j===7?'<nav>':'')+btn('bit:'+j,mask>>j&1,mask>>j&1?'on':'')+(j===8||j===0?'</nav>':'')
   body+='<p>Network under current mask · '+addr(host&mask)+'</p>'+input('first','First host')+input('last','Broadcast')
   require(mask===correct,'Count the contiguous high bits.');require(v.first===addr(base+1)&&v.last===addr(base+size-1),'Start one above the boundary and stop before the next subnet.')
   action=(a,x)=>{if(a==='bit')v.mask=mask^(1<<x)}
  }else if(id==='N02'){
   const vlan=number,devices=['Client','Switch A','Switch B','Router','Server','Guest']
   goal='Build Client → Switch A → Switch B → Router → Server. Keep Guest isolated. Carry VLAN '+vlan+' over the trunk, then verify connectivity.'
   tip='Choose two device names to cable them together or remove a link. Drag nodes to a slot or use the move buttons. Repeat both probes after configuration changes.'
   const positions=[[90,48],[330,48],[570,48],[90,198],[330,198],[570,198]]
   const layout=v.layout||mix([0,1,2,3,4,5])
   if(!Array.isArray(layout)||layout.length!==6||layout.slice().sort().join()!=='0,1,2,3,4,5'||!layout.every(Number.isInteger))throw Error('Invalid layout')
   const edges=[]
   for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)if(v['wire'+a+b])edges.push([a,b])
   const links=edges.map(([a,b])=>{
    const [x,y]=positions[layout.indexOf(a)],[u,z]=positions[layout.indexOf(b)]
    return '<line stroke="currentColor" stroke-width="3" x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+z+'"/>'
   }).join('')
   const nodes=layout.map((index,j)=>'<g transform="translate('+positions[j].join(' ')+')"><rect x="-70" y="-23" width="140" height="46" rx="6" fill="#1b2024" stroke="'+(index===v.from?'#d9937f':'#7f888f')+'"/><text y="6" fill="currentColor" font-size="18" text-anchor="middle">'+devices[index]+'</text></g>').join('')
   body='<svg role="img" aria-label="Network diagram, connections listed below" viewBox="0 0 660 246">'+links+nodes+'</svg><div class="wkNodes">'+layout.map((index,j)=>'<section draggable="true" data-place="'+j+'">'+btn('cable:'+index,devices[index],index===v.from?'on':'')+btn('move:'+j+':'+((j+1)%6),'Move')+'</section>').join('')+'</div>'
   evidence=edges.map(([a,b])=>devices[a]+' ↔ '+devices[b]).join('\n')||'No cables'
   const route=[0]
   for(const node of route){
    if(node===4)break
    for(const pair of edges)if(pair.includes(node))for(const peer of pair)if(!route.includes(peer))route.push(peer)
   }
   require(edges.length===4&&[0,1,2,3].every(a=>v['wire'+a+(a+1)]),'Check cabling and guest isolation.')
   body+=choose('access','Client port',[vlan,vlan+1,1].map(String),String(vlan))+choose('link','Inter-switch link',['Trunk','Access'],'Trunk')+choose('allowed','Allowed VLAN',[1,vlan+1,vlan].map(String),String(vlan))
   const state=edges.join()+v.access+v.link+v.allowed,ok=checks.every(x=>x[0])
   for(const cmd of ['ping','traceroute']){
    body+=btn(cmd,cmd+' server')
    if(v[cmd]===state)body+='<pre>'+(!route.includes(4)?'Destination unreachable':!ok?'Physical path present · verify isolation, trunk and client port':cmd==='ping'?'4 replies · 0% loss':'1 Gateway\n2 Server')+'</pre>'
    require(v[cmd]===state,'Repeat '+cmd+' after changing the path.')
   }
   action=(a,x,y)=>{
    if(a==='move'){
     const next=[...layout]
     ;[next[x],next[y]]=[next[y],next[x]]
     v.layout=next
    }else if(a==='cable'){
     if(v.from==null){v.from=+x;return 'Choose a second device.'}
     if(v.from!==+x){
      const key='wire'+Math.min(v.from,+x)+Math.max(v.from,+x)
      v[key]=!v[key]
     }
     v.from=null
    }else if(['ping','traceroute'].includes(a))v[a]=state
   }
  }else if(id==='N04'){
   const port=[22,80,443,8443][random(4)]
   goal='Quarantine one staff account, permit remaining staff on TCP '+port+' only and deny all other traffic.'
   const rules=['Deny quarantined','Permit staff TCP '+port,'Deny all'],chain=order('acl',rules)
   body=chain.body+table(['Sender','TCP','First match','Decision'],['Staff','Guest','Quarantined'].flatMap(name=>[port,25].map(p=>{
    const hit=chain.indices.find(j=>[name==='Quarantined',name!=='Guest'&&p===port,true][j])
    const permitted=hit===1
    require(permitted===(name==='Staff'&&p===port),'Inspect traffic from '+name+' on '+p+'.')
    return [name,p,rules[hit],permitted?'Permit':'Deny']
   })))
   action=chain.action
  }else if(id==='N03'||id==='N05'){
   const faults=['Cable errors','Queue saturation','Wireless retries'],fault=random(3),remedies=['Replace lead','Shape traffic','Change channel']
   goal='Find the first degraded link and restore normal performance. Confirm using a service retest.'
   const link=['Access','Edge','Radio'][fault],good=v.fix===remedies[fault]
   const now=Math.floor((Date.now()-r.started)/1000)
   const lines=['SNMP · ifInErrors +97 at 12% load','SNMP · egress drops +84 at 99% load','Syslog · channel busy, retries 48%']
   const graph=t=>['Latency ms','Jitter ms','Loss %'].map((name,k)=>{
    const points=Array.from({length:24},(_,j)=>Math.round((good?[10,2,0]:[84,32,8])[k]*(.8+.2*Math.sin(j+t+number))))
    return '<p>'+name+' · '+points.at(-1)+'</p><svg viewBox="0 0 460 56" role="img" aria-label="'+name+' last 24 samples"><polyline stroke="currentColor" fill="none" points="'+points.map((x,j)=>[j*20,53-x/[2,1,0.2][k]].join(',')).join(' ')+'"/></svg>'
   }).join('')
   body='<section id="samples">'+graph(now)+'</section><pre>Port '+number+' · '+lines[fault]+'</pre>'+btn('trace','traceroute service')+btn('ping','ping service')
   if(v.trace)body+='<pre>'+['Access','Edge','Radio'].map((x,j)=>x+' · '+(j>=fault?85+j:2+j)+' ms').join('\n')+' · original path</pre>'
   body+=choose('link','Fault domain',['Access','Edge','Radio'],link)+choose('fix','Repair',remedies,remedies[fault])
   if(v.ping)body+='<p>'+esc(v.ping)+'</p>'
   require(v.trace&&v.ping==='Service healthy','Check the path and retest the repaired service.')
   action=a=>{if(a==='trace')v.trace=true;if(a==='ping')v.ping=good?'Service healthy':'Packet loss detected'}
   tick=p=>{p.querySelector('#samples').innerHTML=graph(Math.floor((Date.now()-r.started)/1000))}
  }else if(id==='C201'){
   const bad=random(2),app='Sync'+number
   goal='Resolve slow sign-in and printing. Keep endpoint protection enabled. Roll back a driver only after verified failure.'
   const tabs=['Task Manager','Device Manager','Event Viewer','Services','Startup']
   const content=[
    table(['Process','CPU at last sign-in'],[[app,'96%'],['Protection','1%']])+
     '<p>Next sign-in plan · '+app+' '+(v.startup?'disabled':'enabled')+'</p>',
    '<p>Printer · '+(v.driver?'Previous driver installed':bad?'Driver error':'Healthy')+'</p>'+toggle('driver','Restore prior driver'),
    '<pre>Initial events (summary) · 7036 · Print Spooler stopped\n'+(bad?'Printer log · Driver failed after update':'Driver load successful')+'</pre>',
    '<p>Print Spooler · '+(v.service?'Running · Automatic':'Stopped')+'</p>'+
     toggle('service','Start Print Spooler and set startup to Automatic'),
    toggle('startup','Disable '+app+' at next sign-in')+toggle('protection','Disable protection')]
   body='<nav>'+tabs.map((x,j)=>btn('tab:'+j,x,+v.tab===j?'on':'')).join('')+'</nav><section><h2>'+tabs[v.tab||0]+'</h2>'+content[v.tab||0]+'</section>'+btn('print','Print test page')
   require(v.startup,'Prevent the high CPU sync task from launching at sign-in.')
   require(!v.protection,'Keep protection active. Its CPU use is low.')
   require(v.service,'The stopped spooler cannot queue jobs.')
   require(!!v.driver===!!bad,bad?'The failed update warrants rollback.':'The current driver is healthy. Undo the rollback.')
   require(v.print,'Print a fresh test page after the changes.')
   action=(a,j)=>{if(a==='tab')v.tab=j;if(a==='print'){v.print=!!v.service&&!!v.driver===!!bad;return v.print?'Page printed. The queue and driver work together.':checks.slice(2,4).find(x=>!x[0])[1]}}
  }else if(id==='C203'||id==='C204'){
   const profile=random(2),change=id==='C204',step=v.step||0
   const options=change?['Ask window','Request approval','Test restore','Confirm rollback','Deploy immediately']:
    ['Ask scope','Save and obtain consent','Repair profile','Repair installation','Call back']
   const sequence=[0,1,change||profile?2:3,change?3:4]
   const reasons=change?['Confirm the permitted time before requesting approval.','A time slot alone does not give permission.','Check the recovery chain in isolation before signing off.','Confirm how to return to the last working state.']:
    ['Find out whether another account also fails.','Unsaved edits could be lost. Save them and get consent first.',profile?'A second user can open the file. Check the affected user’s settings.':'All users fail after the update. One profile cannot explain that.','Ask the caller to reopen the original file.']
   const replies=change?['Proposed window only. '+spec.evidence.replace('approved','proposed'),'Owner consent recorded for this window.','Isolated restore complete. Wednesday files match the reference copies.','Rollback to the pre-change snapshot confirmed with the owner.']:
    [profile?'Only one profile fails. A clean account works.':'All profiles fail after an interrupted application update.','Edits saved. Caller consents to repair.',profile?'Damaged user settings restored from a good copy.':'Shared program files repaired from the approved installer.','Caller reopened the file. All edits are present.']
   goal=change?'Recover Wednesday files in an isolated test with the owner’s consent.':'Restore a caller’s application and verify the original file without losing edits.'
   const elapsed=3*((v.history?.length||0)+Number(v.extraCalls||0)),satisfaction=Math.max(0,100-15*(v.errors||0))
   body='<p>Simulated call · '+elapsed+' min · Satisfaction '+satisfaction+'% · '+(step>=2?'Consent recorded':'Awaiting consent')+'</p>'
   if(step&&!(change&&step===1))body+='<section>'+esc(replies[step-1])+'</section>'
   if(change&&step){
    body+='<p>'+esc(spec.evidence.replace('approved',step>=2?'approved':'proposed'))+'</p>'
    for(const [j,[label,want,others,why]] of spec.fields.entries())body+=choose('plan'+j,label,mix([want,...others]),want,why)
   }
   const ready=checks.every(x=>x[0])
   if(step<4)body+='<nav>'+options.map((x,i)=>btn('call:'+i,x)).join('')+'</nav>'
   body+='<details><summary>Call history</summary>'+esc((v.history||[]).join(' → '))+'</details>'
   require(step===4,reasons[step])
   if(step===4){
    const fixes=change?['Restore Wednesday files in isolation','Deploy directly to production']:['Repair profile','Repair installation']
    const proof=change?['Job started','Wednesday contents match']:['Caller reopened file with edits intact','Application icon visible']
    body+='<h2>Close the ticket</h2>'+choose('fix','Procedure',mix(fixes),fixes[change||profile?0:1],'Record what you actually repaired or restored.')+
     choose('proof','Verification',mix(proof),proof[change?1:0],'Record the checked file contents. Starting a job or seeing an icon proves too little.')
    evidence=[change?spec.evidence:replies[0],replies[1],replies[2],replies[3],elapsed+' min · satisfaction '+satisfaction+'%'].join('\n')
   }
   body+=area('resolution','Additional notes (optional)')
   action=(a,k)=>{
    if(a!=='call'||step>=4)return
    const ok=+k===sequence[step]&&(!change||step!==2||ready)
    const reply=ok?replies[step]:change&&step===2&&!ready?checks.find(x=>!x[0])[1]:reasons[step]
    if(ok)v.step=step+1
    else v.errors=(v.errors||0)+1
    if(v.history?.length>=30)v.extraCalls=Number(v.extraCalls||0)+1
    v.history=[...(v.history||[]),options[k]+' · '+reply].slice(-30)
    return reply
   }
  }else if(id==='C105'){
   const sequence=[2,0,1],done=v.fixed||0
   const results=['Display active','Ethernet link up','Fan running · temperature stable']
   body=btn('inspect','Read diagnostics')
   require(v.inspect,'Read the bench report first.')
   if(v.inspect){
    body+='<p>Initial faults · '+esc(spec.evidence)+'</p>'
    for(const j of sequence.slice(0,done))body+='<p>'+results[j]+' · '+esc(v['f'+j])+'</p>'
    if(done<3){
     const j=sequence[done],[label,want,others,why]=spec.fields[j]
     body+=select('f'+j,label,mix([want,...others]))+btn('apply','Test this change')
     require(false,why)
    }else body+=btn('verify','Retest device')
   }
   require(done===3&&v.systemOK,'Retest all three repairs together.')
   action=a=>{
    if(a==='inspect')v.inspect=true
    if(a==='apply'&&done<3){
     const j=sequence[done],f=spec.fields[j]
     if(v['f'+j]!==f[1])return f[3]
     v.fixed=done+1
     return results[j]+'. '+f[3]
    }
    if(a==='verify'&&done===3){v.systemOK=true;return spec.ok}
   }
  }else{
   const network=i===1
   // Only the extended lab includes a display. Keep the unit simulation's three checks intact.
   if(i===0)goal+=' Show the tablet screen on the external display.'
   body=btn('inspect',['Read radio report','ipconfig /all','','Inspect firmware','','','manage-bde -status'][i])
   const address='192.0.2.'+(100+seed%90)
   const wired=spec.fields.map((_,j)=>v['f'+j]).join('/')
   if(v.inspect){
    if(network)body+='<pre>Initial Ethernet adapter (excerpt)\nDHCP Enabled . . . : No\nIPv4 Address . . . : 10.1.1.2\nSubnet Mask  . . . : 255.255.255.0</pre><p>Administrator plan · DHCP reservation '+address+'/24 (mask 255.255.255.0) · router 192.0.2.1 · DNS '+spec.fields[2][1]+'. Use Staff Wi-Fi for internal services.</p>'
    else if(i===6)body+='<pre>Initial BitLocker status (excerpt)\nVolume C:\nConversion Status: Fully Decrypted\nProtection Status: Protection Off</pre><p>Policy · '+esc(spec.evidence.split(' · ')[1])+'. Choose Encrypted to enable protection as well as encryption. Suspending BitLocker leaves the drive encrypted but turns protection off.</p>'+
     (v.f1?'<p>Planned volume status · '+(v.f1==='Cleartext'?'Fully Decrypted':'Fully Encrypted')+' · Protection '+(v.f1==='Encrypted'?'On':'Off')+'</p>':'')
    else body+='<p>'+esc(spec.evidence)+'</p>'
    for(const [label,want,others,why] of spec.fields)body+=choose('f'+checks.length,label,mix([want,...others]),want,why)
    if(i===0)body+=choose('dock','Display requires video',['Charge-only cable','Video-capable dock'],'Video-capable dock','A charge-only cable carries no display signal.')
    if(i===3)body+='<p>Boot source · '+esc(v.f0||'Not selected')+'</p>'
    if(i===6){
     body+=toggle('test','Verify recovery from approved key store')
     require(v.test,'Look up the recovery key before handing over the device.')
    }
    if(network){
     body+=btn('wire','Test Ethernet')
     require(v.wired===wired,'Test this Ethernet configuration first.')
     if(v.wired===wired){
      body+='<p>Lease '+address+' · gateway reachable · intranet resolves. Cable now unplugged. The wireless adapter receives its own address automatically.</p>'
      body+=choose('wifi','Wireless network',['Guest','Staff','Radio off'],'Staff','Staff allows the internal site. Guests have internet only and a disabled radio cannot connect.')
     }
    }
    if(!network||v.wired===wired)body+=btn('verify',network?'Test Wi-Fi':'Retest device')
   }
   const key=wired+v.dock+v.test+(network?'|'+v.wifi:'')
   const failure=checks.find(x=>!x[0])
   action=a=>{
    if(a==='inspect')v.inspect=true
    if(a==='wire'){
     const issue=checks.slice(0,3).find(x=>!x[0])
     if(issue)return issue[1]
     v.wired=wired
     return 'Ethernet passed. Switch to Wi-Fi to check the second path.'
    }
    if(a==='verify'){
     v.verified=failure?'':key
     if(failure)return failure[1]
     if(i===0)return spec.ok+' · External display mirrors the tablet screen.'
     return network?'Staff Wi-Fi connected. Internal site loaded.':spec.ok
    }
   }
   require(v.inspect&&v.verified===key,'Inspect the ticket and retest current settings.')
  }
  if(i<9){
   const [objective,terms,steps,clue,hint,recap]=lessons[i]
   const why='CompTIA A+ '+(i<5?'220-1201':'220-1202')+' · '+objective+' · '+recap
   const guide='<p>'+terms+'</p><ol>'+steps.map(s=>'<li>'+s+'</li>').join('')+'<li>Choose Check result to finish.</li></ol>'
   const hints='<details><summary>Hint 1 · Where to look</summary><p>'+clue+'</p><details><summary>Hint 2 · How to decide</summary><p>'+hint+'</p></details></details>'
   const complete=r.checked&&r.last===100&&checks.every(x=>x[0])
   return {goal,body:(r.guided?guide+hints:'<p>'+terms+'</p><details><summary>Show the procedure and hints</summary>'+guide+hints+'</details>')+body,checks,action,evidence,why,status:complete?'Passed · '+why:'',tip:'Local simulation. Nothing changes on your computer. Practice does not unlock course units.'}
  }
  return {goal,body,checks,tip,action,tick,evidence,why:'Configuration meets the ticket requirements.'}
 }
 ids.forEach((id,i)=>Studio.add(id,courseUnits[i].name,i<5?'A+ Core 1':i<9?'A+ Core 2':'Network+',make))
 return {ids,make,description:id=>'Objectives '+lessons[ids.indexOf(id)][0]+' · '+lessons[ids.indexOf(id)].slice(1,3).flat().join(' ')}
})()
