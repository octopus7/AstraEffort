import * as THREE from 'three'
import { finish } from './paint.js'

// Construction units are centimetres. All random choices belong to this instance.
export function createCottage({renderer,scene,camera,target,atlas}){
  let state=27321
  function rnd(a=0,b=1){state=(Math.imul(1664525,state)+1013904223)>>>0;return a+(b-a)*state/4294967296}
  const {sin,cos,PI,abs,sqrt,pow,min,max,hypot}=Math, tau=PI*2, clamp=(x,a,b)=>min(b,max(a,x))
  const mix=(a,b,t)=>a+(b-a)*t
  const wood=1,door=2,tile=3,plaster=4,rock=5,iron=6,brass=7,light=8,earth=9,leaf=10,soot=11
  const pos=[],info=[],grain=[],tri=[],surface=[]
  function vertex(p,m,id,tint,u,v,edge,s=.5,t=.5){
    surface.push(s,t)
    pos.push(...p);info.push(m,id,tint);grain.push(u,v,edge)
  }
  function grid(U,V,invert,fn) {
    const i0=pos.length/3
    for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
      fn(i/U,j/V)
      if(!i||!j)continue
      const d=i0+j*(U+1)+i,a=d-U-2,b=a+1,c=d-1
      if((i+j)%2){
        if(invert)tri.push(a,c,d,a,d,b);else tri.push(a,b,d,a,d,c)
      }else{
        if(invert)tri.push(a,c,b,c,d,b);else tri.push(a,b,c,c,b,d)
      }
    }
  }

  // Each face gets a different crop from its own swatch. Work in local
  // centimetres before bending, so oak grain follows the arch and fascia.
  function faceMap(m, ext, seed, face, sign) {
    const key=seed+face*13+sign*7
    const noise=n=>{const a=sin(key*8.791+n*39.47)*21563.38;return a-Math.floor(a)}
    const timber=m===wood||m===door
    const i=face===0?1:0, j=face===2?1:2
    const angle=timber?0:m===tile?noise(5)*1.58-.79:noise(5)*tau
    const c=cos(angle),s=sin(angle)
    const width=abs(c)*ext[i]+abs(s)*ext[j]
    const height=abs(s)*ext[i]+abs(c)*ext[j]
    const base=(timber?415:m===tile?467:338)*(.88+.26*noise(3))
    const density=(noise(4)<.5?-1:1)/max(2.25*max(width,height),base)
    const across=timber?(noise(7)<.5?-1:1)/max(2.22*height,base*.755):density
    const ox=.5+(noise(0)-.5)*max(0,.915-2*width*abs(density))
    const oy=.5+(noise(1)-.5)*max(0,.915-2*height*abs(across))
    return (raw,p)=>{
      let a,b
      if(m===plaster){
        // Use the finished wall height, not the tapered gable parameter.
        const side=face===0
        a=side ? .5-sign*p[2]/902 : .49+p[0]/758
        b=side ? (sign>0 ? .53 : .615)-(p[1]-242)/650
              : (sign>0 ? .522 : .486)-(p[1]-430)/833
      }else{
        a=ox+(raw[i]*c-raw[j]*s)*density
        b=oy+(raw[i]*s+raw[j]*c)*across
      }
      // 3.8% gutter plus limited texture gradients keep mips away from the joins.
      return [(Number(m===rock||m===plaster)+clamp(a,.038,.962))*.5,
              (Number(m===rock||m===tile)+clamp(b,.038,.962))*.5]
    }
  }
  // A carved solid. The local long axis u always follows the fibres or the fall of the roof.
  function carved(m,L,W,H,r,map,tint=1,steps=9,rough=1) {
    const seed=rnd(2,701), ext=[L/2,W/2,H/2]
    r=min(r,...ext.map(s=>s*.935))
    const size=ext.map(x=>max(4,Math.ceil((x-r)*2/steps)+4))
    function coord(a,i){
      const n=size[a],e=ext[a],k=i*n
      if(k<2)return -e+k*r/2
      if(k>n-2)return e+(k-n)*r/2
      return (e-r)*(2*(k-2)/(n-4)-1)
    }
    for(let f=0;f<3;f++)for(const sign of [-1,1]){
      const a=(f+1)%3,b=(f+2)%3
      const swatch=m<=rock?faceMap(m,ext,seed,f,sign):null
      grid(size[a],size[b],sign<0,(s,t)=>{
        const q=[]
        q[f]=ext[f]*sign;q[a]=coord(a,s);q[b]=coord(b,t)
        const k=q.map((v,i)=>v-clamp(v,-ext[i]+r,ext[i]-r)),len=hypot(...k)
        let edge=1-max(...k.map(x=>abs(x)))/len
        const [u,v,w]=q
        const dent=rough*(.47*sin(seed+u*.15+v*.17)*sin(w*.21+v*.08+u*.056)+.23*cos(seed+u*.41+w*.32-v*.18)+.31*sin(.08*v+.077*u-.09*w+seed))
        const chisel=m===rock ? .586 : .103
        const scale=(r+dent)/len*(1-chisel*edge)
        for(let i=0;i<3;i++)q[i]+=(scale-1)*k[i]
        if(m===rock){for(let i=0;i<3;i++)q[i]+=rough*1.73*sin(seed*13.7+u*2.1+v*3.71-w*2.71+i*4.65)}
        const p=map(...q)
        edge=clamp(edge*3.25,0,1)
        const flatTile=m===tile && H>50
        const tex=swatch?swatch([u,v,w],p):null
        vertex(p,m,seed,tint,flatTile?u/L+5:u,flatTile?w/H:v+.83*w,edge,tex?.[0],tex?.[1])
      })
    }
  }
  function box(m,x,y,z,L,W,H,r,tint=1,step=10,rough=1,vertical=false){
    carved(m,L,W,H,r,(u,v,w)=>vertical?[x-v,y+u,z+w]:[x+u,y+v,z+w],tint,step,rough)
  }
  const block=(...args)=>box(wood,...args)
  function post(x,y,z,L,W,H,r,tint=1,swerve=0){
    const f=rnd(0,5)
    carved(wood,L,W,H,r,(u,v,w)=>[x-v+swerve*sin(u/L*4+f)+.65*cos(u*.052+f),y+u,z+w+swerve*sin(u/L*5.7+f)],tint,8,1.3)
  }
  function ball(m,x,y,z,a,b,c,tint=1,n=16){
    const seed=rnd(0,617)
    grid(n,n/2,true,(u,v)=>{
      const h=(v-.5)*PI
      vertex([x+a*cos(h)*cos(tau*u),y+b*sin(h),z+c*cos(h)*sin(tau*u)],m,seed,tint,u*a*6,v*b*3,0)
    })
  }
  function boulder(x,y,z,W,H,D,tint=1,r=min(W,H,D)*.24,weather=1){
    const ph=rnd(1,59), dx=rnd(-.07,.07),dy=rnd(-.04,.04),dz=rnd(-.06,.06)
    carved(rock,W,H,D,r,(u,v,w)=>{
      const a=2*u/W,b=2*v/H,c=2*w/D
      return [x+u*(1-.032*b*b-.019*c*c)+v*dx+weather*1.3*sin(ph+w*.08+v*.04),
        y+v*(1-.026*a*a-.038*c*c)+dy*u+dz*w+weather*1.5*cos(.07*u+.13*w+ph),
        z+w*(1-.019*b*b-.026*a*a)+weather*1.56*cos(u*.12-v*.04+ph)]
    },tint,21,weather*1.33)
  }
  // Footings and limewash
  box(rock,0,52,0,630,120,790,14,.56,23)
  rnd() // Skip one draw to keep the variation of the stone courses stable.
  const roof=x=>834-1.645*x+.001494*x*x+49*pow(x/410,12)
  const sag=z=> -14*(1-pow(z/501,2))+33*(z/501-1)-7
  carved(plaster,646,600,800,10,(u,v,w)=>{
    const x=u
    return [x,85+(v/600+.5)*(slope(abs(x),w)-100),w]
  },1,11,.21)
  for(const s of [-1,1]){
    for(let i=0;i<2;i++){
      const y=i*63+26
      let x=-343
      const split=(end,count)=>{
        while(count>0){
          const l=(end-x)/count*(count>1?rnd(.745,1.226):1)
          boulder(x+l/2,y,s*392,l+6,73,94,rnd(.86,1.13))
          x+=l;count--
        }
      }
      if(s==1){split(-219,1);x=31;split(343,3)}
      else split(343,6+i)
      let z=-356
      for(let n=6+i;n>0;n--){
        const l=(356-z)/n*(n>1?rnd(.79,1.21):1)
        boulder(s*310,y,z+l/2,87,73,l+7,rnd(.86,1.13))
        z+=l
      }
    }
    for(const g of [-1,1]){
      post(g*309,273,s*391,312,65,69,8,rnd(.9,1.04),4)
      post(g*311,384,s*398,99,80,83,10,.92)
      carved(wood,124,29,34,5,(u,v,w)=>[g*(286-.48*u-v*.87),391+u*.87-.48*v,s*(407+w*g)],.86)
    }
    block(0,474,s*400,520,59,58,8,.98,9,1.6)
    post(0,602,s*400,276,63,53,7,.95,1)
    // Under-eave plates and rafters
    carved(wood,932,61,92,9,(u,v,w)=>[s*332-w,392+v+sag(u)*.16,u],.87)
    for(let z=-425;z<430;z+=170){
      carved(wood,85,42,43,7,(u,v,w)=>[s*(336+u*.76-v*.65),375+v*.76+u*.65+sag(z)*.16,z+s*w],.83)
    }
  }

  // Bowed roof, swept fascia, individual overlapping split-red clay tiles
  function slope(x,z){return roof(x)+sag(z)*(1-x*.00203)}
  for(const s of [-1,1]){
    carved(wood,407,38,960,9,(u,v,w)=>{
      const x=200+u
      return [s*x,slope(x,s*w)-24+v,s*w]
    },.78,12,1.4)
    for(const side of [-1,1]){
      // Carved bargeboards with upturned eaves
      carved(wood,597,64,73,12,(u,v,w)=>{
        const t=u/597+.5,x=(side<0?400:407)*t-4+13*sin(PI*t)
        const dy=-1.645+.002988*x+588/410*pow(x/410,11)
        const a=Math.atan(min(0,dy)),tip=pow(t,16),lift=tip*(38-.16*v)
        return [s*(x-v*sin(a)-tip*(.46*v-1)),slope(x,side*490)-4+v*cos(a)*(1-.09*tip)+lift,side*490+s*w]
      },1.025,7,1.03)
    }
    for(let j=3;j>=0;j--){
      const start=[-2,94,190,287][j], end=[114,211,311,401][j]
      const count=j%2?6:5, width=922/(count-(j%2?.92:0))
      let cursor=-461
      for(let i=0;i<count;i++){
        const span=width*(j%2&&(i===0||i===count-1)?.54:1)
        const mid=cursor+span/2;cursor+=span
        const reach=end+rnd(-4,4),length=reach-start
        const tilt=rnd(-.024,.024),y=rnd(.2,2.4),rise=rnd(2.8,5.3)
        carved(tile,length,22,span-3.4,5.5,(u,v,w)=>{
          const t=u/length+.5,f=2*w/span
          const x=start+t*length+w*tilt-6*f*f*t*t-1.6*pow(abs(sin(f*PI)),.67)
          const z=mid+s*w
          return [s*x,slope(x,z)+v+y+6+28*t+rise*(.54-1.32*f*f)-.96*cos(PI*f*2)-2.6*pow(1-abs(f),12),z]
        },rnd(.837,1.092),8,.64)
      }
    }
  }
  // End grain, ridge barrel tiles and raised collar bands
  for(const s of [-1,1]){
    post(0,799+sag(489*s),s*492,97,44,81,7,1.03)
  }
  function barrel(z,len,r,depth,tint){
    carved(tile,len,2.76*r,depth,4.8,(u,v,w)=>{
      const a=v/r,zz=z+u
      return [(r+w)*sin(a),813+sag(zz)+(r+w)*cos(a),zz]
    },tint,8,.78)
  }
  for(let i=0;i<6;i++)barrel((i-2.5)*171,175,53,18,rnd(.9,1.025))
  for(let i=-3;i<=3;i++)barrel(i*171,32,60,18,1.055)
  // Chimney of quarried stone, open dark flue
  const X=196,Z=-312
  box(soot,X,681,Z,111,400,109,4,1,21)
  for(let row=0;row<5;row++)for(const s of [-1,1]){
    const y=515+83*row
    const a=81+sin(row*3.7)*4
    if(row%2){
      boulder(X+s*39,y,Z+s*38,91,99,95,rnd(.93,1.12))
      boulder(X+s*39,y,Z-s*38,91,99,95,rnd(.9,1.12))
    }else{
      boulder(X+s*41,y,Z+s*17,a+10,100,128,rnd(.87,1.09))
      boulder(X+s*41,y,Z-s*62,91,99,49,rnd(.91,1.09),11)
    }
  }
  for(const s of [-1,1]){
    boulder(X,914,Z+s*70,203,57,69,1.11,13)
    boulder(X+s*72,914,Z,64,57,91,1.12,14)
  }
  // Round-headed door and jamb. Each board ends independently on the arch.
  const D=-89, spring=302,R=96
  for(let i=0;i<8;i++){
    const c=(-3.5+i)*24
    carved(door,264,24,25,3.6,(u,v,w)=>{
      const x=c-v,t=(u+132)/264
      const y=spring+sqrt(max(0,R*R-x*x))
      return [D+x,mix(35,y,t),414+w]
    },rnd(.962,1.041),8,.43)
  }
  box(soot,D,166,410,195,254,18,5)
  for(const s of [-1,1]){
    post(D+s*114,148,426,286,41,51,6,.99)
    block(D+s*114,spring,428,47,35,59,5,1.04)
    carved(wood,172,42,51,5,(u,v,w)=>{
      const a=PI/4+u/114,rad=114+v
      return [D+s*sin(a)*rad,spring+cos(a)*rad,426+w*s]
    },1.01,7,.68)
  }
  carved(wood,54,50,66,6,(u,v,w)=>[D-v*(1+u*.0048),spring+116+u,427+w],1,7,.9)
  boulder(D,17,483,238,56,136,1.25,14,.64)
  // Hand forged hardware
  for(const y of [119,291]){
    const x=D-88
    box(iron,x+42,y,432,95,21,10,2.6,1,6,.24)
    carved(iron,21,21,11,2.3,(u,v,w)=>[x+87+.707*(u-v),y+.707*(u+v),432+w],1,6,.29)
    box(iron,x,y,437,47,18,18,6,.98,5,.21,true)
    for(const s of [-1,1])box(iron,x,y+s*18,438,10,22,22,4,1.14,5,.26,true)
    for(const d of [19,51,84])ball(iron,x+d,y,437,5,5,3.5,1.37)
  }
  const K=D+61
  ball(brass,K,211,430,17,22,6,.79)
  ball(brass,K,211,438,9,11,13,1)
  grid(40,12,false,(u,v)=>{
    const r=21+4.8*cos(tau*v)
    vertex([K+r*cos(tau*u),190+r*sin(tau*u),447+4.7*sin(tau*v)],brass,91,1,u*100,v*30,.2)
  })
  // Glazed casement and deep timber ledge
  const C=163,A=295
  box(door,C,A,408,140,139,28,6,.73)
  for(const sx of [-1,1])for(const sy of [-1,1]){
    box(light,C+sx*22,A+sy*24,423,40,42,7,2,1,7,.13)
  }
  block(C,A,426,97,11,14,2,.87,6,.24)
  post(C,A,427,101,12,14,2,.84)
  for(const s of [-1,1]){
    post(C+s*59,A,423,121,26,43,4,.94)
    block(C,A+s*54,421,105,14,21,3,.9,7,.47)
  }
  block(C,A+69,426,148,31,53,5,.95)
  block(C,A-72,437,164,32,77,6,1.06)
  // An uneven scalloped earth patch, sparse broad blades and worn cobbles.
  function soil(x,z) {return -1+1.68*cos(x*.027)*sin(z*.037)+.77*sin(z*.116+x*.087)}
  grid(264,96,false,(a,t)=>{
    const k=tau*a
    const s=1+.024*sin(7*k)+.021*sin(13*k)+.012*cos(32*k)+.008*sin(69*k)
    const f=t*s/pow(pow(abs(cos(k)),3)+pow(abs(sin(k)),3),1/3)
    const x=468*f*cos(k), z=(k<PI?754:689)*f*sin(k)
    vertex([x,soil(x,z)-4*pow(t,15),z],earth,4,1,x,z,t)
  })
  function tuft(x,z,h,n) {
    let f=rnd(0,6)
    for(let i=0;i<n;i++){
      const a=f+i*2.39996,s=sin(a),c=cos(a),w=rnd(.08,.17)*h
      const l=rnd(.14,.87),length=h*rnd(.7,1.25),seed=rnd(1,700),tint=rnd(.84,1.22)
      grid(2,7,false,(u,t)=>{
        const d=(.22+1.1*t)*l*length,width=(2*u-1)*w*pow(1-t,.66)
        const y=length*(1.7*t-(.7+l*.58)*t*t)-4
        const bend=d+abs(width)*.65
        vertex([x+c*bend-s*width,y+soil(x,z),z+s*bend+c*width],leaf,seed,tint,t,u,0)
      })
    }
  }
  for(const s of [-1,1]){
    tuft(s*354,448,79,14);tuft(s*313,479,32,11)
    tuft(s*375,-407,70,11);tuft(s*376,258,51,10)
    tuft(s*388,-178,43,9);tuft(s*55,-449,38,11)
  }
  tuft(56,491,42,12);tuft(-247,459,34,10)
  for(let i=0;i<99;i++){
    const a=rnd(0,tau),f=rnd(.84,.96)/pow(pow(abs(cos(a)),3)+pow(abs(sin(a)),3),1/3)
    const x=441*cos(a)*f,z=661*sin(a)*f
    if(rnd()<.6 && !(x<-6 && x>-194 && z>0))tuft(x,z,rnd(6,18),7)
    else{
      const l=rnd(10,33)
      boulder(x,-.04*l,z,l,l*.51,l*.73,rnd(.8,1.09),l*.19,.18)
    }
  }
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  geo.setAttribute('traits',new THREE.Float32BufferAttribute(info,3))
  geo.setAttribute('grain',new THREE.Float32BufferAttribute(grain,3))
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(surface,2))
  geo.setIndex(tri)
  geo.computeVertexNormals()
  const mat=finish(geo,atlas)
  const cottage=new THREE.Mesh(geo,mat)
  cottage.castShadow=cottage.receiveShadow=true
  cottage.scale.setScalar(.01)
  scene.add(cottage)
  scene.background=new THREE.Color(0xddd0c9)
  const sun=new THREE.DirectionalLight(0xfff2d8,1.5)
  sun.position.set(7,18,11)
  Object.assign(sun.shadow.camera,{left:-9,right:9,top:10,bottom:-8,near:.2,far:42})
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.bias=-.00024
  sun.shadow.normalBias=.023
  sun.castShadow=true
  scene.add(sun)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=THREE.PCFSoftShadowMap
  target.set(-.21,3.58,-.16)
  const pitch=.081,yaw=23.6*PI/180
  camera.position.set(34.5*sin(yaw)*cos(pitch),34.5*sin(pitch),34.5*cos(yaw)*cos(pitch)).add(target)
  return {size:12.81}
}
