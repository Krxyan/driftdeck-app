// Checks the Microsoft Store package sources without Windows tools.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const dir=__dirname
const read=f=>fs.readFileSync(path.join(dir,f),'utf8')
const size=f=>{const b=fs.readFileSync(path.join(dir,'Assets',f));assert.equal(b.toString('latin1',1,4),'PNG',f);return [b.readUInt32BE(16),b.readUInt32BE(20)]}

const manifest=read('AppxManifest.xml')
for(const token of ['IdentityName','Publisher','PublisherDisplayName','DisplayName','Version'])assert(manifest.includes('$'+token+'$'),'manifest token '+token)
assert.match(manifest,/Executable="Driftdeck\.exe" EntryPoint="Windows\.FullTrustApplication"/)
assert.match(manifest,/<rescap:Capability Name="runFullTrust" \/>/)
assert.match(manifest,/ProcessorArchitecture="x64"/)
assert.match(read('../Driftdeck.csproj'),/<PlatformTarget>x64<\/PlatformTarget>/)

// Every image the manifest names must exist at its base size and at each scale.
const base={Square44x44Logo:[44,44],Square150x150Logo:[150,150],Wide310x150Logo:[310,150],SmallTile:[71,71],LargeTile:[310,310],StoreLogo:[50,50]}
const named=[...manifest.matchAll(/Assets\\([A-Za-z0-9]+)\.png/g)].map(m=>m[1])
assert.deepEqual([...new Set(named)].sort(),Object.keys(base).sort())
for(const [name,[w,h]] of Object.entries(base)){
 assert.deepEqual(size(name+'.png'),[w,h],name)
 for(const s of [100,125,150,200,400])assert.deepEqual(size(`${name}.scale-${s}.png`),[Math.round(w*s/100),Math.round(h*s/100)],`${name} ${s}`)
}
for(const t of [16,24,32,48,256])for(const alt of ['','_altform-unplated','_altform-lightunplated'])
 assert.deepEqual(size(`Square44x44Logo.targetsize-${t}${alt}.png`),[t,t],`targetsize ${t}${alt}`)

// The Store requires a.b.c.0. The package version comes from the host's AssemblyVersion.
const cs=read('../Driftdeck.cs')
const version=cs.match(/AssemblyVersion\("(\d+\.\d+\.\d+)\.(\d+)"\)/)
assert(version,'AssemblyVersion')
assert.equal(read('../manifest.xml').match(/assemblyIdentity version="([\d.]+)"/)[1],version[1]+'.'+version[2],'manifest.xml version')

// Saved progress: the packaged build copies the zip build's profile and never removes it.
assert.match(cs,/var folder=ProfileLocation\.Resolve\(this\);/)
assert.match(cs,/"Daywatch","Profile"/)
assert.match(cs,/"Packages",family,"LocalState"/)
assert.doesNotMatch(cs,/Directory\.Delete\(Legacy|File\.Delete\(/)

const identity=JSON.parse(read('identity.json'))
for(const key of ['IdentityName','Publisher','PublisherDisplayName','DisplayName'])assert.equal(typeof identity[key],'string',key)
assert.equal(identity.DisplayName,'Driftdeck')
console.log('MSIX manifest, '+fs.readdirSync(path.join(dir,'Assets')).length+' images and profile carry-over checks passed.')
