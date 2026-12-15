import * as THREE from 'three'
import { ground, road, clear, river, seeded } from './land.js'

// A seamless mineral grain, cut along the bedding planes of the rock.
function sandstone(rand) {
  const n = 256
  const bytes = new Uint8Array(n*n*4)
  const samples = Float32Array.from({length: n*n}, rand)
  const noise = (x,y,p) => {
    const i = Math.floor(x), j = Math.floor(y)
    const m = p-1
    const a = x-i, b = y-j
    const v = (u,w) => samples[(u&m)+(w&m)*n]
    return (1-b)*((1-a)*v(i,j)+a*v(i+1,j))+b*((1-a)*v(i,j+1)+a*v(i+1,j+1))
  }
  for (let y=0; y<n; y++) for (let x=0; x<n; x++) {
    const offset = 4*(x+y*n)
    const cloud = noise(x/32,y/32,8)
    const crack = noise(x/8,y/8,32)
    const band = Math.cos(y*Math.PI/8+cloud*5+crack*1.8)
    const grain = 169+cloud*32+crack*24+rand()*30+band*6-(band>.96?14:0)
    bytes.set([grain,grain,grain-3,255],offset)
  }
  const map = new THREE.DataTexture(bytes,n,n)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.magFilter = THREE.LinearFilter
  map.needsUpdate = true
  return map
}

// Several articulated twigs on each tuft. Dense silver tips grow in the sun,
// lower leaves tend to ochre and expose the old wood underneath.
function sage(rand) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const c = canvas.getContext('2d')
  c.lineCap = 'round'
  const twig = (x,y,angle,size,depth) => {
    const xx = x+Math.sin(angle)*size, yy = y-Math.cos(angle)*size
    c.strokeStyle = depth>2?'#61513a':'#887450'
    c.lineWidth = 1.2+depth*1.2
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(xx,yy)
    c.stroke()
    if(depth) {
      twig(xx,yy,angle*.74+rand()*.45-.225,size*.74,depth-1)
      for(const side of [-1,1]) {
        const t = .45+rand()*.45
        twig(x+(xx-x)*t,y+(yy-y)*t,angle*.7+side*(.42+rand()*.5),size*.73,depth-1)
      }
    }
    if(depth<2) {
      const colors = ['#718065','#919770','#9ba986','#b6bb94','#c4c69c','#d2c187']
      for(let k=0;k<13;k++) {
        const a = angle+rand()*2.4-1.2, r = rand()*12
        c.fillStyle=colors[Math.min(5,Math.max(0,Math.floor(rand()*4+2-yy/58)))]
        c.beginPath()
        c.ellipse(xx+Math.sin(a)*r,yy-Math.cos(a)*r,1.3+rand()*1.7,4+rand()*6,a,0,2*Math.PI)
        c.fill()
      }
    }
  }
  twig(128,258,0,74,4)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 2
  return map
}

function batch() {
  const points=[], rgb=[], uv=[], faces=[]
  return {
    point(x,y,z,color,light,u,v) {
      rgb.push(color.r*light,color.g*light,color.b*light)
      uv.push(u,v)
      points.push(x,y,z)
      return points.length/3-1
    },
    tri(a,b,c) {faces.push(a,b,c)},
    build(scene,name,map,cutout=false) {
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
      geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
      geo.setIndex(faces)
      geo.computeVertexNormals()
      const mat = new THREE.MeshLambertMaterial({
        vertexColors:true, map, side:cutout?THREE.DoubleSide:THREE.FrontSide,
        alphaTest:cutout ? .37 : 0, flatShading:!cutout
      })
      const mesh = new THREE.Mesh(geo,mat)
      mesh.name = name
      mesh.receiveShadow = true
      scene.add(mesh)
    }
  }
}

export function addStones(scene) {
  const rand = seeded(0xa835094)
  const tau = Math.PI*2
  const stones = batch(), bushes = batch()
  const sand = [0x998975,0x857364,0xaf906e,0x766558,0x988679,0xb5a186]
  const shale = [0x615750,0x736a5f,0x625e59,0x59534c,0x8a7c6f]
  const pick = arr => arr[Math.floor(rand()*arr.length)]
  let cost = 0
  function rock(x,z,r,damp,verge=false) {
    if(cost>75600 || (!verge&&clear(x,z))) return
    const base = ground(x,z)-.25*r
    const sides = r>.42 ? 8 : r>.14 ? 5 : 4
    const tint = new THREE.Color(pick(damp?shale:sand))
    const rise = (.42+rand()*.68)*r
    const side = (.46+rand()*.51)*r
    const tilt = rand()*.41-.2
    const a = rand()*tau, u = Math.cos(a), v = Math.sin(a)
    const bottom=[],top=[]
    // Stratification aligns with the top edge of each fractured block.
    const vertex = (lx,h,lz,b) => stones.point(
      x+lx*u-lz*v,base+h+tilt*lx,z+lx*v+lz*u,tint,b,lx*.6+lz*.12,h*.6+lz*.29)
    const crown = vertex(.12*r,rise,0,1.03)
    for(let i=0;i<sides;i++) {
      const phi = (i+rand()*.33)*tau/sides
      const radius = .77+rand()*.38
      const px=Math.cos(phi)*radius*r, pz=Math.sin(phi)*radius*side
      const foot = r>.4
        ? Math.min(-r*.2,ground(x+px*u-pz*v,z+px*v+pz*u)-base-tilt*px-.1)
        : -r*.2
      bottom.push(vertex(px,foot,pz,.27+rand()*.15))
      if(sides>4) top.push(vertex(px*(.51+rand()*.43),rise*(.59+rand()*.4),pz*(.54+rand()*.33),.7+rand()*.31))
    }
    for(let i=0;i<sides;i++) {
      const j=(i+1)%sides
      if(sides>4) {
        stones.tri(bottom[i],top[i],bottom[j])
        stones.tri(bottom[j],top[i],top[j])
        stones.tri(top[i],crown,top[j])
        cost+=3
      } else {
        stones.tri(bottom[i],crown,bottom[j])
        cost++
      }
    }
  }
  function scrub(x,z,r) {
    if(cost>75600 || clear(x,z) || road(x,z)<3.4 || Math.abs(z-river(x))<6.1) return
    const y=ground(x,z)-r*.09
    const tone = new THREE.Color().setRGB(.68+rand()*.38,.71+rand()*.32,.62+rand()*.29)
    for(let i=0;i<10;i++) {
      const a=i*2.4+rand()*.28
      const dx=Math.cos(a), dz=Math.sin(a)
      const w=(.28+rand()*.21)*r
      const h=(.72+rand()*.44-i*.032)*r
      const offset=r*(.06+.086*i)
      const id = bushes.point(x-w*dz,y,z+w*dx,tone,.26,0,0)
      bushes.point(x+w*dz,y,z-w*dx,tone,.34,1,0)
      bushes.point(x+w*dz+dx*offset,y+h,z-w*dx+dz*offset,tone,1,1,1)
      bushes.point(x-w*dz+dx*offset,y+h,z+w*dx+dz*offset,tone,.91,0,1)
      bushes.tri(id,id+1,id+2)
      bushes.tri(id,id+2,id+3)
      cost+=2
    }
  }
  // Weathered ledges outside the rideable valley, then patches of ground cover.
  for(let i=0;i<58;i++) {
    const x=(i%2?-1:1)*(132+rand()*41), z=rand()*472-248
    for(let j=0;j<6;j++) rock(x+rand()*9-4,z+rand()*10,1+rand()*4,false)
  }
  for(let i=0;i<210;i++) {
    const x=rand()*260-130,z=rand()*418-222
    if(clear(x,z)||road(x,z)<4) continue
    for(let j=0;j<4;j++) scrub(x+rand()*6,z+rand()*6,.33+rand()*.62)
    for(let j=0;j<3;j++) rock(x+rand()*2,z+rand()*2,.06+rand()*.42,false)
  }
  // Accumulated river gravel gets darker towards the waterline.
  for(let i=0;i<223;i++) {
    const x=rand()*252-126, k=i%2?1:-1
    const reach=3.45+rand()*2.2
    for(let j=0;j<12;j++) {
      const px=x+rand()*2.3, pz=river(px)+k*(reach+rand()*1.16-.55)
      if(road(px,pz)>3.1) rock(px,pz,j===0 ? .15+rand()*.52 : .043+.19*rand()**3,reach<5)
    }
  }
  for(let i=0;i<4200 && cost<75600;i++) {
    const x=rand()*160-80,z=rand()*390-205
    if(clear(x,z)) continue
    const d=road(x,z)
    if(d<1.45 || d>4.3) continue
    for(let j=0;j<9;j++) rock(x+rand()*1.08,z+rand()*1.08,.024+rand()**2*.087,false)
  }
  // Low outcrops behind the last shops and above the millrace. The sage
  // catches in the cracks in little drifts rather than a continuous line.
  for(const [x,z,count] of [[-9,197,9],[6,209,8],[12,193,7],[-39,-184,10],[-50,-195,9],[19,-182,6]]){
    for(let i=0;i<count;i++){
      const u=x+(rand()-.5)*13,v=z+(rand()-.5)*10
      rock(u,v,.61+rand()*1.83,false)
      for(let j=0;j<5;j++)scrub(u+rand()*4-2,v+rand()*3,.26+rand()*.94)
    }
  }
  // Gravel washed up to the lip of the raised walk and the mill yard.
  for(let i=0;i<84;i++){
    const yard=i%3===0, x=yard?-10+rand()*3:(i%2?1:-1)*(4.2+rand()*2)
    const z=yard?-178+rand()*14:98+rand()*79
    for(let j=0;j<7;j++)rock(x+rand()*.55,z+rand()*1.15,.027+rand()**2*.10,yard,true)
  }
  stones.build(scene,'Scree and gravel',sandstone(rand))
  bushes.build(scene,'Silver sage',sage(rand),true)
}
