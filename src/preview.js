// Launch review against docs/Activity-backlog.md and docs/Roadmap.md.
// The IDs refer to practice workspaces. Courses and investigations have their
// own graded exercises. Only the portfolio shares its IDs with the roadmap.
const previewIds=new Set([
 // Partial event, packet, policy, evidence and shift simulations
 'A1','B1','B2','B4','C1','C2','C3','SHIFT',
 // Classification without consequences, missing branch or replay
 'G01','G03','G05','G06','G07','G09','G11','G19','G22','G26','G27','G28',
 'G29','G30','G31','G33','G35','G37','G42','G43','G49','G53','G56',
 // Evidence or reasoning required by the brief is not yet checked
 'G10','G16','G20','G21','G24','G39','G48','G50','G52','G55','G57','G58','G60',
 'W01','W05','W06','W08','W12',
 // Flowchart, cited dispositions and approval version/expiry
 'P001','P003','P007',
 // Partial reports and single-record follow-ups
 'Q01','Q02','Q03','Q04','Q05','Q06',
 'R01','R02','R03','R04','R05','R06','R07','R08','R09','R10','R11','R12','R13','R14'
])
for(const mission of missions)mission.preview=previewIds.has(mission.id)
projects.forEach((project,i)=>{project.preview=previewIds.has('Q'+String(i+1).padStart(2,'0'))})
const previewLabel=item=>item?.preview?' <small class="eyebrow">Preview</small>':''
const counted=item=>!item.preview
function quickProgress(){
 const total=projects.filter(counted).length
 const done=S.finished.filter((saved,i)=>saved&&counted(projects[i])).length
 return total?` · ${done} of ${total} quick projects finished`:''
}
