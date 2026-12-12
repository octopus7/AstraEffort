import { chromium } from 'playwright-core'
import { fileURLToPath,pathToFileURL } from 'node:url'
import { readFile,mkdir } from 'node:fs/promises'
import { join,extname } from 'node:path'
import { createServer } from 'node:http'
import { once } from 'node:events'

export async function browserTest(run,options={}) {
  const dir=fileURLToPath(new URL('../../public/games/05/',import.meta.url))
  const host=createServer(async (req,res)=>{
    try {
      let path=req.url.split('?')[0].replace(/^\/games\/05\//,'')||'index.html'
      if(!/^[a-zA-Z0-9_.-]+$/.test(path))throw Error('Unknown route')
      const data=await readFile(join(dir,path))
      res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2'})[extname(path)]||'text/plain')
      res.end(data)
    }catch{res.writeHead(404);res.end()}
  }).listen(0,'127.0.0.1')
  await once(host,'listening')
  let browser
  try{
    const url='http://127.0.0.1:'+host.address().port+'/games/05/'
    browser=await chromium.launch({channel:'chrome',headless:true, args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']})
    const page=await browser.newPage({viewport:options.viewport||{width:1280,height:720},deviceScaleFactor:1,hasTouch:!!options.touch})
    const errors=[],requests=[]
    page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
    page.on('console',m=>{if(['error','warning'].includes(m.type)){console.log(m.type(),m.text());if(m.type()==='error')errors.push(m.text())}})
    page.on('request',r=>requests.push(r.url()))
    // A production renderer may silently skip a material when its WebGL
    // program fails. Inspect the link result on every reload in the harness.
    await page.addInitScript(()=>{
      const p=WebGL2RenderingContext.prototype,link=p.linkProgram
      window.programReport={linked:0,failed:0,pending:0}
      p.linkProgram=function(program){
        link.call(this,program)
        const stats=window.programReport,ext=this.getExtension('KHR_parallel_shader_compile')
        stats.pending++
        const check=()=>{
          if(!this.isProgram(program)){stats.pending--;return}
          if(ext&&!this.getProgramParameter(program,ext.COMPLETION_STATUS_KHR)){
            requestAnimationFrame(check)
            return
          }
          stats.pending--
          if(this.getProgramParameter(program,this.LINK_STATUS))stats.linked++
          else{
            stats.failed++
            console.error('WebGL program failed',this.getProgramInfoLog(program),...this.getAttachedShaders(program).map(s=>this.getShaderInfoLog(s)))
          }
        }
        requestAnimationFrame(check)
      }
    })
    const now=Date.now()
    await page.goto(options.file?pathToFileURL(join(dir,'index.html')).href:url)
    await page.waitForSelector('#loading',{state:'detached',timeout:30000})
    await page.waitForFunction(()=>document.querySelector('#station').textContent.length>1)
    if(errors.length)throw new Error(errors.join('\n'))
    const loadedMs=Date.now()-now
    console.log('Loaded',loadedMs,'ms',await page.evaluate(()=>{const gl=document.querySelector('#world').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}))
    await mkdir('checks',{recursive:true})
    await run(page,{url,requests,errors,loadedMs})
    await page.waitForFunction(()=>window.programReport.pending===0)
    console.log('Final WebGL programs',await page.evaluate(()=>window.programReport))
    if(errors.length) throw new Error(errors.join('\n'))
  }finally{if(browser)await browser.close();host.close()}
}
