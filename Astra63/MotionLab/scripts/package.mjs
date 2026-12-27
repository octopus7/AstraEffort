import {readFileSync,readdirSync,writeFileSync,statSync} from 'node:fs'
import {resolve,relative,sep} from 'node:path'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {zipSync,unzipSync} from 'fflate'

const {version}=JSON.parse(readFileSync('package.json','utf8'))
const root=resolve('dist')
const items={}
function collect(dir) {
  for(const item of readdirSync(dir,{withFileTypes:true})){
    const path=resolve(dir,item.name)
    assert.ok(path.startsWith(root+sep)&&!item.isSymbolicLink(),'Unsafe build entry '+item.name)
    if(item.isDirectory()) { collect(path); continue }
    const name=relative(root,path).split(sep).join('/')
    assert.match(name,/^(index\.html|licenses\.txt|crest\.svg|motionlab-modern\.webp|assets\/[\w.-]+\.(js|css|woff2))$/)
    const data=readFileSync(path)
    assert.ok(data.length>0&&data.length<25*1024*1024)
    if(name.endsWith('.js')){
      const compressed=gzipSync(data).length
      console.log(name,data.length,'bytes,',compressed,'bytes gzipped')
      assert.ok(compressed<=1_000_000,'Portable script exceeds 1 MB gzipped')
    }
    // Stable archive timestamps keep unchanged builds byte-identical.
    items[name]=[data,{level:name.endsWith('.woff2')?0:9,mtime:new Date(2026,0,1)}]
  }
}
collect(root)
const html=items['index.html'][0].toString()
assert.ok(items['motionlab-modern.webp']&&html.includes('https://motionlab7.pages.dev/motionlab-modern.webp'))
assert.match(html,/<script defer src="\.\/assets\/.+\.js"/)
for(const [,url] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
  assert.ok(url.startsWith('./')&&items[url.slice(2)],'Invalid offline reference '+url)
}
const result=zipSync(items)
const archive='MotionLab-v'+version+'-web.zip'
writeFileSync(archive,result)
const data=readFileSync(archive)
const files=unzipSync(data)
assert.equal(Object.keys(files).length,Object.keys(items).length)
for(const [name,[original]] of Object.entries(items)){
  assert.ok(original.equals(files[name]),name+' failed ZIP round-trip')
}
console.log(archive,statSync(archive).size+' bytes',Object.keys(files))
console.log('SHA256',createHash('sha256').update(data).digest('hex'))
