// The published quality report matches the questions, and its checks do catch faults.
const {report,audit}=require('../scripts/aplus-question-quality.cjs'),assert=require('node:assert/strict')
const q=(id,over={})=>({id,prompt:'Sample prompt '+id,options:['Alpha part','Beta part','Gamma part','Delta part'],why:'A long enough explanation.',wrong:Array(3).fill('A long enough reason.'),level:'apply',type:'',ref:'how',...over})
const lesson=questions=>({lessons:[{path:'core1',title:'Sample',objective:'1.1',text:'alpha beta',parts:['how'],base:3,questions}],objectives:{core1:['1.1'],core2:[]},status:Object.fromEntries(questions.map(x=>[x.id,{objective:'1.1',review:'unreviewed'}]))})
const base=[1,2,3,4,5].map(n=>q('s'+n))
assert.deepEqual(audit(lesson(base)).errors,[])
for(const [fault,reason] of [[{id:'s1'},/duplicate ID/],[{prompt:'Sample prompt s1'},/same prompt/],[{options:['Alpha','alpha ','Beta','Gamma']},/repeated option/],[{options:['Alpha','Beta','Gamma']},/four options/],
 [{why:''},/missing explanation/],[{wrong:['A long enough reason.']},/wrong option/],[{level:'hard'},/unknown level/],[{ref:'video'},/missing lesson part/]]){
 assert(audit(lesson([...base.slice(0,4),{...base[4],...fault}])).errors.some(e=>reason.test(e)),String(reason))
}
assert(audit(lesson(base.slice(0,4))).errors.some(e=>/expected 5 to 8/.test(e)))
report(true).catch(e=>{console.error(e);process.exitCode=1})
