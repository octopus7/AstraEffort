// Use known score fixtures, exercise the rendered buttons through the touch API.
import {open} from './browser.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const dir='evidence/'+process.argv[2]
mkdirSync(dir)
const {page:host,browser,close}=await open()
const errors=[],checks=[],faults=[],files=[]
const store='xeno-siege-02-v1',url=host.url()
const preset={best:[5500,7550,9600,8000,14450],record:45100,mute:true,checkpoint:[5500,7550,9600]}
async function seeded(data,width=1280,height=720,touch=true){
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[{name:store,value:typeof data==='string'?data:JSON.stringify(data)}]}]}})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>Object.defineProperty(navigator.connection,'saveData',{get:()=>true}))
  page.on('request',r=>files.push(r.url().split('/').at(-1)))
  files.length=0
  await page.goto(url)
  await page.evaluate(()=>document.fonts.ready)
  return page
}
try{
  for(const [width,height] of [[320,568],[390,844],[360,800],[568,320],[844,390],[480,320],[768,1024],[1280,720]]){
    const page=await seeded(preset,width,height)
    const snap=id=>page.screenshot({path:dir+'/'+id+'-'+width+'.png'})
    const tap=id=>page.locator(id).tap({timeout:3500})
    const read=id=>page.locator(id).innerText({timeout:3000})
    const buttons=await page.locator('#primary button:visible').allInnerTexts()
    assert.match(buttons[0],/04 \/ HIVEWORLD.*22,650 PTS/)
    assert.equal(buttons.length,4)
    assert(!files.some(f=>f==='game.js'||/map\d/.test(f)))
    const layout=await page.evaluate(()=>{
      const rect=sel=>document.querySelector(sel).getBoundingClientRect()
      return {top:rect('h1').top,bottomGap:innerHeight-rect('#primary').bottom,
        iconGap:rect('#start small').left-rect('#start svg').right,
        toolsGap:Math.max(rect('#tools').left-rect('h1').right,rect('h1').top-rect('#tools').bottom),
        smallest:Math.min(...[...document.querySelectorAll('nav button')].map(e=>e.offsetHeight)),
        font:getComputedStyle(document.querySelector('#replay')).fontSize}
    })
    const item={width,height,layout,requestsBeforeTouch:files.slice()}
    checks.push(item)
    await snap('home')
    await tap('#replay')
    assert.match(await read('h2'),/NEW CAMPAIGN/)
    assert.match(await read('.tally b'),/22,650/)
    await page.evaluate(()=>Promise.all([...document.querySelectorAll('.journey img')].map(i=>i.decode())))
    await snap('confirm')
    item.confirm=await page.locator('.confirm').boundingBox()
    await tap('[data-go=home]')
    assert.equal(await read('#start'),buttons[0])
    await tap('#start')
    await page.waitForSelector('.playing',{timeout:7500})
    await page.locator('#fire').tap()
    await page.waitForTimeout(360)
    await snap('mission')
    await tap('#pausegame')
    item.title=await read('.kicker')
    item.total=await read('.bank b')
    assert.match(item.title,/HIVEWORLD/)
    assert.equal(item.total,'22,650')
    assert.equal(files.filter(f=>f==='game.js').length,1)
    console.log(item)
    await page.close()
  }
  for(const data of ['{invalid','null','[]',{...preset,checkpoint:undefined},...[[0],[-200],['5500'],[5550],[5500,7501],[5500,null],{},'Earth',[],[5500,7550,9600,8000,14450]].map(checkpoint=>({...preset,checkpoint}))]){
    const page=await seeded(data,1280,720,false)
    const initial=await page.locator('nav button:visible').allInnerTexts()
    assert.equal(initial.length,3)
    assert.equal(initial[0],'START CAMPAIGN')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    assert.equal(await page.evaluate(()=>document.activeElement.id),'missions')
    await page.keyboard.press('Enter')
    if(data.record)assert.match(await page.locator('.kicker').innerText(),/45,100/)
    faults.push({input:data,initial})
    await page.close()
  }
  for(const test of checks){
    const {confirm:b,width:w,height:h,layout:l}=test
    assert(l.top>=0&&l.bottomGap>=0&&l.toolsGap>=0&&l.iconGap>=2,'Home menu '+w+' '+JSON.stringify(l))
    assert(b.x>=0&&b.y>=0&&b.x+b.width<=w+1&&b.y+b.height<=h+1,'Confirmation '+w+' '+JSON.stringify(b))
  }
  assert.deepEqual(errors,[])
  console.log('Passed',checks.length,'touch sizes,',faults.length,'legacy / unreadable profiles')
}finally{
  writeFileSync(dir+'/report.json',JSON.stringify({browser:browser.version(),checks,faults,errors},null,2)+'\n')
  await close()
}
