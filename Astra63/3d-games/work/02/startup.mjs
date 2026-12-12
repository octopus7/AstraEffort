// Run unmodified public files in a new Chrome context for every trial.
// Serving encoded bodies on loopback keeps transfer accounting reproducible.
import {chromium} from 'playwright-core'
import {pub} from './browser.mjs'
import {readFileSync,readdirSync,mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const [name,trials='5',device='desktop']=process.argv.slice(2)
assert(name&&Number(trials)>0)
const touch=device==='phone'
const out='evidence/'+name+'-'+device
mkdirSync(out)
const types={html:'text/html',woff2:'font/woff2',js:'text/javascript',css:'text/css',webp:'image/webp',avif:'image/avif',svg:'image/svg+xml'}
const table={}
for(const file of readdirSync(pub)){
  const ext=file.split('.').at(-1)
  const raw=readFileSync(pub+'/'+file),gzip=['html','css','js','svg'].includes(ext)
  table[file]={body:gzip?gzipSync(raw,{level:9}):raw,raw:raw.length,gzip,ext}
}
const portPath='/games/02/'
let log=[]
const server=createServer((req,res)=>{
  const key=req.url===portPath?'index.html':req.url.slice(portPath.length)
  const item=table[key]
  if(!req.url.startsWith(portPath)||!item?.body){res.writeHead(404);res.end();return}
  log.push({file:key,encoded:item.body.length,raw:item.raw})
  res.writeHead(200,{'Content-Type':types[item.ext]||'text/plain','Content-Length':item.body.length,...(item.gzip?{'Content-Encoding':'gzip'}:{})})
  res.end(item.body)
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const addr='http://127.0.0.1:'+server.address().port+portPath
const profile={offline:false,latency:80,downloadThroughput:200000,uploadThroughput:100000}
const report={chrome:browser.version(),time:new Date().toISOString(),device,profile,notes:'Fresh context each trial, gzip 9 text. Click Start 450ms after load. Times in ms relative to navigation. Encoded body sizes exclude headers.',runs:[]}
const median=a=>a.sort((a,b)=>a-b)[Math.floor(a.length/2)]
try{
  for(let i=0;i<Number(trials);i++){
    log=[]
    const ctx=await browser.newContext({viewport:touch?{width:390,height:844}:{width:1280,height:720},hasTouch:touch,isMobile:touch})
    const page=await ctx.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    const client=await ctx.newCDPSession(page)
    await client.send('Network.enable')
    await client.send('Network.emulateNetworkConditions',profile)
    await page.addInitScript(()=>{
      const state=window.sample={lcp:[],cls:0}
      new PerformanceObserver(list=>{for(const e of list.getEntries())state.lcp.push({ms:Math.round(e.startTime),element:e.element?.id||e.element?.tagName})}).observe({type:'largest-contentful-paint',buffered:true})
      new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)state.cls+=e.value}).observe({type:'layout-shift',buffered:true})
      document.addEventListener('click',ev=>{if(ev.target.closest('#start'))state.click=performance.now()},true)
      new MutationObserver(()=>{
        if(document.body?.classList.contains('playing')&&!state.play){
          state.play=performance.now()
          requestAnimationFrame(()=>requestAnimationFrame(()=>state.frame=performance.now()))
        }
      }).observe(document,{attributes:true,attributeFilter:['class'],subtree:true})
    })
    await page.goto(addr)
    await page.waitForTimeout(450)
    if(touch)await page.locator('#start').tap()
    else await page.locator('#start').click()
    await page.waitForFunction(()=>window.sample.frame)
    await page.keyboard.down('f')
    await page.waitForTimeout(300)
    await page.keyboard.up('f')
    assert(await page.locator('body.playing').count())
    const entry=await page.evaluate(()=>{
      const {click,frame,lcp,cls,play}=window.sample
      const resources=performance.getEntriesByType('resource').map(x=>({name:x.name.split('/').at(-1),start:Math.round(x.startTime),end:Math.round(x.responseEnd),encoded:x.encodedBodySize}))
      const nav=performance.getEntriesByType('navigation')[0]
      return {fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime),cover:resources.find(s=>s.name.startsWith('splash.'))?.end,load:Math.round(nav.loadEventEnd),click:Math.round(click),play:Math.round(play),firstBattle:Math.round(frame),fromClick:Math.round(frame-click),lcp,cls,resources}
    })
    const sums=items=>items.reduce((n,file)=>n+file.encoded,0)
    entry.initial=sums(log.filter(s=>s.file!=='game.js'))
    entry.all=sums(log)
    entry.requests=log
    entry.errors=errors
    report.runs.push(entry)
    console.log(i+1,entry.initial,entry.all,entry.fcp,entry.cover,entry.load,entry.click,entry.firstBattle,entry.fromClick,entry.cls,JSON.stringify(entry.lcp))
    assert.deepEqual(errors,[])
    assert(log.every(x=>!x.file.startsWith('map')))
    assert.equal(log.filter(x=>x.file==='game.js').length,1)
    assert.equal(log.filter(x=>x.file.startsWith('splash.')).length,1)
    if(!i)await page.screenshot({path:out+'/battle.png'})
    await page.keyboard.press('p')
    await page.locator('[data-go=home]').click()
    if(!i){
      await page.screenshot({path:out+'/title.png'})
      writeFileSync(out+'/title.txt',await page.locator('body').ariaSnapshot())
    }
    await ctx.close()
  }
  report.median=Object.fromEntries(['fcp','cover','load','click','firstBattle','fromClick','initial','all','cls'].map(k=>[k,median(report.runs.map(e=>e[k]))]))
  console.log(report.median)
}finally{
  writeFileSync(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  server.close()
  await browser.close()
}
