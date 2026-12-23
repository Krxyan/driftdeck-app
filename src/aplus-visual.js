// Teaching models only. All controls operate within their own lesson.
const visualStudy=(()=>{
 const e=escapeText
 const routes={
  web:[
   ['Wi-Fi link','The laptop has joined an access point. It has an address, a local gateway and a name server.'],
   ['Name lookup','With no cached answer, the browser needs an address. A DNS resolver returns 203.0.113.8 for shop.example in this simulation.'],
   ['Local gateway','The server is outside the local subnet. The laptop sends a frame through the access point to the local router. The remote IP address stays the destination.'],
   ['Internet route','The home router translates the private source address and forwards the packet. Other routers pass it toward the server.'],
   ['Secure connection','In this example the browser uses TCP port 443 and Transport Layer Security (TLS). It checks the server certificate and establishes encrypted communication before requesting the page.'],
   ['Return path','The server sends the page back. The home router matches the reply to the laptop. The browser reads the response and draws the page.']
  ],
  boot:[
   ['Power','The supply provides steady power. No fans or indicators? Check the outlet, cable and supply switch before looking for Windows errors.'],
   ['Firmware','Built-in board software starts. Modern firmware is usually UEFI. A missing logo alone is inconclusive. Check monitor power, cable and selected input too.'],
   ['Startup checks','Firmware runs power-on self-test (POST). If a memory light stays on, consult the board manual. Disconnect power before inspecting the modules.'],
   ['Boot device','Firmware chooses a configured startup entry. If the drive is absent from the storage list, check its physical connection safely before changing boot order.'],
   ['Bootloader','Startup software loads the operating system. A detected drive with missing boot files calls for recovery checks before any reinstall.'],
   ['Operating system','Windows loads essential drivers and services. A new graphics driver followed by a black screen suggests testing Safe Mode.'],
   ['Sign-in','The account opens a desktop. A delay only after entering credentials points toward the user profile, startup apps or sign-in services.']
  ]
 }
 function faultPanel(){
  return `<label>Startup case<select data-failure>
   <option value="">Normal startup</option>
   ${bootCases.map(([symptom],i)=>`<option value="${i}">Case ${i+1}</option>`).join('')}
  </select></label><div data-symptom></div>`
 }
 function journey(key){
  const rows=routes[key]
  return `<section class="apModel" data-route="${key}"><h4>${key==='web'?'Follow one HTTPS request':'Where did startup stop?'}</h4>
   ${key==='boot'?faultPanel():''}<div class="apNodes">${rows.map(([title],i)=>`<button type="button" class="secondary" data-hop="${i}" aria-pressed="${!i}">${i+1}. ${title}</button>`).join('')}</div>
   <p role="status">${e(rows[0][1])}</p>
   <button type="button" class="secondary" data-forward>Next step</button></section>`
 }
 function subnet(){
  return `<section class="apModel apSubnet"><h4>Build a local network</h4>
   <p>Keep the first three numbers at 10.8.3. Change the last number or prefix. A longer prefix leaves fewer addresses in each group.</p>
   ${[['Laptop',[25,90,140,206]],['Prefix',[24,25,26]],['Peer',[130,30,64,190,255]],['Router candidate',[1,63,65,129,193,254,255]]].map(([label,values])=>`<label>${label}<select>${values.map(n=>`<option value="${n}">${label==='Prefix'?'/':'10.8.3.'}${n}</option>`).join('')}</select></label>`).join('')}
   <div class="apNodes" aria-hidden="true"></div><p role="status"></p></section>`
 }
 function compute(el){
  const [host,prefix,peer,router]=Array.from(el.querySelectorAll('select'),s=>Number(s.value))
  const size=2**(32-prefix),low=Math.floor(host/size)*size,high=low+size-1
  const valid=n=>n>low&&n<high
  const groups=Array.from({length:256/size},(_,i)=>`<span class="${i*size===low?'apHere':''}">${i*size===low?'Laptop · ':''}.${i*size}–.${(i+1)*size-1}</span>`)
  el.querySelector('.apNodes').innerHTML=groups.join('')
  const remote=peer%size===0||peer%size===size-1?'Reserved network or broadcast address.':valid(peer)?'On the same subnet.':'Different subnet. A router is needed.'
  const candidate=valid(router)&&router!==host&&router!==peer?'Usable locally. Confirm the real gateway in the network plan.':'Choose a different, unused local host address.'
  el.querySelector('[role=status]').textContent=`Mask 255.255.255.${256-size} · Network 10.8.3.${low} · Broadcast 10.8.3.${high}. Usable hosts .${low+1}–.${high-1}. Peer: ${remote} Router: ${candidate}`
 }
 document.addEventListener('change',ev=>{
  if(ev.target.matches('[data-failure]')){
   const panel=ev.target.closest('.apModel'),fault=bootCases[ev.target.value]
   panel.querySelector('[data-symptom]').innerHTML=fault?`<p>${e(fault[0])} Choose the first stage implicated by the evidence.</p>${apTools.report(fault)}`:''
   panel.querySelectorAll('[data-hop]').forEach((b,i)=>b.setAttribute('aria-pressed',String(!fault&&!i)))
   const next=panel.querySelector('[data-forward]')
   next.hidden=!!fault
   next.textContent='Next step'
   panel.querySelector('[role=status]').textContent=fault?'Startup interrupted. Select a stage.':routes.boot[0][1]
  }
  const el=ev.target.closest('.apSubnet')
  if(el)compute(el)
 })
 document.addEventListener('toggle',ev=>{
  if(ev.target.matches('.apBasic[open]'))ev.target.querySelectorAll('.apSubnet').forEach(compute)
 },true)
 document.addEventListener('click',ev=>{
  const btn=ev.target.closest('[data-hop],[data-forward]')
  const panel=btn?.closest('[data-route]')
  if(!panel)return
  const rows=routes[panel.dataset.route]
  const buttons=[...panel.querySelectorAll('[data-hop]')]
  const current=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true')
  const next=btn.hasAttribute('data-hop')?Number(btn.dataset.hop):(current+1)%rows.length
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===next)))
  const fault=bootCases[panel.querySelector('[data-failure]')?.value]
  panel.querySelector('[role=status]').textContent=fault?
   (next===fault[1]?'Correct. '+fault[2]:'Try again. '+rows[next][0]+' · '+fault[3]):rows[next].join(' · ')
  panel.querySelector('[data-forward]').textContent=next===rows.length-1?'Start again':'Next step'
 })
 function render(path,d,i){
  if(path==='core2')return i===2?windowsTools():''
  if(Number(d)===2)return i===1?subnet():i===4?journey('web'):''
  if(Number(d)===3)return i===1?motherboardMap():i===2?storageMap():i===4?journey('boot'):''
  return ''
 }
 return {render}
})()
