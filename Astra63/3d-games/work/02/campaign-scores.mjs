// Verify the on-screen ledger, using the visible mission score for every sum.
// Exercise a replacement clear, a lost/restarted second mission and a direct jump.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out='evidence/'+process.argv[2]
mkdirSync(out,{recursive:true})
const {page,close,errors,browser}=await open()
const trace=[],scores=[]
const number=s=>Number(s.replaceAll(',',''))
const sum=()=>scores.reduce((a,b)=>a+b,0)
const snap=async name=>page.screenshot({path:out+'/'+name+'.png'})
const go=async key=>page.locator('[data-go="'+key+'"]').click({timeout:4000})
const read=async sel=>(await page.locator(sel).innerText({timeout:2500})).trim()
const active=async()=>!!await page.locator('.playing').count()
async function tick(n,dt=65){for(let i=0;i<n;i++)await page.clock.fastForward(dt)}
async function play(i,slow=false){
  await tick(2,17)
  assert(await active())
  if(slow){
    await page.keyboard.down('f');await tick(4);await page.keyboard.up('f')
    await tick(53)
    await snap('expired')
  }
  await page.keyboard.down('f')
  for(let n=0;n<45;n++){
    const k=n%2?'d':'a'
    await page.keyboard.down(k)
    if(n%6===1)await page.keyboard.press('e')
    await tick(21)
    await page.keyboard.up(k)
    if(!await active())break
    if(i===4&&n===17)await snap('regent')
  }
  await page.keyboard.up('f')
  const title=await read('h2')
  assert.equal(title.toLowerCase(),i===4?'haven saved':'mission clear')
  const stats=await page.locator('.stats strong').allInnerTexts()
  const score=number(stats[0]),streak=number(stats[3])
  assert(score>0&&streak>=1&&streak<=23)
  return {score,streak,kills:stats[1],accuracy:stats[2]}
}
async function ledger(i,label,slow=false){
  const result=await play(i,slow)
  scores[i]=result.score
  const shown=(await page.locator('.journey .cleared strong').allInnerTexts()).map(number)
  assert.deepEqual(shown,scores)
  const bank=number(await read('.tally b'))
  assert.equal(bank,sum())
  await snap(label)
  trace.push({label,...result,bank,shown})
  console.log(label,result,bank)
}
async function resize(w,h,name){
  await page.setViewportSize({width:w,height:h})
  await tick(10)
  await snap(name)
  const box=await page.locator('.report').boundingBox()
  assert(box.x>=0&&box.y>=0&&box.x+box.width<=w+1&&box.y+box.height<=h+1,name+' overflow '+JSON.stringify(box))
}
try{
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const stamp=new Date('2026-12-12T10:00:00Z')
  await page.clock.install({time:stamp})
  await page.clock.pauseAt(new Date(+stamp+1000))
  await page.locator('#start').click()
  await ledger(0,'short-streak',true)
  const first=scores[0]
  await go('retry')
  await ledger(0,'earth')
  assert.notEqual(first,scores[0])
  await go('next');await tick(4)
  await page.keyboard.press('p')
  assert.equal(number(await read('.bank b')),sum())
  await go('retry');await tick(2,17)
  for(let n=0;n<50&&await active();n++)await tick(10)
  assert.equal((await read('h2')).toLowerCase(),'marine down')
  assert.equal(number(await read('.bank b')),sum())
  await snap('moon-down')
  trace.push({label:'Moon loss',bank:sum()})
  await go('retry')
  for(let i=1;i<=4;i++){
    await ledger(i,['','moon','viridia','hiveworld','colony'][i])
    if(i<4)await go('next')
  }
  assert.match(await read('.tally span'),/new campaign best/i)
  for(const [w,h] of [[390,844],[320,568],[844,390],[568,320],[1024,768],[1280,720]])await resize(w,h,'final-'+w)
  await go('replay')
  await tick(6)
  await page.keyboard.press('p')
  assert.equal(number(await read('.bank b')),0)
  await snap('new')
  await go('home')
  await page.reload()
  await tick(6)
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  await page.locator('#missions').click()
  const best=sum().toLocaleString('en-US')
  assert((await read('.kicker')).includes(best))
  const saved=(await page.locator('.mission small').allInnerTexts()).map(s=>number(s.split(' ').at(-1)))
  assert.deepEqual(saved,scores)
  await snap('saved')
  await go('4')
  const direct=await play(4)
  assert.equal(await page.locator('.journey,.tally').count(),0)
  await snap('standalone')
  await go('missions')
  assert((await read('.kicker')).includes(best))
  trace.push({label:'Standalone colony, campaign record unchanged',direct,saved,record:best})
  assert.deepEqual(errors,[])
  console.log('Ledger, retry, loss, reset, reload and standalone checks passed.')
}finally{
  writeFileSync(out+'/results.json',JSON.stringify({browser:browser.version(),trace,errors},null,2)+'\n')
  await close()
}
