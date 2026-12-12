import {chromium} from 'playwright-core'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'
import {targets} from './src/kite.js'

const flag=option=>process.argv.includes('--'+option)
const before=flag('before'),format=['phone','wide','tiny','short'].find(flag),touch=!!format
const [width,height]=({phone:[390,844],tiny:[320,568],wide:[844,390],short:[568,320]})[format]||[1280,720]
const night=flag('night'),prior=flag('prior'),blue=flag('blue')
const path='.cache/evidence/',id=(before||prior?'old-':'')+(blue?'blue-':'')+(format?format+'-':'')+(night?'night':'journal')
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const log={browser:browser.version(),width,height,input:touch?'touchscreen':'keyboard',errors:[],checks:[]}
try{
  await mkdir(path,{recursive:true})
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
  const tick=(n=1)=>page.evaluate(n=>{for(let i=0;i<n;i++)window.step()},n)
  const send=(type,p)=>dev.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:p?[{id:1,...p}]:[]})
  const snap=async label=>page.screenshot({path:path+id+'-'+label+'.png'})
  const show=sel=>page.locator(sel).isVisible()
  const hit=async(sel,key)=>touch?page.locator(sel).tap({timeout:3000}):key?page.keyboard.press(key):page.locator(sel).click({timeout:3000})
  async function inspect(sel){
    const note=await page.evaluate(sel=>{
      const el=document.querySelector(sel),r=el.getBoundingClientRect()
      const hit=el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      const blocked=[...document.querySelectorAll('button,#hint,#stats,#quest,#event,#watch h2,#saveNote,#pad,.pin,.isle')].filter(e=>{
        if(e===el||el.contains(e))return false
        const a=e.getBoundingClientRect()
        return a.width>0&&a.x<r.right&&a.right>r.x&&a.y<r.bottom&&a.bottom>r.y
      }).map(e=>e.id||e.className)
      return {sel,hit,blocked,clipped:r.x<0||r.right>innerWidth||r.y<0||r.bottom>innerHeight||el.scrollWidth>el.clientWidth+1,label:el.innerText}
    },sel)
    log.checks.push(note)
    return note
  }
  await page.goto(url);await tick()
  await page.evaluate(()=>document.fonts.ready)
  if(night)await snap('start')
  if(blue){
    await hit('#newGame');await tick(3)
    await hit('#pick1','2')
  }else await hit('#play','Enter')
  await tick(12)
  assert.equal(await show('#observe'),false)
  await hit('#mapBtn','Tab');await tick(8);await snap('map')
  log.journal=await show('#journal')
  if(!before){
    assert.ok(log.journal)
    log.routes=[];log.progress=[]
    const verify=async(sel)=>{
      const check=await inspect(sel)
      assert.ok(check.hit&&!check.clipped&&!check.blocked.length,JSON.stringify(check))
    }
    const read=sel=>page.locator(sel).textContent()
    const row=()=>page.evaluate(v=>JSON.parse(localStorage.getItem('astra-arcade.skybound.03.v1'+(v?'.blue':''))),blue)
    const inspectBook=async(label,expected)=>{
      assert.ok(await show('#book'))
      assert.equal(await page.locator('#entries button').count(),4)
      const ranks=await page.locator('#entries span').allTextContents()
      const found=await page.locator('#entries .stamped').count()
      if(night&&!prior)assert.equal(await show('#invite'),found===4)
      const data=ranks.map(s=>Number(s.split(' ')[0]))
      assert.deepEqual(data,expected)
      assert.equal(found,expected.filter((n,j)=>n===[1,3,3,5][j]).length)
      const picture=await page.locator('#entries i').evaluateAll(els=>els.map(e=>e.getBoundingClientRect().height))
      assert.ok(picture.every(h=>h>48))
      log.progress.push({label,found,data})
      await verify('#toMap')
      for(let j=0;j<4;j++)await verify('[data-visit="'+j+'"]')
      await snap(label)
    }
    const book=async(label,expected)=>{
      await hit('#mapBtn','Tab');await tick(4)
      if(!await show('#journal')){
        await snap('missed-'+label)
        throw Error(label+' '+await page.evaluate(()=>document.body.innerText))
      }
      await verify('#journal')
      assert.equal(await read('#journal span'),expected.filter((n,j)=>n===[1,3,3,5][j]).length+'/4')
      await hit('#journal','j');await tick(11)
      await inspectBook(label,expected)
    }
    const activate=async i=>{
      await hit('[data-visit="'+i+'"]',String(i+1))
      await tick(14)
      assert.ok(await show('#hud'))
    }
    const reload=async(label)=>{
      await page.reload();await tick()
      await page.evaluate(()=>document.fonts.ready)
      if(night&&label)await snap(label)
      await hit('#play','Enter');await tick(14)
    }
    async function walk(i){
      for(let pass=0;pass<7&&await show('#mapBtn.active');pass++){
        const box=await page.locator('#marker').boundingBox()
        assert.ok(box,JSON.stringify([i,pass,await read('#quest')]))
        const x=box.x+box.width/2,y=box.y+box.height/2
        const pressed=await page.evaluate(({x,y})=>document.getElementById('marker').contains(document.elementFromPoint(x,y)),{x,y})
        assert.ok(pressed,JSON.stringify({i,pass,x,y}))
        const clipped=await page.evaluate(()=>['#marker','#quest','#hint'].filter(sel=>{
          const el=document.querySelector(sel),r=el.getBoundingClientRect()
          return r.width>0&&(r.x<0||r.y<0||r.right>innerWidth+1||r.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+2)
        }))
        const step={i,pass,target:await read('#marker'),quest:await read('#quest'),clipped}
        log.routes.push(step)
        await snap('route-'+i+'-'+pass)
        if(touch)await send('Start',{x,y})
        else await page.keyboard.down('f')
        await tick(7)
        if(!pass)await snap('walk-'+i)
        await tick(63)
        if(touch)await send('End')
        else await page.keyboard.up('f')
        await tick(8)
      }
      await snap('arrive-'+i)
      assert.equal(await show('#mapBtn.active'),false,JSON.stringify(log.routes))
      if(i!==2)assert.ok(await show('#observe'),'No action for '+i+' '+JSON.stringify(log.routes))
    }
    const play=async i=>{
      await hit('#observe','Enter');await tick(10)
      assert.ok(await show('#watch'))
      assert.equal(await read('#watch h2'),['Cloudwhale Crossing','Frog Chorus',null,'Star Kite'][i])
    }
    const back=async()=>{await hit('#leave','Escape');await tick(8)}
    const echo=async(notes)=>{
      await tick(83);assert.equal(await read('#verse span'),'Your turn')
      for(const n of notes){
        await hit('#chorus button:nth-of-type('+n+')',String(n));await tick(4)
      }
    }
    await verify('#journal')
    await hit('#journal','j');await tick(8);await inspectBook('open',[0,0,0,0])
    await hit('#toMap','Escape');await tick(3);assert.ok(await show('#atlas'))
    await hit('#journal','j');await tick(3)
    await activate(0);await walk(0);await play(0);await back()
    await book('first',[1,0,0,0])
    await activate(1);await walk(1);await play(1)
    await echo([1,3]);await back()
    await book('verse',[1,1,0,0])
    await activate(2)
    assert.equal((await row())[15],1)
    await reload();assert.ok(await show('#mapBtn.active'))
    log.restored=true
    await walk(2)
    await book('fox',[1,1,3,0])
    await activate(3);await walk(3);await play(3)
    for(const [a,b] of targets){
      const x=width*a,y=height*b
      if(touch){
        await send('Start',{x:width*.46,y:height*.43});await send('Move',{x,y})
        await tick(5);await send('End')
      }else{
        await page.mouse.move(width*.46,height*.43);await page.mouse.down()
        await page.mouse.move(x,y,{steps:3});await tick(5);await page.mouse.up()
      }
      await tick(24)
    }
    assert.equal((await row())[13],31)
    await back();await book('partial',[1,1,3,5])
    await activate(1);await walk(1);await play(1)
    assert.equal(await read('#watch header span'),'Verse 2 / 3')
    await echo([2,1,3]);await echo([3,1,2,3]);await back()
    await reload('saved');await book('complete',[1,3,3,5])
    if(night){
      log.invite=await show('#invite')
      if(!prior){
        assert.ok(log.invite)
        await verify('#invite')
        await hit('#invite','5');await tick(14)
        const route=await row()
        assert.deepEqual([route[6],route[15]],[4,1])
        await reload('route-saved')
        assert.ok(await show('#mapBtn.active'))
        await walk(4)
        assert.equal(await read('#observe span'),'Lantern Night')
        await verify('#observe')
        const saved=await row()
        assert.equal(saved[3],0)
        await hit('#observe','Enter');await tick(14);await snap('evening')
        assert.equal(await read('#watch h2'),'Lantern Night')
        await verify('#sing');await verify('#leave')
        const count=async n=>assert.equal(await read('#watch header span'),'Crownspire  ·  '+n+' lit')
        const sky=(u,v)=>touch?page.touchscreen.tap(width*u,height*v):page.mouse.click(width*u,height*v)
        await hit('#sing','Space');await count(1)
        await sky(.64,.32);await count(1)
        await tick(6);await snap('lift')
        await sky(.779,.267);await count(2)
        await tick(6);await sky(.516,.143);await count(3)
        await tick(26);await snap('lights')
        for(let j=4;j<=16;j++){
          if(j%2)await hit('#sing','Space')
          else await sky(.17+.045*j,.193+.051*(j%5))
          await count(j);await tick(7)
        }
        await snap('parade')
        await verify('#sing');await verify('#leave')
        log.glError=await page.evaluate(()=>document.getElementById('scene').getContext('webgl2').getError())
        assert.equal(log.glError,0)
        log.lit=16
        await back();await snap('back')
        assert.ok(await show('#observe'));assert.deepEqual(await row(),saved)
        await hit('#observe','Enter');await tick(4)
        assert.equal(await read('#watch header span'),'Crownspire')
        await back();await hit('#pauseBtn','Escape');await tick(4)
        await hit('#back');await tick(4);await snap('title')
        await hit('#newGame');await tick(3);await snap('travelers')
        const own=Number(blue),other=1-own
        assert.equal(await read('#pick'+own+' .inventory span:last-child'),'4/4')
        assert.equal(await read('#pick'+other+' .inventory span:last-child'),'0/4')
        assert.equal(await show('#reset'+other),false)
        log.traveler=blue?'Blue':'Red'
        await hit('#reset'+own);await tick(3);await hit('#back','Escape');await tick(4)
        await hit('#closeTrips','Escape');await tick(3)
        assert.equal(await read('#playText'),'Continue')
        await hit('#play','Enter');await tick(9)
        await book('restored',[1,3,3,5])
        assert.ok(await show('#invite'))
        log.cancel=true
        await hit('#toMap','Escape');await tick(3);await hit('#closeMap','Escape');await tick(4)
        await hit('#pauseBtn','Escape');await tick(4);await hit('#back');await tick(4)
        await hit('#newGame');await tick(3);await hit('#reset'+own);await tick(3);await hit('#resume');await tick(8)
        await book('reset',[0,0,0,0])
        assert.equal(await show('#invite'),false)
        log.reset=true
      }
    }else{
    await hit('#toMap','Escape');await tick(4);await snap('full')
    await hit('#closeMap','Escape');await tick(4)
    assert.ok(await show('#hud'))
    assert.ok(!log.routes.some(r=>r.clipped.length),JSON.stringify(log.routes))
    const launch=async()=>{
      const box=await page.locator('#marker').boundingBox()
      assert.ok(box)
      if(touch)await send('Start',{x:box.x+box.width/2,y:box.y+box.height/2})
      else await page.keyboard.down('f')
      const air=await page.evaluate(()=>{
        for(let j=0;j<80;j++){
          window.step()
          if(document.querySelector('#quest.flying'))return j
        }
        return -1
      })
      if(touch)await send('End')
      else await page.keyboard.up('f')
      assert.ok(air>0)
    }
    await book('revisit',[1,3,3,5])
    await activate(2);await launch();await tick(40)
    assert.equal((await row())[15],0)
    await snap('reunion')
    await book('again',[1,3,3,5])
    await activate(3);await launch()
    await book('air',[1,3,3,5])
    await activate(2);await tick(31)
    assert.deepEqual(log.errors,[])
    assert.ok((await read('#marker')).includes('Blossom Grove'))
    await snap('reverse')
    await launch();await tick(41)
    assert.equal((await row())[15],0)
    log.airReturn=true
    }
  }
  assert.deepEqual(log.errors,[])
  console.log(id,log.progress,log.routes,log.errors)
}finally{
  await writeFile(path+id+'.json',JSON.stringify(log,null,2)+'\n')
  await browser.close();web.close()
}
