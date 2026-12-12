import {serve} from './server.mjs'
import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir='review/round-'+(process.argv[2]||'current')
mkdirSync(dir,{recursive:true})
const server=await serve(),browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const runs=[],errors=[],n=Number(process.argv[4])||6
try{
  for(let i=0;i<n;i++){
    const c=await browser.newContext({viewport:{width:1280,height:720}})
    const p=await c.newPage()
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await p.addInitScript(()=>{
      const start=performance.now()
      const metrics=window.measure={init:start}
      const observer=new MutationObserver(()=>{
        if(!metrics.home&&document.body?.dataset.mode==='home'){
          metrics.home=performance.now()
          observer.disconnect()
          requestAnimationFrame(()=>{
            metrics.afterRender=performance.now()
            requestAnimationFrame(()=>{metrics.ready=performance.now()})
          })
        }
      })
      observer.observe(document,{subtree:true,attributeFilter:['data-mode']})
      const proto=WebGL2RenderingContext.prototype
      const first=(method,label)=>{
        const fn=proto[method]
        proto[method]=function(...args){
          metrics[label]=performance.now()
          proto[method]=fn
          return fn.apply(this,args)
        }
      }
      first('getParameter','context')
      first('compileShader','compile')
      first('drawElements','draw')
      first('drawArrays','drawArrays')
    })
    await p.goto(server.url)
    await p.waitForFunction(()=>window.measure.ready)
    const row=await p.evaluate(()=>{
      const nav=performance.getEntriesByType('navigation')[0]
      return {...window.measure,dom:nav.domContentLoadedEventEnd,script:performance.getEntriesByType('resource').find(e=>e.name.endsWith('/orbit.js')).responseEnd}
    })
    for(const name of Object.keys(row))row[name]=Math.round(row[name])
    row.prep=row.home-row.context;row.firstFrame=row.afterRender-row.home
    console.log(i,row);runs.push(row)
    await c.close()
  }
  assert.deepEqual(errors,[])
  function summarize(samples){
    return Object.fromEntries(Object.keys(samples[0]).map(k=>{
      const vals=samples.map(s=>s[k]).sort((a,b)=>a-b)
      return [k,(vals[vals.length>>1]+vals[(vals.length-1)>>1])/2]
    }))
  }
  const result={utc:new Date().toISOString(),browser:browser.version(),viewport:[1280,720],runs,median:summarize(runs),warmMedian:summarize(runs.slice(1)),errors}
  console.log('median',result.median)
  writeFileSync(dir+'/startup-'+(process.argv[3]||'run')+'.json',JSON.stringify(result,null,2))
}finally{await browser.close();server.close()}
