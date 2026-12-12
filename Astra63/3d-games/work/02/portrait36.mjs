// Compare the projected surface of the live warning with all four touch pads.
// Use the shipping WebGL matrices, CSS hitboxes and normal touch gestures.
import {open,pub} from './browser.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {gameShaders} from './shaders.mjs'
const [version='draft',size='390x844',maps='34']=process.argv.slice(2)
const draft=version==='draft',dir='evidence/round36/'
const [width,height]=size.split('x').map(Number)
const js=draft?(await build({entryPoints:['src/game.js'],write:false,bundle:true,minify:true,charset:'utf8',format:'iife',target:'es2020',plugins:[gameShaders]})).outputFiles[0].contents:readFileSync(pub+'/game.js')
const css=readFileSync((draft?'src':pub)+'/style.css')
const hash=x=>createHash('sha256').update(x).digest('hex')
const {browser,page,errors,close}=await open({width,height,touch:true})
const report={width,height,version:browser.version(),sha256:hash(js),css:hash(css),errors,maps:[]}
if(!draft)mkdirSync(dir,{recursive:true})
function probe(){
  const g=WebGL2RenderingContext.prototype,locs=new WeakMap(),progs=new WeakMap()
  const {getUniformLocation,uniformMatrix4fv,drawElements}=g
  let m,p,disc
  g.getUniformLocation=function(prog,key){
    const loc=getUniformLocation.apply(this,arguments)
    if(loc&&['modelViewMatrix','projectionMatrix'].includes(key)){
      if(!progs.has(prog))progs.set(prog,{})
      locs.set(loc,{u:progs.get(prog),key})
    }
    return loc
  }
  g.uniformMatrix4fv=function(loc,tr,a){
    const c=locs.get(loc)
    if(c){
      if(c.key==='projectionMatrix')c.u.p=Array.from(a)
      else{p=c.u.p;m=Array.from(a)}
    }
    return uniformMatrix4fv.apply(this,arguments)
  }
  g.drawElements=function(mode,count){
    if(!disc&&p?.[11]===-1&&m&&count===(window.jungle?384:6)&&
       Math.abs(Math.hypot(m[0],m[1],m[2])-2.6)<.0001&&this.isEnabled(this.BLEND)){
      disc={m,p,i:window.jungle?4:8}
    }
    return drawElements.apply(this,arguments)
  }
  const ctx=document.getElementById('overlay').getContext('2d'),{clearRect,fillText}=ctx
  ctx.clearRect=function(){
    const row=window.row={labels:[]}
    if(disc){
      const {m,p,i}=disc,pads=['stick','fire','nova','dodge'].map(id=>{
        const r=document.getElementById(id).getBoundingClientRect()
        return [r.x+r.width*.5,r.y+r.height*.5,r.width*.5]
      })
      let cover=0,edge=0,seen=0,visibleEdge=0,inside=0,total=0
      function pt(a,b,outer){
        const z=m[14]+a*m[2]+b*m[i+2]
        const x=innerWidth*.5*(1-p[0]*(m[12]+a*m[0]+b*m[i])/z)
        const y=innerHeight*.5*(1+p[5]*(m[13]+a*m[1]+b*m[i+1])/z)
        if(a===0&&b===0)row.centre=[Math.round(x),Math.round(y)]
        const on=x>=0&&y>=0&&x<innerWidth&&y<innerHeight&&z<0
        const hidden=on&&pads.some(([px,py,r])=>(px-x)**2+(py-y)**2<r*r)
        if(outer){visibleEdge+=+on;edge+=+hidden}
        else{total++;seen+=+on;cover+=+hidden;if(a*a+b*b<.49)inside+=+hidden}
      }
      for(let k=0;k<192;k++){
        const a=2*Math.PI*k/192
        pt(.98*Math.cos(a),.98*Math.sin(a),true)
      }
      for(let j=-20;j<=20;j++)for(let k=-20;k<=20;k++)if(j*j+k*k<=400)pt(j/20,k/20,false)
      row.area={cover,seen,inside,total,edge,visibleEdge}
    }
    disc=null
    return clearRect.apply(this,arguments)
  }
  ctx.fillText=function(s){window.row.labels.push(String(s));return fillText.apply(this,arguments)}
}
try{
  if(draft){
    await page.route('**/game.js',r=>r.fulfill({body:Buffer.from(js),contentType:'text/javascript'}))
    await page.route('**/style.css',r=>r.fulfill({body:css,contentType:'text/css'}))
    await page.reload()
  }
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  await page.evaluate(()=>document.fonts.ready)
  const t=new Date('2026-12-13T00:00:00Z')
  await page.clock.install({time:t});await page.clock.pauseAt(new Date(+t+1000))
  await page.evaluate(probe)
  const cdp=await page.context().newCDPSession(page)
  const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  const button=async(id,n,x=0)=>{
    const b=await page.locator('#'+id).boundingBox()
    return {id:n,x:b.x+b.width*(.5+x*.4),y:b.y+b.height*.5}
  }
  for(const map of maps){
    const forest=map==='3',name=forest?'viridia':'hiveworld'
    await page.evaluate(f=>window.jungle=f,forest)
    await page.locator('#missions').tap()
    await page.locator('.mission').nth(+map-1).tap()
    const tick=t=>page.clock.fastForward(t)
    await tick(17);await tick(17)
    const ctrls=await page.evaluate(()=>['stick','fire','dodge','nova'].map(id=>{
      const {x,y,width,height}=document.getElementById(id).getBoundingClientRect()
      return {id,x,y,width,height}
    }))
    const rec={name,ctrls,frames:[]}
    const steer=await button('stick',1,1),stop=await button('stick',1),left=await button('stick',1,-1)
    const fire=await button('fire',2),dash=await button('dodge',2)
    await send('touchStart',steer);await send('touchStart',steer,fire)
    const evade=forest?35:184,shot=forest?31:181
    for(let i=1;i<=(forest?57:216);i++){
      if(i===evade)await send('touchMove',left,dash)
      if(i===evade+1)await send('touchMove',left,fire)
      if(i===evade+6)await send('touchMove',stop,fire)
      if(i===211)await send('touchMove',stop,await button('nova',2))
      if(i===212)await send('touchMove',stop,fire)
      await tick(65)
      if(!forest&&i<150)continue
      const {area,centre,labels}=await page.evaluate(()=>row)
      const alarm=labels.filter(s=>/AMBUSH|STRIKE|DASH OUT|MOVE OUT|CLEAR|VOLLEY/.test(s))
      const hp=+labels[labels.indexOf('/ 100')-1],ammo=+labels[labels.indexOf('PULSE RIFLE')+1]
      const kills=labels.find(s=>/^\d+ \/ (17|15)$/.test(s))
      rec.frames.push({i,hp,ammo,alarm,kills,area,centre})
      if(draft&&[shot,evade+2].includes(i))console.log('jpeg='+(await page.screenshot({type:'jpeg',quality:92})).toString('base64'))
      if(!draft&&(width===390||width===320&&!forest)&&i===shot){
        rec.image=dir+version+'-'+name+'-'+size+'.png'
        writeFileSync(rec.image,await page.screenshot(),{flag:'wx'})
      }
    }
    await send('touchEnd')
    const rows=rec.frames.filter(f=>f.alarm.some(s=>/AMBUSH|STRIKE/.test(s)))
    assert(rows.length>10&&rows.every(f=>f.area))
    const locked=rows.filter(f=>f.i<evade)
    const stats=frames=>{
      const sum=k=>frames.reduce((a,f)=>a+f.area[k],0)
      return {n:frames.length,under:sum('cover'),seen:sum('seen'),edge:sum('edge'),visibleEdge:sum('visibleEdge'),inside:sum('inside'),obscuredPct:+(sum('cover')*100/sum('seen')).toFixed(2)}
    }
    rec.all=stats(rows);rec.locked=stats(locked)
    await page.locator('#pausegame').tap()
    rec.paused=await page.locator('.situation strong').allInnerTexts()
    await page.locator('[data-go=retry]').tap();await tick(17);await tick(17)
    await page.locator('#pausegame').tap()
    rec.retry=await page.locator('.situation strong').allInnerTexts()
    assert.deepEqual(rec.retry.slice(-2),['100','28'])
    await page.locator('[data-go=home]').tap()
    console.log(name,width,JSON.stringify({all:rec.all,locked:rec.locked,paused:rec.paused}))
    report.maps.push(rec)
  }
  assert.deepEqual(errors,[])
  if(!draft)writeFileSync(dir+version+'-'+size+'.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'})
}finally{await close()}
