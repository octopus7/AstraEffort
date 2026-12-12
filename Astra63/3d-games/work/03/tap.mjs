import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
import {server} from './server.mjs'
const before=process.argv.includes('--before'),folder='.cache/evidence/'
const web=server().listen(0,'127.0.0.1'),browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const proof={browser:browser.version(),actions:[],errors:[]}
try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const url='http://127.0.0.1:'+web.address().port+'/games/03/'
  await mkdir(folder,{recursive:true})
  const dev=await page.context().newCDPSession(page)
  const send=(type,x=0,y=0)=>dev.send('Input.dispatchTouchEvent',{type,touchPoints:/End|Cancel/.test(type)?[]:[{id:1,x,y}]})
  page.on('pageerror',e=>proof.errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')proof.errors.push(m.text())})
  await page.goto(url)
  await page.locator('#play').tap()
  await page.locator('#hud').waitFor({state:'visible'})
  const center=async selector=>{
    const r=await page.locator(selector).boundingBox()
    return [r.x+r.width*.5,r.y+r.height*.5]
  }
  const [x,y]=await center('#pad'),[mx,my]=await center('#mapBtn')
  await page.evaluate(()=>{
    window.taps=[]
    for(const type of ['pointerdown','pointerup','pointercancel','touchend','click'])
      document.addEventListener(type,e=>{if(e.target.closest('#mapBtn'))window.taps.push(type)},true)
  })
  const reset=()=>page.evaluate(()=>{window.taps=[]})
  async function run(label,dx=0,cancel=false){
    await reset()
    if(label!=='drag'&&label!=='cancel'){
      await send('touchStart',x,y)
      await send('touchMove',x+dx,y)
      await send('touchEnd')
    }
    await send('touchStart',mx,my)
    if(label==='drag')await send('touchMove',mx+72,my+11)
    await send(cancel?'touchCancel':'touchEnd')
    await page.waitForTimeout(90)
    const visible=await page.locator('#atlas').isVisible()
    proof.actions.push({label,visible,events:await page.evaluate(()=>window.taps)})
    if(proof.actions.length===1)await page.screenshot({path:folder+(before?'old-':'')+'tap.png'})
    if(visible)await page.keyboard.press('Escape')
  }
  for(let i=0;i<6;i++)await run('flick-'+i,i%2?38:-38)
  await run('drag')
  await run('cancel',0,true)
  await writeFile(folder+(before?'old-':'')+'tap.json',JSON.stringify(proof,null,2)+'\n')
  console.log(proof.actions)
  if(!before)for(const a of proof.actions)assert.equal(a.visible,a.label.startsWith('flick'))
  assert.deepEqual(proof.errors,[])
}finally{await browser.close();web.close()}
