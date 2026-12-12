// Record an actual Hiveworld run. Only send visible inputs and read the HUD.
import {open} from './browser.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const [version,device='desktop',routes='strafe,hold']=process.argv.slice(2)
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
    const c=document.querySelector('#overlay').getContext('2d'),text=c.fillText,clear=c.clearRect
    c.clearRect=function(...args){window.labels=[];return clear.apply(this,args)}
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
    const l=window.labels,ix=l.findIndex(s=>s.startsWith('BROOD QUEEN'))
    return {hp:Number(l[l.indexOf('/ 100')-1]),streak:l[l.indexOf('STREAK')+1],boss:ix>=0?l[ix+1]:null,raid:l.find(s=>s.includes('STRIKE'))?l[l.indexOf('CORE STRIKE')+1]:null,buttons:document.getElementById('touch').className}
  })
  for(const route of routes.split(',')){
    await click('#missions')
    const card=page.locator('.mission').nth(3)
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
    let charge=-1,launch=-1,last='',first,turn=0
    const result={route,frames:[]};report.runs.push(result)
    const walk=['strafe','stop','dash','smart','reverse','wait','late','edge'].includes(route)
    for(let f=0;f<320;f++){
      if(slide){await contact('touchMove',fire,stick());slide=false}
      const walkFrame=route==='edge'&&f>=210?f-1:f
      if(walk&&!turn&&walkFrame%21===0){
        const n=walkFrame/21
        await dir(n%2?'d':'a')
        if(n%6===1)await skill('e')
      }
      const t=launch<0?-1:f-launch
      if(t===2&&route==='walk')await dir('d')
      if(t===8&&route==='pulse')await skill('e')
      if(t===7&&route==='sidestep')await skill('Space')
      if(t===10&&route==='dash')await skill('Space')
      if(t===16&&route==='late')await skill('Space')
      if(t===10&&route==='stop'){await dir('');turn=f}
      if(t===10&&route==='reverse'){await dir(key==='a'?'d':'a');turn=f}
      if(route==='wait'&&!turn&&last.startsWith('STOP')&&t>=11){result.response=last;turn=f;await dir('')}
      if(route==='smart'&&!turn&&/STOP|DASH|PULSE/.test(last)){
        result.response=last;turn=f
        if(last.includes('STOP'))await dir('')
        else await skill(last.includes('PULSE')?'e':'Space')
      }
      await page.clock.fastForward(65)
      if(f<135)continue
      const state=await read()
      const warn=state.boss?.startsWith('VOLLEY  ')
      if(charge<0&&!warn)continue
      if(charge<0){charge=f;first=state.hp;result.charge=f}
      if(!warn&&launch<0)result.launch=launch=f
      const tick=launch<0?f-charge-12:f-launch
      result.frames.push({f,t:tick,key,...state})
      last=state.boss||''
      if((['strafe','hold','smart','edge'].includes(route)?[-4,0,5,8,9,10,12,14,16,18,21]:[6,11,16,21]).includes(tick))
        await page.screenshot({path:out+'/'+route+'-'+tick+'.png'})
      if(route==='hold'&&tick===9){
        await release();await click('#pausegame')
        for(let i=0;i<22;i++)await page.clock.fastForward(65)
        assert.equal(await page.locator('h2').innerText(),'PAUSED')
        await click('[data-go=resume]')
        const resumed=await read()
        assert.equal(resumed.boss,state.boss);assert.equal(resumed.hp,state.hp)
        result.pause=true;await down()
      }
      if(tick>=25)break
    }
    await release()
    assert(launch>0)
    result.health=[first,result.frames.at(-1).hp]
    result.reacted=turn
    console.log(device,route,charge,launch,result.health,turn,result.frames[20].boss)
    await click('#pausegame');await click('[data-go=home]')
  }
  assert.deepEqual(errors,[])
}finally{
  writeFileSync(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await close()
}
