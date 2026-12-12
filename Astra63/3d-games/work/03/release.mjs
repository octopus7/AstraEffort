// Run the shipped game at normal speed. This test never injects a clock or alters game state.
import {chromium} from 'playwright-core'
import {server,root} from './server.mjs'
import {fileURLToPath} from 'node:url'
import {readdir,readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const base='.cache/evidence/release'
await mkdir('.cache/evidence/',{recursive:true})
const log={start:new Date().toISOString(),files:[],total:0,initial:0,estimated:0,visits:[],errors:[]}
for(const name of await readdir(root)){
 const raw=await readFile(new URL(name,root)),size=raw.length
 const estimate=name.endsWith('.woff2')?size:gzipSync(raw).length
 log.files.push({name,size,sha256:createHash('sha256').update(raw).digest('hex')})
 log.total+=size
 if(name!=='fonts.txt'){log.estimated+=estimate;log.initial+=size}
}
const web=server().listen(0,'127.0.0.1')
await new Promise(r=>web.once('listening',r))
const chrome=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
log.chrome=chrome.version()
try{
 for(const local of [false,true]){
  const prefix=local?root.href:'http://127.0.0.1:'+web.address().port+'/games/03/'
  const url=prefix+(local?'index.html':''),which=local?'file':'http'
  const p=await chrome.newPage({viewport:{width:1280,height:720}})
  const visit={which,requests:[],failed:[],samples:[]}
  log.visits.push(visit)
  p.setDefaultTimeout(14000)
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
  p.on('requestfailed',r=>visit.failed.push([r.url(),r.failure().errorText]))
  p.on('request',r=>{
    if(!r.url().startsWith(prefix))log.errors.push('External dependency '+r.url())
    if(!visit.ready)visit.requests.push(r.url().slice(prefix.length)||'index.html')
  })
  const see=s=>p.locator(s).waitFor({state:'visible'})
  const shot=async name=>{
   const status=await p.evaluate(()=>({
    count:document.querySelector('#count').innerText,money:document.querySelector('#money').innerText,
    gl:document.querySelector('#scene').getContext('webgl2').getError()
   }))
   assert.equal(status.gl,0)
   visit.samples.push({name,...status})
   if(!process.argv.includes('--brief'))await p.screenshot({path:base+'-'+which+'-'+name+'.png'})
  }
  await p.goto(url)
  await see('#play')
  await p.evaluate(()=>document.fonts.ready)
  visit.titleRequests=visit.requests.slice()
  visit.titleBytes=log.files.filter(f=>visit.titleRequests.includes(f.name)).reduce((n,f)=>n+f.size,0)
  await shot('title')
  await p.getByRole('button',{name:'How to Play'}).click()
  await see('#copy li:first-child')
  await p.evaluate(()=>document.fonts.ready)
  visit.ready=true
  visit.fonts=await p.evaluate(()=>Array.from(document.fonts,f=>[f.family,f.status]))
  assert.ok(visit.fonts.length===2&&visit.fonts.every(f=>f[1]==='loaded'))
  assert.deepEqual(visit.requests.slice().sort(),log.files.filter(f=>f.name!=='fonts.txt').map(f=>f.name).sort())
  await p.keyboard.press('Enter')
  await see('#marker.depart')
  await p.keyboard.down('f')
  await see('#quest.flying')
  await p.keyboard.up('f')
  await shot('flight')
  await see('#hint.leap')
  await p.keyboard.press('Space')
  await p.waitForFunction(()=>document.querySelector('#count').textContent==='1 / 3')
  await p.keyboard.press('Escape')
  await see('#cover.manual #copy small')
  visit.saveNote=await p.innerText('#copy small')
  await shot('saved')
  await p.keyboard.press('Enter')
  await see('#hud')
  await p.reload()
  await see('#saveSummary')
  assert.equal(await p.innerText('#savedIsland'),'Sunwell Ruins')
  await p.keyboard.press('Enter')
  await see('#hud')
  await p.waitForFunction(()=>document.querySelector('#count').textContent==='1 / 3')
  await shot('restored')
  assert.deepEqual(visit.failed,[])
  assert.equal(visit.samples.at(-1).money,'3')
  console.log(which,visit.requests,visit.saveNote,visit.samples.at(-1))
  await p.close()
 }
 assert.deepEqual(log.errors,[])
 console.log('bytes',log.total,log.initial,log.estimated)
}finally{
 log.finished=new Date().toISOString()
 await writeFile(base+'.json',JSON.stringify(log,null,2)+'\n')
 await chrome.close();web.close()
}
