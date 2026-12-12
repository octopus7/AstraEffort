import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {server} from './server.mjs'
import {route} from './route.mjs'
// Real keyboard or touch input, with the animation clock advanced 60 ms a frame.
// First crossing launches at 32 and arrives at 52. Never set game state.
const flag=s=>process.argv.includes('--'+s)
const before=flag('before'),format=['phone','tiny','wide','short'].find(flag)
const [width,height]=({phone:[390,844],tiny:[320,568],wide:[844,390],short:[568,320]})[format]||[1280,720]
const tour=flag('tour'),touch=!!format,dir='.cache/evidence/',id=(before?'old-':'')+(format?format+'-':'')+(tour?'shrines':'approach')
const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const url='http://127.0.0.1:'+web.address().port+'/games/03/'
const proof={browser:browser.version(),width,height,controls:touch?'touchscreen':'keyboard',cases:[],errors:[]}
try{
  await mkdir(dir,{recursive:true})
  for(const [label,tap] of tour?[['tour']]:[['tap',57],['buffer',51],['early',46],['ring',58]]){
    const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
    const dev=await page.context().newCDPSession(page)
    page.on('pageerror',e=>proof.errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')proof.errors.push(m.text())})
    page.on('request',r=>{if(!r.url().startsWith(url))proof.errors.push(r.url())})
    await page.addInitScript(()=>{
      let queue=[],t=0
      window.requestAnimationFrame=f=>queue.push(f)
      window.step=()=>{t=t?t+60:performance.now();const all=queue;queue=[];for(const cb of all)cb(t)}
    })
    const tick=()=>page.evaluate(()=>window.step())
    const snap=async n=>page.screenshot({path:dir+id+'-'+n+'.png'})
    await page.goto(url);await tick()
    await page.evaluate(()=>document.fonts.ready)
    if(touch)await page.locator('#play').tap()
    else await page.keyboard.press('Enter')
    const pad=await page.locator('#pad').boundingBox()
    const stick=(type,x=0,y=0)=>dev.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[
      {id:1,x:pad.x+pad.width*(.5+x*.444),y:pad.y+pad.height*(.5+y*.444)}
    ]})
    const hud=()=>page.evaluate(()=>{
      const get=s=>document.querySelector(s),h=get('#hint'),r=h.getBoundingClientRect()
      const overlap=['#up','#pad','#friendTask','#event','#saveNote'].filter(sel=>{
        const b=get(sel).getBoundingClientRect()
        return b.width&&b.left<r.right&&b.right>r.left&&b.top<r.bottom&&b.bottom>r.top
      })
      return {hint:h.innerText,visible:!!r.width,overlap,up:get('#up').className,event:get('#event').innerText}
    })
    if(tour){
      const steps=route(false,false,false,true).steps
      let prev=[]
      for(const [frame,step] of steps.entries()){
        const buttons=step.buttons
        if(touch){
          if(prev.join()!==buttons.join()){
            if(prev.length&&!prev.includes('Space'))await stick('touchEnd')
            if(buttons.includes('Space'))await page.locator('#up').tap()
            else if(buttons.length){
              const x=Number(buttons.includes('d'))-Number(buttons.includes('a'))
              const y=Number(buttons.includes('s'))-Number(buttons.includes('w'))
              await stick('touchStart');await stick('touchMove',x,y)
            }
          }
        }else{
          for(const b of prev)if(!buttons.includes(b))await page.keyboard.up(b)
          for(const b of buttons)if(!prev.includes(b))await page.keyboard.down(b)
        }
        prev=buttons
        await tick()
        if(step.ready){
          const data=await hud()
          proof.cases.push({label:'shrine-'+step.ready,frame,hud:data})
          await snap(step.ready)
        }
        if(step.events.includes('gem')){
          const entry=proof.cases.at(-1)
          entry.count=await page.locator('#count').textContent()
          entry.collected=frame
          assert.equal(entry.count,step.found+' / 3')
        }
      }
      proof.win=await page.locator('#heading').innerText()
      proof.frames=steps.length
      assert.equal(proof.win,'Crownspire Awakes!')
      assert.equal(proof.cases.length,3)
      await page.close()
      continue
    }
    const result={label,tap}
    for(let frame=0;frame<=75;frame++){
      if(frame===12||label==='ring'&&frame===37){
        if(touch){await stick('touchStart');await stick('touchMove',frame===12?0:-1,frame===12?-1:0)}
        else await page.keyboard.down(frame===12?'w':'a')
      }
      if(frame===33||label==='ring'&&frame===42){
        if(touch)await stick('touchEnd')
        else await page.keyboard.up(frame===33?'w':'a')
      }
      if(frame===tap){
        if(touch)await page.locator('#up').tap()
        else await page.keyboard.press('Space')
      }
      await tick()
      if(label==='tap'&&[49,52,56,62,68].includes(frame))await snap(frame)
      if(label==='ring'&&frame===56)await snap('ring')
      if(frame===56)result.hud=await hud()
      if(frame>52&&!result.collected&&await page.locator('#count').textContent()==='1 / 3')result.collected=frame
    }
    result.count=await page.locator('#count').textContent()
    result.saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('astra-arcade.skybound.03.v1'))?.[3])
    proof.cases.push(result)
    await page.close()
  }
  await writeFile(dir+id+'.json',JSON.stringify(proof,null,2)+'\n')
  console.log(id,proof.cases.map(r=>[r.label,r.hud.hint,r.count,r.collected,r.saved]))
  assert.deepEqual(proof.errors,[])
  if(!before)for(const r of proof.cases){
    if(!tour){
      const collected=r.label!=='early'
      assert.equal(r.count,collected?'1 / 3':'0 / 3')
      assert.equal(r.saved,collected?2:0)
    }
    if(r.label!=='buffer'){
      assert.ok(r.hud.visible&&r.hud.hint.includes('Leap'))
      assert.deepEqual(r.hud.overlap,[])
      if(touch)assert.equal(r.hud.up,'leap')
    }
    if(r.label==='ring')assert.match(r.hud.event,/Wind Ring/)
  }
}finally{await browser.close();web.close()}
