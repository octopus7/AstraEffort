import * as THREE from 'three'

// 눈꽃 결정 민들레 — a single rosette bearing a flower and two icy seed heads.
// Ground anchor at the crown. The leaf tips and pappus catch the most wind.
export const view=[.23,.30,1]
const {PI,sin,cos,pow,max,min,sqrt}=Math, tau=PI*2
const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=x=>new THREE.Color(x)
const sat=x=>min(1,max(0,x))
const blend=(a,b,t)=>a.clone().lerp(b,sat(t))
const tint=(c,t)=>c.clone().multiplyScalar(t)
const local=(p,a,x,b,y,c,z)=>p.clone().addScaledVector(a,x).addScaledVector(b,y).addScaledVector(c,z)
const up=V(0,1,0)
const polar=(a,y=0)=>V(sin(a),y,cos(a))
function axes(dir){
  const x=dir.clone().cross(Math.abs(dir.y)>.86?V(0,0,1):up).normalize()
  return [x,dir.clone().cross(x).normalize()]
}

function batch(group,name,roughness,metalness=0,emissive=0){
  const pos=[],rgb=[],uv=[],wind=[],index=[]
  function vert(p,c,w,u=0,v=0){
    pos.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b)
    wind.push(sat(w));uv.push(u,v)
    return wind.length-1
  }
  function tri(a,b,c){index.push(a,b,c)}
  function strip(n,m,fn,loop=false){
    const base=wind.length,k=loop?n:n+1
    for(let j=0;j<=m;j++)for(let i=0;i<k;i++){
      const u=i/n,v=j/m
      vert(...fn(u,v,i,j),u,v)
      if(j<m&&i<n){
        const a=base+j*k+i,b=base+j*k+(i+1)%k
        tri(a,b,a+k);tri(b,b+k,a+k)
      }
    }
  }
  function build(){
    const geom=new THREE.BufferGeometry()
    for(const [key,data,count] of [['position',pos,3],['color',rgb,3],['windWeight',wind,1],['uv',uv,2]]){
      geom.setAttribute(key,new THREE.Float32BufferAttribute(data,count))
    }
    geom.setIndex(index);geom.computeVertexNormals()
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,emissive,side:THREE.DoubleSide})
    const mesh=new THREE.Mesh(geom,mat)
    mesh.name=name;group.add(mesh)
  }
  return {vert,tri,strip,build}
}

export function createProp(){
  const group=new THREE.Group()
  group.name='눈꽃 결정 민들레'
  let seed=82521
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const green=batch(group,'Winter rosette • blue spruce and jade',.69)
  const stems=batch(group,'Fluted stems • frost green and mulberry',.62)
  const petals=batch(group,'Winter sun • honey and lemon ligules',.54)
  const silk=batch(group,'Seed silk and bronze achenes',.47)
  const ice=batch(group,'Dendritic ice • cyan facets',.31,.16,0x041121)
  const winter=C(0x103752),jade=C(0x197f6f),lime=C(0x9ebf59),cyan=C(0x58dccd)
  const purple=C(0x694269),milk=C(0xb7eed9),sky=C(0x44c6f8),blue=C(0x115295)
  const white=C(0xe9fcff),honey=C(0xf99612),gold=C(0xbb5414),umber=C(0x76442c)

  // Crystals grow around a small hexagonal keel. The branches are two-sided
  // tapered blades with raised spines, and each has a pair of backward barbs.
  function snow(p,dir,r,w,angle,detail=1){
    const [a,b]=axes(dir), tintA=blend(blue,sky,rand()*.39)
    const tip=blend(sky,white,.62+rand()*.38)
    const vertex=(t,x,y,z,c,k=0)=>{
      const dx=x*cos(t)-y*sin(t),dy=x*sin(t)+y*cos(t)
      return ice.vert(local(p,a,dx*r,b,dy*r,dir,z*r),c,w+k,dx*.5+.5,dy*.5+.5)
    }
    const mid=vertex(0,0,0,.215,white)
    const ring=[]
    for(let j=0;j<6;j++)ring.push(vertex(angle+(j+.5)*PI/3,.189,0,.043,tintA))
    for(let j=0;j<6;j++){
      const t=angle+j*PI/3
      const span=j%2?.914:1.01
      const L=ring[(j+5)%6], R=ring[j]
      ice.tri(L,R,mid)
      const spine=vertex(t,.54,0,.13,tip,.025)
      const point=vertex(t,span,0,-.036,white,.04)
      const broad=detail?.094:.136
      const l=vertex(t,.47,-broad,.022,tintA,.02),q=vertex(t,.47,broad,.022,sky,.02)
      ice.tri(L,l,spine);ice.tri(spine,l,point)
      ice.tri(R,spine,q);ice.tri(q,spine,point);ice.tri(R,L,spine)
      if(detail){
        const k=vertex(t,.76,-.346,.018,tip,.032)
        const h=vertex(t,.76,.346,.018,tip,.032)
        const shoulder=vertex(t,.658,0,.08,sky,.029)
        ice.tri(l,k,shoulder);ice.tri(q,shoulder,h)
        const innerL=vertex(t,.477,-.233,.031,sky,.023)
        const innerR=vertex(t,.477,.233,.031,sky,.023)
        ice.tri(L,innerL,l);ice.tri(q,innerR,R)
      }
    }
  }

  // A compact, pointed ice bead. Used on the margins of the basal leaves.
  function dew(p,d,r,w){
    const [a,b]=axes(d)
    const q=ice.vert(p.clone().addScaledVector(d,r*1.39),white,w+.018,.5,1)
    const low=ice.vert(p.clone().addScaledVector(d,-r*.56),blue,w,.5,0)
    const ring=[]
    for(let i=0;i<5;i++){
      const t=tau*i/5
      ring.push(ice.vert(local(p,a,r*cos(t),b,r*sin(t),d,0),i%2?cyan:sky,w,i/5,.5))
    }
    for(let i=0;i<5;i++){
      const a=ring[i],b=ring[(i+1)%5]
      ice.tri(a,b,q);ice.tri(b,a,low)
    }
  }

  // Recurved, sharply runcinate leaves with an arched midrib. The basal
  // lobes point back toward the crown; the terminal lobe has a broad shoulder.
  function leaf(angle,length,width,arch,tipY,twist,idx){
    const radial=polar(angle),axis=polar(angle+PI*.5)
    const curve=rand()*.036-.018,phase=rand()*tau
    const stem=[0,.062,.136,.209,.287,.337,.423,.477,.557,.62,.7,.76,.824,.898,.97,1]
    const lobe=[.045,.097,.165,.248,.694,.27,.902,.324,1,.35,.867,.42,.96,.633,.198,.011]
    const edgePull=[0,0,0,.026,.123,.012,.154,.009,.146,.018,.117,.021,.153,.052,.01,0]
    const midColor=blend(jade,C(0x268f72),rand())
    const tipColor=blend(cyan,lime,.05+rand()*.72)
    const flex=.77+.22*rand()
    const shape=(i,j)=>{
      const t=stem[j],side=[-1,-.172,-.041,.041,.172,1][i]
      const m=Math.abs(side),turn=twist*(t-.14)+.17*cos(8*t+phase)
      const h=arch*sin(t*PI*.91)+tipY*t*t+.0035*t
      let k=lobe[j]*(1+.087*sin(j*1.5+phase+side))
      const x=length*(t-.026*sin(t*PI))-edgePull[j]*length*pow(m,1.7)*(1+side*.12)
      const z=side*width*k*cos(turn)+curve*sin(t*t*PI)
      const y=h+side*width*k*sin(turn)+width*k*(.31*m*m-.18*m)+.0021*(1-m)*sin(t*PI)
      const center=local(V(0,0,0),radial,x,axis,z,up,max(.0004*t,y))
      let c=blend(winter,midColor,.08+t*1.17+.14*sin(j*.88+side))
      c=blend(c,tipColor,sat(t-.27)*.67)
      if(m<.06)c=blend(purple,blend(lime,milk,t*.48),min(1,.06+t*2.45))
      else if(m>.98)c=blend(c,cyan,.052+.28*k*t)
      else c=tint(c,.75+.15*(side+.5))
      return [center,tint(c,.57+.34*t+.075*sin(5*angle)+.08*side),pow(t,1.37)*flex]
    }
    const stations=[0,1,2,3,4,4.42,5,6,6.42,7,8,8.42,9,10,10.42,11,12,12.42,13,14,15]
    green.strip(5,stations.length-1,(u,v,i,j)=>{
      const s=stations[j],n=Math.floor(s),f=s-n
      if(!f)return shape(i,n)
      const [p,c,w]=shape(i,n),[p2,c2,w2]=shape(i,n+1)
      const side=i===0?-1:i===5?1:0
      p.lerp(p2,f).addScaledVector(axis,side*.0027).addScaledVector(up,.0012+.0019*side*side)
      return [p,tint(blend(c,c2,f),.89),w+(w2-w)*f]
    })
    for(const j of [4,6,8,10,12]){
      for(const i of [0,5]){
        const [p,c,w]=shape(i,j)
        const [base,cc,ww]=shape(i?3:2,j)
        const side=axis.clone().multiplyScalar(i?1:-1)
        const a=base.clone().addScaledVector(radial,.0019).addScaledVector(up,.0006)
        const b=base.clone().addScaledVector(radial,-.0015).addScaledVector(up,.0006)
        const end=p.clone().lerp(base,.078).addScaledVector(up,.0007)
        green.tri(green.vert(a,tint(cc,.74),ww),green.vert(b,tint(cc,.61),ww),green.vert(end,blend(c,cyan,.31),w))
        if((j*.5+idx+(i?0:1))%5===0){
          dew(p,side.multiplyScalar(.51).add(up).normalize(),.0021+rand()*.0014,w)
        }
      }
    }
  }
  for(let i=0;i<9;i++){
    const t=tau*(i+.11)/9+.096*sin(i*4)
    leaf(t,.163+.046*rand(),.026+.011*rand(),.036+.038*rand(),.005+.016*rand(),.88*sin(i*2+1),i)
  }
  for(let i=0;i<5;i++){
    const t=tau*(i+.48)/5
    leaf(t,.087+.058*rand(),.021+.01*rand(),.061+.03*rand(),.03+.034*rand(),.84*cos(i*3.3),10+i)
  }

  function stalk(control,rad,flex){
    const path=new THREE.CubicBezierCurve3(...control)
    const f=path.computeFrenetFrames(15,false)
    stems.strip(9,15,(u,t,i,j)=>{
      const a=tau*u
      const r=rad*(1-.32*t+.47*pow(t,12)+.21*pow(1-t,7))
      const p=path.getPointAt(t)
      p.addScaledVector(f.normals[j],cos(a)*r).addScaledVector(f.binormals[j],sin(a)*r)
      p.y=max(0,p.y)
      const c=blend(blend(purple,jade,t*2.45),cyan,pow(t,1.42)*.84)
      return [p,tint(c,.88+.24*cos(a*3+.62)+.17*sin(a)),flex*pow(t,1.74)]
    },true)
    return path.getTangent(1)
  }
  function bracts(p,d,r,flex,n){
    const [a,b]=axes(d)
    for(let k=0;k<n;k++){
      const t=tau*k/n
      const out=a.clone().multiplyScalar(cos(t)).addScaledVector(b,sin(t))
      const side=out.clone().cross(d)
      const flare=1+.14*rand(),col=blend(jade,lime,rand()*.5)
      stems.strip(2,4,(u,v,i,j)=>{
        const y=[-.62,-.25,-.28,-.71,-1.18][j]
        const x=[.21,.69,.97,1.13,1.34][j]*flare
        const z=[.09,.28,.24,.13,.005][j]*(2*u-1)
        const pt=local(p,d,(y+.09*(i===1))*r,out,x*r,side,z*r)
        return [pt,blend(winter,col,v+.23*(i===1)),flex+v*.075]
      })
    }
  }
  function globe(p,d,r,n,flex,detail){
    const [a,b]=axes(d)
    const cap=r*.208
    bracts(p,d,cap,flex,11)
    silk.strip(14,7,(u,v)=>{
      const t=tau*u,h=(v-.5)*3.06
      return [local(p,d,cap*sin(h),a,cap*cos(h)*sin(t),b,cap*cos(h)*cos(t)),blend(umber,honey,v),flex]
    },true)
    for(let i=0;i<n;i++){
      const y=1-1.91*(i+.51)/n
      const h=sqrt(1-y*y),az=i*2.399963+rand()*.13
      const dir=local(V(0,0,0),d,y,a,h*cos(az),b,h*sin(az)).normalize()
      const [s,t]=axes(dir)
      const len=r*(.891+.134*rand()),scale=.82+.37*rand()
      const end=p.clone().addScaledVector(dir,len)
      const outer=flex+.105
      const size=r*.027*scale
      // The achene projects from the receptacle and tapers into a silk beak.
      silk.strip(4,2,(u,v,k,j)=>{
        const color=[umber,gold,honey][j]
        const radius=[.64,1.28,.25][j]*size
        return [local(p,dir,r*[.163,.262,.374][j],s,radius*sin(u*tau),t,radius*cos(u*tau)),
          tint(color,.86+.3*(k%2)),flex+.025*v]
      },true)
      silk.strip(3,1,(u,v)=>{
        const dz=.357*r+v*(len-.357*r)
        const radius=size*(.37-.147*v)
        return [local(p,dir,dz,s,radius*cos(tau*u),t,radius*sin(tau*u)),blend(C(0x77bebf),milk,v),flex+.023+.082*v]
      },true)
      const normal=dir.clone().addScaledVector(s,rand()*.4-.2).addScaledVector(t,rand()*.44-.22).normalize()
      const radius=r*scale*(detail?.238:.309)
      snow(end,normal,radius,outer,rand()*tau,detail)
    }
  }
  const large=V(-.061,.337,.005)
  const small=V(.094,.234,-.021)
  const fresh=V(.04,.165,.091)
  const d1=stalk([V(-.004,0,-.002),V(.035,.167,-.043),V(-.084,.207,.028),large],.0051,.855)
  const d2=stalk([V(.004,0,.001),V(.011,.15,.005),V(.096,.122,-.06),small],.0043,.765)
  const d3=stalk([V(0,0,.006),V(-.024,.083,.039),V(.009,.12,.065),fresh],.0041,.652)
  globe(large,d1,.081,76,.855,true)
  globe(small,d2,.051,39,.765,false)

  // The last head still has its crown of strap-shaped ray florets.
  bracts(fresh,d3,.0125,.65,13)
  const [tx,tz]=axes(d3)
  const cup=[[-.011,.003],[-.007,.009],[-.002,.012],[.006,.014],[.011,.01],[.013,.001]]
  stems.strip(12,5,(u,v,i,j)=>{
    const [h,r]=cup[j]
    return [local(fresh,d3,h,tx,r*cos(tau*u),tz,r*sin(tau*u)),blend(jade,lime,v),.646+.016*v]
  },true)
  for(let i=0;i<56;i++){
    const t=i*2.399963,inner=i/55
    const out=tx.clone().multiplyScalar(cos(t)).addScaledVector(tz,sin(t))
    const across=out.clone().cross(d3)
    const reach=(.041-.035*inner)*(.95+.118*rand()), rise=.009+.016*inner+.004*rand()
    const width=.0048*(1-.54*inner)
    const color=blend(gold,honey,.24+.66*rand())
    petals.strip(2,4,(u,v,k,j)=>{
      const h=.005+rise*v+.005*sin(v*PI)+.0018*(k===1)
      const r=reach*(.14+.86*v)
      const w=width*(2*u-1)*[.34,.75,1,.93,.63][j]
      const pos=local(fresh,d3,h,out,r,across,w)
      let c=blend(umber,color,v*1.6+.14)
      c=blend(c,C(0xffec91),v*v*(1-inner)*.87)
      return [pos,tint(c,.89+.13*(k===1)),.65+.19*v]
    })
  }
  for(let i=0;i<17;i++){
    const a=i*2.399963,r=.004+rand()*.006
    const p=local(fresh,d3,.028,tx,r*cos(a),tz,r*sin(a))
    dew(p,d3,.0015+rand()*.0013,.83)
  }
  for(const m of [green,stems,petals,silk,ice])m.build()
  return group
}
