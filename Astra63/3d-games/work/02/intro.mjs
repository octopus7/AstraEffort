// Observe the actual 2D HUD drawn by the shipping bundle, never alter game state.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [name,device='desktop',stage='after']=process.argv.slice(2)
assert(name)
const touch=device!=='desktop',before=stage==='before'
const size=({phone:[390,844],wide:[844,390],small:[320,568],mini:[568,320],tall:[360,800],tablet:[768,1024]})[device]||[1280,720]
const [width,height]=size,dir='evidence/'+name+'-'+device
mkdirSync(dir)
const {page,close,browser,errors}=await open({touch,width,height})
const log={width,height,version:browser.version(),errors}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  await page.evaluate(()=>{
    const hud=document.querySelector('#overlay').getContext('2d')
    const original=hud.fillText,clear=hud.clearRect
    window.labels=[]
    hud.fillText=function(...args){window.labels.push(String(args[0]));return original.apply(this,args)}
    hud.clearRect=function(...args){window.labels.length=0;return clear.apply(this,args)}
  })
  const advance=async(n,dt=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(dt)}
  const labels=()=>page.evaluate(()=>window.labels)
  const tap=async id=>touch?page.locator('#'+id).tap():page.keyboard.press({fire:'f',nova:'e',dodge:'Space',pausegame:'Escape'}[id])
  const shot=async key=>{
    log[key]=await labels()
    await page.screenshot({path:dir+'/'+key+'.png'})
    console.log(key,log[key].slice(-12).join(' '))
  }
  const hp=tags=>Number(tags[tags.indexOf('/ 100')-1])
  const ammo=tags=>Number(tags[tags.indexOf('PULSE RIFLE')+1])
  async function retry(){
    await tap('pausegame')
    await page.locator('[data-go=retry]').click()
    await advance(2,17)
  }
  const warn=async()=>{
    for(let i=0;i<75;i++){
      await advance(1)
      if((await labels()).includes('!'))return i+1
    }
    throw new Error('No first attack')
  }
  await page.locator('#start').click()
  await advance(2,17)
  await advance(14);await shot('opening')
  await tap('fire');await advance(1);await shot('tap')
  log.tapAmmo=ammo(await labels())
  await advance(6);log.releaseAmmo=ammo(await labels())
  await retry()
  log.warnFrame=await warn()
  await shot('warning')
  await advance(4);await shot('close')
  let n=4
  while(n<55 && hp(await labels())===100){await advance(1);n++}
  log.hurtFrame=n+log.warnFrame
  log.reactionMs=65*n
  await shot('hit')
  console.log({start:log.warnFrame,hurt:log.hurtFrame,ms:log.reactionMs,tap:log.tapAmmo,release:log.releaseAmmo})
  assert.equal(hp(await labels()),86)
  await retry()
  await warn()
  await advance(4)
  await tap('nova');await advance(1)
  await shot('blast')
  await advance(10);await shot('safe')
  assert.equal(hp(await labels()),100)
  await retry()
  await warn()
  await advance(3);await tap('dodge');await advance(10);await shot('dash')
  assert.equal(hp(await labels()),before&&device==='phone'?86:100)
  if(!before){
    assert.equal(log.tapAmmo,27)
    assert.equal(log.releaseAmmo,27)
    assert(log.reactionMs>=1600&&log.reactionMs<=2050)
    assert(log.warning.includes('DANGER'))
    assert(!log.dash.includes('DANGER')&&!log.blast.includes('DANGER'))
    // Firing before an attack keeps the regular timing, including after a pause.
    await retry()
    await advance(14);await tap('fire');await advance(1)
    await warn()
    await tap('pausegame');await advance(36)
    assert.equal((await page.locator('h2').innerText()).toLowerCase(),'paused')
    await page.locator('[data-go=resume]').click()
    await shot('resume')
    assert(log.resume.includes('DANGER'))
    n=0
    while(n<35&&hp(await labels())===100){await advance(1);n++}
    log.activeMs=n*65
    assert.equal(log.activeMs,650)
    assert.equal(hp(await labels()),86)
    // Walk out of the same warning, without relying on dash immunity.
    await retry()
    await warn()
    let contact
    if(touch){
      const session=await page.context().newCDPSession(page)
      const point=async(id,fraction,index)=>{
        const box=await page.locator('#'+id).boundingBox()
        return {x:box.x+box.width*fraction,y:box.y+box.height/2,id:index}
      }
      const right=await point('stick',.9,1),fire=await point('fire',.5,2)
      contact=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
      await contact('touchStart',right)
      await advance(11)
      await shot('walk')
      await contact('touchStart',right,fire)
      await advance(15)
      await shot('held')
      await contact('touchEnd')
    }else{
      await page.keyboard.down('d')
      await advance(11);await shot('walk')
      await page.keyboard.down('f')
      await advance(15);await shot('held')
      await page.keyboard.up('f');await page.keyboard.up('d')
    }
    assert(!log.walk.includes('DANGER'))
    assert.equal(hp(log.walk),100)
    assert(ammo(log.held)<25)
    await advance(7)
    log.released=await labels()
    assert.equal(ammo(log.held),ammo(log.released))
    console.log('Active',log.activeMs,'Walk HP',hp(log.walk),'Held and released ammo',ammo(log.held),ammo(log.released))
  }
  assert.deepEqual(errors,[])
}finally{
  writeFileSync(dir+'/report.json',JSON.stringify(log,null,2)+'\n')
  await close()
}
