import {chromium} from 'playwright-core'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'

const flag=option=>process.argv.includes('--'+option)
const before=flag('before'),format=['phone','wide','tiny','short'].find(flag),touch=!!format
const [width,height]=({phone:[390,844],tiny:[320,568],wide:[844,390],short:[568,320]})[format]||[1280,720]
const path='.cache/evidence/',id=(before?'old-':'')+(format?format+'-':'')+'passage'
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const log={browser:browser.version(),width,height,input:touch?'touchscreen':'keyboard',steps:[],errors:[]}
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
  async function center(sel){
    const b=await page.locator(sel).boundingBox()
    assert.ok(b,sel+' hidden')
    const pt={x:b.x+b.width/2,y:b.y+b.height/2}
    assert.ok(await page.evaluate(({sel,x,y})=>document.querySelector(sel).contains(document.elementFromPoint(x,y)),{sel,...pt}),sel+' covered')
    return pt
  }
  const press=async()=>touch?send('Start',await center('#marker')):page.keyboard.down('f')
  const release=()=>touch?send('End'):page.keyboard.up('f')
  const jump=()=>touch?page.locator('#up').tap():page.keyboard.press('Space')
  const move=async(n,left=false)=>{
    if(touch){
      const pt=await center('#pad')
      await send('Start',pt);await send('Move',{x:pt.x-(left?67:0),y:pt.y-67})
    }else {
      if(left)await page.keyboard.down('a')
      await page.keyboard.down('w')
    }
    await tick(n)
    if(touch)await send('End')
    else {
      await page.keyboard.up('w')
      if(left)await page.keyboard.up('a')
    }
  }
  const note=async(label,capture=true)=>{
    const result=await page.evaluate(()=>{
      const get=s=>document.querySelector(s),text=s=>get(s).textContent
      const h=get('#hint'),m=get('#marker')
      const collide=node=>{
        const a=node.getBoundingClientRect()
        return ['#event','#quest','#stats','nav','#friendTask','#pad','#up','#saveNote'].filter(sel=>{
          const b=get(sel).getBoundingClientRect()
          return a.width&&b.width&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
        })
      }
      return {target:m.hidden?'':m.innerText,hint:h.hidden?'':h.innerText,quest:text('#quest'),
        crystal:text('#count'),coins:text('#money'),flight:get('#quest').classList.contains('flying'),overlap:[...collide(m),...collide(h)]}
    })
    log.steps.push({label,...result})
    if(capture)await page.screenshot({path:path+id+'-'+label+'.png'})
    return result
  }
  const toPhase=async(flight,n=80)=>page.evaluate(({flight,n})=>{
    const active=()=>document.querySelector('#quest').classList.contains('flying')
    for(let i=0;i<=n;i++){
      if(active()===flight)return i
      if(i<n)window.step()
    }
    return -1
  },{flight,n})
  await page.goto(url);await tick()
  await page.evaluate(()=>document.fonts.ready)
  if(touch)await page.locator('#play').tap()
  else await page.keyboard.press('Enter')
  await tick(12);await move(21);await tick(24);await jump();await tick(14)
  assert.equal((await note('azure')).crystal,'1 / 3')
  await tick(30)
  const a=await note('fork')
  assert.match(a.target,/Blossom Grove/)
  await press();await tick(2);await release();await tick(18)
  assert.equal((await note('tap')).flight,false)
  await press();await tick(5);await note('hold')
  const launched=await toPhase(true,40)
  await release()
  log.launched=launched
  await note('exit',false)
  if(before){
    assert.equal(launched,-1)
    await move(15)
    assert.ok((await note('manual',false)).flight)
  }else{
    assert.ok(launched>0)
    assert.equal(log.steps.at(-1).coins,'4')
    assert.equal(log.steps.at(-1).quest,'Blossom Grove')
  }
  assert.ok(await toPhase(false)>0)
  assert.match((await note('arrival')).quest,/Rose/)
  if(!before){
    async function pickup(name,count,frames){
      await tick(5);await move(frames);await tick(7)
      const prompt=await note(name+'-jump',false)
      assert.match(prompt.hint,/Leap/)
      await jump();await tick(17)
      const got=await note(name)
      assert.equal(got.crystal,count+' / 3')
    }
    async function cross(name,place){
      await tick(27)
      const target=await note(name+'-turn')
      assert.ok(target.target.includes(place),target.target)
      await press();await tick(9)
      await note(name+'-walk')
      assert.ok(await toPhase(true)>=0)
      await release()
      const flight=await note(name+'-flight',false)
      assert.equal(flight.quest,place)
      assert.ok(await toPhase(false)>0)
    }
    await pickup('rose',2,11)
    await cross('back','Sunwell Ruins')
    await cross('transfer','Goldleaf Mill')
    await pickup('amber',3,12)
    await cross('castle','Crownspire')
    await tick(21)
    await note('gate')
    await move(13);await move(2,true);await move(8)
    log.win=await page.locator('#heading').innerText()
    assert.equal(log.win,'Crownspire Awakes!')
    for(const item of log.steps)assert.deepEqual(item.overlap,[],item.label)
  }
  assert.deepEqual(log.errors,[])
  console.log(id,log.launched,log.steps.map(s=>[s.label,s.target,s.hint,s.overlap]))
}catch(e){
  console.log(id,log)
  throw e
}finally{
  await writeFile(path+id+'.json',JSON.stringify(log,null,2)+'\n')
  await browser.close();web.close()
}
