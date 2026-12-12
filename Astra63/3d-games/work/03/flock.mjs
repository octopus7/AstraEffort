import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'
import {route} from './route.mjs'
const flag=name=>process.argv.includes('--'+name)
const format=['phone','short','tiny','wide'].find(flag),touch=!!format,before=flag('before')
const [width,height]=({phone:[390,844],short:[568,320],tiny:[320,568],wide:[844,390]})[format]||[1280,720]
const id=(before?'old-':'')+(format?format+'-':'')+'flock',dir='.cache/evidence/'
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const log={browser:browser.version(),width,height,mode:touch?'touch':'keyboard',before,errors:[],checks:[]}
try{
  const key='astra-arcade.skybound.03.v1'
  const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
  p.setDefaultTimeout(4500)
  const url='http://127.0.0.1:'+web.address().port+'/games/03/'
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  p.on('request',r=>{if(!r.url().startsWith(url))log.errors.push(r.url())})
  await mkdir(dir,{recursive:true})
  await p.addInitScript(()=>{
    let queue=[],time=0
    window.requestAnimationFrame=f=>queue.push(f)
    window.advance=()=>{time=time?time+60:performance.now();const todo=queue;queue=[];for(const f of todo)f(time)}
  })
  const tick=(n=1)=>p.evaluate(n=>{while(n--)window.advance()},n)
  const hit=async (selector,key)=>touch?p.locator(selector).tap():key?p.keyboard.press(key):p.locator(selector).click()
  const snap=async label=>{if(!flag('brief')&&(!touch||format==='phone'))await p.screenshot({path:dir+id+'-'+label+'.png'})}
  const slots=()=>p.evaluate(k=>[k,k+'.blue'].map(n=>JSON.parse(localStorage.getItem(n))),key)
  const text=sel=>p.locator(sel).innerText()
  const open=async()=>{await p.reload();await tick();await p.evaluate(()=>document.fonts.ready);await hit('#play','Enter');await tick(45)}
  await p.goto(url);await tick()
  let files
  if(before){
    await hit('#play','Enter')
    const steps=route(true).steps
    let last=[],solo
    for(const [i,v] of steps.entries()){
      for(const k of last)if(!v.buttons.includes(k))await p.keyboard.up(k)
      for(const k of v.buttons)if(!last.includes(k))await p.keyboard.down(k)
      last=v.buttons
      await tick()
      if(i===263)solo=(await slots())[0]
      if(i===505)await snap('flight')
      if(i===521)break
    }
    for(const k of last)await p.keyboard.up(k)
    files=[(await slots())[0],solo]
    assert.equal(files[0][1],8);assert.equal(solo[1],3)
    await p.goto('about:blank');await p.goto(url)
  }else{
    const raw=await readFile('evidence/030/old-flock.json','utf8').catch(()=>readFile(dir+'old-flock.json','utf8'))
    files=JSON.parse(raw).files
  }
  log.files=files
  await p.evaluate(({key,files})=>{
    localStorage.setItem(key,JSON.stringify(files[0]))
    localStorage.setItem(key+'.blue',JSON.stringify(files[1]))
    localStorage.setItem(key+'.cape','0')
  },{key,files})
  await open()
  assert.deepEqual(await slots(),files)
  assert.equal(await text('#money'),'19')
  await snap('idle')
  if(before){
    await p.keyboard.press('b');await tick(39)
    await snap('greeting')
    assert.equal(await text('#money'),'19')
  }else{
    const call=async()=>hit('#whistle','b')
    const money=async()=>Number(await text('#money'))
    const inspect=async(label)=>{
      const note=await p.evaluate(()=>{
        const shown=e=>e.getBoundingClientRect().width>0
        const controls=[...document.querySelectorAll('#hud button,nav button,#event,#hint,#quest,#relics,#pad,#saveNote')].filter(shown)
        const issues=[]
        for(const [i,e] of controls.entries()){
          const b=e.getBoundingClientRect()
          if(b.x<0||b.right>innerWidth||b.y<0||b.bottom>innerHeight||e.scrollWidth>e.clientWidth+1)issues.push('clip '+e.id)
          if(e.matches('button:enabled')&&!e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))issues.push('blocked '+e.id)
          for(const o of controls.slice(i+1)){
            const c=o.getBoundingClientRect()
            if(o.contains(e)||e.contains(o))continue
            if(b.left<c.right&&b.right>c.left&&b.top<c.bottom&&b.bottom>c.top)issues.push([e.id,o.id])
          }
        }
        return {count:controls.length,issues,status:document.querySelector('#event').textContent}
      })
      log.checks.push({label,...note})
      if(note.issues.length)console.log(label,note.issues)
    }
    await inspect('ready')
    await call();await tick(15)
    await inspect('outbound')
    await call();await tick(19)
    assert.equal(await money(),19)
    await snap('delivery')
    await inspect('carrying')
    await tick(5)
    await snap('greeting')
    assert.equal(await money(),21)
    await tick(11);await inspect('perch');await snap('perch')
    log.delivered=await slots()
    assert.deepEqual(log.delivered[1],files[1])
    assert.equal(log.delivered[0][3],14)
    await tick(30)
    await inspect('return')
    assert.ok(await p.locator('#marker.gate').isVisible())
    await open()
    assert.equal(await money(),21)
    await call();await tick(21);await open()
    assert.equal(await money(),21)
    await call();await tick(39)
    assert.equal(await money(),23)
    await call();await tick(39)
    assert.equal(await money(),24)
    await call();await tick(50)
    assert.equal(await money(),24)
    await inspect('greeting')
    log.empty=await slots()
    assert.deepEqual(log.empty[1],files[1])
    await p.evaluate(k=>localStorage.setItem(k+'.cape','1'),key)
    await open()
    assert.equal(await money(),11)
    await call();await tick(15)
    await hit('#pauseBtn','Escape');await tick(29)
    assert.equal(await text('#heading'),'Paused')
    await hit('#resume','Escape');await tick(9)
    assert.equal(await money(),11)
    await tick(27);await inspect('solo')
    if(!touch)await snap('solo')
    assert.equal(await money(),12)
    log.solo=await slots()
    assert.equal(log.solo[0][2],log.empty[0][2])
    await open()
    assert.equal(await money(),12)
    assert.ok(log.checks.every(c=>!c.issues.length))
    log.passed=true
  }
  log.gl=await p.evaluate(()=>document.querySelector('#scene').getContext('webgl2').getError())
  assert.equal(log.gl,0);assert.deepEqual(log.errors,[])
  console.log(id,log.checks.length,log.files)
}finally{
  await writeFile(dir+id+'.json',JSON.stringify(log,null,2)+'\n')
  await browser.close();web.close()
}
