import * as THREE from 'three'

// 회전초 — a mature Russian thistle after the root has snapped.
// Metres. The broken heel is at (0,0,0). Forks inherit the parent's wind weight.
export const view = [.94,.27,1]

export function createProp(){
  const root=new THREE.Group()
  root.name='Wind-dried Russian thistle'
  let state=8582179
  const rand=()=> (state=Math.imul(1664525,state)+1013904223>>>0)/4294967296
  const pick=(lo,hi)=>lo+(hi-lo)*rand()
  const sign=()=>rand()<.5?1:-1
  const {sin,cos,PI,pow}=Math
  const V=(...p)=>new THREE.Vector3(...p)
  const C=(c,k=1)=>new THREE.Color(c).multiplyScalar(k)
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
  const middle=V(0,.397,0)
  const direction=(a,e)=>V(cos(a)*cos(e),sin(e),sin(a)*cos(e))
  const tangent=(a,b)=>b.clone().addScaledVector(a,-a.dot(b)).normalize()
  const around=(u,v,a)=>u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a))
  const remap=(t,min,max)=>min+t*(max-min)
  function surface(name,roughness,sided=false) {
    const xyz=[],rgb=[],uv=[],wind=[],ix=[]
    function put(p,color,u,v,w){
      xyz.push(p.x*1.07,Math.max(0,p.y),p.z);rgb.push(...color.toArray())
      uv.push(u,v);wind.push(Math.min(1,Math.max(0,w)))
      return wind.length-1
    }
    function finish(){
      const geo=new THREE.BufferGeometry()
      for(const [key,data,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2],['windWeight',wind,1]])
        geo.setAttribute(key,new THREE.Float32BufferAttribute(data,n))
      geo.setIndex(ix)
      geo.computeVertexNormals()
      const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness,side:sided?THREE.DoubleSide:THREE.FrontSide})
      mat.name=name
      const mesh=new THREE.Mesh(geo,mat)
      mesh.name=name
      root.add(mesh)
    }
    return {put,ix,finish}
  }
  const cane=surface('Ribbed umber cane and sun-bleached branchlets',.86)
  const paper=surface('Curled ochre spines and rose-gold fruit wings',.93,true)
  // Carry the same local frame along the branch so the lighter longitudinal
  // ridges run unbroken through the elbows.
  function twig(path,radius,n,tint,startWeight,endWeight,order){
    let previous,normal=Z.clone()
    const last=path.length-1,points=[]
    const base=C(order===0?'#603121':order===1?'#814222':'#9c5729')
    const tip=C(order<2?'#dcac5a':'#ebc27c')
    const ribs=Array.from({length:n},(_,j)=>j===1?1.29:pick(.75,1.04))
    for(let i=0;i<=last;i++){
      const t=i/last,p=path[i]
      const dir=path[Math.min(last,i+1)].clone().sub(path[Math.max(0,i-1)]).normalize()
      if(Math.abs(dir.dot(normal))>.97)normal=Math.abs(dir.x)<.8?X:Y
      normal=tangent(dir,normal)
      const side=dir.clone().cross(normal)
      const w=remap(pow(t,1.21),startWeight,endWeight)
      const r=radius*(.078+.922*pow(1-t,.92))*(i%2?1.07:.98)
      const shade=base.clone().lerp(tint,Math.min(1,.25+t*1.45)).lerp(tip,t*t*.66)
        .multiplyScalar((.65+p.y*.48+pick(-.062,.062))*(.47+1.39*p.distanceTo(middle)))
      const ring=[]
      if(i===last){
        const end=cane.put(p,shade,.5,1,w)
        for(let j=0;j<n;j++)cane.ix.push(previous[j],previous[(j+1)%n],end)
        points.push({p,dir,w,r:0,normal:normal.clone(),side})
        break
      }
      for(let j=0;j<n;j++){
        const d=around(normal,side,j*2*PI/n+t*.35)
        const q=p.clone().addScaledVector(d,r*(j===1?1.05:1))
        ring.push(cane.put(q,C(shade,ribs[j]),j/n,t,w))
      }
      if(previous)for(let j=0;j<n;j++){
        const k=(j+1)%n
        cane.ix.push(previous[j],previous[k],ring[j],previous[k],ring[k],ring[j])
      }
      if(order===0&&i===0){
        const cut=cane.put(p,C('#c58a4c'),.5,.5,0)
        for(let j=0;j<n;j++)cane.ix.push(cut,ring[(j+1)%n],ring[j])
      }
      points.push({p,dir,w,r,normal:normal.clone(),side})
      previous=ring
    }
    return points
  }
  // Pointed, folded bracts alternate up each spray. Old ones curl back.
  function spine(node,a,len,wide=false){
    const {p,dir,w,normal,side}=node
    const reach=around(normal,side,a)
    const across=dir.clone().cross(reach)
    const run=dir.clone().multiplyScalar(pick(.34,.82)).add(reach).normalize()
    const bend=pick(-.24,.52)
    const m=p.clone().addScaledVector(run,len*.44)
    const tip=p.clone().addScaledVector(run,len).addScaledVector(dir,len*bend).addScaledVector(across,pick(-.29,.29)*len)
    const width=(wide?.105:.061)*len
    const gold=rand()<.52?C('#c68333'):C('#d8994d')
    const amber=gold.clone().lerp(C('#f7d692'),.57)
    const base=paper.put(p,C('#85462e'),.5,0,w)
    const a1=paper.put(m.clone().addScaledVector(across,-width),C(gold,.79),0,.42,remap(.38,w,1))
    const a2=paper.put(m.clone().addScaledVector(across,width),gold,1,.42,remap(.38,w,1))
    const edge=paper.put(tip,amber,.5,1,1)
    if(!wide)paper.ix.push(base,a1,a2,a1,edge,a2)
    else{
      const fold=paper.put(m.clone().addScaledVector(run,.17*len).addScaledVector(dir,width*.46),amber,.5,.54,remap(.51,w,1))
      paper.ix.push(base,a1,fold,base,fold,a2,a1,edge,fold,a2,fold,edge)
    }
  }
  function calyx(node,a){
    const {p,dir,normal,side,w}=node
    const axis=around(normal,side,a).addScaledVector(dir,.49).normalize()
    const across=dir.clone().cross(axis).normalize(),other=axis.clone().cross(across)
    const r=pick(.009,.017)
    const shade=rand()<.41?'#a43a24':'#d57938'
    const hub=paper.put(p,C('#76341f'),.5,0,w)
    for(let i=0;i<5;i++){
      const phi=a+i*PI*.4
      const u=around(across,other,phi),v=around(across,other,phi+PI*.5)
      const size=pick(.77,1.25)*r
      const mid=p.clone().addScaledVector(u,size*.68).addScaledVector(axis,r*.64)
      const peak=p.clone().addScaledVector(u,size).addScaledVector(axis,r*pick(.55,.94))
      const l=paper.put(mid.clone().addScaledVector(v,-size*.42),C(shade,.78),0,.5,remap(.41,w,1))
      const h=paper.put(mid.clone().addScaledVector(v,size*.42),C(shade,1.13),1,.5,remap(.41,w,1))
      const t=paper.put(peak,C('#edbd72'),.5,1,remap(.68,w,1))
      paper.ix.push(hub,l,h,l,t,h)
    }
  }
  // Pairs of branchlets sweep along the rounded envelope, rather than
  // growing straight out along a radius. The outer framework stays porous.
  function spray(node,hand,order){
    const {p,w,dir}=node
    const offset=p.clone().sub(middle),r=offset.length(),rad=offset.normalize()
    const forward=tangent(rad,dir),side=rad.clone().cross(forward)
    const toward=around(forward,side,hand*pick(.72,1.61))
    const twist=rad.clone().cross(toward)
    const turn=sign()*pick(.12,.42)
    const fine=order===3
    const arc=fine?pick(.30,.68):pick(.56,1.21)
    const end=fine?pick(.294,.452):pick(.256,.406)
    const n=fine?4:6
    const path=[p]
    for(let i=1;i<=n;i++){
      const t=i/n
      const angle=t*arc
      const z=turn*sin(t*PI)*arc*.51+pick(-.023,.023)
      const outward=around(rad,toward,angle).addScaledVector(twist,z).normalize()
      const distance=remap(1-pow(1-t,1.74),r,end)
      const pt=middle.clone().addScaledVector(outward,distance)
        .addScaledVector(dir,(fine?.021:.046)*sin(t*PI))
      pt.y=Math.max(.014,pt.y)
      path.push(pt)
    }
    const tint=C(fine?(rand()<.67?'#d49847':'#bd6e37'):(rand()<.53?'#b87534':'#c68840'),pick(.76,1.11))
    const width=fine?pick(.0028,.0045):pick(.0045,.0064)
    const run=twig(path,width,fine?3:4,tint,w,fine?1:.89,order)
    let a=pick(0,PI*2)
    if(fine){
      for(let i=1;i<=3;i++){
        a+=2.41
        spine(run[i],a,pick(.024,.057),i===1&&rand()<.69)
        if(i===2&&rand()<.55)calyx(run[i],a+.67)
        if(i===3&&rand()<.39)spine(run[i],a+PI,pick(.014,.025))
      }
    }else{
      for(let i of [1,3,5]){
        spray(run[i],hand,3)
        hand*=-1
      }
      for(let i of [2,4,5]){
        a+=2.39
        spine(run[i],a,pick(.034,.055),true)
        if(rand()<.23)calyx(run[i],a+1)
      }
    }
  }
  const backbone=[V(0,0,0),V(-.019,.044,.005)]
  for(let i=1;i<=13;i++){
    const t=i/13
    backbone.push(V(-.045+.154*t*sin(t*6),.048+.49*t,.143*t*cos(t*5)))
  }
  const trunk=twig(backbone,.016,7,C('#994b26'),0,.61,0)
  for(let i=0;i<14;i++){
    const node=trunk[i<11?i+1:1+(i-11)*2]
    const a=i*2.39996+pick(-.16,.16)
    const elev=i<11?-.32+i*.163+pick(-.105,.105):pick(-.58,.21)
    const drift=pick(.38,.94)*(i%3===2?-1:1)
    const at=(arc,el,r)=>middle.clone().addScaledVector(direction(a+arc*drift,el),r)
    const first=node.p.clone().addScaledVector(direction(a,.23+i*.074),pick(.078,.129))
    const waypoints=[node.p,first,at(.16,elev-.56,.319),at(.51,elev-.26,.37),at(1,elev,pick(.346,.408))]
    const path=new THREE.CatmullRomCurve3(waypoints).getPoints(10)
    const tone=C(i%3===1?'#ae632a':'#a54d28',pick(.86,1.18))
    const branch=twig(path,pick(.007,.012),5,tone,node.w,.77,1)
    let hand=sign()
    for(const j of [1,3,5,7,9]){
      spray(branch[j],hand,2)
      hand*=-1
    }
  }
  for(let i of [10,12,13])spray(trunk[i],sign(),2)
  for(let i of [6,8,10,11])spray(trunk[i],sign(),2)
  cane.finish();paper.finish()
  return root
}
