import * as THREE from 'three'

export const view=[.36,.185,1]

// 얼음 결정 침엽수. The root collar is at the origin. Wind weights follow
// the branch hierarchy, so twigs and the ice growing on them share a hinge.
export function createProp(){
  const root=new THREE.Group()
  root.name='얼음 결정 침엽수'
  const V=(...a)=>new THREE.Vector3(...a)
  const C=(c,k=1)=>new THREE.Color(c).multiplyScalar(k)
  const up=V(0,1,0),tau=Math.PI*2
  let seed=817451
  const r=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=xs=>xs[Math.floor(r(0,xs.length))]
  const polar=a=>V(Math.cos(a),0,Math.sin(a))
  const add=(p,...a)=>{
    const v=p.clone()
    for(let i=0;i<a.length;i+=2)v.addScaledVector(a[i],a[i+1])
    return v
  }
  const batches=[]
  function surface(name,roughness,metalness=0,emissive='#000000'){
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,emissive,vertexColors:true,side:THREE.DoubleSide})
    const xyz=[],uv=[],rgb=[],w=[]
    batches.push({mat,xyz,uv,rgb,w})
    return (a,b,c)=>{
      const n=b[0].clone().sub(a[0]).cross(c[0].clone().sub(a[0]))
      if(n.lengthSq()<1e-16)return
      const [u,v]=Math.abs(n.y)>Math.max(Math.abs(n.x),Math.abs(n.z))?['x','z']:Math.abs(n.x)>Math.abs(n.z)?['z','y']:['x','y']
      for(const [p,k,t] of [a,b,c]){
        xyz.push(p.x,p.y,p.z);uv.push(p[u],p[v])
        rgb.push(k.r,k.g,k.b)
        w.push(THREE.MathUtils.clamp(t,0,1))
      }
    }
  }
  const bark=surface('Iron-blue furrowed bark and buttress roots',.89)
  const needles=surface('Blue spruce blades • sea-green heart and frosted tips',.525,.055,'#010c13')
  const ice=surface('Glacier quartz • long split prisms and hanging points',.265,.119,'#031525')
  const shine=surface('Pale hoarfrost seams',.33,.08,'#164358')
  const stem=y=>V(.046*Math.sin(2.1*y)*Math.min(y,1)+.025*y,y,.036*Math.sin(2.95*y)*Math.min(y,1))
  const fixed=y=>.18*(Math.max(y,0)/4.5)**1.7
  const trunkColor=['#393452','#424563','#34394c','#564d68','#343557','#494a67','#444561']
  const sections=[[0,.269],[.155,.226],[.362,.167],[.79,.132],[1.45,.112],[2.12,.088],[2.91,.067],[3.58,.045],[4.14,.027],[4.43,.014]]
  const trunk=sections.map(([h,rad],i)=>{
    return Array.from({length:16},(_,j)=>{
      const p=add(stem(h),polar(j*tau/16+h*.181),rad*(j%2?.89:1.07)*r(.944,1.066))
      return [p,C(trunkColor[j%7],(.67+i*.051)*(j%2?.85:1.16)),fixed(h)]
    })
  })
  for(let i=1;i<trunk.length;i++)for(let j=0;j<16;j++){
    const a=trunk[i-1],b=trunk[i],k=(j+1)%16
    bark(a[j],b[j],a[k]);bark(a[k],b[j],b[k])
    if(i===1)bark(a[k],a[j],[V(),C('#302934'),0])
    if(i===trunk.length-1)bark(b[j],b[k],[stem(4.43),C('#455d71'),fixed(4.43)])
  }
  // Curved roots flatten into the soil, with ridged frost caught on top.
  for(let i=0;i<7;i++){
    const a=tau*(i+.17)/7+r(-.13,.13),d=polar(a),side=polar(a+Math.PI*.5)
    const L=r(.46,.67),sway=r(-.1,.134)
    const rows=[[.091,r(.37,.638),.095],[.217,.23,.09],[L*.76,.073,.058],[L,.009,.017]].map(([x,h,b],j)=>{
      const p=add(V(),d,x,side,sway*(x/L)**2)
      return [[-b,0],[-b*.57,h*.77],[0,h],[b*.65,h*.7],[b,0]].map(([u,y],q)=>{
        const pt=add(p,side,u,up,y)
        return [pt,C(q===2?'#65748d':q===1?'#444861':'#363448',j===3?.66:1),0]
      })
    })
    for(let j=1;j<rows.length;j++){
      const a=rows[j-1],b=rows[j]
      for(let k=0;k<5;k++){
        const l=(k+1)%5
        bark(a[k],a[l],b[k]);bark(b[k],a[l],b[l])
      }
    }
    const end=rows.at(-1)
    for(let j=1;j<4;j++)bark(end[0],end[j],end[j+1])
  }
  // Narrow crystalline veins wander down the furrows.
  for(const j of [0,4,8,12,14]){
    let prev
    for(let i=0;i<6;i++){
      const p=trunk[i][j][0],u=trunk[i][j+1][0]
      const a=p.clone().lerp(u,.11).addScaledVector(polar(j*tau/16),.0015)
      const b=p.clone().lerp(u,i===0?.118:i===5?.113:r(.16,.31)).addScaledVector(polar(j*tau/16),.0015)
      const c=C(i===2?'#78cdd6':'#388098')
      const row=[[a,c,fixed(a.y)],[b,c,fixed(b.y)]]
      if(prev){shine(prev[0],prev[1],row[0]);shine(prev[1],row[1],row[0])}
      prev=row
    }
  }
  const prismColors=[
    ['#26688d','#73dcef','#d4fbff','#6d8bc9'],
    ['#384e8a','#9aabfa','#e6e0ff','#777ed5'],
    ['#177992','#60deda','#d4fef3','#5ba6d4']
  ]
  function prism(p,axis,R,w0,w1,kind=0,n=5){
    const d=axis.clone().normalize()
    const a=(Math.abs(d.z)<.81?V(0,0,1):V(1,0,0)).cross(d).normalize()
    const b=d.clone().cross(a).normalize()
    const [base,lit,frost,lilac]=prismColors[kind]
    const rot=r(0,tau),reach=r(.54,.76)
    const q=add(p,axis,1,a,R*r(-.27,.27))
    const lo=[],hi=[]
    for(let j=0;j<n;j++){
      const angle=rot+tau*j/n
      const radial=add(V(),a,Math.cos(angle),b,Math.sin(angle))
      lo.push(add(p,radial,R*.75))
      hi.push(add(p,axis,reach+r(-.077,.064),radial,R))
    }
    for(let j=0;j<n;j++){
      const k=(j+1)%n
      const x=C(base,r(.73,1.07)),mid=C(j%3===0?lilac:lit,j%2?.98:.77)
      const y=C(j===0?frost:lit,j%2?.76:1.01)
      const w=THREE.MathUtils.lerp(w0,w1,reach)
      const a=[lo[j],x,w0],b=[lo[k],C(base,.86),w0],c=[hi[k],mid,w],e=[hi[j],y,w]
      ice(a,b,c);ice(a,c,e)
      ice(b,a,[p,C(base,.63),w0])
      const point=[q,C(frost),w1]
      const face=j===0?shine:ice
      face([hi[j],j===0?C(frost):mid,w],[hi[k],j%2?y:C(lilac),w],point)
    }
  }
  // Each blade has a dark keel, a central arris, and two tapered facets.
  // Offset knuckles cause a curl to show through both face and edge views.
  function blade(p,axis,width,bend,twist,w0,w1,palette,exposure) {
    const dir=axis.clone().normalize()
    const a=up.clone().cross(dir).normalize()
    const b=dir.clone().cross(a).normalize()
    const [deep,mid,lit,light]=palette
    const k=exposure*r(.89,1.08)
    const dark=C(deep,k*.76),shade=C(deep,k),color=C(mid,k)
    const edge=C(lit,k*.99),bright=C(light,k)
    const shoulder=add(p,axis,.342,b,bend*.52)
    const knuckle=add(p,axis,.699,b,bend,a,width*twist*.44)
    const end=add(p,axis,1,b,bend*.27,a,width*twist)
    const ring=(center,s,z,t,colors)=>{
      const A=a.clone().applyAxisAngle(dir,z)
      const B=b.clone().applyAxisAngle(dir,z)
      const w=THREE.MathUtils.lerp(w0,w1,t)
      return [[-1,0],[.041,.51],[.91,.02],[-.15,-.336]].map(([x,y],i)=>{
        return [add(center,A,x*width*s,B,y*width*s),colors[i],w]
      })
    }
    const lo=ring(shoulder,1,twist*.32,.342,[shade,color,color,dark])
    const hi=ring(knuckle,.67,twist*.93,.699,[color,bright,edge,shade])
    const start=[p,dark,w0],tip=[end,bright,w1]
    for(let j=0;j<4;j++){
      const n=(j+1)%4
      needles(start,lo[j],lo[n])
      needles(lo[j],hi[j],lo[n]);needles(lo[n],hi[j],hi[n])
      needles(hi[j],tip,hi[n])
    }
  }
  const colors=[
    ['#113855','#0d688e','#38afbf','#8cdee2'],
    ['#15345e','#245889','#559acc','#95d6ed'],
    ['#104058','#107682','#39c4bc','#a3efe1'],
    ['#232e5e','#324e89','#7991d9','#c1c7f9']
  ]
  // Tiers alternate their phyllotaxis. The lower tiers sweep down under
  // the weight of the ice, while the young upper sprays turn towards the sky.
  const tiers=[
    [1.05,1.49,7],[1.533,1.535,7],[2.035,1.363,6],[2.53,1.248,6],
    [2.966,1.041,5],[3.36,.841,5],[3.72,.65,4],[4.021,.449,4]
  ]
  for(let level=0;level<tiers.length;level++){
    const [H,span,count]=tiers[level]
    for(let j=0;j<count;j++){
      const h=H+r(-.089,.07)
      const angle=.24+level*2.397+tau*j/count+r(-.145,.14)
      const out=polar(angle),side=polar(angle+Math.PI/2)
      const P=stem(h),L=span*r(.87,1.09)
      const rot=r(-.15,.15),sag=r(.235,.377)-level*.048
      const lift=r(.095,.189)+level*.029
      const scale=.39+.52*L
      const pos=t=>add(P,out,L*t,side,L*rot*t*t,up,L*(-sag*t-.092*Math.sin(t*Math.PI)+.043*t**4))
      const weight=t=>fixed(h)+(.7+.023*level)*t**1.42
      let prev
      for(let k=0;k<=4;k++){
        const t=k*.232,p=pos(t),radius=scale*(.047-.039*t)
        const row=Array.from({length:5},(_,n)=>{
          const a=n*tau/5+.312
          return [add(p,side,Math.cos(a)*radius,up,Math.sin(a)*radius),C(n<3?'#31546b':'#233349'),weight(t)]
        })
        if(prev)for(let n=0;n<5;n++){
          const l=(n+1)%5
          bark(prev[n],prev[l],row[n]);bark(prev[l],row[l],row[n])
        }
        prev=row
      }
      const shade=.7+.041*level
      const hue=pick([0,0,1,1,2,2])
      const pairCount=level>5?3:4
      for(let k=0;k<pairCount;k++){
        const f=k/(pairCount-1)
        for(const sign of [-1,1]){
          const t=.068+.635*f+r(-.029,.041)
          const bladeLength=(.56-.235*f)*scale*r(.91,1.11)
          const spread=sign*(.34-.172*f)*scale*r(.81,1.145)
          const delta=pos(t+bladeLength/L*.69).sub(pos(t))
          const vec=add(delta,side,spread,up,scale*r(-.048,.062)+lift*bladeLength*.51)
          const width=(.153-.063*f)*scale*r(.82,1.02)
          const tw=sign*r(.196,.672)
          const tone=r()<.74?hue:pick([0,1,2,3])
          blade(pos(t),vec,width,scale*r(.013,.071),tw,weight(t),.55+.372*f,colors[tone],shade+.22*f)
        }
      }
      for(const t of [.144,.45,.754]){
        const p=pos(t),length=.371*scale*(1.32-t*.48)
        const axis=add(V(),out,length,side,r(-.099,.099)*scale,up,length*(lift+.151-sag+t*.14))
        blade(p,axis,scale*r(.086,.14),.081*scale,r(-.42,.42),weight(t),.584+.552*t,colors[t>.6?2:hue],shade+.239)
      }
      // Recurved lower fans retain a cool blue edge below each tier.
      for(const [t,shift,reach,drop] of [[.17,-.227,.416,.205],[.348,.207,.462,.231],[.655,0,.437,.207]]){
        const hand=j%2===0?-1:1
        const axis=add(V(),out,scale*reach,side,scale*shift*hand,up,-scale*(drop+.283*sag))
        blade(pos(t),axis,.111*scale,.044*scale,.42*hand,weight(t),weight(t)+.333,colors[(j+level)%3===1?3:1],shade*.84)
      }
      if((level+j)%2===0){
        const t=r(.48,.73)
        const p=pos(t)
        const s=(level+j*3)%4===0?-1:1
        const wt=weight(t)
        const size=r(.226,.367)*scale
        for(const k of [-1,0,1]){
          const axis=add(V(),out,(.54-.12*k)*size,side,size*(k*.45+s*.18),up,size*(k===0?.97:.57))
          prism(p,axis,size*(k===0?.173:.12),wt,wt+.16,k===0?(j%3===0?1:0):2)
        }
      }
      if((j+level*3)%3!==1 && level<7){
        const t=r(.66,.863)
        const length=r(.16,.357)*scale
        const p=pos(t)
        const w=weight(t)
        prism(p,add(V(),up,-length,out,.017),length*.101,w,w+.112,0)
        const other=t-r(.05,.093)
        prism(pos(other),add(V(),up,-length*.61,side,.023),length*.072,weight(other),w+.072,2,4)
      }
    }
  }
  // The leader is a single pale spear growing through an uneven crown.
  const crown=stem(4.124)
  for(let i=0;i<8;i++){
    const a=i*tau/8+.31
    const axis=add(V(),polar(a),r(.151,.288),up,r(.31,.585))
    prism(crown,axis,r(.052,.088),fixed(crown.y),.72,i%3)
  }
  prism(stem(4.193),V(.032,.86,-.048),.129,.18,1,0,6)
  // Splinters emerging from the same active veins at the root collar.
  for(const a of [.32,1.98,3.77,4.31]){
    const p=add(stem(.125),polar(a),.165)
    for(const k of [-1,0,1]){
      const d=add(V(),polar(a+k*.46),r(.079,.178),up,k===0?.242:r(.109,.164))
      prism(p,d,k===0?.042:.032,0,.016,k===0?0:1)
    }
  }
  for(const {mat,xyz,uv,rgb,w} of batches){
    const geo=new THREE.BufferGeometry()
    for(const [attr,data,n] of [['position',xyz,3],['uv',uv,2],['color',rgb,3],['windWeight',w,1]]){
      geo.setAttribute(attr,new THREE.Float32BufferAttribute(data,n))
    }
    geo.computeVertexNormals()
    const mesh=new THREE.Mesh(geo,mat)
    mesh.name=mat.name
    root.add(mesh)
  }
  return root
}
