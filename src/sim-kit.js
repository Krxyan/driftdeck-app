// Presentation primitives accept case data and action IDs. They neither own a
// scenario nor persist data. The shell supplies the same interface for each tool.
const SignalKit=(()=>{
 const esc=escapeText,E=SignalEngine
 const icon=(key,size=16)=>I(key,size)
 function b(a,text,cls='',attrs=''){return `<button type="button" data-do="${esc(a)}" class="${cls}" ${attrs}>${text}</button>`}
 const ib=(a,k,t,extra='')=>b(a,icon(k,17),'ico '+extra,'title="'+esc(t)+'" aria-label="'+esc(t)+'"')
 const press=v=>'aria-pressed="'+!!v+'"'
 const dis=v=>v?'disabled':''
 const tag=(text,cls='')=>'<span class="badge '+cls+'">'+text+'</span>'
 const opt=(arr,current)=>arr.map((v,i)=>`<option value="${i}" ${String(current)===String(i)?'selected':''}>${esc(v)}</option>`).join('')
 const strOpt=(arr,current)=>arr.map(v=>`<option ${v===current?'selected':''}>${esc(v)}</option>`).join('')
 const title=(txt,sub='')=>`<h2>${txt}</h2>${sub?'<p>'+sub+'</p>':''}`
 function meter(i,k,v,warn=false){return `<div class="metric ${warn?'warn':''}">${icon(i,17)}<span>${k}</span><strong>${v}</strong></div>`}
 function snap(root,target,highlight,allow,submit){
  const q=()=>root.querySelector(highlight)
  root.addEventListener('dragstart',e=>{
   const row=e.target.closest('[data-ev]');if(!row)return
   e.dataTransfer.setData('application/x-driftdeck',row.dataset.ev);e.dataTransfer.effectAllowed='copy'
   q().classList.add('ready')
  })
  root.addEventListener('dragover',e=>{
   if(e.target.closest(target)&&e.dataTransfer.types.includes('application/x-driftdeck')){
    e.preventDefault();e.dataTransfer.dropEffect='copy';q().classList.add('snap')
   }
  })
  root.addEventListener('dragend',()=>q()?.classList.remove('ready','snap'))
  root.addEventListener('drop',e=>{
   e.preventDefault();const id=e.dataTransfer.getData('application/x-driftdeck')
   if(e.target.closest(target)&&allow(id))submit(id)
  })
 }
 function logTable(w,s,items,mode,pinned){
  return `<div class="tableScroll scroller" id="logList" tabindex="0" aria-label="Evidence table"><table><thead><tr><th>${b('sort','UTC '+(s.sort?'↑':'↓'),'text')}</th><th>Source</th><th>Asset</th><th>Record</th><th>Actions</th></tr></thead><tbody>
   ${items.map(r=>`<tr draggable="true" data-ev="${r.id}" class="${s.selected===r.id?'chosen':mode==='Guided'&&(s.pay?['Audit','Directory']:['Identity','Collector']).includes(r.source)?'marked':''}">
   <td><code>${w.stamp(r.d)}</code></td><td>${r.source}</td><td><code>${r.host}</code></td><td>${b('open:'+r.id,`<code>${r.id}</code> ${r.summary}`,'openRecord')}</td>
   <td><div class="flex">${ib('compare:'+r.id,'Columns2','Compare '+r.id,s.split===r.id?'active':'')}${ib('pin:'+r.id,pinned(r.id)?'Check':'Pin',(pinned(r.id)?'Pinned ':'Pin ')+r.id,pinned(r.id)?'active':'')}</div></td></tr>`).join('')}
   </tbody></table>${items.length?'':'<p class="empty">No records match this view. Try clearing the filters.</p>'}</div>`
 }
 function replayRow(e,w,rewind){
  return `<div data-event="${e.id}" class="moment ${e.error?'mistake':''}"><div><code>${w.stamp(e.sim)}</code><small>#${e.id}</small></div>
   <div><b>${esc(e.desc)}</b>${e.observed?'<pre>'+esc(e.observed)+'</pre>':''}${!['start','branch','draft','report','tool','side','filter','search','sort','command'].includes(e.type)?rewind(e.id):''}</div>
   <div>${esc(e.hidden||'')} ${e.responses.map(x=>'<p>'+esc(x)+'</p>').join('')}${e.mentor?'<p class="mentor">'+esc(e.mentor)+'</p>':''}</div></div>`
 }
 function console(s){
  return `<div class="pad terminal"><h2>${s.ops?'Operations console':s.pay?'Payroll console':s.mail?'Mail operations console':'Relay console'}</h2><p>Simulated commands only. Type <code>help</code> for commands.</p>
  <pre id="history" class="scroller">${s.history.map(r=>'desk@linden $ '+esc(r.line)+'\n'+esc(r.output)).join('\n\n')}</pre>
  <div class="prompt"><code>$</code><input id="command" aria-label="Simulated command" maxlength="160" autocomplete="off" spellcheck="false">${b('exec','Run','subtle')}</div></div>`
 }
 function record(r,w,right,badgePin,R){
  return `<section class="record" draggable="true" data-ev="${r.id}"><div class="row spread"><b>${r.id} · ${r.source} &nbsp; <span class="small">${w.stamp(r.d)} UTC</span></b><div class="flex">${badgePin(r.id)}${right?ib('compare:'+r.id,'X','Close comparison'):ib('compare:'+r.id,'Columns2','Keep in split view')}</div></div>
  ${r.type==='image'?'<img src="'+R.capture({excerpt:E.excerpt(w,r)}).toDataURL()+'" alt="'+esc(r.raw)+'">':'<pre>'+esc(r.raw)+'</pre>'}</section>`
 }
 function feed(e,w,mode){
  return `<article class="feed"><time>${w.stamp(e.sim)} UTC</time><b>${esc(e.desc)}</b>${e.responses.map(t=>'<p>'+esc(t)+'</p>').join('')}${e.mentor&&['Guided','Standard'].includes(mode)?'<p class="mentor">Mentor · '+esc(e.mentor)+'</p>':''}</article>`
 }
 function pin(p,w){
  return `<div class="pin" data-ev="${p.id}" draggable="true">
    <div class="row spread">${b('view:'+p.id,p.id+' · '+p.source,'text')}${ib('unpin:'+p.id,'X','Remove '+p.id)}</div>
    <p>${w.byId[p.id].summary}</p><code>${p.time} UTC</code></div>`
 }
 function network(w,s,truth=false){
  const nodes=w.hosts.map((h,i)=>{
   const y=55+i*92,off=s.isolated.includes(i)
   return `<g transform="translate(420 ${y-30})"><rect width="220" height="61" rx="8" class="${off?'island':''}"/><text x="15" y="24">${h.name} · ${off?'Isolated':h.type}</text><text x="15" y="45" class="ip">${h.ip}</text></g>`
  })
  const risk=h=>truth?h.name===w.truth.host:s.pins.some(p=>w.byId[p.id].host===h.name&&['Identity','Endpoint'].includes(p.source))
  const routes=w.hosts.map((h,i)=>{
   const y=55+i*92,d='M 280 193 C 365 193 342 '+y+' 420 '+y,off=s.isolated.includes(i)
   return `<path d="${d}" class="${off?'broken ':''}${risk(h)?'risk':''}"/>${off?'':`<circle r="4" class="packet"><animateMotion dur="${2+i*.5}s" path="${d}" repeatCount="indefinite"/></circle>`}`
  })
  return `<div class="pad">${title(truth?'Confirmed session path':'Network map',truth?'The bold path ends at '+w.truth.host+'. Dashed links indicate isolation.':'Live routing · Dashed links are isolated. Amber paths mark suspected activity in pinned records.')}
   <svg class="map" viewBox="0 0 664 386" role="img" aria-label="Relay links to four devices. The same links and states are listed below.">
   <path d="M 95 193 H 201" class="${s.tip||truth?'risk':''}"/><rect x="10" y="164" width="95" height="58" rx="9"/><text x="32" y="198">Edge</text>
   ${routes.join('')}<rect x="180" y="157" width="105" height="72" rx="10"/><text x="203" y="187">Relay</text><text x="191" y="208" class="ip">${s.fault&&!s.verified?'degraded':'edge-01'}</text>
   ${nodes.join('')}</svg>
   ${truth?'':w.hosts.map((h,i)=>`<div class="listRow"><span><code>${h.name}</code> · ${h.person} · ${h.type}${risk(h)?' · Pinned path':''}</span>${b('contain:'+i,s.isolated.includes(i)?'Restore access':'Isolate · 17s','subtle')}</div>`).join('')}
   </div>`
 }
 return {icon,b,ib,press,dis,tag,opt,strOpt,title,meter,snap,logTable,replayRow,console,record,feed,pin,network}
})()
