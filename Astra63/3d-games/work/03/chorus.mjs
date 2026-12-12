import {chromium} from 'playwright-core'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'
import {unpack} from './src/save.js'
import {newRun,pads,update,heading,dist,sin,cos,islands} from './src/game.js'

const flag=k=>process.argv.includes('--'+k)
const format=['phone','wide','tiny','short'].find(flag),touch=!!format,before=flag('before')
const [width,height]=({phone:[390,844],tiny:[320,568],wide:[844,390],short:[568,320]})[format]||[1280,720]
const dir='.cache/evidence/',id=(before?'old-':flag('mouse')?'mouse-':'')+(format?format+'-':'')+'chorus'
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
    // Observe envelopes scheduled on the real browser's audio graph.
    const set=AudioParam.prototype.setValueAtTime
    window.notes=[]
    AudioParam.prototype.setValueAtTime=function(value,time){
      const result=set.call(this,value,time)
      if([392,494,587].includes(value))window.notes.push(value)
      return result
    }
    let queue=[],t=0
    window.requestAnimationFrame=f=>queue.push(f)
    window.step=()=>{t=t?t+60:performance.now();const todo=queue;queue=[];for(const f of todo)f(t)}
  })
  const tick=(n=1)=>page.evaluate(n=>{while(n--)window.step()},n)
  const snap=async label=>page.screenshot({path:dir+id+'-'+label+'.png'})
  const send=(type,p)=>dev.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:p?[{id:1,...p}]:[]})
  const click=async(selector,key)=>touch?page.locator(selector).tap({timeout:2500}):flag('mouse')?page.locator(selector).click({timeout:2500}):page.keyboard.press(key)
  const begin=async()=>{
    await tick()
    await page.evaluate(()=>document.fonts.ready)
    await click('#play','Enter')
  }
  const state=newRun(),home=islands[1]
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
  const see=sel=>page.locator(sel).isVisible()
  const visit=async()=>{
    await go(-3.1,3.18);await wait(8)
    assert.equal(state.island,1)
    assert.equal(await page.locator('#money').textContent(),'4')
  }
  await wait(12);await seek(pads.find(p=>p.id===0&&p.to===1),()=>!!state.flight)
  for(let j=0;j<32&&state.flight;j++)await frame()
  await wait(10);await snap('landing')
  assert.equal(await see('#observe'),false)
  await visit();await snap('shore')
  log.prompt=await see('#observe');log.coins=await page.locator('#money').textContent()
  if(!before){
    assert.ok(log.prompt)
    log.controls=touch?'touch':flag('mouse')?'mouse':'keyboard'
    log.signals=[]
    const frequencies=async()=>page.evaluate(()=>window.notes.splice(0))
    const fromSignals=a=>a.map(n=>[0,392,494,587][n])
    async function inspect(label){
      const issues=await page.evaluate(()=>{
        const elems=[...document.querySelectorAll('#observe,#hint,#watch button,#skyStars,#steer,#verse,#watch header,#friendTask,#stats,#up,#pad,#quest,#marker,#saveNote')].map(el=>({el,r:el.getBoundingClientRect()})).filter(e=>e.r.width>0)
        const errors=[]
        for(const {el,r} of elems){
          if(!['observe','leave','sing','verse',''].includes(el.id))continue
          for(const {el:e,r:a} of elems)if(e!==el&&r.x<a.right&&r.right>a.x&&r.y<a.bottom&&r.bottom>a.y)errors.push([el.id,e.id])
          // The frog buttons deliberately extend their hit area to the singer.
          // Measure the numeral itself, and check the nose is also a live target.
          const digit=el.matches('#chorus button'),range=document.createRange()
          range.selectNodeContents(el)
          const txt=range.getBoundingClientRect()
          const clipped=digit?txt.left<r.left||txt.right>r.right||txt.top<r.top||txt.bottom>r.bottom:el.scrollWidth>el.clientWidth+1
          if(r.x<0||r.right>innerWidth||r.y<0||r.bottom>innerHeight||clipped)errors.push([el.id,'clipped'])
          if(digit&&!el.disabled&&!el.contains(document.elementFromPoint(r.x+r.width/2,innerHeight*.53)))errors.push([el.textContent,'singer covered'])
          if(el.nodeName==='BUTTON'&&!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))errors.push([el.id,'covered'])
        }
        return errors
      })
      log.stops.push({label,issues})
    }
    const text=()=>page.locator('#verse span').textContent()
    const enter=async()=>{
      await click('#observe','Enter');await tick(6)
      assert.ok(await see('#watch.pond'))
      assert.equal(await page.locator('#watch h2').textContent(),'Frog Chorus')
    }
    const listen=async(label)=>{
      const notes=[]
      let prev=null
      for(let j=0;j<55;j++){
        const [dir,note]=await page.evaluate(()=>[document.querySelector('#verse span').textContent,document.querySelector('#chorus .playing')?.textContent||null])
        if(dir==='Your turn'){
          log.signals.push(notes);return notes
        }
        if(note&&note!==prev&&dir==='Watch the frogs'){
          notes.push(+note)
          if(notes.length===1&&label){await tick(3);await snap(label);await inspect(label)}
        }
        prev=note
        await tick(2)
      }
      throw Error('Still waiting for a turn')
    }
    const input=async(n,face)=>{
      if(log.controls==='keyboard')await page.keyboard.press(String(n))
      else{
        const rect=await page.locator('#chorus button').nth(n-1).boundingBox()
        const x=rect.x+rect.width/2,y=face?height*.53:rect.y+rect.height/2
        if(touch)await page.touchscreen.tap(x,y)
        else await page.mouse.click(x,y)
      }
      await tick(4)
    }
    const play=async ns=>{
      assert.equal(await text(),'Your turn')
      for(const [j,n] of ns.entries()){
        await input(n,j%2===0)
        if(j<ns.length-1)assert.equal(await page.locator('#verse .on').count(),j+1)
      }
    }
    const close=async()=>{
      await click('#leave','Escape');await tick(4)
      assert.ok(await see('#observe'))
      assert.equal(await page.locator('#money').textContent(),log.coins)
    }
    const load=async()=>{
      await page.reload();await begin()
      Object.assign(state,unpack(JSON.stringify(await row())))
      await wait(13)
    }
    await inspect('prompt')
    await click('#audio','m')
    assert.equal(await page.locator('#audio').getAttribute('aria-label'),'Enable sound')
    await enter()
    await frequencies()
    await tick(4);await snap('verse')
    const a=await listen('song');assert.equal(a.length,2)
    await snap('echo');await inspect('echo')
    await input(a[0]%3+1,false)
    assert.equal(await text(),'Try again');await snap('retry')
    assert.deepEqual(await listen(),a)
    await click('#sing','Space')
    assert.deepEqual(await listen(),a)
    await play(a);assert.equal(await text(),'Well played!')
    log.mutedHz=await frequencies()
    assert.deepEqual(log.mutedHz,[])
    assert.equal((await row())[14],1)
    log.mutedFirst=true
    await close();await load();await visit();await enter()
    assert.equal(await page.locator('#watch header span').textContent(),'Verse 2 / 3')
    log.resume=1
    await frequencies()
    const b=await listen('restored')
    log.secondHz=await frequencies()
    assert.deepEqual(log.secondHz,fromSignals(b))
    assert.equal(b.length,3);await play(b);assert.equal((await row())[14],2)
    assert.deepEqual(await frequencies(),log.secondHz)
    const c=await listen('final')
    log.thirdHz=await frequencies()
    assert.deepEqual(log.thirdHz,fromSignals(c))
    assert.equal(c.length,4);await play(c);assert.equal((await row())[14],3)
    assert.deepEqual(await frequencies(),log.thirdHz)
    assert.equal(await text(),'Rainbow unlocked!')
    await tick(11);await snap('finish');await inspect('finish')
    await click('#sing','Space')
    assert.deepEqual(await listen(),a)
    await close();await snap('post')
    assert.equal((await row())[14],3);log.replay=true
    await load()
    for(const [from,to] of [[1,0],[0,1]]){
      await seek(pads.find(p=>p.id===from&&p.to===to),()=>!!state.flight)
      assert.equal(state.flight.to,to)
      if(to===1){await wait(9);await snap('reward')}
      for(let j=0;j<40&&state.flight;j++)await frame()
      await wait(6)
    }
    assert.equal((await row())[14],3);log.reward=true
    assert.ok(log.stops.every(s=>!s.issues.length),JSON.stringify(log.stops))
  }
  assert.deepEqual(log.errors,[])
  console.log(id,log.prompt,log.coins,log.signals,log.reward,log.mutedHz,log.secondHz,log.thirdHz)
}finally{await writeFile(dir+id+'.json',JSON.stringify(log,null,2)+'\n');await browser.close();web.close()}
