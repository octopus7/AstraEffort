import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'
const flag=name=>process.argv.includes('--'+name)
const format=['phone','short','tiny','wide'].find(flag),touch=!!format,before=flag('before')
const [width,height]=({phone:[390,844],short:[568,320],tiny:[320,568],wide:[844,390]})[format]||[1280,720]
const id=(before?'old-':'')+(format?format+'-':'')+'turtle',dir='.cache/evidence/'
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const log={browser:browser.version(),width,height,mode:touch?'touch':'keyboard',before,errors:[],checks:[]}
try{
  const key='astra-arcade.skybound.03.v1'
  const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
  p.setDefaultTimeout(4000)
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
  const hit=async (selector,k)=>touch?p.locator(selector).tap():k?p.keyboard.press(k):p.locator(selector).click()
  const snap=async label=>{if(!flag('brief')&&(!touch||format==='phone'))await p.screenshot({path:dir+id+'-'+label+'.png'})}
  const slots=()=>p.evaluate(k=>[k,k+'.blue'].map(n=>JSON.parse(localStorage.getItem(n))),key)
  const text=sel=>p.locator(sel).innerText()
  const open=async()=>{await p.reload();await tick();await p.evaluate(()=>document.fonts.ready);await hit('#play','Enter');await tick(45)}
  const hold=async (k,n)=>{await p.keyboard.down(k);await tick(n);await p.keyboard.up(k)}
  const pointer=touch?await p.context().newCDPSession(p):null
  const finger=async (type,b,dx=0)=>pointer.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:b.x+b.width*(.5+dx),y:b.y+b.height*.5}]})
  const walk=async ()=>{
    if(touch){
      const stick=await p.locator('#pad').boundingBox()
      await finger('touchStart',stick,-.415);await tick(14);await finger('touchEnd');await tick(13)
    }else{await hold('a',14);await hold('q',8);await tick(5)}
  }
  await p.goto(url);await tick()
  const previous=JSON.parse(await readFile('evidence/030/rescue.json','utf8'))
  const files=[previous.spring.files[0],previous.home.files[1]]
  log.files=files
  await p.evaluate(({key,files})=>{
    localStorage.setItem(key,JSON.stringify(files[0]))
    localStorage.setItem(key+'.blue',JSON.stringify(files[1]))
    localStorage.setItem(key+'.cape','0')
  },{key,files})
  await open()
  assert.deepEqual(await slots(),files)
  if(!touch)await snap('start')
  await walk();await snap('shore')
  log.coins=await text('#money')
  log.near=await p.locator('#observe').isVisible()
  if(before){
    assert.equal(log.near,false)
    await p.keyboard.press('Enter');await tick(6)
    assert.equal(await p.locator('#watch').isVisible(),false)
  }else{
    assert.equal(log.near,true)
    await hit('#observe','Enter');await tick(12)
    await snap('launch')
    const label=()=>text('#sing span')
    const header=()=>text('#watch header span')
    const startAim=async ()=>{
      if(touch)await finger('touchStart',await p.locator('#sing').boundingBox())
      else await p.keyboard.down('Space')
    }
    const stopAim=async ()=>{
      if(touch)await finger('touchEnd')
      else await p.keyboard.up('Space')
    }
    const check=async name=>{
      const result=await p.evaluate(()=>{
        const items=[...document.querySelectorAll('#watch header,#leave,#sing,#observe,#hud button,nav button,#quest,#hint,#event,#pad,#saveNote')].filter(el=>el.offsetWidth)
        const issues=[]
        for(const [i,el] of items.entries()){
          const b=el.getBoundingClientRect()
          if(b.x<0||b.right>innerWidth||b.y<0||b.bottom>innerHeight||el.scrollWidth>el.clientWidth+1)issues.push('clip '+el.id)
          if(el.matches('button:enabled')&&!el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))issues.push('blocked '+el.id)
          for(const o of items.slice(i+1)){
            if(o.contains(el)||el.contains(o))continue
            const c=o.getBoundingClientRect()
            if(b.left<c.right&&b.right>c.left&&b.top<c.bottom&&b.bottom>c.top)issues.push([el.id,o.id])
          }
        }
        return {count:items.length,issues}
      })
      if(result.issues.length)console.log(name,result.issues)
      log.checks.push({name,...result})
    }
    assert.equal(await text('#watch h2'),'Turtle Trail')
    assert.ok((await header()).includes('0 / 4'))
    const miss=async n=>{
      await startAim();await tick(n);await stopAim();await tick(13)
      assert.equal(await label(),'Gliding back')
      await check(n<10?'short':'long')
      await tick(14)
      assert.equal(await label(),n<10?'Hold longer':'Release sooner')
      assert.ok((await header()).includes('0 / 4'))
      assert.equal((await slots())[0][0],9)
      assert.deepEqual((await slots())[1],files[1])
    }
    await check('start')
    await miss(2);await miss(25)
    const jump=async i=>{
      await startAim()
      let ticks=0
      while(ticks<38){
        await tick(2);ticks+=2
        if(await label()==='Release!')break
      }
      await tick(2)
      assert.equal(await label(),'Release!')
      await check('aim '+i)
      if(i===2)await snap('aim')
      await stopAim();await tick(7)
      if(i===3)await snap('arc')
      await check('jump '+i)
      assert.equal(await label(),'Soaring!')
      await tick(23)
      const [red,blue]=await slots()
      assert.equal(red[0],10);assert.equal(red[17],i)
      assert.deepEqual(red.slice(9,17),files[0].slice(9,17))
      assert.deepEqual(blue,files[1])
      if(i<4)assert.ok((await header()).includes(i+' / 4'))
      await check('land '+i)
      return ticks+2
    }
    log.holds=[await jump(1),await jump(2)]
    await startAim();await tick(5)
    await stopAim();await tick(4)
    await open();await walk()
    await check('restored shore')
    await hit('#observe','Enter');await tick(8)
    log.restored=await header()
    assert.ok(log.restored.includes('2 / 4'))
    log.holds.push(await jump(3),await jump(4))
    assert.equal(await text('#watch h2'),'Home at last!')
    await tick(14);await snap('garden')
    log.completed=await slots()
    await hit('#sing','Space');await tick(11)
    assert.ok(await p.locator('#watch').isHidden())
    assert.equal(await text('#observe span'),'Turtle Trail')
    await hit('#observe','Enter');await tick(3)
    assert.ok((await header()).includes('0 / 4'))
    await hit('#leave','Escape')
    await open()
    assert.equal((await slots())[0][17],4)
    await hold('w',31)
    if(!touch)await snap('reward')
    await tick(18)
    assert.equal((await slots())[0][17],4)
    assert.deepEqual((await slots())[1],files[1])
    await hit('#pauseBtn','Escape')
    log.afterFlight=await slots()
    // The prior blue save is at the southern landing of Windward Point.
    // Run to the orchard and land on the red turtle without using Help.
    await hit('#back');await hit('#newGame');await hit('#pick1','2');await tick(45)
    assert.deepEqual(await slots(),log.afterFlight)
    if(touch){
      const b=await p.locator('#pad').boundingBox(),up=await p.locator('#up').boundingBox()
      const pt=(box,dx,dy,id=1)=>({x:box.x+box.width*(.5+dx),y:box.y+box.height*(.5+dy),id})
      const swipe=(type,...touchPoints)=>pointer.send('Input.dispatchTouchEvent',{type,touchPoints})
      await swipe('touchStart',pt(b,0,-.42));await tick(18)
      await swipe('touchMove',pt(b,.42,0));await tick(18)
      await swipe('touchStart',pt(b,.42,0),pt(up,0,0,2));await tick(9)
      await swipe('touchEnd')
    }else{
      await hold('w',18);await p.keyboard.down('d');await tick(18)
      await p.keyboard.press('Space');await tick(11)
      await p.keyboard.up('d')
    }
    await tick(20)
    assert.ok(await p.locator('#watch').isVisible(),'blue shortcut did not land')
    assert.ok((await header()).includes('1 / 4'))
    await check('blue landing')
    log.blue=await slots()
    assert.deepEqual(log.blue[0],log.afterFlight[0])
    assert.equal(log.blue[1][0],10)
    assert.equal(log.blue[1][5],files[1][5])
    assert.equal(log.blue[1][17],1)
    await hit('#leave','Escape');await tick(3)
    assert.ok(await p.locator('#observe').isVisible())
    await hit('#pauseBtn','Escape');log.blue=await slots()
    await open()
    assert.deepEqual(await slots(),log.blue)
    // Missing in free play uses the usual rescue rather than a free hop.
    if(touch){
      const b=await p.locator('#pad').boundingBox()
      await pointer.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width*.5,y:b.y+b.height*.08}]})
      await tick(18);await finger('touchMove',b,.42);await tick(29);await finger('touchEnd')
    }else{await hold('w',18);await hold('d',29)}
    assert.equal(await text('#quest'),'Cloudwhale rescue')
    await tick(56)
    log.rescue=await slots()
    assert.deepEqual(log.rescue[0],log.blue[0])
    assert.equal(log.rescue[1][5],files[1][5]+1)
    assert.equal(log.rescue[1][17],1)
    await hit('#pauseBtn','Escape');await hit('#back');await hit('#newGame')
    await hit('#reset1');await hit('#resume');await tick(3)
    assert.deepEqual(await slots(),[log.afterFlight[0],null])
    log.resetOnlyBlue=true
    log.issues=log.checks.flatMap(c=>c.issues)
    assert.equal(log.issues.length,0)
    log.passed=true
  }
  log.gl=await p.evaluate(()=>document.querySelector('#scene').getContext('webgl2').getError())
  assert.equal(log.gl,0);assert.deepEqual(log.errors,[])
  console.log(id,log.coins,log.near,log.checks.length)
}finally{
  await writeFile(dir+id+'.json',JSON.stringify(log,null,2)+'\n')
  await browser.close();web.close()
}
