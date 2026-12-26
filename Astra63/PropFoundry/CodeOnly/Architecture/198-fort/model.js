import * as THREE from 'three'

// 성벽 순찰로. Straight wall replacement, snap on a 4 m X pitch.
// The masonry is centred on z=0, end cuts x=±2, depth 1 m, grade y=0.
// Walkable top y=4. The timber walk projects into the courtyard (+Z),
// leaving the outer stone edge (-Z) free for a separate parapet.
export const view = [.58, .68, 1]
export function createProp() {
  const root=new THREE.Group()
  root.name='Curtain wall with timber wall walk'
  let state=19871
  const random=()=> (state=Math.imul(1664525,state)+1013904223>>>0)/4294967296
  const V=(...v)=>new THREE.Vector3(...v), C=(v,n=1)=>new THREE.Color(v).multiplyScalar(n)
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
  function batch(name,roughness,metalness=0){
    const p=[], c=[], uv=[]
    function vertex(a,col,s){
      p.push(...a.toArray()); c.push(col.r*s,col.g*s,col.b*s)
      uv.push(a.x+a.z*.67,a.y+a.z*.31)
    }
    function tri(a,b,d,col,k=1,l=1,m=1){
      vertex(a,col,k);vertex(b,col,l);vertex(d,col,m)
    }
    function quad(a,b,d,e,col,k=1,l=1,m=1,n=1){
      tri(a,b,d,col,k,l,m);tri(d,e,a,col,m,n,k)
    }
    function add(){
      const g=new THREE.BufferGeometry()
      for(const [key,arr,size] of [['position',p,3],['color',c,3],['uv',uv,2]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(arr,size))
      g.computeVertexNormals()
      const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness})
      material.name=name
      const mesh=new THREE.Mesh(g,material)
      mesh.name=name;root.add(mesh)
    }
    return {tri,quad,add}
  }
  const stone=batch('Chisel-cut warm limestone and lime mortar',.95)
  const timber=batch('Oiled oak, split grain and worn edges',.81)
  const metal=batch('Hammered wrought iron fittings',.48,.66)
  // Local U and V form a right-handed frame perpendicular to beam length.
  function beam(a,b,w,h,r,tone,reference=Y,detail=0,mat=timber){
    const length=a.distanceTo(b),axis=b.clone().sub(a).normalize()
    const u=reference.clone().cross(axis).normalize(),v=axis.clone().cross(u)
    const P=(x,y,z)=>a.clone().addScaledVector(axis,z).addScaledVector(u,x).addScaledVector(v,y)
    const W=w/2,H=h/2, bevel=Math.min(r,length*.08)
    const rim=(z,cut)=>{
      let m=W-cut, n=H-cut, f=r-cut*.6
      return [[-m+f,-n],[m-f,-n],[m,-n+f],[m,n-f],[m-f,n],[-m+f,n],[-m,n-f],[-m,-n+f]].map(([x,y])=>P(x,y,z))
    }
    const rings=[rim(0,bevel*.65),rim(bevel,0),rim(length-bevel,0),rim(length,bevel*.65)]
    for(let i=0;i<8;i++){
      const j=(i+1)%8
      mat.tri(a,rings[0][j],rings[0][i],tone,.72,.91,.94)
      mat.tri(b,rings[3][i],rings[3][j],tone,.72,.94,.91)
      const shade=i%2?1.15:i===0?.74:1
      for(let s=0;s<3;s++){
        const p=rings[s],q=rings[s+1]
        mat.quad(p[i],p[j],q[j],q[i],tone,shade*.91,shade,shade*1.01,shade*.95)
      }
      if(!detail||i%2) continue
      const normal=[v.clone().negate(),u,v,u.clone().negate()][i/2]
      const cross=[u,v,u.clone().negate(),v.clone().negate()][i/2]
      const R=i%4?W:H, D=(i%4?H:W)-r
      const plane=(s,t)=>P(0,0,s*length).addScaledVector(normal,R+.00075).addScaledVector(cross,t)
      // The grain is made from narrow tapered splits parallel to each member.
      for(let l=0;l<detail;l++){
        const y=(random()-.5)*D*1.86, x=.03+random()*.77, slope=D*(random()-.5)*.19
        const end=Math.min(.973,x+.06+random()*.46),mid=x+.59*(end-x)
        const thick=.002+Math.min(.009,D*.12)*random(),dy=THREE.MathUtils.clamp(y+slope,-D*.94,D*.94)
        const ink=C(tone,(l%3===1?1.48:.55)*shade)
        mat.quad(plane(x,y),plane(mid,dy+thick),plane(end,dy),plane(mid,dy-thick*.47),ink)
      }
      if(length>1.05&&random()<.49){
        const at=.23+.53*random(), height=(random()-.5)*D
        const eye=(t,y)=>plane(at+t/length,height+y)
        for(let s=0;s<9;s++){
          const p=i=>eye(.037*Math.cos(i*.69813),.013*Math.sin(i*.69813))
          mat.tri(eye(.01,0),p(s+1),p(s),C(tone,.51),.49,1.42,1.42)
        }
        mat.quad(eye(-.135,.008),eye(-.015,.025),eye(.085,.013),eye(-.011,.019),C(tone,1.37))
      }
    }
  }
  function bolt(p,n,r,shade='#878071') {
    const U=X.clone().cross(n)
    if(U.lengthSq()<.01)U.copy(Y).cross(n)
    U.normalize()
    const F=n.clone().cross(U)
    const vert=(i,rad,t)=>p.clone().addScaledVector(n,t*r)
      .addScaledVector(U,rad*r*Math.cos(i*Math.PI/4)).addScaledVector(F,rad*r*Math.sin(i*Math.PI/4))
    for(let i=0;i<8;i++){
      const a=vert(i,1,0),b=vert(i+1,1,0),c=vert(i+1,.79,.38),d=vert(i,.79,.38)
      metal.quad(a,b,c,d,C('#534b3d'))
      metal.tri(d,c,p.clone().addScaledVector(n,r*.47),C(shade))
    }
  }
  function block(left,right,base,height,tone,depth,front=0) {
    const half=(right-left)*.5, x=left+half, z=front
    const d=depth*.5, c=()=>.025+random()*.052
    const ul=c(),ur=c(),bl=c(),br=c()
    // Counter-clockwise in the XZ drawing. Top and bottom have their own arrises.
    const points=[[-half+bl,-d],[half-br,-d],[half,-d+br],[half,d-ur],[half-ur,d],[-half+ul,d],[-half,d-ul],[-half,-d+bl]]
    const layers=[[0,.027],[.033,0],[height-.04,0],[height,.029]].map(([h,f],k)=>
      points.map(([u,v],i)=>{
        const chip=(i===4||i===6||i===1)&&k===2&&random()<.36?.032:0
        const e=f+(f?random()*.013:0)
        return V(x+u-Math.sign(u)*e,base+h-chip,z+v-Math.sign(v)*e)
      }))
    const colors=[.71,.97,1.07]
    for(let i=0;i<8;i++){
      let j=(i+1)%8
      for(let k=0;k<3;k++){
        const l=layers[k],up=layers[k+1],s=colors[k]*(.92+.13*random())
        stone.quad(l[i],up[i],up[j],l[j],tone,s*.83,s,s*1.06,s*.91)
      }
      stone.tri(layers[3][j],layers[3][i],V(x,base+height,z),tone,.94,.97,1.13)
      stone.tri(layers[0][i],layers[0][j],V(x,base,z),C(tone,.72))
    }
    // Shallow scuffs on the split faces and occasional stone fissures.
    for(let side of [-1,1]){
      const P=(u,h)=>V(x+u*side,base+h,z+side*(d+.00072))
      for(let s=0;s<6;s++) {
        const start=(random()-.5)*(2*half-.33),h=.077+random()*(height-.18)
        const a=.02+random()*.082,b=.006+random()*.016
        stone.quad(P(start-a,h),P(start+a*.12,h-b*.25),P(start+a,h+b*.19),P(start+a*.15,h+b),
          C(tone,s%2?1.07:.79))
      }
      if(random()<.25){
        const u=(random()-.5)*half
        const color=C(tone,.5)
        stone.quad(P(u,height-.042),P(u+.036,height-.099),P(u+.046,height-.097),P(u+.018,height-.043),color)
        stone.tri(P(u+.036,height-.099),P(u-.021,height-.162),P(u+.046,height-.097),color)
      }
    }
  }
  // Recessed core closes the mortar joints, including at either modular end.
  beam(V(-1.982,2,0),V(1.982,2,0),.882,3.899,.006,C('#645f54'),Y,0,stone)
  const palette=['#928e82','#aaa594','#a19d8f','#928e82','#9b988b','#a5a196','#8e897d']
  for(let row=0;row<8;row++){
    const bounds=row%2?[-2,-1.5,-.5,.5,1.5,2]:[-2,-1,0,1,2]
    for(let s=1;s<bounds.length;s++){
      const x=bounds[s-1]+(s===1?0:.008),right=bounds[s]-(s===bounds.length-1?0:.008)
      const t=C(palette[Math.floor(random()*palette.length)],row===0?.84:row===7?1.08:1)
      block(x,right,row*.5,row===7?.5:.486,t,1-(s===1||row===7?0:.016*random()))
    }
  }
  const oak='#81492b', edge='#a26a3c', dark='#673b26', iron='#454448'
  const strap=(a,b,w,h)=>beam(a,b,w,h,.005,C(iron),Z,0,metal)
  // Front and rear stringers under the deck. Rear tie sockets engage the masonry.
  beam(V(-2,3.776,1.53),V(2,3.776,1.53),.21,.216,.018,C(oak),Y,5)
  beam(V(-2,3.776,.59),V(2,3.776,.59),.18,.22,.015,C(dark),Y,4)
  for(const x of [-1.72,0,1.72]){
    block(x-.205,x+.205,2.079,.39,C('#8d877b'),.28,.592)
    block(x-.247,x+.247,2.478,.169,C('#a8a395'),.39,.636)
    beam(V(x,2.625,.614),V(x,3.591,.614),.218,.204,.017,C(dark),Z,5)
    beam(V(x,3.557,.38),V(x,3.557,1.726),.236,.238,.017,C(edge),Y,6)
    beam(V(x,2.67,.668),V(x,3.501,1.473),.19,.195,.017,C(oak),Y,5)
    for(let i of [-1,1]){
      const n=V(i,0,0)
      bolt(V(x+i*.109,2.753,.623),n,.033)
      bolt(V(x+i*.118,3.563,1.39),n,.039)
    }
    bolt(V(x,3.557,1.726),Z,.043)
    beam(V(x,3.557,1.641),V(x,3.557,1.681),.251,.252,.008,C(iron),Y,0,metal)
    // Uprights tenoned into the outer stringer, with forged collars.
    beam(V(x,3.91,1.522),V(x,5.112,1.522),.175,.171,.015,C(oak),Z,6)
    for(let y of [4.083,4.944]) {
      strap(V(x,y-.047,1.522),V(x,y+.047,1.522),.194,.19)
      bolt(V(x,y,1.617),Z,.029)
    }
    bolt(V(x,4.49,1.6075),Z,.023)
    strap(V(x,3.702,1.636),V(x,3.864,1.636),.149,.025)
    bolt(V(x,3.781,1.6485),Z,.031)
  }
  // Full-width treads, smooth worn down their centres and pegged to both stringers.
  for(let i=0;i<17;i++) {
    const x=-2+(i+.5)*4/17
    const col=C(['#b47847','#a66839','#ae7043','#bd8252','#a5693c'][i%5])
    const end=1.663+.014*random()
    beam(V(x,3.945,.503),V(x,3.945,end),4/17-.009,.11,.011,col,Y,7)
    for(let z of [.588,1.534])if(z<1||![-1.72,0,1.72].some(t=>Math.abs(x-t)<.105))
      bolt(V(x,4,z),Y,.017,'#5b4d3e')
  }
  for(let y of [4.49,5.088]){
    if(y>5)beam(V(-2,y,1.521),V(2,y,1.521),.194,.128,.016,C(edge),Y,9)
    else {
      const cuts=[-2,-1.72,0,1.72,2]
      for(let i=1;i<cuts.length;i++)
        beam(V(cuts[i-1],y,1.522),V(cuts[i],y,1.522),.093,.108,.009,C(oak),Y,4)
    }
  }
  for(let x of [-1.72,0,1.72])bolt(V(x,5.152,1.521),Y,.026)
  for(const section of [stone,timber,metal])section.add()
  return root
}
