import * as THREE from 'three'

const PI = Math.PI, TAU = 2 * PI, sin = Math.sin, cos = Math.cos
const v = (...a) => new THREE.Vector3(...a)
const col = (c, k=1) => new THREE.Color(c).multiplyScalar(k)

export const view = [0.574,0.387,1]

export function createProp() {
  const root = new THREE.Group()
  let seed = 89623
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
  function lathe(s,c,profile,x=0,y=0,z=0,n=24,shade) {
    const g=new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n)
    put(s,c,g,x,y,z,shade)
  }
  function pin(s,c,x,y,z,r,h,n=10,b=.15) {
    const e=Math.min(b*r,h*.29),t=h*.5
    lathe(s,c,[[0,-t],[r-e,-t],[r,-t+e],[r,t-e],[r-e,t],[0,t]],x,y,z,n)
  }
  function ring(s,c,x,y,z,r,t,n=24,k=7) {
    put(s,c,new THREE.TorusGeometry(r,t,k,n),x,y,z)
  }

  // 외바퀴 방앗간 · single-wheel watermill, 6.74 by 4 m foundation.
  // +Z faces the millrace. The wheel has 7 cm clearance above grade.
  const plaster=surface('Warm lime plaster',.89)
  const wood=surface('Hand-hewn dark oak framing',.77)
  const wheel=surface('Oil-finished water wheel',.65)
  const roof=surface('Blue-green slate shingles',.72)
  const rock=surface('Dressed river stone and lime mortar',.87)
  const glass=surface('Golden lights behind old glass',.28,.11)
  const iron=surface('Forged black iron',.43,.54)
  const brass=surface('Warm bronze fastenings',.36,.67)
  const painted=surface('Vermilion shutters and doors',.65)
  const oak=0x704027, beam=0x643824, end=0x8c5432, dark=0x422720
  const gun=0x424751, gold=0xdb9a49, red=0xae4930, cream=0xf5dbad
  const stones=[0x908477,0x767671,0xaa9e88,0x9f917e,0xac9075,0x8c7d6d]
  const tiles=[0x327281,0x3f7c85,0x446f7c,0x397680,0x416d79,0x4b8590,0x386675]
  const timber=[0xa45b2a,0xb56b33,0xbd7435,0xb46c34,0xa96230]
  const C=-1.07, W=2.3, annex=2.3
  function brace(s,c,x0,y0,x1,y1,z,width,depth,b=.012) {
    at((x0+x1)/2,(y0+y1)/2,z,0,0,Math.atan2(y1-y0,x1-x0),()=>{
      box(s,c,0,0,0,Math.hypot(x0-x1,y0-y1),width,depth,b,
        (p,n)=>1+.17*p.y/width)
    })
  }
  function frontBolt(s,c,x,y,z,r,d=.026,n=7){
    at(x,y,z,PI/2,0,0,()=>put(s,c,new THREE.CylinderGeometry(r*.86,r,d,n)))
  }
  function arch(r,y,s,n=10){
    const pts=[[-r,y],[r,y]]
    for(let j=0;j<=n;j++)pts.push([r*cos(PI*j/n),s+r*sin(PI*j/n)])
    return pts
  }
  function lightbox(x,y,shutters=false){
    at(x,y,0,0,0,0,()=>{
      slab(wood,dark,arch(.48,-.59,.152),.11,.018,0,0,.074)
      slab(glass,0xffba58,arch(.39,-.492,.142),.042,0,0,0,.14,
        p=>1+.54*p.y)
      for(const d of [-1,1]) {
        box(wood,beam,.185*d,-.038,.165,.038,.904,.046)
        if(shutters) {
          const x=d*.744
          box(painted,red,x,-.08,.105,.394,.967,.101,.016)
          for(const a of [-1,1]) {
            box(painted,0xca6139,x+a*.121,-.081,.154,.104,.937,.026,.006)
            box(wood,oak,x,a*.34-.08,.181,.425,.079,.058,.009)
            frontBolt(iron,gun,x-d*.119,a*.34-.08,.218,.028)
          }
          brace(wood,end,x-d*.147,-.397,x+d*.147,.234,.171,.064,.052,.007)
        }
      }
      box(wood,beam,0,.026,.17,.055,1.015,.046)
      for(const h of [-.184,.14]) box(wood,beam,0,h,.172,.815,.05,.053)
      box(wood,end,0,-.604,.133,1.17,.114,.254,.018)
      for(const d of [-1,1]) box(wood,beam,d*.376,-.7,.115,.094,.133,.155,.015)
    })
  }
  // Plaster extends into all eaves. The masonry has an inset continuous core.
  slab(plaster,cream,[[C-W,.4],[C+W,.4],[C+W,4.63],[C,6.56],[C-W,4.63]],
    3.988,.012,0,0,0,p=>.95-.1*cos(p.y*1.3))
  slab(plaster,0xeed09c,[[1.206,.4],[3.372,.4],[3.372,2.62],[1.206,3.54]],
    3.436,.01,0,0,.28,p=>.83+.12*p.y)
  box(rock,0x655e58,C,.37,0,4.66,.74,4.056,.02)
  box(rock,0x665d55,annex,.37,.28,2.176,.74,3.49,.02)
  function base(length,count,door=false){
    for(let row=0;row<2;row++){
      let l=-length/2
      const step=length/count
      for(let j=0;j<count+row;j++){
        const r=j===count+row-1?length/2:l+step*(j===0&&row?.51:range(.90,1.07))
        if(!door||Math.abs((r+l)/2)>.69)
          box(rock,pick(stones),(r+l)/2,.181+.357*row,.044,r-l-.01,.357,.158+range(-.02,.013),.033,
            p=>.8+.21*row+.57*p.y)
        l=r
      }
    }
  }
  for(const d of [-1,1]) at(C,0,d*2,0,d===1?0:PI,0,()=>{
    base(4.73,7)
    for(const x of [-2.247,2.247]){
      box(wood,beam,x,2.635,.049,.184,3.925,.177,.021)
      brace(wood,oak,x,3.262,x*.54,4.518,.065,.164,.152,.014)
      brace(wood,oak,x*.54,4.554,x*.54,5.473,.065,.15,.156,.011)
      brace(wood,oak,x*.536,4.609,x*.037,6.297,.061,.137,.13,.014)
      brace(wood,beam,x,4.562,0,6.476,.054,.184,.166,.015)
    }
    for(const h of [.767,2.71,4.535])
      box(wood,h===.767?dark:oak,0,h,.058,4.708,.188,.197,.016)
    box(wood,oak,0,5.912,.06,.185,.994,.162,.019)
    if(d<0){
      for(const x of [-1.19,1.19]) {
        lightbox(x,1.769,false)
        box(wood,beam,x,3.561,.055,.152,1.726,.158,.013)
      }
      box(wood,oak,0,2.643,.061,.185,3.779,.15,.015)
      for(const side of [-1,1])
        brace(wood,oak,0,2.786,side*1.177,4.477,.061,.132,.157)
    } else {
      for(const x of [-1.146,1.146]) box(wood,oak,x,2.633,.054,.148,3.761,.144,.017)
      for(const x of [-1,1]) brace(wood,beam,-x*1.093,.847,x*1.093,2.647,.109,.183,.163,.016)
      box(wood,dark,0,2.076,.162,2.723,.439,.181,.029)
    }
    lightbox(0,4.868,true)
    for(const s of [-1,1]) {
      for(const x of [1.23,2.21]) frontBolt(wood,end,s*x,4.536,.158,.049,.044)
      frontBolt(wood,end,s*2.223,2.717,.162,.054,.045)
      for(let i=0;i<3;i++){
        const x0=s*range(1.013,1.725)
        const y0=range(4.484,4.572)
        sheet(wood,i===0?0x8b5131:0x4d291b,5,1,(u,w)=>[
          x0+s*u*.43,y0+.005*sin(u*7)+w*s*.014*sin(PI*u),.157])
      }
    }
  })
  for(const side of [-1,1]) at(C+side*W,0,0,0,side*PI/2,0,()=>{
    if(side<0) base(4.079,6)
    for(const x of [-1.943,0,1.943]) box(wood,beam,x,2.632,.028,.175,3.958,.159,.018)
    for(const h of [.766,2.71,4.536]) box(wood,oak,0,h,.031,4.14,.182,.182,.019)
    for(const x of [-1,1]){
      if(side<0) {
        lightbox(x,1.78,false)
        if(x<0) lightbox(x,3.628,true)
        else {
          box(wood,dark,x,3.625,.067,1.292,1.286,.132,.019)
          for(let j=-2;j<=2;j++) box(wood,j%2?0x945331:0x9b572c,x+j*.221,3.625,.145,.213,1.159,.06,.008)
          for(const y of [3.231,4.02]) {
            box(wood,beam,x,y,.196,1.18,.123,.074,.014)
            for(const d of [-1,1]) frontBolt(iron,gun,x+d*.448,y,.233,.043)
          }
          brace(wood,end,x-.452,3.277,x+.45,3.97,.189,.129,.068,.012)
        }
      }
      else brace(wood,oak,x*1.853,3.184,x*.742,4.544,.074,.15,.142)
    }
  })
  for(const d of [-1,1]) at(annex,0,.28+d*1.72,0,d>0?0:PI,0,()=>{
    base(2.2,3,d>0)
    if(d<0){
      box(wood,beam,0,.763,.047,2.223,.18,.18,.02)
      lightbox(0,1.791,false)
    }
    brace(wood,beam,-d*1.07,3.424,d*1.059,2.485,.051,.185,.167,.02)
    box(wood,beam,1.034*d,1.623,.041,.159,1.922,.191,.018)
  })
  at(3.37,0,.28,0,PI/2,0,()=>{
    base(3.489,5)
    for(const x of [-1.67,0,1.67]) box(wood,beam,x,1.66,.043,.157,1.977,.17,.018)
    for(const h of [.76,2.475]) box(wood,oak,0,h,.051,3.621,.175,.184,.019)
    for(const x of [-.84,.84])lightbox(x,1.714,false)
  })
  // Recessed arched door, stone voussoirs and a two-step threshold.
  at(annex,0,2,0,0,0,()=>{
    slab(wood,dark,arch(.72,.168,1.59),.144,.021,0,0,.106)
    for(let j=-2;j<=2;j++){
      const l=j*.234-.108,r=l+.216
      const top=x=>1.58+Math.sqrt(.608**2-x*x)
      slab(painted,j%2?0x98432d:0xad5233,[[l,.232],[r,.232],[r,top(r)],[l,top(l)]],
        .067,.006,0,0,.199,p=>.72+.217*p.y)
    }
    for(const d of [-1,1]) for(let j=0;j<4;j++) {
      box(rock,pick(stones),d*.794,.374+j*.346,.116,.241,.347,.291,.03)
    }
    for(let j=0;j<9;j++) {
      const a=(j+.5)*PI/9
      at(.796*cos(a),1.584+.796*sin(a),.117,0,0,a-PI/2,()=>{
        slab(rock,j===4?0xbfb29a:pick(stones),[[-.096,-.096],[.096,-.096],[.134,.096],[-.134,.096]],
          j===4?.36:.292,.022)
      })
    }
    for(const y of [.565,1.388]) {
      box(iron,gun,-.28,y,.244,.655,.079,.047,.011)
      for(const x of [-.521,-.104]) frontBolt(brass,gold,x,y,.274,.023)
    }
    box(iron,gun,.349,1.05,.24,.127,.178,.061,.017)
    ring(brass,gold,.35,1.01,.295,.072,.015,14,6)
    frontBolt(brass,gold,.35,1.083,.287,.037,.052)
    slab(glass,0xffc161,arch(.343,1.602,1.625),.042,.005,0,0,.248)
    for(let j=0;j<10;j++){
      const a=PI*j/10, b=a+PI/10
      brace(wood,beam,.351*cos(a),1.625+.351*sin(a),.351*cos(b),1.625+.351*sin(b),.265,.059,.035,.004)
    }
    for(const t of [0,PI/4,PI/2,PI*.75])
      brace(wood,dark,0,1.621,.342*cos(t),1.621+.342*sin(t),.272,.034,.04,0)
    box(wood,beam,0,1.604,.273,.767,.056,.052)
    for(let j=-2;j<=2;j++){
      for(let k=0;k<3;k++){
        const x=j*.234+range(-.08,.08),y=range(.27,1.299),l=range(.112,.321)
        sheet(painted,k?0x893921:0xb85c38,1,5,(u,w)=>[
          x+sin(w*5+j)*.007+.014*u*sin(PI*w),y+w*l,.233])
      }
    }
    brace(wood,oak,-1.001,2.344,-.433,3.099,.105,.14,.155)
    box(wood,oak,-.983,2.903,.09,.133,.783,.161,.013)
    frontBolt(wood,end,-.982,2.413,.181,.043)
    box(rock,0x9e9382,0,.144,.262,1.849,.217,.566,.035)
    box(rock,0x8c8173,0,.064,.623,2.057,.128,.441,.031)
  })

  // Overlapping slates. Thin chamfers around the clipped noses catch the sun.
  function shingle(length,width,c){
    const l=length*.5,w=width*.5,cut=range(.036,.075)
    const outline=[[-l,-w],[-l,w],[l-cut,w],[l,w-cut],[l,-w+cut],[l-cut,-w]]
    const p=[],uv=[],idx=[]
    for(let row=0;row<4;row++) for(const [x,z] of outline) {
      const h=row<2?.037:row===2?.017:-.054
      const k=row<2?.93:1
      p.push(x*k,h+.049*x/l,z*k)
      uv.push(x/length+.5,z/width+.5)
    }
    for(let k=0;k<6;k++) {
      const q=(k+1)%6
      for(const a of [6,12]) idx.push(a+k,a+6+k,a+6+q,a+k,a+6+q,a+q)
      if(k>0&&k<5) idx.push(0,k,k+1,18,19+k,18+k)
    }
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    g.setIndex(idx)
    put(roof,c,g,0,0,0,(p,n,k)=>k<12?.96+.15*p.x/l:k<18?.77:.48)
  }
  function slope(xStart,d,zMid,depth,run,rows,columns,height) {
    const endZ=depth/2, dx=run/rows
    const profile=[]
    for(let i=0;i<=rows;i++) profile.push([xStart+d*dx*i,height(dx*i)-.01])
    profile.push(...profile.slice().reverse().map(([x,y])=>[x,y-.144]))
    slab(wood,dark,profile,depth-.089,0,0,0,zMid)
    for(let j=0;j<rows;j++){
      const u=j*dx,v=u+dx,l=(v+u)/2
      const y=height(l),dy=height(v)-height(u)
      const b=Math.atan2(dy,dx),width=depth/columns
      const n=columns+j%2
      let start=-endZ
      for(let k=0;k<n;k++) {
        const end=k===n-1?endZ:start+width*(k===0&&j%2?.5:1)
        at(xStart+d*l,y+.018+range(-.009,.009),zMid+(end+start)/2,
          0,d===1?0:PI,b+range(-.02,.02),()=>{
          shingle(Math.hypot(dx,dy)+range(.057,.089),end-start-.007,pick(tiles))
        })
        start=end
      }
    }
    for(const side of [-1,1]){
      const z=zMid+side*(endZ-.006)
      const steps=rows===8?3:1
      for(let i=0;i<steps;i++){
        const a=i*run/steps,b=(i+1)*run/steps
        brace(wood,oak,xStart+d*a,height(a)-.117,xStart+d*b,height(b)-.117,z,.234,.177,.021)
        brace(wood,0xa46238,xStart+d*a,height(a)-.055,xStart+d*b,height(b)-.055,
          z+.086*side,.048,.033,.007)
      }
      frontBolt(wood,end,xStart+d*(run-.14),height(run)-.027,z+.103*side,.056,.028)
    }
    box(wood,beam,xStart+d*(run-.048),height(run)-.184,zMid,.22,.25,depth+.131,.029)
    for(let j=0;j<=5;j++){
      const z=zMid+(j/5-.5)*(depth-.42)
      box(wood,end,xStart+d*(run-.262),height(run)-.267,z,.612,.153,.142,.023)
    }
  }
  const mainY=x=>6.697-.95*x+.052*x*x
  for(const d of [-1,1]) slope(C,d,0,4.75,2.735,8,10,mainY)
  slope(1.157,1,.28,4.085,2.548,6,9,x=>3.738-.533*x+.026*x*x)
  for(let i=0;i<11;i++) {
    const profile=[[-.242,-.09],[-.184,.054],[-.084,.137],[.084,.137],[.184,.054],[.242,-.09]]
    slab(roof,col(0x4d7f88,range(.9,1.08)),profile,.455,.016,C,6.715,(i-5)*.444)
  }
  for(const side of [-1,1]) {
    frontBolt(wood,beam,C,6.549,side*2.414,.174,.237,8)
    frontBolt(wood,end,C,6.549,side*2.54,.089,.037,8)
  }
  // Mostly stone flue rising through the far side of the pitched roof.
  at(.54,0,-1.224,0,0,0,()=>{
    box(rock,0x716b63,0,6.083,0,.586,2.129,.663,.018)
    for(let j=0;j<6;j++) {
      const y=5.548+.256*j
      for(const d of [-1,1]){
        if(j%2)box(rock,pick(stones),0,y,d*.171,.668,.251,.335,.024)
        else box(rock,pick(stones),d*.169,y,0,.327,.251,.727,.024)
      }
    }
    box(rock,0x8f8676,0,7.034,0,.802,.167,.837,.027)
    box(rock,0x473d37,0,7.122,0,.581,.056,.641,.012)
    for(const d of [-1,1]){
      box(rock,0xb5a68d,d*.282,7.164,0,.144,.121,.765,.02)
      box(rock,0xa69681,0,7.164,d*.32,.432,.114,.135,.015)
    }
  })

  // One breastshot wheel. Paired cheeks capture the ends of the paddle boards.
  at(C,2.047,2.724,0,0,0,()=>{
    const count=20, half=PI/count
    const rear=-.357, face=.357
    at(0,0,0,PI/2,0,0,()=>{
      pin(iron,gun,0,-.603,0,.496,.246,16)
      pin(wood,dark,0,-.143,0,.252,1.293,12)
      pin(wheel,0x975025,0,0,0,.438,.899,12)
      pin(iron,gun,0,.472,0,.356,.112,16)
      pin(wheel,0xbe7335,0,.534,0,.279,.134,12)
      pin(iron,0x57606a,0,.604,0,.163,.144,12)
      pin(brass,gold,0,.664,0,.106,.077,8)
    })
    for(let j=0;j<count;j++){
      const a=j*TAU/count
      const moisture=.84+.16*cos(a)
      at(0,0,0,0,0,a,()=>{
        const c=col(pick(timber),moisture)
        const inner=1.524,outer=1.821
        for(const z of [rear,face]){
          const l=inner*Math.tan(half)-.015,r=outer*Math.tan(half)-.017
          slab(wheel,z<0?col(c,.73):c,[[-l,inner],[l,inner],[r,outer],[-r,outer]],
            .15,.015,0,0,z,p=>.93+.58*(p.y-1.55))
        }
        if(!(j%2)) {
          box(wood,end,0,.984,rear,.174,1.35,.14,.019)
          const c=col(pick(timber),.95*moisture)
          slab(wheel,c,[[-.134,.311],[.134,.311],[.078,.758],[.074,1.312],
            [.112,1.538],[-.112,1.538],[-.074,1.312],[-.078,.758]],
            .156,.016,0,0,face,p=>.66+.31*p.y)
          for(let k=0;k<3;k++) {
            const t=range(-.061,.061),start=range(.5,.98),l=range(.167,.542)
            sheet(wheel,col(c,k?.71:1.36),1,4,(u,w)=>[
              t+.012*sin(w*4+k)+(u-.5)*.012*sin(PI*w),start+l*w,.436])
          }
          box(iron,gun,0,1.527,.44,.118,.242,.052,.01)
          frontBolt(brass,gold,0,1.468,.477,.031)
          frontBolt(iron,0x6c7278,0,.315,.543,.032,.04)
        }
        frontBolt(iron,gun,0,1.669,.442,.052,.034)
        frontBolt(brass,0xce8b48,0,1.669,.463,.028,.022)
      })
      at(0,0,0,0,0,a+half,()=>{
        const c=col(pick(timber),moisture*.82)
        box(wheel,c,0,1.751,0,.112,.431,.847,.016,p=>.95+.44*p.y)
        box(wood,col(end,moisture),0,1.931,0,.126,.076,.918,.012)
        box(iron,gun,0,1.735,.445,.116,.262,.047,.009)
        for(const y of [1.645,1.819])frontBolt(iron,0x747573,0,y,.48,.027,.022,6)
      })
    }
    for(const [r,w] of [[1.809,.049],[1.59,.038]]) {
      sheet(iron,0x525156,count,1,(u,w0)=>{
        const a=TAU*u+half,b=(r-w*w0)/cos(half)
        return [b*cos(a),b*sin(a),.433]
      })
    }
    for(const z of [rear,face]) {
      sheet(iron,0x514544,count,1,(u,w)=>{
        const t=TAU*u+half,r=1.837/cos(half)
        return [r*cos(t),r*sin(t),z+.146*(w-.5)]
      })
    }
  })
  return finish()
}
