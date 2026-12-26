import * as THREE from 'three'

// 목골 삼각 박공. Sit the pivot at the wall plate, 3 m above each storey floor.
// Two 4 m wall panels, two 4 m roof runs, 30° pitch. Overall depth 0.20 m.
export const view=[.398,.319,1]

const {PI,sin,cos,abs,max,min,sqrt}=Math
const tau=2*PI, pitch=Math.tan(PI/6), H=4*pitch
const V=(x,y)=>new THREE.Vector2(x,y)
const rgb=x=>new THREE.Color(x)
const fade=(a,b,t)=>a.clone().lerp(b,max(0,min(1,t)))
const tint=(c,f)=>c.clone().multiplyScalar(f)
const mix=(a,b,t)=>a+(b-a)*t

export function createProp(){
  const assembly=new THREE.Group()
  assembly.name='Louvered oak gable'
  const materials=[]
  function finish(name,roughness,metalness=0){
    const bag={p:[],c:[],uv:[],i:[],mat:new THREE.MeshStandardMaterial({name,vertexColors:true,metalness,roughness})}
    materials.push(bag)
    return bag
  }
  const oak=finish('Hewn dark oak beams',.78)
  const trunnels=finish('End grain and drawbore pins',.77)
  const daub=finish('Chalk lime plaster',.91)
  const slats=finish('Weathered sea-green louvres',.72)
  const hardware=finish('Oiled forged nail heads',.44,.57)
  const pore=rgb(0x2c191d), dry=rgb(0x543326), wood=rgb(0x603729)
  const heart=rgb(0x79482f), end=rgb(0xa6693c), fresh=rgb(0xc99158)
  const chalk=rgb(0xd9c39c), cream=rgb(0xf6dfb6), dust=rgb(0x9b754c)
  const teal=rgb(0x326a69), worn=rgb(0x54897c), iron=rgb(0x3c4349)

  function patch(mat,n,m,sample,rev=false){
    const {p,c,uv,i}=mat,first=p.length/3
    for(let x=0;x<=n;x++) for(let y=0;y<=m;y++){
      const [q,z,col]=sample(x/n,y/m,x,y)
      p.push(q.x,q.y,z);c.push(col.r,col.g,col.b);uv.push(x/n,y/m)
      if(x===n||y===m) continue
      const k=first+x*(m+1)+y,r=k+m+1
      if(rev)i.push(k,k+1,r,r,k+1,r+1)
      else i.push(k,r,k+1,r,r+1,k+1)
    }
  }
  // For mitered pieces the arris is offset along the true angle bisector.
  function inset(points,d){
    return points.map((p,i)=>{
      const a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length]
      const s=p.clone().sub(a).normalize(), t=b.clone().sub(p).normalize()
      const k=d/max(.015,1+s.dot(t))
      return p.clone().addScaledVector(V(-s.y-t.y,s.x+t.x),k)
    })
  }
  // All four corners are independent, so shoulders can be cut flush against a rafter.
  let serial=0
  function beam(coords,z,base,bevel=.013,grain=5){
    let points=coords.map(p=>V(...p))
    if(THREE.ShapeUtils.isClockWise(points))points=[points[3],points[2],points[1],points[0]]
    const seed=++serial*1.7544
    const rings=[points,points,inset(points,.31*bevel),inset(points,bevel)]
    const layers=[0,z-bevel,z-.26*bevel,z]
    for(let k=0;k<4;k++)patch(oak,1,3,(u,v,i,j)=>{
      const q=rings[j][(k+i)%4]
      return [q,layers[j],tint(base,[.39,.74,1.42,1.08][j]*(k%2?.78:1))]
    })
    const [a,b,c,d]=rings[3]
    const length=a.distanceTo(b), steps=max(4,Math.ceil(4*length))
    const at=(u,v)=>a.clone().lerp(b,u).lerp(d.clone().lerp(c,u),v)
    patch(oak,steps,5,(u,v)=>{
      const pigment=.89+.12*sin(v*14+1.2*u+seed)+.082*cos(u*10.1+seed)+.09*sin(seed+v*7-u*4.3)
      return [at(u,v),z,tint(base,pigment+.11*v)]
    })
    // Planed grain streaks and short seasoning checks fade to a point at either end.
    for(let s=0;s<grain;s++){
      const f=seed+1.371*s
      const start=.019+.318*(.5+.5*sin(f))
      const span=(.46+.49*(.5+.5*cos(3.22*f)))*(1-start)
      const dark=s%3!==1
      const mark=fade(base,dark?pore:end,.43+.29*abs(sin(f)))
      patch(oak,max(4,Math.ceil(length*4)),2,(u,v)=>{
        const k=start+span*u
        const wave=.017*sin(f+u*4.6)+.028*cos(f*.69+u*5.6)
        const thickness=(.016+.017*sin(PI*u))*Math.pow(.001+sin(PI*u),.75)
        const t=(s+.48)/grain+wave+(v*2-1)*thickness
        return [at(k,t),z+.0009,fade(base,mark,.57+.43*sin(PI*v))]
      })
    }
    if(length>1.22) {
      const spot=.27+.38*(.5+.5*cos(seed*2.7))
      patch(oak,18,4,(u,v,i,j)=>{
        const s=tau*u
        const k=spot+.092*v*cos(s)/length
        const t=.431+.106*v*sin(s)*(1+.48*cos(s))
        return [at(k,t),z+.00133,[pore,pore,dry,heart,base][j]]
      },true)
    }
  }

  // Plaster is inset between posts with slight trowel variation along each verge.
  const sill=.185, rake=.187/Math.cos(PI/6)
  const roof=x=>H-rake-pitch*abs(x)
  const corner=(roof(0)-sill)/pitch
  const ventY=.768,ring=.377
  function plaster(p,edge){
    const {x,y}=p
    const patina=.055*sin(6.2*x+4.26*y)+.054*cos(8*y-x*5)+.039*sin(x*13+7*y)
    const gap=max(0,min(roof(x)-y,y-sill,abs(abs(x)-.64)-.081,abs(abs(x)-1.85)-.073))
    const shade=min(1,.45*edge+.5*Math.exp(-18*gap))
    return [p,.054+.0014*sin(x*7.3+y*.85),fade(fade(chalk,cream,.34+patina*2),dust,shade+.047)]
  }
  for(const side of [-1,1]){
    patch(daub,30,12,(u,v)=>{
      const x=mix(.579,corner+.09,u),y=mix(.135,roof(x)+.059,v)
      return plaster(V(x*side,y),Math.exp(-12*min(v,1-v,u,1-u)))
    },side<0)
  }
  patch(daub,12,7,(u,v)=>{
    const x=mix(-.624,.624,u)
    return plaster(V(x,mix(1.357,roof(x)+.066,v)),Math.exp(-12*min(v,1-v,u,1-u)))
  })
  const around=(a,r)=>V(r*cos(a),ventY+r*sin(a))
  patch(daub,56,5,(u,v)=>{
    const a=u*tau,k=.61/max(abs(cos(a)),abs(sin(a)))
    return plaster(around(a,mix(ring,k,v)),Math.exp(-8*min(v,1-v)))
  },true)
  patch(oak,56,2,(u,v)=>[around(u*tau,ring+.001),.06*v,tint(pore,.71+.29*v)],true)

  // Wall plate, both barge rafters, king stud and framed central bay.
  beam([[-4,0],[4,0],[corner,sill],[-corner,sill]],.094,dry,.012,7)
  for(const side of [-1,1]){
    const flip=points=>points.map(([x,y])=>[x*side,y])
    beam(flip([[4,0],[0,H],[0,roof(0)],[corner,sill]]),.094,side<0?wood:dry,.015,7)
    for(const [a,b] of [[.554,.723],[1.784,1.931]]){
      beam(flip([[b,sill],[b,roof(b)],[a,roof(a)],[a,sill]]),.089,side<0?dry:wood,.011,5)
    }
    // Swept knee brace, cut square against the bay post and tenoned at the sill.
    const brace=(u,v)=>{
      const x=mix(.723,mix(1.518,1.734,v),u)
      const y=mix(mix(1.267,1.542,v),sill,u)-.198*sin(u*PI)
      return V(x*side,y)
    }
    const profiles=[[0,0],[0,.065],[.021,.077],[.073,.082],[.27,.082],[.69,.082],
      [.941,.082],[.985,.078],[1,.065],[1,0]]
    patch(oak,18,profiles.length-1,(u,v,i,j)=>{
      const [t,z]=profiles[j]
      const c=[.38,.79,1.4,1.04,.84,1.03,.91,1.32,.69,.32][j]*(.98+.09*sin(u*9.4+side))
      return [brace(u,t),z,tint(heart,c)]
    },side<0)
    for(let i=0;i<4;i++)patch(oak,12,1,(u,v)=>{
      const t=.197+.19*i+.025*cos(u*6+i*1.8)+v*.052*sin(PI*u)
      return [brace(.036+.89*u,t),.0829,fade(heart,i%2?dry:end,.63)]
    },side<0)
  }
  beam([[-.554,1.342],[.554,1.342],[.554,1.503],[-.554,1.503]],.089,wood)
  const k=.077
  for(const side of [-1,1]){
    const x=k*side
    beam([[0,1.503],[0,roof(0)],[x,roof(x)],[x,1.503]],.084,heart,.004,2)
  }

  // Oak-framed, through-cut attic vent with inclined painted slats.
  patch(oak,56,1,(u,v)=>[around(u*tau,.37+v*.144),.069,pore],true)
  const frame=[[.369,0,pore],[.369,.071,dry],[.38,.091,end],[.39,.097,fresh],
    [.411,.097,heart],[.419,.085,dry],[.435,.094,heart],[.485,.094,wood],
    [.503,.089,end],[.516,.072,dry],[.516,.049,pore]]
  for(let k=0;k<8;k++)patch(oak,7,frame.length-1,(u,v,i,j)=>{
    const a=(k+.008+.984*u)*PI/4
    const [r,z,c]=frame[j]
    return [around(a,r),z,tint(c,.94+.13*sin(6*u+7*k+4*v))]
  },true)
  const profile=[[.047,0,pore],[.044,.011,teal],[.041,.014,worn],[-.018,.053,teal],
    [-.024,.055,worn],[-.041,.052,teal],[-.046,.042,dry],[-.004,0,pore]]
  for(let i=-3;i<=3;i++){
    patch(slats,10,profile.length-1,(u,v,k,j)=>{
      const [h,z,c]=profile[j],y=.098*i+h
      const w=sqrt(max(.0001,.374*.374-y*y))
      return [V(mix(-w,w,u),ventY+y),z,tint(c,.9+.14*sin(i*3+u*5)+.07*cos(u*11.6))]
    },true)
  }

  function pin(x,y,z,r,metal=false){
    const m=metal?hardware:trunnels
    const band=metal?[pore,iron,rgb(0x929189),iron]:[pore,dry,end,heart]
    patch(m,metal?8:10,3,(u,v,i,j)=>{
      const a=tau*u+x*3,radius=r*[1.24,1,.74,.001][j]
      const p=V(x+cos(a)*radius,y+sin(a)*radius)
      return [p,z+[0,.0015,.004,.005][j],tint(band[j],1+.18*sin(a))]
    })
  }
  for(const side of [-1,1]){
    for(const x of [.64,1.625,1.86,3.292])pin(side*x,.093,.095,.0275)
    for(const x of [.64,1.86,3.16])pin(side*x,roof(x)+.105,.095,.0275)
    for(const y of [.288,1.402])pin(side*.639,y,.09,.026)
    pin(side*1.859,.29,.09,.023)
    pin(side*.83,1.186,.083,.022)
  }
  for(let i=0;i<8;i++){
    const p=around((i+.5)*PI/4,.46)
    pin(p.x,p.y,.094,.015,true)
  }

  for(const {mat,p,c,uv,i} of materials){
    const n=p.length/3,faces=i.length
    for(let k=0;k<n;k++){
      p.push(p[3*k],p[3*k+1],-p[3*k+2])
      c.push(c[3*k],c[3*k+1],c[3*k+2])
      uv.push(uv[k*2],1-uv[k*2+1])
    }
    for(let k=0;k<faces;k+=3)i.push(i[k]+n,i[k+2]+n,i[k+1]+n)
    const geo=new THREE.BufferGeometry()
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
    geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3))
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    geo.setIndex(i)
    geo.computeVertexNormals()
    const piece=new THREE.Mesh(geo,mat)
    piece.name=mat.name
    assembly.add(piece)
  }
  return assembly
}
