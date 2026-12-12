// Test the four public files in a fresh profile at a different relative prefix, with no inspector.
import {chromium} from 'playwright-core'
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'
const dir='survey/'+process.argv[2]
await mkdir(dir)
const mime={'index.html':'text/html;charset=utf-8','walk.js':'text/javascript','lights.webp':'image/webp','LICENSE.txt':'text/plain'}
const root='../../public/games/04/'
const fields=await readdir(root)
assert.deepEqual(fields.slice().sort(),Object.keys(mime).sort())
const files={},info={},path='/local-check/arcade/nested/04/'
let bytes=0
for(const file of fields){
  const blob=files[path+file]=await readFile(root+file)
  assert(blob.equals(await readFile('preview/'+file)))
  info[file]={bytes:blob.length,sha256:createHash('sha256').update(blob).digest('hex')}
  bytes+=blob.length
}
const requests=[],errors=[]
const server=createServer((req,res)=>{
  const file=req.url
  requests.push(file)
  if(!Object.hasOwn(files,file)){res.writeHead(404);res.end();return}
  res.writeHead(200,{'content-type':mime[file.slice(path.length)],'cache-control':'no-store'})
  res.end(files[file])
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const endpoint='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-webgl','--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await page.route('**/*',route=>{
  const url=route.request().url()
  if(url.startsWith(endpoint+path))return route.continue()
  errors.push(url)
  return route.abort()
})
const result={at:new Date().toISOString(),version:browser.version(),bytes,info,requests,errors}
const ready=async()=>page.waitForFunction(()=>!document.querySelector('#start').disabled,{},{timeout:15000})
const save=async id=>{if(!process.argv.includes('--no-images'))await page.screenshot({path:dir+'/'+id+'.png'})}
const spot=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('astra:neon-walk:1:spot')))
try{
  const start=performance.now()
  await page.goto(endpoint+path+'index.html')
  await ready()
  result.readyMs=Math.round(performance.now()-start)
  assert(await page.evaluate(()=>!window.walkTest))
  assert.deepEqual(requests.slice().sort(),['index.html','lights.webp','walk.js'].map(f=>path+f))
  assert.equal(await page.locator('#start').textContent(),'Start walking')
  await save('menu')
  await page.click('#start')
  await page.keyboard.down('w')
  await page.waitForTimeout(2167)
  await page.keyboard.up('w')
  await save('walk')
  await page.keyboard.press('m')
  await page.keyboard.press('Escape')
  await page.waitForSelector('#home')
  result.spot=await spot()
  assert(result.spot[1]<13.5)
  await page.reload()
  await ready()
  assert.equal(await page.locator('#start').textContent(),'Resume walk')
  assert.deepEqual(await spot(),result.spot)
  assert(await page.evaluate(()=>document.body.classList.contains('muted')))
  await save('loaded')
  await page.click('#start')
  await page.keyboard.press('m')
  await page.keyboard.down('s')
  await page.waitForTimeout(823)
  await page.keyboard.up('s')
  await save('matte')
  await page.keyboard.press('Escape')
  await page.waitForSelector('#home')
  result.continued=await spot()
  assert(result.continued[1]>result.spot[1]+.85)
  await page.click('#home')
  await page.waitForTimeout(472)
  assert.equal(await spot(),null)
  assert(await page.evaluate(()=>document.body.classList.contains('playing')&&!document.body.classList.contains('muted')))
  await save('home')
  assert.deepEqual(errors,[])
  result.pass=true
}finally{
  await writeFile(dir+'/package.json',JSON.stringify(result,null,2))
  console.log(result)
  await browser.close()
  server.close()
}
