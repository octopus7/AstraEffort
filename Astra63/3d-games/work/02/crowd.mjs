// Drive normal desktop and touch inputs. Observe the rendered text bounds on
// each frame without setting any combat state or adding hooks to the game.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [prefix,device='desktop',phase='after']=process.argv.slice(2)
assert(prefix)
const [width,height]={desktop:[1280,720],phone:[390,844],small:[320,568],wide:[844,390]}[device]
const touch=device!=='desktop',dir='evidence/'+prefix+'-'+device
mkdirSync(dir)
const {page,close,errors,browser}=await open({width,height,touch})
const report={width,height,browser:browser.version(),errors,shots:[],summaries:[],samples:[]}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp});await page.clock.pauseAt(new Date(+stamp+1000))
  await page.evaluate(()=>{
    const c=document.querySelector('#overlay').getContext('2d')
    const scale=Math.max(.64,Math.min(innerWidth/1280,innerHeight/720))
    let row
    const clear=c.clearRect,fill=c.fillText,arc=c.arc
    c.clearRect=function(...args){
      row=window.hud={scores:[],warnings:[],labels:[]}
      return clear.apply(c,args)
    }
    c.fillText=function(...args){
      const [msg,x,y]=args,tag=String(msg)
      row.labels.push(tag)
      if(/^\+\d/.test(tag)){
        const l=c.measureText(msg).width/2
        const cx=c.textAlign==='right'?x-l:c.textAlign==='left'?x+l:x
        row.scores.push({x:cx,y,dx:l,dy:10*scale,text:msg})
      }
      if(tag==='!')row.warnings.push({x,y,dx:20*scale,dy:20*scale})
      return fill.apply(c,args)
    }
    c.arc=function(...args){
      const [x,y,r]=args
      if(Math.abs(r-2.2*scale)<1e-5)row.aim={x,y,dx:19*scale,dy:19*scale}
      return arc.apply(c,args)
    }
  })
  const tick=async(n,dt=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(dt)}
  const shot=async name=>{
    await page.screenshot({path:dir+'/'+name+'.png'})
    report.shots.push(name)
  }
  const hits=(a,b)=>b&&Math.abs(a.x-b.x)<a.dx+b.dx&&Math.abs(a.y-b.y)<a.dy+b.dy
  for(const mode of ['pulse','fire']){
    if(mode==='pulse')await page.locator('#start').click()
    else{
      await page.keyboard.press('Escape')
      await page.locator('[data-go=retry]').click()
    }
    await tick(2,17)
    const total={mode,frames:0,numbers:0,stacked:0,reticle:0,warning:0,outside:0,warnPairs:0,warningAim:0,warningCount:0,peak:0}
    let session,point
    if(touch){
      session=await page.context().newCDPSession(page)
      const box=await page.locator('#fire').boundingBox()
      point={x:box.x+box.width*.5,y:box.y+box.height*.5,id:1}
    }
    const start=mode==='pulse'?123:102
    for(let n=1;n<=start+(mode==='pulse'?23:50);n++){
      if(n===start){
        if(mode==='pulse')touch?await page.locator('#nova').tap():await page.keyboard.press('e')
        else if(touch)await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]})
        else await page.keyboard.down('f')
      }
      await tick(1)
      const row=await page.evaluate(()=>window.hud)
      assert(row.labels.includes('EARTH'))
      total.frames++;total.numbers+=row.scores.length
      total.peak=Math.max(total.peak,row.scores.length)
      const score=row.labels[row.labels.indexOf('STREAK')-2]
      const kills=row.labels.find(s=>s.endsWith(' / 14'))
      if(n===start-1||n===start+16||n===start+45){
        const prefix=n<start?'before':n===start+16?'after':'end'
        total[prefix]={score,kills,hp:row.labels[row.labels.indexOf('/ 100')-1]}
      }
      if(n===start+2&&mode==='pulse'&&phase!=='before'){
        assert(row.labels.includes('5 KILLS'))
        assert.deepEqual(row.scores.map(s=>s.text),['+1,400'])
      }
      for(const [i,s] of row.scores.entries()){
        if(row.scores.slice(i+1).some(t=>hits(s,t)))total.stacked++
        if(hits(s,row.aim))total.reticle++
        if(row.warnings.some(t=>hits(s,t)))total.warning++
        if(s.x<s.dx||s.x>width-s.dx||s.y<s.dy||s.y>height-s.dy)total.outside++
      }
      for(const [i,s] of row.warnings.entries()){
        total.warningCount++
        if(row.warnings.slice(i+1).some(t=>hits(s,t)))total.warnPairs++
        if(hits(s,row.aim))total.warningAim++
      }
      if(row.scores.length||row.warnings.length){
        delete row.labels
        report.samples.push({mode,n,...row})
      }
      const names=mode==='pulse'?{'-3':'crowd',0:'cast',2:'wave',4:'impact',8:'total',12:'settle'}:{4:'single',9:'double',13:'triple',17:'four',23:'chain',31:'fifth',44:'released'}
      if(names[n-start])await shot(names[n-start])
    }
    if(mode==='fire'){
      if(touch)await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      else await page.keyboard.up('f')
    }
    report.summaries.push(total)
    console.log(device,JSON.stringify(total))
  }
  await page.keyboard.press('Escape')
  assert.equal((await page.locator('h2').innerText()).toLowerCase(),'paused')
  assert.deepEqual(errors,[])
  if(phase!=='before'){
    assert.deepEqual(report.summaries[0].after,{score:'1,400',kills:'5 / 14',hp:'58'})
    assert.deepEqual(report.summaries[1].end,{score:'1,800',kills:'6 / 14',hp:'72'})
    assert.equal(report.summaries[1].numbers,72)
    for(const t of report.summaries){
      assert(t.numbers>0)
      for(const k of ['stacked','reticle','warning','outside','warnPairs','warningAim'])assert.equal(t[k],0,t.mode+' '+k)
    }
  }
}finally{
  writeFileSync(dir+'/report.json',JSON.stringify(report,null,2)+'\n')
  await close()
}
