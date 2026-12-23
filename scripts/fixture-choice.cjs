// Choose a known fixture by display position. The UI must not encode the correct index.
async function fixtureChoice(page,core,value){
 const position=await page.evaluate(([k,v])=>{
  const draft=JSON.parse(localStorage.getItem('driftdeck.training.'+k+'.1')).draft
  return draft.order[draft.pos].indexOf(v)
 },[core,value])
 return 'answer:'+position
}
module.exports=fixtureChoice
