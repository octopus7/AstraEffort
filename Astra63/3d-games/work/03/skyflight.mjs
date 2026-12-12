import assert from 'node:assert/strict'
import {writeFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {server} from './server.mjs'
import {route} from './route.mjs'

// Measure the first red castle pixels in the unmodified browser screenshot.
// Only time and keyboard input are supplied to the game.
const before=process.argv.includes('--before'),phone=process.argv.includes('--phone')
const wide=process.argv.includes('--wide')
const folder='.cache/evidence/',id=(before?'old-':'')+(phone?'phone-':wide?'wide-':'')+'vista'
const viewport=phone?{width:390,height:844}:wide?{width:844,height:390}:{width:1280,height:720}
const web=server().listen(0,'127.0.0.1')
const chrome=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const result={viewport,version:chrome.version(),input:'standard flight replay',samples:[],errors:[]}
try{
  await mkdir(folder,{recursive:true})
  const page=await chrome.newPage({viewport,hasTouch:phone||wide,isMobile:phone||wide})
  const url='http://127.0.0.1:'+web.address().port+'/games/03/'
  page.on('pageerror',err=>result.errors.push(err.message))
  page.on('console',m=>{if(m.type()==='error')result.errors.push(m.text())})
  page.on('request',r=>{if(!r.url().startsWith(url))result.errors.push(r.url())})
  await page.addInitScript(()=>{
    let pending=[],t=0
    window.requestAnimationFrame=f=>pending.push(f)
    window.tick=()=>{t=t?t+60:performance.now();const todo=pending;pending=[];for(const f of todo)f(t)}
  })
  await page.goto(url)
  await page.evaluate(()=>document.fonts.ready)
  const tick=()=>page.evaluate(()=>window.tick())
  await tick()
  await page.keyboard.press('Enter')
  let prev=[]
  for(const [index,{buttons}] of route().steps.slice(0,57).entries()){
    for(const key of prev)if(!buttons.includes(key))await page.keyboard.up(key)
    for(const key of buttons)if(!prev.includes(key))await page.keyboard.down(key)
    prev=buttons
    await tick()
    if(index<42&&![11,23,31,33,35,37,39,41].includes(index))continue
    const pixels=await page.screenshot({path:folder+id+'-'+index+'.png'})
    const sample=await page.evaluate(async src=>{
      const image=new Image()
      image.src=src
      await image.decode()
      const w=image.width,h=image.height,canvas=document.createElement('canvas')
      canvas.width=w;canvas.height=h
      const ctx=canvas.getContext('2d')
      ctx.drawImage(image,0,0)
      const col=ctx.getImageData(w*.5,0,h*.06,h*.43)
      let red=null
      for(let i=0;i<col.data.length;i+=4){
        const [r,g,b]=col.data.subarray(i,i+3)
        if(r>155&&g<120&&b<130&&r-g>68){red=Math.floor(i/4/col.width);break}
      }
      const quest=document.querySelector('#quest')
      const box=quest.getBoundingClientRect(),bottom=Math.ceil(box.bottom)
      const crowded=['#stats','nav'].some(selector=>{
        const r=document.querySelector(selector).getBoundingClientRect()
        return box.left<r.right&&box.right>r.left&&box.top<r.bottom&&box.bottom>r.top
      })
      // On a touch screen the departure button replaces the keyboard hint.
      // Measure all visible instructions, excluding display:none boxes at (0, 0).
      const cues=[...document.querySelectorAll('#hint,#marker.depart')].filter(el=>el.getClientRects().length)
      const hintTop=cues.length?Math.round(Math.min(...cues.map(el=>el.getBoundingClientRect().top))):null
      return {quest:quest.textContent,bottom,red,gap:red===null?null:red-bottom,crowded,hintTop,cues:cues.map(el=>el.id)}
    },'data:image/png;base64,'+pixels.toString('base64'))
    result.samples.push({index,...sample})
    if(!before){
      assert.ok(!sample.crowded)
      if(index===11){
        assert.ok(sample.cues.includes('marker'),'departure button missing')
        assert.ok(sample.hintTop>viewport.height*.75,'hint is over the player')
      }
    }
    if(index===41)assert.equal(sample.quest,'Sunwell Ruins')
  }
  await writeFile(folder+id+'.json',JSON.stringify(result,null,2)+'\n')
  console.log(id,result.samples.map(s=>[s.index,s.gap]))
  assert.deepEqual(result.errors,[])
  if(!before)for(const s of result.samples)
    assert.ok(s.gap!==null&&s.gap>=8,JSON.stringify(s))
}finally{await chrome.close();web.close()}
