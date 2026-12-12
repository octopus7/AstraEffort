import assert from 'node:assert/strict'
import {route} from './route.mjs'
import {islands} from './src/game.js'

// Come to the closed doors with each possible incomplete set of crystals.
// All state is earned in play, including on touch-only sessions.
export async function verifySeal({page,mask,log,touch,send,input,tick,center,snap,before}){
  const {steps}=route(false,false,false,true,1,mask)
  for(const step of steps){
    await input(step.buttons)
    await tick()
  }
  await input([])
  const read=()=>page.evaluate(()=>{
    const $=q=>document.querySelector(q)
    const txt=q=>$(q)?.offsetWidth?$(q).innerText:''
    const buttons=[...document.querySelectorAll('#choices button')].filter(b=>b.offsetWidth)
    const selectors=['nav','#stats','#event','#saveNote','#hint','#quest','#up','#pad','#marker']
    const others=selectors.map($)
    const selected=buttons.concat([$('#quest')])
    const issues=[]
    for(const node of selected){
      const r=node.getBoundingClientRect()
      if(!r.width)continue
      if(r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||node.scrollWidth>node.clientWidth+1)issues.push('clipped '+node.innerText)
      for(const peer of [...buttons,...others]){
        if(peer===node)continue
        const p=peer.getBoundingClientRect()
        if(p.width&&p.left<r.right&&p.right>r.left&&p.bottom>r.top&&p.top<r.bottom)issues.push('overlap '+node.innerText+' '+peer.id)
      }
      if(buttons.includes(node)&&!node.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))issues.push('covered '+node.innerText)
    }
    return {event:txt('#event'),quest:txt('#quest'),hint:txt('#hint'),marker:txt('#marker'),gems:$('#count').textContent,
      choices:buttons.map(b=>({id:+b.dataset.id,text:b.innerText})),issues,win:!$('#cover').hidden}
  })
  const first=await read(),run={mask,first}
  log.runs.push(run)
  await snap('door')
  const missing=[2,1,3].filter(i=>!(mask&(1<<i-1)))
  assert.equal(first.gems,(3-missing.length)+' / 3')
  assert.ok(!first.win)
  await tick(40)
  run.later=await read()
  if(!before){
    for(const state of [first,run.later]){
      assert.deepEqual(state.choices.map(c=>c.id),missing,JSON.stringify(state))
      for(const c of state.choices){
        assert.ok(c.text.includes(islands[c.id].name))
        assert.ok(c.text.includes(islands[c.id].crystal))
      }
      assert.deepEqual(state.issues,[])
      assert.match(state.quest,/locked/i)
    }
    if(mask===0&&(!touch||log.width===390)){
      log.sizes=[]
      for(const [width,height] of touch?[[375,667],[360,740],[412,915],[480,320],[552,320],[667,375],[740,360],[768,1024],[820,1180],[1024,768]]:[[1024,768],[1161,900],[1280,1024],[1440,900],[1920,1080]]){
        await page.setViewportSize({width,height})
        await tick(2)
        const {issues}=await read()
        log.sizes.push({width,height,issues})
        if(issues.length||[480,768,820,1161].includes(width))await snap('size-'+width)
      }
      await page.setViewportSize({width:log.width,height:log.height})
      await tick(3)
    }
    // Exercise alternatives to the nearest pad, not just the first button.
    const n=touch?(log.width===320?0:log.width===844?Math.min(missing.length-1,1):missing.length-1):mask<2?missing.length-1:0
    const chosen=missing[n]
    run.chosen=islands[chosen].name
    run.crystal=islands[chosen].crystal
    const option=page.locator('#choices [data-id="'+chosen+'"]')
    if(touch){run.method='tap';await option.tap()}
    else if(mask===3){run.method='F';await page.keyboard.press('f')}
    else if(mask===6){run.method='click';await option.click()}
    else {run.method='key '+(n+1);await page.keyboard.press(String(n+1))}
    await tick(18)
    run.faced=await read()
    await snap('route')
    assert.equal(run.faced.choices.length,0)
    assert.deepEqual(run.faced.issues,[])
    assert.ok(run.faced.marker.includes(run.chosen),JSON.stringify(run.faced))
    assert.ok(!run.faced.win)
  }
  if(touch)await send('Start',await center('#marker'))
  else await page.keyboard.down('f')
  const next=async flying=>page.evaluate(flying=>{
    for(let j=0;j<65;j++){
      if(document.querySelector('#quest').classList.contains('flying')===flying)return j
      window.step()
    }
    return -1
  },flying)
  run.walk=await next(true)
  if(touch)await send('End')
  else await page.keyboard.up('f')
  if(run.walk>=0){
    run.landed=await page.locator('#quest').textContent()
    run.fly=await next(false)
    assert.ok(run.fly>0)
    await tick(3)
    run.arrival=await read()
  }
  if(!before){
    assert.ok(run.walk>0,JSON.stringify(run))
    assert.equal(run.landed,run.chosen)
    assert.match(run.arrival.quest,new RegExp(run.crystal+' Crystal'))
    assert.equal(run.arrival.gems,first.gems)
    assert.deepEqual(run.arrival.issues,[])
  }
}
