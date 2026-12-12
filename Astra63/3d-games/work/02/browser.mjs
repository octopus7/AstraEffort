import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import fs from 'node:fs'
import {resolve,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
export const pub=resolve('../../public/games/02')
export async function open({width=1280,height=720,touch=false,file=false}={}){
  const server=createServer((request,response)=>{
    let path=new URL(request.url,'http://localhost').pathname
    const name=path.endsWith('/')?'index.html':basename(path)
    const target=resolve(pub,name)
    if(!fs.existsSync(target)||!fs.statSync(target).isFile()){
      response.writeHead(404);response.end();return
    }
    const types={html:'text/html',woff2:'font/woff2',js:'text/javascript',css:'text/css',webp:'image/webp',avif:'image/avif',svg:'image/svg+xml'}
    response.writeHead(200,{'Content-Type':types[name.split('.').pop()]||'text/plain'})
    fs.createReadStream(target).pipe(response)
  })
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const errors=[]
  page.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text());if(m.type()==='error')errors.push(m.text())})
  page.on('pageerror',e=>{console.log('ERROR',e);errors.push(e.message)})
  const base='http://127.0.0.1:'+server.address().port+'/games/02/'
  await page.goto(file?'file:///'+pub.replaceAll('\\','/')+'/index.html':base)
  await page.evaluate(()=>document.fonts.ready)
  const click=id=>page.locator('#'+id).click({timeout:4000})
  const deploy=async i=>{
    if(i===undefined)await click('start')
    else{
      await click('missions')
      await page.locator('.mission').nth(i).click({timeout:4000})
    }
    await page.waitForSelector('.playing',{timeout:7000})
  }
  const close=async()=>{await browser.close();server.close()}
  fs.mkdirSync('evidence',{recursive:true})
  return {page,browser,close,errors,click,deploy}
}
