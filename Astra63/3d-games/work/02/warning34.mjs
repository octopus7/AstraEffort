// Sample sign contrast at projected coordinates on the WebGL picture
// immediately before the 2D HUD. No alternate camera or game state hooks.
import {open,pub} from './browser.mjs'
import {build} from 'esbuild'
import {gameShaders} from './shaders.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [mode='look',maps='34',size='1280x720',frames='33,181,198,209',edge='right']=process.argv.slice(2)
const preview=['look','draft'].includes(mode),chosen=frames.split(',').map(Number)
const [width,height]=size.split('x').map(Number)
const touch=width!==1280,draft=mode==='draft',out=process.argv.includes('--forest')?'evidence/round35/':'evidence/round34/'
if(!preview)mkdirSync(out,{recursive:true})
const data=draft?(await build({entryPoints:['src/game.js'],write:false,bundle:true,minify:true,format:'iife',target:'es2020',charset:'utf8',plugins:[gameShaders]})).outputFiles[0].contents:readFileSync(pub+'/game.js')
const {browser,page,close,errors}=await open({width,height,touch})
const log={mode,width,height,edge,version:browser.version(),sha256:createHash('sha256').update(data).digest('hex'),errors,runs:[]}
function probe(){
  const gl=WebGL2RenderingContext.prototype
  const locations=new WeakMap(),programs=new WeakMap()
  const {getUniformLocation,uniformMatrix4fv,drawElements}=gl
  let m,p,markers=[],draws=0
  gl.getUniformLocation=function(program,key){
    const loc=getUniformLocation.apply(this,arguments)
    if(loc&&(key==='modelViewMatrix'||key==='projectionMatrix')){
      if(!programs.has(program))programs.set(program,{})
      locations.set(loc,{state:programs.get(program),key})
    }
    return loc
  }
  gl.uniformMatrix4fv=function(loc,tr,a){
    const u=locations.get(loc)
    if(u){
      if(u.key==='projectionMatrix')u.state.p=Array.from(a)
      else{m=Array.from(a);p=u.state.p}
    }
    return uniformMatrix4fv.apply(this,arguments)
  }
  for(const key of ['drawArrays','drawArraysInstanced','drawElementsInstanced']){
    const fn=gl[key]
    gl[key]=function(...args){draws++;return fn.apply(this,args)}
  }
  gl.drawElements=function(mode,count){
    draws++
    if(m&&p&&p[11]===-1&&(count===384||count===6)&&this.isEnabled(this.BLEND)){
      const scale=Math.hypot(m[0],m[1],m[2]),z=Math.hypot(m[8],m[9],m[10])
      if(Math.abs(scale-2.6)<.00001&&count===(window.viridia?384:6)){
        if(!markers.some(k=>k.type==='ring'))markers.push({type:'ring',m,p,j:count===6?8:4})
      }else if(count===6&&scale>=.88&&scale<1.22&&z>2.1)markers.push({type:'trail',m,p,j:8})
    }
    return drawElements.apply(this,arguments)
  }
  const ctx=document.querySelector('#overlay').getContext('2d'),{clearRect,fillText}=ctx
  const layer=document.createElement('canvas'),game=document.querySelector('#world')
  layer.width=innerWidth;layer.height=innerHeight
  const read=layer.getContext('2d',{willReadFrequently:true})
  ctx.clearRect=function(...args){
    const stats=window.state={draws,tags:[],metrics:[]}
    if(markers.length){
      read.drawImage(game,0,0,innerWidth,innerHeight)
      const rgb=read.getImageData(0,0,innerWidth,innerHeight).data
      for(const {type,m,p,j} of markers){
        function lum(a,b){
          const z=m[14]+a*m[2]+b*m[j+2]
          if(z>-.2)return NaN
          const x=Math.floor(innerWidth*.5*(1-p[0]*(m[12]+a*m[0]+b*m[j])/z))
          const y=Math.floor(innerHeight*.5*(1+p[5]*(m[13]+a*m[1]+b*m[j+1])/z))
          if(x<2||x>=innerWidth-2||y<2||y>=innerHeight-2)return NaN
          const at=(y*innerWidth+x)*4
          return .2126*rgb[at]+.7152*rgb[at+1]+.0722*rgb[at+2]
        }
        const diff=[]
        for(let i=0;i<96;i++){
          let peak,mean
          if(type==='ring'){
            const a=i*Math.PI/48,c=Math.cos(a),s=Math.sin(a),l=r=>lum(c*r,s*r)
            peak=Math.max(l(.957),l(.97),l(.98),l(.99),l(.996))
            mean=.5*(l(.91)+l(1.043))
          }else{
            const l=x=>lum(x,.15+.73*i/96)
            peak=Math.max(l(-.033),l(0),l(.033))
            mean=.5*(l(-.243)+l(.243))
          }
          if(Number.isFinite(peak-mean))diff.push(Math.round(peak-mean))
        }
        stats.metrics.push({type,diff})
      }
    }
    markers=[];draws=0
    return clearRect.apply(this,args)
  }
  ctx.fillText=function(txt,...args){window.state.tags.push(String(txt));return fillText.call(this,txt,...args)}
}
try{
  if(draft){
    await page.route('**/game.js',r=>r.fulfill({body:Buffer.from(data),contentType:'text/javascript'}))
    await page.reload()
  }
  await page.waitForFunction(()=>typeof window.Xeno==='function');await page.evaluate(()=>document.fonts.ready)
  const date=new Date('2026-12-13T00:00:00Z')
  await page.clock.install({time:date});await page.clock.pauseAt(new Date(+date+1000))
  await page.evaluate(probe)
  const press=l=>l[touch?'tap':'click']({timeout:4000})
  const tap=s=>press(page.locator(s))
  const cdp=await page.context().newCDPSession(page)
  const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  const button=async(id,n,x=0)=>{
    const b=await page.locator('#'+id).boundingBox()
    return {id:n,x:b.x+b.width*(.5+x*.4),y:b.y+b.height*.5}
  }
  for(const map of maps){
    const viridia=map==='3',name=viridia?'viridia':'hiveworld'
    await page.evaluate(v=>window.viridia=v,viridia)
    const run={map:name,frames:[]}
    log.runs.push(run)
    await tap('#missions');await press(page.locator('.mission').nth(+map-1))
    await page.clock.fastForward(17);await page.clock.fastForward(17)
    const dir=edge==='right'||edge==='react'?1:edge==='left'?-1:0
    const side=dir>0?'d':'a',opposite=dir>0?'a':'d'
    if(touch){
      const move=await button('stick',1,dir)
      await send('touchStart',move);await send('touchStart',move,await button('fire',2))
    }else{
      if(dir)await page.keyboard.down(side)
      await page.keyboard.down('f')
    }
    const until=viridia?58:233
    for(let i=1;i<=until;i++){
      const dash=viridia?35:184
      if(i===dash){
        if(touch)await send('touchMove',await button('stick',1,-dir||-1),await button('dodge',2))
        else{
          if(dir)await page.keyboard.up(side)
          await page.keyboard.down(dir?opposite:'a');await page.keyboard.press('Space')
        }
      }
      if(i===dash+1&&touch)await send('touchMove',await button('stick',1,-dir||-1),await button('fire',2))
      if(i===dash+6){
        if(touch)await send('touchMove',await button('stick',1,0),await button('fire',2))
        else await page.keyboard.up(dir?opposite:'a')
      }
      if(i===211&&edge==='react'){
        if(touch)await send('touchMove',await button('stick',1),await button('nova',2))
        else await page.keyboard.press('e')
      }
      if(i===212&&edge==='react'&&touch)await send('touchMove',await button('stick',1),await button('fire',2))
      await page.clock.fastForward(65)
      if(i<(viridia?18:155))continue
      const {draws,tags,metrics}=await page.evaluate(()=>state)
      const hp=+tags[tags.indexOf('/ 100')-1]
      const alarm=tags.filter(v=>/AMBUSH|THORN ROOTS|CORE STRIKE|VOLLEY|DASH OUT|CLEAR|MOVE OUT|DODGE|KEEP MOVING/.test(v))
      const row={i,hp,alarm,draws,metrics,kills:tags.find(x=>/^\d+ \/ (17|15)$/.test(x))}
      run.frames.push(row)
      if(chosen.includes(i)&&(viridia?i<60:i>150)){
        console.log(name,i,hp,alarm,metrics.map(k=>[k.type,k.diff.length]))
        if(preview)console.log('jpeg='+(await page.screenshot({type:'jpeg',quality:88})).toString('base64'))
        else if(!touch){
          row.image=out+mode+'-'+name+'-'+i+'.png'
          writeFileSync(row.image,await page.screenshot(),{flag:'wx'})
        }
      }
    }
    const series=run.frames
    for(const k of ['ring','trail']){
      const samples=series.filter(s=>s.metrics.some(v=>v.type===k))
      console.log(name,k,samples.length,samples[0]?.i,samples.at(-1)?.i,series.at(-1).hp)
    }
    if(touch)await send('touchEnd')
    else for(const k of ['a','d','f'])await page.keyboard.up(k)
    assert(await page.locator('.playing').count())
    await tap('#pausegame')
    run.status=await page.locator('.situation strong').allInnerTexts()
    await tap('[data-go=retry]');await page.clock.fastForward(17);await page.clock.fastForward(17)
    await tap('#pausegame')
    run.retry=await page.locator('.situation strong').allInnerTexts()
    assert.deepEqual(run.retry.slice(-2),['100','28'])
    await tap('[data-go=home]')
  }
  assert.deepEqual(errors,[])
  if(!preview)writeFileSync(out+mode+'-'+width+'-'+edge+'.json',JSON.stringify(log)+'\n',{flag:'wx'})
}finally{await close()}
