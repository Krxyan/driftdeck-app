// Read the actual bundled banks, including generated prompts. Never open a learner profile.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const statuses=require('../src/question-review.json')
process.chdir(path.join(__dirname,'..'))

async function inventory(){
 const executablePath=process.env.CHROMIUM_PATH||[chromium.executablePath(),'/usr/bin/chromium','/usr/bin/google-chrome'].find(p=>fs.existsSync(p))
 const browser=await chromium.launch({executablePath})
 try{
  const page=await browser.newPage()
  const requests=[],errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>requests.push(r.url()))
  const url='https://daywatch.invalid/'
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({path:'index.html',contentType:'text/html'}):r.abort())
  await page.goto(url)
  assert.deepEqual(errors,[])
  assert.deepEqual(requests,[url])
  return await page.evaluate(()=>reviewInventory)
 }finally{await browser.close()}
}
const quote=value=>'"'+value.replaceAll('"','""')+'"'
async function report(check=false){
 const rows=await inventory()
 const counts=new Map()
 const csv=['id,bank,objective,review status,first 80 chars of question']
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length,'Duplicate question ID')
 for(const {id,bank,objective,review,prompt} of rows){
  assert(prompt?.trim()&&bank&&typeof objective==='string',id)
  assert.equal(statuses[id]?.review??'unreviewed',review,'Rebuild after editing '+id)
  const domain=objective?objective.split('.')[0]+'.0':'unmapped'
  const key=bank+' / '+domain
  if(!counts.has(key))counts.set(key,{unreviewed:0,rewritten:0,verified:0})
  assert(Object.hasOwn(counts.get(key),review),id)
  counts.get(key)[review]++
  csv.push([id,bank,objective,review,Array.from(prompt).slice(0,80).join('')].map(quote).join(','))
 }
 const file='docs/question-review.csv',content=csv.join('\n')+'\n'
 if(check){
  assert.deepEqual(Object.keys(statuses).sort(),rows.map(r=>r.id).sort(),'Review IDs changed')
  assert(fs.readFileSync(file,'utf8')===content,'Run npm run review-report to refresh '+file)
 }else{
  console.table(Object.fromEntries(counts))
  fs.writeFileSync(file,content)
 }
 console.log(rows.length+' questions · '+file)
}
if(require.main===module)report().catch(e=>{console.error(e);process.exitCode=1})
module.exports=report
