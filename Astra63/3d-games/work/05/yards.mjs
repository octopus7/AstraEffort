import {browserTest} from './browser.mjs'
import {readFile,writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
const prior=JSON.parse(await readFile('checks/07-caboose.json','utf8')).loaded
const tag=process.argv[2]||'yard'
await browserTest(async(page,{errors,requests})=>{
  const key=k=>page.keyboard.press(k)
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
  const pace=async n=>{await page.locator('[data-rate="'+n+'"]').click();await page.mouse.move(633,334)}
  const shot=name=>page.screenshot({path:'checks/'+tag+'-'+name+'.png'})
  const act=prefix=>page.waitForFunction(p=>document.querySelector('#action').textContent.startsWith(p),prefix,{timeout:18000})
  const wait=t=>page.waitForTimeout(t)
  const where=p=>page.waitForFunction(target=>parseFloat(document.querySelector('#progress').style.transform.slice(7))>=target,p,{timeout:12000})
  const report={start:new Date(),prior,legs:[]}
  await page.addInitScript(f=>{
    if(!sessionStorage.getItem('yards')){
      localStorage.setItem('prairie-freight.game.v1',JSON.stringify({freight:f,sound:true}))
      sessionStorage.setItem('yards','1')
    }
  },prior)
  await page.reload();await act('Depart');await wait(950);await shot('farm')
  for(let i=0;i<4;i++){
    if(i){
      await key('Space');await act('Loading');await wait(410);await shot('loading'+i)
      await act('Depart')
    }
    const batch=await state()
    await key('t');await pace(2);await wait(1010)
    await key('Space');await act('En route')
    const samples=[[.22,.318,.54,.64,.87],[.31,.56,.65,.72,.84],[.27,.55,.74],[.18,.49,.79]][i]
    for(const fraction of samples){
      await where(fraction);await shot('track'+i+'-'+Math.round(fraction*100))
    }
    await act('Unload &');await wait(320);await shot('stop'+i)
    const arrival=await state()
    assert.equal(arrival.cash,batch.cash);assert.equal(arrival.amount,batch.amount)
    const fare=Number((await page.locator('#fare').textContent()).slice(2))
    await key('f');await pace(1);await wait(800)
    await shot('before'+i);await key('Space');await act('Unloading');await wait(450);await shot('unload'+i)
    await act('Load ');await wait(330);await shot('after'+i)
    const paid=await state()
    assert.equal(paid.cash,arrival.cash+fare);assert.equal(paid.jobs,batch.jobs+1)
    assert.equal(paid.stop,(i+1)%4);assert.equal(paid.caboose,1)
    const leg={from:i,amount:batch.amount,fare,cash:paid.cash,jobs:paid.jobs,stock:paid.stock,orders:paid.want}
    console.log(JSON.stringify(leg));report.legs.push(leg)
  }
  report.end=new Date();report.errors=errors
  assert(requests.every(url=>url.startsWith('http://127.0.0.1:')))
  await writeFile('checks/'+tag+'-yards.json',JSON.stringify(report,null,2))
})
