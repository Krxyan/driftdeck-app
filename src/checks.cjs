// From this folder use "node checks.cjs" with a recent Node.js. No packages required.
// These examples exercise the same local rules as the app. All inputs are fictional.
const strict=require('node:assert/strict')
const {missions,blankLabs,runMission,lookupAnswer,inspectReply,actOnRequest,tally}=require('./lab-core')
const {sprints,sprintEval,blankSprints}=require('./sprint-core')
strict.equal(missions.length,7)
strict.equal(missions.flatMap(m=>m.sessions).length,25)
for(const [i,l] of blankLabs().entries())strict(!runMission(i,l.cfg).pass)
// A queue disconnected from the correlation stage should miss the labeled events.
const offline=runMission(3,[1,1,2,2,0])
strict.equal(offline.metrics.fn,2)
strict.equal(offline.metrics.tp,0)
// A public question remains answerable. A staff topic requires a safe fallback.
strict.match(lookupAnswer('desk hours',[1,1,1]),/09:00/)
strict.match(lookupAnswer('shift notes',[1,1,1]),/public support/)
strict.deepEqual(inspectReply(['X','A private draft.',false,'—',false,false],[1,1,1,0]),[])
strict.equal(actOnRequest(['X','Save draft','C5','C4'],[1,1,0,1,1])[0],'Hold')
strict.equal(actOnRequest(['X','Unknown','C5','C5'],[1,1,0,1,1])[0],'Deny')
strict.equal(tally([[true,false],[true,true]]).precision,'50%')
strict.equal(sprints.length,12)
for(const [i,r] of blankSprints().entries())strict(!sprintEval(i,r).correct)
console.log('Offline example checks passed.')
