import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {writeFile} from 'node:fs/promises'
import {server} from './server.mjs'
import {windRoute} from './wind-route.mjs'

const web=server().listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const url='http://127.0.0.1:'+web.address().port+'/games/03/'
const folder='.cache/evidence/'
const proof={browser:browser.version(),input:'Same timed key inputs at each viewport',cases:[],errors:[]}
const steps=windRoute().slice(0,53)
try{
  for(const [width,height] of [[320,568],[360,740],[390,844],[412,915],[568,320],[740,360],[844,390],[768,1024],[1280,720]]){
    const mobile=width<1000
    const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    p.on('pageerror',e=>proof.errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')proof.errors.push(m.text())})
    await p.addInitScript(()=>{
      let q=[],t=0
      window.requestAnimationFrame=f=>q.push(f)
      window.advance=()=>{t=t?t+60:performance.now();const list=q;q=[];for(const f of list)f(t)}
    })
    const tick=()=>p.evaluate(()=>window.advance())
    for(const mode of ['release','reverse']){
      await p.goto(url);await tick()
      if(mode==='reverse'){
        await p.locator('#newGame').click()
        await p.locator('#reset0').click()
        await p.locator('#resume').click()
      }else await p.keyboard.press('Enter')
      const test={width,height,mode,samples:[]}
      proof.cases.push(test)
      let prev=[]
      for(const [i,step] of steps.entries()){
        const keys=i<34?step.keys:i<39?['a']:mode==='reverse'&&i<46?['d']:[]
        for(const k of prev)if(!keys.includes(k))await p.keyboard.up(k)
        for(const k of keys)if(!prev.includes(k))await p.keyboard.down(k)
        prev=keys
        await tick()
        if([31,33,38,42,45,46].includes(i)){
          const check=await p.evaluate(()=>{
            const hint=document.querySelector('#hint'),event=document.querySelector('#event')
            const el=hint.hidden?event:hint
            const b=el.getBoundingClientRect()
            const overlaps=['#pad','#up','#stats','nav'].some(sel=>{
              const r=document.querySelector(sel).getBoundingClientRect()
              return r.width>0&&b.top<r.bottom&&b.bottom>r.top&&b.left<r.right&&b.right>r.left
            })
            const quest=document.querySelector('#quest').getBoundingClientRect()
            const stats=document.querySelector('#stats').getBoundingClientRect()
            const nav=document.querySelector('nav').getBoundingClientRect()
            const clear=quest.bottom===0||quest.top>stats.bottom||quest.left>stats.right&&quest.right<nav.left
            return {text:el.hidden?'':el.innerText,aligned:hint.classList.contains('aligned'),caught:!event.hidden&&event.classList.contains('caught'),
              fits:b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight&&!overlaps&&clear}
          })
          test.samples.push({i,...check})
          if([38,45,46].includes(i))await p.screenshot({path:folder+'line-'+width+'-'+mode+'-'+i+'.png'})
        }
      }
      await p.locator('#mapBtn').click();await tick()
      test.total=await p.locator('#ringTotal').innerText()
      assert.equal(test.total,mode==='release'?'1 / 8':'0 / 8')
      assert.ok(test.samples.find(q=>q.i===38).aligned)
      assert.equal(test.samples.find(q=>q.i===45).aligned,mode==='release')
      assert.equal(test.samples.find(q=>q.i===46).caught,mode==='release')
    }
    await p.close()
  }
  const bad=proof.cases.flatMap(r=>r.samples.filter(s=>!s.fits).map(s=>[r.width,r.mode,s]))
  console.log(proof.cases.map(q=>[q.width,q.mode,q.total]),bad,proof.errors)
  assert.deepEqual(proof.errors,[])
  assert.deepEqual(bad,[])
}finally{
  await writeFile(folder+'wing-check.json',JSON.stringify(proof,null,2))
  await browser.close();web.close()
}
