// Read back the uniforms of actual main-pass draw calls on every livery.
import {chromium} from 'playwright-core'
import {Color} from 'three'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {paints} from './src/paints.js'
import {serve} from './server.mjs'
const browser=await chromium.launch({channel:'chrome',headless:true})
const server=await serve()
const report={utc:new Date().toISOString(),browser:browser.version(),paints:[],errors:[]}
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  await p.addInitScript(()=>{
    let f,t,read
    window.requestAnimationFrame=fn=>{f=fn;return 1}
    const gl=WebGL2RenderingContext.prototype,draw=gl.drawArrays
    gl.drawArrays=function(...args){
      if(read&&args[0]===this.TRIANGLES&&!this.getParameter(this.FRAMEBUFFER_BINDING)){
        const program=this.getParameter(this.CURRENT_PROGRAM)
        const loc=this.getUniformLocation(program,'intake')
        const get=name=>this.getUniform(program,this.getUniformLocation(program,name))
        if(loc)read.push({body:[...this.getUniform(program,loc)],paint:[...get('diffuse')],
          finish:get('roughness'),coat:get('clearcoatRoughness')})
      }
      return draw.apply(this,args)
    }
    window.pull=()=>{
      if(!t){t=performance.now();f(t)}
      t+=100
      read=[]
      f(t)
      const rows=read
      read=null
      return {name:document.querySelector('#paintName').textContent,rows,
        error:document.querySelector('canvas').getContext('webgl2').getError()}
    }
  })
  await p.goto(server.url)
  for(let i=0;i<=paints.length;i++){
    if(i)await p.keyboard.press('ArrowRight')
    const shot=await p.evaluate(()=>pull())
    const [num,name,body,roof]=paints[i%paints.length]
    assert.equal(shot.error,0)
    assert.equal(shot.name,num+' '+name)
    const tops=shot.rows.filter(r=>r.body.some(c=>c!==0))
    assert.equal(tops.length,1)
    const [top]=tops
    const value=a=>'#'+new Color().fromArray(a).getHexString()
    const row={name:shot.name,draws:shot.rows.length,intake:value(top.body),roof:value(top.paint),
      roughness:top.finish,clearcoat:top.coat}
    report.paints.push(row)
    assert.equal(row.intake,body);assert.equal(row.roof,roof)
    assert(Math.abs(row.roughness-.315)<.00001&&Math.abs(row.clearcoat-.115)<.00001)
  }
  assert.deepEqual(report.errors,[])
  console.table(report.paints)
  writeFileSync('review/round-'+(process.argv[2]||'034')+'/intake.json',JSON.stringify(report,null,2),{flag:'wx'})
}finally{server.close();await browser.close()}
