import {browserTest} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {readFile,writeFile} from 'node:fs/promises'
const tag=process.argv[2]||'night'
const start=JSON.parse(await readFile('checks/04-invest.json','utf8')).loaded
await browserTest(async(page,{requests,errors})=>{
  const key=k=>page.keyboard.press(k)
  const act=name=>page.waitForFunction(n=>document.querySelector('#action').textContent.startsWith(n),name,{timeout:20000})
  const shot=id=>page.screenshot({path:'checks/'+tag+'-'+id+'.png'})
  const text=id=>page.locator('#'+id).textContent()
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
  const wait=t=>page.waitForTimeout(t)
  const report={start:new Date(),trips:[]}
  await page.addInitScript(f=>{
    if(!sessionStorage.getItem('night')){
      localStorage.setItem('prairie-freight.game.v1',JSON.stringify({freight:f,sound:true}))
      sessionStorage.setItem('night','1')
    }
  },start)
  await page.reload();await act('Depart');await wait(1100)
  const time=await text('clock')
  assert.equal(time,'7:30 PM')
  await shot('farm')
  await key('r');await wait(1990);await shot('dusk')
  await key('m');await page.locator('#stops button').last().click();await wait(760)
  assert.equal(await text('clock'),time);assert.equal(await text('cash'),'$68')
  await key('f');await wait(600)
  await page.locator('[data-rate="4"]').click();await page.mouse.move(620,341)
  for(let i=0;i<4;i++){
    if(i){await key('Space');await act('Depart')}
    const before=await state()
    await key('Space');await act('En route')
    if(i===0){
      const info=await page.evaluate(()=>new Promise(resolve=>{
        const w=document.querySelector('#whistle'),btn=document.querySelector('#order')
        let warning,open,label
        function check(){
          if(!warning&&w.classList.contains('soon'))warning=performance.now()
          if(btn.classList.contains('call')){
            if(!open){open=performance.now();label=document.querySelector('#tip').textContent}
          }else if(open){resolve({label,activeMs:Math.round(performance.now()-open),warningMs:Math.round(open-warning)});return}
          requestAnimationFrame(check)
        }
        check()
      }))
      report.fourX=info
      console.log(info)
      assert(info.warningMs>800&&info.warningMs<1200)
      assert(Math.abs(parseFloat(info.label.split('·')[1])*1000-info.activeMs)<180)
    }
    if(i===1){
      await key('r');await act('Whistle');await key('b');await wait(480);await shot('crossing')
      await key('p');const held=await text('clock')
      await wait(420);assert.equal(await text('clock'),held)
      await key('p')
    }
    if(i===2){await key('f');await act('Whistle');await key('Space');await wait(710);await shot('moontrain')}
    await act('Unload &')
    const arrived=await state()
    assert.equal(arrived.cash,before.cash)
    const fare=Number((await text('fare')).slice(2))
    const arrival=await text('clock')
    await wait(540);await shot(['town','mine','works','dawn'][i])
    if(i===0){
      await key('r');await wait(1980);await shot('saloon')
      await page.reload();await act('Unload &')
      assert.equal(await text('clock'),arrival)
      assert.equal((await state()).miles,arrived.miles)
      await page.locator('[data-rate="4"]').click();await page.mouse.move(620,341)
    }
    await key('Space');await act('Load ')
    const paid=await state()
    assert.equal(paid.cash,before.cash+fare)
    assert.equal(paid.jobs,before.jobs+1)
    report.trips.push({time:arrival,station:paid.stop,cash:paid.cash,fare,jobs:paid.jobs,miles:paid.miles})
    console.log(report.trips.at(-1))
  }
  assert.equal(await text('clock'),'5:10 AM')
  assert(requests.every(url=>url.startsWith('http://127.0.0.1:')))
  report.end=new Date();report.errors=errors
  await writeFile('checks/'+tag+'-night.json',JSON.stringify(report,null,2))
})
