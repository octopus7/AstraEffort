import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { zipSync, unzipSync } from 'three/addons/libs/fflate.module.js'
import assert from 'node:assert/strict'

const root='dist'
const entries=readdirSync(root,{recursive:true,withFileTypes:true})
  .filter(d=>d.isFile())
  .map(d=>join(d.parentPath,d.name).replaceAll('\\','/').slice(root.length+1))
  .sort()

const files=Object.fromEntries(entries.map(key=>[key,readFileSync(join(root,key))]))
const landing=files['index.html'].toString()
const play=files['play/index.html'].toString()
assert.match(play, /<script[^>]*type="module"/)
assert.match(landing, /action="\/play\/"/)
assert.doesNotMatch(landing,/<script\b|modulepreload|prefetch|\.hdr\b|_diff_|_nor_gl_/i,'The cover must be static')
assert.ok(files['street.webp']?.length>0)
const resources=entries.filter(name=>name.endsWith('.hdr')||name.endsWith('.webp')&&name!=='street.webp')
assert.equal(resources.length,7,'Check the HDR and all six surface textures')

// Count the shared font only on first visit. Model text transfer with gzip
// and leave binary sizes intact. Network headers and repeat visits can vary.
const text=/\.(js|css|html)$/
const size=name=>text.test(name)?gzipSync(files[name]).length:files[name].length
const mb=bytes=>(bytes/1_000_000).toFixed(1)
const initial=new Set(entries.filter(name=>name==='index.html'||name==='street.webp'||name.includes('yellowtail-')||landing.includes('/'+name)))
const payload=entries.filter(name=>!initial.has(name)&&!name.startsWith('licenses/')&&!name.startsWith('_'))
assert.ok(payload.includes('play/index.html') && payload.some(name=>name.endsWith('.js')))
assert.ok(resources.every(name=>payload.includes(name)))
const total=names=>Array.from(names).reduce((sum,k)=>sum+size(k),0)
const estimate=mb(total(payload))
const updated=landing.replace(/<span data-mb>[\d.]+<\/span>/,'<span data-mb>'+estimate+'</span>')
assert.ok(updated.includes('<span data-mb>'+estimate+'</span>'))
files['index.html']=Buffer.from(updated)
writeFileSync(join(root,'index.html'),files['index.html'])

// Keep a dashboard-ready archive outside the served deployment directory.
assert.ok(entries.length<=1000,'Cloudflare Pages drag and drop accepts up to 1,000 files')
for (const name of entries) {
  assert.ok(files[name].length<=25*1024**2,'Cloudflare Pages 25 MiB per file limit exceeded by '+name)
}
const largest=entries.reduce((a,b)=>files[a].length>files[b].length?a:b)
const archive=zipSync(Object.fromEntries(entries.map(name=>[name,[files[name],{level:text.test(name)?8:0}]])))
const extracted=unzipSync(archive)
assert.equal(Object.keys(extracted).length,entries.length)
for(const name of entries)assert.ok(files[name].equals(extracted[name]),'ZIP verification failed for '+name)
mkdirSync('release',{recursive:true})
writeFileSync('release/orange-grove.zip',archive)
console.log('Static cover '+Math.ceil(total(initial)/1000)+' kB, start button +'+estimate+' MB estimated')
console.log('Cloudflare Pages — '+entries.length+' files, largest '+(files[largest].length/1024**2).toFixed(2)+' MiB ('+largest+')')
console.log('Verified release/orange-grove.zip ('+mb(archive.length)+' MB)')
