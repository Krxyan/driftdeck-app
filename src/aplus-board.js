// The board is schematic. A numbered button and its text label perform the same action.
const apBenchMaps=(()=>{
 const parts=[
  ['Processor socket','Upper middle','Holds the CPU, the processor that runs instructions. Match the socket and the board’s processor support list before fitting a cooler.'],
  ['Memory slots','Upper right','Accept RAM modules for temporary working data. Check the memory generation and the manual’s recommended slot pair.'],
  ['PCIe slots','Lower left','PCI Express slots accept expansion cards. A graphics card commonly needs a long slot, space around it and its own power leads.'],
  ['M.2 slot','Above the long expansion slot','A small storage board lies flat here. Check the mounting length and whether the socket supports SATA, PCIe or both.'],
  ['SATA connectors','Lower right edge','Attach the narrow data leads for cabled drives. The wider power lead comes from the power supply.'],
  ['Main board power','Upper right edge','The large 24-pin plug powers the board. A separate cable supplies the processor.'],
  ['CPU power','Top left','This board uses an 8-pin processor power lead. Never substitute a graphics card cable because the wiring differs.'],
  ['CPU fan header','Top middle','A small pin connector powers and monitors the processor fan. Check its label before reconnecting a loose fan lead with power disconnected.'],
  ['CMOS battery','Lower middle','A coin cell keeps the clock running while unplugged. If the clock repeatedly resets after disconnection, check this battery using the service manual.'],
  ['Rear ports','Left edge','The rear input and output panel faces outside the case. Connect devices such as a keyboard or wired network cable here.']
 ]
 const drives=[
  ['SATA hard disk','3.5-inch','SATA','Rotating magnetic platters. Use a matching bay, board data cable and power lead.'],
  ['SATA solid-state drive','2.5-inch','SATA','Flash memory with no moving platters. This model uses a smaller bay but the same two cable types as the hard disk.'],
  ['M.2 SATA drive','M.2 2280','SATA','Flash memory on a board 22 mm wide and 80 mm long. This socket must carry SATA. Power comes through the socket.'],
  ['M.2 NVMe drive','M.2 2280','PCIe','Same dimensions as the M.2 SATA example. NVMe is the storage protocol and PCI Express carries data. Check both the slot and the mounting point.']
 ]
 function label(i){
  const [name,where,why]=parts[i]
  return '<strong>'+escapeText((i+1)+'. '+name)+'</strong> · '+escapeText(where)+'. '+escapeText(why)
 }
 function board(){
  const buttons=diagram=>parts.map(([name,where],i)=>
   '<button type="button" data-board-part="'+i+'" aria-pressed="'+(i===0)+'"'+
   (diagram?' aria-label="'+escapeText((i+1)+'. '+name+' · '+where)+'"':'')+'>'+
   (i+1)+(diagram?'':'. '+escapeText(name))+'</button>').join('')
  return `<section class="apBoard" aria-label="Motherboard explorer">
   <p>Choose a number or a part name. Find the two different power inputs before connecting a processor fan. Layouts vary by model.</p>
   <div class="apBoardPair"><div class="apBoardFace" role="group" aria-label="Desktop board viewed from above">${buttons(true)}</div>
   <div class="apBoardKey" role="group" aria-label="Part names">${buttons(false)}</div></div>
   <p role="status" aria-atomic="true">${label(0)}</p></section>`
 }
 function sketch(i){
  const shape=i<2?
   '<rect x="4" y="3" width="68" height="44" rx="3"/>'+
   (i===0?'<circle cx="31" cy="25" r="18"/><circle cx="31" cy="25" r="3"/><path d="M56 11L35 21L56 17Z"/>':'<rect x="12" y="12" width="47" height="26" rx="2"/>')+
   '<path d="M72 8h4v10h-4m0 5h4v19h-4"/>':
   '<rect x="3" y="15" width="73" height="20" rx="2"/><circle cx="8" cy="25" r="2"/><path d="M70 16v18m3-18v18M15 19h13v12H15zM33 19h13v12H33zM51 19h11v12H51z"/>'
  return '<svg aria-hidden="true" viewBox="0 0 80 50" stroke="currentColor" fill="none" stroke-width="1.5">'+shape+'</svg>'
 }
 function fit(i,k){
  const [,size,bus,tip]=drives[i],target=drives[k]
  const verdict=size!==target[1]?'Different physical format. Check the bay or mounting point.':
   bus!==target[2]?'The length matches, but the connection is incompatible.':'Fits this example. Both format and connection match.'
  return '<strong>'+escapeText(verdict)+'</strong> '+escapeText(tip)
 }
 function storage(){
  return `<section class="apDrives" aria-label="Drive compatibility">
   <p>Choose a computer, then test a drive. Compare both M.2 cards in the same slot. Diagrams show representative devices, not relative size.</p>
   <label>Available connection<select data-ap-slot>${['3.5-inch bay, SATA','2.5-inch bay, SATA','M.2 2280, SATA only','M.2 2280, PCIe NVMe only'].map((x,i)=>'<option value="'+i+'"'+(i===3?' selected':'')+'>'+escapeText(x)+'</option>').join('')}</select></label>
   <div class="apDriveGrid">${drives.map(([name,size,bus],i)=>'<button type="button" data-ap-drive="'+i+'" aria-pressed="'+(i===2)+'">'+sketch(i)+escapeText(name)+'<small>'+escapeText(size+' · '+bus)+'</small></button>').join('')}</div>
   <p role="status" aria-atomic="true">${fit(2,3)}</p></section>`
 }
 function update(root){
  const i=Number(root.querySelector('[data-ap-drive][aria-pressed="true"]').dataset.apDrive)
  root.querySelector('[role=status]').innerHTML=fit(i,Number(root.querySelector('select').value))
 }
 document.addEventListener('click',e=>{
  const hit=e.target.closest('[data-board-part],[data-ap-drive]')
  if(!hit)return
  const root=hit.closest('.apBoard,.apDrives'),i=hit.dataset.boardPart
  root.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(i===undefined?b===hit:b.dataset.boardPart===i)))
  if(i===undefined)update(root)
  else root.querySelector('[role=status]').innerHTML=label(Number(i))
 })
 document.addEventListener('change',e=>{
  if(e.target.matches('[data-ap-slot]'))update(e.target.closest('.apDrives'))
 })
 return {board,storage}
})()
function motherboardMap(){return apBenchMaps.board()}
function storageMap(){return apBenchMaps.storage()}
