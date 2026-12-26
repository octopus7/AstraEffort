import * as THREE from 'three'

// 얕은 여울 돌무더기. Place on the stream bed. The wet margin is 10 cm above it.
export const view = [.34, .61, 1]

export function createProp() {
  const root = new THREE.Group()
  root.name = '얕은 여울 돌무더기'
  const vec = (x,y,z) => new THREE.Vector3(x,y,z)
  const rgb = hex => new THREE.Color(hex)
  const tau = 2*Math.PI
  const { sin, cos } = Math
  let seed = 673971
  const rand = () => (seed = (1664525*seed+1013904223)>>>0)/4294967296
  const range = (a,b) => a+(b-a)*rand()
  const clamp = t => Math.max(0,Math.min(1,t))
  const batch = (name,roughness,two=false) => {
    const material = new THREE.MeshStandardMaterial({roughness,vertexColors:true,side:two?THREE.DoubleSide:THREE.FrontSide})
    material.name = name
    return {material,p:[],n:[],c:[],uv:[]}
  }
  const rock=batch('Water-rounded slate and granite',.81)
  const damp=batch('Polished river stones | wet edge',.31)
  const seam=batch('Milk quartz inclusions',.53)
  const moss=batch('Velvet stream moss',.95)
  const grass=batch('Green rush blades',.68,true)
  function add(b,a,normal,color,offset) {
    const out=a.n || normal
    b.p.push(a.p.x+out.x*offset,a.p.y+out.y*offset,a.p.z+out.z*offset)
    b.n.push(normal.x,normal.y,normal.z)
    b.c.push(color.r,color.g,color.b)
    b.uv.push(a.p.x*.4+a.p.y*.12+.5,a.p.z*.4+a.p.y*.31+.5)
  }
  // Clip an individual rock face along a mineral vein, tide mark or moss fringe.
  function cut(vertices,key,level,up=true) {
    const out=[]
    let a=vertices.at(-1)
    for(const b of vertices) {
      const d=a[key]-level, e=b[key]-level
      if(d*e<0) {
        const t=d/(d-e)
        const v={p:a.p.clone().lerp(b.p,t), n:a.n.clone().lerp(b.n,t).normalize(), c:a.c.clone().lerp(b.c,t)}
        for(const k of ['h','vein','green']) v[k]=a[k]+(b[k]-a[k])*t
        out.push(v)
      }
      if(up?e>=0:e<=0) out.push(b)
      a=b
    }
    return out
  }
  function polygon(b,pts,normal,fn,delta=0) {
    for(let i=1;i<pts.length-1;i++) {
      for(const v of [pts[0],pts[i],pts[i+1]]) {
        const n=v.n.clone().lerp(normal,.37).normalize()
        add(b,v,n,fn(v),delta)
      }
    }
  }
  const wet=v=>v.c.clone().lerp(rgb(0x104150),.37).multiplyScalar(.48+2.1*v.h)
  const dry=v=>v.c
  const mossTint=v=>rgb(0x385d2b).lerp(rgb(0x92a341),clamp((v.green-.842)*2.32))
  const quartz=v=>v.c.clone().lerp(rgb(0xe5d2b4),.47).multiplyScalar(.39+.55*clamp(v.h/.15))
  function patch(t,normal) {
    // Small lobes break up the margin where the moss meets bare stone.
    if(t.every(v=>v.green<.795)) return
    const midpoint=(a,b)=>{
      const p=a.p.clone().lerp(b.p,.5)
      return {p,n:a.n.clone().lerp(b.n,.5).normalize(),c:a.c.clone().lerp(b.c,.5),
        h:p.y,green:(a.green+b.green)*.5+.086*sin(p.x*51+p.y*24)*cos(p.z*44),vein:0}
    }
    function quarter([a,b,c],level){
      if(level===0) {
        const growth=cut(cut([a,b,c],'green',.909),'h',.138)
        polygon(moss,growth,normal,mossTint,.0028)
        return
      }
      const x=midpoint(a,b),y=midpoint(b,c),z=midpoint(c,a)
      for(const sub of [[a,x,z],[x,b,y],[y,c,z],[x,y,z]]) quarter(sub,level-1)
    }
    quarter(t,2)
  }
  function stone(x,z,rx,rz,height,heading,tint,skew=0,quartzX=null,lichen=0,base=0) {
    const hero=rx>.24
    const count=hero?15:rx>.11?11:8
    const angles=[],radial=[]
    const phase=range(0,tau), shoulder=range(-.07,.07), topTilt=range(-.085,.085)
    const exponent=range(.63,.93), shift=range(-.16,.13)
    const signed=q=>Math.sign(q)*Math.pow(Math.abs(q),exponent)
    const palette=rgb(tint)
    for(let k=0;k<count;k++) {
      const a=(k+range(-.16,.16))*tau/count
      angles.push(a)
      radial.push(1+.06*cos(a*3+phase)+.038*sin(a*4+phase)+range(-.036,.036))
    }
    const rings=hero ?
      [[0,.69],[.09,.89],[.23,.987],[.46,1.014],[.678,.97],[.844,.876],[.951,.695],[.993,.364]] :
      [[0,.665],[.16,.935],[.431,1],[.738,.93],[.93,.678]]
    const faces=[], vertices=[]
    function vertex(u,h,w) {
      const xx=u*rx, zz=w*rz
      const p=vec(x+xx*cos(heading)-zz*sin(heading),base+h*height,z+xx*sin(heading)+zz*cos(heading))
      const v={p,n:vec(0,0,0),h:p.y,c:palette.clone(),vein:u+.3*w+.36*h+.049*cos(4*w+phase)+range(-.036,.036),
        green:h*.76+u*.35-w*.15+.19*sin(7*u+2*w+phase)+.12*sin(8*w+phase)+range(-.11,.11)+lichen}
      v.c.multiplyScalar((.34+.64*h)*range(.84,1.094))
      v.c.lerp(rgb(0xc6aa7e),clamp(h-.48)*.21)
      vertices.push(v)
      return v
    }
    function face(a,b,c) {
      const normal=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).normalize()
      for(const v of [a,b,c]) v.n.add(normal)
      faces.push({t:[a,b,c],normal})
    }
    const rows=rings.map(([y,r])=>angles.map((a,i)=>{
      const k=r*radial[i]*range(.975,1.021)
      const u=signed(cos(a))*k*(1+shoulder*sin(a)), w=signed(sin(a))*k
      const h=y? y+y*(u*skew+w*topTilt)+range(-.015,.015) : 0
      return vertex(u+shift*y,h,w+.045*y)
    }))
    const low=vertex(0,0,0), high=vertex(shift,1.005,.045)
    for(let i=0;i<count;i++) {
      const j=(i+1)%count
      face(low,rows[0][i],rows[0][j])
      for(let k=1;k<rows.length;k++){
        const a=rows[k-1],b=rows[k]
        face(a[i],b[i],b[j])
        face(a[i],b[j],a[j])
      }
      face(high,rows.at(-1)[j],rows.at(-1)[i])
    }
    for(const v of vertices) v.n.normalize()
    for(const {t,normal} of faces) {
      polygon(damp,cut(t,'h',.102,false),normal,wet)
      polygon(rock,cut(t,'h',.102),normal,dry)
      if(normal.y<-.22) continue
      if(quartzX!==null) {
        const band=(a,b)=>cut(cut(t,'vein',a),'vein',b,false)
        polygon(seam,band(quartzX,quartzX+.068),normal,quartz,.0019)
        polygon(seam,band(quartzX+.125,quartzX+.144),normal,quartz,.0019)
      }
      if(lichen>0 && normal.y>-.04) patch(t,normal)
    }
  }
  // A tilted little stack with a gravel fan leading downstream.
  stone(-.191,-.24,.59,.445,.53,-.18,0x555f6b,-.13,null,.18)
  stone(-.221,-.232,.491,.363,.323,-.27,0x817b75,-.18,.024,.185,.401)
  stone(.506,-.155,.431,.352,.481,.384,0x6d7b86,-.174,.601,.075)
  stone(-.763,.064,.364,.288,.368,.46,0xab8f71,.209,null,.059)
  stone(-.944,-.373,.26,.245,.233,-.56,0x626c76)
  stone(.139,.293,.408,.302,.356,.14,0xaca291,-.187,null,.09)
  stone(-.443,.361,.288,.205,.252,-.314,0x586771,.104,-.014)
  stone(.753,.326,.222,.173,.219,-.361,0x8d8475,.14)
  stone(.993,-.157,.233,.172,.228,-.195,0xaba48c,-.112)
  stone(.322,-.59,.238,.172,.191,.17,0x8e806d,.08)
  stone(-.715,-.589,.173,.131,.165,.56,0x978e79)
  stone(-.043,.654,.218,.124,.156,-.336,0x697680,.158,.26)
  stone(-.919,.411,.192,.119,.149,.137,0x7c7976,.08)
  const pebbles=[[-1.164,.194,.115],[-.782,.59,.089],[-.581,.551,.121],[-.34,.648,.082],
    [.32,.678,.103],[.473,.582,.119],[.644,.661,.063],[.854,.54,.083],[1.046,.223,.124],
    [.958,.036,.082],[1.244,-.055,.075],[.891,-.472,.117],[.655,-.542,.086],[.031,-.713,.104],
    [-.306,-.739,.081],[-.543,-.722,.069],[-1.067,-.162,.068],[-1.198,-.276,.074]]
  for(const [x,z,r] of pebbles) {
    const color=[0xbe9c79,0x738594,0x648080,0x9e7b60,0x928984][Math.floor(rand()*5)]
    stone(x,z,r,r*range(.58,.88),r*range(.81,1.22),rand()*tau,color)
  }

  // Narrow folded rushes spring from the protected crevices.
  function tuft(x,y,z,height,count) {
    for(let k=0;k<count;k++) {
      const a=k*2.397+range(-.35,.35)
      const h=height*range(.73,1.19), width=h*range(.045,.075), lean=range(.13,.74)
      const dir=vec(cos(a),0,sin(a)), lateral=vec(-sin(a),0,cos(a))
      const base=vec(x,y,z).addScaledVector(dir,range(0,.05))
      const color=rgb([0x25704c,0x75a336,0x398539,0x297e65][k%4])
      function node(t,s) {
        const p=base.clone().addScaledVector(dir,h*(lean*t*t+.09*t)+(s===0?width*.42:0)*(1-t))
        p.y+=h*(t-.24*lean*t*t*t)
        p.addScaledVector(lateral,s*width*(t>.41?(1-t)*1.69:.7+t*.73))
        const c=color.clone().lerp(rgb(0xeece60),Math.pow(t,3)*.5).multiplyScalar((s===0?1.1:.93)*(.3+.85*t))
        return {p,c}
      }
      function tri(a,b,c) {
        const n=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).normalize()
        for(const v of [a,b,c]) add(grass,v,n,v.c,0)
      }
      let prev
      for(const t of [0,.39,.734,1]) {
        const row=[-1,0,1].map(s=>node(t,s))
        if(prev) for(let i=0;i<2;i++) {
          tri(prev[i],row[i],prev[i+1])
          if(t<1) tri(row[i],row[i+1],prev[i+1])
        }
        prev=row
      }
    }
  }
  tuft(-.839,.124,-.206,.69,14)
  tuft(.549,.105,.238,.483,11)
  tuft(-.717,.089,.385,.327,7)
  tuft(.864,.08,-.346,.39,8)
  for(const b of [rock,damp,seam,moss,grass]){
    const geometry=new THREE.BufferGeometry()
    for(const [key,array,size] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]]) {
      geometry.setAttribute(key,new THREE.Float32BufferAttribute(array,size))
    }
    const mesh=new THREE.Mesh(geometry,b.material)
    mesh.name=b.material.name
    root.add(mesh)
  }
  return root
}
