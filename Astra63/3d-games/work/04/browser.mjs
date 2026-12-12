import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
export async function openGame(mobile=false,{preview=false,setup,auto=true}={}){
  const root=path.resolve(preview?'preview':'../../public/games/04')
  const server=createServer(async(req,res)=>{
    let name=decodeURI(req.url.split('?')[0]).split('/').at(-1)||'index.html'
    const types={'index.html':'text/html;charset=utf-8','walk.js':'text/javascript','lights.webp':'image/webp'}
    if(!Object.hasOwn(types,name)){res.writeHead(404);res.end();return}
    res.writeHead(200,{'Content-Type':types[name],'Cache-Control':'no-store'})
    res.end(await readFile(path.join(root,name)))
  })
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  let browser
  try{
    browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding','--enable-webgl']})
    const page=await browser.newPage(mobile?{isMobile:true,hasTouch:true,viewport:{width:390,height:844}}:{viewport:{width:1280,height:720}})
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    page.on('console',msg=>{if(msg.type()=='error'){errors.push(msg.text());console.error(msg.text())}else if(msg.type()=='warning')console.warn(msg.text())})
    if(setup)await setup(page)
    const begin=performance.now()
    for(let attempt=0;;attempt++){
      try{await page.goto('http://127.0.0.1:'+server.address().port+'/games/04/?inspect');break}
      catch(e){
        if(attempt>2||!e.message.includes('ERR_UNSAFE_PORT'))throw e
        await new Promise(r=>server.close(r))
        await new Promise(r=>server.listen(0,'127.0.0.1',r))
      }
    }
    if(auto){
      await page.waitForFunction(()=>document.body.classList.contains('failed')||window.walkTest&&walkTest.frame>=2,null,{timeout:40000})
      if(await page.locator('#retry').isVisible())throw new Error('Startup failed: '+await page.locator('#problem').innerText())
    }
    if(auto)console.log('ready ms',Math.round(performance.now()-begin))
    return {page,errors,close:async()=>{await browser.close();server.close()}}
  }catch(e){await browser?.close();server.close();throw e}
}

