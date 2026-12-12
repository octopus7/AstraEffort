// Inspect actual play through normal controls. The optional preview is not saved.
import {open,pub} from './browser.mjs'
import {build} from 'esbuild'
import {gameShaders} from './shaders.mjs'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [mode='review',size='1280x720',maps='1',sample='15,48,57,68,93,116',action='wait']=process.argv.slice(2)
const [width,height]=size.split('x').map(Number),touch=width!==1280
const preview=mode==='preview',inspect=preview||mode==='review'
const bundle=preview?(await build({entryPoints:['src/game.js'],write:false,bundle:true,minify:true,charset:'utf8',format:'iife',target:'es2020',plugins:[gameShaders]})).outputFiles[0].contents:readFileSync(pub+'/game.js')
const dir='evidence/round30'
const frames=sample.split(',').map(Number)
const report={width,height,action,sha256:createHash('sha256').update(bundle).digest('hex'),scenes:[]}
const {browser,page,close,errors}=await open({width,height,touch})
report.version=browser.version();report.errors=errors
if(!inspect)mkdirSync(dir,{recursive:true})
try{
  if(preview){
    await page.route('**/game.js',r=>r.fulfill({body:Buffer.from(bundle),contentType:'text/javascript'}))
    await page.reload()
  }
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  await page.evaluate(()=>document.fonts.ready)
  const stamp=new Date('2026-12-13T00:00:00Z')
  await page.clock.install({time:stamp});await page.clock.pauseAt(new Date(+stamp+1000))
  const tick=async(n=1,t=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(t)}
  const press=locator=>locator[touch?'tap':'click']({timeout:4000})
  await page.evaluate(()=>{
    const c=document.getElementById('overlay').getContext('2d')
    const {clearRect,arc,fillText,stroke,moveTo,lineTo,beginPath}=c
    const u=Math.max(.64,Math.min(innerWidth/1280,innerHeight/720))
    let path
    let tints=[]
    c.clearRect=function(...a){window.state={labels:[],icons:[],focus:null,reticle:null,draws:window.count,tints};window.count=0;tints=[];return clearRect.apply(this,a)}
    c.beginPath=function(){path=[];return beginPath.call(this)}
    c.moveTo=function(x,y){path.push([x,y]);return moveTo.call(this,x,y)}
    c.lineTo=function(x,y){path.push([x,y]);return lineTo.call(this,x,y)}
    c.stroke=function(...args){
      if(this.strokeStyle==='#ff7449'&&path.length===6)window.state.focus=[.5*(path[1][0]+path[4][0]),path[1][1],.5*(path[4][0]-path[1][0])]
      return stroke.apply(this,args)
    }
    c.arc=function(x,y,r,...a){
      if(Math.abs(r-2.2*u)<.001)state.reticle=[x,y]
      return arc.call(this,x,y,r,...a)
    }
    c.fillText=function(s,x,y,...a){
      state.labels.push(String(s))
      if(s==='!')state.icons.push([x,y])
      return fillText.call(this,s,x,y,...a)
    }
    const p=WebGL2RenderingContext.prototype
    const location=p.getUniformLocation,uniform=p.uniform4f,targets=new WeakSet()
    p.getUniformLocation=function(program,name){
      const loc=location.call(this,program,name)
      if(name==='cue'&&loc)targets.add(loc)
      return loc
    }
    p.uniform4f=function(loc,x,y,z,w){
      if(targets.has(loc)&&x!==0)tints.push([x,y])
      return uniform.call(this,loc,x,y,z,w)
    }
    for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
      const draw=p[name]
      p[name]=function(...args){window.count++;return draw.apply(this,args)}
    }
  })
  for(const s of maps){
    const map=['earth','moon','viridia','hiveworld','colony'][+s-1]
    await press(page.locator('#missions'));await press(page.locator('.mission').nth(+s-1))
    await tick(2,17)
    const scene={map,readings:[]};report.scenes.push(scene)
    for(let n=1;n<=frames.at(-1);n++){
      if(action==='strafe'){
        if(n===1)await page.keyboard.down('d')
        if(n===22){await page.keyboard.up('d');await page.keyboard.down('w')}
        if(n===27)await page.keyboard.up('w')
      }
      if(action==='evade'&&n===59){
        if(touch)await press(page.locator('#dodge'));else await page.keyboard.press('Space')
      }
      if(action==='shoot'&&n===15){
        if(touch)await press(page.locator('#fire'));else await page.keyboard.press('f')
      }
      await tick(1,action==='shoot'&&n===15?33:65)
      if(!frames.includes(n))continue
      assert(await page.locator('body.playing').count())
      const reading=await page.evaluate(()=>window.state)
      const {labels}=reading
      reading.hp=Number(labels[labels.indexOf('/ 100')-1])
      console.log(map,n,reading.draws,reading.hp,reading.focus,reading.icons.length,reading.reticle,labels.filter(s=>/DASH|PULSE NOW|MOVE|DANGER|LEFT|RIGHT/.test(s)))
      if(inspect)console.log('jpeg='+(await page.screenshot({type:'jpeg',quality:86})).toString('base64'))
      else if((action==='wait'&&n===frames[0]&&width===1280&&s===maps[0])||(mode==='touch'&&action==='evade'&&n===62&&width===568&&s==='1')){
        reading.image=dir+'/'+mode+'-'+action+'.png'
        writeFileSync(reading.image,await page.screenshot(),{flag:'wx'})
      }
      scene.readings.push({n,...reading})
    }
    if(touch)await press(page.locator('#pausegame'));else await page.keyboard.press('p')
    assert.equal(await page.locator('h2').innerText(),'PAUSED')
    await press(page.locator('[data-go=home]'))
  }
  assert.deepEqual(errors,[])
  if(!inspect)writeFileSync(dir+'/'+mode+'-'+width+'-'+action+'.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'})
}finally{await close()}
