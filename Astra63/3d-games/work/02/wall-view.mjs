// Record an actual Colony run. Only send visible inputs and read the HUD.
import {open} from './browser.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const [version,device='desktop',routes='hold,glide,wait']=process.argv.slice(2)
const [width,height]=({compact:[480,320],classic:[640,480],desktop:[1280,720],mini:[568,320],phone:[390,844],wide:[844,390],small:[320,568],thin:[360,960]})[device]
const touch=device!=='desktop',out='evidence/'+version+'-'+device
mkdirSync(out)
const {page,close,browser,errors}=await open({width,height,touch})
const report={width,height,chrome:browser.version(),errors,runs:[]}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp});await page.clock.pauseAt(new Date(+stamp+1000))
  await page.evaluate(()=>{
    const c=document.querySelector('#overlay').getContext('2d'),text=c.fillText,clear=c.clearRect,box=c.fillRect,stroke=c.stroke
    c.clearRect=function(...args){window.labels=[];window.lane=null;window.pink=0;return clear.apply(this,args)}
    c.fillRect=function(x,y,w,h){
      if(c.fillStyle==='#44ffae')window.lane={x:x+w/2,width:w}
      if(c.fillStyle==='#f4f9ff'&&window.lane&&!window.lane.p&&h>w)window.lane.p=x+w/2
      return box.apply(this,arguments)
    }
    c.stroke=function(){if(c.strokeStyle==='#ff8ba5')window.pink++;return stroke.apply(this,arguments)}
    c.fillText=function(...args){window.labels.push(String(args[0]));return text.apply(this,args)}
  })
  const click=async selector=>touch?page.locator(selector).tap():page.locator(selector).click()
  const session=touch?await page.context().newCDPSession(page):null
  const contact=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  const at=async(id,key=1,dx=0)=>{
    const b=await page.locator('#'+id).boundingBox()
    return {x:b.x+b.width*(.5+dx),y:b.y+b.height/2,id:key}
  }
  const read=()=>page.evaluate(()=>{
    const l=window.labels,ix=l.findIndex(s=>s.startsWith('HIVE REGENT'))
    return {hp:Number(l[l.indexOf('/ 100')-1]),streak:l[l.indexOf('STREAK')+1],boss:ix>=0?l[ix+1]:null,phase:ix>=0?l[ix]:null,lane:window.lane,wisps:window.pink,alerts:l.filter(q=>/WALL|WISP|[0-9]s$|GAP|DASH|LEFT|RIGHT|HOLD|ALIGN|CENTER|PULSE|BRAKE/.test(q)),buttons:document.getElementById('touch').className}
  })
  for(const route of routes.split(',')){
    await click('#missions')
    const card=page.locator('.mission').nth(4)
    if(touch)await card.tap();else await card.click()
    for(let i=0;i<2;i++)await page.clock.fastForward(17)
    const fire=touch&&await at('fire'),dash=touch&&await at('dodge'),pulse=touch&&await at('nova')
    const left=touch&&await at('stick',2,-.4),right=touch&&await at('stick',2,.4),idle=touch&&await at('stick',2,0)
    let key='',slide=false
    const stick=()=>key==='a'?left:key==='d'?right:idle
    const down=()=>touch?contact('touchStart',fire,stick()):page.keyboard.down('f')
    const release=async()=>{if(touch)await contact('touchEnd');else{await page.keyboard.up('f');if(key)await page.keyboard.up(key)}}
    const dir=async k=>{
      if(k===key)return
      if(!touch&&key)await page.keyboard.up(key)
      key=k
      if(touch)await contact('touchMove',fire,stick())
      else if(k)await page.keyboard.down(k)
    }
    const skill=async k=>{
      if(touch){await contact('touchMove',k==='e'?pulse:dash,stick());slide=true}
      else await page.keyboard.press(k)
    }
    await down()
    const result={route,frames:[]};report.runs.push(result)
    let born=-1,wall=0,start=0,prev=null,first,gate='',events=[]
    const snap=t=>page.screenshot({path:out+'/'+route+'-'+t+'.png'})
    for(let f=0;f<605;f++){
      if(slide){await contact('touchMove',fire,stick());slide=false}
      if(born<0&&f%21===0){
        const n=f/21
        await dir(n%2?'d':'a')
        if(n%6===1&&n<13)await skill('e')
      }
      let t=born<0?-1:f-born
      if(t===1)await dir('')
      if(t===4&&['glide','dash','walk','brake','pass','manual'].includes(route))await dir(gate)
      if(t===10&&['glide','brake','pass','manual'].includes(route))await dir('')
      if(t===10&&route==='dash')await dir('')
      if(t===12&&['dash','glide','wait'].includes(route))await skill('Space')
      if(t===12&&route==='manual'){await dir(gate);await skill('Space')}
      if(t===13&&route==='manual')await dir('')
      if(t===16&&route==='pulse')await skill('e')
      if(t===17&&route==='walk')await dir('')
      if(route==='combo'&&t===108)await skill('e')
      if(route==='counter'&&t===108)await skill('Space')
      if(route==='smart'&&prev){
        if(!prev.lane||prev.boss==='STOP'||prev.boss==='IN GAP')await dir('')
        else if(prev.age>=3)await dir(gate)
        if(prev.alerts.includes('WISP FIRE')&&t>=99&&!result.pulse){
          await skill('e');result.pulse=t
        }
      }
      await page.clock.fastForward(65)
      if(f<265)continue
      const state=await read()
      if(!state.boss&&born>=0)break
      if(!state.lane&&born<0)continue
      if(state.lane&&!prev?.lane){
        wall++;start=f
        gate=state.lane.x<state.lane.p?'a':'d'
        if(born<0){first=state.hp;born=result.start=f;t=0;result.gate=gate}
      }
      const frame={f,t,key,wall,age:f-start,...state}
      result.frames.push(frame)
      if(!prev||state.hp!==prev.hp||!!state.lane!==!!prev.lane||!!state.wisps!==!!prev.wisps)events.push([t,state.hp,state.boss,state.wisps])
      if((['hold','glide','pass'].includes(route)?[3,9,12,15,18,21,24,28]:[9,17,24,28,32,97,112,116,117]).includes(t)||
         t>28&&([107,111,123].includes(t)||state.lane&&(!prev?.wisps&&state.wisps||[6,14,19].includes(f-start))||prev.hp!==state.hp))await snap(t)
      if(route==='wait'&&t===18){
        await release();await click('#pausegame')
        for(let i=0;i<30;i++)await page.clock.fastForward(65)
        assert.equal(await page.locator('h2').innerText(),'PAUSED')
        await click('[data-go=resume]')
        const after=await read()
        assert.deepEqual(after.alerts,state.alerts)
        assert.equal(after.hp,state.hp)
        assert.deepEqual(after.lane,state.lane)
        result.pause=true
        await down()
      }
      prev=frame
      if(t>=28&&!['hold','pass','smart','counter','combo'].includes(route)||t>135)break
    }
    await release()
    assert(born>0)
    result.health=[first,result.frames.at(-1).hp]
    if(route==='smart'){
      assert(result.frames.some(r=>r.age>3&&r.key))
      assert(result.frames.some(r=>r.boss==='STOP'))
      assert(!result.frames.some(r=>r.lane&&r.alerts.includes('WALL CLEARED')))
      assert.equal(result.health[0],result.health[1])
    }
    console.log(device,route,born,result.gate,result.health,events.filter(e=>e[0]>100&&e[0]<=122))
    if(await page.locator('.playing').count())await click('#pausegame')
    await click('[data-go=home]')
  }
  assert.deepEqual(errors,[])
}finally{
  writeFileSync(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await close()
}
