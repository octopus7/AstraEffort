import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'
import {targets} from './src/kite.js'
const flag=name=>process.argv.includes('--'+name)
const format=['phone','short','tiny','wide'].find(flag),touch=!!format,before=flag('before')
const [width,height]=({phone:[390,844],short:[568,320],tiny:[320,568],wide:[844,390]})[format]||[1280,720]
const id=(before?'old-':'')+(format?format+'-':'')+'voyage',dir='.cache/evidence/'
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
  await p.goto(url);await tick()
  const files=JSON.parse(await readFile('evidence/031/turtle.json','utf8')).blue
  log.files=files
  await p.evaluate(({key,files})=>{
    localStorage.setItem(key,JSON.stringify(files[0]))
    localStorage.setItem(key+'.blue',JSON.stringify(files[1]))
    localStorage.setItem(key+'.cape','0')
  },{key,files})
  await open()
  assert.deepEqual(await slots(),files)
  const show=sel=>p.locator(sel).isVisible()
  const journal=async()=>{if(touch){await hit('#mapBtn');await tick(2)}await hit('#journal','j');await tick(8)}
  await journal()
  if(!touch)await snap('book')
  log.available=await show('#board')
  if(before){
    assert.equal(log.available,false)
    await p.keyboard.press('v');await tick(12)
    assert.ok(await show('#book'))
  }else{
    assert.equal(log.available,true)
    await hit('#board');await tick(15)
    await snap('deck')
    const stops=['Pebble','Cloudwhales','Frog Chorus','Pip','Blossom Fox','Sunny','Star Kite','Castle Gate']
    const label=()=>text('#sing span')
    const header=()=>text('#watch header span')
    const board=async()=>{if(touch)await journal();await hit('#board','v');await tick(10);assert.ok(await show('#portLeft'))}
    const layout=async selectors=>{
      const boxes=[]
      for(const sel of selectors){
        const b=await p.locator(sel).boundingBox()
        assert.ok(b&&b.x>=0&&b.y>=0&&b.x+b.width<=width+.1&&b.y+b.height<=height+.1,sel+' cropped '+JSON.stringify(b))
        for(const a of boxes)assert.ok(b.x+b.width<=a.x||a.x+a.width<=b.x||b.y+b.height<=a.y||a.y+a.height<=b.y,sel+' overlaps '+a.sel)
        boxes.push({...b,sel})
      }
      return boxes
    }
    const depart=async()=>{await hit('#sing','Space');await tick(2);assert.equal(await show('#portLeft'),false);assert.equal(await text('#leave'),'Cancel')}
    const next=async(step=1)=>{await hit(step===1?'#portRight':'#portLeft',step===1?'ArrowRight':'ArrowLeft');await tick()}
    const select=async name=>{
      for(let i=0;await label()!=='Fly to '+name&&i<stops.length;i++)await next()
      assert.equal(await label(),'Fly to '+name)
    }
    const seen=async()=>({name:await text('#watch h2'),crew:await header(),task:await text('#steer')})
    const back=async()=>{await hit('#leave','Escape');await tick(3)}
    log.first=await seen()
    assert.match(log.first.crew,/2 \/ 5/)
    assert.equal(await label(),'Fly to Frog Chorus')
    for(const name of [...stops.slice(2),...stops.slice(0,2)]){
      assert.equal(await label(),'Fly to '+name)
      if(name==='Cloudwhales')log.controls=await layout(['#watch header','#leave','#portLeft','#portRight','#steer','#sing'])
      await next()
    }
    await next(-1);assert.equal(await label(),'Fly to Cloudwhales')
    await depart();await tick(24)
    const checkpoint=await slots()
    await back();assert.ok(await show('#book'));assert.deepEqual(await slots(),checkpoint)
    log.book=await layout(['#toMap','#bookTitle','#board'])
    log.checks.push('all stops, wrap, cancel to journal, journal and deck controls')
    await hit('#board');await tick(3);await next();await depart()
    await tick(32)
    if(!touch)await snap('sky')
    await open()
    log.reloaded=await slots()
    assert.deepEqual(log.reloaded[1],checkpoint[1])
    assert.deepEqual(log.reloaded[0].filter((_,i)=>i!==4),checkpoint[0].filter((_,i)=>i!==4))
    log.checks.push('reload in flight keeps both checkpoints')
    const trip=async(name,slot=0)=>{
      await board();await select(name)
      const from=await slots()
      await depart()
      if(!touch){await p.keyboard.press('ArrowLeft');await p.keyboard.press('Space')}
      assert.equal(await text('#steer'),'Flying to '+name)
      await tick(55)
      if(name==='Pip'&&!touch)await snap('wings')
      await tick(23)
      assert.ok(await show('#hud'))
      const rows=await slots(),row=rows[slot]
      assert.deepEqual(rows[1-slot],from[1-slot])
      for(const j of [0,2,3,5,8,9,11,12,13,14,16,17])assert.equal(row[j],from[slot][j],name+' changed field '+j)
      log.checks.push({at:name,slot,save:row,quest:await text('#quest'),action:await show('#observe')?await text('#observe span'):null})
    }
    await trip('Frog Chorus')
    assert.ok(await show('#observe'))
    await hit('#observe','Enter');await tick(9)
    assert.equal(await show('#portLeft'),false)
    assert.equal(await text('#leave'),'Back')
    assert.equal(await text('#watch h2'),'Frog Chorus')
    const full=!touch||format==='phone'
    if(full){
      for(const notes of [[1,3],[2,1,3],[3,1,2,3]]){
        await tick(83)
        assert.equal(await text('#verse span'),'Your turn')
        for(const n of notes){await hit('#chorus button:nth-of-type('+n+')',String(n));await tick(4)}
      }
      assert.equal((await slots())[0][14],3)
    }
    await back()
    await trip('Pip')
    assert.match(await text('#friendName'),/Tracking.*Pip/)
    if(full){
      const follow=async n=>{
        if(!touch){await hold('f',n);await tick(3);return}
        const marker=await p.locator('#marker').boundingBox()
        assert.ok(marker)
        await finger('touchStart',marker);await tick(n);await finger('touchEnd');await tick(3)
      }
      for(let i=0;i<10&&await show('#friendTask');i++)await follow(34)
      log.pip=await slots()
      assert.equal((log.pip[0][2]>>>11)&127,127)
      await trip('Blossom Fox')
      for(let i=0;i<6&&(await slots())[0][12]!==7;i++)await follow(33)
      log.fox=await slots()
      assert.equal(log.fox[0][12],7)
      await trip('Sunny')
      for(let i=0;i<7;i++){
        await hit('#whistle','b');await tick(6)
        if(i===0&&!touch){await p.keyboard.press('v');assert.ok(await show('#hud'))}
        await tick(36)
      }
      await tick(40)
      log.sunny=await slots()
      assert.equal((log.sunny[0][2]>>>18)&127,127)
      await board()
      log.all=await seen()
      assert.match(log.all.crew,/5 \/ 5/)
      await tick(8);await snap('crew')
      await back()
      if(touch){await hit('#toMap');await hit('#closeMap');await tick(4)}
      await trip('Star Kite')
      assert.ok(await show('#observe'))
      await hit('#observe','Enter');await tick(9)
      assert.equal(await text('#watch h2'),'Star Kite')
      for(const [a,b] of targets){
        const x=width*a,y=height*b
        if(touch){
          const move=(type,x,y)=>pointer.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{id:1,x,y}]})
          await move('touchStart',width*.46,height*.43)
          await move('touchMove',x,y);await tick(5);await move('touchEnd')
        }else{
          await p.mouse.move(width*.46,height*.43);await p.mouse.down()
          await p.mouse.move(x,y,{steps:3});await tick(5);await p.mouse.up()
        }
        await tick(24)
      }
      assert.equal((await slots())[0][13],31)
      await back()
      await trip('Cloudwhales');assert.ok(await show('#observe'))
      await trip('Castle Gate');assert.ok(await show('#choices'))
      assert.match(await text('#quest'),/Gate locked/)
      await trip('Lantern Night')
      assert.equal(await text('#observe span'),'Lantern Night')
      await hit('#observe','Enter');await tick(8)
      await hit('#sing','Space');await tick(7)
      assert.match(await header(),/1 lit/)
      await back()
      await open()
      await board()
      log.restored=await seen()
      assert.match(log.restored.crew,/5 \/ 5/)
      assert.match(log.restored.task,/Open the gate.*0 \/ 3/)
      await next();assert.equal(await label(),'Fly to Lantern Night')
      await back()
      if(touch){await hit('#toMap');await hit('#closeMap');await tick(4)}
      log.checks.push('lit the first lantern with no crystals, then reloaded all five friends and all four stamps')
    }
    await hit('#pauseBtn','Escape');const red=(await slots())[0]
    await hit('#back');await hit('#newGame');await hit('#pick1','2');await tick(45)
    await board()
    log.second=await seen()
    assert.match(log.second.crew,/0 \/ 5/)
    assert.match(log.second.task,/Pebble.*1 \/ 4/)
    await depart();await tick(82)
    assert.ok(await show('#observe'))
    await hit('#observe','Enter');await tick(5)
    assert.equal(await text('#leave'),'Back')
    await back()
    await hit('#pauseBtn','Escape');log.blue=await slots()
    assert.deepEqual(log.blue[0],red)
    for(const j of [0,2,3,5,8,9,11,12,13,14,16,17])assert.equal(log.blue[1][j],files[1][j])
    log.checks.push('blue boards independently and resumes Pebble without changing the red file')
  }
  log.gl=await p.evaluate(()=>document.querySelector('#scene').getContext('webgl2').getError())
  assert.equal(log.gl,0);assert.deepEqual(log.errors,[])
  console.log(id,log.available,log.checks.length)
}finally{
  await writeFile(dir+id+'.json',JSON.stringify(log,null,2)+'\n')
  await browser.close();web.close()
}
