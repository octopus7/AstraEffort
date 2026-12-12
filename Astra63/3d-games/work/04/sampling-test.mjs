// Exercise the two anti-aliasing paths with the public build. Temporarily skip animation callbacks
// to simulate sustained slow display updates. This is a state-transition test, not a GPU benchmark.
import {openGame} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const root='survey/'+process.argv[2]
await mkdir(root)
const results={}
async function tryDisplay(mobile){
  const {page,errors,close}=await openGame(mobile)
  const data=mobile?results.touch={}:results.desktop={}
  const s=await page.context().newCDPSession(page)
  async function sample(name){
    data[name]=await page.evaluate(()=>{
      const {audio,samples,frame,travel,playing}=walkTest,vol=new Float32Array(4096)
      meter.getFloatTimeDomainData(vol)
      const rms=Math.sqrt(vol.reduce((s,x)=>s+x*x,0)/vol.length)
      const c=document.getElementById('view'),g=c.getContext('webgl2')
      return {frame,samples,width:c.width,height:c.height,dpr:devicePixelRatio,rms,steps:audio.count,playing,travel,error:g.getError()}
    })
    console.log(name,data[name])
    assert.equal(data[name].error,0)
    assert(data[name].playing)
    // Playwright's screenshot helper resets an overridden viewport. Capture the active surface directly.
    const shot=Buffer.from((await s.send('Page.captureScreenshot',{format:'png',fromSurface:true})).data,'base64')
    data[name].png=[shot.readUInt32BE(16),shot.readUInt32BE(20)]
    await writeFile(root+'/'+name+'.png',shot,{flag:'wx'})
  }
  try{
    if(mobile)await page.locator('#start').tap()
    else await page.click('#start')
    await page.evaluate(()=>{
      const a=walkTest.audio,m=window.meter=a.ctx.createAnalyser()
      m.fftSize=4096
      a.master.connect(m)
    })
    await page.waitForTimeout(500)
    if(mobile){
      await sample('portrait')
      assert.equal(data.portrait.samples,2)
      const display=(width,height,deviceScaleFactor)=>s.send('Emulation.setDeviceMetricsOverride',{width,height,mobile:true,deviceScaleFactor})
      await display(844,390,3)
      await page.waitForTimeout(570)
      await sample('dense')
      assert.equal(data.dense.samples,0)
      assert(data.dense.width*data.dense.height<=1950000)
      await display(390,844,2)
      await page.waitForTimeout(460)
      await sample('restored')
      assert.equal(data.restored.samples,2)
      assert.deepEqual(data.dense.png,[2532,1170])
      assert.deepEqual(data.restored.png,[780,1688])
      assert.equal(data.restored.width,780)
      const touch=(type,points)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:points})
      await touch('touchStart',[{x:95,y:580,id:1}])
      await touch('touchMove',[{x:95,y:501,id:1}])
      await page.waitForTimeout(860)
      await touch('touchEnd',[])
      await sample('return')
      assert(data.return.steps>0&&data.return.rms>.0001)
    }else{
      await sample('normal')
      assert.equal(data.normal.samples,4)
      await page.evaluate(()=>{
        const raf=window.realFrame=window.requestAnimationFrame.bind(window)
        window.requestAnimationFrame=fn=>raf(()=>raf(()=>raf(fn)))
      })
      await page.keyboard.down('w')
      await page.waitForTimeout(654)
      await sample('brief')
      assert.equal(data.brief.samples,4)
      await page.waitForFunction(()=>walkTest.samples===0,null,{timeout:5600})
      await page.evaluate(()=>window.requestAnimationFrame=window.realFrame)
      await page.waitForTimeout(306)
      await page.keyboard.up('w')
      await sample('fallback')
      assert.equal(data.fallback.samples,0)
      assert(data.fallback.travel>3.7&&data.fallback.steps>3&&data.fallback.rms>.0001)
      await page.keyboard.press('m')
      await page.waitForTimeout(710)
      await sample('mute')
      assert(data.mute.rms<1e-5)
      await page.keyboard.press('m')
      await page.waitForTimeout(340)
      await sample('sound')
      assert(data.sound.rms>.0001&&data.sound.samples===0)
    }
    data.errors=errors
    assert.deepEqual(errors,[])
  }finally{await close()}
}
await tryDisplay(false)
await tryDisplay(true)
await writeFile(root+'/results.json',JSON.stringify(results,null,2)+'\n',{flag:'wx'})

