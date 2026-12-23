
// Twelve short, deterministic exercises. Inputs are local, bounded selections.
const sprints=[
{kind:'trace',name:'Trace a file read',icon:'Fingerprint',project:2,goal:'Ari says a report opened on L4. Pin the successful sign-in and the matching file read. Use both the person and device to link events.',
rows:[['08:41','Ari · L4','Sign-in failed'],['08:43','Bo · L8','Sign-in accepted'],['08:44','Ari · L4','Sign-in accepted'],['08:45','Ari · L7','Read report'],['08:47','Ari · L4','Read report'],['08:48','Ari · L4','Sign-out']],
target:20,hint:'The failed sign-in never created a session. Check the device on both reads.',why:'The accepted sign-in and read share Ari and device L4, three minutes apart. This links activity to the session. The records alone cannot identify the person at the keyboard.',
ask:'What is the strongest supported conclusion?',choices:['Ari personally approved the read','The L4 session read the report','The report was altered'],answer:2},
{kind:'policy',name:'Build a sign-in policy',icon:'ShieldCheck',project:6,goal:'Staff need a verified second factor and a managed device. Expired identities must stay blocked. Run each test identity against your policy.',
rules:['Require a second factor','Require a managed device','Allow expired accounts','Skip checks for remote staff'],
rows:[['Current · both checks',true],['No second factor',false],['Personal device · remote',false],['Expired · both checks',false]],
test:a=>[true,!a(0),!a(1)||a(3),a(2)],hint:'Treat device trust and a second factor as independent checks. Avoid broad exceptions.',why:'Two independent checks protect active accounts. An expired account fails the eligibility check even when it has both factors.',
ask:'Why include the current staff member in testing?',choices:['To confirm legitimate work is still possible','To decide whether to remove all checks','To identify who owns a password'],answer:1},
{kind:'digest',name:'Verify an archive',icon:'FileCheck2',project:3,goal:'A signed manifest contains a trusted SHA-256 fingerprint. Compare the exact bytes of three fictional archive labels and select the one that matches.',
rows:[['Copy A','archive:471','38e074d6c9d01cec0a8b412753c9f3e19df2ac67fb5780033b62d7595103b22a'],['Copy B','archive:417 ','7020d8e6563e330707cb79ba7d4e7c73c502b27b4cc6bf9cd344b1327258012a'],['Copy C','archive:417','0f60d0eac4ab6f00781782a6b8119008e354a76c0aef72dd6c5cca008fa2f532']],
target:7,hint:'Compare every character of the fingerprint. A trailing space adds a byte.',why:'Only Copy C has the same SHA-256 digest as the trusted manifest. A match supports integrity. Trust in the manifest is a separate requirement.',
ask:'Which copy should pass the integrity check?',choices:['Copy A','Copy B','Copy C'],answer:3},
{kind:'trace',name:'Scope an email report',icon:'MailWarning',project:0,goal:'Find both inbox deliveries for the reported message M8. Pin only delivery records. Keep a separate count of blocked copies and follow-up events.',
rows:[['09:02','M8 · Jo','Delivered'],['09:03','M6 · May','Delivered'],['09:05','M8 · Bo','Quarantined'],['09:06','M8 · Lee','Delivered'],['09:09','M8 · Lee','Visit recorded'],['09:10','M6 · Bo','Delivered']],
target:9,hint:'A web visit is follow-up evidence. Quarantine prevented delivery. Match the message ID first.',why:'Jo and Lee received M8. Lee also has a recorded visit, which warrants follow-up. A visit alone does not establish account takeover.',
ask:'Who needs the first follow-up?',choices:['Bo','Lee','May'],answer:2},
{kind:'planner',name:'Prioritize a repair window',icon:'ListTodo',project:2,goal:'You have 40 minutes for repairs. Choose the combination that removes the most risk points without exceeding the window. Each change has independent benefits in this exercise.',
rows:[['A · Update a kiosk',30,4],['B · Fix a file share policy',25,6],['C · Retire a stale AI integration',15,5],['D · Update a test image',10,2]],
limit:40,unit:'min',gain:'risk points removed',target:6,hint:'A higher individual score can lose to a pair of short repairs. Check both totals.',why:'B and C together remove 11 points in 40 minutes. The score is a training estimate. A real change also needs approval, testing and a rollback plan.',
ask:'What belongs in the change record before work begins?',choices:['A claim that all risk will disappear','A promise to skip verification','An owner, rollback plan and verification step'],answer:3},
{kind:'policy',name:'Segment a clinic network',icon:'Network',project:3,goal:'Reception needs the appointment app. Only the app may query the records store. Visitors need internet access and no path to records. Use a default-deny design.',
rules:['Reception → app','App → records','Visitor → internet','Visitor → records','Reception → records'],
rows:[['Reception → app',true],['App → records',true],['Visitor → internet',true],['Visitor → records',false],['Reception → records',false]],
test:a=>[a(0),a(1),a(2),a(3),a(4)],hint:'Allow the business paths. A direct records connection bypasses the app’s access checks.',why:'Three specific paths support the clinic. Keeping the records store behind the app reduces unnecessary direct access.',
ask:'Where should an ordinary reception records request go first?',choices:['The appointment app','The records store','The visitor network'],answer:1},
{kind:'planner',name:'Choose a recovery point',icon:'History',project:3,goal:'The outage began at 14:00. Choose one verified backup. Restore within 45 minutes (RTO), lose at most 20 minutes of data (RPO) and preserve as much recent work as possible.',
rows:[['A · 13:10 · verified',25,50],['B · 13:45 · verified',38,15],['C · 13:55 · verified',55,5],['D · 13:58 · unverified',18,2]],
limit:45,unit:'min',gain:'minutes of data loss',target:2,hint:'RTO limits time to recover. RPO limits the age of the recovered data. Check verification status too.',why:'The 13:45 copy restores in 38 minutes and loses 15 minutes of work. The more recent verified copy would take too long.',
ask:'If recovery starts at 14:00, when is your chosen verified service available?',choices:['14:25','14:38','14:55'],answer:2},
{kind:'trace',name:'Locate a monitoring gap',icon:'Activity',project:3,goal:'Sensor E4 sends a heartbeat every two minutes. Pin the two E4 heartbeats on either side of its first missing update.',
rows:[['10:00','E4','Heartbeat'],['10:02','E4','Heartbeat'],['10:03','E4','Inventory export'],['10:04','E9','Heartbeat'],['10:06','E9','Heartbeat'],['10:08','E4','Heartbeat']],
target:34,hint:'A different sensor cannot fill the gap. The E4 inventory export is a different type of event.',why:'The six-minute interval from 10:02 to 10:08 contains two missing heartbeats, expected at 10:04 and 10:06. Check the sensor and collector before declaring an outage.',
ask:'How many scheduled E4 heartbeats are absent inside this gap?',choices:['One','Two','Three'],answer:2},
{kind:'policy',name:'Review analyst privileges',icon:'UserRound',project:6,goal:'A first-line analyst may read alerts and prepare a draft response. Publishing requires a reviewer. The analyst cannot change accounts or delete logs.',
rules:['Read alerts','Prepare drafts','Publish without review','Edit accounts','Delete logs'],
rows:[['Read current alert',true],['Write a draft',true],['Publish alone',false],['Change account',false],['Delete evidence',false]],
test:a=>[a(0),a(0)&&a(1),a(2),a(3),a(4)],hint:'Drafting needs alert access. Publication, account changes and deletion are outside this role.',why:'Two grants are sufficient. Keeping publication under a separate reviewer creates a second decision point.',
ask:'Which evidence is best for a periodic access review?',choices:['A current role-to-permission export and owner sign-off','A list of all employees’ favorite apps','The oldest training slide available'],answer:1},
{kind:'planner',name:'Allocate a control budget',icon:'SlidersHorizontal',project:5,goal:'Risk owners have $6,000 for one year. Select the controls that maximize net benefit. Subtract annual cost from expected avoided loss. For this model the savings do not overlap.',
rows:[['A · Asset tagging',4000,7000],['B · Review automation',3000,8500],['C · Retention checks',2000,5000],['D · Policy workshop',1000,1200]],
limit:6000,unit:'$',gain:'estimated net benefit',target:14,hint:'Compare the combined savings of smaller options. An affordable control may still be worth adding if the net benefit is positive.',why:'B, C and D cost $6,000. Expected avoided loss totals $14,700, leaving an estimated $8,700 benefit. Recheck assumptions with risk owners.',
ask:'What could make the combined estimate too optimistic?',choices:['All costs are annual','The budget is known','Two controls prevent the same loss'],answer:3},
{kind:'policy',name:'Protect the evidence vault',icon:'Database',project:3,goal:'Prepare a secure evidence store. New records must arrive, previous records must resist editing, access needs authorization and a verified recovery copy must be available.',
rules:['Accept signed submissions','Require read authorization','Enforce append-only storage','Verify recovery copies','Share via public link'],
rows:[['Signed submission',true],['Unknown reader',false],['Modify old record',false],['Restore verified copy',true],['Public link',false]],
test:a=>[a(0),!a(1)||a(4),!a(2),a(3),a(4)],hint:'Accept new records, protect old ones and test recovery. A public link defeats read authorization.',why:'Restricted readers protect confidentiality. Append-only storage protects integrity. Verified recovery supports availability.',
ask:'Which control most directly preserves an original entry?',choices:['Annual budgeting','Append-only storage','A shorter incident title'],answer:2},
{kind:'trace',name:'Prepare a shift handoff',icon:'ClipboardList',project:2,goal:'Case C42 is still open. Pin its latest confirmed response action and its outstanding task. Build a handoff that another analyst can act on.',
rows:[['17:00','C42','Opened by Mia'],['17:02','C12','User reached'],['17:10','C42','Evidence preserved'],['17:16','C42','Session revoked by lead'],['17:18','C42','Pending · owner callback'],['17:20','C12','Closed by Jo']],
target:24,hint:'Preservation happened before the latest response. The closed record belongs to another case.',why:'Revocation is documented. The callback remains open. A useful handoff distinguishes finished actions from outstanding verification.',
ask:'Which next step belongs in the handoff?',choices:['Close C42 because C12 closed','Report a confirmed data loss','Ask the next analyst to confirm the owner callback and record the outcome'],answer:3}
]
const blankSprints=()=>sprints.map(()=>({bits:0,choice:0,checks:0,passed:false,memo:''}))
const sprintMask=(bits,j)=>Boolean(bits&(1<<j))
function sprintEval(i,r){
 const d=sprints[i],enabled=j=>sprintMask(r.bits,j)
 const flow=d.test?.(enabled)||[]
 const selected=d.rows.filter((v,k)=>enabled(k))
 const cost=d.kind==='planner'?selected.reduce((sum,v)=>sum+v[1],0):0
 const value=d.kind==='planner'?selected.reduce((sum,v)=>sum+v[2],0)-(i===9?cost:0):0
 const task=d.test?flow.every((b,k)=>b===d.rows[k][1])&&!(i===1&&enabled(3)):r.bits===d.target
 return {flow,selected,cost,value,task,correct:task&&r.choice===d.answer}
}
function validateSprints(rows){
 if(!Array.isArray(rows)||rows.length!==12)throw Error()
 return rows.map((r,i)=>{
 const d=sprints[i],len=(d.rules||d.rows).length
 if(!r||Object.keys(r).length!==5||!Number.isInteger(r.bits)||r.bits<0||r.bits>=2**len||!Number.isInteger(r.choice)||r.choice<0||r.choice>3||!Number.isInteger(r.checks)||r.checks<0||r.checks>1000000||typeof r.passed!=='boolean'||typeof r.memo!=='string'||r.memo.length>2000||r.passed&&(!r.checks||!sprintEval(i,r).correct))throw Error('Invalid sprint')
 return r
 })
}
if(typeof module!=='undefined')module.exports={sprints,sprintEval,blankSprints,validateSprints}

