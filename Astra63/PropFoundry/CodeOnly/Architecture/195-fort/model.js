import * as THREE from 'three'

// 성벽 원형 망루. Wall runs along X. Centre two 4 m curtains at X = +/-4,
// Z = 0. Their 1 m wide walks meet the two raised thresholds at Y = 4.
// Ground access faces +Z. Roof walk at 7 m.
export const view = [.56,.34,1]

export function createProp(){
  const group=new THREE.Group()
  group.name='성벽 원형 망루'
  let seed=195
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const R=(a,b)=>a+(b-a)*rand()
  const {sin,cos,PI}=Math, tau=2*PI
  const V=(...v)=>new THREE.Vector3(...v)
  const color=(hex,w=1)=>new THREE.Color(hex).multiplyScalar(w)
  const radial=(a,y,r)=>V(r*sin(a),y,r*cos(a))
  const local=(a,x,y,r)=>a===null?V(x,r,-y):V(x*cos(a)+r*sin(a),y,r*cos(a)-x*sin(a))
  function batch(name,roughness,metalness=0){
    const pos=[],col=[],uv=[],idx=[]
    function face(arr,c,shading=[1,1,1,1],tex=[[0,0],[1,0],[1,1],[0,1]]){
      let n=pos.length/3
      arr.forEach((p,k)=>{
        pos.push(...p.toArray());uv.push(...tex[k]);col.push(...color(c,shading[k]).toArray())
      })
      idx.push(n,n+1,n+2)
      if(arr.length===4)idx.push(n,n+2,n+3)
    }
    function finish(){
      let g=new THREE.BufferGeometry()
      for(const [attr,data,n] of [['position',pos,3],['color',col,3],['uv',uv,2]])
        g.setAttribute(attr,new THREE.Float32BufferAttribute(data,n))
      g.setIndex(idx);g.computeVertexNormals()
      let m=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness})
      m.name=name
      const mesh=new THREE.Mesh(g,m);mesh.name=name;group.add(mesh)
    }
    return {face,finish}
  }
  const stone=batch('Limestone ashlar, mortar and dressings',.88)
  const wood=batch('Oiled chestnut planks',.72)
  const iron=batch('Forged iron straps and old brass',.39,.63)
  const ashlar=[0x989485,0xaba798,0x928e82,0x969586,0xaaa594,0xa29e90,0xa39a87,0xb2aa96]
  const pale=[0xbdb39b,0xc1b79f,0xb9af9a,0xc9bfa8,0xb4ab96]
  const dark=[0x797b70,0x817d73,0x888378,0x73776d,0x8d887e]
  const pick=set=>set[Math.floor(rand()*set.length)]

  // Curved voussoirs with individually worn shoulders. Layers can step out
  // towards the top (machicolations) or pull in (battered foot of the tower).
  function block(a,b,y,h,inside,out,c,bevel=.029,topOut=out,topIn=inside,slices=2,wear=true){
    const d=bevel
    let last
    const chips=[0,1,2,3].map(()=>wear?R(.7,1.35)*(rand()<.095?2:1):1)
    for(let k=0;k<4;k++){
      const t=[0,d/h,1-d/h,1][k]
      const y1=y+t*h, cap=k===0||k===3
      const bevelIn=cap?d:0
      const r=out+(topOut-out)*t-bevelIn, ri=inside+(topIn-inside)*t+bevelIn
      const cut0=chips[k<2?0:2]*d,cut1=chips[k<2?1:3]*d
      let x0=a+bevelIn/out, x1=b-bevelIn/out
      let front0=a+(cut0+bevelIn*.41)/out,front1=b-(cut1+bevelIn*.41)/out
      const ring=[]
      for(let j=0;j<=slices;j++)ring.push(radial(front0+(front1-front0)*j/slices,y1,r))
      ring.push(radial(x1,y1,r-cut1*.83))
      for(let j=0;j<=slices;j++)ring.push(radial(x1+(x0-x1)*j/slices,y1,ri))
      ring.push(radial(x0,y1,r-cut0*.83))
      const light=[.61,.83,1.02,1.13]
      const center=radial((a+b)/2,y1,(ri+r)/2)
      const topUV=p=>[p.x/6+.5,p.z/6+.5]
      for(let i=0;i<ring.length;i++){
        let j=(i+1)%ring.length
        if(last){
          const v=i<slices?1:(i===slices||j===0?.91:.84)
          const lo=light[k-1]*v,hi=light[k]*v
          stone.face([last[i],last[j],ring[j],ring[i]],c,[lo,lo,hi,hi])
        }
        if(cap){
          const x=k===0?j:i,z=k===0?i:j
          stone.face([center,ring[x],ring[z]],c,k===0?[.65,.63,.63]:[1,1.05,1.05],
            [topUV(center),topUV(ring[x]),topUV(ring[z])])
        }
      }
      last=ring
    }
  }
  function barrel(y,h,r,top,c,closed=false){
    const count=40
    for(let k=0;k<count;k++){
      const a=tau*k/count,b=tau*(k+1)/count
      const pa=radial(a,y,r),pb=radial(b,y,r),pc=radial(b,y+h,top),pd=radial(a,y+h,top)
      stone.face([pa,pb,pc,pd],c,[.65,.65,.93,.93])
      if(closed){
        stone.face([V(0,y,0),pb,pa],c)
        stone.face([V(0,y+h,0),pd,pc],c)
      }
    }
  }
  function course(y,h,r,rt,n,palette,phase,d=.03){
    const step=tau/n
    barrel(y,h,r-.074,rt-.074,0x59584e,y===0||y===6.5)
    const joints=Array.from({length:n},(_,i)=>(i+phase+R(-.082,.082))*step)
    for(let i=0;i<n;i++){
      const extra=R(-.009,.012), a=joints[i],b=i+1===n?joints[0]+tau:joints[i+1]
      block(a+.003,b-.003,y+(y===0?0:.006),h-.012,Math.min(r,rt)-.31,r+extra,pick(palette),d,rt+extra)
    }
  }
  course(0,.5,2.246,2.219,13,dark,.18,.04)
  course(.5,.5,2.2,2.15,13,dark,.68,.037)
  course(1,.5,2.15,2.026,13,ashlar,.18)
  for(let i=3;i<7;i++)course(i*.5,.5,2.025,2.025,12,ashlar,i%2*.5)
  course(3.5,.33,2.04,2.127,13,ashlar,.1,.023)
  course(3.83,.17,2.153,2.153,13,pale,.6,.024)
  for(let i=8;i<13;i++)course(i*.5,.5,2.025,2.025,12,ashlar,i%2*.5)
  for(let i=0;i<15;i++){
    const a=i*tau/15
    block(a-.076,a+.076,6.01,.305,1.92,2.087,pick(ashlar),.023,2.31)
    block(a-.096,a+.096,6.31,.19,1.93,2.39,pick(pale),.024)
  }
  course(6.5,.335,2.397,2.397,15,ashlar,.5)
  course(6.835,.165,2.46,2.46,15,pale,0,.023)
  // Circular roof paving inside a low continuous breastwork.
  for(let i=0;i<12;i++){
    const a=i*tau/12
    block(a+.003,a+tau/12-.003,6.916,.084,.747,1.98,pick(ashlar),.013)
  }
  for(let i=0;i<6;i++){
    const a=i*tau/6
    block(a+.003,a+tau/6-.003,6.916,.084,.038,.74,pick(ashlar),.012)
  }
  for(let i=0;i<20;i++){
    const a=(i+.5)*tau/20
    block(a+.003,a+tau/20-.003,6.97,.431,1.805,2.386,pick(ashlar),.027)
    if(i%2===1){
      block(a+.002,a+tau/20-.002,7.394,.636,1.81,2.381,pick(ashlar),.044)
      block(a-.019,a+tau/20+.019,8.019,.167,1.763,2.444,pick(pale),.025)
    }else{
      block(a+.003,a+tau/20-.003,7.39,.105,1.782,2.416,pick(pale),.018)
    }
  }

  // Bevelled convex profiles, in a vertical plane tangent to the tower.
  // p is counterclockwise when viewed from outside. The front bevel is
  // constructed from offset edges to keep long, narrow parts crisp.
  function profile(mat,a,p,back,front,c,bevel=.012){
    const n=p.length,poly=p.map(([x,y])=>new THREE.Vector2(x,y))
    const center=poly.reduce((v,b)=>v.add(b),new THREE.Vector2()).multiplyScalar(1/n)
    const edgeNormals=poly.map((v,i)=>{
      const d=poly[(i+1)%n].clone().sub(v).normalize()
      return new THREE.Vector2(-d.y,d.x)
    })
    const outer=poly.map(q=>local(a,q.x,q.y,front-bevel))
    const inner=poly.map((q,i)=>{
      const u=edgeNormals[(i+n-1)%n],v=edgeNormals[i]
      const qq=q.clone().addScaledVector(u.clone().add(v),bevel/(1+u.dot(v)))
      return local(a,qq.x,qq.y,front)
    })
    const rear=poly.map(q=>local(a,q.x,q.y,back))
    const top=local(a,center.x,center.y,front),bottom=local(a,center.x,center.y,back)
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      mat.face([rear[i],rear[j],outer[j],outer[i]],c,[.58,.58,.79,.79])
      mat.face([outer[i],outer[j],inner[j],inner[i]],c,[.83,.83,1.13,1.13])
      mat.face([top,inner[i],inner[j]],c,[1,.99+.055*(p[i][1]-center.y),.99+.055*(p[j][1]-center.y)])
      mat.face([bottom,rear[j],rear[i]],c)
    }
  }
  function box(mat,a,x,y,w,h,r0,r,c,bev){
    profile(mat,a,[[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]],r0,r,c,bev)
  }
  function cap(a,x,y,z,r,c){
    const p=local(a,x,y,z+r*.48)
    const q=t=>local(a,x+r*cos(t),y+r*sin(t),z)
    for(let i=0;i<7;i++)iron.face([p,q(i*tau/7),q((i+1)*tau/7)],c)
  }
  function knocker(a,x,y,z,r){
    const p=(t,j)=>local(a,x+cos(t)*(r+.015*cos(j)),y+sin(t)*(r+.015*cos(j)),z+.015*sin(j))
    for(let i=0;i<12;i++)for(let k=0;k<6;k++){
      const h=tau/12,step=tau/6
      iron.face([p(i*h,k*step),p((i+1)*h,k*step),p((i+1)*h,(k+1)*step),p(i*h,(k+1)*step)],0xe1a04d)
    }
  }
  const oak=[0x77412a,0x8e502c,0x99542d,0xa56334,0x844425]
  function door(a,y,r,round){
    const half=round?.692:.505, h=round?1.64:1.913, arch=y+h
    const trim=round?.324:.239
    const front=r+(round?.183:.13)
    const courses=round?4:5
    for(let side of [-1,1]){
      for(let k=0;k<courses;k++){
        const w=trim*R(.964,1.12)
        box(stone,a,(half+w/2)*side,y+k*h/courses,w,h/courses-.011,1.68,front+R(-.02,.013),pick(pale),.026)
      }
    }
    const cutAt=x=>arch+(round?Math.sqrt(Math.max(0,half*half-x*x)):0)
    if(round){
      for(let i=0;i<9;i++){
        const lo=PI*i/9+.006,hi=PI*(i+1)/9-.006,ri=half,ro=ri+trim+(i===4?.093:R(-.012,.018))
        const pos=(t,s)=>[s*cos(t),arch+s*sin(t)]
        profile(stone,a,[pos(lo,ri),pos(lo,ro),pos(hi,ro),pos(hi,ri)],1.63,
          front+(i===4?.055:R(-.017,.017)),i===4?0xd2bea0:pick(pale),.024)
      }
    }else{
      box(stone,a,0,arch,1.59,.246,1.78,front+.012,pick(pale),.025)
      box(stone,a,0,y-.109,1.54,.121,1.78,front+.053,0xa49a84,.019)
    }
    const panel=[[-half,y],[half,y],[half,arch]]
    if(round)for(let i=1;i<12;i++)panel.push([half*cos(i*PI/12),arch+half*sin(i*PI/12)])
    panel.push([-half,arch])
    profile(wood,a,panel,r-.06,r,0x351f19,.003)
    const num=round?9:7
    for(let i=0;i<num;i++){
      const x=-half+i*half*2/num+.009,x1=x+half*2/num-.018
      profile(wood,a,[[x,y+.018],[x1,y+.018],[x1,cutAt(x1)-.016],[x,cutAt(x)-.016]],r-.008,r+.032,pick(oak),.009)
      for(let k=0;k<3;k++){
        const px=R(x+.015,x1-.026),py=y+R(.098,h-.49)
        wood.face([local(a,px,py,r+.033),local(a,px+.012,py+.066,r+.033),local(a,px+.007,py+R(.19,.45),r+.033)],
          k===0?0xba7343:0x6d3b28)
      }
    }
    const strap=0x413c39
    for(let k of [0,1]){
      const level=y+(k?h-.17:.355)
      const lo=-half+.02,hi=half*.67
      profile(iron,a,[[lo,level-.065],[hi-.101,level-.05],[hi,level],[hi-.101,level+.05],[lo,level+.065]],
        r+.026,r+.071,strap,.008)
      box(iron,a,lo,level-.106,.085,.212,r+.015,r+.095,0x534b42,.011)
      for(let x of [-.75,-.028,.44])cap(a,x*half,level,r+.07,.026,0xc79759)
    }
    const x=half*.568
    box(iron,a,x,y+.87,.163,.186,r+.029,r+.075,strap,.012)
    cap(a,x,y+.998,r+.074,.042,0xdb9a46)
    knocker(a,x,y+.916,r+.103,.082)
  }
  door(0,0,2.251,true)
  door(PI/2,4,2.052,false)
  door(-PI/2,4,2.052,false)
  // Square the contact patch on both sides so the straight 1 m curtain
  // covers the whole join, including the outer edges at Z = +/-0.50.
  for(let a of [PI/2,-PI/2])for(let k=2;k<8;k++){
    box(stone,a,0,k*.5+.005,1.08,.489,1.82,2.058,pick(ashlar),.022)
  }
  function slit(a,y){
    // Dark recess and flaring pale returns set the loopholes into the stone.
    const h=.914
    box(stone,a,0,y,.244,h,1.928,2.046,0x26282a,.009)
    for(let side of [-1,1]){
      for(let i=0;i<2;i++){
        box(stone,a,.204*side,y+h*i/2,.229,h/2-.009,1.875,2.127+R(-.01,.007),pick(ashlar),.017)
      }
    }
    box(stone,a,0,y-.164,.766,.161,1.87,2.195,pick(pale),.021)
    box(stone,a,0,y+h-.003,.7,.189,1.87,2.163,pick(pale),.02)
  }
  for(let a of [1.07,2.11,PI,-2.11,-1.07])slit(a,2.053)
  for(let a of [0,PI,PI-.77,PI+.77])slit(a,4.661)
  // The watch can reach the roof through the banded central scuttle.
  box(wood,null,0,-.59,1.13,1.18,6.981,7.024,0x4a352a,.009)
  for(let i=0;i<7;i++)box(wood,null,(i-3)*.15,-.547,.143,1.094,7.021,7.063,pick(oak),.007)
  for(const z of [-.38,.285]){
    box(iron,null,-.11,z,.843,.091,7.053,7.096,0x3f3935,.008)
    for(const x of [-.44,.21])cap(null,x,z+.045,7.095,.022,0xc48b4c)
  }
  knocker(null,.316,0,7.09,.075)
  cap(null,.315,.073,7.062,.04,0xbc854d)

  // Local patches of ivy. The root follows the projecting base course and
  // the leaves stand away from the stone on alternating raised midribs.
  const ivy=batch('Wild ivy, last year and new growth',.76)
  const surface=y=>y<.5?2.252-.054*y:y<1?2.21-.1*(y-.5):y<1.5?2.16-.248*(y-1):2.04
  const lobes=[[0,.31],[-.24,.47],[-.395,.3],[-.38,.17],[-.62,-.07],[-.252,-.111],
               [0,-.635],[.252,-.111],[.62,-.07],[.38,.17],[.395,.3],[.24,.47]]
  function leaf(a,y,s,angle,off,c){
    const point=(x,v,h)=>radial(a+s*(x*cos(angle)-v*sin(angle))/2,
      Math.max(.002,y+s*(v*cos(angle)+x*sin(angle))),surface(y)+off+s*h)
    const ctr=point(0,.017,.191)
    const edge=lobes.map(([x,v])=>point(x,v,R(.012,.12)))
    for(let j=0;j<lobes.length;j++){
      const k=(j+1)%edge.length
      ivy.face([ctr,edge[j],edge[k]],c,[1.1,.87-lobes[j][1]*.44,.87-lobes[k][1]*.44])
    }
  }
  function ivyShoot(a,y,len,drift,count,rise=false){
    const phase=R(0,tau),off=R(.02,.048)
    let prev
    for(let i=0;i<=count;i++){
      const t=i/count,b=a+drift*t+.027*sin(6*t+phase)
      const h=y+(rise?1:-1)*t*len
      const cur=[-1,1].map(k=>radial(b+k*.0048,h,surface(h)+off))
      if(prev)ivy.face([prev[0],prev[1],cur[1],cur[0]],0x615e30)
      prev=cur
      const s=R(.141,.219)*(1-.48*t)
      for(let k of [-1,1]){
        if(t>.6&&k<0&&i%2===0)continue
        const c=pick(t>.64?[0x829c3e,0x91a341,0xb0b94f]:[0x466634,0x5a7736,0x6e893a,0x4c6c2e,0x387248])
        leaf(b+k*s*.207,h+R(-.024,.037),s,k*R(.43,1.12),off+R(.002,.051),c)
      }
    }
  }
  for(const [a,y,len,d,n] of [
    [.54,6.142,1.18,-.105,12],[.57,6.226,.65,.134,7],[.455,6.077,.51,-.127,5],
    [-.705,3.643,.727,.116,7],[-.661,3.657,.385,.151,4],
    [.582,.107,1.486,.088,14],[.698,.082,.963,.155,9],[.816,.064,.469,.161,5],
    [-.63,.112,.973,-.103,9],[-.702,.087,.565,-.138,6],
    [2.747,6.124,.876,.08,9],[2.704,6.105,.47,-.039,5],
    [-2.453,.1,1.14,.07,10],[-2.455,.1,.64,-.148,6]
  ])ivyShoot(a,y,len,d,n,y<.2)
  ivy.finish()
  stone.finish();wood.finish();iron.finish()
  return group
}
