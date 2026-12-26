import * as THREE from 'three'

const PI = Math.PI, TAU = 2 * PI, sin = Math.sin, cos = Math.cos
const v = (...a) => new THREE.Vector3(...a)
const col = (c, k=1) => new THREE.Color(c).multiplyScalar(k)

export const view = [0.76,1.11,1]

export function createProp() {
  const root = new THREE.Group()
  let seed = 43799
  const random = () => (seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296
  const range = (a,b) => a + (b-a)*random()
  const pick = a => a[Math.floor(random()*a.length)]
  const surfaces = []
  function surface(name,roughness,metalness=0) {
    const mat = new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness})
    const data = {mat,p:[],n:[],c:[],uv:[],i:[]}
    surfaces.push(data)
    return data
  }
  let matrix = new THREE.Matrix4()
  function at(x,y,z,rx,ry,rz,fn) {
    const prev = matrix
    matrix = matrix.clone().multiply(new THREE.Matrix4()
      .makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z))
    fn()
    matrix = prev
  }
  function put(s,c,g,x=0,y=0,z=0,shade=null) {
    if(!g.attributes.normal) g.computeVertexNormals()
    const offset=s.p.length/3, {position:p,normal:n,uv}=g.attributes
    const normalMatrix=new THREE.Matrix3().getNormalMatrix(matrix)
    const a=v(), b=v(), base=col(c)
    for(let i=0;i<p.count;i++) {
      a.fromBufferAttribute(p,i)
      const tint=shade ? shade(a,b.fromBufferAttribute(n,i),i) : 1
      a.add(v(x,y,z)).applyMatrix4(matrix)
      b.fromBufferAttribute(n,i).applyNormalMatrix(normalMatrix)
      s.p.push(a.x,a.y,a.z)
      s.n.push(b.x,b.y,b.z)
      s.c.push(base.r*tint,base.g*tint,base.b*tint)
      s.uv.push(uv?uv.getX(i):p.getX(i),uv?uv.getY(i):p.getY(i))
    }
    const idx=g.index
    for(let i=0;i<(idx?idx.count:p.count);i++) s.i.push(offset+(idx?idx.getX(i):i))
    g.dispose()
  }
  function finish() {
    for(const {mat,p,n,c,uv,i} of surfaces) {
      if(!i.length) continue
      const g=new THREE.BufferGeometry()
      for(const [key,a,size] of [['position',p,3],['normal',n,3],['color',c,3],['uv',uv,2]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(a,size))
      g.setIndex(i)
      const mesh=new THREE.Mesh(g,mat)
      mesh.name=mat.name
      root.add(mesh)
    }
    return root
  }
  // Rectangular patch, parameter order defines the outer face.
  function sheet(s,c,nu,nv,point,shade) {
    const p=[],uv=[],idx=[]
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++) {
      const u=i/nu,w=j/nv,k=p.length/3
      p.push(...point(u,w))
      uv.push(u,w)
      if(i&&j) idx.push(k-nu-2,k-nu-1,k, k-nu-2,k,k-1)
    }
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    g.setIndex(idx)
    put(s,c,g,0,0,0,shade)
  }
  // Bevel stays within the outline's nominal depth.
  function slab(s,c,outline,depth,b=0,x=0,y=0,z=0,shade) {
    const shape=new THREE.Shape(outline.map(([a,b])=>new THREE.Vector2(a,b)))
    const g=new THREE.ExtrudeGeometry(shape,{depth:depth-2*b,steps:1,
      bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1})
    g.translate(0,0,b-depth/2)
    put(s,c,g,x,y,z,shade)
  }
  function box(s,c,x,y,z,w,h,d,b=0,shade) {
    b=Math.min(b,w*.29,h*.29,d*.29)
    if(!b) return put(s,c,new THREE.BoxGeometry(w,h,d),x,y,z,shade)
    const a=w/2-b, t=h/2-b
    slab(s,c,[[-a,-t],[a,-t],[a,t],[-a,t]],d,b,x,y,z,shade)
  }
  function round(s,c,x,y,z,w,h,d,b,shade) {
    b=Math.min(b,w*.31,h*.31,d*.31)
    const a=w/2-b, t=h/2-b, e=b*.58
    slab(s,c,[[-a+e,-t],[a-e,-t],[a,-t+e],[a,t-e],
      [a-e,t],[-a+e,t],[-a,t-e],[-a,-t+e]],d,b,x,y,z,shade)
  }
  function lathe(s,c,profile,x=0,y=0,z=0,n=24,shade) {
    const g=new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n)
    put(s,c,g,x,y,z,shade)
  }
  function pin(s,c,x,y,z,r,h,n=10,b=.15) {
    const e=Math.min(b*r,h*.29),t=h*.5
    lathe(s,c,[[0,-t],[r-e,-t],[r,-t+e],[r,t-e],[r-e,t],[0,t]],x,y,z,n)
  }
  function rod(s,c,a,b,r,t=r,n=9) {
    const dir=v(...b).sub(v(...a))
    const g=new THREE.CylinderGeometry(t,r,dir.length(),n,1)
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v(0,1,0),dir.normalize()))
    put(s,c,g,...v(...a).lerp(v(...b),.5).toArray())
  }
  function ring(s,c,x,y,z,r,t,n=24,k=7) {
    put(s,c,new THREE.TorusGeometry(r,t,k,n),x,y,z)
  }

  // 갱도 레일 분기기 · 4 m square, 1 m between rail centres.
  // Straight centre (-2, -1.2) to (2, -1.2) in XZ. The R3.2 m branch
  // leaves at (1.2, 2) facing +Z. Bed at 0, running surface at .245.
  const board=surface('Weathered creosoted oak',.84)
  const steel=surface('Polished rail crowns',.35,.72)
  const iron=surface('Oxidized cast iron',.63,.48)
  const paint=surface('Vermilion switch enamel',.39,.28)
  const nonferrous=surface('Greased bronze pins',.4,.67)
  const worn=0x626061, oxide=0x75442f, gun=0x40434a, bright=0xb1bbc1
  const red=0xb8321f, amber=0xd18c38, gold=0xd69b46
  const timbers=[0x795037,0x825439,0x71452e,0x744933,0x8e5d3d]
  // Each sleeper is cut with broad chamfers, independent end splits and grain.
  function tie(x,z,L,across=false) {
    at(x,0,z,0,across?PI/2:0,0,()=>{
      const w=range(.213,.225), c=pick(timbers)
      round(board,c,0,.0525,0,w,.105,L,.013,(p,n)=>.91+.23*p.y/.105-.13*(Math.abs(p.z)>L*.5-.025))
      for(let j=0;j<10;j++){
        const d=range(-.084,.084),start=range(-L*.485,L*.31)
        const len=range(.07,Math.min(.78,L*.492-start)),bend=range(-.014,.014)
        const f=range(.001,.006)
        sheet(board,col(c,j%3?range(.52,.79):1.38),1,5,(u,w)=>[
          d+bend*sin(w*3)+.002*sin(w*9)+(u-.5)*2*f*(.1+sin(PI*w)),.1052,start+len*(1-w)])
      }
      for(const side of [-1,1]){
        const d=range(-.05,.05)
        sheet(board,0x432a20,1,4,(u,w)=>[d+.007*sin(w*8)+side*.014*w+
          (u-.5)*side*(1-w)*.013,.1054,side*(L*.5-.013-w*.21)])
        for(let j=0;j<2;j++){
          sheet(board,col(c,.68),8,1,(u,w)=>{
            const a=side*(.16+u*2.8),r=.027+j*.024+.003*w
            return [.023+cos(a)*r,.022+.68*sin(Math.abs(a))*r,side*(L*.5+.00007)]
          })
        }
      }
    })
  }
  const ends=[.64,.64,-.067,.209,.602,-.15,-.4,-.4]
  for(let i=0;i<8;i++) tie(-1.75+i*.5,(ends[i]-2)/2,ends[i]+2)
  for(const [z,l,r] of [[.25,.45,1.76],[.75,.066,1.91],[1.25,.255,1.99],[1.75,.4,2]])
    tie((l+r)/2,z,r-l,true)

  // Rail profile swept along straight or truly concentric circular paths.
  // The web is rusty at its foot, the shiny head is a full 80 mm wide.
  const straight=z=>x=>[x,z,0]
  const arc=r=>t=>[-2+r*sin(t),2-r*cos(t),t]
  const cross=[[-.07,.105],[.07,.105],[.07,.119],[.06,.126],[.021,.136],
    [.014,.146],[.014,.195],[.035,.201],[.04,.208],[.04,.237],[.033,.245],
    [-.033,.245],[-.04,.237],[-.04,.208],[-.035,.201],[-.014,.195],
    [-.014,.146],[-.021,.136],[-.06,.126],[-.07,.119]]
  const tones=[gun,0x593a2d,oxide,0x8f5b3c,0x7c4931,0x714533,gun,worn,0x737071,
    0x929da5,bright,0xbec8cd,0x827f7e,worn,gun,0x6c4030,0x7c4931,0x8f5b3c,oxide,0x593a2d]
  function track(run,a,b,steps,blade=false) {
    const scale=t=>blade?Math.min(1,.07+Math.max(0,t-a)*blade):1
    const coord=(t,i)=>{
      const [x,z,angle]=run(t),[w,h]=cross[i%cross.length]
      return [x-w*scale(t)*sin(angle),h,z+w*scale(t)*cos(angle)]
    }
    for(let i=0;i<cross.length;i++){
      const m=i>=7&&i<=13?steel:iron
      sheet(m,tones[i],steps,1,(u,w)=>coord(a+(b-a)*u,i+w),
        (p,n,j)=>1+.055*sin(p.x*6+4*p.z)+.023*sin(41*p.z+2*p.x))
    }
    // Thin warm highlight left where wheels burnish the head.
    sheet(steel,0xd4d6cb,steps,1,(u,w)=>{
      const t=a+(b-a)*u, [x,z,q]=run(t)
      const side=(.028-.008*w)*scale(t)
      return [x-side*sin(q),.24508,z+side*cos(q)]
    })
    for(const t of [a,b]){
      const shape=new THREE.Shape(cross.map(([w,h])=>new THREE.Vector2((t===a?1:-1)*w*scale(t),h)))
      const [x,z,q]=run(t)
      at(x,0,z,0,(t===a?-PI/2:PI/2)-q,0,()=>put(iron,worn,new THREE.ShapeGeometry(shape)))
    }
  }
  track(straight(-1.7),-2,2,8)
  track(arc(2.7),0,PI/2,36)
  track(straight(-.7),-1.46,-.55,9,1.11)
  track(straight(-.7),-.55,.39,4)
  track(straight(-.7),.68,2,4)
  track(arc(3.7),.165,.57,15,2.58)
  track(arc(3.7),.57,PI/2,25)
  // Bolted chairs retain the feet. Slimmer at the two switch points.
  function chair(path,t,one=0) {
    const [x,z,q]=path(t)
    at(x,0,z,0,-q,0,()=>{
      box(iron,0x49423f,0,.108,one*.039,.174,.016,one?.174:.264,.004)
      for(const side of [-1,1]) {
        if(one&&one!==side) continue
        box(iron,worn,0,.128,side*.088,.078,.022,.043,.004)
        put(iron,pick([worn,gun,0x90604a]),new THREE.CylinderGeometry(.022,.024,.019,6),0,.145,side*.097)
      }
    })
  }
  for(let i=0;i<8;i++){
    const x=-1.75+.5*i
    chair(straight(-1.7),x,i===1?-1:0)
    if(i===0||i===1) chair(arc(2.7),Math.asin((x+2)/2.7),1)
    if(i>=2&&i<=4) chair(arc(2.7),Math.asin((x+2)/2.7))
    if(i>1) chair(straight(-.7),x,i===2||i===4?1:i===5?-1:0)
    if(i>=2&&i<=5) chair(arc(3.7),Math.asin((x+2)/3.7),i===2||i===5?1:i===4?-1:0)
  }
  for(let j=0;j<4;j++) {
    const z=.25+.5*j
    if(j>0) chair(arc(2.7),Math.acos((2-z)/2.7))
    chair(arc(3.7),Math.acos((2-z)/3.7))
  }
  // Recessed crossing casting and the two bent check rails opposite the frog.
  round(iron,gun,.515,.128,-.7,.7,.054,.348,.014)
  for(const side of [-1,1]) {
    const x0=side<0?.39:.68, reach=side<0?.435:.63
    const end=dz=>reach+1.068*dz
    const a=side*.039
    at(0,.202,-.7,-PI/2,0,0,()=>{
      slab(iron,0x727375,[[x0,-a],[end(a),-a],[end(-a),a],[x0,a]],.084,.0015)
    })
  }
  for(const side of [-1,1]) for(const e of [-1,1]) {
    put(iron,worn,new THREE.CylinderGeometry(.024,.024,.027,6),.515+e*.266,.159,-.7+side*.136)
  }
  function guide(path,a,b,dir){
    const curve=u=>{
      const [x,z,q]=path(a+(b-a)*u)
      const f=dir*(.113+.076*Math.pow(Math.abs(u*2-1),6))
      return [x-f*sin(q),z+f*cos(q),q]
    }
    const outline=[[-.023,.11],[.023,.11],[.023,.216],[.018,.229],[-.018,.229],[-.023,.216]]
    for(let j=0;j<6;j++) sheet(iron,j===3?0xa69b87:0x62514a,12,1,(u,w)=>{
      const [x,z,q]=curve(u),[d,h]=outline[(j+w)%6]
      return [x-d*sin(q),h,z+d*cos(q)]
    })
    for(const i of [0,1]) {
      const [x,z,q]=curve(i)
      at(x,.175,z,0,-q,0,()=>box(iron,0x5a463b,0,0,0,.005,.105,.046))
    }
  }
  guide(straight(-1.7),-.22,1.22,1)
  guide(arc(2.7),.51,.99,-1)

  // Throw rod between the moving blades and a weighted ground lever.
  at(-1.5,0,.29,0,0,0,()=>{
    box(iron,gun,0,.094,-.856,.054,.048,2.22,.009)
    rod(iron,worn,[0,.104,-1.92],[0,.148,-1.92],.027)
    rod(iron,worn,[0,.104,-.987],[0,.159,-.987],.027)
    round(iron,0x454550,0,.138,0,.72,.069,.526,.016)
    round(iron,0x646268,0,.183,0,.5,.054,.368,.013)
    for(const d of [-1,1]){
      for(const j of [-1,1]){
        pin(iron,gun,d*.25,.179,j*.194,.041,.02,10)
        pin(nonferrous,0xb98042,d*.25,.199,j*.194,.03,.033,6)
      }
      at(d*.115,0,0,0,PI/2,0,()=>{
        slab(paint,amber,[[-.184,.207],[.184,.207],[.078,.393],[.045,.421],
          [-.045,.421],[-.077,.393]],.071,.01,0,0,0,(p,n)=>.56+1.1*p.y)
        ring(iron,gun,0,.352,d*.042,.058,.014,18,6)
      })
    }
    at(0,.352,0,0,0,PI/2,()=>{
      pin(iron,gun,0,0,0,.042,.406,12)
      for(const s of [-1,1]) pin(nonferrous,gold,0,s*.198,0,.047,.035,8)
    })
    at(0,.352,0,-.4,0,0,()=>{
      round(iron,gun,0,.2,0,.074,.925,.069,.012)
      pin(paint,red,0,.412,0,.048,.63,12)
      for(const h of [.18,.26]) pin(paint,0xf1d49a,0,h,0,.049,.042,12)
      at(0,.477,0,0,0,PI/2,()=>{
        pin(paint,red,0,0,0,.18,.124,28,.07)
        for(const d of [-1,1]){
          pin(paint,0xe6502f,0,d*.064,0,.139,.016,28,.035)
          pin(iron,gun,0,d*.074,0,.069,.024,18)
          pin(nonferrous,gold,0,d*.091,0,.037,.032,8)
        }
      })
      lathe(iron,gun,[[0,.702],[.052,.702],[.052,.733],[.039,.753],
        [.036,.91],[.049,.924],[.049,.949],[.034,.96],[0,.96]],0,0,0,14)
      pin(nonferrous,gold,0,.735,0,.049,.024)
    })
  })
  return finish()
}
