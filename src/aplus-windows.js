const bootCases=[
 ['The tower has no lights or fan movement. Its power strip is switched off.',0,'Check the power path before testing firmware or starting recovery.','Which stage supplies energy to the board?'],
 ['The board stops at a memory diagnostic light before listing drives.',2,'POST is checking memory. Follow the board manual and disconnect power before reseating parts.','The machine is checking hardware before choosing a disk.'],
 ['Startup checks pass. The intended SSD is missing from the firmware storage list.',3,'The boot device must be detected before its loader can run. Check power and connections safely.','The machine cannot see the disk itself.'],
 ['The disk is detected and selected. Recovery reports a missing Windows boot manager file.',4,'The bootloader cannot start Windows. Check approved recovery options and backup status.','The disk is visible, but the startup program on it cannot run.'],
 ['Windows begins loading, then loses video after a driver update. Safe Mode still works.',5,'The normal operating system loads additional drivers. Review the update before considering rollback.','Startup has already passed the firmware and loader.']
]
// A fictional Windows support desk. All actions stay inside the widget.
const windowsTools = (() => {
 const tools = [
  ['Task Manager', 'A laptop slows down only while a report exports. Which process should you investigate during the slowdown?',
   ['Process', 'CPU', 'Memory'], [
    ['Editor', '4%', '240 MB', 'Memory use is higher here, but its processor load is low. Look at CPU during export.'],
    ['Report export', '88%', '175 MB', 'This process uses most of the processor while the symptom occurs. Compare load before and after the export. Save work before considering any interruption.'],
    ['Print queue', '1%', '12 MB', 'The queue is using little processor time. Compare the CPU column before changing a service.']
   ], 1, 'CPU is processor use. Memory holds work in progress. These numbers are a snapshot of selected processes.'],
  ['Device Manager', 'A meeting app and a second camera app both fail after an update. Which device should you inspect first?',
   ['Device', 'Status', 'Driver date'], [
    ['Microphone', 'Working', '5 Feb', 'Audio input is healthy. Compare the camera status for a shared video problem.'],
    ['Display adapter', 'Working', '8 Feb', 'The screen is working. Look for a failure on the device that captures video.'],
    ['Integrated camera', 'Cannot start (Code 10)', '8 Feb', 'Both apps depend on this camera. Check recent driver changes and hardware status. Code 10 alone does not prove a bad driver.']
   ], 2, 'A driver lets Windows communicate with hardware. The driver date is not necessarily its installation date.'],
  ['Event Viewer', 'A document editor closed at 14:12 yesterday. Select the event most useful for identifying the failing program.',
   ['Time', 'Log', 'Event'], [
    ['14:12', 'Application', 'Application Error · Editor.exe', 'The program and time match. Read the error details and compare with another crash before proposing a fix.'],
    ['14:12', 'System', 'Print Spooler entered running state', 'This records a service starting. The time matches but the event does not identify an editor failure.'],
    ['14:30', 'Application', 'Update completed', 'A later update cannot explain the earlier crash on timing alone. Match the program and time.']
   ], 0, 'Application records program events. System records operating system, driver and service events.'],
  ['Disk Management', 'A known 500 GB data disk is online but the Data volume is missing from File Explorer. Which region deserves a drive-letter check?',
   ['Region', 'Size', 'Status'], [
    ['Recovery', '1 GB', 'Healthy · no letter', 'A recovery partition normally stays hidden. Do not expose it just because it has no letter.'],
    ['Data', '399 GB', 'Healthy · NTFS · no letter', 'The expected data volume exists. Confirm its identity, purpose and backup before requesting an unused letter. Formatting risks losing files.'],
    ['Unallocated', '100 GB', 'No volume', 'Unallocated space is outside a volume. Creating a new volume would not expose the existing Data files.']
   ], 1, 'A partition is a region of a disk. NTFS organizes Windows files. A drive letter gives a volume a location such as D:.'],
  ['Reliability Monitor', 'The editor first failed on Wednesday. Select the preceding change worth comparing with the crash details.',
   ['Day', 'Type', 'Details'], [
    ['Monday', 'Status', 'No recorded failures', 'This establishes a baseline. Look for a change to the affected program between Monday and Wednesday.'],
    ['Tuesday', 'Installation', 'Editor updated', 'The update came before the first failure. Compare versions and check the Application log. A sequence of events is not proof of cause.'],
    ['Wednesday', 'Application failure', 'Editor stopped working', 'This identifies the first symptom. Look back one day for a change to investigate.'],
    ['Thursday', 'Windows failure', 'Unexpected shutdown', 'Investigate this separately. It happened after the first editor crash.']
   ], 1, 'On Windows, Run → perfmon /rel opens stability history. This simplified timeline groups changes and failures by day.'],
  ['Network settings', 'The local printer works, but other networks are unreachable even by address. The approved router is 10.8.3.1. Which field needs attention?',
   ['Setting', 'Current', 'Expected'], [
    ['IPv4 address', '10.8.3.25', '10.8.3.25', 'The device address matches the plan and the local printer responds. Check the route to other networks.'],
    ['Subnet mask', '255.255.255.0', '255.255.255.0', 'The mask matches the approved local network. Which field directs traffic outside it?'],
    ['Default gateway', 'Missing', '10.8.3.1', 'The gateway is the router used for other networks. Confirm how this device gets its settings, restore the approved configuration and test both paths.']
   ], 2, 'IPv4 identifies a network interface. The mask determines which destinations are local. The gateway carries traffic beyond the local network.'],
  ['Services', 'Several apps cannot queue print jobs. Choose the background service most directly related to this symptom.',
   ['Service', 'State', 'Startup'], [
    ['Print Spooler', 'Stopped', 'Automatic', 'The spooler queues jobs. Check why it stopped, then start it if authorized and print a test page. Check the log if it stops again.'],
    ['Windows Audio', 'Running', 'Automatic', 'This service handles sound, not the print queue. Its current state is running.'],
    ['Bluetooth Support', 'Stopped', 'Manual', 'A manual service can be idle by design. Focus on the service that queues jobs for multiple apps.']
   ], 0, 'State describes what is happening now. Startup describes when Windows should launch the service.']
 ]
 const esc = escapeText
 function draw(i,done){
  const [name,question,head,rows] = tools[i]
  return `<div class="wtPane" data-wt-index="${i}" data-wt-done="${done.join(',')}">
   <p>Windows simulation · ${done.length} of ${tools.length} checked</p>
   <div class="wtMenu" role="group" aria-label="Windows tools">${tools.map(([title],j)=>`<button type="button" data-wt-open="${j}" class="secondary" aria-pressed="${i===j}">${esc(title)}${done.includes(j)?' · Done':''}</button>`).join('')}</div>
   <h3 tabindex="-1">${esc(name)}</h3><p>${esc(tools[i][5])}</p><p><strong>${esc(question)}</strong></p>
   <div class="wtRows">${rows.map((r,j)=>`<button type="button" class="secondary" data-wt-pick="${j}">${head.map((h,k)=>`<span><small>${esc(h)}</small>${esc(r[k])}</span>`).join('')}</button>`).join('')}</div>
   <p role="status" aria-atomic="true"></p>
   ${apTools.report(tools[i])}<div class="wtMenu"><button type="button" class="secondary" data-wt-next hidden>Next tool</button><button type="button" class="secondary" data-wt-reset>Restart simulation</button></div>
  </div>`
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button'),box=b?.closest('.wtDesk')
  if(!box||b.hasAttribute('data-report'))return
  const pane=b.closest('.wtPane'),i=Number(pane.dataset.wtIndex)
  const done=pane.dataset.wtDone.split(',').filter(Boolean).map(Number)
  if(b.hasAttribute('data-wt-pick')){
   const j=Number(b.dataset.wtPick),ok=j===tools[i][4]
   if(ok&&!done.includes(i)){
    done.push(i)
    pane.dataset.wtDone=done.join(',')
    pane.querySelector('p').textContent='Windows simulation · '+done.length+' of '+tools.length+' checked'
    pane.querySelector('[aria-pressed="true"]').textContent=tools[i][0]+' · Done'
   }
   pane.querySelector('[role=status]').textContent=(ok?'Correct. ':'Try again. ')+tools[i][3][j][3]+(ok&&done.length===tools.length?' All seven cases checked.':'')
   pane.querySelector('[data-wt-next]').hidden=!ok||done.length===tools.length
   return
  }
  const reset=b.hasAttribute('data-wt-reset')
  const index=reset?0:b.hasAttribute('data-wt-next')?tools.findIndex((_,n)=>!done.includes(n)):Number(b.dataset.wtOpen)
  if(!tools[index])return
  box.innerHTML=draw(index,reset?[]:done)
  box.querySelector('h3').focus()
 })
 const render=()=>'<section class="wtDesk" aria-label="Windows tool practice">'+draw(0,[])+'</section>'
 render.register=add=>tools.forEach((row,i)=>add(row,'220-1202-tool-'+i,'220-1202 Windows tools','1.0',row[1]))
 return render
})()
