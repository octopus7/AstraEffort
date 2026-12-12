// Exercise the actual track generator in Chrome, then read the original
// driving PNGs without editing or replacing the browser's evidence.
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {writeFileSync} from 'node:fs'
import {pixels} from './png-reader.mjs'
import assert from 'node:assert/strict'

function inspectCourse(){
  let solids=0,triangles=0,simplified=0,indexBytes=0,maxSurface=0,flagFaces=0,boards=0,flags=0,banners=0,segments=0,joints=0,feet=0,boardFeet=0
  let normalError=0,anchorError=0,seam=0,faceError=0,minGap=Infinity,maxGap=-Infinity
  const value=(attr,i)=>new T.Vector3().fromBufferAttribute(attr,i)
  const mean=(attr,i,n)=>{
    const result=new T.Vector3()
    for(let j=0;j<n;j++)result.add(value(attr,i+j))
    return result.divideScalar(n)
  }
  const testFoot=(pos,i,s,d)=>{
    const p=mean(pos,i,8),h=groundY(p.x,p.z,s,d)
    if(!Number.isFinite(h))throw Error('Unexpected foot beyond terrain '+s)
    anchorError=Math.max(anchorError,Math.abs(p.y+.17-h))
    feet++
  }
  for(let start=-100;start<=3300;start+=100){
    const group=new T.Group()
    courseFurniture(group,start)
    const list=bends.flatMap(b=>b.arrows.filter(s=>s>=start&&s<start+100).map(s=>[s,b.dir]))
    let count=0
    for(const mesh of group.children){
      const g=mesh.geometry,{position,normal,coating,uv}=g.attributes
      if(coating){
        if(!mesh.material.isMeshPhysicalMaterial||mesh.layers.isEnabled(1))throw Error('PBR/probe conflict')
        solids++;triangles+=g.drawRange.count/3
        const full=g.drawRange.count
        mesh.onBeforeRender(null,null,{isOrthographicCamera:true})
        simplified+=g.drawRange.count/3
        indexBytes+=g.drawRange.count*g.index.array.BYTES_PER_ELEMENT
        if(g.drawRange.start!==full||full+g.drawRange.count!==g.index.count)throw Error('Shadow range')
        for(let s=start-200;s<=start+150;s+=.5){
          mesh.onBeforeRender(null,null,{station:s})
          const {start:a,count:n}=g.drawRange
          if(n<0||a+n>g.index.count||a%3||n%3||n>full)throw Error('Detail range')
          maxSurface=Math.max(maxSurface,n/3)
        }
        if(++count!==1)throw Error('Duplicate draw within tile')
        for(let i=0;i<normal.count;i++){
          normalError=Math.max(normalError,Math.abs(value(normal,i).length()-1))
          if(!(coating.getY(i)>.27&&coating.getY(i)<.89))throw Error('Coating')
        }
        continue
      }
      if(!mesh.layers.isEnabled(1))throw Error('Missing decal in probe')
      const width=mesh.material.uniforms.art.value.image.width
      if(width===128){
        const faces=position.count/3
        flagFaces+=faces;flags+=faces/320
        if(mesh.material.uniforms.cloth.value!==1||!mesh.material.polygonOffset)throw Error('Flag material')
      }
      if(width===2048)banners+=position.count/6
      if(width!==512)continue
      if(list.length!==position.count/6)throw Error('Panel count')
      for(let i=0;i<list.length;i++){
        const [s,dir]=list[i],d=-dir*12.85,p=road(s,d),yaw=-p.a+dir*.63
        const centre=mean(position,6*i,6)
        const desired=new T.Vector3(p.x+.145*Math.sin(yaw),onGround(s,d)[1]+2.125,p.z+.145*Math.cos(yaw))
        faceError=Math.max(faceError,desired.distanceTo(centre))
        if(uv.getX(i*6)!==Number(dir<0))throw Error('Arrow orientation')
        const model=furniture()
        model.board(s,dir,()=>{})
        const pos=model.build().geometry.attributes.position
        for(const [k,u] of [[0,-1.28],[144,1.28]]){
          testFoot(pos,k,s+u*dir*Math.sin(.63),d+u*Math.cos(.63))
          boardFeet++
        }
        boards++
      }
    }
  }
  for(const b of bends){
    const n=Math.ceil((b.to-b.from)/3.2),step=(b.to-b.from)/n,d=-b.dir*11.22
    let end
    for(let i=0;i<n;i++){
      const s=b.from+i*step,t=b.from+(i+1)*step
      if(gates.some(g=>Math.abs(g-s)<3.2)){end=null;continue}
      const one=furniture()
      one.rail(s,t,-b.dir,orange,false,false)
      const pos=one.build().geometry.attributes.position,first=pos.count-44
      testFoot(pos,0,s,d-.076*b.dir)
      if(end){
        for(let j=0;j<22;j++)seam=Math.max(seam,end[j].distanceTo(value(pos,first+j)))
        joints++
      }
      end=Array.from({length:22},(_,j)=>value(pos,first+22+j))
      for(let k=0;k<=8;k++){
        const point=value(pos,first+2).lerp(end[2],k/8),height=groundY(point.x,point.z,s+k*step/8,d)
        if(!Number.isFinite(height))throw Error('Missing surface')
        minGap=Math.min(minGap,point.y-height)
        maxGap=Math.max(maxGap,point.y-height)
      }
      segments++
    }
  }
  return {solids,triangles,simplified,indexBytes,maxSurface,boards,flags,flagFaces,banners,segments,joints,feet,boardFeet,normalError,anchorError,seam,faceError,minGap,maxGap}
}
const source=`
import * as T from 'three'
import {courseFurniture} from './src/wayfinding.js'
import {furniture,orange} from './src/roadside.js'
import {gates,road} from './src/physics.js'
import {bends} from './src/markers.js'
import {onGround,groundY} from './src/surface.js'
window.inspectCourse=${inspectCourse.toString()}`
const {outputFiles}=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,minify:true})
const dir='review/round-'+(process.argv[2]||'029')+'/'
const errors=[],browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage()
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('pageerror',e=>errors.push(e.message))
  await page.addScriptTag({content:outputFiles[0].text})
  const r=await page.evaluate(()=>inspectCourse())
  Object.assign(r,{browser:browser.version(),utc:new Date().toISOString(),errors})
  console.log(r)
  assert.deepEqual(errors,[])
  assert.equal(r.boards,120);assert.equal(r.banners,4);assert.equal(r.flags,12);assert.equal(r.flagFaces,3840);assert(r.simplified<r.triangles*.35)
  assert(r.normalError<.008&&r.anchorError<.001&&r.seam<.0001&&r.faceError<.001)
  assert(r.segments>600&&r.joints>550&&r.minGap>.16&&r.maxGap<.37)
  writeFileSync(dir+'roadside.json',JSON.stringify(r,null,2))
}finally{await browser.close()}

// Count connected lime patches at the nearest arrow board. A flag tip
// can also be lime, so keep the component bounds for direct comparison.
function patches(path,x,y,w,h){
  const rgb=pixels(path)
  const mask=new Uint8Array(w*h)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const k=((y+j)*1280+x+i)*3
    mask[j*w+i]=Number(rgb[k]>110&&rgb[k+1]>186&&rgb[k+2]<110&&rgb[k+1]>rgb[k])
  }
  const groups=[]
  for(let a=0;a<mask.length;a++){
    if(!mask[a])continue
    const stack=[a]
    let left=w,right=0,top=h,bottom=0,size=0
    while(stack.length){
      const n=stack.pop()
      if(!mask[n])continue
      mask[n]=0;size++
      const i=n%w,j=Math.floor(n/w)
      left=Math.min(left,i);right=Math.max(right,i);top=Math.min(top,j);bottom=Math.max(bottom,j)
      if(i>0)stack.push(n-1)
      if(i<w-1)stack.push(n+1)
      stack.push(n-w,n+w)
    }
    if(size>12)groups.push({left:left+x,top:top+y,width:right-left+1,height:bottom-top+1,size})
  }
  return groups.sort((a,b)=>a.left-b.left)
}
const scenes={}
for(const [id,rect] of [[332,[850,310,142,55]],[253,[925,302,160,59]]]){
  const name='race-'+id+'.png'
  const before=patches('review/round-028/'+name,...rect),after=patches(dir+name,...rect)
  scenes[id]={rect,before,after}
  assert.equal(after.length,3)
  assert(after.every(g=>g.width>=30&&g.height>=34&&g.size>520))
}
writeFileSync(dir+'chevrons.json',JSON.stringify(scenes,null,2))
console.log(scenes[332],scenes[253])
