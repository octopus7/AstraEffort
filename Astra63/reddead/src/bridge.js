import * as THREE from 'three'
import { ground } from './land.js'
import { createTrain } from '../art/bridgeTrain.js'

// The bridge, track and right of way share a small, generated wood/steel atlas.
// The local long axis of each timber is mapped along the grain, even on inclines.
function weathering(random) {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size * 2
  const ctx = canvas.getContext('2d')
  const field = ctx.createImageData(size, size * 2)
  const grain = Float32Array.from({length:size}, () => random() - .5)
  const sample = new Float32Array(64 * 64).map(() => random() - .5)
  const noise = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y)
    const r = x - i, t = y - j, a = (j & 63) << 6, b = ((j+1)&63) << 6
    return (1-t)*((1-r)*sample[a+(i&63)]+r*sample[a+((i+1)&63)]) +
      t*((1-r)*sample[b+(i&63)]+r*sample[b+((i+1)&63)])
  }
  for (let y = 0; y < 2 * size; y++) for (let x = 0; x < size; x++) {
    const p = 4 * (y * size + x)
    let shade = 222 + (random() - .5) * 35 + 29*noise(x/21,y/29)
    if (y < size) {
      const curve = x + 4 * Math.sin(y * .02 + .01*x) + 21*noise(x/89, y/85)
      const knot = Math.hypot(x-173,(y-244)*.48)
      const f = curve + 16 * Math.exp(-knot*.03)
      shade += grain[Math.floor(f)&511] * 66 + noise(f/9,y/80)*49
      shade -= 100 * Math.exp(-knot*.08) + 42*Math.cos(knot*.9)*Math.exp(-knot*.04)
      if (noise(f*.8,y/78) < -.37) shade -= 60
    } else {
      const n = noise(x/33,y/29)+noise(x/11,y/9)*.6+noise(x*.5,y*.5)*.35
      shade += n*40
      if (n < -.29) {
        field.data[p] = 255
        field.data[p+1] = shade*.72
        field.data[p+2] = shade*.51
        field.data[p+3] = 255
        continue
      }
    }
    field.data[p] = field.data[p+1] = field.data[p+2] = shade
    field.data[p+3] = 255
  }
  ctx.putImageData(field,0,0)
  const tex = new THREE.CanvasTexture(canvas)
  tex.flipY = false
  tex.anisotropy = 4
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function crossingSign() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 160
  const g = canvas.getContext('2d')
  g.fillStyle = '#251f1a'
  g.fillRect(0,0,1024,160)
  g.lineWidth = 4
  g.strokeStyle = g.fillStyle = '#e9cd91'
  g.strokeRect(10,10,1004,140)
  g.textAlign = 'center'
  g.font = 'bold 83px Georgia, serif'
  g.fillText('MERCY  CREEK',512,109,625)
  g.font = 'bold 32px Georgia, serif'
  g.fillText('C & W',96,91)
  g.fillText('1889',928,91)
  for (const x of [96,928]) for (const y of [46,114]) {
    g.fillRect(x-35,y,70,3)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return new THREE.MeshStandardMaterial({map:texture,roughness:.9})
}

// Batch static truss parts into indexed meshes. Centerline X=0 in local space.
function builder(random, material, root) {
  const vertices=[], normals=[], colors=[], coords=[], indices=[]
  const box = new THREE.BoxGeometry()
  const pin = new THREE.CylinderGeometry(.5,.5,1,6)
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
  const color = new THREE.Color()
  function beam(from,to,width,depth,tint,wood=false,round=false) {
    const shape = round ? pin : box
    const {position, normal} = shape.attributes
    b.set(to[0]-from[0],to[1]-from[1],to[2]-from[2])
    const length = b.length()
    if (length < 1e-5) return
    b.multiplyScalar(1/length)
    if (Math.abs(b.x) < .95) a.set(1,0,0)
    else a.set(0,0,-1)
    c.crossVectors(a,b).normalize()
    a.crossVectors(b,c)
    const x = (from[0]+to[0])*.5, y = (from[1]+to[1])*.5, z = (from[2]+to[2])*.5
    const start = vertices.length/3
    const du = Math.min(.92,Math.max(width,depth)*1.25)
    const dv = Math.min(.476,length*.071)
    const u = .5 + (random()-.5)*(.96-du), v = (wood ? .25 : .75) + (random()-.5)*(.48-dv)
    color.setHex(tint).multiplyScalar(.89 + random()*.22)
    for (let i=0; i < position.count; ++i) {
      const px=position.getX(i), py=position.getY(i), pz=position.getZ(i)
      const nx=normal.getX(i), ny=normal.getY(i), nz=normal.getZ(i)
      const ix=px*width, iy=py*length, iz=pz*depth
      vertices.push(x+a.x*ix+b.x*iy+c.x*iz,y+a.y*ix+b.y*iy+c.y*iz,z+a.z*ix+b.z*iy+c.z*iz)
      normals.push(a.x*nx+b.x*ny+c.x*nz,a.y*nx+b.y*ny+c.y*nz,a.z*nx+b.z*ny+c.z*nz)
      colors.push(color.r,color.g,color.b)
      coords.push(u+du*(Math.abs(nx)>.5 ? pz : px),v+dv*(Math.abs(ny)>.5 ? pz : py))
    }
    const ii=shape.index.array
    for(let i=0;i<ii.length;i++) indices.push(start+ii[i])
  }
  function block(x,y,z,w,h,d,tint,wood=false) {
    if(w>h && w>d) beam([x-w/2,y,z],[x+w/2,y,z],d,h,tint,wood)
    else if(d>h) beam([x,y,z-d/2],[x,y,z+d/2],w,h,tint,wood)
    else beam([x,y-h/2,z],[x,y+h/2,z],w,d,tint,wood)
  }
  function flush(name) {
    const geo = new THREE.BufferGeometry()
    const attr=(name,arr,size=3)=>geo.setAttribute(name,new THREE.Float32BufferAttribute(arr,size))
    attr('position',vertices)
    attr('normal',normals)
    attr('color',colors)
    attr('uv',coords,2)
    geo.setIndex(indices)
    geo.computeBoundingSphere()
    const mesh = new THREE.Mesh(geo,material)
    mesh.name = name
    mesh.castShadow = mesh.receiveShadow = true
    root.add(mesh)
    vertices.length=normals.length=colors.length=coords.length=indices.length=0
  }
  return {beam,block,flush}
}

export function createBridge(scene) {
  const root = new THREE.Group()
  root.position.x = 30
  root.name = 'C & W / Mercy Creek viaduct'
  scene.add(root)
  let state = 1889
  function random() {
    state = (Math.imul(state,1664525)+1013904223)>>>0
    return state / 4294967296
  }
  const atlas=weathering(random)
  const surface = new THREE.MeshStandardMaterial({
    map:atlas,bumpMap:atlas,bumpScale:.007,vertexColors:true,roughness:.84
  })
  surface.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader
      .replace('#include <roughnessmap_fragment>',`
        float ironMask=step(.5,vMapUv.y);
        float oxide=smoothstep(.093,.32,sampledDiffuseColor.r-sampledDiffuseColor.b);
        float roughnessFactor=clamp(roughness-(.226-.245*oxide)*ironMask+.14*(.66-sampledDiffuseColor.g),.208,.97);
      `)
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=ironMask*(.581-.415*oxide);')
  }
  const {beam,block,flush} = builder(random,surface,root)
  const blocks=[]
  const both=[-1,1]
  const iron=0x423932, oxide=0x685649, dark=0x352f2b, edge=0x986044
  const wood=0x896544, creosote=0x564234, bright=0xe3c693
  const sign=crossingSign()
  const railY=z=>(Math.abs(z)<=25 ? 3 : ground(30,z))+.155

  // Paired timber bents anchored on dressed stone piers.
  for(const z of [-23,-16,-5,5,16,23]) {
    for(const s of both) {
      for(let h=0;h<4;h++) block(s*3,-.93+h*.46,z,1.48-h*.09,.445,1.43-h*.08,0x887961)
      block(s*3,.84,z,1.45,.29,1.48,0xb4a083)
      beam([s*3,.95,z],[s*2.7,2.47,z],.46,.48,creosote,true)
      beam([s*3,.95,z],[s*1,2.47,z],.29,.34,wood,true)
      for(const side of both) {
        beam([s*3,.96,z],[s*2.86,2.38,z+side*1.8],.25,.23,creosote,true)
      }
    }
    block(0,2.21,z,7.66,.35,.56,creosote,true)
  }
  for(const x of [-3.35,-2.75,-.765,.765,2.75,3.35]) {
    block(x,2.59,0,.33,.44,50,creosote,true)
  }
  block(0,2.91,0,7.18,.205,50,0x2d241e,true)
  for(let i=0; i<180; i++) {
    const z = (i+.5)*50/180-25
    const tone = [0x846349,0xa4886e,0x9d805f,0xa48362,0x8a7562][Math.floor(random()*5)]
    block(0,2.972+random()*.007,z,7.42+random()*.09,.15,.267,tone,true)
    if(i%3===0) for(const s of both) {
      block(1.02*s,3.055,z,.064,.019,.064,dark)
      block(3.12*s,3.055,z,.064,.019,.064,dark)
    }
  }
  for(const s of both) {
    const x=3.57*s
    blocks.push([30+x-.17,30+x+.17,-24.8,24.8,2.1])
    block(x,2.88,0,.32,.71,50,iron)
    block(x,3.25,0,.41,.075,50,edge)
    block(x,2.52,0,.41,.075,50,oxide)
    // Close-set safety rails against the deck and more open lattice above.
    for(const h of [3.56,4.12]) block(x-.11*s,h,0,.115,.122,49.6,wood,true)
    for(let i=0;i<=40;i++) {
      const z = i*1.235-24.7
      block(x-.11*s,3.64,z,.098,1.05,.098,creosote,true)
      if(i%4===0) {
        block(x-.11*s,3.39,z,.17,.21,.19,iron)
        block(x-.11*s,4.11,z,.156,.148,.097,iron)
        beam([x-.19*s,4.12,z],[x-.22*s,4.12,z],.044,.044,edge,false,true)
      }
    }
    const height = z => 10.98 - 1.49*(z/20)**2
    for(let i=0;i<=8;i++) {
      const z=i*5-20, h=height(z)
      block(x,(h+3.06)/2,z,.18,h-3.06,.27,iron)
      for(const t of both) block(x+t*.102,(h+3.06)/2,z,.054,h-3.06,.33,oxide)
      if (i<8) {
        const next=height(z+5)
        // Riveted plate girders, double-angle diagonal ties and caps
        beam([x,h,z],[x,next,z+5],.235,.37,oxide)
        beam([x,h+.185,z],[x,next+.185,z+5],.39,.059,edge)
        beam([x,h-.2,z],[x,next-.2,z+5],.38,.063,iron)
        for(const t of both) {
          const near = i<4 ? z : z+5, far = i<4 ? z+5 : z
          const a=x+t*.103
          beam([a,height(near),near],[a,3.08,far],.063,.178,oxide)
        }
        if (Math.abs(z+2.5)<8) beam([x,3.16,z],[x,next,z+5],.048,.063,dark)
        beam([x,h,z],[-x,next,z+5],.058,.06,iron)
      }
      for(const y of [3.13,h]) {
        for(const t of both) {
          block(x+t*.15,y,z,.05,.65,.61,iron)
          for(const u of both) for(const v of both) {
            beam([x+t*.174,y+.204*u,z+.216*v],[x+t*.209,y+.204*u,z+.216*v],.072,.072,edge,false,true)
          }
        }
      }
      if(s===1) {
        block(0,h,z,7.21,.23,.22,iron)
        for (const end of both) {
          beam([3.57*end,h-1.49,z],[1.96*end,h,z],.138,.17,oxide)
        }
      }
    }
    beam([x,3.12,-24.7],[x,height(-20),-20],.32,.34,oxide)
    beam([x,3.12,24.7],[x,height(20),20],.32,.34,oxide)
    block(0,9.52,s*20,5.76,.97,.34,iron)
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(5.6,.875), sign)
    plate.position.set(0,9.52,s*20.18)
    plate.rotation.y=s===1 ? 0 : Math.PI
    root.add(plate)
  }
  flush('Parker truss, decking and trestle')

  // Continuous iron rails, ash ties and spikes. Split into cullable track lengths.
  for(let section=-300; section<260; section+=35) {
    const end = section+35
    for(let z=section; z<end; z+=1) {
      const a=railY(z), b=railY(z+1), m=(a+b)*.5
      const detail = Math.abs(z) < 220
      if(Math.abs(z+.5)>25) {
        block(0,m-.19,z+.5,2.61+random()*.11,.19,.231,creosote,true)
      }
      for(const s of both) {
        const x = .765*s
        beam([x,a-.055,z],[x,b-.055,z+1],.089,.11,0x958579)
        if(detail) {
          beam([x,a-.119,z],[x,b-.119,z+1],.167,.046,iron)
          block(x,m-.099,z+.5,.27,.043,.21,iron)
          block(x+s*.097,m-.064,z+.5,.052,.07,.053,dark)
        }
      }
    }
    flush('Track '+section)
  }

  // Telegraph poles and three sagging wires, on the far side of the viaduct.
  const wire=[]
  let previous
  for(let z=-280; z<260; z+=28) {
    if (Math.abs(z)<25) continue
    const x=5.3,y=ground(30+x,z),top=y+6.75+random()*.4
    beam([x,y-.5,z],[x,top+.29,z],.212,.212,creosote,true,true)
    block(x,top-.17,z,2.13,.143,.14,wood,true)
    for (const s of both) beam([x,top-.86,z],[x+.68*s,top-.17,z],.06,.06,iron)
    blocks.push([x+29.86,x+30.14,z-.14,z+.14,7])
    for(const offset of [-.9,-.42,.9]) {
      const a=x+offset
      block(a,top-.015,z,.075,.25,.075,dark)
      block(a,top+.07,z,.132,.103,.132,0x46776e)
      if(previous) {
        const prev=previous
        const segment=t=>[a,THREE.MathUtils.lerp(prev.top,top,t)+.08-.069*(z-prev.z)*t*(1-t),THREE.MathUtils.lerp(prev.z,z,t)]
        for(let i=0;i<12;i++) wire.push(...segment(i/12),...segment((i+1)/12))
      }
    }
    previous={top,z}
  }
  const lines = new THREE.BufferGeometry()
  lines.setAttribute('position',new THREE.Float32BufferAttribute(wire,3))
  root.add(new THREE.LineSegments(lines,new THREE.LineBasicMaterial({color:0x291d16,transparent:true,opacity:.59})))
  for(const s of both) {
    const z=s*29, y=railY(z)-.155, x=s*3.2
    block(x,y+1.91,z,.14,4.3,.14,creosote,true)
    for(const t of both) beam([x-t*.95,y+2.89,z+.1*t],[x+t*.95,y+3.97,z+.1*t],.067,.224,bright,true)
    block(x,y+3.45,z,.25,.25,.32,0x96341c)
    for(const t of both) for(const u of both) {
      beam([x+t*u*.72,y+3.43+u*.41,z+.1*t],[x+t*u*.85,y+3.43+u*.483,z+.1*t],.079,.226,oxide)
    }
    blocks.push([x+29.91,x+30.09,z-.09,z+.09,4])
  }
  flush('Telegraph line and crossing signs')

  const train=createTrain(scene,railY)
  return {blocks,update(dt,{time,wet=0}) {
    surface.color.setScalar(1-.31*wet)
    surface.roughness=.84-wet*.47
    train.update(time, wet)
  }}
}
