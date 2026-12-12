import {chromium} from 'playwright-core'
import {server} from './server.mjs'
import {mkdir} from 'node:fs/promises'
const web=server().listen(0,'127.0.0.1')
await mkdir('.cache',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--enable-unsafe-swiftshader']})
try {
  const page=await browser.newPage({viewport:{width:Number(process.argv[2]||1280),height:Number(process.argv[3]||720)}})
  page.on('pageerror',e=>console.log(e))
  page.on('console',m=>console.log(m.type(),m.text()))
  await page.goto('http://127.0.0.1:'+web.address().port+'/games/03/')
  await page.waitForTimeout(300)
  await page.screenshot({path:'.cache/start.png'})
  await page.getByRole('button',{name:'Play',exact:true}).click({timeout:5000})
  await page.waitForTimeout(300)
  await page.screenshot({path:'.cache/play.png'})
}finally {await browser.close();web.close()}
