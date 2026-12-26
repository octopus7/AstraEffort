import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const view = [.56,1.17,1]

// 4 m square iron floor bay. Butt the cut edges at X/Z = +/-2 m.
// Top of the rolled treads and flush rivet crowns y = 0, bottom y = -0.22.
export function createProp(){
  const root=new THREE.Group(), pi=Math.PI, step=4/3
  const mat=(name,color,metalness=.58,roughness=.53)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness})
  const dark=mat('Oil blackened steel',0x283238,.55,.59)
  const frame=mat('Blue iron stringer',0x41505b,.56,.56)
  const rust=mat('Red oxide edge coat',0x934831,.35,.56)
  const edge=mat('Burnished iron lip',0x808681,.63,.4)
  const strap=mat('Bottle green joint cover',0x31585b,.51,.49)
  const patch=mat('Reinforced intersection plates',0x526766,.54,.46)
  const oxide=mat('Rust in lap joints',0x985839,.42,.57)
  const iron=mat('Iron rivet heads',0x9da89e,.68,.39)
  const bronze=mat('Brassy oxide on rivet heads',0xc79054,.62,.43)
  const seam=mat('Cupped rivet rims',0x333e40,.62,.47)
  const decks=[
    mat('Rolled steel floor plate',0x78888a,.52,.55),
    mat('Blue rolled steel floor plate',0x697f86,.54,.51),
    mat('Warm rolled steel floor plate',0x878b85,.53,.55)]
  const treads=[
    mat('Polished non-slip tread',0x929c9a,.62,.43),
    mat('Cold worn tread',0x83969a,.61,.46),
    mat('Iron tread tips',0x999d92,.59,.49)]
  let state=713
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)

  // Mill scale, mottled corrosion and traffic wear. Shared planar coordinates
  // preserve the patina across each diamond and its parent plate.
  function rollingMill(){
    if(typeof document==='undefined')return null
    const c=document.createElement('canvas'),n=c.width=c.height=1024
    const ctx=c.getContext('2d')
    ctx.fillStyle='#f7f6f3';ctx.fillRect(0,0,n,n)
    const src=document.createElement('canvas')
    for(const [size,alpha] of [[9,.17],[32,.16],[120,.15],[350,.16],[1024,.26]]){
      src.width=src.height=size
      const d=src.getContext('2d'),pixels=d.createImageData(size,size)
      for(let i=0;i<pixels.data.length;i+=4){
        const value=rand()*165+90
        pixels.data[i]=value; pixels.data[i+1]=value-4
        pixels.data[i+2]=value-8; pixels.data[i+3]=255
      }
      d.putImageData(pixels,0,0)
      ctx.globalAlpha=alpha;ctx.drawImage(src,0,0,n,n)
    }
    ctx.globalAlpha=1
    ctx.setTransform(256,0,0,256,512,512)
    for(let x of [-1,1])for(let z of [-step,0,step]){
      ctx.save();ctx.translate(x,z)
      for(let k=0;k<4;k++){
        ctx.rotate(pi/2)
        const length=k%2===0?.544:.872
        const line=k%2===0?.875:.548
        const gradient=ctx.createLinearGradient(0,line-.145,0,line+.01)
        gradient.addColorStop(0,'rgba(28,26,30,0)')
        gradient.addColorStop(.76,'rgba(72,41,24,.23)')
        gradient.addColorStop(1,'rgba(27,21,18,.76)')
        ctx.fillStyle=gradient
        ctx.fillRect(-length,line-.145,2*length,.173)
        for(let i=0;i<63;i++){
          const u=(rand()*2-1)*length,v=line-.11*rand()**3
          for(let j=0;j<26;j++){
            ctx.fillStyle='rgba(183,83,33,'+(.08+.55*rand())+')'
            ctx.fillRect(u+(rand()-.5)*.065,v-(rand()-.43)*.045,.005+rand()*.013,.003+rand()*.01)
          }
        }
      }
      for(let k=0;k<150;k++){
        const u=(rand()*2-1)*.77,v=(rand()*2-1)*.39
        ctx.strokeStyle=rand()>.45?'rgba(255,253,246,.43)':'rgba(64,49,35,.19)'
        ctx.lineWidth=.001+rand()*.003
        ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u+rand()*.11,v+(rand()-.56)*.16);ctx.stroke()
      }
      ctx.restore()
    }
    const t=new THREE.CanvasTexture(c)
    t.anisotropy=4;t.colorSpace=THREE.SRGBColorSpace
    return t
  }
  const finish=rollingMill()
  for(const m of [...decks,...treads])m.map=finish
  function part(g,m,x=0,y=0,z=0){
    const a=new THREE.Mesh(g,m)
    a.position.set(x,y,z);root.add(a);return a
  }
  function sheet(m,w,h,d,x,y,z,b=.007){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d)
    return part(g,m,x,y,z)
  }
  function buttonShape(profile,sides){
    const outline=profile.map(p=>new THREE.Vector2(...p))
    return new THREE.LatheGeometry(outline,sides)
  }
  const dome=buttonShape([[.037,0],[.032,.0105],[.019,.016],[0,.017]],9)
  const cup=buttonShape([[.045,-.0005],[.034,.004]],8)
  const sideButton=buttonShape([[.024,0],[.021,.009],[0,.015]],7)
  function rivet(x,z,gold=false){
    part(cup,seam,x,-.017,z)
    part(dome,gold?bronze:iron,x,-.017,z)
  }
  function trim(m,x,z,w,d,y=-.019,h=.028){
    sheet(m,w,h,d,x,y-h/2,z,.005)
  }

  // Rolled joists and edge returns below the six floor sheets.
  for(let j=0;j<4;j++){
    const z=j===0?-1.94:j===3?1.94:-2+j*step
    sheet(dark,4,.033,.12,0,-.2035,z,.005)
    sheet(j===0||j===3?rust:frame,3.996,.107,.055,0,-.139,z,.005)
    sheet(frame,4,.026,.12,0,-.078,z,.004)
  }
  for(let j=0;j<3;j++){
    const x=j===0?-1.94:j===2?1.94:0
    for(let k=0;k<3;k++){
      const start=k===0?-1.88:-2+k*step+.06
      const end=k===2?1.88:-2+(k+1)*step-.06
      const l=end-start,z=(start+end)/2
      sheet(dark,.12,.033,l,x,-.2035,z,.005)
      sheet(j===1?frame:rust,.055,.112,l+.07,x,-.139,z,.004)
      sheet(frame,.12,.026,l,x,-.078,z,.004)
    }
  }
  for(const side of [-1,1]){
    for(let k=0;k<18;k++){
      const t=(k-8.5)*.219
      part(sideButton,edge,t,-.138,side*1.967).rotation.x=side*pi/2
      part(sideButton,edge,side*1.967,-.138,t).rotation.z=-side*pi/2
    }
  }
  sheet(dark,4,.031,4,0,-.0565,0,.004)

  // Clipped corners leave substantial lands around the hot-set fasteners.
  function deckPlate(m,x,z){
    const a=.875,b=.548,k=.037
    const outline=[[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]]
    const shape=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)))
    shape.closePath()
    const g=new THREE.ExtrudeGeometry(shape,{depth:.019,bevelSize:.007,bevelThickness:.006,bevelSegments:1})
    const o=part(g,m,x,-.037,z)
    o.rotation.x=-pi/2
  }
  // Shallow raised lozenges, forged in opposing directions for grip.
  const treadShape=new THREE.BufferGeometry()
  const points=[],idx=[]
  for(const [height,width,length] of [[0,.02,.073],[.012,.011,.055]])
    points.push(0,height,length,width,height,0,0,height,-length,-width,height,0)
  for(let j=0;j<4;j++){
    const next=(j+1)%4
    idx.push(j,next,j+4,next,next+4,j+4)
  }
  idx.push(4,5,6,4,6,7)
  treadShape.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
  treadShape.setIndex(idx);treadShape.computeVertexNormals()
  for(let xi=0;xi<2;xi++)for(let zi=0;zi<3;zi++){
    const x=xi*2-1,z=(zi-1)*step
    const tint=[[0,2,1],[1,0,2]][xi][zi]
    deckPlate(decks[tint],x,z)
    for(let j=0;j<7;j++)for(let i=0;i<12;i++){
      const px=x+(i-5.5)*.139,pz=z+(j-3)*.136
      const tread=part(treadShape,treads[tint],px,-.012,pz)
      tread.rotation.y=(i+j)%2?pi/4:-pi/4
    }
  }

  // Butt strips across the bay. The free ends continue at the next tile.
  for(const x of [-1,1]){
    for(let j=0;j<4;j++){
      const z=j===0?-1.945:j===3?1.945:-2+j*step
      const outside=j===0||j===3
      const w=outside?.11:.211
      trim(oxide,x,z,1.79,w,-.024,.022)
      trim(strap,x,z,1.778,w-.021,-.017,.026)
      for(let i=0;i<9;i++){
        const px=x+(i-4)*.19
        if(outside)rivet(px,z,i===0||i===8)
        else for(const sign of [-1,1])rivet(px,z+sign*.047,i===0||i===8)
      }
      if(!outside)trim(frame,x,z,1.776,.012,-.015,.009)
    }
  }
  for(const x of [-1.944,0,1.944]){
    const w=x===0?.222:.112
    trim(oxide,x,0,w,4,-.024,.022)
    trim(strap,x,0,w-.021,4,-.017,.025)
    if(x===0)trim(frame,0,0,.012,4,-.015,.009)
    for(let j=0;j<3;j++)for(let k=-2;k<=2;k++){
      const z=(j-1)*step+k*.2
      if(x===0){
        rivet(x-.05,z);rivet(x+.05,z)
      }else rivet(x,z)
    }
  }
  // Crossing pads are scarfed into each splice. Outer half-pads pair when tiled.
  for(const x of [-1.944,0,1.944]){
    for(let j=0;j<4;j++){
      const z=j===0?-1.945:j===3?1.945:-2+j*step
      const width=x===0?.218:.112,depth=j===0||j===3?.11:.208
      trim(patch,x,z,width,depth,-.014,.031)
      const xs=x===0?[-.05,.05]:[0], zs=depth>.12?[-.047,.047]:[0]
      for(const dx of xs)for(const dz of zs)rivet(x+dx,z+dz,true)
    }
  }

  // Planar UVs cross the six separate sheets. Keep one draw per finish.
  const out=new THREE.Group(),parts=new Map()
  root.updateMatrixWorld(true)
  root.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    g.applyMatrix4(o.matrixWorld)
    if(o.material.map){
      const p=g.attributes.position
      const uv=new THREE.BufferAttribute(new Float32Array(p.count*2),2)
      for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/4,.5-p.getZ(i)/4)
      g.setAttribute('uv',uv)
    }else g.deleteAttribute('uv')
    if(!parts.has(o.material))parts.set(o.material,[])
    parts.get(o.material).push(g)
  })
  for(const [m,g] of parts)out.add(new THREE.Mesh(mergeGeometries(g),m))
  out.name='Riveted iron mill flooring'
  return out
}
