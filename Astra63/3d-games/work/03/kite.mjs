import {chromium} from 'playwright-core'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'
import {newRun,pads,update,heading,dist,sin,cos,islands} from './src/game.js'
import {unpack} from './src/save.js'
import {startKite,flyKite,targets} from './src/kite.js'

const flag=k=>process.argv.includes('--'+k)
const format=['phone','wide','tiny','short'].find(flag),touch=!!format,before=flag('before')
const [width,height]=({phone:[390,844],tiny:[320,568],wide:[844,390],short:[568,320]})[format]||[1280,720]
const dir='.cache/evidence/',id=(before?'old-':flag('mouse')?'mouse-':'')+(format?format+'-':'')+'kite'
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
  const state=newRun(),home=islands[3]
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
  const see=selector=>page.locator(selector).isVisible()
  await wait(12)
  await seek(pads.find(p=>p.id===0&&p.to===3),()=>!!state.flight)
  for(let j=0;j<40&&state.flight;j++)await frame()
  await wait(10);await snap('arrival')
  await go(-2.73,.02)
  await wait(10);await snap('field')
  assert.equal(state.island,3)
  log.action=await see('#observe')
  log.coins=await page.locator('#money').textContent()
  assert.equal(log.coins,'2')
  if(!before){
    assert.ok(log.action)
    const input=touch?'touch':flag('mouse')?'mouse':'keyboard'
    const lit=()=>page.locator('#skyStars .lit').count()
    async function inspect(label){
      const issues=await page.evaluate(()=>{
        const elems=[...document.querySelectorAll('#observe,#hint,#watch button,#skyStars,#steer,#watch header,#friendTask,#stats,#up,#pad,#quest,#marker,#saveNote')].map(el=>({el,r:el.getBoundingClientRect()})).filter(e=>e.r.width>0)
        const errors=[]
        for(const [j,{el,r}] of elems.entries()){
          if(!['observe','leave','sing','steer','skyStars',''].includes(el.id))continue
          for(const {el:e,r:a} of elems)if(e!==el&&r.x<a.right&&r.right>a.x&&r.y<a.bottom&&r.bottom>a.y)errors.push([el.id,e.id])
          if(r.x<0||r.right>innerWidth||r.y<0||r.bottom>innerHeight||el.scrollWidth>el.clientWidth+1)errors.push([el.id,'clipped'])
          if(el.nodeName==='BUTTON'&&!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))errors.push([el.id,'covered'])
        }
        return errors
      })
      log.stops.push({label,issues})
    }
    await inspect('observe')
    let k
    async function open(mask,label){
      await click('#observe','Enter');await tick(14);await snap(label)
      assert.ok(await see('#watch'))
      assert.equal(await page.locator('#watch h2').textContent(),'Star Kite')
      k=startKite(mask)
      for(let i=0;i<14;i++)flyKite(k,0,0,.06,width/height,height)
      await inspect(label)
    }
    async function close(){
      await click('#leave','Escape');await tick(3)
      assert.ok(await see('#observe'))
      assert.equal(await page.locator('#money').textContent(),log.coins)
    }
    async function catchStar(i){
      const [x,y]=targets[i]
      if(input==='keyboard'){
        let previous=[]
        for(let f=0;f<55&&!(k.mask&1<<i);f++){
          const dx=Math.abs(x-k.x)>.028?Math.sign(x-k.x):0,dy=Math.abs(y-k.y)>.026?Math.sign(y-k.y):0
          const pressed=(i%2?['ArrowRight','ArrowLeft','ArrowDown','ArrowUp']:['d','a','s','w']).filter((_,j)=>[dx>0,dx<0,dy>0,dy<0][j])
          for(const key of previous)if(!pressed.includes(key))await page.keyboard.up(key)
          for(const key of pressed)if(!previous.includes(key))await page.keyboard.down(key)
          previous=pressed
          await tick()
          flyKite(k,dx,dy,.06,width/height,height)
        }
        for(const key of previous)await page.keyboard.up(key)
      }else{
        const p={x:width*x,y:height*y}
        if(touch){
          await send('Start',{x:width*.46,y:height*.43});await send('Move',p)
          await tick(5);await send('End')
        }else{
          await page.mouse.move(width*.46,height*.43);await page.mouse.down()
          await page.mouse.move(p.x,p.y,{steps:3});await tick(5);await page.mouse.up()
        }
        await tick(24)
      }
      const mask=(await row())[13]
      assert.ok(mask&1<<i,JSON.stringify({i,mask,input,k}))
      log.catches.push([i,mask,await lit()])
      return mask
    }
    log.controls=input;log.catches=[]
    await open(0,'sky')
    assert.equal(await lit(),0)
    await catchStar(0);const partial=await catchStar(1);await snap('two')
    assert.equal(partial,3)
    await close()
    await page.reload();await begin()
    Object.assign(state,unpack(JSON.stringify(await row())))
    await wait(13);await go(-2.73,.02);await wait(10)
    await open(partial,'restored')
    assert.equal(await lit(),2)
    for(const i of [2,4,3])await catchStar(i)
    await tick(7);await snap('finish')
    await inspect('finish')
    assert.equal(await lit(),5)
    assert.ok(await see('#sing'))
    await click('#sing','Space');await tick(12)
    assert.equal(await lit(),0)
    await close()
    assert.equal((await row())[13],31)
    await snap('post')
    log.replay=true
    await page.reload();await begin()
    assert.equal((await row())[13],31)
    Object.assign(state,unpack(JSON.stringify(await row())))
    await wait(13)
    for(const [from,to] of [[3,0],[0,1]]){
      await seek(pads.find(p=>p.id===from&&p.to===to),()=>!!state.flight)
      assert.equal(state.flight.to,to)
      if(to===1){await wait(9);await snap('reward')}
      for(let j=0;j<40&&state.flight;j++)await frame()
      await wait(6)
    }
    assert.equal((await row())[13],31)
    log.reward=true
    assert.ok(log.stops.every(s=>!s.issues.length),JSON.stringify(log.stops))
  }
  assert.deepEqual(log.errors,[])
  console.log(id,log.action,log.catches,log.replay,log.reward,log.errors)
}finally{
  await writeFile(dir+id+'.json',JSON.stringify(log,null,2)+'\n')
  await browser.close();web.close()
}
