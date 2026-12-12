// Observe the actual projected eye positions, helmet, controls and HUD in Chrome.
// The baseline and final cases use the local public build. Drafts stay in memory.
import {open,pub} from './browser.mjs'
import {build} from 'esbuild'
import {gameShaders} from './shaders.mjs'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [mode='review',sizes='480x320,568x320,640x360,844x390,640x480,1024x768,390x844,1280x720',pics='62',move='right']=process.argv.slice(2)
const draft=mode==='draft',preview=draft||mode==='review',saveFrames=pics.split(',').map(Number)
const bundle=draft?(await build({entryPoints:['src/game.js'],write:false,bundle:true,minify:true,charset:'utf8',format:'iife',target:'es2020',plugins:[gameShaders]})).outputFiles[0].contents:readFileSync(pub+'/game.js')
const dir='evidence/round31/'
const data={sha256:createHash('sha256').update(bundle).digest('hex'),move,paths:[]}
if(!preview)mkdirSync(dir,{recursive:true})
function watch(){
  const g=WebGL2RenderingContext.prototype
  const programs=new WeakMap(),locs=new WeakMap()
  const wrap=(key,observe)=>{
    const f=g[key]
    g[key]=function(...a){const r=f.apply(this,a);observe(r,...a);return r}
  }
  let state,render=[],draws=0
  const get=p=>{if(!programs.has(p))programs.set(p,{});return programs.get(p)}
  wrap('getUniformLocation',(loc,p,key)=>{
    if(!loc)return
    if(['cue','body','modelViewMatrix','projectionMatrix'].includes(key))locs.set(loc,{state:get(p),key})
  })
  wrap('uniform4f',(_,loc,...a)=>{const l=locs.get(loc);if(l)l.state[l.key]=a})
  wrap('uniformMatrix4fv',(_,loc,t,a)=>{const l=locs.get(loc);if(l)l.state[l.key]=Array.from(a)})
  wrap('useProgram',(_,p)=>state=p?get(p):null)
  const round=n=>Math.round(n*100)/100
  wrap('drawElements',(_,type,count)=>{
    draws++
    if(!state?.cue||(count!==1452&&count!==5340))return
    const {modelViewMatrix:m,projectionMatrix:p,body,cue}=state
    if(!m||p[11]!==-1)return
    const project=(x,y,z)=>{
      const at=i=>x*m[i]+y*m[i+4]+z*m[i+8]+m[i+12]
      return [round(innerWidth*.5*(1-p[0]*at(0)/at(2))),round(innerHeight*.5*(1+p[5]*at(1)/at(2)))]
    }
    if(body&&count===1452){
      // The centre of each luminous eye, from src/brood.js.
      render.push({kind:'s',body:body.map(round),cue:cue[0],eyes:[-.309,.309].map(x=>project(x,.251,.562))})
    }
    if(!body&&count===5340)render.push({kind:'m',head:project(0,0,0)})
  })
  for(const name of ['drawArrays','drawElementsInstanced','drawArraysInstanced'])wrap(name,()=>draws++)
  const ctx=document.querySelector('#overlay').getContext('2d'),{clearRect,fillText,arc}=ctx
  ctx.clearRect=function(...a){window.record={render,draws,tags:[]};render=[];draws=0;return clearRect.apply(this,a)}
  ctx.fillText=function(s,...a){record.tags.push(String(s));return fillText.call(this,s,...a)}
  ctx.arc=function(x,y,r,...a){
    if(Math.abs(r-15*Math.max(.64,Math.min(innerWidth/1280,innerHeight/720)))<.0001)record.aim=[round(x),round(y)]
    return arc.call(this,x,y,r,...a)
  }
}
for(const size of sizes.split(',')){
  const [width,height]=size.split('x').map(Number),touch=width!==1280
  const {page,browser,close,errors}=await open({width,height,touch})
  data.version=browser.version()
  try{
    if(draft){
      await page.route('**/game.js',r=>r.fulfill({body:Buffer.from(bundle),contentType:'text/javascript'}))
      await page.reload()
    }
    await page.waitForFunction(()=>typeof window.Xeno==='function')
    const t=new Date('2026-12-13T00:00:00Z')
    await page.clock.install({time:t});await page.clock.pauseAt(new Date(+t+1000))
    await page.evaluate(watch)
    const press=l=>l[touch?'tap':'click']({timeout:4000})
    await press(page.locator('#missions'));await press(page.locator('.mission').first())
    await page.clock.fastForward(17);await page.clock.fastForward(17)
    const pads=touch?await page.evaluate(()=>['stick','dodge','nova','fire'].map(id=>{
      const b=document.getElementById(id).getBoundingClientRect()
      return {id,x:b.x+b.width/2,y:b.y+b.height/2,r:b.width/2}
    })):[]
    const path={size,pads,frames:[],errors}
    data.paths.push(path)
    const gap=([x,y])=>pads.length?+Math.min(...pads.map(p=>Math.hypot(x-p.x,y-p.y)-p.r)).toFixed(1):null
    const session=await page.context().newCDPSession(page)
    const send=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
    const pt=(b,id,dx=0)=>({x:b.x+b.r*.8*dx,y:b.y,id})
    let attacker
    for(let n=1;n<=83;n++){
      if(n===59){
        if(move==='left'&&touch){
          await send('touchStart',pt(pads[0],1,-1));await send('touchStart',pt(pads[0],1,-1),pt(pads[1],2))
        }else{
          if(move==='left')await page.keyboard.down('a')
          if(touch)await press(page.locator('#dodge'));else await page.keyboard.press('Space')
        }
      }
      if(n===60&&move==='left'){if(touch)await send('touchEnd');else await page.keyboard.up('a')}
      await page.clock.fastForward(65)
      if(n<57)continue
      const {draws,render,tags,aim}=await page.evaluate(()=>record)
      const head=render.find(v=>v.kind==='m')?.head
      assert(head,JSON.stringify({draws,render,tags}))
      const creatures=render.filter(v=>v.kind==='s')
      const hot=creatures.find(v=>v.cue===1)
      if(n===58)attacker=hot?.body
      const foe=attacker&&creatures.find(v=>v.body[0]===attacker[0]&&v.body[2]===attacker[2])||hot
      const eyes=foe?.eyes
      const hp=Number(tags[tags.indexOf('/ 100')-1])
      const sample={n,hp,draws,head,headGap:gap(head),aim,aimGap:aim?gap(aim):null,eyes,cue:foe?.cue,
        eyeGap:eyes&&pads.length?Math.min(...eyes.map(gap)):null,
        text:tags.filter(s=>/DANGER|DASH RIGHT|DASH LEFT|PULSE NOW/.test(s))}
      path.frames.push(sample)
      if(mode==='react'){
        sample.kills=tags.find(s=>/^\d+ \/ \d+$/.test(s))
        if(n>62&&tags.includes('PULSE NOW')&&!path.pulse){
          assert(hot&&hp===100)
          path.pulse=n
          if(touch)await press(page.locator('#nova'))
          else await page.keyboard.press('e')
        }
      }
      if(saveFrames.includes(n)){
        if(preview)console.log('jpeg='+(await page.screenshot({type:'jpeg',quality:88})).toString('base64'))
        else if(mode==='after'&&move==='right'&&(width===568&&n===62||width===1280&&n===61)){
          sample.image=dir+size+'-evade.png'
          writeFileSync(sample.image,await page.screenshot(),{flag:'wx'})
        }
      }
    }
    console.log(size,move,JSON.stringify(path.frames.filter(f=>f.n>=58&&f.n<=63).map(f=>[f.n,f.cue,f.eyeGap,f.head,f.eyes])),path.frames.at(-1).hp)
    assert.deepEqual(errors,[])
    const focus=path.frames.find(f=>f.n===58)
    assert.equal(focus.cue,1)
    assert.equal(focus.hp,100)
    if(mode==='react'){
      assert(path.pulse&&path.frames.at(-1).hp===100)
      const hit=path.frames.find(s=>s.n===path.pulse+1)
      assert(!hit.text.includes('PULSE NOW')&&parseInt(hit.kills)>0)
      console.log('Pulse',size,path.pulse,hit.kills,path.frames.at(-1).hp)
    }
    assert(await page.locator('body.playing').count())
  }finally{await close()}
}
if(!preview)writeFileSync(dir+mode+'-'+move+'.json',JSON.stringify(data,null,2)+'\n',{flag:'wx'})
