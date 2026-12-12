// Full-speed clock, no restored fixture. Use real controls for all five trips.
import {browserTest} from './browser.mjs'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
const tag=process.argv[2]||'check'
if(!/^[a-zA-Z0-9_-]+$/.test(tag))throw Error('Invalid output name')
const report={start:new Date(),legs:[]}
await browserTest(async(page,{requests,errors,loadedMs})=>{
  const key=k=>page.keyboard.press(k)
  const click=x=>page.locator(x).click()
  const wait=s=>page.waitForFunction(x=>document.querySelector('#action').textContent.startsWith(x),s,{timeout:40000})
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
  report.loadedMs=loadedMs
  report.renderer=await page.evaluate(()=>{
    const gl=document.querySelector('#world').getContext('webgl2')
    return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  })
  await wait('Load grain')
  let balance=240
  for(const [i,view] of ['follow','close','scenic','follow','express'].entries()){
    if(i===4){
      assert.equal(balance,908)
      await key('o')
      for(const id of ['express','wagon'])await click('[data-buy="'+id+'"]')
      await key('o')
      balance-=740
      const office=await state()
      assert.equal(office.upgrades,3);assert.equal(office.cash,balance)
      assert.equal(office.hops,2)
      await click('[data-rate="4"]')
    }
    await key('Space');await wait('Depart')
    const booked=await state()
    assert.equal(booked.cash,balance);assert.equal(booked.stop,i%4)
    assert.equal(booked.hops,i===4?2:1)
    if(i===3){
      await key('m');await key('c');await key('c');await key('Escape')
      const planned=await state()
      assert.equal(planned.plan,2);assert.equal(planned.hops,1)
      assert.equal(planned.miles,booked.miles);assert.equal(planned.amount,booked.amount)
    }
    if(view==='close'){
      await page.mouse.move(650,350)
      for(let k=0;k<9;k++){await page.mouse.wheel(0,-180);await page.waitForTimeout(45)}
    }else if(view==='scenic'){await key('r');await page.waitForSelector('#scenic.active')}
    else if(i>0){await key('f');await page.waitForSelector('#follow.active')}
    await page.waitForTimeout(960)
    await key('Space');await wait('En route')
    await page.evaluate(()=>{
      const log=window.tripFrames=[],action=document.querySelector('#action')
      function tick(t){
        log.push(t)
        if(!action.textContent.startsWith('Unload &'))requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    for(let j=0;j<booked.hops;j++){
      await wait('Whistle');await key('b')
      assert.equal((await state()).signals,(1<<(j+1))-1)
      await wait('En route')
    }
    await wait('Unload &')
    const arrival=await state()
    assert.equal(arrival.cash,balance);assert.equal(arrival.amount,booked.amount)
    assert.equal(arrival.phase,'arrived');assert(arrival.miles>booked.miles+220*booked.hops)
    const performance=await page.evaluate(()=>{
      const t=window.tripFrames,d=t.slice(1).map((v,i)=>v-t[i]).sort((a,b)=>a-b)
      const ms=t.at(-1)-t[0],r=x=>Math.round(x*100)/100
      return {ms:r(ms),frames:d.length,fps:r(d.length*1000/ms),p95:r(d[Math.floor(.95*d.length)]),
        p99:r(d[Math.floor(.99*d.length)]),max:r(d.at(-1)),over50:d.filter(u=>u>50).length}
    })
    const fare=booked.amount*[14,16,19,22,35][i],bonus=25*booked.hops
    await key('Space');await wait('Load ')
    balance+=fare+bonus
    const paid=await state()
    assert.equal(paid.cash,balance);assert.equal(paid.jobs,i+1);assert.equal(paid.amount,0)
    assert.equal(paid.stop,(i+booked.hops)%4)
    const leg={view,from:booked.stop,to:paid.stop,rate:i===4?4:1,units:booked.amount,fare,bonus,balance,...performance}
    console.log(leg);report.legs.push(leg)
  }
  await page.reload();await wait('Load coal')
  const final=await state()
  assert.equal(final.cash,balance);assert.equal(final.jobs,5);assert.equal(final.upgrades,3)
  assert.equal(final.amount,0);assert.equal(final.stop,2)
  report.saved={cash:final.cash,jobs:final.jobs,upgrades:final.upgrades,stop:final.stop,amount:final.amount}
  report.end=new Date();report.errors=errors
  assert(requests.every(x=>x.startsWith('http://127.0.0.1:')))
  assert.deepEqual(errors,[])
  await writeFile('checks/'+tag+'-circuit.json',JSON.stringify(report,null,2),{flag:'wx'})
})
