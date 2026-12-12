import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'
import {route} from './route.mjs'
const sizes={phone:[390,844],wide:[844,390],tiny:[320,568],short:[568,320]}
const flag=k=>process.argv.includes('--'+k)
const size=Object.keys(sizes).find(flag),before=flag('before'),prefix=(before?'old-':'')+(size?size+'-':'')+'trips'
const [width,height]=sizes[size]||[1280,720]
const web=server().listen(0,'127.0.0.1')
const chrome=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const url='http://127.0.0.1:'+web.address().port+'/games/03/'
const dir='.cache/evidence/',key='astra-arcade.skybound.03.v1'
const log={version:chrome.version(),width,height,before,layouts:[],errors:[]}
await mkdir(dir,{recursive:true})
try{
  const p=await chrome.newPage({viewport:{width,height},hasTouch:!!size,isMobile:!!size})
  p.setDefaultTimeout(4000)
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  p.on('request',r=>{if(!r.url().startsWith(url))log.errors.push(r.url())})
  await p.addInitScript(()=>{
    let queue=[],time=0
    window.requestAnimationFrame=f=>queue.push(f)
    window.tick=()=>{time=time?time+60:performance.now();const list=queue;queue=[];for(const f of list)f(time)}
  })
  const tick=async(n=1)=>{for(let i=0;i<n;i++)await p.evaluate(()=>window.tick())}
  const snap=async name=>{
    const brief=flag('brief')
    if(brief&&name!=='portrait'&&name!=='celebrate'&&!name.startsWith('issue-'))return
    await p.evaluate(()=>document.fonts.ready)
    return p.screenshot(brief?{}:{path:dir+prefix+'-'+name+'.png'})
  }
  const hit=async(sel,k)=>{
    if(!size&&k)await p.keyboard.press(k)
    else if(size)await p.locator(sel).tap()
    else await p.locator(sel).click()
    await tick()
  }
  const text=sel=>p.locator(sel).innerText()
  const show=sel=>p.locator(sel).isVisible()
  const read=(id=0)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key+(id?'.blue':''))
  const layout=async name=>{
    const q=await p.evaluate(()=>{
      const rect=n=>n.getBoundingClientRect()
      const buttons=[...document.querySelectorAll('button')].filter(n=>!n.closest('[inert]')&&rect(n).width)
      const errors=[]
      for(const n of buttons){
        const b=rect(n),id=n.id
        if(b.left<0||b.top<0||b.right>innerWidth||b.bottom>innerHeight||n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1)errors.push([id,'clip',n.scrollWidth,n.clientWidth,n.scrollHeight,n.clientHeight])
        if(!n.contains(document.elementFromPoint(b.x+b.width*.5,b.y+b.height*.5)))errors.push([id,'covered'])
        for(const other of [...buttons,document.querySelector('#tripTitle')]){
          if(other===n||!rect(other).width||other.closest('[inert]'))continue
          const r=rect(other)
          if(r.x<b.right&&r.right>b.x&&r.bottom>b.y&&r.y<b.bottom)errors.push([id,'overlap',other.id])
        }
      }
      const pics=Array.from(document.querySelectorAll('#files .picture'),n=>rect(n).height).filter(Boolean)
      if(pics.some(h=>h<44))errors.push(['picture',pics])
      return {width:innerWidth,height:innerHeight,controls:buttons.length,errors}
    })
    log.layouts.push({name,...q})
    if(q.errors.length)await snap('issue-'+q.width+'-'+name)
  }
  const replay=async(steps,saveAt)=>{
    let prev=[]
    for(const [i,step] of steps.entries()){
      for(const k of prev)if(!step.buttons.includes(k))await p.keyboard.up(k)
      if(step.map!=null){
        await hit(step.resume?'#more':'#mapBtn')
        await (size?p.locator('[data-isle="'+step.map+'"]').tap():p.locator('[data-isle="'+step.map+'"]').click())
      }
      for(const k of step.buttons)if(!prev.includes(k))await p.keyboard.down(k)
      prev=step.buttons
      await tick()
      if(i===saveAt)await snap('blue-flight')
    }
    for(const k of prev)await p.keyboard.up(k)
  }
  await p.goto(url)
  await tick(3);await snap('title')
  if(!before){
    await layout('title')
    await hit('#newGame');await tick(6);await snap('empty');await layout('empty')
    assert.ok(!await show('#reset0')&&!await show('#reset1'))
    await hit('#closeTrips','Escape')
  }
  await hit('#play','Enter')
  const full=route(true,true,true).steps
  await replay(full.slice(1))
  assert.equal(await text('#heading'),'Crownspire Awakes!')
  assert.match(await text('#copy'),/Prism Wings/)
  await tick(17);await snap('win')
  const earned=await read()
  assert.equal(earned[2],2**30-1)
  assert.equal(earned[3],14)
  assert.equal(earned[9],255)
  log.earned=earned
  await hit('#resume')
  await tick(3);await snap('again')
  if(before){
    assert.ok(await show('#hud'))
    assert.equal(await text('#money'),'0')
    assert.equal(await read(),null)
    log.erasedInOneClick=true
    await p.reload();await tick(3)
    assert.equal(await text('#playText'),'Play')
    await snap('lost')
  }else{
    assert.deepEqual(await read(),earned)
    assert.ok(await show('#trips'))
    await layout('again')
    assert.equal(await show('#reset1'),false)
    assert.deepEqual(await p.locator('#pick0 span').allTextContents(),['3/3','30/30','8/8','0/4'])
    const animated=await snap('portrait')
    await tick(11)
    assert.ok(!animated.equals(await snap('celebrate')))
    await hit('#reset0');await snap('confirm');await layout('confirm')
    assert.equal(await text('#heading'),'Reset Red Cape?')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'back')
    await hit('#back','Enter')
    assert.deepEqual(await read(),earned)
    await hit('#closeTrips','Escape')
    assert.equal(await text('#heading'),'Crownspire Awakes!')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'more')
    assert.deepEqual(await read(),earned)
    log.cancel=true
    await hit('#resume');await hit('#pick1','2')
    assert.equal(await text('#money'),'0')
    await replay(route(true).steps.slice(1,253),40)
    await hit('#pauseBtn','Escape')
    const blue=await read(1)
    assert.deepEqual(await read(),earned)
    assert.equal(blue[3],6)
    log.blue=blue
    await p.reload();await tick(4);await snap('blue-title');await layout('blue-title')
    assert.equal(await text('#savedCoins'),'11/30')
    assert.equal(await text('#savedIsland'),'Blossom Grove')
    await hit('#play','Enter');await tick(5)
    assert.equal(await text('#count'),'2 / 3')
    await snap('blue-resumed')
    await hit('#pauseBtn','Escape');await hit('#back')
    await hit('#newGame')
    await tick(7);await snap('both');await layout('both')
    assert.deepEqual(await p.locator('#pick1 span').allTextContents(),['2/3','11/30',blue[9].toString(2).replaceAll('0','').length+'/8','0/4'])
    const other=await read(1)
    for(const [w,h] of (!size?[[640,540],[720,720],[768,1024],[1024,768],[800,600],[900,600],[1920,1080],[1280,720]]:
       size==='phone'?[[320,568],[360,740],[375,667],[412,915],[480,320],[568,320],[667,375],[740,360],[844,390],[390,844]]:[])){
      await p.setViewportSize({width:w,height:h});await tick(2)
      await layout('resize')
    }
    await hit('#reset1');await snap('blue-confirm');await layout('blue-confirm')
    assert.equal(await text('#heading'),'Reset Blue Cape?')
    await hit('#back','Escape')
    assert.deepEqual(await read(1),other)
    await hit('#pick0','1');await tick(6)
    assert.equal(await text('#money'),'30')
    assert.equal(await text('#count'),'3 / 3')
    await hit('#mapBtn','Tab')
    assert.equal(await text('#ringTotal'),'8 / 8')
    await snap('red-map')
    await hit('#closeMap','Escape')
    await hit('#pauseBtn','Escape');await hit('#back')
    const red=await read()
    await p.reload();await tick(6)
    assert.equal(await text('#savedIsland'),'Crownspire')
    assert.equal(await text('#savedCoins'),'30/30')
    await snap('red-title')
    await hit('#newGame')
    await hit('#reset1')
    await hit('#resume');await tick(2)
    assert.equal(await text('#money'),'0')
    assert.equal(await read(1),null)
    assert.deepEqual(await read(),red)
    await p.reload();await tick(5);await hit('#newGame');await tick(6);await snap('protected')
    assert.deepEqual(await read(),red)
    assert.equal(await read(1),null)
    assert.equal(await show('#reset1'),false)
    await hit('#pick0','1')
    assert.equal(await text('#money'),'30')
    log.restored=true
    log.resetOnlyBlue=true
    log.glError=await p.evaluate(()=>document.querySelector('#scene').getContext('webgl2').getError())
    assert.equal(log.glError,0)
  }
  assert.deepEqual(log.errors,[])
  await writeFile(dir+prefix+'.json',JSON.stringify(log,null,2)+'\n')
  console.log(prefix,log.earned,log.blue,log.resetOnlyBlue,log.layouts.filter(r=>r.errors.length))
  assert.deepEqual(log.layouts.flatMap(q=>q.errors),[])
}finally{await chrome.close();web.close()}
