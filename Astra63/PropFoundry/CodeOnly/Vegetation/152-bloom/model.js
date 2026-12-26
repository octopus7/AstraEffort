import * as THREE from 'three'

// 노란 유채꽃. A small stand of spring rape, rooted at ground level.
export const view = [.34,.31,1]

const {sin,cos,PI} = Math, tau=PI*2
const V=(x,y,z)=>new THREE.Vector3(x,y,z)
const up=V(0,1,0)
const col=n=>new THREE.Color(n)
const blend=(a,b,t)=>a.clone().lerp(b,t)
const radial=a=>V(cos(a),0,sin(a))
const at=(p,u,k)=>p.clone().addScaledVector(u,k)

// Shared vertices along each blade maintain a soft curl, but each half of
// the blade has its own row of normals at the midrib.
function surface(parent,name,roughness,emissive=0) {
  const p=[],c=[],uv=[],f=[]
  function point(pos,colour,u,v) {
    p.push(...pos);c.push(...colour);uv.push(u,v)
    return p.length/3-1
  }
  function strip(a,b,closed=true) {
    for(let i=0;i<a.length-(closed?0:1);i++) {
      const j=(i+1)%a.length
      f.push(a[i],a[j],b[i],b[i],a[j],b[j])
    }
  }
  function finish() {
    const g=new THREE.BufferGeometry()
    for (const [key,array,size] of [['position',p,3],['color',c,3],['uv',uv,2]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(array,size))
    g.setIndex(f);g.computeVertexNormals()
    const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({
      name,roughness,emissive,side:THREE.DoubleSide,vertexColors:true
    }))
    mesh.name=name;parent.add(mesh)
  }
  return {point,strip,finish,tri:(a,b,d)=>f.push(a,b,d)}
}

export function createProp() {
  const group=new THREE.Group()
  group.name='노란 유채꽃'
  let seed=152731
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const stems=surface(group,'Canola • waxy green stems and siliques',.64)
  const leaves=surface(group,'Canola • blue-green leaves and pale ribs',.86)
  const petals=surface(group,'Rapeseed petals • butter yellow',.71,0x2e1100)
  const buds=surface(group,'Flower buds • lime green to lemon',.64)
  const anthers=surface(group,'Pollen • saffron centres',.79,0x321300)
  const stemShade=col(0x3e733d), green=col(0x92b53e), tipGreen=col(0xc4cf36)
  const dark=col(0x104332),leafGreen=col(0x367831),blueGreen=col(0x1b6651)
  const golden=col(0xd96800), butter=col(0xf6ae02), lemon=col(0xffdd18)
  const pale=col(0xfff449)
  function axes(direction) {
    const u=V(0,0,1).cross(direction)
    if(u.lengthSq()<.0001)u.set(1,0,0)
    u.normalize()
    return [u,direction.clone().cross(u).normalize()]
  }
  function stem(path,start,end,r1,r2,n=5) {
    let prev
    const d=path.at(-1).clone().sub(path[0]).normalize(),[u,v]=axes(d)
    path.forEach((p,i)=>{
      const t=i/(path.length-1),row=[],r=r1+(r2-r1)*t
      const color=blend(start,end,t)
      for(let j=0;j<n;j++) {
        const a=j*tau/n
        const q=at(at(p,u,cos(a)*r),v,sin(a)*r)
        if(p.y===0) q.y=0
        row.push(stems.point(q,color,j/n,t))
      }
      if(prev)stems.strip(prev,row)
      prev=row
    })
  }
  // Egg-shaped flower buds and domed pollen grains.
  function bud(s,p,d,h,r,c1,c2,n=5) {
    const [u,v]=axes(d),a=s.point(p,c1,.5,0),b=s.point(at(p,d,h),c2,.5,1)
    const row=[]
    for(let i=0;i<n;i++) {
      const o=at(at(at(p,d,h*.443),u,cos(i*tau/n)*r),v,sin(i*tau/n)*r)
      row.push(s.point(o,blend(c1,c2,.53),i/n,.44))
    }
    for(let i=0;i<n;i++) {
      const j=(i+1)%n
      s.tri(a,row[j],row[i]);s.tri(row[i],row[j],b)
    }
  }
  function leaf(p,a,length,width,rise,drop,young=false) {
    const d=radial(a),side=radial(a+PI*.5),twist=(rand()-.5)*1.5, sway=(rand()-.5)*.33
    const master=blend(blueGreen,leafGreen,young?.73+.2*rand():rand()*.58)
    const start=blend(dark,master,.2+rand()*.43)
    const rib=blend(master,col(0xc3d974),young?.29:.18)
    const profile=young ? [[0,.18],[.17,.54],[.41,.88],[.62,1],[.86,.66],[1,.018]]
      : [[0,.092],[.15,.136],[.237,.521],[.316,.264],[.405,.718],[.458,.431],[.56,.875],
        [.636,.76],[.717,1],[.862,.82],[.948,.451],[1,.015]]
    let prev
    profile.forEach(([t,w],i)=>{
      const center=at(at(p,d,t*length),side,length*sway*t*t)
      center.y+=length*(rise*t-drop*t*t)
      const tint=blend(start,master,Math.min(t*1.7,1)).multiplyScalar(.84+.32*t)
      const row=[]
      for(const u of [-1,-.03,.03,1]) {
        const edge=Math.abs(u)>.5
        const dist=edge?width*w*u*(.9+.19*rand()):width*u*(1-t*.9)
        const q=at(center,side,dist)
        q.y+=dist*(twist*t+sin(t*9+u*1.35)*.156)
        if(edge) {
          q.y+=width*w*(.17+.09*sin(i*2.612+a))
          q.addScaledVector(d,-w*width*.18*(.6+rand()*.5))
        }
        const color=edge?blend(tint,green,young?.159:.048).multiplyScalar(.81+rand()*.3)
          :blend(tint,rib,.84-t*.43)
        row.push(leaves.point(q,color,u*.5+.5,t))
      }
      if(prev)leaves.strip(prev,row,false)
      prev=row
    })
  }
  function bloom(p,d,r) {
    const [u,v]=axes(d),start=rand()*tau
    const face=blend(butter,lemon,.21+rand()*.65)
    bud(buds,at(p,d,-r*.37),d,r*.41,r*.279,stemShade,tipGreen,4)
    for(let i=0;i<4;i++) {
      const a=start+i*PI*.5+rand()*.101
      const x=at(u.clone().multiplyScalar(cos(a)),v,sin(a))
      const y=d.clone().cross(x)
      const len=r*(.872+rand()*.239),cup=.18+rand()*.37
      function petal(t,w,z,color) {
        const pos=at(at(at(p,x,t*len),y,w*len),d,(cup*t+z)*len)
        return petals.point(pos,color,w*.8+.5,t)
      }
      const throat=petal(.011,0,0,golden)
      const heart=petal(.608,0,-.033,face)
      const edge=blend(face,pale,.32)
      const border=[
        petal(.333,-.241,.035,butter),petal(.633,-.482,.108,face),
        petal(.899,-.384,.094,edge),petal(1.013,-.171,.068,edge),
        petal(.967,0,.039,face),petal(.989,.236,.102,edge),
        petal(.86,.434,.137,edge),petal(.574,.476,.153,face),
        petal(.267,.199,.045,butter),throat
      ]
      border.forEach((id,k)=>petals.tri(heart,id,border[(k+1)%border.length]))
    }
    bud(anthers,p,d,r*.266,r*.212,golden,butter)
    for(let i=0;i<4;i++) {
      const a=start+i*PI*.5+.41
      const q=at(at(at(p,d,r*.143),u,cos(a)*r*.164),v,sin(a)*r*.164)
      const h=anthers.point(at(q,d,r*.124),pale,.5,1)
      const l=anthers.point(at(q,u,r*.068),golden,0,0)
      const b=anthers.point(at(q,v,r*.057),butter,.5,.18)
      const t=anthers.point(at(q,u,-r*.068),golden,1,0)
      anthers.tri(l,b,h);anthers.tri(b,t,h)
    }
  }
  // Open flowers spiral up the raceme. Short stalks in the centre show the
  // next group of buds, while two longer seed pods sit below the flowers.
  function raceme(p,k,turn) {
    const h=.112*k
    const node=t=>at(at(p,up,h*t),radial(turn),.019*k*t)
    stem([p,node(.54),node(1)],green,tipGreen,.0048*k,.0021*k)
    for(let i=0;i<8;i++) {
      const t=i/8,a=turn+i*2.39996,ray=radial(a)
      const origin=node(.05+t*.71),r=(.055-.022*t)*k
      const center=at(at(origin,ray,r),up,(.032+.005*rand())*k)
      const elbow=at(at(origin,ray,.56*r),up,.009*k)
      stem([origin,elbow,center],green,tipGreen,.00199*k,.00141*k,4)
      const direction=at(ray.clone().multiplyScalar(.93-.45*t),up,.324+.655*t+rand()*.26).normalize()
      bloom(center,direction,k*(.0349+.006*rand()-.009*t))
    }
    for(let i=0;i<11;i++) {
      const t=i/11,a=turn+i*2.39996,dir=radial(a)
      const o=node(t*.137+.812),r=(.027-.021*t)*k
      const q=at(at(o,dir,r),up,k*(.013+t*.006))
      stem([o,q],green,tipGreen,.0016*k,.0011*k,3)
      const d=at(dir.multiplyScalar(.51*(1-t)),up,1).normalize()
      bud(buds,q,d,(.023-t*.011)*k,(.0094-t*.004)*k,green,blend(lemon,green,t*.93),4)
    }
    for(let i=0;i<2;i++) {
      const d=radial(turn+PI*i+.53),o=node(.012+i*.032)
      const q=at(at(o,d,.052*k),up,.02*k)
      const b=at(at(q,d,.018*k),up,.062*k)
      stem([o,q],green,green,.0016*k,.00155*k,3)
      bud(stems,q,b.sub(q).normalize(),.074*k,.0047*k,green,tipGreen,4)
    }
  }
  const stemsData=[
    [-.052,-.054,-.093,.791,-.048,1.11,2.93],
    [.056,-.047,.197,.663,-.103,1.015,.94],
    [-.098,.024,-.276,.565,.047,.926,4.41],
    [.041,.087,.089,.461,.225,.976,2.67],
    [-.01,.056,-.09,.586,.107,.918,1.51]
  ]
  for (const [j,[x0,z0,x,y,z,k,a]] of stemsData.entries()) {
    const base=V(x0,0,z0),top=V(x,y,z),bow=radial(a).multiplyScalar(.029)
    const pos=t=>at(blend(base,top,t),bow,sin(t*PI))
    const path=Array.from({length:10},(_,i)=>pos(i/9))
    stem(path,stemShade,green,.0093*k,.00454*k,6)
    raceme(top,k,a)
    for(let i=0;i<7;i++) {
      const fraction=i/7,t=.064+fraction*.87,young=i>2
      const length=(.265-.152*fraction)*(.79+.28*rand())
      const height=.6+.705*fraction+rand()*.5
      leaf(pos(t),a+i*2.4,length,length*(young?.216:.299),height,
        Math.min(height+.026,.939-.346*fraction),young)
    }
    if(j<4) {
      const direction=radial([.107,-.54,2.173,-.41][j])
      const start=pos(.538),end=at(pos(.891),direction,.161)
      const branch=t=>at(blend(start,end,t),direction,.039*sin(t*PI))
      const mid=branch(.5)
      stem([start,branch(.24),mid,branch(.76),end],stemShade,green,.0051,.0039)
      raceme(end,k*.803,a+.87)
      leaf(mid,a+1.035,.129,.024,1.03,.327,true)
    }
  }
  for(const s of [stems,leaves,petals,buds,anthers])s.finish()
  return group
}
