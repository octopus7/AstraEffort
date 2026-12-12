import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import {serve} from '../serve.mjs'
import assert from 'node:assert/strict'
mkdirSync('.cache',{recursive:true})
export async function launch() {
  const server=await serve()
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
  console.log('Chrome',browser.version())
  const errors=[]
  const url='http://127.0.0.1:'+server.address().port+'/games/06/'
  async function open(width=1280,height=720,hasTouch=false) {
    const context=await browser.newContext({viewport:{width,height},hasTouch,isMobile:hasTouch})
    const page=await context.newPage()
    page.setDefaultTimeout(13000)
    page.on('pageerror',err=>{console.error('page error',err);errors.push(err.message)})
    page.on('console',m=>{
      if(m.type()==='error'||m.type()==='warning')console.log('Chrome',m.text().slice(0,1024))
      if(m.type()==='error')errors.push(m.text())
    })
    page.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('data:'))errors.push(r.url())})
    return page
  }
  async function close(){
    await browser.close();server.close()
    assert.deepEqual(errors,[])
  }
  return {open,close,url,errors}
}
export const shot=(page,name)=>page.screenshot({path:'.cache/'+name+'.png',animations:'disabled'})
