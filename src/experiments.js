const demos={
 0:[['UserRound','Stranger','LockKeyhole','Access denied','Switch to owner','UserRound','Owner','FileText','Statement visible','A permission check lets the owner read the statement while blocking a stranger.'],
 ['FileText','Sent · $50','FileCheck2','Received · $50','Change amount','FileText','Sent · $50','OctagonAlert','Received · $500','A changed amount breaks integrity even if nobody else has seen the transaction.'],
 ['Server','Main offline','Ban','Service down','Use standby','Server','Standby online','Activity','Service available','A working standby can keep the service reachable while the main server is repaired.']],
 1:[['Laptop','10.0.0.8','Server','192.0.2.20','Show reply','Server','192.0.2.20','Laptop','10.0.0.8','The left side is the source and the right side is the destination. The roles reverse for the reply.']],
 3:[['Laptop','portal.example','Globe','192.0.2.20','Change the name','Laptop','typo.example','CircleHelp','NXDOMAIN','An unknown name can fail even when the resolver and network are reachable.']],
 7:[['Fingerprint','Sam signs in','CircleCheck','Identity verified','Request payroll','UserRound','Sam signed in','LockKeyhole','Access denied','The identity check succeeded. A different decision governs payroll permission.']],
 8:[['UserCheck','Known user','Laptop','Managed device','Use personal laptop','UserCheck','Known user','Ban','Device denied','A trusted identity does not satisfy a managed-device requirement on its own.']],
 13:[['Globe','pay.example','BadgeCheck','pay.example','Try another host','Globe','mail.example','OctagonAlert','pay.example','Compare the requested hostname on the left with the certified name on the right.']],
 26:[['UserRound','Visitor','Wifi','Guest Wi-Fi','Try the database','UserRound','Visitor','Ban','Access denied','The guest zone permits internet use but blocks direct paths to protected records.']],
 33:[['Server','Server A','Activity','Main in use','Simulate outage','Server','Server B','Activity','Spare in use','An independent standby can serve users when the active component stops.']],
 41:[['KeyRound','Password','KeyRound','PIN','Swap the PIN','KeyRound','Password','Fingerprint','Fingerprint','Password and PIN both use knowledge. A fingerprint introduces a different factor type.']],
 43:[['MailCheck','SPF pass','MailCheck','DKIM pass','Read the message','Mail','New bank details','Phone','Verify separately','Passing technical checks does not establish that the business request is genuine.']]
}
let demoOn=false
function demoContent(){
 const a=(demos[day]||[])[day===0?section:0]
 if(!a)return ''
 const [left,lt,right,rt]=a.slice(demoOn?5:0)
 return `<div class="demoScene"><div>${I(left,22)}<strong>${lt}</strong></div><div class="pathLine">${I('ArrowRight',23)}</div><div>${I(right,22)}<strong>${rt}</strong></div></div>
 <div class="between"><span role="status">${demoOn?a[9]:day===1?'Source on the left, destination on the right.':'Change the scenario to see the effect.'}</span>${B('simulate',demoOn?'Reset example':a[4],'secondary')}</div>`
}
function experiment(){
 if(section===3&&day===11)return `<div class="interactive"><h3>Compare SHA-256 fingerprints</h3><p>Change a letter in the second input. Hashing happens locally.</p>${['hello','Hello'].map((v,i)=>`<label class="field">Sample ${i+1}<input type="text" value="${v}" autocomplete="off" class="digest" maxlength="64"></label><output class="hash" id="hash${i}"></output>`).join('')}<div id="match" role="status"></div></div>`
 if(section===3&&[32,34,46].includes(day)){
 const [name,end,start]=day===32?['Hours since last backup',24,18]:day===34?['Recovery time in minutes',240,140]:['Expected incidents per year',4,0.5]
 return `<div class="interactive"><label for="measure">${name}</label><input type="range" id="measure" min="0" max="${end}" step="${day===46?.5:1}" value="${start}"><output for="measure" id="metrics"></output></div>`
 }
 if(section<3&&demos[day])return `<div class="interactive" id="demo">${demoContent()}</div>`
 return ''
}
async function hashes(){
 let a=Array.from(document.querySelectorAll('.digest'));if(!a.length)return
 if(!globalThis.crypto?.subtle){$('#match').textContent='Hashing unavailable here. Use the optional CyberChef link for these samples.';return}
 const result=await Promise.all(a.map(async t=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t.value))),b=>b.toString(16).padStart(2,'0')).join('')))
 if(a[0]!==document.querySelector('.digest'))return
 result.forEach((x,i)=>$('#hash'+i).textContent=x)
 $('#match').textContent=result[0]===result[1]?'These fingerprints match.':'Different input, different fingerprint.'
}
function refreshLab(){
 if($('#measure')){
 const v=Number($('#measure').value),difference=v-(day===32?4:120)
 $('#metrics').textContent=day===46?'$4,000 × '+v+' = $'+(4000*v).toLocaleString('en-US')+' per year':v+(day===32?' hours · ':' minutes · ')+(difference>0?difference+' over target':'Within target')
 }
 hashes()
}
document.addEventListener('input',e=>{if(e.target.matches('#measure,.digest'))refreshLab()})
document.addEventListener('click',e=>{if(e.target.closest('[data-act="simulate"]')){demoOn=!demoOn;$('#demo').innerHTML=demoContent();document.querySelector('[data-act="simulate"]').focus()}})
