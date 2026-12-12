import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {pixels} from './png-reader.mjs'
import {capture} from './capture.mjs'
import {mkdirSync,writeFileSync,readdirSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
import {bends} from './src/markers.js'
import {road,drive,carState,length,format,gates,corners} from './src/physics.js'
const output='review/round-'+(process.argv[2]||'current')
mkdirSync(output,{recursive:true})
const server=await serve()
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[],http=[],test={browser:b.version(),viewport:[1280,720],utc:new Date().toISOString()}
function listen(p){
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.on('response',r=>http.push([r.url().slice(server.url.length),r.status()]))
}
try{
  let directions=0
  for(const {a,b,dir,arrows} of bends){
    assert.equal(dir,Math.sign(road(b).a-road(a).a))
    assert(arrows.length>=3)
    for(const s of arrows){
      assert(s>a&&s<b&&gates.every(g=>Math.abs(s-g)>7))
      assert.equal(Math.sign(road(s+1).a-road(s-1).a),dir)
      directions++
    }
  }
  test.markers={bends:bends.length,boards:directions,splitCues:[]}
  const p=await b.newPage({viewport:{width:1280,height:720}})
  listen(p)
  // Feed a reproducible frame clock to the unmodified public JS. Steering uses
  // real keyboard input. No game state or renderer variables are overridden.
  await p.addInitScript(()=>{
    let frame,now
    window.requestAnimationFrame=fn=>{frame=fn;return 1}
    window.step=n=>{if(!now){now=performance.now();frame(now)}
      if(n===0)frame(now)
      for(let i=0;i<n;i++){now+=100;frame(now)}
    }
  })
  const step=n=>p.evaluate(n=>window.step(n),n)
  const mode=()=>p.getAttribute('body','data-mode')
  const shot=(file,compare=false)=>capture(p,output,file,compare)
  const click=selector=>p.locator(selector).dispatchEvent('click')
  await p.goto(server.url)
  await p.evaluate(()=>document.fonts.ready)
  await step(1)
  test.graphics=await p.evaluate(()=>{const gl=document.querySelector('canvas').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})
  assert.equal(await mode(),'home')
  await shot('home')
  await click('#controls');assert.equal(await mode(),'help')
  await shot('controls');await p.keyboard.press('Escape')
  await p.keyboard.press('Enter');assert.equal(await mode(),'count')
  await step(35);assert.equal(await mode(),'run')
  await p.keyboard.down('KeyW');await step(18)
  const speed=+await p.textContent('#kph')
  assert(speed>50)
  await p.keyboard.down('KeyD');await p.keyboard.down('Space');await step(5)
  await p.keyboard.up('KeyD');await p.keyboard.up('Space');await p.keyboard.up('KeyW')
  await p.keyboard.down('KeyS');await step(6);await p.keyboard.up('KeyS')
  const braking=+await p.textContent('#kph')
  assert(braking<speed)
  await p.keyboard.press('Escape');assert.equal(await mode(),'pause')
  const parked=await p.textContent('#elapsed')
  await step(8);assert.equal(parked,await p.textContent('#elapsed'))
  await p.keyboard.press('Enter');assert.equal(await mode(),'run')
  await p.keyboard.press('KeyR');assert.equal(await mode(),'count')
  await p.keyboard.down('ArrowUp')
  await step(35)
  test.startTime=await p.textContent('#elapsed')
  // In the first 35 frames the countdown consumes 415 fixed integration steps.
  const c=carState()
  const keys={left:0,right:0,up:1,down:0,hand:0}
  const advance=n=>{for(let i=0;i<n&&c.s<length;i++)drive(c,keys,1/120)}
  advance(Math.round(Number(test.startTime.slice(3))*120))
  const held={left:false,right:false}
  let frames=0,active=0
  const notes=[]
  let lastNote=-1
  while(c.s<length&&frames<1800){
    const r=road(c.s+3+c.v*.13).a-road(c.s-3+c.v*.13).a
    const desired=r*c.v*c.v*.39/6-1.8*c.x-.23*c.vx
    keys.left=+(desired< -5);keys.right=+(desired>5)
    for(const side of ['left','right']){
      if(!!keys[side]!==held[side]){
        const code=side==='left'?'ArrowLeft':'ArrowRight'
        if(keys[side])await p.keyboard.down(code);else await p.keyboard.up(code)
        held[side]=!!keys[side];active++
      }
    }
    advance(12);await step(1);frames++
    if(c.s<length){
      const info=await p.evaluate(()=>{
        const nav=document.getElementById('navigator')
        return nav&&[Number(nav.dataset.index),document.getElementById('turnName').textContent,document.getElementById('turnDistance').textContent]
      })
      if(info){
        const [index,name,value]=info
        assert(index===lastNote||index===lastNote+1)
        const m=+value.split(' ')[0]
        if(lastNote!==index){
          notes.push({name,shownAt:format(c.t),firstDistance:value})
          lastNote=index
        }
        const entry=notes.at(-1)
        if(index<corners.length){
          const [start,end]=corners[index]
          const direction=Math.sign(road(end).a-road(start).a)
          assert(name.endsWith(direction>0?'Right':'Left'))
          assert(c.s<(start+end)/2)
          if(value==='Now'){
            assert(c.s>=start&&c.s<end)
            if(!entry.now)Object.assign(entry,{now:format(c.t),at:+c.s.toFixed(2),kph:Math.round(c.v*3.6)})
          }else{
            assert(Number.isFinite(m)&&m>0&&m%5===0&&!entry.now)
            assert(m<=+entry.firstDistance.split(' ')[0])
            if(entry.last!==undefined)assert(m<=entry.last)
            entry.last=m
          }
        }else assert.equal(name,'Finish')
      }
    }
    if([32,40,45,47,52,55,95,180,200,222,228,233,238,242,245,248,251,253,254,255,257,258,259,260,261,262,263,264,270,296,332,350,390,434,441,447,450,453,456,468,484,500,510,539,610,639,643].includes(frames)){
      const data=[frames,await p.textContent('#elapsed'),await p.textContent('#kph'),await p.textContent('#dist')]
      console.log(data)
      test['frame'+frames]=data
      const original=await shot('race-'+frames,frames===251)
      if(frames===251){
        await p.setViewportSize({width:390,height:844})
        await step(0)
        await shot('ray-phone')
        await p.setViewportSize({width:1280,height:720})
        await step(0)
        await p.keyboard.press('Escape');await step(7)
        assert.equal(await mode(),'pause')
        await p.keyboard.press('Escape')
        for(const key of ['ArrowUp',...Object.keys(held).filter(k=>held[k]).map(k=>k==='left'?'ArrowLeft':'ArrowRight')]){
          await p.keyboard.up(key);await p.keyboard.down(key)
        }
        await step(0)
        assert.equal(await p.textContent('#elapsed'),data[1])
        const resumed=await shot('ray-resumed',true)
        const before=pixels(original),after=pixels(resumed)
        let peak=0,different=0,pixel=-1
        for(let i=0;i<before.length;i++){
          const delta=Math.abs(before[i]-after[i])
          if(delta)different++
          if(delta>peak){peak=delta;pixel=Math.floor(i/3)}
        }
        test.rayPause={elapsed:data[1],pauseMs:700,peak,different}
        if(peak>1)test.rayPause.at=[pixel%1280,Math.floor(pixel/1280)]
        assert(peak<=1&&different<1000,JSON.stringify(test.rayPause))
      }
      if(frames===200||frames===350||frames===500){
        const cue=await p.textContent('#cue')
        assert.match(cue,new RegExp('Split '+Math.floor(frames/150)))
        test.markers.splitCues.push(cue)
      }
    }
  }
  if(await mode()!=='finish')await step(2)
  assert.equal(await mode(),'finish')
  await shot('finish')
  if(notes.length){
    assert.equal(notes.length,corners.length+1)
    assert(notes.slice(0,-1).every(n=>n.now))
    test.notes=notes
    console.log('Corners',notes.length-1)
  }
  Object.assign(test,{speed,braking,pause:true,restart:true,frames,steeringChanges:active,expected:format(c.t),final:await p.textContent('#final')})
  console.log('Final',test.final,'expected',test.expected)
  assert.equal(test.final,test.expected)
  await p.keyboard.up('ArrowUp');await click('#accept')
  assert.equal(await mode(),'count');await step(35)
  assert.equal(await mode(),'run')
  await p.reload();await step(1);assert.equal(await p.textContent('#best'),test.final)
  test.saved=true
  const phone=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  listen(phone)
  await phone.goto(server.url);await phone.waitForSelector('#start')
  await capture(phone,output,'mobile')
  await phone.tap('#start')
  await phone.waitForFunction(()=>document.body.dataset.mode==='run')
  const client=await phone.context().newCDPSession(phone)
  const touchPoints=await phone.evaluate(()=>['up','left'].map((name,id)=>{
    const box=document.querySelector('[data-key="'+name+'"]').getBoundingClientRect()
    return {x:box.left+box.width/2,y:box.top+box.height/2,id}
  }))
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints})
  await phone.waitForFunction(()=>Number(document.getElementById('kph').textContent)>=30)
  assert.equal(await phone.locator('#touch .active').count(),2)
  await capture(phone,output,'mobile-drive')
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await phone.tap('#stop');assert.equal(await phone.locator('body').getAttribute('data-mode'),'pause')
  assert.equal(await phone.locator('#restart').count(),1)
  assert(await phone.isVisible('button#restart'))
  await capture(phone,output,'mobile-pause')
  await phone.tap('#restart',{timeout:2500})
  assert.equal(await phone.locator('body').getAttribute('data-mode'),'count')
  await phone.waitForFunction(()=>document.getElementById('elapsed').textContent==='00:00.000')
  assert.equal(await phone.textContent('#kph'),'000')
  assert.equal(await phone.locator('#touch .active').count(),0)
  test.phone='390x844 touch gas + left, pause, restart button tapped, speed and elapsed reset'
  assert.deepEqual(errors,[])
  for(const [name,status] of http){assert(!name.startsWith('http'));assert.equal(status,200)}
  const dir='../../public/games/01/'
  const bytes=Object.fromEntries(readdirSync(dir).map(f=>[f,statSync(dir+f).size]))
  Object.assign(test,{bytes,total:Object.values(bytes).reduce((a,b)=>a+b,0),errors,http})
  writeFileSync(output+'/validation'+(process.env.RALLY_RUN?'-'+process.env.RALLY_RUN:'')+'.json',JSON.stringify(test,null,2))
  console.log('Passed',test.total,'bytes')
}finally{console.log(errors);await b.close();server.close()}
