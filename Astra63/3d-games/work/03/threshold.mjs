import {chromium} from 'playwright-core'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'
import {route} from './route.mjs'
import {verifySeal} from './seals.mjs'

const flag=option=>process.argv.includes('--'+option)
const before=flag('before'),straight=flag('straight'),format=['phone','wide','tiny','short'].find(flag),touch=!!format
const [width,height]=({phone:[390,844],tiny:[320,568],wide:[844,390],short:[568,320]})[format]||[1280,720]
const locks=flag('locked')
const path='.cache/evidence/',id=(before?'old-':straight?'manual-':'')+(format?format+'-':'')+(locks?'seals':'threshold')
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const log={browser:browser.version(),width,height,input:touch?'touchscreen':'keyboard',runs:[],errors:[]}
try{
  await mkdir(path,{recursive:true})
  const url='http://127.0.0.1:'+web.address().port+'/games/03/'
  for(const entry of locks?[0,1,2,3,4,5,6]:[1,2,3]){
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
    const snap=async label=>page.screenshot({path:path+id+'-'+entry+'-'+label+'.png'})
    await page.goto(url);await tick()
    await page.evaluate(()=>document.fonts.ready)
    if(touch)await page.locator('#play').tap()
    else await page.keyboard.press('Enter')
    const pad=touch?await center('#pad'):null
    let prev=[]
    const input=async keys=>{
      if(prev.join()===keys.join())return
      if(touch){
        if(prev.length&&!prev.includes('Space'))await send('End')
        if(keys.includes('Space')){
          assert.equal(keys.length,1)
          await page.locator('#up').tap()
        }else if(keys.length){
          const x=Number(keys.includes('d'))-Number(keys.includes('a'))
          const y=Number(keys.includes('s'))-Number(keys.includes('w'))
          await send('Start',pad);await send('Move',{x:pad.x+67*x,y:pad.y+67*y})
        }
      }else{
        for(const k of prev)if(!keys.includes(k))await page.keyboard.up(k)
        for(const k of keys)if(!prev.includes(k))await page.keyboard.down(k)
      }
      prev=keys
    }
    if(locks){
      await verifySeal({page,mask:entry,log,touch,send,input,tick,center,snap,before})
      await page.close()
      continue
    }
    const {steps}=route(false,false,false,true,entry)
    const landed=steps.findIndex(s=>s.island===4&&s.events.includes('land'))
    for(let i=0;i<=landed;i++){
      await input(steps[i].buttons)
      await tick()
      if(i===landed-6)await snap('descent')
    }
    await input([])
    const stats=async()=>page.evaluate(()=>{
      const g=s=>document.querySelector(s),m=g('#marker'),r=m.getBoundingClientRect()
      const overlap=['#saveNote','#hint','#quest','#event','#pad','#up','nav','#stats'].filter(sel=>{
        const b=g(sel).getBoundingClientRect()
        return b.width&&r.width&&b.left<r.right&&b.right>r.left&&b.top<r.bottom&&b.bottom>r.top
      })
      return {label:m.hidden?'':m.innerText,quest:g('#quest').textContent,gems:g('#count').textContent,overlap,
        saved:!g('#saveNote').hidden,clipped:r.x<0||r.right>innerWidth||r.bottom>innerHeight||m.scrollWidth>m.clientWidth+1,
        win:g('#cover').hidden?'':g('#heading').textContent}
    })
    await tick(17);await snap('landing')
    const first=await stats(),run={entry,landed,first}
    log.runs.push(run)
    assert.equal(first.gems,'3 / 3')
    assert.match(first.quest,/castle gate/i)
    if(before||straight){
      await input(['w']);await tick(27);await input([])
      run.straight=(await stats()).win
      if(!run.straight)await snap('straight')
      if(straight)assert.equal(run.straight,'Crownspire Awakes!')
    }else{
      const hold=async()=>touch?send('Start',await center('#marker')):page.keyboard.down('f')
      const release=()=>touch?send('End'):page.keyboard.up('f')
      // Look away from the open doorway before asking for directions.
      if(touch){
        const x=width*.12,y=height*.55
        await send('Start',{x,y})
        for(let i=1;i<=5;i++){
          await send('Move',{x:x+46*i,y})
          await tick()
        }
        await send('End')
      }else{
        await page.keyboard.down('e');await tick(15);await page.keyboard.up('e')
      }
      run.away=await stats();await snap('away')
      await hold();await tick(2);await release();await tick(17)
      run.tap=await stats();await snap('lined')
      await hold();await tick(9)
      run.held=await stats();await snap('walk')
      await release();await tick(23)
      run.released=await stats()
      await hold();await tick(28);await release()
      run.finish=(await stats()).win
      for(const state of [first,run.away,run.tap,run.held,run.released]){
        assert.equal(state.win,'')
        assert.equal(state.label,state===run.held?'Entering…':touch?'Hold to enter':'Hold F to enter')
        assert.ok(!state.clipped&&!state.overlap.length,JSON.stringify(state))
      }
      assert.equal(run.finish,'Crownspire Awakes!')
    }
    await page.close()
  }
  assert.deepEqual(log.errors,[])
  assert.ok(!log.sizes?.some(q=>q.issues.length),JSON.stringify(log.sizes))
  console.log(id,log.runs.map(r=>locks?[r.mask,r.first.event,r.chosen,r.landed]:[r.entry,r.first.label,r.straight??r.finish]))
}finally{
  await writeFile(path+id+'.json',JSON.stringify(log,null,2)+'\n')
  await browser.close();web.close()
}
