// Walk the portrait player to Viridia's right edge with the virtual stick.
// Observe the unobstructed pixels of the WebGL scene before HUD drawing.
import {open} from './browser.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const [version]=process.argv.slice(2),out='evidence/'+version+'-edge'
mkdirSync(out)
const {page,browser,close,errors}=await open({width:390,height:844,touch:true})
const report={browser:browser.version(),errors,frames:[]}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp});await page.clock.pauseAt(new Date(+stamp+1000))
  await page.evaluate(()=>{
    const c=document.querySelector('#overlay').getContext('2d'),clear=c.clearRect,txt=c.fillText
    const w=document.querySelector('#world'),layer=document.createElement('canvas')
    layer.width=78;layer.height=169
    const pixels=layer.getContext('2d',{willReadFrequently:true})
    c.clearRect=function(...args){
      window.tags=[]
      pixels.drawImage(w,0,0,78,169)
      const data=pixels.getImageData(8,58,62,83).data
      let green=0
      for(let j=0;j<data.length;j+=4)if(data[j+1]>data[j]*1.4&&data[j+1]>data[j+2]*1.2)green++
      window.green=green
      return clear.apply(this,args)
    }
    c.fillText=function(...a){window.tags.push(String(a[0]));return txt.apply(this,a)}
  })
  const session=await page.context().newCDPSession(page)
  const send=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  const button=async(id,x=0,y=0)=>{
    const b=await page.locator('#'+id).boundingBox()
    return {x:b.x+b.width*(.5+x),y:b.y+b.height*(.5+y),id:1}
  }
  await page.locator('#missions').tap();await page.locator('.mission').nth(2).tap()
  await page.clock.fastForward(17);await page.clock.fastForward(17)
  await send('touchStart',await button('stick',.4,0))
  let peak=0
  for(let i=0;i<93;i++){
    if(i===21)await send('touchMove',await button('stick',0,-.4))
    if(i===26)await send('touchEnd')
    if(i===60)await send('touchStart',await button('fire'))
    await page.clock.fastForward(65)
    const r=await page.evaluate(()=>({hp:+tags[tags.indexOf('/ 100')-1],green,kills:tags.find(x=>x.includes(' / 17'))}))
    report.frames.push({i,...r})
    if(i<22)continue
    if(r.green>peak||[30,36,42,45,50,55,60,65,72,86].includes(i))await page.screenshot({path:out+'/'+i+'.png'})
    if(r.green>peak){peak=r.green;report.peak=i}
  }
  await send('touchEnd')
  console.log(version,'peak green samples in central view',peak,'of 5146 at frame',report.peak,report.frames.at(-1))
  assert(await page.locator('.playing').count())
  assert.deepEqual(errors,[])
}finally{
  writeFileSync(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await close()
}
