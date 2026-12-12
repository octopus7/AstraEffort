import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'
const flag=name=>process.argv.includes('--'+name)
const format=['phone','short','tiny','wide'].find(flag),touch=!!format,before=flag('before')
const [width,height]=({phone:[390,844],short:[568,320],tiny:[320,568],wide:[844,390]})[format]||[1280,720]
const id=(before?'old-':'')+(format?format+'-':'')+'surge',dir='.cache/evidence/'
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
  await p.goto(url);await tick()
  const show=sel=>p.locator(sel).isVisible()
  const c=touch?await p.context().newCDPSession(p):null
  const point=async(type,b,dx=0)=>c.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:type==='End'?[]:[{id:1,x:b.x+b.width*(.5+dx),y:b.y+b.height*.5}]})
  const fly=async()=>{
    if(touch)await point('Start',await p.locator('#marker').boundingBox())
    else await p.keyboard.down('w')
    let i=0
    while(!await show('#quest.flying')&&i++<48)await tick()
    if(touch)await point('End')
    else await p.keyboard.up('w')
    assert.ok(await show('#quest.flying'))
    assert.equal(await text('#money'),'3')
    log.launch=i
    await tick(4)
    log.cue=await text('#hint')
    if(!before){
      if(touch){
        log.action=await p.locator('#up').evaluate(e=>getComputedStyle(e,'::after').content)
        assert.equal(log.action,'"Soar"')
        if(format==='phone')await snap('prompt')
      }else assert.match(log.cue,/Space to soar/)
    }
    await hit('#up','Space')
    await tick(5)
    log.flight=await text('#quest')
    if(!before){
      assert.equal(log.flight,'Whale Song')
      assert.equal(await p.locator('#up').getAttribute('aria-label'),'Jump or glide')
    }
  }
  await hit('#play','Enter');await tick(1)
  await fly()
  if(!touch)await snap('call')
  await tick(14)
  log.extended=await show('#quest.flying')
  if(before){
    assert.equal(log.extended,false)
    assert.equal((await slots())[0][9],0)
    log.checks.push('Space did not change the first wind crossing')
  }else{
    assert.ok(log.extended)
    await snap('surf')
    const stick=await p.locator('#pad').boundingBox()
    if(touch){await point('Start',stick);await point('Move',stick,-.406)}
    else await p.keyboard.down('a')
    await tick(6)
    if(touch)await point('End')
    else await p.keyboard.up('a')
    log.steered=await text('#hint')
    let j=25
    while(await p.locator('#quest.flying').count()&&j<100){await tick();j++}
    log.timeToLand=60*(j+4)
    assert.ok(j<100)
    await tick(3)
    log.landed=await slots()
    assert.equal(log.landed[0][9],1)
    assert.equal(log.landed[0][2],7)
    assert.equal(log.landed[0][3],0)
    assert.equal(log.landed[1],null)
    log.checks.push('steering well past the old landing time still catches the first ring')
    await open()
    assert.deepEqual((await slots())[0].slice(5),log.landed[0].slice(5))
    await hit('#mapBtn','Tab');await tick()
    assert.equal(await text('#ringTotal'),'1 / 8')
    log.checks.push('atlas ring persisted after reload')
  }
  log.gl=await p.evaluate(()=>document.querySelector('#scene').getContext('webgl2').getError())
  assert.equal(log.gl,0);assert.deepEqual(log.errors,[])
  console.log(id,log.flight,log.timeToLand,log.checks.length)
}finally{
  await writeFile(dir+id+'.json',JSON.stringify(log,null,2)+'\n')
  await browser.close();web.close()
}
