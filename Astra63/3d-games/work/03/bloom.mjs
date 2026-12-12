import {chromium} from 'playwright-core'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'
import {newRun,pads,update,heading,dist,sin,cos,islands} from './src/game.js'
import {unpack} from './src/save.js'

const flag=k=>process.argv.includes('--'+k)
const format=['phone','wide','tiny','short'].find(flag),touch=!!format,before=flag('before')
const [width,height]=({phone:[390,844],tiny:[320,568],wide:[844,390],short:[568,320]})[format]||[1280,720]
const dir='.cache/evidence/',id=(before?'old-':flag('resume')?'resume-':'')+(format?format+'-':'')+'bloom'
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const log={browser:browser.version(),width,height,input:touch?'stick':'keyboard',errors:[],stops:[]}
try{
  await mkdir(dir,{recursive:true})
  const url='http://127.0.0.1:'+web.address().port+'/games/03/'
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
  const dev=await page.context().newCDPSession(page)
  page.on('pageerror',e=>log.errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  page.on('request',r=>{if(!r.url().startsWith(url))log.errors.push(r.url())})
  await page.addInitScript(()=>{
    let queue=[],t=0
    window.requestAnimationFrame=f=>queue.push(f)
    window.step=()=>{t=t?t+60:performance.now();const todo=queue;queue=[];for(const f of todo)f(t)}
  })
  const tick=(n=1)=>page.evaluate(n=>{while(n--)window.step()},n)
  const snap=async label=>page.screenshot({path:dir+id+'-'+label+'.png'})
  const send=(type,p)=>dev.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:p?[{id:1,...p}]:[]})
  const click=async(selector,key)=>touch?page.locator(selector).tap({timeout:2500}):page.keyboard.press(key)
  const begin=async()=>{
    await tick()
    await page.evaluate(()=>document.fonts.ready)
    await click('#play','Enter')
  }
  const state=newRun(),home=islands[2]
  const row=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('astra-arcade.skybound.03.v1')))
  const keys=['d','a','w','s']
  let held=[]
  await page.goto(url);await begin()
  const pad=await page.locator('#pad').boundingBox()
  const point=(x,y)=>({x:pad.x+pad.width*(.5+x*.49),y:pad.y+pad.height*(.5-y*.49)})
  async function frame(x=0,y=0,jump=false,n=1){
    const den=Math.max(1,Math.hypot(x,y))
    const input={x:x/den,y:y/den,jump,held:false}
    const down=keys.filter((k,j)=>[x>0,x<0,y>0,y<0][j])
    if(down.join()!==held.join()){
      if(touch){
        if(!held.length)await send('Start',point(0,0))
        if(down.length)await send('Move',point(input.x,input.y))
        else await send('End')
      }else{
        for(const b of held)if(!down.includes(b))await page.keyboard.up(b)
        for(const b of down)if(!held.includes(b))await page.keyboard.down(b)
      }
      held=down
    }
    if(jump)await click('#up','Space')
    await tick(n)
    for(let j=0;j<n;j++)for(let left=.06;left>0;){
      const dt=Math.min(left,1/90)
      update(state,input,dt);input.jump=false;left-=dt
    }
  }
  const wait=n=>frame(0,0,false,n)
  async function seek(p,done=()=>dist(state,p)<.42){
    for(let j=0;j<50&&!done();j++){
      const a=heading(state,p)-state.yaw
      await frame(Math.round(sin(a)),Math.round(cos(a)))
    }
    assert.ok(done(),JSON.stringify([p,state.x,state.z]))
  }
  const go=(x,z)=>seek({x:x+home.x,z:z+home.z})
  async function stop(label,n){
    await wait(10)
    const measure=()=>page.evaluate(()=>{
      const el=document.querySelector('#event'),r=el.getBoundingClientRect()
      const blocked=[...document.querySelectorAll('#hud button,#hint,#stats,#quest,#saveNote,#pad,nav button')].filter(e=>{
        const a=e.getBoundingClientRect()
        return a.width>0&&a.x<r.right&&a.right>r.x&&a.y<r.bottom&&a.bottom>r.y
      }).map(e=>e.id||e.className)
      return {text:el.hidden?'':el.textContent,coins:document.querySelector('#money').textContent,blocked,clipped:r.left<0||r.right>innerWidth||el.scrollWidth>el.clientWidth+1}
    })
    const note=await measure()
    log.stops.push({label,...note})
    await snap(label)
    if(n&&flag('resume')){
      const sizes=touch?[[360,740],[412,915],[480,320],[667,375],[768,1024],[820,1180],[1024,768]]:
        [[745,720],[768,1024],[900,600],[1024,768],[1170,970],[1280,1024],[1440,900],[1920,1080]]
      for(const [w,h] of sizes){
        await page.setViewportSize({width:w,height:h});await wait(1)
        const result=await measure()
        ;(log.layout??=[]).push({label,w,h,...result})
        if(result.blocked.length||result.clipped||w===1170&&n===3)await snap(label+'-'+w)
      }
      await page.setViewportSize({width,height});await wait(1)
    }
    assert.equal(state.island,2);assert.equal(state.falls,0)
    if(!before&&n)assert.match(note.text,n===3?/Fox/:new RegExp(n+' / 3'))
  }
  await wait(12)
  await seek(pads.find(p=>p.id===0&&p.to===2),()=>!!state.flight)
  for(let j=0;j<40&&state.flight;j++)await frame()
  await stop('arrival')
  await go(.38,3.36);await stop('south',1)
  if(flag('resume')){
    const data=await row()
    assert.equal(data[12],1)
    log.partial=data
    await page.reload();await begin()
    Object.assign(state,unpack(JSON.stringify(data)))
    await wait(16);await snap('partial')
    assert.equal((await row())[12],1)
    await go(.38,3.36);await wait(8)
    assert.equal(await page.locator('#event').isVisible(),false)
  }
  await go(-3.83,2.59);await go(-5.48,.66);await go(-5.76,-.81);await stop('west',2)
  await go(-5.73,-3.94);await go(-3.1,-4.31);await go(-.72,-4.19);await stop('north',3)
  await wait(10);await snap('fox')
  await frame(0,0,true,7);await snap('hop')
  await wait(17);await snap('heart')
  await go(1.36,-2.68);await go(1.66,.82);await go(1.49,2.36);await stop('garden')
  await wait(13);await snap('pair')
  await frame(0,0,true,7);await snap('together')
  await wait(18);await snap('rest')
  if(!before){
    const money=await page.locator('#money').textContent()
    log.saved=await row()
    assert.equal(log.saved[12],7)
    await page.reload();await begin();await tick(32);await snap('restored')
    assert.equal(await page.locator('#money').textContent(),money)
    assert.equal((await row())[12],7)
    log.recalled=true
    await click('#up','Space');await tick(7);await snap('reunion')
    assert.ok(log.stops.slice(1,4).every(o=>!o.clipped&&!o.blocked.length),JSON.stringify(log.stops))
    if(log.layout)assert.deepEqual(log.layout.filter(o=>o.clipped||o.blocked.length||!o.text),[])
  }
  assert.deepEqual(log.errors,[])
  console.log(id,log.stops.map(o=>o.text),log.recalled,log.errors)
}finally{
  await writeFile(dir+id+'.json',JSON.stringify(log,null,2)+'\n')
  await browser.close();web.close()
}
