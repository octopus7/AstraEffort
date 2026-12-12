import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'
const flag=name=>process.argv.includes('--'+name)
const format=['phone','short','tiny','wide'].find(flag),touch=!!format,before=flag('before')
const [width,height]=({phone:[390,844],short:[568,320],tiny:[320,568],wide:[844,390]})[format]||[1280,720]
const id=(before?'old-':'')+(format?format+'-':'')+'escort',dir='.cache/evidence/'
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
  const files=JSON.parse(await readFile('evidence/032/voyage.json','utf8')).blue
  log.files=files
  await p.evaluate(({key,files})=>{
    localStorage.setItem(key,JSON.stringify(files[0]))
    localStorage.setItem(key+'.blue',JSON.stringify(files[1]))
    localStorage.setItem(key+'.cape','0')
  },{key,files})
  await open()
  assert.deepEqual(await slots(),files)
  const show=sel=>p.locator(sel).isVisible()
  async function fly(delta=0){
    if(touch){await hit('#mapBtn');await tick(2);await hit('#journal');await tick(8)}
    await hit('#board','v');await tick(14)
    assert.match(await text('#watch header span'),/5 . 5/)
    assert.equal(await text('#sing span'),'Fly to Castle Gate')
    for(let n=0;n<delta;n++){await hit('#portLeft','ArrowLeft');await tick()}
    if(delta===4)assert.equal(await text('#sing span'),'Fly to Pip')
    await hit('#sing','Space');await tick(15)
    assert.equal(await show('#sing'),false)
    await tick(1)
    if(!before)assert.equal(await text('#sing span'),'Fly together')
    await tick(31)
    assert.ok(await show('#watch.sailing'))
  }
  await fly()
  log.prompt=await show('#sing')
  if(!before){
    assert.equal(await text('#sing span'),'Fly together')
    assert.ok(log.prompt)
    log.promptRect=await p.locator('#sing').boundingBox()
    const b=log.promptRect
    assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=width&&b.y+b.height<=height)
    assert.ok(await p.locator('#sing').evaluate(e=>{const b=e.getBoundingClientRect();return e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))}))
    await hit('#sing','Space')
    assert.match(await text('#steer'),/Together/)
  }
  await tick(12)
  await snap('glide')
  if(!before){
    await tick(35)
    assert.ok(await show('#watch.sailing'))
    await tick(1)
    assert.ok(await show('#hud'))
    await tick(5)
    log.groupTicks=95
  }else await tick(21)
  assert.ok(await show('#choices'))
  log.landed=await slots()
  assert.deepEqual(log.landed[1],files[1])
  assert.deepEqual(log.landed[0].slice(5),files[0].slice(5))
  assert.deepEqual(log.landed[0].slice(2,4),files[0].slice(2,4))
  log.checks.push('locked gate, 20 coins, no crystal, same two profiles')
  if(!before){
    await fly(4)
    const from=await slots()
    await tick(3);assert.equal(await show('#sing'),true)
    await hit('#sing','Space');await tick(16)
    if(!touch)await snap('grove')
    await hit('#leave','Escape');await tick(2)
    if(touch){await hit('#toMap');await hit('#closeMap');await tick(2)}
    assert.ok(await show('#choices'))
    assert.deepEqual(await slots(),from)
    log.checks.push('late invitation to Pip at frame 50, cancel keeps both saves')
    await fly(4)
    await tick(4);assert.equal(await show('#sing'),false)
    if(!touch)await p.keyboard.press('Space')
    assert.equal(await text('#steer'),'Flying to Pip')
    await tick(21);assert.ok(await show('#watch.sailing'))
    await tick(1);assert.ok(await show('#hud'))
    log.soloTicks=73
    await tick(5)
    assert.ok(await show('#hud'))
    log.solo=await slots()
    assert.deepEqual(log.solo[0].slice(5),files[0].slice(5))
    assert.deepEqual(log.solo[1],files[1])
    log.checks.push('prompt closes at frame 51 and ordinary solo arrival still works')
    await fly(4)
    await hit('#sing','Space');await tick(12)
    assert.match(await text('#steer'),/Together/)
    await open()
    const restored=await slots()
    assert.deepEqual(restored[0].filter((_,i)=>i!==4),log.solo[0].filter((_,i)=>i!==4))
    assert.deepEqual(restored[1],files[1])
    log.checks.push('reloading in formation keeps progress and the previous landing')
    if(!touch||format==='phone'){
      const ports=['Castle Gate','Star Kite','Sunny','Blossom Fox','Pip','Frog Chorus','Cloudwhales','Pebble','Lantern Night']
      log.ports=[]
      for(const [delta,name] of ports.entries()){
        await fly(delta)
        assert.equal(await text('#sing span'),'Fly together')
        await hit('#sing','Space')
        assert.equal(await text('#steer'),'Together · '+name)
        await tick(49)
        assert.ok(await show('#hud'))
        const state=await slots()
        assert.deepEqual(state[1],files[1])
        assert.deepEqual(state[0].slice(5),files[0].slice(5))
        assert.deepEqual(state[0].slice(2,4),files[0].slice(2,4))
        const action=await show('#observe')?await text('#observe span'):null
        if([1,5,6,7,8].includes(delta))assert.ok(action,name)
        if(!delta)assert.ok(await show('#choices'))
        log.ports.push({name,checkpoint:state[0][1],action})
      }
      log.checks.push('nine group flights with five companions and unchanged collectibles')
    }
    await hit('#pauseBtn','Escape');const red=(await slots())[0]
    await hit('#back');await hit('#newGame');await hit('#pick1','2');await tick(45)
    if(touch){await hit('#mapBtn');await tick(2);await hit('#journal');await tick(8)}
    await hit('#board','v');await tick(14)
    assert.match(await text('#watch header span'),/0 . 5/)
    assert.equal(await text('#sing span'),'Fly to Pebble')
    await hit('#sing','Space')
    for(let i=0;i<6;i++){await tick(8);assert.equal(await show('#sing'),false)}
    await tick(32)
    assert.ok(await show('#observe'))
    log.blue=await slots()
    assert.deepEqual(log.blue[0],red)
    assert.deepEqual(log.blue[1].slice(5),files[1].slice(5))
    assert.deepEqual(log.blue[1].slice(2,4),files[1].slice(2,4))
    log.checks.push('blue has zero friends, no call, one crystal and one shell hop')
  }
  log.gl=await p.evaluate(()=>document.querySelector('#scene').getContext('webgl2').getError())
  assert.equal(log.gl,0);assert.deepEqual(log.errors,[])
  console.log(id,log.prompt,log.checks.length)
}finally{
  await writeFile(dir+id+'.json',JSON.stringify(log,null,2)+'\n')
  await browser.close();web.close()
}
