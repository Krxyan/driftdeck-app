// Reports have no imported HTML. PDF pages are drawn offline to preserve Unicode
// and the captured dashboard image without fonts, drivers or external services.
const SignalReport=(()=>{
 const W=SignalWorld,E=SignalEngine
 const fields=[
 ['Conclusion','Impact and uncertainty','Recommendations and owner'],
 ['Findings','Impact and contributing factors','Preventive changes'],
 ['Resolution','Service impact','Follow-up and owner'],
 ['Reason for change','Expected impact and risk','Implementation and rollback'],
 ['Decision','Scope and unknowns','Next shift and owner'],
 ['Summary','Business impact','Decision requested']]
 const describe=(r,i)=>[r.conclusion,r.impact,r.advice][i]||'—'
 function capture(p){
  // Same renderer is used by the workspace and both export formats.
  const c=document.createElement('canvas');c.width=760;c.height=252
  const x=c.getContext('2d')
  x.fillStyle='#1d1f22';x.fillRect(0,0,c.width,c.height)
  x.fillStyle='#d0d2d5';x.font='600 22px Geist, sans-serif'
  x.fillText('Aster Relay    /    Recorded screen',26,37)
  x.fillStyle='#f1f3f6';x.font='18px monospace'
  p.excerpt.split('\n').forEach((line,i)=>x.fillText(line,26,76+i*25,700))
  return c
 }
 function blocks(w,s,run){
  const r=s.report,out=[],push=(kind,text,extra)=>out.push({kind,text,extra})
  push('title',W.templates[r.template]);push('sub',w.tag+'   /   '+w.company.name+'   /   '+run.mode+'   /   '+(s.closed?'Submitted':'Draft'))
  push('h','Case record')
  push('p',w.title+'   ·   '+W.format(w.base)+' UTC   ·   '+w.company.lead)
  if(s.ops)Operations.report(w,s,push)
  else if(s.pay)Benefits.report(w,s,push)
  else if(s.mail)InvoiceCase.report(w,s,push)
  else if(r.template!==5)push('p',E.choices[r.verdict]+'   ·   '+(r.host||'—')+'   ·   '+(r.session||'—')+'   ·   Accepted at '+(r.time||'—')+' UTC')
  if(!s.ops&&!s.pay&&!s.mail&&r.template!==5)push('p','Relay finding   ·   '+E.labelCause[r.cause])
  fields[r.template].forEach((label,i)=>{
   push('h',label);push('p',describe(r,i))
   if(!i)push('sub','Sources   '+(r.cite.map(id=>id+(s.pins.some(p=>p.id===id)?'':' (removed)')).join(', ')||'—'))
  })
  if(r.template===5){
   push('h','Operational status')
   push('p',s.loss+' staff-minutes of disruption · '+(s.ops?(Operations.pass(s.ops.verified)?'Verified':'Verification outstanding'):s.pay?(s.pay.checked?'Batch reconciled':'Batch unverified'):s.mail?(s.mail.checked?'Mailbox state checked':'Mailbox state unverified'):s.verified?'Delivery verified':'Delivery unverified')+' · '+(s.escalated?'Escalation accepted':'No escalation on record'))
   return out
  }
  push('h','Linked hypotheses')
  if(!s.claims.length)push('p','—')
  for(const c of s.claims)push('p',w.stamp(c.sim)+'   '+E.confidence[c.level]+'   ['+c.ids.join(', ')+']   '+c.text)
  if(s.ops)Operations.appendix(w,s,push)
  else if(s.pay)Benefits.appendix(w,s,push)
  else if(s.mail)InvoiceCase.appendix(w,s,push)
  else{
  push('h','Change record');push('p','Plan   ·   '+(s.draft.plan||'—'));push('p','Verification note   ·   '+(s.draft.fix||'—'))
  for(const c of s.changes)push('log',w.stamp(c.sim)+'  '+c.method+'  '+c.after.map((v,i)=>W.configOptions[i][v]).join(' / '))
  }
  push('h','Evidence register')
  for(const p of s.pins.slice().sort((a,b)=>a.time.localeCompare(b.time))){
   push('sub',p.id+'  /  Captured at event #'+p.event+'  /  '+p.source)
   push('log',p.excerpt)
   if(p.type==='image')push('image',p.id,p)
  }
  push('h','Analyst timeline · UTC')
  for(const e of s.events)if(!['draft','tool','side','sort','report','filter','search','command'].includes(e.type)){
   push('log',w.stamp(e.sim)+'   #'+e.id+'   '+e.desc+(e.type==='send'?'   '+e.observed:'')+(e.responses.length?'   /   '+e.responses.join(' '):''))
  }
  push('sub','Simulation only   ·   '+w.tag+'   /   Seed '+run.seed+'   /   Branch '+(run.events[s.closedAt-1]?.branch??run.events.at(-1)?.branch??0))
  return out
 }
 const notice='Fictional training simulation · Driftdeck'
 function md(blocks){
  const safe=t=>t.replaceAll('\\','\\\\').replace(/([#*>_~!`\[\]()<|+-])/g,'\\$1').replace(/\n/g,'  \n')
  return notice+'\n\n'+blocks.map(b=>b.kind==='image'?'![Captured '+b.text+']('+capture(b.extra).toDataURL()+')':b.kind==='log'?'    '+b.text.replaceAll('\n','\n    '):(b.kind==='title'?'# ':b.kind==='h'?'## ':'')+safe(b.text)).join('\n\n')+'\n'
 }
 function pdf(blocks){
  const bytes=s=>new TextEncoder().encode(s),objects=[],pages=[]
  const canvas=document.createElement('canvas');canvas.width=1240;canvas.height=1754
  const ctx=canvas.getContext('2d')
  let y=0
  const type=(font,color='#2b2d30')=>{ctx.font=font;ctx.fillStyle=color}
  function start(){
   ctx.fillStyle='#ffffff';ctx.fillRect(0,0,1240,1754)
   type('600 23px Geist, sans-serif','#5e6063');ctx.fillText(notice,90,78)
   ctx.fillText('Linden Transit     /     '+(pages.length+1),881,78)
   ctx.fillRect(90,103,1060,2);y=171
  }
  function finish(){
   const str=atob(canvas.toDataURL('image/jpeg',0.92).split(',')[1])
   pages.push(Uint8Array.from(str,v=>v.charCodeAt(0)))
  }
  function room(height){if(y+height>1686){finish();start()}}
  start()
  for(const b of blocks){
   if(b.kind==='image'){room(300);ctx.drawImage(capture(b.extra),90,y,760,252);y+=292;continue}
   const [font,step,color]=({title:['500 60px Newsreader, Georgia',77],h:['600 32px Geist, sans-serif',47,'#3e4043'],sub:['500 23px Geist, sans-serif',35,'#5d5f62'],log:['21px monospace',31],p:['25px Geist, sans-serif',37]})[b.kind]
   if(b.kind==='h'){y+=18;room(170)}
   if(b.kind==='sub')room(200)
   const line=txt=>{room(step);type(font,color);ctx.fillText(txt,90,y,1060);y+=step}
   for(let part of b.text.split('\n')){
    type(font,color)
    let acc=''
    for(const word of part.split(/(\s+)/)){
     if(ctx.measureText(acc+word).width>1050&&acc){line(acc);acc=''}
     if(ctx.measureText(word).width<1050)acc+=word
     else for(const ch of word){if(ctx.measureText(acc+ch).width>1050){line(acc);acc=''}acc+=ch}
    }
    line(acc)
   }
   y+=12
  }
  finish()
  objects.push(['<< /Type /Catalog /Pages 2 0 R >>'],['<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>'])
  pages.forEach((img,i)=>{
   const n=3+i*3,draw='q 595 0 0 842 0 0 cm /P Do Q'
   objects.push(['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /P '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>'],
    ['<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+img.length+' >>\nstream\n',img,'\nendstream'],
    ['<< /Length '+draw.length+' >>\nstream\n'+draw+'\nendstream'])
  })
  const parts=[],offsets=[]
  let size=0
  function emit(data){const part=typeof data==='string'?bytes(data):data;size+=part.length;parts.push(part)}
  emit('%PDF-1.4\n')
  objects.forEach((list,i)=>{offsets.push(size);emit((i+1)+' 0 obj\n');list.forEach(emit);emit('\nendobj\n')})
  const base=size
  emit('xref\n0 '+(objects.length+1)+'\n0000000000 65535 f \n')
  offsets.forEach(v=>emit(String(v).padStart(10,'0')+' 00000 n \n'))
  emit('trailer\n<< /Size '+(objects.length+1)+' /Root 1 0 R >>\nstartxref\n'+base+'\n%%EOF\n')
  return new Blob(parts,{type:'application/pdf'})
 }
 function save(w,s,run,ext){
  const list=blocks(w,s,run)
  const blob=ext==='json'?new Blob([JSON.stringify({fictional:true,run},null,2)],{type:'application/json'}):ext==='pdf'?pdf(list):new Blob([md(list)],{type:'text/markdown'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download='Driftdeck-'+w.tag+'.'+ext
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 return {fields,blocks,save,capture}
})()

