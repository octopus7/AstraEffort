// Verify the exact bytes served by the standalone game, without rebuilding on disk.
import {bundle} from './bundle.mjs'
import {readFileSync,readdirSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
const dir='../../public/games/01/',review='review/round-'+(process.argv[2]||'032')+'/'
const file=name=>readFileSync(name,'utf8')
const {outputFiles}=await bundle({write:false})
const expected={
  'index.html':Buffer.from(file('src/page.html').replace('/* CSS */',file('src/style.css'))),
  'orbit.js':Buffer.from(outputFiles[0].contents),
  'licenses.txt':Buffer.from(['three','@fontsource/oxanium','@fontsource/barlow'].map(pkg=>pkg+'\n'+file('node_modules/'+pkg+'/LICENSE')).join('\n\n'))
}
for(const [font,weight] of [['barlow',600],['oxanium',700]]){
  expected[font+'.woff2']=readFileSync('node_modules/@fontsource/'+font+'/files/'+font+'-latin-'+weight+'-normal.woff2')
}
const files=readdirSync(dir).sort()
assert.deepEqual(files,Object.keys(expected).sort())
const report={utc:new Date().toISOString(),files:{},total:0,initial:0,compressedEstimate:0,requests:[],errors:[]}
for(const name of files){
  const b=readFileSync(dir+name)
  assert(b.equals(expected[name]),name+' differs from source')
  report.files[name]={bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')}
  report.total+=b.length
  if(name==='licenses.txt')continue
  report.initial+=b.length
  report.compressedEstimate+=name.endsWith('.woff2')?b.length:gzipSync(b).length
}
const server=await serve(),browser=await chromium.launch({channel:'chrome',headless:true})
try{
  report.browser=browser.version()
  const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true})
  const root=server.url.replace('/games/01/','/arcade/preview/games/01/')
  await p.route('**/*',r=>{
    const url=r.request().url()
    if(!url.startsWith(root)){report.errors.push('Unexpected request '+url);return r.abort()}
    return r.continue()
  })
  p.on('response',r=>report.requests.push([new URL(r.url()).pathname,r.status()]))
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',e=>{if(e.type()==='error')report.errors.push(e.text())})
  await p.goto(root+'index.html')
  await p.waitForSelector('[data-mode=home]',{timeout:10000})
  await p.evaluate(()=>document.fonts.ready)
  await p.tap('#start')
  await p.waitForSelector('[data-mode=run]',{timeout:10000})
  await p.tap('#stop')
  await p.waitForSelector('[data-mode=pause]',{timeout:5000})
  assert.deepEqual(report.requests.map(([name,status])=>{assert.equal(status,200);return name.split('/').at(-1)}).sort(),files.filter(k=>k!=='licenses.txt'))
  assert.deepEqual(report.errors,[])
  if(existsSync(review+'compact-before-slide-320.png')){
    const shots=['before','after'].map(k=>readFileSync(review+'compact-'+k+'-slide-320.png').toString('base64'))
    report.comparison=await p.evaluate(async shots=>{
      const [a,b]=await Promise.all(shots.map(async encoded=>{
        const png=await createImageBitmap(new Blob([Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))],{type:'image/png'}))
        if(png.width!==320||png.height!==568)throw Error('Unexpected capture size')
        const ctx=new OffscreenCanvas(320,568).getContext('2d')
        ctx.drawImage(png,0,0);png.close()
        return ctx.getImageData(0,0,320,568).data
      }))
      let firstChangedRow=568,changedPixels=0
      for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]){
        firstChangedRow=Math.min(firstChangedRow,Math.floor(i/(320*4)));changedPixels++
      }
      return {width:320,height:568,firstChangedRow,changedPixels}
    },shots)
    assert(report.comparison.changedPixels>0)
  }
  writeFileSync(review+'distribution.json',JSON.stringify(report,null,2)+'\n')
  console.log(report)
}finally{await browser.close();server.close()}
