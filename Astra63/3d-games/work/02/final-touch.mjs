// Pure touch campaign, through Chrome's input layer on the public build.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [name,sz='568x320']=process.argv.slice(2)
const [width,height]=sz.split('x').map(Number)
const out='evidence/'+name+'-'+sz
mkdirSync(out)
const {page,browser,errors,close}=await open({touch:true,width,height})
const report={version:browser.version(),width,height,errors,clears:[],actions:{dash:0,pulse:0}}
const tap=q=>page.locator(q).tap({timeout:4000})
const snap=q=>process.argv.includes('--lean')?undefined:page.screenshot({path:out+'/'+q+'.png'})
const tick=async(n,t=65)=>{for(let i=0;i<n;i++)await page.clock.fastForward(t)}
const active=async()=>!!await page.locator('body.playing').count()
const session=await page.context().newCDPSession(page)
const send=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
async function point(id,key=2,x=0){
  const b=await page.locator('#'+id).boundingBox()
  return {x:b.x+b.width*(.5+x*.38),y:b.y+b.height*.5,id:key}
}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T14:45:00Z')
  await page.clock.install({time:stamp});await page.clock.pauseAt(new Date(+stamp+1000))
  await tap('#start')
  let total=0
  for(let map=0;map<5;map++){
    await tick(2,17);assert(await active())
    const [left,right,fire,dash,pulse]=await Promise.all([point('stick',1,-1),point('stick',1,1),point('fire'),point('dodge'),point('nova')])
    await send('touchStart',left,fire)
    for(let n=0;n<48;n++){
      const dir=n%2?right:left
      if(n)await send('touchMove',dir,fire)
      let t=21,skill
      if(n%6===1)skill=pulse
      if(map===3&&(n===10||n===13)){
        const pre=n===10?8:7
        await tick(pre);t-=pre;skill=dash
      }
      if(skill&&await active()){
        await send('touchMove',dir,skill)
        report.actions[skill===pulse?'pulse':'dash']++
        await tick(1);t--
        if(await active())await send('touchMove',dir,fire)
      }
      await tick(t)
      if(!await active())break
      if(n===0||map===3&&n===9||map===4&&n===17)await snap('mission-'+(map+1)+'-'+n)
    }
    await send('touchEnd')
    const heading=await page.locator('h2').innerText({timeout:2500})
    const stats=await page.locator('.stats strong').allInnerTexts()
    const tally=await page.locator('.tally b').allInnerTexts()
    report.clears.push({map:map+1,heading,stats,tally})
    console.log(width,map+1,heading,stats,tally)
    await snap('report-'+(map+1))
    assert.equal(heading,map===4?'HAVEN SAVED':'MISSION CLEAR')
    total+=Number(stats[0].replaceAll(',',''))
    assert.equal(tally[0],total.toLocaleString('en-US'))
    if(map<4)await tap('[data-go=next]')
  }
  await tap('[data-go=replay]');await tick(4,17)
  await tap('#pausegame')
  assert.match(await page.locator('.kicker').innerText(),/EARTH/)
  assert.equal(await page.locator('.bank b').innerText(),'0')
  await tap('[data-go=home]');await page.reload();await tick(2)
  await tap('#missions')
  assert((await page.locator('.kicker').innerText()).includes(total.toLocaleString('en-US')))
  assert.equal(await page.locator('.mission small').count(),5)
  await snap('best')
  report.restarted=true;report.total=total
  assert.deepEqual(errors,[])
}finally{
  writeFileSync(out+'/report.json',JSON.stringify(report,null,2)+'\n')
  await close()
}
