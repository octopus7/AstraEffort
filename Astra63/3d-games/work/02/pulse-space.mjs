// Input-only pulse after a dodge. Track the complete life of the score label.
import {open,pub} from './browser.mjs'
import {build} from 'esbuild'
import {gameShaders} from './shaders.mjs'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [mode='review',sizes='568x320',picks='1,3,6,12',action='evade']=process.argv.slice(2)
const draft=mode==='draft',preview=draft||mode==='review',shots=picks.split(',').map(Number)
const bundle=draft?(await build({entryPoints:['src/game.js'],write:false,bundle:true,minify:true,charset:'utf8',format:'iife',target:'es2020',plugins:[gameShaders]})).outputFiles[0].contents:readFileSync(pub+'/game.js')
const dir='evidence/round32/'
const data={sha256:createHash('sha256').update(bundle).digest('hex'),action,paths:[]}
if(!preview)mkdirSync(dir,{recursive:true})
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
    await page.evaluate(()=>{
      const c=document.querySelector('#overlay').getContext('2d')
      const u=Math.max(.64,Math.min(innerWidth/1280,innerHeight/720))
      const {clearRect,arc,fillText}=c
      c.clearRect=function(...a){window.row={tags:[],points:[],draws:window.calls};window.calls=0;return clearRect.apply(this,a)}
      c.fillText=function(s,x,y,...a){
        const txt=String(s)
        row.tags.push(txt)
        if(/^(\+|[0-9]+ KILLS|PULSE$|!$|WAVE CLEAR)/.test(txt)){
          const w=c.measureText(s).width,h=parseFloat(c.font.split(' ')[1])
          row.points.push({txt,x:x-(c.textAlign==='right'?w:c.textAlign==='center'?w/2:0),y,w,h,opacity:c.globalAlpha})
        }
        return fillText.call(this,s,x,y,...a)
      }
      c.arc=function(x,y,r,...a){
        if(Math.abs(r-2.2*u)<1e-4)row.aim=[x,y,19*u]
        if(Math.abs(r-15*u)<1e-4)row.lock=true
        return arc.call(this,x,y,r,...a)
      }
      const gl=WebGL2RenderingContext.prototype
      for(const k of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
        const send=gl[k];gl[k]=function(...a){window.calls++;return send.apply(this,a)}
      }
    })
    const press=l=>l[touch?'tap':'click']({timeout:4000})
    await press(page.locator('#missions'));await press(page.locator('.mission').first())
    await page.clock.fastForward(17);await page.clock.fastForward(17)
    const pads=touch?await page.evaluate(()=>['stick','dodge','nova','fire'].map(id=>{
      const b=document.getElementById(id).getBoundingClientRect()
      return {id,x:b.x+b.width/2,y:b.y+b.height/2,r:b.width/2}
    })):[]
    const path={size,pads,frames:[],errors};data.paths.push(path)
    const skill=(key,control)=>touch?press(page.locator('#'+control)):page.keyboard.press(key)
    let pulse=action==='crowd'?123:0
    for(let n=1;n<=149;n++){
      if(n===59&&action==='evade')await skill('Space','dodge')
      if(n===pulse)await skill('e','nova')
      await page.clock.fastForward(65)
      if(n<65)continue
      const r=await page.evaluate(()=>row)
      if(!pulse&&r.tags.includes('PULSE NOW'))pulse=n+1
      if(!pulse||n<pulse)continue
      const i=n-pulse
      path.pulse=pulse
      const {points,aim,draws,tags,lock}=r
      const kills=tags.find(s=>s.endsWith(' / 14')),hp=Number(tags[tags.indexOf('/ 100')-1])
      assert(kills&&hp>0)
      path.frames.push({i,kills,hp,aim,lock,draws,points})
      if(shots.includes(i)){
        if(preview)console.log('jpeg='+(await page.screenshot({type:'jpeg',quality:89})).toString('base64'))
        else if(width===480&&action==='evade'||width===1280&&action==='crowd'&&mode==='after')writeFileSync(dir+mode+'-'+action+'-'+width+'.png',await page.screenshot(),{flag:'wx'})
      }
      if(i===21)break
    }
    const stats=path.frames.map(f=>f.points.find(t=>t.txt.endsWith(' KILLS'))).map(t=>t?[Math.round(t.x),Math.round(t.y)]:null)
    console.log(size,pulse,path.frames[0]?.kills,JSON.stringify(stats))
    assert(pulse&&path.frames.length===22)
    assert.deepEqual(errors,[])
    await skill('p','pausegame')
    assert.equal(await page.locator('h2').innerText(),'PAUSED')
    await press(page.locator('[data-go=retry]'))
    await page.clock.fastForward(17);await page.clock.fastForward(17)
    const reset=await page.evaluate(()=>row.tags)
    assert(reset.includes('0 / 14')&&reset.includes('28')&&!reset.some(t=>/ KILLS/.test(t)))
    path.retry=true
  }finally{await close()}
}
if(!preview)writeFileSync(dir+mode+'-'+action+'.json',JSON.stringify(data,null,2)+'\n',{flag:'wx'})
