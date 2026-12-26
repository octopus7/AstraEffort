import * as THREE from 'three'

// 판다누스 | coastal screw pine. Base of the stilt roots at y = 0 m.
export const view = [.31,.205,1]

export function createProp() {
  const plant=new THREE.Group()
  plant.name='판다누스'
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=hex=>new THREE.Color(hex)
  const up=V(0,1,0), tau=2*Math.PI, {sin,cos}=Math
  let seed=557034
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const range=(a,b)=>a+(b-a)*rnd()
  const blend=(a,b,t)=>a+(b-a)*t
  const radial=a=>V(cos(a),0,sin(a))
  const batch=(name,roughness,two=false)=>{
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness,side:two?THREE.DoubleSide:THREE.FrontSide})
    m.name=name
    return {m,faces:[]}
  }
  const bark=batch('Screw pine | ring-scarred bark and prop roots',.86)
  const blades=batch('Pandanus | waxy folded blades',.59,true)
  const fruit=batch('Hala | tightly clustered drupe keys',.55)
  function point(p,c,w,u,v,soft=.68) {
    return {p,c,w,u,v,soft,n:V(0,0,0)}
  }
  function tri(b,a,d,e) {
    const n=d.p.clone().sub(a.p).cross(e.p.clone().sub(a.p)).normalize()
    if(n.lengthSq()<.99) return
    for(const v of [a,d,e]) v.n.add(n)
    b.faces.push({vs:[a,d,e],n})
  }
  function quad(b,a,d,e,f) {
    tri(b,a,d,e)
    tri(b,a,e,f)
  }
  function join(b,a,d) {
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length
      quad(b,a[i],a[j],d[j],d[i])
    }
  }
  function cap(b,row,centre,end) {
    for(let i=0;i<row.length;i++) {
      const d=row[(i+1)%row.length]
      if(end) tri(b,centre,row[i],d)
      else tri(b,centre,d,row[i])
    }
  }
  // A moving frame follows the stem and all of its descending prop roots.
  function sweep(path,stations,sides,layer=bark) {
    const curve=new THREE.CatmullRomCurve3(path)
    let axis=V(1,0,0),prev
    const ridges=Array.from({length:sides},()=>range(.885,1.13))
    stations.forEach(([t,r,c,weight,scar=0],k)=>{
      const p=curve.getPointAt(t)
      const tangent=curve.getTangentAt(t)
      if(p.y<.0001) tangent.set(0,tangent.y>0?1:-1,0)
      axis.addScaledVector(tangent,-axis.dot(tangent)).normalize()
      const second=tangent.clone().cross(axis)
      const ring=[]
      for(let i=0;i<sides;i++) {
        const a=tau*i/sides
        const radius=r*(1+.034*cos(a*3+.63)+.021*sin(a*5+k*.175))
        const u=p.clone().addScaledVector(axis,radius*cos(a)).addScaledVector(second,radius*sin(a))
        u.addScaledVector(tangent,scar*(.54*sin(a*3+t*6)+.35*cos(a+t*3)))
        ring.push(point(u,c.clone().multiplyScalar(ridges[i]),weight,i/sides,t,.59))
      }
      if(prev) join(layer,prev,ring)
      if(k===0||k===stations.length-1) cap(layer,ring,point(p,c,weight,.5,t),k!==0)
      prev=ring
    })
  }
  function shoot(path,base,neck,segments,w0,w1) {
    const rings=[]
    for(let i=0;i<segments;i++) {
      const hue=C(0x684636).lerp(C(0x90836c),range(.27,.94))
      const profile=[[0,.989,.52],[.58,1.052,.96],[.76,1.098,1.27],[.91,1.022,.49]]
      for(const [f,scale,value] of profile) {
        const t=(i+f)/segments
        const color=hue.clone().lerp(C(0x5a6b37),Math.max(0,(t-.68)*2.8)).multiplyScalar(value)
        rings.push([t,scale*blend(base,neck,t),color,blend(w0,w1,t),t===0?0:.015])
      }
    }
    rings.push([1,neck*.93,C(0x3d5629),w1])
    sweep(path,rings,10)
  }
  const crowns=[
    {p:V(.153,2.258,-.223),axis:V(.09,1,-.065).normalize(),size:1.1,count:39,phase:.982,wind:.14},
    {p:V(-.665,1.713,.119),axis:V(-.235,1,.055).normalize(),size:.91,count:33,phase:2.54,wind:.104},
    {p:V(.678,1.317,.171),axis:V(.273,1,.154).normalize(),size:.794,count:29,phase:.57,wind:.077}
  ]
  shoot([V(0,0,0),V(.006,.423,.029),V(-.082,.861,0),V(-.123,1.211,-.058),V(-.014,1.507,-.117),
    V(.145,1.881,-.202),crowns[0].p],.151,.089,18,0,.14)
  shoot([V(-.103,1.093,-.028),V(-.37,1.252,.028),V(-.602,1.434,.081),crowns[1].p],.102,.078,7,.052,.104)
  shoot([V(-.063,.819,.015),V(.206,.92,.108),V(.55,1.07,.132),crowns[2].p],.096,.069,7,.038,.077)
  // Prop roots elbow out from successively higher nodes. Young ones have copper tips.
  function propRoot(theta,top,spread,thickness,toGround=true) {
    const d=radial(theta), q=radial(theta+Math.PI*.5)
    const lean=range(-.134,.12)
    const pos=(t,h,swerve=0)=>V(-.085*top*(1-t),h,.018).addScaledVector(d,spread*t).addScaledVector(q,lean*swerve)
    const foot=toGround?0:top*.41
    const path=[pos(.095,top),pos(.465,top*.841,.24),pos(.733,top*.627,.72),pos(.86,top*.396+foot*.35,.88),
      pos(.951,top*.118+foot,.95),pos(1,foot,1)]
    const profile=[[0,1.08,0x533527],[.151,1.133,0x71472b],[.224,1.04,0x915e39],[.258,1.081,0x935736],
      [.288,.945,0x583524],[.476,.913,0x83583a],[.53,.847,0x946441],[.602,.866,0x71503b],
      [.81,.709,0x6d4733],[.94,.625,toGround?0x593e30:0xc07135],[1,toGround?.692:.34,toGround?0x412a22:0xdca056]]
    sweep(path,profile.map(([t,r,color])=>[t,r*thickness,C(color),toGround?top*.034*(1-t):.034+t*.174]),8)
  }
  for(const [a,h,r,t] of [[.14,.63,.635,.063],[.996,.855,.562,.071],[1.696,.508,.473,.055],
    [2.42,.924,.689,.067],[3.078,.585,.57,.064],[3.846,.796,.657,.065],[4.778,.478,.497,.053],[5.437,.711,.618,.065]]) {
    propRoot(a,h,r,t)
  }
  propRoot(2.039,.877,.314,.036,false)
  propRoot(5.837,.662,.359,.033,false)

  // Each leaf is a tapered channel, bent first in elevation then curled around its axis.
  function blade(center,U,d,baseWeight,length,width,start,end,twist,bend,age,old,thorny) {
    const q=U.clone().cross(d).normalize()
    const hue=range(-.061,.068)+age
    const leafBase=old?C(0x805226):C(0x154536).lerp(C(0x657a24),age*.66)
    const leafMid=old?C(0xb17b34):C(0x0e6048).lerp(C(0x95b62e),Math.max(0,Math.min(1,hue*hue*.93)))
    const leafTip=old?C(0x734329):C(0x468539).lerp(C(0xb6c432),age*.81)
    const sample=old?[0,.175,.357,.592,.782,.93,1]:[0,.119,.262,.417,.581,.725,.845,.94,1]
    const profile=[-1,-.746,0,.746,1]
    const pointPosition=center.clone()
    const arc=t=>blend(start,end,t*(1.25-.25*t))
    const brightness=range(.88,1.096)
    const damage=old||rnd()<.108
    let prev,previousT=0
    for(const t of sample) {
      const dt=t-previousT, mid=t-dt*.5
      const a=arc(mid)
      pointPosition.addScaledVector(U,length*dt*sin(a))
      pointPosition.addScaledVector(d,length*dt*cos(a))
      pointPosition.addScaledVector(q,length*dt*bend*(1.75*mid-.15))
      const e=arc(t),roll=twist*(.267*t+.733*t*t)
      const normal=U.clone().multiplyScalar(cos(e)).addScaledVector(d,-sin(e))
      const span=q.clone().multiplyScalar(cos(roll)).addScaledVector(normal,sin(roll))
      const fold=normal.clone().multiplyScalar(cos(roll)).addScaledVector(q,-sin(roll))
      const half=width*.5*(.717+.298*sin(Math.min(1,t*2.1)*Math.PI*.5))*(1-Math.pow(t,3.56))
      const tint=leafBase.clone().lerp(leafMid,Math.min(1,t*2.27)).lerp(leafTip,t*t*.77).multiplyScalar(brightness)
      if(damage) tint.lerp(C(0xb28442),Math.max(0,(t-.858)*6.97))
      const weight=blend(baseWeight,1,Math.pow(t,1.57))
      if(t===1) {
        const tip=point(pointPosition.clone(),tint,weight,.5,1)
        for(let i=0;i<4;i++) tri(blades,prev[i],tip,prev[i+1])
        break
      }
      const row=profile.map((u,k)=>{
        const pos=pointPosition.clone().addScaledVector(span,half*u).addScaledVector(fold,half*(Math.abs(u)*.35-(k===2?.07:0)))
        const col=tint.clone()
        if(k===0||k===4) col.lerp(C(old?0xc9a34b:0xc8ce47),old?.22:.185)
        if(k===2) col.multiplyScalar(.72)
        if(k===3) col.multiplyScalar(.914)
        return point(pos,col,weight,.5+.5*u,t,k===2?.19:.735)
      })
      if(prev) {
        for(let i=0;i<4;i++) quad(blades,prev[i],row[i],row[i+1],prev[i+1])
        if(thorny&&t>.18&&t<.9) for(const k of [0,4]) {
          const bump=prev[k].p.clone().lerp(row[k].p,.69).addScaledVector(span,(k?1:-1)*width*.103)
          const a=point(prev[k].p.clone().lerp(row[k].p,.463),row[k].c,weight,k/4,mid)
          const b=point(prev[k].p.clone().lerp(row[k].p,.625),row[k].c,weight,k/4,t)
          tri(blades,a,b,point(bump,C(0xc9b464),weight,k/4,t))
        }
      }
      prev=row
      previousT=t
    }
  }
  for(const {p,axis,size,count,phase,wind} of crowns) {
    const x=V(1,0,0).addScaledVector(axis,-axis.x).normalize()
    const z=x.clone().cross(axis)
    // Leaves ascend in three twisting ranks rather than a flat radial fan.
    for(let k=-3;k<count;k++) {
      const old=k<0, u=Math.max(0,k/(count-1))
      const angle=phase+k*(tau/3+.169)+range(-.088,.088)
      const d=x.clone().multiplyScalar(cos(angle)).addScaledVector(z,sin(angle)).normalize()
      const center=p.clone().addScaledVector(axis,size*(-.107+u*.154+(old?-.037:0)))
        .addScaledVector(d,size*(1-u)*.059)
      const length=size*range(.89,1.108)*(old?.699:1.069+.191*sin(Math.PI*u)-.591*u**4)
      const width=size*range(.114,.157)*(1-.23*u)
      const start=old?-.11:.52+u*.996+range(-.132,.127)
      const end=old?-2.212:-1.84+3.176*u**1.28+range(-.224,.217)
      blade(center,axis,d,wind,length,width,start,end,range(-.971,.912),range(-.275,.334),u,old,!old&&u<.77)
    }
    // Overlapping sheaths below the active rosette are the bases of shed leaves.
    for(let k=0;k<13;k++){
      const angle=phase+2.27*k
      const d=x.clone().multiplyScalar(cos(angle)).addScaledVector(z,sin(angle))
      const lateral=axis.clone().cross(d)
      const h=-.272+k*.012
      const tint=C(0x7a4e29).lerp(C(0x798139),k/12)
      const station=(r,y,u,l)=>{
        const pos=p.clone().addScaledVector(axis,(h+y)*size)
          .addScaledVector(d,r*size).addScaledVector(lateral,u*size)
        return point(pos,tint.clone().multiplyScalar(l),wind,u+.5,y+.3,.24)
      }
      const a=station(.074,.022,-.046,.47), b=station(.074,.022,.046,.61)
      const c=station(.109,.067,-.063,1.19),e=station(.109,.067,.063,1.16)
      const ridge=station(.133,.067,0,1.39)
      const tip=station(.153,.114,0,.97), base=station(.073,-.027,0,.53)
      tri(blades,base,ridge,a)
      tri(blades,base,b,ridge)
      tri(blades,a,ridge,c)
      tri(blades,ridge,b,e)
      tri(blades,c,ridge,tip)
      tri(blades,ridge,e,tip)
    }
  }

  // The oval fruit is formed from a tightly packed collection of polygonal keys.
  // A small geodesic mesh supplies the shared boundaries of the drupes.
  function hala(from,to,radius,ripe,baseWind) {
    const stemColor=C(ripe?0x7b7628:0x65822e)
    const top=to.clone().add(V(0,radius*.946,-radius*.128))
    const halfway=from.clone().lerp(top,.58).add(V(0,.086,.041))
    sweep([from,halfway,top],[[0,.027,stemColor,baseWind],[.36,.024,stemColor,baseWind+.03],
      [.69,.023,stemColor,baseWind+.074],[1,.038,stemColor,baseWind+.089]],8,bark)
    const sphere=new THREE.IcosahedronGeometry(1,1)
    const positions=sphere.getAttribute('position')
    const keys=new Map()
    const onFruit=(u,r)=>to.clone().add(V(u.x*.978,u.y*1.138,u.z).multiplyScalar(r*radius))
    const node=(v,r,tint)=>point(onFruit(v,r),tint,baseWind+.122-.047*v.y,.5+v.x*.5,.5+v.y*.5,.26)
    for(let i=0;i<positions.count;i+=3) {
      const corners=[0,1,2].map(k=>V(0,0,0).fromBufferAttribute(positions,i+k).normalize())
      const center=corners[0].clone().add(corners[1]).add(corners[2]).normalize()
      for(const v of corners) {
        const key=v.toArray().map(q=>Math.round(q*9999)).join(',')
        if(!keys.has(key)) keys.set(key,{v,neighbors:[]})
        keys.get(key).neighbors.push(center)
      }
      tri(fruit,...corners.map(v=>node(v,.937,C(ripe?0x6e291e:0x294729))))
    }
    sphere.dispose()
    for(const {v,neighbors} of keys.values()) {
      const a=v.clone().cross(Math.abs(v.y)>.91?V(1,0,0):up).normalize()
      const b=v.clone().cross(a)
      const angle=p=>Math.atan2(p.dot(b),p.dot(a))
      neighbors.sort((p,q)=>angle(p)-angle(q))
      const l=range(.91,1.09),h=range(.986,1.025)
      const inner=C(ripe?0xb63a16:0x4b6028)
      const shoulder=C(ripe?0xf6801a:0x809a2c).multiplyScalar(l)
      const capColor=C(ripe?0xffb433:0xb3bd3a).multiplyScalar(l)
      const ring=(t,r,color)=>neighbors.map(d=>node(v.clone().lerp(d,t).normalize(),r,color))
      const base=ring(.997,.895,inner), seam=ring(.946,1.023*h,shoulder), capRow=ring(.691,1.087*h,capColor)
      join(fruit,base,seam)
      join(fruit,seam,capRow)
      cap(fruit,capRow,node(v,1.125*h,C(ripe?0xba4d1a:0x6e7c2e)),true)
    }
  }
  hala(V(-.641,1.574,.124),V(-.507,1.277,.42),.164,true,.098)
  hala(V(.144,2.128,-.157),V(.343,1.902,.087),.129,false,.132)
  for(const b of [bark,blades,fruit]) {
    const g=new THREE.BufferGeometry()
    const pos=[],normals=[],colors=[],uv=[],weights=[]
    for(const {vs,n} of b.faces) for(const v of vs) {
      pos.push(v.p.x,v.p.y,v.p.z)
      colors.push(v.c.r,v.c.g,v.c.b)
      const normal=n.clone().lerp(v.n.clone().normalize(),v.soft).normalize()
      normals.push(normal.x,normal.y,normal.z)
      uv.push(v.u,v.v)
      weights.push(v.w)
    }
    for(const [name,data,size] of [['position',pos,3],['normal',normals,3],['color',colors,3],['uv',uv,2],['windWeight',weights,1]]) {
      g.setAttribute(name,new THREE.Float32BufferAttribute(data,size))
    }
    const ob=new THREE.Mesh(g,b.m)
    ob.name=b.m.name
    plant.add(ob)
  }
  return plant
}
