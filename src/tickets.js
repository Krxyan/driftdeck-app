// Local work orders. Each field lists its valid setting, alternatives and coaching.
function ticketSpec(id,seed){
 const alt=seed%2,n=10+seed%190,v=10+10*(seed%7)
 const f=(name,want,others,why)=>[name,String(want),others.map(String),why]
 const pair=(label,a,b,why)=>f(label,alt?a:b,[alt?b:a],why)
 const make=(name,goal,command,evidence,fields,ok)=>({name,goal,command,evidence,fields,ok})
 const band=alt?'2.4 GHz':'5 GHz',load=alt?420:580
 switch(id){
 case 0:return make('Mobile settings','Connect the tablet to a phone hotspot and pair its assigned scanner.','show radio',
  'Tablet supports '+band+' only. Scanner BT-'+n+'. Carrier online. No upstream Wi-Fi.',[
  f('Uplink','Cellular',['Airplane mode','Wi-Fi only'],'Use the working carrier link.'),
  pair('Hotspot band','2.4 GHz','5 GHz','Match the tablet radio.'),
  f('Scanner','BT-'+n,['BT-'+(n+1),'Accept any'],'Confirm the scanner label before pairing.')],'Scanner paired · tablet online')
 case 1:return make('Adapter settings','Recover the reserved address and open the intranet by name.','ipconfig /all',
  'Administrator plan: DHCP reservation 192.0.2.'+([53,54].includes(n)?n+150:n)+'/24 · router .1 · internal DNS .'+(alt?53:54)+'.',[
  f('Address source','DHCP',['Static 10.1.1.2','Link local'],'Request the reservation from DHCP.'),
  f('Gateway','192.0.2.1',['192.0.3.1','None'],'The router must be local.'),
  pair('DNS','192.0.2.53','192.0.2.54','Use the private zone resolver.')],'Lease valid · gateway reached · intranet resolves')
 case 2:return make('Bench build','Build a compatible PC with 20% power headroom. Pick the smallest sufficient supply and cooler.','post',
  'Board '+n+' · '+(alt?'AM4 / DDR4':'AM5 / DDR5')+' · M.2 PCIe only · peak '+load+' W · CPU '+(alt?95:145)+' W.',[
  pair('CPU socket','AM4','AM5','The processor must match the motherboard socket.'),
  pair('Memory','DDR4','DDR5','DIMM keying must match the board generation.'),
  f('System drive','M.2 NVMe',['M.2 SATA','mSATA'],'This slot carries PCIe only.'),
  f('Supply',alt?'550 W':'750 W',alt?['450 W','750 W']:['550 W','650 W'],'Peak × 1.2 = '+load*1.2+' W. Round up.'),
  f('Cooler',alt?'105 W':'160 W',alt?['65 W','160 W']:['65 W','105 W'],'Allow for the processor heat rating.')],'POST passed · drive detected · thermal test stable')
 case 3:return make('UEFI setup','Start the signed deployment image and run a guest with platform protections.','show firmware',
  'Media via '+(alt?'USB':'PXE')+'. Hardware virtualization, trusted keys and signed boot required.',[
  pair('Boot first','USB','PXE','Select the available image source.'),
  ...['CPU virtualization','Secure Boot','TPM 2.0'].map(k=>f(k,'Enabled',['Disabled'],k+' is required by this deployment.'))],'Signature verified · key storage ready · guest running')
 case 4:return make('Repair bench','Restore video, cooling and link without replacing working components.','diagnose',
  'GPU output '+(alt?'HDMI':'DP')+'. Switch port good. Lead A has an open pair. Fan unplugged.',[
  pair('Input','HDMI','DP','Follow the connected GPU output.'),
  f('Patch lead','Tested B',['Damaged A','Disconnected'],'A broken conductor prevents reliable link.'),
  f('Cooling','Power down and reconnect',['Ignore warning','Replace SSD'],'Restore airflow before testing.')],'Video and link up · temperature stable')
 case 5:return make('Windows support','Fix slow logon and restore printing without disabling protection.','tasklist',
  'tasklist (image name): Sync'+n+'.exe · Task Manager at sign-in: Sync'+n+' uses 94% CPU · Services: Print Spooler stopped · Device Manager: printer '+(alt?'driver error. Event log: driver failed after update':'working properly')+'.',[
  f('Startup','Disable Sync'+n,['Disable protection','Keep all'],'Isolate the measured startup load.'),
  f('Spooler','Automatic and running',['Stopped','Disabled'],'The print queue needs a running service.'),
  pair('Printer driver','Roll back','Keep current','Change only a driver with evidence of regression.')],'Sync disabled for next sign-in · test page delivered')
 case 6:return make('Laptop protection','Prepare an encrypted travel laptop with viewer access only.','manage-bde -status',
  'Asset '+n+' (initial): Fully Decrypted, Protection Off · Recovery policy requires '+(alt?'directory':'management vault')+' escrow · Choose Encrypted for full encryption with protection on. Suspended leaves data encrypted with protection off.',[
  pair('Key escrow','Directory','Management vault','Use the approved external recovery store.'),
  f('Volume','Encrypted',['Cleartext','Suspended'],'Check protection as well as encryption. A suspended drive can still be encrypted.'),
  f('Borrower','Standard viewer',['Administrator','Shared owner'],'Grant only the required rights.')],'Recovery verified · protected · viewer access confirmed')
 case 7:return make('Support call','Restore an application without losing unsynced work.','ask scope',
  (alt?'Only one profile fails. A clean profile works.':'All profiles fail after a broken installation.')+' Caller can test now.',[
  f('Before repair','Save and request consent',['Force restart','Clear local data'],'Protect unsynced work.'),
  pair('Repair','Repair profile settings','Repair installation','The clean account comparison isolates the fault.'),
  f('Confirm','Reopen original file',['Check uptime','Close immediately'],'Verify the original workflow with the caller.')],'Customer confirms file opens · data intact')
 case 8:return make('Change desk','Schedule the approved change and prove Wednesday recovery. Use the minimum complete backup chain.','show change',
  'CHG-'+n+' · approved '+(alt?'18:00':'22:00')+' UTC. Sunday full then daily '+(alt?'incremental':'differential')+' backups.',[
  pair('Window','18:00','22:00','Use the approved slot.'),
  pair('Restore chain','Full + Mon + Tue + Wed','Full + Wed','Each incremental depends on previous increments. A differential needs just the full.'),
  f('Evidence','Isolated test restore',['File exists','Job started'],'Compare recovered files before closure.')],'Isolated restore · Wednesday files match the backup')
 case 9:{
  const p=25+seed%5,size=2**(32-p),base=Math.floor(n/size)*size,last=base+size-1
  return make('Subnet planner','Flip the mask bits. Assign the first usable gateway and broadcast by final octet.','show address',
   'Host 192.0.2.'+(base+1+seed%(size-2))+'/'+p+' · block size = 2 raised to the number of host bits.',[
   f('Mask',256-size,Array.from({length:256},(_,i)=>i).filter(i=>i!==256-size),'Set the first '+(p-24)+' bits.'),
   f('Gateway',base+1,[base,last,last-1],'Use the first address after the network boundary.'),
   f('Broadcast',last,[base,base+1,last-1],'Set every host bit to one.')],(size-2)+' usable addresses · gateway reached')
 }
 case 10:return make('Switch path','Attach an untagged host and carry only its VLAN to switch B.','show vlan',
  'Host assigned VLAN '+v+'. Switch B expects tagged frames. Destination in same VLAN.',[
  f('Host port','Access '+v,['Access '+(v+10),'Trunk'],'Map untagged frames to the assigned VLAN.'),
  f('Uplink','802.1Q trunk',['Access','Shutdown'],'The peer expects tags.'),
  f('Allowed VLAN',v,[v+10,'All'],'Limit forwarding to the requested VLAN.')],'Switch B reached · four replies')
 case 11:return make('Monitoring desk','Align the timeline and restore baseline latency.','show log',
  'Baseline 10 ms. Port '+n+' · '+(alt?'CRC +98 at 15% load':'CRC +0 at 99% load, queue drops +92')+'. Collector clock +6 minutes.',[
  f('Clock','Sync NTP',['Clear logs','Disable collector'],'Compare timestamps against a trusted clock.'),
  f('Interface',n,[n-1,n+1],'Correlate the port with the event.'),
  pair('Action','Replace damaged lead','Reschedule bulk transfer','CRC errors suggest physical damage. Saturation suggests congestion.')],'Counters stable · 10 ms · clocks aligned')
 case 12:return make('Policy table','Allow only the requested service from staff. Deny everything else. Watch the four test packets.','show policy',
  'Staff 192.0.2.0/24 · guest 198.51.100.0/24 · requested TCP '+(alt?443:22)+' · first match wins.',[
  f('Permit source','Staff',['Guest','Any'],'Avoid broader access.'),
  f('Permit port',alt?443:22,[alt?22:443,'Any'],'Limit the destination service.'),
  f('Order','Permit then deny',['Deny then permit'],'Place the narrow permit before the broad deny.')],'Policy verified · only the requested flow passes')
 case 13:return make('Path investigation','Locate the first persistent degradation and validate the repair.','traceroute',
  'Gateway 2 ms · edge '+(alt?'90 ms, queue full':'3 ms, clean')+' · destination '+(alt?'102 ms, loss 8%':'85 ms, radio retries 43%')+'. DNS 1 ms.',[
  pair('Fault boundary','Edge','Remote wireless','Find the first sustained change in delay.'),
  pair('Repair','Shape bulk traffic','Move to clear channel','Distinguish queue pressure from radio interference.'),
  f('Validation','Repeat application and path tests',['Gateway only','DNS only'],'A local probe cannot prove end-to-end service.')],'Application healthy · zero loss · stable 12 ms')
 }
}
