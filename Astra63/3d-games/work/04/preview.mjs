import {openGame} from './browser.mjs'
const {page,close}=await openGame(process.argv.includes('mobile'))
try{
  await page.screenshot({path:'menu.png'})
  await page.click('#start')
  await page.waitForTimeout(600)
  await page.screenshot({path:'play.png'})
  console.log(await page.evaluate(()=>[walkTest.frame,walkTest.audio.ctx?.state,walkTest.p,walkTest.audio.zones.length,!!document.pointerLockElement]))
}finally{await close()}
