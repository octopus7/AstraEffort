// Touch at the forest and hive edges. Read the submitted frames and verify
// that the shared pod texture is released each time the mission is exited.
import {open,pub} from './browser.mjs'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [mode='before']=process.argv.slice(2)
const out=process.argv.includes('--forest')?'evidence/round35':'evidence/round33'
mkdirSync(out,{recursive:true})
const {browser,page,close,errors}=await open({width:568,height:320,touch:true})
const log={mode,chrome:browser.version(),sha256:createHash('sha256').update(readFileSync(pub+'/game.js')).digest('hex'),errors,paths:[]}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const t=new Date('2026-12-13T00:00:00Z')
  await page.clock.install({time:t});await page.clock.pauseAt(new Date(+t+1000))
  await page.evaluate(()=>{
    const gl=WebGL2RenderingContext.prototype
    const seen=new Set()
    let bound,disposed=0,loaded=0
    const wrap=(key,observe)=>{
      const prev=gl[key]
      gl[key]=function(...a){observe(...a);return prev.apply(this,a)}
    }
    wrap('bindTexture',(target,obj)=>{if(target===3553)bound=obj})
    wrap('deleteTexture',obj=>{if(seen.delete(obj))disposed++})
    for(const name of ['texImage2D','texSubImage2D'])wrap(name,(...a)=>{
      const el=a.at(-1)
      if(el instanceof HTMLCanvasElement&&((el.width===512&&el.height===256)||(el.width===384&&el.height===192))&&bound&&!seen.has(bound)){
        seen.add(bound);loaded++
      }
    })
    window.tally=()=>({loaded,disposed,alive:seen.size})
    const layer=document.getElementById('overlay').getContext('2d'),draw=layer.fillText,clear=layer.clearRect
    const game=document.getElementById('world')
    const scan=document.createElement('canvas');scan.width=96;scan.height=76
    const ctx=scan.getContext('2d',{willReadFrequently:true})
    layer.clearRect=function(...args){
      window.tags=[]
      // Viewport before overlay. Count bright cyan armour and visor pixels
      // in the bottom two thirds as an occlusion check alongside the HUD.
      ctx.drawImage(game,0,0,96,76)
      const rgb=ctx.getImageData(0,26,96,50).data
      let blue=0
      for(let n=0;n<rgb.length;n+=4)if(rgb[n+2]>110&&rgb[n+2]-rgb[n]>65&&rgb[n+1]>54)blue++
      window.blue=blue
      return clear.apply(this,args)
    }
    layer.fillText=function(s,...args){window.tags.push(String(s));return draw.call(this,s,...args)}
  })
  const session=await page.context().newCDPSession(page)
  const send=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  const at=async(id,n,x=0)=>{
    const b=await page.locator('#'+id).boundingBox()
    return {x:b.x+b.width*(.5+.38*x),y:b.y+b.height*.5,id:n}
  }
  const tick=ms=>page.clock.fastForward(ms)
  for(const [width,height] of [[568,320],[390,844]]){
    await page.setViewportSize({width,height});await tick(65)
    for(const map of [3,4])for(const side of [1,-1]){
      await page.locator('#missions').tap()
      await page.locator('.mission').nth(map-1).tap()
      await tick(17);await tick(17)
      const active=await page.evaluate(()=>tally())
      const rec={map,width,height,side,active,frames:[]}
      log.paths.push(rec)
      const fire=await at('fire',2),move=await at('stick',1,side),opposite=await at('stick',1,-side),dash=await at('dodge',2)
      await send('touchStart',move)
      await send('touchStart',move,fire)
      for(let f=0;f<63;f++){
        if(f===30)await send('touchMove',opposite,dash)
        if(f===31)await send('touchMove',opposite,fire)
        await tick(65)
        const row=await page.evaluate(()=>({hp:+tags[tags.indexOf('/ 100')-1],ammo:+tags[tags.indexOf('PULSE RIFLE')+1],
          kills:tags.find(v=>/^\d+ \/ (15|17)$/.test(v)),warn:tags.find(v=>/RAPTOR|WISP FIRE|ROOTS|STRIKE/.test(v)),blue}))
        assert(row.hp>0&&row.kills)
        rec.frames.push(row)
        if(process.argv.includes('--preview')&&side===1&&f===26)console.log('jpeg='+(await page.screenshot({type:'jpeg',quality:88})).toString('base64'))
      }
      await send('touchEnd')
      await page.locator('#pausegame').tap()
      rec.paused=await page.locator('.situation strong').allInnerTexts()
      await page.locator('[data-go=home]').tap()
      await tick(17)
      rec.closed=await page.evaluate(()=>tally())
      console.log(width,map,side,rec.paused,'blue',Math.min(...rec.frames.map(v=>v.blue)),active,rec.closed)
      assert.equal(rec.closed.alive,0)
    }
  }
  assert.deepEqual(errors,[])
  writeFileSync(out+'/'+mode+'-edges.json',JSON.stringify(log,null,2)+'\n',{flag:'wx'})
}finally{await close()}
