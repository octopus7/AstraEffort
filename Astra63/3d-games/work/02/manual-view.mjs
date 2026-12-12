// Real pointer events and the visible HUD, including pointer changes between
// animation frames. Record the beam, hit strokes, cursor, score and ammo.
import {open} from './browser.mjs'
import {installRayProbe} from './ray-probe.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [name,sz='1280',mode='strict',step='33']=process.argv.slice(2)
const width=+sz,height=width*9/16,u=width/1280,dt=+step
const dir='evidence/'+name+'-'+width
mkdirSync(dir)
const {page,browser,close,errors}=await open({width,height})
const result={width,height,dt,chrome:browser.version(),errors,reads:{},checks:[]}
const frame=async(n=1,ms=dt)=>{for(let i=0;i<n;i++)await page.clock.fastForward(ms)}
const near=(a,b,r=4)=>a&&b&&Math.hypot(a[0]-b[0],a[1]-b[1])<r
const check=(label,ok)=>result.checks.push({label,pass:!!ok})
const center=[665,348],right=[833,315],sky=[984,165],left=[496,316]
const move=([x,y])=>page.mouse.move(x*u,y*u)
const tap=([x,y])=>page.mouse.click(x*u,y*u)
const read=async(label,png=false)=>{
  const row=await page.evaluate(()=>{
    const {tags,...shown}=window.rendered
    return {...shown,ammo:+tags[tags.indexOf('PULSE RIFLE')+1],count:tags.find(x=>x.includes(' / 14')),score:tags[tags.indexOf('SCORE')+1],award:tags.find(x=>x.startsWith('+'))}
  })
  result.reads[label]=row
  if(png)await page.screenshot({path:dir+'/'+label+'.png'})
  return row
}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const start=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:start})
  await page.clock.pauseAt(new Date(+start+1000))
  await page.evaluate(installRayProbe,u)
  await page.evaluate(u=>{
    const c=document.querySelector('#overlay').getContext('2d')
    const {clearRect,fillText,beginPath,moveTo,lineTo,arc,stroke}=c
    let xy,seg=[]
    const point=(x,y)=>[x/u,y/u].map(p=>Math.round(p*100)/100)
    c.clearRect=function(...a){window.rendered={tags:[],crosses:[],...takeRays()};return clearRect.apply(this,a)}
    c.fillText=function(...a){rendered.tags.push(String(a[0]));return fillText.apply(this,a)}
    c.beginPath=function(){seg=[];xy=null;return beginPath.call(this)}
    c.moveTo=function(x,y){xy=point(x,y);return moveTo.call(this,x,y)}
    c.lineTo=function(x,y){const end=point(x,y);if(xy)seg.push([xy,end]);xy=end;return lineTo.call(this,x,y)}
    c.arc=function(x,y,r,...a){if(Math.abs(r/u-2.2)<.0001)rendered.cursor=point(x,y);return arc.call(this,x,y,r,...a)}
    let rays=[]
    c.stroke=function(){
      const col=this.strokeStyle
      for(const [a,b] of seg){
        const dx=Math.abs(a[0]-b[0]),dy=Math.abs(a[1]-b[1])
        if((col==='#f4f9ff'||col==='#ffbf36')&&dx>4&&dx<24&&Math.abs(dx-dy)<.025&&this.lineWidth/u>=2.45){
          rays.push(a)
          if(rays.length===4){
            const p=[0,1].map(i=>Math.round(rays.reduce((s,r)=>s+r[i],0)*25)/100)
            rendered.crosses.push({point:p,col})
            rays=[]
          }
        }
      }
      return stroke.call(this)
    }
  },u)
  let first=true
  async function reset(){
    if(first){await page.locator('#start').click();first=false}
    else {await page.keyboard.press('Escape');await page.locator('[data-go=retry]').click()}
    await frame(2,17);await move(center);await frame(14,65)
  }
  const aligned=r=>r.crosses.some(s=>near(s.point,r.beam,1))
  await reset()
  await tap(center);await move(right);await frame()
  const jump=await read('jump',true)
  check('a click lands at the pressed point before the next frame',jump.ammo===27&&near(jump.beam,center,3))
  check('new aim stays on the right',near(jump.cursor,right))
  check('impact stays with that beam',aligned(jump))
  await reset()
  await tap(sky);await move(center);await frame()
  const miss=await read('miss',true)
  check('a miss stays a miss after returning the pointer',miss.ammo===27&&near(miss.beam,sky)&&near(miss.cursor,center)&&!miss.crosses.length)
  await reset()
  await page.mouse.down();await frame()
  const down=await read('down',true)
  check('first held shot lands and shows a white confirmation',down.ammo===27&&aligned(down)&&down.crosses.some(c=>c.col==='#f4f9ff'))
  // Read one intermediate frame before the next scheduled shot (112ms).
  await move(left);await frame(1,66-Math.min(33,dt))
  const drift=await read('drift',true)
  check('beam recedes without leaving a detached flash',down.tail>150&&drift.tail<down.tail*.55&&drift.metres/down.metres>.45&&drift.metres/down.metres<.55&&!drift.flash)
  check('beam and visible flare tested against scene depth',down.beamDepth&&down.flash?.depth&&down.flash.lit>0)
  check('old hit does not follow pointer on the next frame',drift.ammo===27&&near(drift.cursor,left)&&drift.crosses.some(c=>near(c.point,down.beam,5)))
  let hold=drift
  for(let i=0;hold.ammo>26&&i<9;i++){await frame();hold=await read('hold'+i)}
  await page.mouse.up()
  check('subsequent held shots follow new aim',hold.ammo===26&&near(hold.beam,left,4)&&aligned(hold))
  await reset()
  await page.mouse.down();await move(right);await frame()
  const drag=await read('drag')
  check('drag starts at the pressed location',drag.ammo===27&&near(drag.beam,center,3)&&near(drag.cursor,right)&&aligned(drag))
  await frame(Math.ceil(112/dt)-1);await page.mouse.up()
  const next=await read('tracked')
  check('uninterrupted hold tracks the right enemy',next.ammo===26&&near(next.beam,right,4)&&aligned(next))
  await reset()
  const edge=[711,354]
  await tap(edge);await move(left);await frame()
  const rim=await read('rim',true)
  check('aim assist brings a glancing shot onto the creature',rim.ammo===27&&rim.beam?.[0]>667&&rim.beam[0]<695&&aligned(rim))
  await reset()
  for(let i=0;i<2;i++){await tap(center);await frame(Math.ceil(119/dt))}
  await tap(center);await move(right);await frame()
  const kill=await read('kill',true)
  check('third click kills original target',kill.ammo===25&&kill.count==='1 / 14'&&kill.award==='+100'&&near(kill.beam,center,6))
  check('gold confirmation at kill while aiming at another enemy',near(kill.cursor,right)&&aligned(kill)&&kill.crosses.some(c=>c.col==='#ffbf36'))
  await frame(Math.ceil(105/dt))
  const fade=await read('after',true)
  check('kill confirmation outlasts the tracer',!fade.beam&&fade.crosses.some(c=>c.col==='#ffbf36'&&near(c.point,kill.beam,7)))
  await frame(Math.ceil(180/dt))
  check('no stale mark after fade',!(await read('gone')).crosses.length)
  await reset()
  await page.keyboard.down('f')
  let auto
  for(let i=0;i<24;i++){await frame();auto=await read('auto'+i);if(auto.count==='1 / 14')break}
  await read('auto',true)
  await page.keyboard.up('f')
  check('auto aim acquires next enemy without claiming a hit there',auto.ammo===25&&auto.cursor&&!near(auto.cursor,auto.beam,105)&&aligned(auto))
  await reset()
  await move(sky);await page.keyboard.press('e');await frame()
  const pulse=await read('pulse',true)
  check('Pulse kills without a shot at the cursor',pulse.ammo===28&&pulse.count!=='0 / 14'&&!pulse.beam&&!pulse.crosses.length)
  check('no browser errors',!errors.length)
  const fail=result.checks.filter(x=>!x.pass)
  console.log(dir,result.checks.length-fail.length+'/'+result.checks.length,fail)
  if(mode==='strict')assert.equal(fail.length,0)
}finally{
  writeFileSync(dir+'/report.json',JSON.stringify(result,null,2)+'\n')
  await close()
}
