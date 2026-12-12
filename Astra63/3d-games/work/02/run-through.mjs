// End-to-end check using browser inputs, the rendered UI and a stepped clock.
// It doesn't require any test hooks in the production game.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out='evidence/'+(process.argv[2]||'campaign')
mkdirSync(out,{recursive:true})
const {page,close,browser,errors}=await open()
const log=[browser.version(),new Date().toISOString()]
const lean=process.argv.includes('--lean')
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  async function advance(n,dt=65){for(let j=0;j<n;j++)await page.clock.fastForward(dt)}
  await page.locator('#start').click()
  await advance(2,17)
  await page.mouse.move(665,348)
  await advance(14)
  await page.mouse.down()
  await advance(6)
  await page.mouse.up()
  await page.keyboard.press('r')
  await advance(3)
  if(!lean)await page.screenshot({path:out+'/manual.png'})
  await page.keyboard.press('Escape')
  await page.locator('[data-go=retry]').click()
  await advance(2,17)
  let idleSteps=0
  while(idleSteps<480 && await page.locator('.playing').count()){
    await advance(10)
    idleSteps+=10
  }
  assert.equal((await page.locator('h2').innerText({timeout:2500})).toLowerCase(),'marine down')
  log.push('Defeat confirmed after at most '+(idleSteps*.065).toFixed(2)+'s of idle time')
  await page.locator('[data-go=retry]').click()
  for(let i=0;i<5;i++){
    await advance(2,17)
    assert(await page.locator('.playing').count())
    await page.keyboard.down('f')
    for(let n=0;n<45;n++){
      const key=n%2?'d':'a'
      await page.keyboard.down(key)
      if(n%6===1)await page.keyboard.press('e')
      const guided=process.argv[3]==='guided',timed=process.argv[3]==='timed'
      if(timed&&i===3&&(n===10||n===13)){
        const steps=n===10?8:7
        await advance(steps)
        if(!lean)await page.screenshot({path:out+'/approach-'+n+'.png'})
        await page.keyboard.press('Space')
        log.push('Hiveworld dash at frame '+(21*n+steps))
        await advance(21-steps)
        if(!lean)await page.screenshot({path:out+'/exit-'+n+'.png'})
      }else if(guided&&i===3&&n===10){
        await advance(4)
        await page.keyboard.up(key)
        if(!lean)await page.screenshot({path:out+'/brake.png'})
        log.push('Released A at frame 214 after the volley warning')
        await advance(17)
      }else if((guided||process.argv[3]==='dodge')&&i===3&&n===12){
        await advance(4)
        await page.keyboard.press('Space')
        log.push('One lateral dash on Hiveworld at frame 256')
        await advance(17)
      }else await advance(21)
      await page.keyboard.up(key)
      if(!await page.locator('.playing').count())break
      if(!lean&&(i===3&&n===9||i===4&&n===17))await page.screenshot({path:out+'/boss'+i+'.png'})
    }
    await page.keyboard.up('f')
    const header=await page.locator('h2').innerText({timeout:2500})
    const info=(await page.locator('.stats').innerText()).replaceAll('\n',' ')
    console.log(i+1,header,info)
    log.push([i+1,header,info].join(' '))
    assert.equal(header.toLowerCase(),i===4?'haven saved':'mission clear')
    if(i<4)await page.locator('[data-go=next]').click()
  }
  if(!lean)await page.screenshot({path:out+'/won.png'})
  await page.locator('[data-go=replay]').click()
  await advance(4)
  assert(await page.locator('.playing').count())
  await page.keyboard.press('p')
  assert((await page.locator('.kicker').innerText()).includes('EARTH'))
  assert.deepEqual(errors,[])
  log.push('New Campaign and pause on Earth confirmed. No browser errors.')
}finally{
  writeFileSync(out+'/log.txt',log.join('\n')+'\n')
  await close()
}
