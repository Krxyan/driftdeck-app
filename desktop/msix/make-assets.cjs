// Renders the MSIX tile and taskbar images into desktop/msix/Assets.
// Run after changing the mark or colours: node desktop/msix/make-assets.cjs
const fs=require('node:fs')
const path=require('node:path')
const {chromium}=require('playwright')

const GRAPHITE='#141619', EDGE='#2e3236', MIST='#afb4b9', EMBER='#d4886b'
const INK_LIGHT='#2b2f34', EMBER_LIGHT='#b8674c'
const MARK='<path d="M12 9h14a15 15 0 1 1 0 30H8l3-7h15a8 8 0 1 0 0-16H9z"/><path d="M8 21h16l-2.6 6H5.4z"/>'

// The mark spans x 5.4-41, y 9-39 in its 48-unit box. Centre it at (23.2, 24).
function mark(cx,cy,size,ink,dot){
 const s=size/36
 return `<g transform="translate(${cx-23.2*s} ${cy-24*s}) scale(${s})"><g fill="${ink}">${MARK}</g><circle cx="29" cy="24" r="3.4" fill="${dot}"/></g>`
}
function svg(w,h,body){return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`}

const kinds={
 // Taskbar, Start list and Store badge: rounded graphite plate.
 plated:(w,h)=>svg(w,h,`<rect x="${w*.04}" y="${h*.04}" width="${w*.92}" height="${h*.92}" rx="${w*.22}" fill="${GRAPHITE}" stroke="${EDGE}" stroke-width="${Math.max(1,w/48)}"/>`+mark(w/2,h/2,w*.6,MIST,EMBER)),
 // Start tiles: full graphite field. Leave room for the name at the bottom.
 tile:(w,h)=>svg(w,h,`<rect width="${w}" height="${h}" fill="${GRAPHITE}"/>`+mark(w/2,h*.46,Math.min(w,h)*.42,MIST,EMBER)),
 unplated:(w,h)=>svg(w,h,mark(w/2,h/2,w*.8,MIST,EMBER)),
 light:(w,h)=>svg(w,h,mark(w/2,h/2,w*.8,INK_LIGHT,EMBER_LIGHT)),
}

const jobs=[]
const add=(file,w,h,kind)=>jobs.push({file,w,h,kind})
for(const [q,s] of [['',1],['.scale-100',1],['.scale-125',1.25],['.scale-150',1.5],['.scale-200',2],['.scale-400',4]]){
 add(`Square44x44Logo${q}.png`,Math.round(44*s),Math.round(44*s),'plated')
 add(`Square150x150Logo${q}.png`,Math.round(150*s),Math.round(150*s),'tile')
 add(`Wide310x150Logo${q}.png`,Math.round(310*s),Math.round(150*s),'tile')
 add(`SmallTile${q}.png`,Math.round(71*s),Math.round(71*s),'tile')
 add(`LargeTile${q}.png`,Math.round(310*s),Math.round(310*s),'tile')
 add(`StoreLogo${q}.png`,Math.round(50*s),Math.round(50*s),'plated')
}
for(const t of [16,20,24,30,32,36,40,48,60,64,72,80,96,256]){
 add(`Square44x44Logo.targetsize-${t}.png`,t,t,'plated')
 add(`Square44x44Logo.targetsize-${t}_altform-unplated.png`,t,t,'unplated')
 add(`Square44x44Logo.targetsize-${t}_altform-lightunplated.png`,t,t,'light')
}

;(async()=>{
 const out=path.join(__dirname,'Assets')
 fs.rmSync(out,{recursive:true,force:true})
 fs.mkdirSync(out)
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})
 const page=await browser.newPage({deviceScaleFactor:1})
 for(const j of jobs){
  await page.setViewportSize({width:j.w,height:j.h})
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block}</style>${kinds[j.kind](j.w,j.h)}`)
  await page.locator('svg').screenshot({path:path.join(out,j.file),omitBackground:true})
 }
 await browser.close()
 console.log(`Wrote ${jobs.length} images to ${out}`)
})()
