// Short study prompts keyed to CompTIA SY0-801 V8, objectives document 2.0.
const objectiveGuide={
 '1.1':['Security concepts and controls','Classify a control by its purpose and by how it is implemented.'],
 '1.2':['Change management','Which version and rollback records would you need after a failed update?'],
 '1.3':['Cryptography','Explain why a salt, a key and a certificate serve different purposes.'],
 '2.1':['Threats and vulnerabilities','Separate a weakness from the event that could cause harm.'],
 '2.2':['Threat actors','Compare motives, resources and capabilities.'],
 '2.3':['Attack vectors and origins','How might a message use an image to redirect someone?'],
 '2.4':['Exposure and vulnerabilities','Explain the risk of a forgotten account with valid credentials.'],
 '2.5':['Signs of malicious activity','Compare physical warning signs with evidence in network logs.'],
 '2.6':['AI risks','Distinguish biased output from a change to training data.'],
 '3.1':['Architecture models','Compare operational risk and cost in two hosting models.'],
 '3.2':['Secure infrastructure','When should a failed control allow traffic through?'],
 '3.3':['Protecting data','Who owns the data and who applies its safeguards?'],
 '3.4':['Resilience and recovery','Can the recovery site handle peak demand during a regional outage?'],
 '4.1':['Mitigating risk','How does isolating an application limit the impact of a failure?'],
 '4.2':['Asset lifecycle','Study gap · Planning, scoping and procurement before an asset enters inventory. What must be checked before a purchase?'],
 '4.3':['Vulnerability management','What evidence belongs in a remediation report?'],
 '4.4':['Monitoring and alerting','When would a monitoring system need mirrored traffic?'],
 '4.5':['Identity and access','Explain the difference between federation and single sign-on.'],
 '4.6':['Security automation','What happens if only part of an automated workflow succeeds?'],
 '4.7':['Incident response','When should an incident team involve an external party?'],
 '4.8':['Investigation evidence','Compare what you can learn from logs and a full system image.'],
 '5.1':['Governance documents','Study gap · Guidelines and recovery plans. When would you consult an implementation guide, a runbook or a continuity plan?'],
 '5.2':['Risk management','How does a business impact analysis guide priorities?'],
 '5.3':['Third-party risk','Which agreement defines a provider’s service commitments?'],
 '5.4':['Compliance','What costs might follow a failure to meet obligations?'],
 '5.5':['Audits and assessments','Define scope and who will assess the evidence.'],
 '5.6':['Security awareness','Choose a training format for two different groups of staff.']
}
function objectiveMap(){
 const rows=Object.entries(objectiveGuide).map(([code,[name,prompt]])=>{
  const lessons=data.flatMap((d,i)=>d.obj===code?[i]:[])
  const ids=bank.flatMap((d,i)=>d.obj===code?[i]:[])
  const mocks=examBank.filter(q=>data[q.l].obj===code).length
  const count=lessons.length
  const status=!count?'No lesson':!mocks?'No mock item':count===1&&mocks===1?'Thin':''
  const links=lessons.map(i=>B('pickDay:'+i,'Lesson '+(i+1)+' · '+data[i].title,'task')).join('')
  const html=`<details class="objectiveRow" data-code="${code}"><summary><span class="objective">${code}</span> ${name}${status?' · <strong>'+status+'</strong>':''}
   <small>${count} lesson${count===1?'':'s'} · ${mocks} mock item${mocks===1?'':'s'} · ${evidenceScore(ids,S.answers).text}</small></summary>
   <p>${prompt}</p>${links}</details>`
  return {status,count,html}
 })
 const gaps=rows.filter(r=>r.status),other=rows.filter(r=>!r.status)
 show('SY0-801 objective map',`<p>${rows.filter(r=>r.count).length} of ${rows.length} objectives have a lesson. Counts use primary lesson tags. Each mock item inherits its lesson’s tag. Scores use your latest practice answers.</p>
 <p>Thin means one lesson and one mock item. Even a tagged lesson can leave subtopics uncovered. Compare the study prompts with the full outline.</p>
 ${resource(2)}${gaps.length?'<h3 class="more">Coverage to check</h3>'+gaps.map(r=>r.html).join(''):''}
 <h3 class="more">Other objectives</h3>${other.map(r=>r.html).join('')}`,'CompTIA Security+ V8')
}
