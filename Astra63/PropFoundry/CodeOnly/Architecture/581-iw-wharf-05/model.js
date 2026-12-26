import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const view = [.66,.82,1]

// Warehouse loading corner, deck y = 1.20 m. A 2 m wide bay turns at (0,0).
// Both butt planes x=-2 and z=-2 span -1..1. The two street edges face +Z,+X.
export function createProp(){
  const pi=Math.PI,V=THREE.Vector3, root=new THREE.Group()
  root.name='Mitred loading dock corner'
  let seed=581
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const material=(name,color,metalness=.38,roughness=.53)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness})
  const teal=material('Dark teal girder enamel',0x255052)
  const iron=material('Rolled angle iron',0x38464c,.66,.48)
  const work=material('Rubbed steel shoulders',0x788884,.64,.44)
  const washed=material('Oiled steel rivet',0x9da59a,.65,.42)
  const brass=material('Bronze retaining nuts',0xcd8b40,.64,.4)
  const red=material('Red lead casting',0xb14b31,.39,.49)
  const cream=material('Cream warning collar',0xefdca9,.22,.49)
  const under=material('Oiled oak beneath deck',0x61402d,.08,.77)
  const stone=material('Warm granite',0x998f80,.11,.78)
  const face=material('Dressed granite arris',0xb7ac99,.12,.76)
  const mortar=material('Warm lime mortar',0xc5b294,.02,.9)
  const fire=material('Kiln brick',0xa7543c,.06,.81)
  const bricks=[fire,fire,material('Sooty fired brick',0x91412d,.08,.78),material('Rose stock brick',0xba6244,.05,.8)]
  const wood=[material('Dock oak',0xc28148,.07,.71),material('Pale heartwood',0xd79957,.07,.64),
    material('Weathered pitch pine',0xb46f3f,.09,.69),material('Dark rubbing timber',0x8e5333,.08,.67)]

  // Long waved fibres, worn wheel tracks and elliptical knots on the decking.
  function grain(){
    if(typeof document==='undefined')return null
    const c=document.createElement('canvas'),w=c.width=1024,h=c.height=512,ctx=c.getContext('2d')
    ctx.fillStyle='#fffbf4';ctx.fillRect(0,0,w,h)
    const knots=Array.from({length:12},()=>[rand()*w,rand()*h,6+rand()*8])
    for(let i=0;i<1650;i++){
      const y=rand()*h,x=rand()*(w+150)-150,len=rand()**2*465+18
      ctx.beginPath()
      for(let t=0;t<len;t+=8){
        let yy=y+1.7*Math.sin(.019*(x+t)+y*.07)+.72*Math.sin(.06*(x+t)+y*.11)
        for(const [kx,ky,r] of knots){
          const d=(y-ky)/r
          yy+=Math.sign(d)*Math.exp(-Math.abs(d)*.59-((x+t-kx)**2)/(r*r*9))*r*.84
        }
        ctx.lineTo(x+t,yy)
      }
      ctx.strokeStyle='rgba(111,53,20,'+(.045+.2*rand())+')'
      ctx.lineWidth=.3+rand()*1.9;ctx.stroke()
    }
    for(const [x,y,r] of knots){
      ctx.fillStyle='rgba(113,58,34,.38)';ctx.strokeStyle='rgba(120,66,41,.42)'
      ctx.beginPath();ctx.ellipse(x,y,r*1.5,r*.49,0,0,pi*2);ctx.fill()
      ctx.beginPath();ctx.ellipse(x,y,r*2.5,r*.78,0,0,pi*2);ctx.stroke()
    }
    for(let i=0;i<6000;i++){
      ctx.fillStyle=rand()>.4?'rgba(74,42,23,.14)':'rgba(255,243,211,.45)'
      ctx.fillRect(rand()*w,rand()*h,1+rand()*9,.4+rand())
    }
    const tex=new THREE.CanvasTexture(c)
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace
    tex.anisotropy=4
    return tex
  }
  const map=grain()
  for(const m of wood)m.map=map

  function add(g,m,x=0,y=0,z=0,p=root){
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o)
    return o
  }
  // Flat bevels retain a catchlight even on the small individual brick courses.
  const blocks=new Map()
  function chamfer(w,h,d,b){
    const key=[w,h,d,b].join()
    if(blocks.has(key))return blocks.get(key)
    const r=[w/2,h/2,d/2],verts=[],uv=[]
    const v=(s,k)=>new V(...s.map((a,i)=>a*(r[i]-(i===k?0:b))))
    function triangle(a,b,c){
      const n=new V().subVectors(b,a).cross(new V().subVectors(c,a))
      if(n.dot(a)<0)[c,b]=[b,c]
      const u=Math.abs(n.x)>Math.abs(n.z)&&Math.abs(n.x)>Math.abs(n.y)?'z':'x'
      const t=Math.abs(n.y)>Math.abs(n.x)&&Math.abs(n.y)>Math.abs(n.z)?'z':'y'
      for(const point of [a,b,c]){verts.push(...point.toArray());uv.push(point[u],point[t])}
    }
    function quad(a,b,c,d){triangle(a,b,c);triangle(a,c,d)}
    for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
      const s=[x,y,z]
      triangle(v(s,0),v(s,1),v(s,2))
      for(let i=0;i<3;i++){
        const j=(i+1)%3,k=(i+2)%3
        if(s[i]<0){
          const a=s.slice();a[i]=1
          quad(v(s,j),v(s,k),v(a,k),v(a,j))
        }
        if(s[j]<0&&s[k]<0){
          const a=s.slice(),c=s.slice(),e=s.slice()
          a[j]=1;c[j]=1;c[k]=1;e[k]=1
          quad(v(s,i),v(a,i),v(c,i),v(e,i))
        }
      }
    }
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    g.computeVertexNormals()
    blocks.set(key,g)
    return g
  }
  const block=(m,w,h,d,x,y,z,b=.008,p=root)=>add(b?chamfer(w,h,d,b):new THREE.BoxGeometry(w,h,d),m,x,y,z,p)
  const cast=(profile,m,x,y,z,n=32,p=root)=>add(new THREE.LatheGeometry(profile.map(t=>new THREE.Vector2(...t)),n),m,x,y,z,p)
  const rivet=new THREE.LatheGeometry([[.025,0],[.022,.012],[0,.02]].map(t=>new THREE.Vector2(...t)),8)
  const nail=new THREE.CylinderGeometry(.012,.013,.004,7)
  function bolt(p,x,y,z,m=washed){
    add(rivet,m,x,y,z,p).rotation.x=pi/2
  }
  function stock(a,b,t,d,m,p=root){
    const axis=new V(...b).sub(new V(...a)),center=new V(...a).addScaledVector(axis,.5)
    const o=block(m,axis.length(),t,d,...center.toArray(),.005,p)
    o.quaternion.setFromUnitVectors(new V(1,0,0),axis.normalize())
    return o
  }

  // English-bond brick piers between rusticated stone shoes and capstones.
  function pier(x,z){
    block(stone,.626,.118,.626,x,.059,z,.013)
    block(face,.566,.052,.566,x,.135,z,.009)
    block(mortar,.479,.626,.479,x,.47,z,0)
    for(let k=0;k<5;k++){
      const y=.22+k*.125
      for(let i=-1;i<=1;i+=2)for(let j=0;j<4;j++){
        const a=i*.125,b=(j-1.5)*.125
        const brick=block(bricks[Math.floor(rand()*4)],.241,.115,.117,x+(k%2?b:a),y,z+(k%2?a:b),.005)
        if(k%2)brick.rotation.y=pi/2
      }
    }
    block(face,.55,.039,.55,x,.794,z,.006)
    block(stone,.606,.083,.606,x,.851,z,.012)
    block(iron,.53,.024,.53,x,.898,z,.004)
  }
  for(const [x,z] of [[.608,.608],[-1.651,.608],[.608,-1.651],[-.659,-.659],[-1.651,-.659],[-.659,-1.651]])pier(x,z)

  // Both primary faces use the same bent angles. Positive local X points
  // around the bend on the street side, negative local X on the return.
  for(const side of [1,-1]){
    const frame=new THREE.Group()
    frame.name=side>0?'Street lintel':'Return lintel'
    if(side<0)frame.rotation.y=pi/2
    root.add(frame)
    for(const [start,end,z] of [[-2,.89,.752],[-2,-.765,-.784]]){
      const x=(start+end)*side/2,w=end-start
      block(teal,w,.184,.126,x,1.007,z,.006,frame)
      for(const y of [.918,1.095])block(iron,w,.034,.322,x,y,z,.005,frame)
    }
    for(const n of [-1.67,-1.09,-.54,.035]){
      const a=n<-.97?-.892:n
      stock([n*side,1.02,a],[n*side,1.02,.72],.147,.134,under,frame)
    }
    // Paired iron knee braces bolted to the piers under the deck.
    for(const s of [1,-1]){
      const start=s>0?-1.66:.607
      const cx=(start+s*.232)*side
      block(teal,.117,.33,.207,cx,.655,.592,.007,frame)
      stock([cx,.541,.593],[(start+s*.635)*side,.921,.593],.10,.146,teal,frame)
      stock([cx,.536,.674],[(start+s*.632)*side,.919,.674],.066,.018,work,frame)
      bolt(frame,cx,.55,.697,brass)
      bolt(frame,cx,.776,.697)
    }

    // Thick sacrificial timber beam, iron straps and bronze drawbolts.
    block(wood[3],2.844,.192,.119,-.578*side,.997,.906,.013,frame)
    block(iron,2.824,.035,.111,-.588*side,1.089,.923,.005,frame)
    block(work,2.812,.021,.056,-.594*side,.905,.934,.004,frame)
    for(const a of [-1.855,-1.192,-.113,.534]){
      block(teal,.124,.223,.056,a*side,1.001,.95,.009,frame)
      for(const y of [.953,1.05])bolt(frame,a*side,y,.98)
    }
    // Forged cart tie-down ring with both ends of its transverse pin retained.
    const x=-.671*side
    block(iron,.28,.178,.048,x,.987,.956,.011,frame)
    for(const dx of [-.098,.098])for(const y of [.935,1.04])bolt(frame,x+dx,y,.977,brass)
    add(new THREE.TorusGeometry(.078,.016,8,24),work,x,.891,.982,frame)
    block(teal,.069,.077,.06,x,.977,.952,.013,frame)
    bolt(frame,x,.977,.98,washed)
    // Matching shadow board and rolled edge at the inner return.
    block(under,.994,.176,.111,-1.503*side,1.018,-.939,.006,frame)
    block(iron,.998,.047,.112,-1.501*side,1.086,-.944,.006,frame)
    block(teal,.258,.244,.083,.861*side,1.0,.94,.009,frame)
    for(const y of [.943,1.054])bolt(frame,side*.79,y,.98)
  }
  block(teal,.157,.236,.157,.92,1,.92,.008)
  // The square joist under the mitre takes the ends of both plank runs.
  stock([-.949,1.027,-.949],[.891,1.027,.891],.159,.201,under)
  stock([-1.98,1.025,-.967],[-.967,1.025,-.967],.16,.066,teal)
  stock([-.967,1.025,-1.98],[-.967,1.025,-.967],.16,.066,teal)

  // Alternating mitred pine boards terminate flush on the two modular joins.
  for(let k=0;k<10;k++){
    const lo=-1+k*.20+.009,hi=lo+.182
    for(const s of [1,-1]){
      const points=[[-1.993,lo],[lo-.011,lo],[hi-.011,hi],[-1.993,hi]]
      const sh=new THREE.Shape(points.map(([x,z])=>s>0?new THREE.Vector2(x,-z):new THREE.Vector2(z,-x)))
      sh.closePath()
      const g=new THREE.ExtrudeGeometry(sh,{depth:.077,bevelSegments:1,bevelThickness:.006,bevelSize:.007})
      const plank=add(g,wood[(k+(s===1?1:0)+Math.floor(rand()*2))%3],0,1.117,0)
      plank.rotation.x=-pi/2
      plank.userData.across=s<0
      for(const u of [-1.903,-1.11,-.54,.035,lo-.094]){
        if(u>lo-.09||Math.abs(u-lo+.094)<.115&&u!==lo-.094)continue
        const v=(lo+hi)/2
        add(nail,iron,s>0?u:v,1.199,s>0?v:u)
      }
    }
  }
  // Wraparound corner buffer, with a contrasting cream collar on the stop.
  const c=.686
  block(iron,.444,.038,.444,c,1.215,c,.014)
  block(teal,.354,.036,.354,c,1.24,c,.008)
  for(const i of [-1,1])for(const j of [-1,1])
    add(new THREE.CylinderGeometry(.027,.032,.024,6),brass,c+i*.178,1.246,c+j*.178)
  cast([[.168,1.248],[.172,1.266],[.162,1.294],[.117,1.312],[.098,1.37],[.095,1.592],[.107,1.606],[.108,1.646],[0,1.646]],red,c,0,c)
  cast([[.099,1.452],[.099,1.535],[.096,1.54]],cream,c,0,c)
  cast([[.104,1.589],[.14,1.608],[.154,1.636],[.153,1.68],[.14,1.697],[.094,1.709],[0,1.712]],iron,c,0,c)
  cast([[.153,1.657],[.155,1.663],[.15,1.681]],work,c,0,c)

  // Baking local transforms into batches preserves real UVs for each timber.
  const batches=new Map(),out=new THREE.Group()
  out.name=root.name
  root.updateMatrixWorld(true)
  root.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    g.applyMatrix4(o.matrixWorld)
    if(o.material.map){
      const uv=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal
      const alongZ=o.userData.across||o.parent.rotation.y>1
      const a=rand(),b=rand()
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i),top=Math.abs(n.getY(i))>.5
        let u=alongZ?z:x,v=top?(alongZ?x:z):p.getY(i)
        if(Math.abs(alongZ?n.getZ(i):n.getX(i))>.9)u=alongZ?x:z
        uv.setXY(i,u/3.41+a,v/1.06+b)
      }
    }
    if(!batches.has(o.material))batches.set(o.material,[])
    batches.get(o.material).push(g)
  })
  for(const [m,g] of batches){
    const part=new THREE.Mesh(mergeGeometries(g),m)
    part.name=m.name
    out.add(part)
  }
  return out
}
