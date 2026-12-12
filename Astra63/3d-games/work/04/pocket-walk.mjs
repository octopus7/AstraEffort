import {openGame} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const root='survey/'+process.argv[2]
await mkdir(root)
const {page,errors,close}=await openGame(true,{preview:process.argv.includes('--preview')})
const frames=[]
const cdp=await page.context().newCDPSession(page)
const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
async function take(id){
  await page.waitForTimeout(180)
  const st=await page.evaluate(()=>{
    const {p,travel,playing,audio}=walkTest
    const boxes={}
    for(const e of document.querySelectorAll('button,#tips,#identity,#mobile,#buttons,#joy'))if(getComputedStyle(e).visibility==='visible'&&e.clientHeight){
      const {x,y,width,height}=e.getBoundingClientRect()
      boxes[e.id]=[x,y,width,height]
    }
    return {p,travel,steps:audio.count,playing,muted:audio.muted,filter:audio.roof?.frequency.value,w:innerWidth,h:innerHeight,boxes,scroll:[document.body.scrollWidth,document.body.scrollHeight]}
  })
  frames.push({id,...st})
  await page.screenshot({path:root+'/'+id+'.png'})
  console.log(id,st.w,st.h,st.p.x.toFixed(2),st.p.z.toFixed(2),st.p.yaw.toFixed(3),st.travel.toFixed(2),st.muted,st.filter)
}
const turn=async angle=>{
  const x=await page.evaluate(()=>walkTest.p.yaw)
  const span=(x-angle)/.0055,u=span<0?363:216,n=Math.ceil(Math.abs(span)/291)
  for(let j=0;j<n;j++){
    await send('touchStart',{id:2,x:u,y:464})
    await send('touchMove',{id:2,x:u+span/n,y:464})
    await send('touchEnd')
  }
}
async function go(check){
  await send('touchStart',{x:99,y:665,id:1})
  await send('touchMove',{x:99,y:581,id:1})
  await page.waitForFunction(check,null,{timeout:13400})
  await send('touchEnd')
}
try{
  for(const [width,height] of [[320,568],[568,320],[390,844]]){
    await page.setViewportSize({width,height})
    await take('entry'+width)
  }
  await page.locator('#start').tap()
  await take('start')
  await go(()=>walkTest.p.z< -3.84)
  await turn(Math.PI/2)
  await go(()=>walkTest.p.x< -10.49)
  await take('flower')
  await go(()=>walkTest.p.x< -21.09)
  await take('street')
  await go(()=>walkTest.p.x< -28.63)
  await take('tank')
  await page.locator('#sound').tap()
  await page.locator('#pause').tap()
  await take('pause')
  await page.locator('#start').tap()
  await take('resume')
  await page.locator('#pause').tap()
  await page.reload()
  await page.waitForFunction(()=>window.walkTest?.frame>=2)
  await take('reload')
  if(process.argv.includes('--verify')){
    const last=()=>frames.at(-1)
    const check=()=>{
      const {boxes,w,h}=last(),b=boxes
      for(const name of ['identity','mobile','home','start','sound']){
        const [x,y,width,height]=b[name]
        assert(x>=0&&y>=0&&x+width<=w+.1&&y+height<=h+.1,name+' must fit '+w+'x'+h)
      }
      assert(b.home[3]>=44&&b.start[3]>=44)
      assert(Math.max(b.start[1]+b.start[3],b.home[1]+b.home[3])<b.mobile[1])
    }
    const prior=frames.find(x=>x.id==='tank')
    assert(last().muted&&!last().playing)
    for(const key of ['x','z','yaw','pitch'])assert(Math.abs(prior.p[key]-last().p[key])<.0001)
    assert(await page.evaluate(()=>!walkTest.audio.ctx))
    for(const [width,height] of [[320,568],[568,320],[667,375],[360,640],[390,844]]){
      await page.setViewportSize({width,height})
      await take('return'+width)
      check()
    }
    await page.locator('#start').tap()
    await page.evaluate(()=>{
      const a=walkTest.audio
      window.level=a.ctx.createAnalyser()
      a.master.connect(level)
    })
    const measure=()=>page.evaluate(()=>{
      const buf=new Float32Array(level.fftSize)
      level.getFloatTimeDomainData(buf)
      return Math.sqrt(buf.reduce((s,x)=>s+x*x,0)/buf.length)
    })
    await page.waitForTimeout(540)
    await take('continue')
    last().rms=await measure()
    assert(last().rms<1e-5&&last().playing&&last().muted)
    await page.locator('#sound').tap()
    await page.waitForTimeout(410)
    await take('enabled')
    last().rms=await measure()
    assert(last().rms>.0001&&!last().muted)
    await send('touchStart',{x:99,y:664,id:1})
    await send('touchMove',{x:99,y:725,id:1})
    await page.waitForFunction(()=>walkTest.travel>.942)
    await send('touchEnd')
    await take('continuedWalk')
    assert(last().steps>0)
    await page.locator('#pause').tap()
    await page.locator('#home').tap()
    await take('home')
    assert(last().playing&&last().p.z===16.07&&last().p.x===-.34)
    await page.reload()
    await page.waitForFunction(()=>window.walkTest?.frame>=2)
    await take('atStart')
    assert(!last().boxes.home&&!last().muted)
  }
  assert.deepEqual(errors,[])
}finally{
  await writeFile(root+'/play.json',JSON.stringify({frames,errors},null,2))
  await close()
}
