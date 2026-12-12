// Play using rendered menus. Close tabs between clears to exercise persistence.
import {open} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out='evidence/'+process.argv[2],baseline=process.argv.includes('baseline')
mkdirSync(out)
const {page:host,close,browser}=await open(),base=host.url()
const traces=[],errors=[],scores=[],maps=['EARTH','MOON','VIRIDIA','HIVEWORLD','COLONY']
const context=await browser.newContext({viewport:{width:1280,height:720}})
let page
const read=s=>page.locator(s).innerText({timeout:3000}).then(x=>x.trim())
const num=x=>Number(x.replaceAll(',',''))
const sum=()=>scores.reduce((a,b)=>a+b,0)
const trace=(step,report={})=>{traces.push({step,...report});console.log(step,report)}
const snap=async name=>process.argv.includes('--lean')?undefined:page.screenshot({path:out+'/'+name+'.png'})
const click=key=>page.locator(key.startsWith('#')?key:'[data-go="'+key+'"]').click({timeout:4000})
const active=async()=>!!await page.locator('body.playing').count()
async function tick(n,dt=65){for(let i=0;i<n;i++)await page.clock.fastForward(dt)}
async function reopen(label){
  if(page)await page.close()
  page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(base)
  await page.evaluate(()=>document.fonts.ready)
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  const time=new Date('2026-12-12T13:00:00Z')
  await page.clock.install({time})
  await page.clock.pauseAt(new Date(+time+1000))
  const buttons=await page.locator('#primary button:visible').allInnerTexts()
  trace(label,{buttons})
  await snap(label)
  if(!scores.length||scores.length===5||baseline)assert.match(buttons[0],/START CAMPAIGN/i)
  else {
    assert.match(buttons[0],/CONTINUE/i)
    assert(buttons[0].includes(maps[scores.length])&&buttons[0].includes(sum().toLocaleString('en-US')))
    assert(buttons[1].includes('NEW CAMPAIGN'))
  }
}
async function verifyPause(i,reason){
  await tick(4,17);assert(await active())
  await page.keyboard.press('Escape')
  const name=await read('.kicker'),bank=num(await read('.bank b'))
  assert(name.includes(maps[i]))
  assert.equal(bank,sum())
  trace(reason,{name,bank})
  await snap(reason)
}
async function clear(i,standalone=false,slow=false){
  await tick(2,17);assert(await active())
  if(slow){
    await page.keyboard.down('f');await tick(4);await page.keyboard.up('f');await tick(53)
  }
  await page.keyboard.down('f')
  for(let n=0;n<45;n++){
    const key=n%2?'d':'a'
    await page.keyboard.down(key)
    if(n%6===1)await page.keyboard.press('e')
    await tick(21)
    await page.keyboard.up(key)
    if(!await active())break
  }
  await page.keyboard.up('f')
  assert.equal((await read('h2')).toLowerCase(),i===4?'haven saved':'mission clear')
  const score=num((await page.locator('.stats strong').allInnerTexts())[0])
  assert(score>0)
  if(standalone){assert.equal(await page.locator('.journey').count(),0);trace('Single mission',{i,score});return}
  scores[i]=score
  const shown=(await page.locator('.journey .cleared strong').allInnerTexts()).map(num)
  assert.deepEqual(shown,scores)
  const bank=num(await read('.tally b')),status=await read('.tally span')
  assert.equal(bank,sum())
  if(!baseline&&i<4)assert.match(status,/saved/i)
  trace('Cleared '+maps[i],{bank,shown,status})
  await snap('cleared-'+i+'-'+score)
}
try{
  await reopen('first')
  await click('#start');await clear(0)
  await reopen('returned')
  if(baseline){
    await click('#missions')
    assert((await read('.mission small')).includes(scores[0].toLocaleString('en-US')))
    trace('Saved Earth best',{best:await read('.mission small')})
    await click('back');await click('#start');scores.length=0
    await verifyPause(0,'reset-to-earth')
  }else{
    await page.keyboard.press('Enter')
    await verifyPause(1,'moon-continued')
    await click('retry');await tick(2,17)
    for(let n=0;n<50&&await active();n++)await tick(10)
    assert.equal((await read('h2')).toLowerCase(),'marine down')
    assert.equal(num(await read('.bank b')),sum())
    await reopen('after-loss')
    await click('#start');await clear(1)
    await click('next');await tick(17)
    await snap('viridia-before-close')
    await reopen('after-mid-mission')
    await click('#audio');await click('#missions');await click('4');await clear(4,true)
    await click('replay')
    assert.match(await read('h2'),/new campaign/i)
    await page.keyboard.press('Escape')
    assert((await read('#start')).includes('VIRIDIA'))
    await reopen('after-standalone')
    await click('#start');await clear(2)
    await click('home')
    assert((await read('#start')).includes('HIVEWORLD'))
    await click('#start');await clear(3)
    await reopen('before-colony')
    await click('#start');await clear(4)
    assert.match(await read('.tally span'),/new campaign best/i)
    await reopen('finished')
    await click('#missions')
    const best=sum().toLocaleString('en-US')
    assert((await read('.kicker')).includes(best))
    trace('Campaign saved and Continue removed',{best})
    await click('back');scores.length=0;await click('#start')
    await clear(0);await click('next');await clear(1)
    await click('home');await click('#replay')
    await snap('new-campaign-confirm')
    assert.match(await read('h2'),/new campaign/i)
    await page.keyboard.press('Enter')
    assert((await read('#start')).includes('VIRIDIA'))
    await click('#replay');await click('fresh')
    await tick(4);await page.keyboard.press('Escape')
    assert.equal(num(await read('.bank b')),0)
    await reopen('new-run-interrupted')
    await click('#replay');await click('fresh');scores.length=0;await clear(0,false,true)
    await reopen('new-run-cleared')
    const first=scores[0]
    await click('#start');await verifyPause(1,'new-moon')
    await click('home');await click('#replay');await click('fresh')
    scores.length=0;await clear(0,false,true);await click('retry');await clear(0)
    assert.notEqual(scores[0],first)
    await reopen('after-replay')
    await click('#start');await verifyPause(1,'replay-moon')
    await click('home');await click('#missions')
    assert((await read('.kicker')).includes(best))
    trace('Replay replaced earlier Earth score, record preserved',{first,score:scores[0],best})
  }
  assert.deepEqual(errors,[])
  trace('Complete')
}finally{
  writeFileSync(out+'/report.json',JSON.stringify({version:browser.version(),baseline,traces,errors},null,2)+'\n')
  await close()
}
