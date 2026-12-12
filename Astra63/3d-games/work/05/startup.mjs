import {browserTest} from './browser.mjs'
import {writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
const tag=process.argv[2]||'start',report={start:new Date(),loads:[]}
await browserTest(async(page,{errors,loadedMs})=>{
  report.loadedMs=loadedMs
  await page.addInitScript(()=>{
    const stamp=()=>Math.round(performance.now())
    const m=window.first={stages:[],costs:{},events:[],display:0}
    const canvas=HTMLCanvasElement.prototype,context=canvas.getContext
    canvas.getContext=function(...args){
      const t=stamp(),r=context.apply(this,args)
      if(args[0]==='webgl2'&&!m.gl){m.gl=t;m.glReady=stamp()}
      return r
    }
    const p=WebGL2RenderingContext.prototype
    for(const key of ['texImage2D','texSubImage2D','bufferData','getProgramParameter','getShaderParameter','linkProgram','getUniformLocation','getActiveUniform','compileShader','drawElements','drawArrays']){
      const fn=p[key]
      p[key]=function(...args){
        if(m.display)return fn.apply(this,args)
        const t=performance.now(),r=fn.apply(this,args)
        if(!m[key])m[key]=Math.round(t)
        m.costs[key]=(m.costs[key]||0)+performance.now()-t
        return r
      }
    }
    const observer=new MutationObserver(()=>{
      const node=document.getElementById('loadingMsg')
      if(node){
        if(m.stages.at(-1)?.msg!==node.textContent)m.stages.push({msg:node.textContent,t:stamp()})
      }else if(m.stages.length){
        m.removed=stamp()
        observer.disconnect()
        requestAnimationFrame(()=>requestAnimationFrame(()=>{m.display=stamp()}))
      }
    })
    observer.observe(document,{subtree:true,childList:true})
    new PerformanceObserver(e=>{for(const t of e.getEntries())if(!m.display)m.events.push([Math.round(t.startTime),Math.round(t.duration)])}).observe({type:'longtask',buffered:true})
  })
  for(let i=0;i<3;i++){
    await page.reload()
    await page.waitForFunction(()=>window.first.display>0)
    const data=await page.evaluate(()=>({...window.first,programs:window.programReport,paint:performance.getEntriesByType('paint').map(e=>[e.name,Math.round(e.startTime)])}))
    assert.equal(data.programs.failed,0)
    console.log(data.gl,data.glReady,data.bufferData,data.linkProgram,data.removed,data.display,data.stages)
    report.loads.push(data)
  }
  report.end=new Date();report.errors=errors
  await writeFile('checks/'+tag+'-start.json',JSON.stringify(report,null,2))
})
