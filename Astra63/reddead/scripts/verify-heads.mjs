// node scripts/verify-heads.mjs [path.glb ...] > .cache/head-checks.json
// Decode embedded images with the game's actual Three.js loader in local Chrome.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright-core'

async function inspect(){
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
  const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js')
  const {scene,parser}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/head.glb')
  const {json}=parser
  const failures=[],meshes=[],atlases=new Map()
  const det=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])

  // Clip a CCW triangle against all three half-planes of another. A shared
  // vertex or edge has zero area. Do not discard adjacent faces: they can fold.
  function intersection(poly,clip){
    for(let i=0;i<3;i++){
      const a=clip[i],b=clip[(i+1)%3],out=[]
      let p=poly.at(-1),d=det(a,b,p)
      for(const q of poly){
        const e=det(a,b,q)
        if(d*e<0)out.push([0,1].map(k=>p[k]+d/(d-e)*(q[k]-p[k])))
        if(e>=0)out.push(q)
        p=q;d=e
      }
      if(out.length<3)return 0
      poly=out
    }
    let area=0
    for(let i=2;i<poly.length;i++)area+=det(poly[0],poly[i-1],poly[i])
    return Math.abs(area)/2
  }

  function overlaps({faces,width,height}){
    faces.sort((a,b)=>a.x-b.x)
    // Report even sub-texel slivers. Area is summed pairwise, not a union.
    const r={pixelAreaTolerance:1e-4,pairs:0,tinyPairs:0,sumPixelArea:0,maxPixelArea:0}
    for(let i=0;i<faces.length;i++){
      const a=faces[i]
      for(let j=i+1;j<faces.length;j++){
        const b=faces[j]
        if(b.x>=a.right)break
        if(a.y>=b.top||b.y>=a.top)continue
        const area=intersection(a.points,b.points)*width*height
        if(area<=1e-10)continue
        if(area<=r.pixelAreaTolerance)r.tinyPairs++
        else r.pairs++
        r.sumPixelArea+=area
        if(area>r.maxPixelArea){
          r.maxPixelArea=area
          r.worstFaces=[a.id,b.id]
        }
      }
    }
    if(r.pairs)failures.push(r.pairs+' overlapping UV triangle pairs')
    return r
  }

  scene.traverse(o=>{
    if(!o.isMesh)return
    const {attributes:attrs,index}=o.geometry,{position:p,normal:n,tangent:t}=attrs
    const m=o.material,base=m.map,vertices=p.count,triangles=(index?.count??vertices)/3
    const id=meshes.length
    const info={name:o.name,vertices,triangles,maps:{},tangents:!!t,maxNormalError:0}
    meshes.push(info)
    if(o.isSkinnedMesh){
      info.bones=o.skeleton.bones.map(b=>b.name)
      info.maxWeightError=0
      const {skinIndex:joint,skinWeight:weight}=attrs
      for(let i=0;i<vertices;i++){
        let sum=0
        for(let k=0;k<4;k++){
          sum+=weight.getComponent(i,k)
          if(joint.getComponent(i,k)>=info.bones.length)throw Error('Bad joint on '+o.name)
        }
        info.maxWeightError=Math.max(info.maxWeightError,Math.abs(1-sum))
      }
      if(info.maxWeightError>1e-5)failures.push('Bad weights on '+o.name)
      info.morphs=o.morphTargetDictionary
      if(o.name==='Nell'&&o.morphTargetInfluences?.[info.morphs?.Blink]!==0)
        failures.push('Expected the Blink shape to start at zero')
    }
    if(!Number.isInteger(triangles)||!triangles||!n||n.count!==vertices||t&&t.count!==vertices)
      throw Error('Invalid mesh attributes in '+o.name)
    for(const [key,attr] of Object.entries(attrs)){
      if(!attr.array.every(Number.isFinite))throw Error('Non-finite '+key)
    }
    // Different primitives may share an accessor or leave unused vertices
    // with zero normals. Only the indexed corners belong to this surface.
    const used=new Uint8Array(vertices)
    if(!index)used.fill(1)
    else for(let i=0;i<index.count;i++){
      const k=index.getX(i)
      if(k>=vertices)throw Error('Bad triangle index in '+o.name)
      used[k]=1
    }
    info.unusedVertices=vertices-used.reduce((a,b)=>a+b,0)
    if(t)Object.assign(info,{maxTangentError:0,maxAbsDotNT:0,invalidSign:0})
    for(let i=0;i<vertices;i++){
      if(!used[i])continue
      const x=n.getX(i),y=n.getY(i),z=n.getZ(i)
      info.maxNormalError=Math.max(info.maxNormalError,Math.abs(1-Math.hypot(x,y,z)))
      if(!t)continue
      const tx=t.getX(i),ty=t.getY(i),tz=t.getZ(i)
      info.maxTangentError=Math.max(info.maxTangentError,Math.abs(1-Math.hypot(tx,ty,tz)))
      info.maxAbsDotNT=Math.max(info.maxAbsDotNT,Math.abs(x*tx+y*ty+z*tz))
      if(Math.abs(t.getW(i))!==1)info.invalidSign++
    }
    if(info.maxNormalError>.01||info.maxTangentError>.01||info.maxAbsDotNT>.01||info.invalidSign)
      failures.push(o.name+' has invalid normal/tangent frames')
    for(const key of ['map','normalMap','roughnessMap','metalnessMap','aoMap']){
      const tex=m[key]
      if(!tex)continue
      const {width,height}=tex.image
      const source=json.textures[parser.associations.get(tex).textures]
      const image=source.extensions?.EXT_texture_webp?.source??source.source
      const {bufferView,mimeType}=json.images[image]
      info.maps[key]={image,mimeType,bytes:json.bufferViews?.[bufferView]?.byteLength??null,width,height,uv:tex.channel}
      if(!width||!height)failures.push('Empty '+key+' in '+o.name)
    }
    if(!base)return
    const {width,height,image}=info.maps.map
    const uv=attrs[base.channel?'uv'+base.channel:'uv']
    if(!uv||uv.count!==vertices)throw Error('Missing UVs in '+o.name)
    if(!atlases.has(image))atlases.set(image,{image,width,height,faces:[]})
    const {faces}=atlases.get(image)
    base.updateMatrix()
    const e=base.matrix.elements
    const coords=new Array(vertices)
    const stats=info.uv={bounds:[Infinity,Infinity,-Infinity,-Infinity],outside:0,zeroArea:0,positive:0,negative:0,area:0}
    for(let i=0;i<vertices;i++){
      if(!used[i])continue
      const a=uv.getX(i),b=uv.getY(i)
      const u=e[0]*a+e[3]*b+e[6],v=e[1]*a+e[4]*b+e[7]
      coords[i]=[u,v]
      const [x,y,s,t]=stats.bounds
      stats.bounds=[Math.min(x,u),Math.min(y,v),Math.max(s,u),Math.max(t,v)]
      if(Math.min(u,v)<-1e-7||Math.max(u,v)>1+1e-7)stats.outside++
    }
    const point=i=>coords[index?index.getX(i):i]
    for(let f=0;f<triangles;f++){
      const a=point(3*f),b=point(3*f+1),c=point(3*f+2),area=det(a,b,c)/2
      if(!area){stats.zeroArea++;continue}
      stats[area>0?'positive':'negative']++
      stats.area+=Math.abs(area)
      faces.push({id:[id,f],points:area>0?[a,b,c]:[a,c,b],
        x:Math.min(a[0],b[0],c[0]),right:Math.max(a[0],b[0],c[0]),
        y:Math.min(a[1],b[1],c[1]),top:Math.max(a[1],b[1],c[1])})
    }
    if(stats.outside||stats.zeroArea)failures.push(o.name+' has out-of-range or collapsed UVs')
  })
  for(const key of ['map','normalMap','roughnessMap','metalnessMap','aoMap']){
    if(!meshes.some(x=>x.maps[key]))failures.push('Missing '+key)
  }
  const overlap=[...atlases.values()].map(a=>({image:a.image,...overlaps(a)}))
  return {extensions:json.extensionsUsed||[],meshes,overlap,failures}
}

const files=process.argv.slice(2)
if(!files.length)files.push('public/models/nell-head.glb','public/models/clove-head.glb')
const browser=await chromium.launch({channel:'chrome',headless:true})
const report=[]
try{
  for(const file of files){
    const page=await browser.newPage()
    const errors=[]
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    try{
      const data=fs.readFileSync(file)
      const html='<link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/build/three.module.js","three/addons/":"/examples/jsm/"}}</script>'
      await page.route('**/*',route=>{
        const {pathname,origin}=new URL(route.request().url())
        if(origin!=='http://127.0.0.1')return route.abort()
        if(pathname==='/')return route.fulfill({body:html,contentType:'text/html'})
        if(pathname==='/head.glb')return route.fulfill({body:data,contentType:'model/gltf-binary'})
        if(!/^\/(build|examples)\/[\w./-]+\.js$/.test(pathname)||pathname.includes('..'))return route.abort()
        const path=fileURLToPath(new URL('../node_modules/three'+pathname,import.meta.url))
        return route.fulfill({path,contentType:'text/javascript'})
      })
      await page.goto('http://127.0.0.1/')
      const stats=await page.evaluate(inspect)
      stats.failures.push(...errors)
      if(data.length>25*1048576)stats.failures.push('File exceeds 25 MiB')
      report.push({file,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex'),...stats})
    }catch(err){
      report.push({file,failures:[err.message,...errors]})
    }finally{await page.close()}
  }
}finally{await browser.close()}
console.log(JSON.stringify(report,null,2))
if(report.some(x=>x.failures.length))process.exitCode=1
