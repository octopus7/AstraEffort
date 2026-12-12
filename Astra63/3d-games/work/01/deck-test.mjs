// Read the actual body-local eye positions from the racing game, then
// compare its analytical visibility to exact batched-mesh intersections.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

function verify(frames,roof=false){
  const body=makeCar().root.children[0]
  body.updateMatrixWorld(true)
  const pieces=body.children.filter(o=>o.isMesh&&o.material.color)
  const coats=pieces.filter(o=>roof?o.material.userData.intake:o.material.defines?.BODY_PAINT!==undefined)
  const spread=[],parts=[]
  for(const o of pieces){
    const p=o.geometry.attributes.position
    for(let i=0;i<p.count;i+=3){
      const y=Math.max(...[0,1,2].map(k=>p.getY(i+k)))
      if(y<(roof?1.62:1.196))continue
      const z=p.getZ(i)
      const mast=y>1.8||p.getX(i)>.43&&z>.395&&z<.51&&y>=1.68
      if(roof&&!(mast||Math.abs(p.getX(i))<.41&&z<.4&&z>-.26&&!o.material.userData.intake))continue
      parts.push(mast?'aerial':roof?'intake':z<1.635?'cabin':Math.abs(p.getX(i))>1.18?'tip':o.material.clearcoat===.78?'foil':'post')
      spread.push(...p.array.subarray(i*3,i*3+9))
    }
  }
  const shell=new T.BufferGeometry()
  shell.setAttribute('position',new T.Float32BufferAttribute(spread,3))
  const blocker=new T.Mesh(shell,new T.MeshBasicMaterial({side:T.DoubleSide}))
  const down=new T.Vector3(0,-1,0),ray=new T.Raycaster(undefined,down,.001,2.5)
  const samples=[]
  for(let i=0;i<60;i++)for(let j=0;j<21;j++){
    const x=(i-29.5)*(roof?.024:.033),z=roof?-.23+j*.047:1.575+j*.027
    ray.set(new T.Vector3(x,roof?2.3:1.207,z),down)
    const hit=ray.intersectObjects(coats,false)[0]
    if(!hit||hit.normal.y<.86||hit.point.y<1.09)continue
    // A ray landing on the metal base is not seeing a lacquered receiver.
    if(roof?ray.intersectObject(blocker,false)[0]?.distance<hit.distance:
      Math.abs(Math.abs(x)-.718)<.08&&Math.abs(z-1.862)<.174)continue
    samples.push([hit.point,hit.normal.normalize()])
  }
  const position=[],direction=[],truth=[],labels=[]
  for(const frame of frames){
    const eye=frame.local?new T.Vector3().fromArray(frame.local):new T.Vector3().fromArray(frame.eye).applyMatrix4(new T.Matrix4().fromArray(frame.matrix).invert())
    frame.local=eye.toArray()
    delete frame.eye;delete frame.matrix
    for(const [p,n] of samples){
      const r=p.clone().sub(eye).normalize().reflect(n)
      ray.set(p,r)
      const hit=ray.intersectObject(blocker,false)[0]
      truth.push(hit?0:1);labels.push(hit?parts[hit.faceIndex]:'open')
      position.push(...p.toArray());direction.push(...r.toArray())
    }
  }
  const count=truth.length,w=256,h=Math.ceil(count/w)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('direction',new T.Float32BufferAttribute(direction,3))
  const mat=new T.ShaderMaterial({
    vertexShader:deckGL+'attribute vec3 direction; varying vec3 value;void main(){value='+(roof?'roofView':'deckView')+'(position,direction,vec2(.315,.115));gl_PointSize=1.;gl_Position=vec4((vec2(gl_VertexID%256,gl_VertexID/256)+.5)*2./vec2(256.,'+h+'.)-1.,0.,1.);}',
    fragmentShader:'varying vec3 value;void main(){gl_FragColor=vec4(value,1.);}'
  })
  const m=new T.Points(geo,mat)
  m.frustumCulled=false
  const renderer=new T.WebGLRenderer(),out=new T.WebGLRenderTarget(w,h,{depthBuffer:false})
  const data=new Uint8Array(w*h*4)
  renderer.setRenderTarget(out)
  renderer.render(m,new T.Camera())
  renderer.readRenderTargetPixels(out,0,0,w,h,data)
  const n=samples.length
  const wrongByPart={},bad=[]
  let wrong=0,empty=0,covered=0,ambient=0
  for(const [idx,pose] of frames.entries()){
    pose.wrong=pose.unblocked=pose.blocked=pose.missed=pose.falseShadow=0
    for(let k=idx*n;k<(idx+1)*n;k++){
      const cls=labels[k],a=data[k*4]/255,v=data[k*4+2]/255
      if(!data[k*4+3])empty++
      const part=wrongByPart[cls]??={tested:0,wrong:0}
      part.tested++;ambient+=a
      if(truth[k])pose.unblocked++
      else{pose.blocked++;covered++}
      if(+(v>=(roof?.5:.524))!==truth[k]){
        part.wrong++;pose.wrong++;wrong++
        if(truth[k])pose.falseShadow++
        else pose.missed++
        if(Math.abs(v-.524)>.14&&bad.filter(o=>o[0]===pose.name&&o[1]===cls).length<3)
          bad.push([pose.name,cls,v,position.slice(3*k,3*k+3),direction.slice(3*k,3*k+3)])
      }
    }
  }
  return {triangles:parts.length,samples:n,count,wrong,covered,wrongByPart,ambient:ambient/count,empty,frames,bad,glError:renderer.getContext().getError()}
}
const {outputFiles}=await build({stdin:{contents:`
import * as T from 'three'
import {makeCar} from './src/vehicle.js'
import {deckGL} from './src/coachshade.js'
window.verify=${verify.toString()}
`,resolveDir:process.cwd()},bundle:true,minify:true,write:false})
const dir='review/round-'+(process.argv[2]||'034')
mkdirSync(dir,{recursive:true})
const server=await serve(),browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.addInitScript(()=>{
    let f,t,pose,watch=false
    window.requestAnimationFrame=cb=>{f=cb;return 1}
    const gl=WebGL2RenderingContext.prototype,draw=gl.drawArrays
    gl.drawArrays=function(...a){
      if(watch&&!pose&&!this.getParameter(this.FRAMEBUFFER_BINDING)){
        const prog=this.getParameter(this.CURRENT_PROGRAM)
        const value=name=>{
          const loc=this.getUniformLocation(prog,name)
          return loc?this.getUniform(prog,loc):null
        }
        if(value('clearcoat')===1&&a[2]>2000){
          pose={matrix:[...value('modelViewMatrix')],eye:[0,0,0]}
        }
      }
      return draw.apply(this,a)
    }
    window.advance=n=>{
      if(!t){t=performance.now();f(t)}
      pose=null
      while(n--){t+=100;watch=n===0;f(t)}
      return {...pose,time:document.querySelector('#elapsed').textContent,speed:document.querySelector('#kph').textContent}
    }
  })
  const lab=process.argv[3]==='lab',fixed=lab||process.argv[3]==='aligned'
  if(!fixed)await p.goto(server.url)
  const frames=[],step=async(name,n)=>{
    const value=await p.evaluate(n=>advance(n),n)
    if(name){assert(value.matrix);frames.push({name,...value})}
  }
  if(fixed)frames.push(...JSON.parse(readFileSync(dir+'/deck-first.json','utf8')).frames)
  else{
    await step(null,1);await p.keyboard.press('ArrowRight');await step(null,1)
    await p.keyboard.press('Enter');await p.keyboard.down('ArrowUp')
    await step('start',2);await step('sweep',3);await step('rear',3);await step('chase',62)
    await p.keyboard.down('ArrowRight');await p.keyboard.down('Space');await step('drift',5)
    await p.keyboard.up('Space');await p.keyboard.up('ArrowRight');await step('exit',6)
    assert.equal(frames[4].time,'00:04.042')
  }
  await p.addScriptTag({content:outputFiles[0].text})
  const result=await p.evaluate(frames=>verify(frames),frames)
  const roof=await p.evaluate(frames=>verify(frames,true),result.frames)
  Object.assign(result,{utc:new Date().toISOString(),browser:browser.version(),fixed,errors})
  if(lab){
    console.log('Roof',roof.covered,roof.wrong,roof.wrongByPart)
    console.log(roof.bad.filter(o=>o[1]===(process.argv[4]||'open')).map(o=>o.flat().map(e=>typeof e==='number'?Math.round(e*1000):e).join(' ')).join('\n'))
    console.log(result.wrong,result.wrongByPart)
    console.log(result.bad.filter(o=>o[1]===(process.argv[4]||'open')).map(o=>o.flat().map(e=>typeof e==='number'?Math.round(e*1000):e).join(' ')).join('\n'))
  }else{
    console.log('Roof',roof.covered,roof.wrong,roof.wrongByPart)
    console.log({...result,bad:result.bad.slice(0,2)})
    result.roof=roof
    writeFileSync(dir+'/deck-'+(process.argv[3]||'proof')+'.json',JSON.stringify(result,null,2),{flag:'wx'})
  }
  assert.deepEqual(errors,[]);assert.equal(result.glError,0);assert.equal(result.empty,0)
  assert.equal(roof.glError,0);assert.equal(roof.empty,0)
  assert(result.covered>500&&result.wrong/result.count<.04)
  assert(roof.covered>150&&roof.wrong/roof.count<.04)
  assert(roof.wrongByPart.intake.wrong/roof.wrongByPart.intake.tested<.08)
}finally{await browser.close();server.close()}
