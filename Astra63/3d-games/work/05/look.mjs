import { browserTest } from './browser.mjs'
await browserTest(async (page)=>{
  const capture=async name=>{
    await page.waitForTimeout(1400)
    await page.screenshot({path:'checks/'+name+'.png'})
    console.log(name,await page.locator('#yard').innerText())
  }
  await capture('farm')
  for(const name of process.argv.slice(2)) {
    if(name.startsWith('s:'))await page.setViewportSize({width:Number(name.split(':')[1]),height:Number(name.split(':')[2])})
    else await page.keyboard.press(name)
    await capture(name.replaceAll(':','-'))
  }
})
