import {chromium} from 'playwright-core'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'

const flag=option=>process.argv.includes('--'+option)
const before=flag('before'),format=['phone','wide','tiny','short'].find(flag),touch=!!format
const [width,height]=({phone:[390,844],tiny:[320,568],wide:[844,390],short:[568,320]})[format]||[1280,720]
const path='.cache/evidence/',id=(before?'old-':'')+(format?format+'-':'')+'watch'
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
  await hit('#play','Enter');await tick(12)
  assert.equal(await show('#observe'),false)
  if(!before){
    await hit('#mapBtn','Tab');await tick()
    assert.equal(await show('#memory'),false)
    await hit('#closeMap','Escape');await tick()
  }
  if(touch){
    const b=await page.locator('#pad').boundingBox()
    const x=b.x+b.width/2,y=b.y+b.height/2
    await send('Start',{x,y});await send('Move',{x:x+56,y:y-56});await tick(10)
    await send('Move',{x:x+56,y});await tick(5);await send('End')
  }else{
    await page.keyboard.down('w');await page.keyboard.down('d');await tick(10)
    await page.keyboard.up('w');await tick(5);await page.keyboard.up('d')
  }
  await tick(8)
  await snap('approach')
  if(touch){
    const x=width*.18,y=height*.51
    await send('Start',{x,y})
    for(let i=1;i<=8;i++){await send('Move',{x:x+i*16.19,y});await tick()}
    await send('End')
  }else{
    await page.keyboard.down('e');await tick(8);await page.keyboard.up('e')
  }
  await tick(6);await snap('shore')
  log.prompt=await show('#observe')
  log.coins=await page.locator('#money').textContent()
  assert.equal(log.coins,'1')
  if(!before){
    assert.ok(log.prompt)
    await inspect('#observe')
    await page.evaluate(()=>{
      window.activations=[]
      for(const kind of ['pointerdown','pointerup','click','touchcancel','touchend'])document.addEventListener(kind,e=>window.activations.push([kind,e.target.id]),true)
    })
    await hit('#observe','Enter');await tick(14)
    log.activations=await page.evaluate(()=>window.activations)
    if(!await show('#watch'))await snap('tap-error')
    assert.ok(await show('#watch'))
    assert.equal(await show('#hud'),false)
    const a=await snap('view')
    await inspect('#sing');await inspect('#leave')
    await tick(11)
    const b=await snap('drift')
    assert.ok(!a.equals(b))
    await hit('#sing','Space');await tick(18)
    assert.ok(await page.locator('#sing').evaluate(el=>el.classList.contains('calling')))
    log.song=await page.locator('#sing').innerText()
    await snap('call')
    await tick(14);await snap('reply')
    await tick(46)
    assert.ok(!await page.locator('#sing').evaluate(el=>el.classList.contains('calling')))
    await hit('#leave','Escape');await tick(4)
    assert.ok(await show('#observe'))
    assert.equal(await page.locator('#money').textContent(),log.coins)
    await page.reload();await tick(4)
    assert.match(await page.locator('#playText').textContent(),/Continue/)
    await hit('#play','Enter');await tick(5)
    assert.equal(await show('#observe'),false)
    await hit('#mapBtn','Tab');await tick(8)
    await inspect('#memory')
    await snap('map')
    await hit('#memory');await tick(9)
    assert.ok(await show('#watch'))
    await hit('#leave','Escape');await tick(2)
    assert.ok(await show('#atlas'));await hit('#closeMap','Escape');await tick()
    assert.equal(await page.locator('#money').textContent(),log.coins)
    log.recalled=true
    assert.ok(log.checks.every(s=>s.hit&&!s.clipped&&!s.blocked.length),JSON.stringify(log.checks))
  }
  assert.deepEqual(log.errors,[])
  console.log(id,log.prompt,log.song,log.recalled,log.errors)
}finally{
  await writeFile(path+id+'.json',JSON.stringify(log,null,2)+'\n')
  await browser.close();web.close()
}
