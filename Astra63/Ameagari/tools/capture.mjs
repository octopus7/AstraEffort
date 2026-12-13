import { chromium } from 'playwright-core'
import { PNG } from 'pngjs'
import { writeFile, mkdir, readdir, stat } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { createServer, preview } from 'vite'
import { pathToFileURL } from 'node:url'
import { strict as assert } from 'node:assert'

const mobile=process.argv.includes('--mobile')
const offline=process.argv.includes('--offline')
const web=!offline&&process.argv.includes('--web')
const quick=mobile||process.argv.includes('--quick')
const width=Number(process.env.WIDTH || (mobile?393:(quick ? 1344 : 1920)))
const height=Number(process.env.HEIGHT || (mobile?852:(quick ? 756 : 1080)))
const folder=quick?'.cache':'evidence'
await mkdir(folder,{recursive:true})
const serverOptions={host:'127.0.0.1',port:5237,hmr:false,watch:null}
const server=offline ? null : web ? await preview({preview:serverOptions,logLevel:'error'})
  : await createServer({server:serverOptions,logLevel:'error'})
if(!web)await server?.listen()
const errors=[]
let browser
try {
  const win=process.platform==='win32'
  const executablePath=process.env.CHROME_PATH || (win ?
    ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync):undefined)
  browser=await chromium.launch({executablePath,channel:executablePath?undefined:'chrome',headless:true,
    args:['--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:mobile?2:1,hasTouch:mobile,isMobile:mobile})
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  page.on('console',m=>{
    const message=m.text()
    if(m.type()==='error')errors.push(message)
    if(!['debug'].includes(m.type())&&errors.length<5)console.log(message.slice(0,2700))
  })
  page.on('requestfailed',r=>{if(!r.url().includes('favicon'))errors.push(r.url())})
  const start=Date.now()
  const url=offline?pathToFileURL('dist/Ameagari.html').href:server.resolvedUrls.local[0]
  const requests=[]
  let estimate
  page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(new URL(r.url()).pathname)})
  if(offline)await page.context().setOffline(true)
  await page.goto(url+'?inspect=1&quality=full')
  if(!offline){
    const button=page.getByRole('button',{name:'다운로드 후 시작'})
    await button.waitFor()
    await page.waitForLoadState('networkidle')
    assert(!await page.locator('canvas').getAttribute('data-ready'))
    if(web){
      assert.deepEqual(requests,['/'],'the initial page must make a single request')
      await mkdir('.cache',{recursive:true})
      await page.screenshot({path:'.cache/welcome'+(mobile?'-mobile':'')+'.png'})
    } else assert(!requests.some(p=>/dusk\.hdr|surfaces\/|\/src\/|\/three/.test(p)))
    estimate=await page.locator('#estimate strong').textContent()
    console.log('before click',requests,estimate)
    if(mobile)await button.tap()
    else await button.click()
  }
  await page.waitForSelector('canvas[data-ready=true]',{timeout:90000}).catch(async e=>{
    console.error(await page.locator('#status').innerText());throw e
  })
  console.log('first frame',Date.now()-start)
  if(web){
    const files=[]
    let bytes=0
    for(const name of await readdir('dist',{recursive:true})){
      if(name==='index.html'||name==='Ameagari.html')continue
      const file=await stat('dist/'+name)
      if(!file.isFile())continue
      files.push('/'+name.replaceAll('\\','/'))
      bytes+=file.size
    }
    assert.deepEqual(requests.slice(1).sort(),files.sort(),'expected one request per scene file')
    assert.equal(estimate,`약 ${Math.round(bytes/1e6)} MB`,'incorrect download estimate')
    console.log('after click',files.length,'files',bytes,'bytes')
  }
  await page.keyboard.press('h')
  await page.waitForTimeout(1100)
  if(mobile) {
    const touch=await page.context().newCDPSession(page)
    const drag=(type,points)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:points})
    const getPose=async()=>JSON.parse(await page.locator('canvas').getAttribute('data-pose'))
    const before=await getPose()
    await drag('touchStart',[{x:85,y:617,id:1},{x:255,y:305,id:2}])
    await drag('touchMove',[{x:85,y:539,id:1},{x:332,y:275,id:2}])
    await page.waitForTimeout(1200)
    await drag('touchEnd',[])
    await page.waitForTimeout(510)
    const after=await getPose()
    assert(after.s-before.s>.5 && after.yaw<before.yaw-.1,'two-finger navigation failed')
    console.log('touch check',before,after)
    await page.screenshot({path:folder+'/portrait.png'})
    await page.setViewportSize({width:844,height:390})
    await page.waitForTimeout(930)
    const rotated=await getPose()
    assert(rotated.fov===62 && rotated.buffer[0]>rotated.buffer[1])
    console.log('resize check',rotated)
    if(offline)await writeFile('evidence/touch.json', JSON.stringify({
      date:new Date(),browser:browser.version(),method:'Chromium mobile emulation, two touch points',
      before,after,rotated
    },null,2))
  }
  const report={date:new Date(),browser:browser.version(),offline,width,height,views:[]}
  async function pose(){return JSON.parse(await page.locator('canvas').getAttribute('data-pose'))}
  async function shoot(name){
    const camera=await pose()
    const png=await page.screenshot({path:folder+'/'+name+'.png',timeout:30000})
    const {data}=PNG.sync.read(png)
    const n=data.length/4
    let black=0,white=0,any=0,lum=0
    const h=new Uint32Array(256)
    for(let i=0;i<data.length;i+=4){
      const a=data[i],b=data[i+1],c=data[i+2]
      const value=Math.round(.2126*a+.7152*b+.0722*c)
      lum+=value
      h[value]++
      black+=Math.max(a,b,c)<=4
      white+=Math.min(a,b,c)>=251
      any+=Math.max(a,b,c)>=254
    }
    const pct=x=>Number((100*x/n).toFixed(4))
    function quantile(f){let k=0;return h.findIndex(v=>(k+=v)>=f*n)}
    const shadowPct=pct(h.slice(0,13).reduce((a,b)=>a+b,0))
    const brightPct=pct(h.slice(235).reduce((a,b)=>a+b,0))
    const stats={name,shadowPct,brightPct,mean:Math.round(lum/n),p01:quantile(.01),median:quantile(.5),p99:quantile(.99),blackPct:pct(black),whitePct:pct(white),channelPeakPct:pct(any)}
    console.log(stats)
    assert(stats.p99>stats.p01+60 && stats.whitePct<1 && stats.blackPct<1,'unusable exposure: '+name)
    report.views.push({...stats,camera,time:new Date()})
  }
  async function walk(s,fast=false){
    const key='w'
    if(fast)await page.keyboard.down('Shift')
    await page.keyboard.down(key)
    await page.waitForFunction(s=>JSON.parse(document.querySelector('canvas').dataset.pose).s>=s,s-(fast?.27:.12),{timeout:30000})
    await page.keyboard.up(key)
    if(fast)await page.keyboard.up('Shift')
    await page.waitForTimeout(510)
  }
  async function look(dx,dy){
    const x=width/2-dx/2,y=height/2-dy/2
    await page.mouse.move(x,y)
    await page.mouse.down()
    await page.mouse.move(x+dx,y+dy,{steps:5})
    await page.mouse.up()
    await page.waitForTimeout(690)
  }
  await shoot(mobile?'landscape':'alley')
  if(errors.length)throw Error(errors.slice(0,2).join('\n'))
  if(!quick){
    const perf=await page.evaluate(()=>new Promise(resolve=>{
      const times=[]
      const measure=t=>{times.push(t); if(times.length<61) requestAnimationFrame(measure)
        else resolve({seconds:(times[60]-times[0])/1000,frames:60})}
      requestAnimationFrame(measure)
    }))
    report.cadence=perf
    await walk(.58,true)
    await shoot('lanterns')
    await walk(2.37)
    await look(-315,34)
    await shoot('gate')
    await look(338,199)
    await shoot('rain')
    await look(-46,-466)
    await shoot('sky')
    await page.keyboard.press('r')
    await walk(9.84,true)
    await look(183,9)
    await shoot('drinks')
    await look(-147,0)
    await walk(22.57,true)
    await shoot('bend')
    await walk(26.43,true)
    await shoot('headlights')
    await look(-604,12)
    await look(-640,0)
    await shoot('return')
    assert((await pose()).s>26)
    // Facing back down the street, reverse into the parked car. Slide
    // laterally, then back past it to make sure the gap is navigable.
    await page.keyboard.down('s')
    await page.waitForTimeout(3390)
    await page.keyboard.up('s')
    await page.waitForTimeout(390)
    const bumper=await pose()
    assert(bumper.s>29 && bumper.s<30.4,'car bumper collision failed')
    await page.keyboard.down('d')
    await page.waitForTimeout(1400)
    await page.keyboard.up('d')
    await page.waitForTimeout(350)
    await page.keyboard.down('Shift')
    await page.keyboard.down('s')
    await page.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.pose).s>36,undefined,{timeout:11000})
    await page.keyboard.up('s')
    await page.keyboard.up('Shift')
    await page.waitForTimeout(500)
    const beyond=await pose()
    await look(-102,15)
    await shoot('parked')
    await page.keyboard.press('r')
    await page.waitForTimeout(340)
    const reset=await pose()
    assert(Math.abs(reset.s+4.88)<.03)
    await page.keyboard.down('a')
    await page.waitForTimeout(1400)
    await page.keyboard.up('a')
    await page.waitForTimeout(400)
    const left=await pose()
    assert(left.x < -1.53 && left.x > -1.74)
    await page.keyboard.press('r')
    report.tests={reset:reset.s,wallLimit:left.x,carStop:bumper.s,passedCar:beyond.s}
    report.errors=errors
    await writeFile(folder+'/inspection.json',JSON.stringify(report,null,2))
  }
  if(errors.length) throw Error(errors.slice(0,3).join('\n'))
} finally {
  await browser?.close()
  await server?.close()
}
