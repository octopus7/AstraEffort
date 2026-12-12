import {chromium} from 'playwright-core'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'

const flag=k=>process.argv.includes('--'+k),before=flag('before')
const dims={phone:[390,844],wide:[844,390],tiny:[320,568],short:[568,320]}
const format=Object.keys(dims).find(flag),touch=!!format
const [width,height]=dims[format]||[1280,720]
const web=server().listen(0,'127.0.0.1')
await new Promise(resolve=>web.once('listening',resolve))
const url='http://127.0.0.1:'+web.address().port+'/games/03/'
const chrome=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const path='.cache/evidence/',id=(before?'old-':'')+(format?format+'-':'')+'takeoff'
const log={browser:chrome.version(),before,width,height,input:touch?'touch':'keyboard',checks:[],errors:[]}
await mkdir(path,{recursive:true})
try{
  for(const manual of [true,false]){
    const p=await chrome.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
    const dev=await p.context().newCDPSession(p)
    p.setDefaultTimeout(4500)
    p.on('pageerror',e=>log.errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
    p.on('request',r=>{if(!r.url().startsWith(url))log.errors.push(r.url())})
    await p.addInitScript(()=>{
      let queue=[],time=0
      window.requestAnimationFrame=f=>queue.push(f)
      window.tick=()=>{time=time?time+60:performance.now();const list=queue;queue=[];for(const f of list)f(time)}
    })
    const tick=(n=1)=>p.evaluate(n=>{for(let i=0;i<n;i++)window.tick()},n)
    const read=s=>p.locator(s).textContent()
    const prompt=touch?'Hold to fly':'Hold F to fly'
    const action=()=>p.locator('#marker').evaluate(m=>m.hidden||!m.classList.contains('depart')?null:
      JSON.parse(getComputedStyle(m,'::before').content))
    const tap=(sel,k)=>touch?p.locator(sel).tap():p.keyboard.press(k)
    const send=(type,p)=>dev.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:p?[{id:1,...p}]:[]})
    const center=async sel=>{
      const r=await p.locator(sel).boundingBox()
      assert.ok(r,sel)
      return {x:r.x+r.width*.5,y:r.y+r.height*.5}
    }
    const press=async()=>touch?send('Start',await center('#marker')):p.keyboard.down('f')
    const release=()=>touch?send('End'):p.keyboard.up('f')
    const stick=async (x,y)=>{
      if(!touch)return p.keyboard.down(x?'a':'w')
      const pt=await center('#pad')
      if(y)await send('Start',pt)
      await send('Move',{x:pt.x+x*64,y:pt.y+y*64})
    }
    const snap=label=>p.screenshot({path:path+id+'-'+label+'.png'})
    const check=async (name,capture=true)=>{
      const status=await p.evaluate(()=>{
        const sel=s=>document.querySelector(s)
        const list=['#marker','#hint','#quest','#pad','#up','#stats','nav','#saveNote','#event','#observe'].map(s=>[s,sel(s).getBoundingClientRect()]).filter(([s,b])=>b.width)
        const issues=[]
        for(const [s,r] of list){
          if(r.x<0||r.y<0||r.right>innerWidth||r.bottom>innerHeight||sel(s).scrollWidth>sel(s).clientWidth+2)issues.push('clipped '+s)
          if(['#marker','#up','#pad','#observe'].includes(s)&&!sel(s).contains(document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5)))issues.push('blocked '+s)
          for(const [q,b] of list)if(s<q&&r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)issues.push(s+' overlaps '+q)
        }
        return {width:innerWidth,height:innerHeight,issues,controls:list.length,marker:sel('#marker').hidden?null:sel('#marker').innerText,
          hint:sel('#hint').hidden?null:sel('#hint').innerText,coins:sel('#money').textContent,quest:sel('#quest').textContent,
          flying:sel('#quest').classList.contains('flying')}
      })
      if(!before){
        status.action=await action()
        if(['start','guided-start','idle','tap','stop'].includes(name))assert.equal(status.action,prompt)
        if(name==='follow'){
          assert.equal(status.action,'Keep holding')
          status.progress=await p.locator('#marker').evaluate(m=>parseFloat(m.style.getPropertyValue('--walk')))
          assert.ok(status.progress>0&&status.progress<100)
        }
        if(status.flying)assert.equal(status.action,null)
      }
      log.checks.push({name,...status})
      if(capture||status.issues.length)await snap(name)
      return status
    }
    await p.goto(url);await tick()
    await p.evaluate(()=>document.fonts.ready)
    await tap('#play','Enter')
    await tick()
    if(!before){
      log.firstFrame=await action()
      assert.equal(log.firstFrame,prompt)
    }
    await tick(11)
    const start=await check(manual?'start':'guided-start',manual)
    assert.equal(start.marker,'Sunwell Ruins')
    if(manual){
      await stick(0,-1)
      for(let i=1;i<=21;i++){
        await tick()
        if([6,11,16,20].includes(i))await check('walk-'+i)
      }
      assert.equal((await check('launch',false)).flying,true)
      await tick(5)
      await check('steer',false)
      if(!touch)await p.keyboard.up('w')
      await stick(-1,0);await tick(5)
      if(touch)await send('End')
      else await p.keyboard.up('a')
      await check('ring')
      await tick(14);const arrive=await check('land')
      assert.equal(arrive.coins,'3')
      assert.ok(!arrive.flying)
      assert.match(arrive.hint,/Leap/)
      assert.match(await read('#event'),/Wind Ring/)
    }else{
      await tick(86)
      await check('idle')
      await press();await tick(2);await release();await tick(18)
      const tapOnly=await check('tap')
      assert.ok(!tapOnly.flying&&tapOnly.coins==='0')
      await press();await tick(7)
      await check('follow')
      await release();await tick(11)
      const stop=await check('stop',false)
      assert.ok(!stop.flying)
      await press()
      const frames=await p.evaluate(()=>{
        for(let i=0;i<60;i++){
          if(document.querySelector('#quest').classList.contains('flying'))return i
          window.tick()
        }
        return -1
      })
      assert.ok(frames>0)
      await release()
      await tick(9);await check('glide')
      await tick(16);const arrive=await check('arrival')
      assert.equal(arrive.coins,'3')
      assert.match(arrive.hint,/Leap/)
    }
    await tap('#up','Space');await tick(15)
    await check(manual?'gem':'guided-gem',manual)
    assert.equal(await read('#count'),'1 / 3')
    const save=await p.evaluate(()=>JSON.parse(localStorage.getItem('astra-arcade.skybound.03.v1')))
    assert.equal(save[3],2)
    assert.equal(save[9],manual?1:0)
    log[manual?'manual':'guided']={crystal:save[3],rings:save[9],gl:await p.evaluate(()=>document.querySelector('#scene').getContext('webgl2').getError())}
    await p.close()
  }
  const issues=log.checks.filter(q=>q.issues.length).map(q=>[q.name,q.issues])
  console.log(id,log.manual,log.guided,issues)
  assert.deepEqual(log.errors,[])
  if(!before)assert.deepEqual(issues,[])
}finally{
  await writeFile(path+id+'.json',JSON.stringify(log,null,2)+'\n')
  await chrome.close();web.close()
}
