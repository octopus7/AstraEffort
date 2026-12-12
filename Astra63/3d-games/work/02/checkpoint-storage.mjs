import {open} from './browser.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const dir='evidence/'+process.argv[2],baseline=process.argv.includes('baseline')
mkdirSync(dir)
const {page:host,browser,close}=await open()
const errors=[],cases=[]
const url=host.url(),store='xeno-siege-02-v1'
const get=(page,s)=>page.locator(s).innerText({timeout:2500})
async function ready(ctx){
  const page=await ctx.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(url);await page.evaluate(()=>document.fonts.ready)
  await page.waitForFunction(()=>typeof window.Xeno==='function')
  return page
}
async function first(page){
  const time=new Date('2026-12-12T13:00:00Z')
  await page.clock.install({time})
  await page.clock.pauseAt(new Date(+time+1000))
  await page.locator('#start').click()
  await page.clock.fastForward(17);await page.clock.fastForward(17)
  await page.keyboard.down('f')
  for(let n=0;n<45;n++){
    const k=n%2?'d':'a'
    await page.keyboard.down(k)
    if(n%6===1)await page.keyboard.press('e')
    for(let i=0;i<21;i++)await page.clock.fastForward(65)
    await page.keyboard.up(k)
    if(!await page.locator('body.playing').count())break
  }
  await page.keyboard.up('f')
  assert.equal(await get(page,'h2'),'MISSION CLEAR')
  assert.equal(await get(page,'.tally b'),'5,500')
  return await get(page,'.tally span')
}
try{
  const ctx=await browser.newContext()
  const other=await ready(ctx),game=await ready(ctx)
  assert.match(await first(game),/SAVED/)
  const before=await get(other,'#start')
  await other.locator('#audio').click()
  await other.reload()
  const after=await get(other,'#start')
  const snapshot={test:'Second tab mutes after Earth',before,after}
  cases.push(snapshot);console.log(snapshot)
  if(!process.argv.includes('--lean'))await other.screenshot({path:dir+'/second.png'})
  if(baseline)assert.equal(after,'START CAMPAIGN')
  else{
    assert.match(before,/MOON.*5,500/)
    assert.equal(after,before)
    assert.equal(await game.locator('#audio').getAttribute('aria-label'),'Enable sound')
    await game.locator('[data-go=home]').click()
    assert.equal(await get(game,'#start'),after)
  }
  await ctx.close()
  for(const blocked of ['denied','quota']){
    const ctx=await browser.newContext()
    await ctx.addInitScript(mode=>{
      if(mode==='denied')Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage disabled','SecurityError')}})
      else Storage.prototype.setItem=()=>{throw new DOMException('Storage full','QuotaExceededError')}
    },blocked)
    const page=await ready(ctx),status=await first(page)
    assert.equal(status,'SESSION ONLY')
    if(!process.argv.includes('--lean'))await page.screenshot({path:dir+'/'+blocked+'.png'})
    await page.locator('[data-go=home]').click()
    const tab=await get(page,'#start')
    assert.match(tab,/MOON.*5,500/)
    await page.locator('#start').click()
    for(let n=0;n<5;n++)await page.clock.fastForward(17)
    await page.keyboard.press('Escape')
    assert.equal(await get(page,'.bank b'),'5,500')
    await page.close()
    const fresh=await ready(ctx),newTab=await get(fresh,'#start')
    assert.equal(newTab,'START CAMPAIGN')
    const record={blocked,status,tab,newTab}
    cases.push(record);console.log(record)
    await ctx.close()
  }
  assert.deepEqual(errors,[])
}finally{
  writeFileSync(dir+'/report.json',JSON.stringify({browser:browser.version(),baseline,cases,errors},null,2)+'\n')
  await close()
}
