// Wall-clock playthrough using the default browser clock and unmodified saves.
import {chromium} from 'playwright-core'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {server} from './server.mjs'
const web=server().listen(0,'127.0.0.1')
const chrome=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const base='http://127.0.0.1:'+web.address().port+'/games/03/'
const log={browser:chrome.version(),clock:'native requestAnimationFrame',events:[],errors:[]}
try{
  const p=await chrome.newPage({viewport:{width:1280,height:720}})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('request',r=>{if(!r.url().startsWith(base))log.errors.push(r.url())})
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  p.setDefaultTimeout(12000)
  await p.goto(base)
  await p.locator('#play').click()
  // Sample brief cues at display cadence, including the first launch frame.
  const stamp=async label=>log.events.push({label,...await p.evaluate(()=>({ms:Math.round(performance.now()),hint:document.querySelector('#hint').innerText,quest:document.querySelector('#quest').innerText}))})
  const shown=selector=>p.waitForFunction(s=>!!document.querySelector(s)?.offsetWidth,selector)
  await p.keyboard.down('w')
  await shown('#quest.flying')
  await stamp('launch')
  await p.keyboard.up('w')
  await p.waitForTimeout(190)
  await p.keyboard.press('Space')
  await p.waitForFunction(()=>document.querySelector('#quest').innerText==='Whale Song')
  await stamp('song')
  await p.waitForTimeout(1200)
  await p.keyboard.down('a')
  await stamp('bank')
  await shown('#hint.aligned')
  await p.waitForTimeout(150)
  await p.keyboard.up('a')
  await shown('#event.caught')
  await stamp('caught')
  await p.waitForFunction(()=>!document.querySelector('#quest.flying'))
  await stamp('land')
  const start=log.events[0].ms
  for(const e of log.events)e.ms-=start
  assert.ok(log.events[2].ms>1160)
  const slot=()=>p.evaluate(()=>['','.blue'].map(k=>JSON.parse(localStorage.getItem('astra-arcade.skybound.03.v1'+k))))
  log.slots=await slot()
  assert.equal(log.slots[0][9],1);assert.equal(log.slots[0][3],0);assert.equal(log.slots[1],null)
  await p.reload()
  await p.locator('#saveSummary').waitFor({state:'visible'})
  assert.equal(await p.locator('#savedIsland').innerText(),'Sunwell Ruins')
  assert.deepEqual(await slot(),log.slots)
  assert.deepEqual(log.errors,[])
  log.restored=true
  console.log(log.events)
}finally{
  await mkdir('.cache/evidence/',{recursive:true})
  await writeFile('.cache/evidence/surge-live.json',JSON.stringify(log,null,2)+'\n')
  await chrome.close();web.close()
}
