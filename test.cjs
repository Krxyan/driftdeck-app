// Run from a clean checkout or an existing development environment.
const {spawnSync}=require('node:child_process')
const fs=require('node:fs')
const assert=require('node:assert/strict')
process.chdir(__dirname)
function run(bin,args){
 const result=spawnSync(bin,args,{stdio:'inherit'})
 if(result.error)throw result.error
 if(result.status!==0)process.exit(result.status||1)
}
const python=process.env.PYTHON||['python3','python','py'].find(bin=>spawnSync(bin,['-c','import sys;sys.exit(sys.version_info<(3,9))']).status===0)
assert(python,'Install Python 3.9+ or set PYTHON.')
run(python,['build.py','--check'])
const {chromium}=require('playwright')
if(!process.env.CHROMIUM_PATH&&!fs.existsSync(chromium.executablePath())){
 const local=['/usr/bin/chromium','/usr/bin/google-chrome'].find(p=>fs.existsSync(p))
 if(!local)throw Error('Run npx playwright install chromium or set CHROMIUM_PATH.')
 process.env.CHROMIUM_PATH=local
}
const scripts=fs.readdirSync('src').filter(f=>f.endsWith('.cjs')).sort().map(f=>'src/'+f)
scripts.push('docs/check-baseline.cjs','desktop/msix/check-msix.cjs')
for(const file of scripts){
 console.log('\n'+file)
 run(process.execPath,[file])
}
console.log('\nBuild matches source. All '+scripts.length+' test scripts passed.')
