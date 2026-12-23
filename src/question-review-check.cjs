require('../scripts/review-report.cjs')(true).catch(error=>{
 console.error(error)
 process.exitCode=1
})
