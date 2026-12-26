import * as THREE from 'three'

export const view=[.57,.345,1]

// 빈 장터 좌판. The customer side faces +Z. Counter 0.94 m high.
// Allow 3.4 x 2.1 m between stalls for the projecting awning poles.
export function createProp(){
  const root=new THREE.Group()
  root.name='빈 장터 좌판'
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z)
  const tint=(c,k=1)=>new THREE.Color(c).multiplyScalar(k)
  let seed=37666
  const r=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=xs=>xs[Math.floor(r(0,xs.length))]
  const mats=[]
  function batch(name,roughness,metalness=0,both=false){
    const xyz=[],col=[],uv=[]
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,side:both?THREE.DoubleSide:THREE.FrontSide})
    mats.push({mat,xyz,col,uv})
    return (a,b,c,l,m=l,n=l)=>{
      const normal=b.clone().sub(a).cross(c.clone().sub(a))
      if(normal.lengthSq()<1e-16)return
      const [u,v]=Math.abs(normal.y)>Math.max(Math.abs(normal.x),Math.abs(normal.z))?['x','z']:Math.abs(normal.x)>Math.abs(normal.z)?['z','y']:['x','y']
      for(const p of [a,b,c]){xyz.push(p.x,p.y,p.z);uv.push(p[u],p[v])}
      for(const k of [l,m,n])col.push(k.r,k.g,k.b)
    }
  }
  const oak=batch('Hand-planed oak • oiled rails and sawn end grain',.79)
  const paint=batch('Worn verdigris milk paint',.82)
  const grain=batch('Carved knots, fine checks and exposed sapwood',.79,0,true)
  const metal=batch('Blued iron shoes and brass roseheads',.43,.63)
  const woven=batch('Madder stripe and undyed linen canvas',.974,0,true)
  const braid=batch('Yellow flax cord and turned hems',.94,0,true)
  const dark='#854728',med='#aa6030',honey='#c68546',iron='#48505a',gold='#bd8c43'
  const sea=['#36746c','#33817c','#367770','#3a837a','#43857b','#478c80']
  function frame(a,b,up){
    const axis=b.clone().sub(a),L=axis.length()
    axis.normalize()
    const vertical=up??(Math.abs(axis.y)>.94?V(-1):V(0,1))
    const cross=axis.clone().cross(vertical).normalize()
    const normal=cross.clone().cross(axis).normalize()
    return (t,y,z)=>a.clone().addScaledVector(axis,t*L).addScaledVector(normal,y).addScaledVector(cross,z)
  }
  function beam(a,b,h,w,hue=med,finish=oak,detail=1,up){
    const A=V(...a),B=V(...b),L=A.distanceTo(B),at=frame(A,B,up)
    const half=h/2,d=w/2,R=Math.min(.018,w*.154,h*.154)
    const end=Math.min(.008,R*.71)/L
    const base=tint(hue,r(.93,1.052))
    const section=[[half-R,d],[-half+R,d],[-half,d-R],[-half,-d+R],[-half+R,-d],[half-R,-d],[half,-d+R],[half,d-R]]
    const rows=[0,end,1-end,1].map((t,i)=>section.map(([y,z])=>{
      const k=i===0||i===3?1:.0
      return at(t,y*(1-k*end*L/half),z*(1-k*end*L/d))
    }))
    for(let i=0;i<8;i++){
      const j=(i+1)%8,v=(i%2===1?1.28:1)*r(.93,1.03)
      for(let k=0;k<3;k++){
        const [lo,hi]=[rows[k],rows[k+1]]
        const hue=tint(base,v*(k===1?1:1.16))
        const low=tint(hue,k<2&&Math.abs(a[1]-b[1])>.6?.74:.91)
        finish(lo[i],lo[j],hi[j],low,low,hue);finish(lo[i],hi[j],hi[i],low,hue,hue)
      }
      const endTone=tint(base,finish===oak?1.18:.89)
      finish(rows[0][j],rows[0][i],at(0,0,0),endTone)
      finish(rows[3][i],rows[3][j],at(1,0,0),endTone)
    }
    if(detail===0)return
    for(const side of [0,1,2,3]){
      const span=(side%2?d:half)-R
      const s=side<2?1:-1
      const face=(t,y)=>side%2?at(t,s*(half+.00086),y*span):at(t,y*span,s*(d+.00086))
      // Slightly tapered combs of grain and an occasional almond-shaped knot.
      for(let n=0;n<(detail===2?4:2);n++){
        const u=r(.028,.73),v=Math.min(.978,u+r(.12,.67)),y=r(-.85,.85),a=r(.04,.139)
        const c=tint(base,n%2===0?.72:1.23)
        const p=face(u,y),q=face((u+v)/2,y+a),b=face(v,y+a*.26)
        const m=face((u+v)/2,y-a*r(.17,.61))
        grain(p,q,m,c);grain(m,q,b,c)
      }
      if(detail>1 && r()<.4) {
        const t=r(.18,.82),y=r(-.38,.38)
        const ang=i=>Math.PI*i/5
        const point=(i,k)=>face(t+Math.cos(ang(i))*.84*span*k/L,y+.275*k*Math.sin(ang(i)))
        for(let i=0;i<10;i++){
          grain(face(t,y),point(i,.61),point(i+1,.61),tint(base,.53))
          grain(point(i,1),point(i+1,1),point(i,.76),tint(base,.59))
          grain(point(i,.76),point(i+1,1),point(i+1,.76),tint(base,.59))
        }
      }
      if(finish===paint){
        const c=tint('#b58658',r(.84,1.05))
        const t=r(.07,.36),y=r()<.5?-1:1
        grain(face(t,y),face(t+.095,y*.81),face(t+.23,y),c)
      }
    }
  }
  // Turned cylinders with a chamfer at each end.
  function peg(a,b,R,hue,fn=metal,N=8){
    const A=V(...a),B=V(...b)
    const at=frame(A,B),base=tint(hue)
    const t=Math.min(.24,.23*R/A.distanceTo(B))
    const ring=[0,t,1-t,1].map((x,j)=>Array.from({length:N},(_,i)=>{
      const r=R*((j===0||j===3)?.8:1)
      return at(x,r*Math.cos(i*2*Math.PI/N),r*Math.sin(i*2*Math.PI/N))
    }))
    for(let i=0;i<N;i++){
      const j=(i+1)%N
      for(let k=0;k<3;k++){
        const a=ring[k],b=ring[k+1],c=tint(base,k===1?.93:1.17)
        fn(a[i],a[j],b[i],c);fn(a[j],b[j],b[i],c)
      }
      fn(ring[0][j],ring[0][i],at(0,0,0),base)
      fn(ring[3][i],ring[3][j],at(1,0,0),base)
    }
  }
  function cord(path,radius,hue,n=12){
    const curve=new THREE.CatmullRomCurve3(path.map(p=>V(...p)))
    const g=new THREE.TubeGeometry(curve,n,radius,6,false)
    const pos=g.attributes.position,index=g.index
    const pt=i=>V().fromBufferAttribute(pos,index.getX(i))
    for(let i=0;i<index.count;i+=3)braid(pt(i),pt(i+1),pt(i+2),tint(hue,i%12<6?.89:1.04))
    g.dispose()
  }
  // Stiles, shoed feet and collars.
  for(const x of [-1.255,1.255]) for(const z of [-.484,.484]){
    beam([x,0,z],[x,2.215,z],.144,.142,dark,oak,2)
    for(const [y,h] of [[.066,.132],[.832,.085],[2.097,.08]]){
      beam([x,y-h*.5,z],[x,y+h*.5,z],.161,.159,iron,metal,0)
      peg([x,y,z+.073*Math.sign(z)],[x,y,z+.094*Math.sign(z)],.019,gold)
      peg([x+.078*Math.sign(x),y,z],[x+.094*Math.sign(x),y,z],.015,'#8f918a')
    }
    // Arch braces support the deep overhang.
    beam([x*.942,1.694,z],[x*.645,2.164,z],.101,.113,med,oak,2)
    peg([x*.918,1.757,z],[x*.918,1.757,z+.069*Math.sign(z)],.018,'#613825',oak)
  }
  // Trestle and open storage shelf on the vendor side.
  for(const z of [-.484,.484]){
    for(const y of [.202,.812]) beam([-1.185,y,z],[1.185,y,z],.105,.135,med,oak,2)
    beam([-1.31,2.151,z],[1.31,2.151,z],.095,.127,dark)
  }
  for(let i=0;i<5;i++){
    const z=-.358+i*.179
    beam([-1.201,.274,z],[1.201,.274,z],.048,.176,pick([med,honey,'#a26738']),oak,2)
  }
  for(let i=0;i<13;i++){
    const x=(i-6)*2.374/13
    beam([x,.236,.47],[x,.787,.47],.178,.053,pick(sea),paint,2)
  }
  for(const s of [-1,1]){
    const x=s*1.255
    for(const y of [.203,.81]){
      beam([x,y,-.417],[x,y,.417],.114,.119,med,oak,1)
    }
    for(let j=0;j<5;j++) beam([x,.235,(j-2)*.165],[x,.769,(j-2)*.165],.068,.162,pick(sea),paint,1)
    beam([s*1.304,.247,-.359],[s*1.304,.758,.368],.094,.05,'#a96130')
    for(const z of [-.316,.316]){
      const y=z<0?.28:.721
      peg([s*1.321,y,z],[s*1.339,y,z],.019,gold)
    }
    beam([s*1.109,.748,.521],[s*.351,.252,.521],.092,.04,'#a76736',oak,1)
    for(const [f,y] of [[1.034,.705],[.422,.304]]){
      peg([s*f,y,.536],[s*f,y,.555],.017,gold)
    }
    beam([s*1.115,.812,-.619],[s*1.115,.812,.633],.1,.1,dark)
  }
  // Six broad boards keep the display top unoccupied.
  for(let i=0;i<6;i++){
    const z=-.5175+i*.207
    beam([-1.184,.902,z],[1.184,.902,z],.078,.204,pick([honey,'#c48241','#d39150','#c58a53']),oak,2)
    for(const x of [-1.107,1.107])peg([x,.94,z],[x,.945,z],.012,'#735136',oak)
  }
  for(const s of [-1,1]){
    beam([-1.339,.877,s*.656],[1.339,.877,s*.656],.117,.076,'#b77139',oak,2)
    beam([s*1.26,.893,-.409],[s*1.26,.893,.409],.079,.146,honey,oak,2)
    for(const x of [-1.267,1.267]){
      beam([x-.054,.877,s*.656],[x+.054,.877,s*.656],.127,.089,iron,metal,0)
      peg([x,.877,s*.691],[x,.877,s*.714],.02,gold)
    }
  }
  // Ash poles sit in two end trusses with visible pegged joints.
  for(const s of [-1,1]){
    const x=1.255*s
    beam([x,2.196,-1.025],[x,2.196,1.025],.1,.12,honey,oak,2)
    beam([x,2.23,0],[x,2.623,0],.102,.094,med)
    for(const d of [-1,1]){
      beam([x,2.245,d*.823],[x,2.614,d*.033],.078,.093,med)
      peg([x,2.198,d*.483],[x+s*.073,2.198,d*.483],.023,'#74482e',oak)
    }
    for(const z of [-.96,.96]){
      for(const dx of [-.086,.086]){
        const at=x+dx
        cord([[at,2.33,z-.025],[at,2.283,z-.062],[at,2.228,z],[at,2.272,z+.06],[at,2.331,z+.033]],.015,'#c99852',9)
      }
    }
  }
  for(const [z,y] of [[-.962,2.285],[.962,2.285],[0,2.636]]){
    peg([-1.654,y,z],[1.654,y,z],.052,'#91522f',oak,12)
    for(const s of [-1,1]){
      peg([s*1.572,y,z],[s*1.618,y,z],.059,'#465162',metal,10)
      peg([s*1.651,y,z],[s*1.662,y,z],.034,'#dfad63',oak)
    }
  }
  // Hand tensioned lengths of canvas. Narrow seams, a drawn stripe on the
  // hem and tiny variations in the scallops keep the cloth from reading rigid.
  const count=11,width=3.126/count
  const stripeX=(j,u)=>-1.563+(j+u)*width
  const yAt=(x,u,v)=>2.738-.387*v-.024*Math.cos(x*1.975)*(1-v*.8)
    -.05*Math.sin(Math.PI*v)-.014*Math.sin(Math.PI*u)*Math.sin(Math.PI*v+.3)
    -.012*Math.cos(x*8)*v+.004*Math.sin(18*x+v*9)
  function canvas(corners,c0,c1,draw=woven){
    const [a,b,c,d]=corners
    draw(a,b,c,c0,c0,c1);draw(b,d,c,c0,c1,c1)
  }
  for(const s of [-1,1]) for(let j=0;j<count;j++){
    const dye=j%2===0?tint('#b83c31',1+.037*Math.cos(j*3)):tint('#e4c994',1+.031*Math.cos(j))
    const X=u=>stripeX(j,u)
    const crown=(u,v)=>V(X(u),yAt(X(u),u,v),s*1.011*v)
    const amp=.091+.013*Math.cos(j*4)
    const hem=(u,v,push=0)=>{
      const x=X(u),fold=Math.sin(u*Math.PI)
      const depth=.121+amp*Math.pow(Math.max(0,fold),.58)
      return V(x+.007*v*Math.sin(j*4),yAt(x,u,1)-depth*v,s*(1.011+.021*Math.sin(v*3.4)+.021*fold*v+.013*Math.sin(x*5)*v+push))
    }
    const n=6
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n
      const lit=(k)=>tint(dye,k*(1-.065*Math.sin(a*Math.PI)))
      for(let l=0;l<9;l++) {
        const v=l/9,w=(l+1)/9
        canvas([crown(a,v),crown(b,v),crown(a,w),crown(b,w)],lit(1.18-.21*v),lit(1.18-.21*w))
      }
      for(let l=0;l<4;l++) {
        const v=l/4,w=(l+1)/4
        canvas([hem(a,v),hem(b,v),hem(a,w),hem(b,w)],lit(.84+.21*v),lit(.84+.21*w))
      }
      for(const [v,w,c] of [[.842,.886,'#ebb764'],[.94,1,'#995126']]){
        const h=c==='#995126'?tint(dye,.77):tint(c)
        canvas([hem(a,v,.002),hem(b,v,.002),hem(a,w,.002),hem(b,w,.002)],h,h,braid)
      }
    }
    // Welt at every joining line; rolled edge at either free end.
    for(const u of j===0?[0,1]:[1]){
      const edge=j===0&&u===0||j===count-1
      const curve=[]
      for(let k=0;k<=9;k++)curve.push(crown(u,k/9).toArray())
      curve.push(hem(u,.5).toArray(),hem(u,.986).toArray())
      cord(curve,edge?.011:.0046,edge?'#923b29':'#e7b76e',13)
    }
  }
  // Two pairs of hemp ties wind around the uprights, securing the end rails.
  for(const x of [-1.255,1.255])for(const z of [-.484,.484]){
    const c=[]
    for(let j=0;j<=25;j++){
      const a=Math.PI*j/4
      c.push([x+.096*Math.cos(a),1.975+j*.00285,z+.096*Math.sin(a)])
    }
    cord(c,.013,'#d2a258',34)
    const s=Math.sign(z)
    cord([[x-.049,2.048,z+s*.065],[x,2.017,z+s*.118],[x+.04,1.975,z+s*.104],[x+.035,1.882,z+s*.103]],.014,'#bd8746',10)
  }
  for(const {mat,xyz,col,uv} of mats){
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    g.computeVertexNormals()
    const m=new THREE.Mesh(g,mat)
    m.name=mat.name
    root.add(m)
  }
  return root
}
