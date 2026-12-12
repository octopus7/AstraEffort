import {browserTest} from './browser.mjs'
import {readFile,writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
const tag=process.argv[2]||'dispatch-look'
const prior=JSON.parse(await readFile('checks/07-caboose.json','utf8')).loaded
await browserTest(async(page,{errors})=>{
  const key=k=>page.keyboard.press(k)
  const shot=name=>page.screenshot({path:'checks/'+tag+'-'+name+'.png'})
  const wait=t=>page.waitForTimeout(t)
  const stats=async()=>page.locator('#atlas').evaluate(d=>({size:[innerWidth,innerHeight],bounds:[d.clientWidth,d.clientHeight,d.scrollWidth,d.scrollHeight],text:d.innerText}))
  await page.addInitScript(f=>{
    if(!sessionStorage.getItem('plan')){
      localStorage.setItem('prairie-freight.game.v1',JSON.stringify({freight:f,sound:true}))
      sessionStorage.setItem('plan','1')
    }
  },prior)
  const report={start:new Date(),prior,items:[]}
  await page.reload();await page.waitForSelector('#loading',{state:'detached'});await wait(950);await shot('reference')
  await key('m');await wait(300);await shot('atlas')
  for(const [width,height] of [[1280,720],[844,390],[390,844],[320,568],[568,320],[360,640],[667,375],[640,360],[720,540],[768,650],[1024,600],[1024,768],[820,1180],[1280,720]]){
    await page.setViewportSize({width,height});await wait(150)
    await shot('atlas'+width+'x'+height)
    const item=await stats();report.items.push(item);console.log(width,item.bounds)
  }
  await page.locator('#stops button').nth(2).click();await wait(930);await shot('visit')
  await key('f');await wait(800);await key('Space');await wait(1920);await key('m');await wait(250);await shot('trip')
  await key('b');await key('Escape');await wait(150);await shot('back')
  await key('v')
  report.end=await page.evaluate(()=>JSON.parse(localStorage.getItem('prairie-freight.game.v1')).freight)
  assert.equal(report.end.amount,12)
  assert.equal(report.end.cash,6202)
  assert.equal(report.end.phase,'rolling')
  report.errors=errors
  await writeFile('checks/'+tag+'-atlas.json',JSON.stringify(report,null,2))
  for(const {size,bounds} of report.items)assert.deepEqual(bounds.slice(0,2),bounds.slice(2),size.join('×')+' map overflow')
})
