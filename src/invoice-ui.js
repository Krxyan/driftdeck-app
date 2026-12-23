// The mail viewer renders fixed text fields only. Nothing is navigable or executable.
const InvoiceDesk=(()=>{
 const {icon,b,ib,press,dis,tag,title,meter}=SignalKit,M=InvoiceCase
 const keyIcon=['Mail','Route','FileSearch','ShieldCheck','SquareTerminal','FileText']
 const badge=(w,k,fn)=>fn(w.byKey[k])
 const scope=w=>w.messages.map(v=>v.mid)
 function mailbox(w,s,pin,guide){
  const m=s.mail,mail=M.active(w,s)
  const rowKey=(m.view==='Links'?'url':m.view==='Attachment'?'file':'mail')+mail.mid
  return `<div class="inbox">
   <div class="tray"><div class="trayTitle"><h2>Mail review</h2><span>3</span></div>
   <p class="small">Archive · UTC</p>
   ${w.messages.map(a=>b('letter:'+a.mid,`<span class="sender"><strong>${a.owner}</strong><time>${w.stamp(a.d).slice(0,5)}</time></span><span>${a.subject}</span><span class="envelope"><code>${a.mid}</code>${icon('Paperclip',14)}</span>`,'letterItem '+(a.mid===m.mid?'chosenMail':''),press(a.mid===m.mid)+dis(s.damage))).join('')}
   <div class="vault"><span>${icon('Archive')} Archive</span><span>${s.damage?'Purged':'Read only'}</span></div>
   </div>
   <article class="letterDetail scroller" id="reading">
   ${s.damage?'<h2>Original archive purged</h2><p>Previously pinned snapshots remain available on your evidence board. Gateway receipts are stored separately.</p>':`
    <div class="row spread"><code>${mail.mid} &nbsp; / &nbsp; ${w.stamp(mail.d)} UTC</code>${b('traceMail:'+mail.mid,icon('Route')+' Trace message','subtle')}</div>
    <h2>${mail.subject}</h2>
    <div class="mailIdentity"><span class="initials">${mail.owner.split(' ').map(v=>v[0]).join('')}</span>
     <div><b>${mail.owner}</b><p>records@${mail.from}</p></div>
    </div>
    <nav aria-label="Message parts" class="parts">${['Message','Headers','Links','Attachment'].map(v=>b('inspect:'+v,v,v===m.view?'active':'',press(v===m.view))).join('')}</nav>
    <div class="mailSheet" draggable="true" data-ev="${w.byKey[rowKey]}">
     <div class="row spread"><span class="small">${w.byKey[rowKey]} · ${m.view==='Message'?'Archived extract':m.view}</span>${badge(w,rowKey,pin)}</div>
     ${m.view==='Message'?`<p class="mailProse">${mail.summary}</p>
     <div class="routeCard"><span class="small">Reply address</span><div>office@${mail.reply}</div></div>
     <button type="button" class="mailTarget" data-do="inspect:Links" aria-label="Inspect recorded link to ${mail.url}">${icon('ExternalLink',15)} ${mail.label}<span class="hoverHost">Recorded host · ${mail.url}</span></button>
     ${b('inspect:Attachment',icon('Paperclip')+mail.file+'<span class="small">'+mail.size+'</span>','fileChip')}`:m.view==='Headers'?`<pre>${escapeText(mail.header)}</pre>`:
     m.view==='Links'?`<div class="routeCard"><small>Display text</small><p>${mail.label}</p>${icon('ArrowDown')}<br><small>Recorded destination</small><p>${mail.url}</p></div><p>Archived metadata only. The destination cannot be opened.</p>`:
     `<div class="filePreview"><div>${icon('FileText',27)}<strong>${mail.file}</strong></div>
     <dl><dt>Reference</dt><dd>${mail.ref}</dd><dt>Extract</dt><dd>${mail.details}</dd><dt>Type</dt><dd>${mail.file.endsWith('.pdf')?'PDF document':'CSV record'}</dd><dt>File size</dt><dd>${mail.size}</dd><dt>SHA-256 prefix</dt><dd><code>${mail.digest}…</code></dd></dl></div>
     <p>Static preview. No execution record.</p>`}
    </div>
    ${guide('Compare the reply and link domains to the approved vendor record. Matching subjects can describe different envelopes.')}
    ${b('view:'+w.byKey.vendor,icon('BookOpen')+' Vendor directory','text')}
    ${b('view:'+w.byKey.policy,icon('FileText')+' Handling policy','text')}`}
   </article>
  </div>`
 }
 const proxy=s=>b('proxy',icon('Globe')+(s.proxy?'Web history received':'Request web history · 45s'),'subtle',dis(s.proxy))
 function trace(w,s,pin,guide){
  const m=s.mail,filter=r=>m.trace==='All'||m.trace===r.mid
  const rows=w.events.filter(filter),web=w.rows.filter(r=>r.source==='Proxy'&&s.proxy&&filter(r)).sort((a,b)=>a.d-b.d)
  const profile=x=>w.hosts[x]?.person||'Preview service'
  return `<div class="pad trace"><div class="row spread"><h2>Message trace</h2>${proxy(s)}</div>
   <p>Original gateway outcomes &amp; web history · UTC</p>
   <div class="row filterMail" role="group" aria-label="Message ID">${['All',...scope(w)].map(v=>b('scope:'+v,v,m.trace===v?'active':'',press(m.trace===v))).join('')}</div>
   ${guide('A receipt, a blocked copy and a duplicate describe different outcomes. Inspect the actor behind each web request.')}
   <div class="traceStrip">${['Delivered','Blocked','Quarantined','Duplicate'].map(o=>'<div><b>'+rows.filter(x=>x.outcome===o).length+'</b>'+o+'</div>').join('')}</div>
   <h3>Mail gateway</h3>
   <div class="tableScroll" tabindex="0" aria-label="Gateway records"><table><thead><tr><th>Event</th><th>UTC</th><th>Message</th><th>Mailbox</th><th>Outcome</th><th>Evidence</th></tr></thead><tbody>
   ${rows.map(v=>`<tr draggable="true" data-ev="${w.byKey[v.key]}"><td>${b('view:'+w.byKey[v.key],w.byKey[v.key],'text')}</td><td><code>${w.stamp(v.d)}</code></td><td>${v.mid}</td><td>${profile(v.who)}</td><td>${v.outcome}</td><td>${badge(w,v.key,pin)}</td></tr>`).join('')}
   </tbody></table></div>
   <h3>Web history</h3>
   ${s.proxy?`<div class="tableScroll" tabindex="0" aria-label="Proxy records"><table><thead><tr><th>Event</th><th>UTC</th><th>Message</th><th>Actor</th><th>Device</th><th>Evidence</th></tr></thead><tbody>${web.map(v=>`<tr draggable="true" data-ev="${v.id}"><td>${b('view:'+v.id,v.id,'text')}</td><td><code>${w.stamp(v.d)}</code></td><td>${v.mid}</td><td>${profile(v.who)}</td><td><code>${v.host}</code></td><td>${pin(v.id)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="inset">Web history is held by Web operations. The export takes 45 simulated seconds.</p>'}
  </div>`
 }
 function response(w,s,guide){
  const m=s.mail
  return `<div class="pad dispatch"><div class="row spread"><h2>Mail operations</h2>${b('view:'+w.byKey.policy,icon('BookOpen')+' Policy','text')}</div>
   <p>Each approval applies to one message ID. Quarantine affects the selected mailboxes.</p>
   <div class="row approvals">${scope(w).map(v=>b('authorize:'+v,m.approved.includes(v)?icon('Check')+v+' authorized':'Request '+v+' · 35s','subtle',dis(m.approved.includes(v)))).join('')}</div>
   ${guide('Only inbox receipts are actionable. Keep a copy of the original evidence first.')}
   <div class="row spread"><h3>Mailbox controls</h3><span class="small">${m.held.length} quarantined by you</span></div>
   <div class="mailRows">${w.events.map(v=>`<div class="mailRow">
    <label><input type="checkbox" data-copy="${v.key}" ${m.chosen.includes(v.key)?'checked':''} ${dis(m.held.includes(v.key))}><code>${w.byKey[v.key]}</code> <b>${v.mid}</b> <span>${w.hosts[v.who].person}</span></label>
    ${m.held.includes(v.key)?b('release:'+v.key,'Restore · 12s','text'):b('view:'+w.byKey[v.key],v.outcome,'text')}</div>`).join('')}</div>
   <div class="row spread">${b('hold','Quarantine selected ('+m.chosen.length+') · 20s','primary',dis(!m.chosen.length))}${b('verifyMail','Check live state · 12s','subtle')}</div>
   ${m.checked?'<pre class="inset">'+escapeText(s.events.filter(e=>e.type==='verifyMail').at(-1).observed)+'</pre>':''}
   <hr><h3>Identity follow-up</h3><p>Open an individual review with the identity team.</p>
   <div class="row">${w.people.map(name=>{const i=w.hosts.findIndex(h=>h.person===name),opened=m.follow.includes(i);return b('follow:'+i,(opened?icon('Check'):'')+name+(opened?' · Assigned':' · 18s'),'subtle',dis(opened))}).join('')}</div>
   <hr><div class="row spread">${b('stop','Close as routine · 12s','subtle')}${b('purge','Purge archive…','text',dis(s.damage))}</div>
  </div>`
 }
 function reportFields(w,s,field){
  return `<div class="cfg">${field('session','Message ID',scope(w),true)}${field('host','Browser user',w.people,true)}
  <label>Visit time · UTC<input id="time" data-note="report" maxlength="12" placeholder="hh:mm:ss" value="${escapeText(s.report.time)}"></label></div>
  ${field('cause','Basis for finding',M.causes)}`
 }
 function outcome(w,s){
  return (M.held(w,s)?'Both altered copies removed.':'An altered copy remains accessible.')+' '+(s.mail.follow.includes(w.truth.visitor)?'Visitor follow-up opened.':'Visitor follow-up outstanding.')
 }
 function truth(w,s){
  const t=w.truth,events=w.rows.filter(r=>r.mid===t.target&&['Mail','Gateway','Proxy'].includes(r.source)).sort((a,b)=>a.d-b.d)
  return `<div class="inset"><h3>What happened</h3><p>${t.target} carried the revised instruction. Two mailboxes received it. The duplicate refers to an existing receipt. ${w.hosts[t.visitor].person} generated a browser request at ${w.stamp(t.visitAt)} UTC. The proxy recorded no form fields or proof of account misuse.</p>
  <p>${t.real} was a separate version of the same statement. Its sender details matched the vendor directory.</p></div>
  <details class="pathReview"><summary>Review the delivery trail</summary>${events.map(r=>`<div class="listRow"><code>${w.stamp(r.d)} · ${r.id}</code><span>${r.source==='Mail'?w.vendor:w.hosts[r.who]?.person||'Preview service'}</span><b>${r.outcome||(r.source==='Mail'?'Altered statement':r.who===-1?'Automated check':'Browser visit')}</b></div>`).join('')}</details>`
 }
 function metrics(w,s){
  return meter('Mail','Exposure',M.held(w,s)?'Contained':s.tip?'Disclosed':['Open','Pending','Prolonged','Overdue'][s.progress],s.tip||s.progress>0)
 }
 return {mailbox,trace,proxy,response,reportFields,outcome,truth,keyIcon,metrics}
})()
