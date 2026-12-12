// Isolate any objects crossing the collector opening. Diagnostics only touch the in-memory preview.
import {openGame} from './browser.mjs'
import {readFile} from 'node:fs/promises'
import {loadImage,createCanvas} from '@napi-rs/canvas'
const code=await readFile('preview/walk.js','utf8')
const pattern=/([A-Za-z_$]+)\.render\(([A-Za-z_$]+),([A-Za-z_$]+)\),([A-Za-z_$]+)\(([A-Za-z_$]+),([A-Za-z_$]+),1,0,1\)/
const {page,close}=await openGame(false,{preview:true,setup:async p=>p.route('**/walk.js',r=>r.fulfill({contentType:'text/javascript',body:code.replace(pattern,'(globalThis.scene=$2,globalThis.camera=$3,$1.render($2,$3)),$4($5,$6,1,0,1)')}))})
try{
  await page.click('#start')
  const count=await page.evaluate(()=>{
    Object.assign(walkTest.p,{x:1.238,z:12.61,yaw:-Math.PI/2,pitch:-.734})
    const near=[]
    scene.children.forEach((m,i)=>m.traverse(q=>{
      if(!q.geometry?.attributes.position)return
      const a=q.geometry.attributes.position
      const v=camera.position.clone()
      let n=0
      for(let j=0;j<a.count;j++){
        v.fromBufferAttribute(a,j).applyMatrix4(q.matrixWorld)
        if(v.x>1.24&&v.x<2.54&&Math.abs(v.z-12.52)<.16&&v.y<1.5&&v.y>0)n++
      }
      if(n)near.push([i,n,q.type,q.position])
      if(n>150&&i<30)window.keep=i
    }))
    scene.children.forEach((m,i)=>{if(i!==window.keep)m.traverse(o=>o.layers.mask=2)})
    return scene.children[window.keep].geometry.index.count/3
  })
  const check=async (i,j)=>{
    await page.evaluate(([i,j])=>{const g=scene.children[window.keep].geometry;g.setDrawRange(0,(j||g.index.count/3)*3)},[i,j])
    await page.waitForTimeout(155)
    const buf=await page.screenshot({clip:{x:599,y:330,width:27,height:15}})
    const c=createCanvas(27,15).getContext('2d')
    c.drawImage(await loadImage(buf),0,0)
    const data=c.getImageData(0,0,27,15).data
    const cols=Array.from({length:27},(_,i)=>data[(i+6*27)*4+2])
    console.log(i,j,cols[11],cols[13])
    return Math.min(...cols.slice(8,15))<17&&Math.max(...cols)>41
  }
  if(!await check(0,0))throw Error('threshold')
  console.log(count);let l=22000,r=count
  while(r-l>1){
    const mid=(l+r)>>1
    if(await check(l,mid))r=mid
    else l=mid
  }
  console.log('candidate',l,await page.evaluate(l=>{
    const g=scene.children[window.keep].geometry
    return JSON.stringify(Array.from(g.index.array.slice(l*3,l*3+6),i=>[i,...Array.from(g.attributes.position.array.slice(i*3,i*3+3)),...Array.from(g.attributes.surface.array.slice(i*4,i*4+4))]))
  },l))
  await check(l,l+1)
}finally{await close()}
