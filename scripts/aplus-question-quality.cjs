// Automated checks on the A+ lesson questions and the banks behind practice, unit quizzes and exams.
// These find mechanical faults. They cannot tell whether a question is technically right.
// Usage: node scripts/aplus-question-quality.cjs [--check]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {open}=require('./aplus-fixture.cjs')
const root=path.join(__dirname,'..'),file=path.join(root,'docs/APLUS-QUESTION-QUALITY.md')
const words=s=>s.toLowerCase().match(/[a-z0-9]+(?:\.[a-z0-9]+)*/g)||[]
const stop=new Set(words('a an the to of in on at by for from and or not no is are be was it its this that these those with as than then which what when where who how why should would could can may must will do does did has have had one two only all any most least best first next likely user technician computer laptop pc windows device devices company new use uses using used after before into'))
const content=s=>new Set(words(s).filter(w=>!stop.has(w)&&w.length>2))
const stem=w=>w.replace(/(ing|ed|es|s)$/,'')
const overlap=(a,b)=>{const n=[...a].filter(x=>b.has(x)).length;return n/(a.size+b.size-n||1)}
const pct=(n,d)=>d?Math.round(100*n/d)+'%':'n/a'

async function load(){
 const {chromium}=require('playwright')
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const t=await open(browser)
  const data=await t.p.evaluate(()=>{
   const plain=q=>({id:q.reviewId,prompt:q[0],options:q.slice(1,-1),why:q.at(-1),wrong:q.wrong||null,level:q.level||'',type:q.type||'',ref:q.ref||''})
   const lessons=Object.values(apCourse.lists).flat().map(L=>({path:L.path,unit:L.unit,video:L.id,title:L.title,objective:L.objective,base:L.v.base,
    text:[L.v.lesson.means,L.v.lesson.why,...L.v.lesson.how,L.v.lesson.example,L.v.lesson.mistake,...L.v.lesson.terms.flat(),...(L.v.lesson.flow||[])].join(' '),
    parts:Object.keys(L.v.lesson),questions:L.v.questions.map((q,i)=>({...plain(q),id:topicVideos.questionId(L.v,i)}))}))
   const objectives={},banks=[]
   for(const path of ['core1','core2']){
    objectives[path]=courseUnits.filter(u=>u.path===path).flatMap(u=>u.guide.map(g=>g[0]))
   }
   // Every other A+ question by its bank, from the same inventory the review file uses.
   const status=Object.fromEntries(reviewInventory.filter(r=>/^220-/.test(r.id)).map(r=>[r.id,r]))
   return {lessons,objectives,status}
  })
  await t.close()
  return data
 }finally{await browser.close()}
}

function audit({lessons,objectives,status}){
 const errors=[],warnings={longest:[],shortest:[],keyword:[],unsupported:[],similar:[],absolute:[]}
 const all=lessons.flatMap(L=>L.questions.map(q=>({...q,L})))
 const ids=new Set()
 for(const L of lessons){
  if(!objectives[L.path].includes(L.objective))errors.push(L.title+': objective '+L.objective+' is not in the '+L.path+' outline')
  if(L.questions.length<5||L.questions.length>8)errors.push(L.title+': '+L.questions.length+' questions, expected 5 to 8')
 }
 for(const [path,codes] of Object.entries(objectives))for(const c of codes)
  if(!lessons.some(L=>L.path===path&&L.objective===c))errors.push(path+' '+c+': no lesson')
 const prompts=new Map()
 for(const q of all){
  const bad=(ok,why)=>{if(!ok)errors.push(q.id+': '+why)}
  bad(!ids.has(q.id),'duplicate ID');ids.add(q.id)
  bad(q.options.length===4,'needs four options')
  bad(q.options.every(o=>typeof o==='string'&&o.trim()),'empty option')
  bad(new Set(q.options.map(o=>o.trim().toLowerCase())).size===q.options.length,'repeated option')
  bad(q.why?.trim().length>=20,'missing explanation')
  bad(q.wrong?.length===3&&q.wrong.every(w=>w?.trim().length>=15),'missing reason for a wrong option')
  bad(['recall','apply','diagnose','reason'].includes(q.level),'unknown level')
  bad(!q.ref||q.L.parts.includes(q.ref),'reference to a missing lesson part')
  bad(!!status[q.id],'missing from the review list');bad(status[q.id]?.objective===q.L.objective,'objective differs from the review list')
  const key=words(q.prompt).join(' ')
  bad(!prompts.has(key),'same prompt as '+prompts.get(key));prompts.set(key,q.id)
  const lengths=q.options.map(o=>o.length),max=Math.max(...lengths),min=Math.min(...lengths)
  if(lengths[0]===max&&lengths.filter(n=>n===max).length===1)warnings.longest.push(q)
  if(lengths[0]===min&&lengths.filter(n=>n===min).length===1)warnings.shortest.push(q)
  // The key repeats a word from the prompt that no other option repeats.
  const stemmed=s=>new Set([...content(s)].map(stem)),p=stemmed(q.prompt),hit=[...stemmed(q.options[0])].filter(w=>p.has(w)&&w.length>3)
  if(hit.length&&!q.options.slice(1).some(o=>[...stemmed(o)].some(w=>p.has(w)&&w.length>3)))warnings.keyword.push({...q,hit})
  // No content word of the correct answer appears anywhere in the lesson.
  const text=stemmed(q.L.text),key2=[...stemmed(q.options[0])]
  if(key2.length&&!key2.some(w=>text.has(w)))warnings.unsupported.push(q)
  if(q.options.slice(1).filter(o=>/\b(always|never|all|none|only)\b/i.test(o)).length>1&&!/\b(always|never|all|none|only)\b/i.test(q.options[0]))warnings.absolute.push(q)
 }
 const sets=all.map(q=>content(q.prompt+' '+q.options[0]))
 for(let i=0;i<all.length;i++)for(let j=0;j<i;j++){
  const s=overlap(sets[i],sets[j]);if(s>=.5)warnings.similar.push([all[j].id,all[i].id,s])
 }
 return {errors,warnings,all}
}

function markdown(data,{errors,warnings,all}){
 const {lessons,objectives,status}=data,out=[],line=s=>out.push(s)
 const levels=[['recall','Recall',20],['apply','Applied understanding',40],['diagnose','Diagnosis and interpretation',30],['reason','Multi-step reasoning',10]]
 const name=p=>p==='core1'?'Core 1':'Core 2'
 const count=(list,fn)=>list.filter(fn).length
 line('# A+ question quality report\n')
 line('Generated by `node scripts/aplus-question-quality.cjs`. `npm test` fails if this file is out of date or if any error below appears.\n')
 line('**What this report can and cannot show.** These are mechanical checks: structure, coverage, duplicates and common giveaways. They do not show that a question is technically right. All of these questions were written with AI help and stay marked unreviewed until a person checks them.\n')
 line('## Summary\n')
 line('| | Core 1 | Core 2 | Total |\n|---|---:|---:|---:|')
 const row=(label,fn)=>line('| '+label+' | '+['core1','core2',null].map(p=>fn(lessons.filter(L=>!p||L.path===p),all.filter(q=>!p||q.L.path===p))).join(' | ')+' |')
 row('Lessons (one video each)',L=>L.length)
 row('Lesson questions',(_,q)=>q.length)
 row('Questions per lesson',L=>Math.min(...L.map(x=>x.questions.length))+' to '+Math.max(...L.map(x=>x.questions.length)))
 row('Objectives covered',L=>{const k=new Set(L.map(x=>x.path+x.objective)).size;return k})
 row('Added in this version',L=>L.reduce((n,x)=>n+x.questions.length-x.base,0))
 row('Verified by a person',(_,q)=>count(q,x=>status[x.id]?.review==='verified'))
 row('Rewritten earlier, not verified',(_,q)=>count(q,x=>status[x.id]?.review==='rewritten'))
 row('Unreviewed',(_,q)=>count(q,x=>status[x.id]?.review==='unreviewed'))
 line('\nThe wider A+ inventory, including practice, unit quiz, exam and archived questions, has '+Object.keys(status).length+' items. See `docs/question-review.csv`.\n')
 line('## Errors\n')
 line(errors.length?errors.map(e=>'- '+e).join('\n'):'None. Checked: duplicate IDs, repeated prompts, option count, empty or repeated options, missing explanations, missing reasons for wrong options, unknown levels, references to missing lesson parts, objectives outside the outline, objectives without a lesson, 5 to 8 questions per lesson, and presence in the review list.')
 line('\n## Difficulty\n')
 line('Levels were assigned by the AI author. No learner results exist yet, so real difficulty is unknown.\n')
 line('| Level | Target | Core 1 | Core 2 | Total |\n|---|---:|---:|---:|---:|')
 for(const [key,label,target] of levels){
  const cell=p=>{const q=all.filter(x=>!p||x.L.path===p),n=count(q,x=>x.level===key);return n+' ('+pct(n,q.length)+')'}
  line(`| ${label} | ${target}% | ${cell('core1')} | ${cell('core2')} | ${cell()} |`)
 }
 line('\n## Warnings to review\n')
 line('| Check | Found | Share | Note |\n|---|---:|---:|---|')
 const n=all.length,w=(label,list,note)=>line(`| ${label} | ${list.length} | ${pct(list.length,n)} | ${note} |`)
 w('Correct answer is the only longest option',warnings.longest,'25% is what chance gives with four options')
 w('Correct answer is the only shortest option',warnings.shortest,'25% is what chance gives')
 w('Only the correct answer repeats a word from the question',warnings.keyword,'Often a natural term. Read these for giveaways')
 w('Correct answer shares no main word with its lesson',warnings.unsupported,'Possible concept the lesson does not name')
 w('Two or more wrong options use always, never, all, none or only',warnings.absolute,'Easy to rule out')
 line(`| Pairs with at least half their main words in common | ${warnings.similar.length} | | Possible near duplicates |`)
 line('\n**Answer position.** The app shuffles the four options each time, so the stored position gives nothing away. **Multi-select.** Lesson questions have one answer. The separate “Select two and ordering” sets accept only the exact set or order, which `src/advanced-check.cjs` tests.\n')
 const list=(title,rows)=>{line('<details><summary>'+title+' ('+rows.length+')</summary>\n');line(rows.length?rows.map(r=>'- '+r).join('\n'):'None');line('\n</details>\n')}
 list('Correct answer shares no main word with its lesson',warnings.unsupported.map(q=>'`'+q.id+'` '+q.options[0]))
 list('Possible near duplicates',warnings.similar.sort((a,b)=>b[2]-a[2]).map(([a,b,s])=>'`'+a+'` and `'+b+'` · '+Math.round(s*100)+'%'))
 list('Only the correct answer repeats a word from the question',warnings.keyword.map(q=>'`'+q.id+'` '+q.hit.join(', ')))
 list('Correct answer is the only longest option',warnings.longest.map(q=>'`'+q.id+'`'))
 line('## Questions per objective\n')
 line('| Core | Objective | Lessons | Questions | Recall | Applied | Diagnosis | Multi-step |\n|---|---|---:|---:|---:|---:|---:|---:|')
 for(const [p,codes] of Object.entries(objectives))for(const c of codes){
  const q=all.filter(x=>x.L.path===p&&x.L.objective===c)
  line(`| ${name(p)} | ${c} | ${count(lessons,L=>L.path===p&&L.objective===c)} | ${q.length} | ${levels.map(([k])=>count(q,x=>x.level===k)).join(' | ')} |`)
 }
 line('\n## Questions per video\n')
 line('| Core | Objective | Lesson | Video | Questions | Longest-answer warnings |\n|---|---|---|---|---:|---:|')
 for(const L of lessons)line(`| ${name(L.path)} | ${L.objective} | ${L.title.replaceAll('|','/')} | \`${L.video}\` | ${L.questions.length} | ${count(warnings.longest,q=>q.L===L)} |`)
 return out.join('\n')+'\n'
}

async function report(check=false){
 const data=await load(),result=audit(data),text=markdown(data,result)
 if(check)assert(fs.readFileSync(file,'utf8')===text,'Run node scripts/aplus-question-quality.cjs to refresh '+path.relative(root,file))
 else fs.writeFileSync(file,text)
 assert.deepEqual(result.errors,[])
 console.log(result.all.length+' lesson questions, no structural errors. Warnings: '+Object.entries(result.warnings).map(([k,v])=>k+' '+v.length).join(', '))
}
if(require.main===module)report(process.argv.includes('--check')).catch(e=>{console.error(e);process.exitCode=1})
module.exports={report,audit}
