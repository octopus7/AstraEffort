// Offline camera rig for the real browser build. Never bundled into the game.
// node promo.mjs look 1 2 3  |  node promo.mjs film 1 2 3  |  node promo.mjs compare 1
import {createServer} from 'node:http'
import {once} from 'node:events'
import {mkdir,readFile,writeFile,rename,stat} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {spawn} from 'node:child_process'
import {chromium} from 'playwright-core'
import {strict as assert} from 'node:assert'
import {length} from './src/line.js'
import {Freight} from './src/freight.js'
const [mode='look',...ids]=process.argv.slice(2)
const root='../../public/games/05/',cache='.cache/promo/'
await mkdir(cache,{recursive:true})
const film=mode==='film',compare=mode==='compare'
const width=film||compare?1920:960,height=width*9/16,fps=30,frames=150
const scenes=[null,
  {name:'Blackridge coal departure',stop:2,lap:0,elapsed:1.82,speed:.265,whistle:1.85},
  {name:'Sweetwater grain over the timber trestle',stop:0,lap:3,elapsed:1.51,speed:.81,whistle:2.24},
  {name:'Copper Bend mail over the iron trestle',stop:1,lap:3,elapsed:9.002,speed:.202,whistle:1.14}
]
function opening(shot){
  const f=new Freight()
  Object.assign(f,{cash:6202,upgrades:7,caboose:1,stop:shot.stop,jobs:28})
  f.miles=shot.lap*length+f.origin.s
  f.stock.fill(12);f.want.fill(12)
  f.order();f.step(1.2);f.order()
  f.step(Math.max(0,shot.elapsed-2.3))
  return {freight:f,sound:false}
}
const sha=b=>createHash('sha256').update(b).digest('hex')
let encoder,inputs,stock,rawSHA
const server=createServer(async(req,res)=>{
  try{
    if(req.url==='/frame'&&req.method==='POST'&&encoder){
      const chunks=[]
      for await(const b of req)chunks.push(b)
      const raw=Buffer.concat(chunks)
      assert.equal(raw.length,width*height*4)
      rawSHA.push(sha(raw))
      await new Promise((resolve,reject)=>encoder.stdin.write(raw,e=>e?reject(e):resolve()))
      inputs++;res.end('ok')
      return
    }
    const name=req.url.slice(1)||'index.html'
    assert(/^[\w.-]+\.(html|css|js|woff2)$/.test(name))
    res.setHeader('Content-Type',({'html':'text/html; charset=utf-8','js':'text/javascript','woff2':'font/woff2','css':'text/css'})[name.split('.').pop()])
    res.setHeader('Cache-Control','no-store')
    res.end(name==='freight.js'?stock:await readFile(root+name))
  }catch(e){console.error(e);res.writeHead(500);res.end('error')}
})
function rig({id,shot,frames,fps,width,height}){
  const game=window.rail,f=game.freight
  const canvas=game.canvas
  const sink=new OffscreenCanvas(width,height),mix=sink.getContext('2d',{alpha:false,willReadFrequently:true})
  const draw=game.renderer.render
  let time=0,frame=0,voice=false
  const marks=[]
  const smooth=t=>t*t*(3-2*t)
  const lerp=(a,b,u)=>a+(b-a)*u
  game.cameraTarget=()=>{
    const p=game.loco,t=Math.min(1,time*fps/(frames-1)),s=smooth(t)
    let ahead,side,y,yaw,tilt,dist
    if(id===1){
      const crane=.28*t+.72*s
      ahead=lerp(-.37,-.51,crane)
      side=0;y=lerp(1.015,2.28,crane)
      yaw=p.yaw+lerp(.075,.47,s)
      tilt=lerp(.401,.17,1-(1-crane)**1.75)
      dist=lerp(4.98,12.55,crane)
    }else if(id===2){
      ahead=lerp(-8.2,-9.8,t)
      side=lerp(-3.8,-.85,t);y=1.17
      yaw=p.yaw+lerp(.32,.84,s)
      tilt=lerp(.55,.78,s)
      dist=lerp(58,47,s)
    }else{
      ahead=lerp(3.2,-.42,s)
      side=0;y=lerp(2.08,2.23,t)
      const dx=lerp(59.1,55.7,t)-(p.x+ahead*p.dx)
      const dz=lerp(-209.1,-217.72,t)-(p.z+ahead*p.dz)
      const rise=lerp(4.56,2.86,s)-y
      yaw=Math.atan2(dx,dz)
      tilt=Math.atan2(rise,Math.hypot(dx,dz))
      dist=Math.hypot(dx,dz,rise)
    }
    Object.assign(game.view,{x:p.x+ahead*p.dx-side*p.dz,z:p.z+ahead*p.dz+side*p.dx,
      y,yaw,tilt,dist,fit:0})
  }
  const step=(dt,visible)=>{
    if(shot.whistle>=0&&time>=shot.whistle&&!voice){
      f.soundWhistle();game.blow();voice=true
    }
    if(dt>0)f.step(dt)
    game.renderer.render=visible?draw:()=>{}
    game.draw(Math.max(1e-7,dt),dt)
  }
  const warm=shot.elapsed-f.elapsed
  const count=Math.ceil(warm*60)
  for(let i=0;i<count;i++)step(warm/count,false)
  step(0,true)
  return async (last,send=false,shutter=3)=>{
    const stat=[]
    let photo
    for(;frame<=last;frame++){
      const visible=send||frame===last
      for(let i=0;i<shutter;i++){
        const pulse=frame+(shutter===1?0:i*.38/(shutter-1))
        const old=time
        time=pulse/fps
        step((time-old)*shot.speed,visible)
        if(i===0){
          const data={frame,elapsed:f.elapsed,speed:f.speed,miles:f.miles,amount:f.amount,hour:f.hour,
             x:game.loco.x,z:game.loco.z,heading:game.loco.yaw,puff:game.exhaust.cloud.count,
             whistle:voice,pump:game.train.express.pump.hit,view:{...game.view}}
          marks.push(data)
          if(visible){
            const {calls,triangles}=game.renderer.info.render
            stat.push({...data,calls,triangles})
            if(!send)photo=canvas.toDataURL('image/png')
          }
        }
        if(send){
          mix.globalAlpha=1/(i+1)
          mix.drawImage(canvas,0,0)
        }
      }
      if(send){
        const pixels=mix.getImageData(0,0,width,height).data
        const response=await fetch('/frame',{method:'POST',body:pixels})
        if(!response.ok)throw Error('Video pipe failed')
      }
    }
    return {stat,photo,marks:send?marks:undefined,phase:f.phase}
  }
}
async function shoot(browser,id,old=false){
  const start=new Date(),shot=scenes[id]
  assert(shot)
  const bundle=await readFile(old?cache+'31.js':root+'freight.js','utf8')
  const output=cache+'shot'+id
  const part=output+'.part.mp4'
  if(film)assert(!existsSync(output+'.mp4'),'Finished movie already exists')
  // Only in this process, take ownership of the renderer clock and camera.
  // The release file, shaders, meshes, animation and freight simulation stay intact.
  stock=bundle.replace('this.input(),window.addEventListener("resize"','window.rail=this,this.input(),window.addEventListener("resize"')
    .replace(/(\w+)=performance.now\(\),(\w+)\(\1\),(\w+)\("loading"\).remove\(\)/,'$1=performance.now(),$3("loading").remove()')
  assert(stock.includes('window.rail=this')&&stock.includes('performance.now(),')&&!/(\w+)=performance.now\(\),(\w+)\(\1\),(\w+)\("loading"\)\.remove\(\)/.test(stock))
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
  const errors=[]
  page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text())}})
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  await page.addInitScript(data=>localStorage.setItem('prairie-freight.game.v1',JSON.stringify(data)),opening(shot))
  await page.goto('http://127.0.0.1:'+server.address().port+'/')
  await page.waitForSelector('#loading',{state:'detached',timeout:60000})
  const proc=await page.evaluateHandle(rig,{id,shot,frames,fps,width,height})
  const run=async (last,send=false,shutter=3)=>page.evaluate(([fn,i,v,n])=>fn(i,v,n),[proc,last,send,shutter])
  console.log(new Date().toISOString(),mode,id,old?'before':'after',shot.name)
  if(!film){
    const times=compare?[9]:[0,37,75,112,149]
    for(const k of times){
      const {photo,stat}=await run(k)
      const file=compare?(old?'before':'after')+'32-motion':'preview'+id+'-'+k
      await writeFile(cache+file+'.png',Buffer.from(photo.split(',')[1],'base64'))
      if(compare)await writeFile(cache+file+'.json',JSON.stringify({source:sha(bundle),snapshot:stat[0]},null,2))
      const a=stat[0]
      console.log(file,a.x.toFixed(1),a.z.toFixed(1),a.hour.toFixed(2),a.speed.toFixed(1),a.triangles)
    }
  }else{
    inputs=0;rawSHA=[]
    encoder=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',width+'x'+height,'-r','30','-i','pipe:0',
      '-an','-vf','scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p',
      '-c:v','libx264','-threads','4','-preset','fast','-crf','14','-pix_fmt','yuv420p','-colorspace','bt709',
      '-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',part],{windowsHide:true,stdio:['pipe','ignore','inherit']})
    const closed=once(encoder,'close')
    let result
    try{result=await run(frames-1,true)}finally{encoder.stdin.end()}
    assert.equal((await closed)[0],0)
    encoder=null
    assert.equal(inputs,frames)
    assert.equal(new Set(rawSHA).size,frames)
    assert.equal(result.phase,'rolling')
    assert.deepEqual(errors,[])
    const {marks}=result
    for(let j=1;j<marks.length;j++){
      assert(marks[j].miles>marks[j-1].miles&&marks[j].amount===12)
      assert(Math.abs(marks[j].elapsed-marks[j-1].elapsed-shot.speed/fps)<1e-7)
    }
    const report={start,end:new Date(),bundle:sha(bundle),id,shot,inputs,width,height,fps,unique:new Set(rawSHA).size,rawSHA,records:result.stat,errors}
    await writeFile(output+'.json',JSON.stringify(report))
    await rename(part,output+'.mp4')
    console.log('ready',output,(await stat(output+'.mp4')).size,'bytes',report.end-start,'ms')
  }
  assert.deepEqual(errors,[])
  await page.close()
}
server.listen(0,'127.0.0.1')
await once(server,'listening')
let browser
try{
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']})
  for(const id of ids.length?ids:[1,2,3]){
    if(compare)await shoot(browser,+id,true)
    await shoot(browser,+id)
  }
}finally{
  if(encoder)encoder.stdin.end()
  await browser?.close()
  server.close()
}
