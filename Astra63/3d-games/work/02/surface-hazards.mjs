// Inspect each mission's first floor warning on a compact landscape viewport.
// The JPEG preview stream is ephemeral. Only the input and HUD report is kept.
import {open} from './browser.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {page,browser,errors,close}=await open({width:568,height:320,touch:true})
const report={version:browser.version(),checks:[],errors}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const date=new Date('2026-12-13T00:00:00Z')
  await page.clock.install({time:date});await page.clock.pauseAt(new Date(+date+1000))
  const tick=async(n=1,t=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(t)}
  await page.evaluate(()=>{
    const c=document.getElementById('overlay').getContext('2d'),draw=c.fillText,clear=c.clearRect
    c.clearRect=function(...a){window.printed=[];return clear.apply(this,a)}
    c.fillText=function(...a){window.printed.push(String(a[0]));return draw.apply(this,a)}
  })
  const tags=()=>page.evaluate(()=>window.printed)
  const tap=q=>page.locator(q).tap({timeout:3000})
  const input=await page.context().newCDPSession(page)
  const send=(type,...touchPoints)=>input.send('Input.dispatchTouchEvent',{type,touchPoints})
  const button=async id=>{const b=await page.locator('#'+id).boundingBox();return {x:b.x+b.width*.5,y:b.y+b.height*.5,id:1}}
  for(const [i,re] of [/SPORE RAIN/,/RELAY LOCK/,/RAPTOR AMBUSH|THORN ROOTS/,/CORE STRIKE/,/DECK STRIKE/].entries()){
    await tap('#missions');await page.locator('.mission').nth(i).tap()
    await tick(2,17)
    await send('touchStart',await button('fire'))
    let step=0
    for(;step<245;step+=4){
      await tick(4)
      if((await tags()).some(s=>re.test(s)))break
    }
    assert(step<245,'No alert in mission '+(i+1))
    await tick(5)
    const alert=await tags()
    assert(alert.some(s=>re.test(s)))
    if(process.argv.includes('--preview'))console.log('jpeg='+(await page.screenshot({type:'jpeg',quality:87})).toString('base64'))
    await send('touchMove',await button('dodge'));await tick(2)
    const cooldown=await page.locator('#dodge').getAttribute('data-time')
    assert(parseFloat(cooldown)>1.6)
    await send('touchEnd')
    await tick(22)
    const after=await tags()
    const health=a=>Number(a[a.indexOf('/ 100')-1])
    const row={mission:i+1,step:step+9,title:alert.find(s=>re.test(s)),hpBefore:health(alert),hpAfter:health(after),cooldown}
    assert.equal(row.hpAfter,row.hpBefore)
    report.checks.push(row)
    console.log(JSON.stringify(row))
    await tap('#pausegame')
    await tap('[data-go=home]')
  }
  assert.deepEqual(errors,[])
  const dir=process.argv[2]&&!process.argv[2].startsWith('-')?process.argv[2]:'round29'
  writeFileSync('evidence/'+dir+'/hazards-timing.json',JSON.stringify(report,null,2)+'\n',{flag:'wx'})
}finally{await close()}
