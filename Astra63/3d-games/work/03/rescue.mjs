import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {server} from './server.mjs'
import assert from 'node:assert/strict'
const flag=name=>process.argv.includes('--'+name)
const format=['phone','short','tiny','wide'].find(flag),touch=!!format,before=flag('before')
const [width,height]=({phone:[390,844],short:[568,320],tiny:[320,568],wide:[844,390]})[format]||[1280,720]
const id=(before?'old-':'')+(format?format+'-':'')+'rescue',dir='.cache/evidence/'
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const log={browser:browser.version(),width,height,mode:touch?'touch':'keyboard',before,errors:[],checks:[]}
try{
  const key='astra-arcade.skybound.03.v1'
  const files=JSON.parse(await readFile('evidence/028/tour.json','utf8')).files
  const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
  const dev=await p.context().newCDPSession(p)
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
  const action=sel=>p.locator(sel).innerText()
  const send=(type,pt)=>dev.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pt?[{id:1,...pt}]:[]})
  async function walk(blue){
    const b=await p.locator('#pad').boundingBox()
    if(touch){
      const x=b.x+b.width/2,y=b.y+b.height/2
      await send('Start',{x,y})
      if(blue){await send('Move',{x:x-60,y});await tick(9)}
      await send('Move',{x,y:y+60});await tick(blue?12:20)
      await send('End')
    }else{
      if(blue){await p.keyboard.down('a');await tick(9);await p.keyboard.up('a')}
      await p.keyboard.down('s');await tick(blue?12:20);await p.keyboard.up('s')
    }
    await tick(blue?10:7)
  }
  const open=async()=>{await p.reload();await tick();await p.evaluate(()=>document.fonts.ready);await hit('#play','Enter');await tick(12)}
  await p.goto(url)
  await p.evaluate(({key,files})=>{
    localStorage.setItem(key,JSON.stringify(files[0]))
    localStorage.setItem(key+'.blue',JSON.stringify(files[1]))
  },{key,files})
  log.prior=files
  for(const i of [1,0]){
    const label=i?'spring':'home'
    await p.evaluate(({key,i})=>localStorage.setItem(key+'.cape',i),{key,i})
    await open()
    const source=await slots()
    assert.deepEqual(source[i],files[i])
    await walk(i)
    if(i)await snap('catch')
    if(before){
      await tick(13)
      if(i)await snap('return')
    }else{
      await inspect('catch')
      await tick(13)
      if(i)await snap('lift')
      else if(!touch)await snap('sky')
      await inspect('rise')
      if(i){
        await hit('#pauseBtn','Escape');await tick(6)
        assert.equal(await action('#heading'),'Paused')
        await hit('#resume','Escape');await tick()
        await hit('#up','Space');await tick(7)
        await inspect('spin')
        await snap('spin')
      }else{
        await hit('#mapBtn','Tab');await tick(3)
        assert.ok(await p.locator('#atlas').isVisible())
        await hit('#closeMap','Escape');await tick()
      }
      await tick(i?8:15);await inspect('glide')
      if(i&&!touch)await snap('glide')
      await tick(24)
    }
    const now=await slots()
    log[label]={event:await action('#event'),files:now}
    assert.equal(log[label].event,'Back on solid ground')
    assert.deepEqual(now[1-i],source[1-i])
    const expected=source[i].slice()
    expected[4]=now[i][4]
    expected[5]++
    if(i)expected[2]=135
    assert.deepEqual(now[i],expected)
    await open()
    const restored=await slots()
    assert.ok(restored[i][4]>=now[i][4]) // pagehide saves the time since the landing
    assert.deepEqual(restored[i].toSpliced(4,1),now[i].toSpliced(4,1))
    assert.deepEqual(restored[1-i],now[1-i])
    assert.equal(await action('#money'),i?'4':'1')
    log[label].reload=true
    if(!before&&i){
      await walk(i)
      await tick(46)
      await inspect('offer')
      assert.equal(await action('#observe span'),'Find the calf')
      if(!touch)await snap('offer')
      await hit('#observe','Enter');await tick(14)
      assert.ok(await p.locator('#mapBtn.active').isVisible())
      for(let j=0;j<3&&await p.locator('#mapBtn.active').isVisible();j++){
        const rect=await p.locator('#marker').boundingBox()
        if(touch)await send('Start',{x:rect.x+rect.width/2,y:rect.y+rect.height/2})
        else await p.keyboard.down('f')
        await tick(65)
        if(touch)await send('End')
        else await p.keyboard.up('f')
        await tick(5)
      }
      assert.equal(await action('#observe span'),'Use telescope')
      await hit('#observe','Enter');await tick(12)
      assert.equal(await action('#watch h2'),'Cloudwhale Crossing')
      assert.deepEqual((await slots())[0],files[0])
      log.telescope=(await slots())[1]
      assert.equal(log.telescope[11],1)
    }else if(!before){
      await walk(i)
      await tick(6)
      assert.equal(await action('#quest'),'Cloudwhale rescue')
      await open()
      const returned=await slots()
      assert.equal(returned[0][5],2)
      assert.equal(returned[0][16],15)
      assert.equal(returned[0][1],-1)
      assert.deepEqual(returned[1],restored[1])
      assert.ok(!await p.locator('#observe').isVisible())
      log.interrupted=returned[0]
    }
  }
  if(!before&&(!touch||format==='phone')){
    const completed=JSON.parse(await readFile('evidence/028/trips.json','utf8')).earned
    await p.goto('about:blank');await p.goto(url)
    await p.evaluate(({key,completed})=>{
      localStorage.setItem(key,JSON.stringify(completed))
      localStorage.setItem(key+'.cape','0')
    },{key,completed})
    await open()
    if(touch){
      const b=await p.locator('#pad').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2
      await send('Start',{x,y});await send('Move',{x:x+49,y:y+49})
    }else{
      await p.keyboard.down('d')
      await p.keyboard.down('s')
    }
    await tick(27)
    if(touch)await send('End')
    else{await p.keyboard.up('d');await p.keyboard.up('s')}
    await tick(16)
    await inspect('birds')
    assert.equal(await action('#quest'),'Cloudwhale rescue')
    await snap('birds')
    if(!touch){
      await p.keyboard.press('r');await tick(3)
      assert.equal(await action('#event'),'Back at your checkpoint')
    }else{
      await tick(36)
      assert.equal(await action('#event'),'Back on solid ground')
    }
    await open()
    const row=(await slots())[0]
    assert.equal(row[5],1)
    assert.deepEqual(row.toSpliced(4,2),completed.toSpliced(4,2))
    log.birds=row
  }
  async function inspect(point){
    const result=await p.evaluate(()=>{
      const shown=s=>document.querySelector(s).getBoundingClientRect().width>0
      const boxes=['#event','#quest','#hint','#mapBtn','#pad','#up','#pauseBtn','#friendTask','#marker','#saveNote','#observe','#audio','#fullscreen','#relics','#money'].filter(shown)
      const issues=[]
      for(const [j,a] of boxes.entries()){
        const e=document.querySelector(a),b=e.getBoundingClientRect()
        if(b.left<0||b.right>innerWidth||b.top<0||b.bottom>innerHeight||e.scrollWidth>e.clientWidth+1)issues.push('clip '+a)
        if((e.matches('button')||a==='#pad')&&!e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))issues.push('blocked '+a)
        for(const other of boxes.slice(j+1)){
          const r=document.querySelector(other).getBoundingClientRect()
          if(b.x<r.right&&b.right>r.x&&b.y<r.bottom&&b.bottom>r.y)issues.push([a,other])
        }
      }
      return {boxes,issues,top:document.querySelector(shown('#quest')?'#quest':'#event').innerText,tip:shown('#hint')?document.querySelector('#hint span').innerText:''}
    })
    log.checks.push({point,...result})
    assert.deepEqual(result.issues,[],point)
    if(point==='rise')assert.match(result.tip,/spin/i)
    if(point==='spin')assert.match(result.top,/spin/i)
  }
  log.gl=await p.evaluate(()=>document.querySelector('#scene').getContext('webgl2').getError())
  assert.equal(log.gl,0)
  assert.deepEqual(log.errors,[])
  log.passed=true
  console.log(id,log.spring.event,log.home.event,log.checks.length)
}finally{
  await writeFile(dir+id+'.json',JSON.stringify(log,null,2)+'\n')
  await browser.close();web.close()
}
