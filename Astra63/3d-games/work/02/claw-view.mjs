// Enter the first Viridia pack using game controls. Read visible HUD text
// and geometry without inspecting or modifying the game's internal state.
import {open} from './browser.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const [version,device='phone',paths='hold,dash,pulse,guide',side='right']=process.argv.slice(2)
const [width,height]=({phone:[390,844],small:[320,568],tall:[360,800],mini:[568,320],wide:[844,390],desktop:[1280,720]})[device]
const dir='evidence/'+version+'-'+device+'-'+side,touch=device!=='desktop'
mkdirSync(dir)
const {page,browser,close,errors}=await open({width,height,touch})
const log={device,width,height,version:browser.version(),touch,side,errors,runs:[]}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const t=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:t});await page.clock.pauseAt(new Date(+t+1000))
  await page.evaluate(()=>{
    const c=document.querySelector('#overlay').getContext('2d')
    const {clearRect,arc,fillText,stroke,beginPath,moveTo,lineTo}=c
    const u=Math.max(.64,Math.min(innerWidth/1280,innerHeight/720))
    let path
    c.clearRect=function(...a){window.row={labels:[],icons:[],marks:[],rects:[]};return clearRect.apply(this,a)}
    c.arc=function(x,y,r,...a){
      if(Math.abs(r-2.2*u)<.001)row.cursor=[x,y]
      return arc.call(this,x,y,r,...a)
    }
    c.beginPath=function(){path=[];return beginPath.call(this)}
    c.moveTo=function(x,y){path.push([x,y]);return moveTo.call(this,x,y)}
    c.lineTo=function(x,y){path.push([x,y]);return lineTo.call(this,x,y)}
    c.stroke=function(){
      if(this.strokeStyle==='#ff7449')row.marks.push(path)
      return stroke.call(this)
    }
    c.fillText=function(txt,x,y,...a){
      const s=String(txt)
      row.labels.push(s)
      if(s==='!')row.icons.push([x,y])
      if(/^(RAPTOR|SKITTER|TITAN|DANGER|.*LEFT|RIGHT.*|DASH.*|PULSE NOW|EVADE|MOVE|[01]\.\ds)$/.test(s)){
        const w=this.measureText(s).width
        row.rects.push({s,x,y,w})
      }
      return fillText.call(this,txt,x,y,...a)
    }
  })
  const session=await page.context().newCDPSession(page)
  let touching=false
  const send=(type,...touchPoints)=>{
    touching=type!=='touchEnd'
    return session.send('Input.dispatchTouchEvent',{type,touchPoints})
  }
  const pad=async(x=0,y=0)=>{
    const b=await page.locator('#stick').boundingBox()
    return {x:b.x+b.width*(.5+.4*x),y:b.y+b.height*(.5+.4*y),id:1}
  }
  const step=async(ms=65)=>page.clock.fastForward(ms)
  const click=selector=>touch?page.locator(selector).tap():page.locator(selector).click()
  const horizontal=side==='right'?'d':'a'
  const release=async()=>touch?touching&&send('touchEnd'):Promise.all(['a','d','w'].map(key=>page.keyboard.up(key)))
  for(const type of paths.split(',')){
    await click('#missions')
    const m=page.locator('.mission').nth(2)
    await (touch?m.tap():m.click())
    await step(17);await step(17)
    if(touch)await send('touchStart',await pad(side==='right'?1:-1))
    else await page.keyboard.down(horizontal)
    const run={type,frames:[]}
    log.runs.push(run)
    let start,command
    for(let i=0;i<93;i++){
      if(i===21){
        if(touch)await send('touchMove',await pad(0,-1))
        else{await release();await page.keyboard.down('w')}
      }
      if(i===26)await release()
      if(start&&i===start+4){
        const prev=run.frames.at(-1)
        command=prev.cue
        const key=command?.includes('LEFT')?'a':command?.includes('RIGHT')?'d':null
        if(type==='guide'&&key){
          if(touch)await send('touchStart',await pad(key==='d'?1:-1))
          else await page.keyboard.down(key)
        }
        if(type==='pulse'||type==='guide'&&command?.includes('PULSE')){
          if(touch)await click('#nova');else await page.keyboard.press('e')
        }
        if(type==='dash'||type==='guide'&&command?.includes('DASH')){
          if(touch&&type==='guide'&&key){
            const b=await page.locator('#dodge').boundingBox()
            await send('touchStart',await pad(key==='d'?1:-1),{x:b.x+b.width*.5,y:b.y+b.height*.5,id:2})
          }else if(touch)await click('#dodge')
          else await page.keyboard.press('Space')
        }
        run.command=command
      }
      if(start&&i===start+7&&type==='guide')await release()
      await step()
      const data=await page.evaluate(()=>row)
      const {labels,icons,marks,rects,cursor}=data
      const cue=labels.find(s=>/^(<< .*LEFT|.*RIGHT >>|PULSE NOW|EVADE|MOVE BACK|DASH NOW)$/.test(s))
      const hp=+labels[labels.indexOf('/ 100')-1]
      if(i>=49&&icons.length&&!start){start=i;run.start=i;run.pre=hp}
      const f={i,hp,cue,foe:labels.find(s=>/^(RAPTOR|SKITTER|TITAN)$/.test(s)),eta:labels.find(s=>/^[01]\.\ds$/.test(s)),icons,marks,cursor,rects}
      run.frames.push(f)
      if((start&&[0,3,6,10].includes(i-start)||type==='hold'&&[55,60,63].includes(i)))
        await page.screenshot({path:dir+'/'+type+'-'+i+'.png'})
      if(start&&i===start+11)break
    }
    run.post=run.frames.at(-1).hp
    console.log(device,side,type,start,run.pre,run.post,command,run.frames.filter(f=>f.i>=49&&f.icons.length).map(f=>f.i+':'+(f.foe||'!')+'/'+f.hp).join(','))
    await release()
    await click('#pausegame');await click('[data-go=home]')
  }
  assert.deepEqual(errors,[])
}finally{
  writeFileSync(dir+'/report.json',JSON.stringify(log,null,2)+'\n')
  await close()
}
