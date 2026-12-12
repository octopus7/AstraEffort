// Capture the reticle the player actually sees, including a circle clipped
// outside the viewport or positioned under a virtual controller.
import {open} from './browser.mjs'
import {installRayProbe} from './ray-probe.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [round,device='phone',series='forward,right,left',mission='1',strict='']=process.argv.slice(2)
const [width,height]=({compact:[480,320],classic:[640,480],phone:[390,844],small:[320,568],mini:[568,320],wide:[844,390],tablet:[768,1024],tall:[360,800]})[device]
const dir='evidence/'+round+'-'+mission+'-'+device
mkdirSync(dir)
const {page,close,browser,errors}=await open({touch:true,width,height})
const logged={width,height,mission,chrome:browser.version(),errors,paths:[]}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp});await page.clock.pauseAt(new Date(+stamp+1000))
  await page.evaluate(installRayProbe,1)
  await page.evaluate(()=>{
    const ctx=document.querySelector('#overlay').getContext('2d'),text=ctx.fillText,clear=ctx.clearRect,arc=ctx.arc
    const u=Math.max(.64,Math.min(innerWidth/1280,innerHeight/720))
    ctx.clearRect=function(...a){window.tags=[];window.reticle=null;window.light=takeRays();return clear.apply(this,a)}
    ctx.fillText=function(...a){window.tags.push(String(a[0]));return text.apply(this,a)}
    ctx.arc=function(x,y,r,...a){
      if(Math.abs(r-15*u)<.0001)window.reticle=[x,y]
      return arc.call(this,x,y,r,...a)
    }
  })
  const session=await page.context().newCDPSession(page)
  const contact=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  const out=(x,y)=>x<0||x>width||y<0||y>height
  const u=Math.max(.64,Math.min(width/1280,height/720))
  const snapshot=file=>page.screenshot({path:dir+'/'+file+'.png'})
  for(const route of series.split(',')){
    await page.locator('#missions').tap()
    await page.locator('.mission').nth(+mission-1).tap()
    await page.clock.fastForward(17);await page.clock.fastForward(17)
    const at=async(id,index)=>{
      const box=await page.locator('#'+id).boundingBox()
      return {x:box.x+box.width/2,y:box.y+box.height/2,r:box.width/2,id:index}
    }
    const buttons=await Promise.all(['stick','dodge','nova','fire'].map(at))
    const [stick,dodge,,fire]=buttons
    const [dx,dy]=({left:[-1,0],right:[1,0],forward:[0,-1],back:[0,1],diagonal:[.7,-.7],angle:[-.7,-.7],auto:[0,0]})[route]
    const pad={id:1,x:stick.x+dx*stick.r*.8,y:stick.y+dy*stick.r*.8}
    const boost={id:2,x:dodge.x,y:dodge.y}
    const trigger={id:3,x:fire.x,y:fire.y}
    let when,previous=''
    const result={route,off:0,under:0,clipped:0,neutral:0,frames:[]}
    logged.paths.push(result)
    const state=()=>page.evaluate(()=>({tags:window.tags,reticle:window.reticle,light:window.light}))
    for(let f=0;f<120;f++){
      if(!when&&(await state()).tags.includes('!'))when=f
      if(when){
        const t=f-when
        if(t===3){await contact('touchStart',pad);await contact('touchStart',pad,boost)}
        if(t===7){await contact('touchEnd');await contact('touchStart',trigger)}
        if(t===29){await contact('touchEnd');break}
      }
      await page.clock.fastForward(65)
      if(!when)continue
      const t=f-when,{tags,reticle,light}=await state()
      const [x,y]=reticle||[-1,-1]
      const blocked=buttons.find(b=>Math.hypot(b.x-x,b.y-y)<b.r+15*u)
      const edge=x<15*u||x>width-15*u||y<15*u||y>height-15*u
      const status=!reticle?'neutral':out(x,y)?'off':blocked?'under':edge?'clipped':'visible'
      if(status!=='visible')result[status]++
      const hp=Number(tags[tags.indexOf('/ 100')-1])
      const ammo=Number(tags[tags.indexOf('PULSE RIFLE')+1])
      const row={t,x:Math.round(x),y:Math.round(y),status,control:blocked?.id,hp,ammo,kills:tags.find(s=>s.endsWith(' / 14')),danger:tags.includes('DANGER'),warnings:tags.filter(s=>s==='!').length}
      if(light?.beam)row.light=light
      result.frames.push(row)
      if([2,4,5,7,10,14,19].includes(t)||status!==previous&&status!=='visible'||light?.flash?.lit===0)await snapshot(route+t)
      previous=status
    }
    assert(when,'No warning detected')
    result.warning=when;result.end=result.frames.at(-1)
    console.log(device,route,when,'off',result.off,'under',result.under,'clip',result.clipped,'neutral',result.neutral,'hp',result.end.hp,'ammo',result.end.ammo)
    await page.locator('#pausegame').tap()
    await page.locator('[data-go=home]').tap()
  }
  assert.deepEqual(errors,[])
  if(strict)assert(logged.paths.every(s=>!s.off&&!s.under&&!s.clipped&&s.end.ammo<28))
}finally{
  writeFileSync(dir+'/report.json',JSON.stringify(logged,null,2)+'\n')
  await close()
}
