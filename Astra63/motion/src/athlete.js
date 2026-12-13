import * as T from 'three'
import { ankleHeight, thigh, shin, sole, right, wrap } from './motion.js'
import { makeHead } from './head.js'

const {Vector3:V, Quaternion:Q, Color, Bone, MathUtils:M} = T
const {sin,cos,PI} = Math
const up = new V(0,1,0)
const turn = a => new Q().setFromAxisAngle(up,-a)
const angles = (x,y=0,z=0) => new Q().setFromEuler(new T.Euler(x,y,z,'YXZ'))

// The bind mesh, joint hierarchy and weights are authored in metres. A single
// continuous strip through the elbow/knee keeps the fabric intact in flexion.
function tailor() {
  const positions=[], colors=[], weights=[], joints=[], faces=[], uv=[]
  function vertex(x,y,z,c,j,b=j,w=0) {
    positions.push(x,y,z)
    colors.push(c.r,c.g,c.b)
    weights.push(1-w,w,0,0)
    joints.push(j,b,0,0)
    uv.push((x+z*.44)*6,(y+z*.24)*6)
  }
  function quad(a,b,c,d) {faces.push(a,b,c,a,c,d)}
  // Ring entries are y, half width, half depth, x, z, fold depth, tint.
  function loft(rows,col,bones,n=32,shape) {
    const start=positions.length/3
    for (let k=0;k<rows.length;k++) {
      const [y,rx,rz,x=0,z=0,fold=0,shade=1]=rows[k]
      for (let i=0;i<n;i++) {
        const a=i*PI*2/n, j=start+k*n+i, b=start+k*n+(i+1)%n
        const wave=sin(83*y+3*a+1.3*sin(3*a+42*y))*.59+.29*sin(147*y-4*a)+.31*cos(9*a+19*y)
        const c=new Color(col).multiplyScalar(shade*(1+wave*fold*19))
        const p=new V(x+sin(a)*(rx+fold*wave),y,z+cos(a)*(rz+fold*wave))
        if (shape) shape(p,a,c)
        const w=typeof bones==='function'?bones(y):[bones]
        vertex(p.x,p.y,p.z,c,...w)
        if (k) quad(j-n,b-n,b,j)
        if (!k && i>0 && i<n-1) faces.push(start,b,j)
        if (k===rows.length-1 && i>0 && i<n-1) faces.push(j-i,j,b)
      }
    }
  }
  function tube(points,r,color,joint,n=8) {
    const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
    const g=new T.TubeGeometry(curve,Math.max(4,3*points.length),r,n,false)
    const idx=positions.length/3,c=new Color(color)
    const a=g.attributes.position
    for(let i=0;i<a.count;i++) {
      const y=a.getY(i)
      vertex(a.getX(i),y,a.getZ(i),c,...(typeof joint==='function'?joint(y):[joint]))
    }
    for (const index of g.index.array) faces.push(idx+index)
    g.dispose()
  }
  function geometry() {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
    g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
    g.setIndex(faces)
    g.computeVertexNormals()
    return g
  }
  return {vertex,quad,loft,tube,geometry,count:()=>positions.length/3}
}

const cream=0xffecce, rust=0xb74520, navy=0x172331, skin=0xb97a53, jeans=0x344c63
const legX=.098, shoulder=.218, upper=.30, lower=.264, shoulderY=.472

function trainers(t,s,bone) {
  const x=legX*s,y=-thigh-shin-ankleHeight
  // Bottom perimeter uses the same points as the contact detector.
  const profile = [[.065,.11,.15],[.068,.115,.165],[.07,.12,.16],[.024,.085,.14],
    [.016,.052,.086],[.012,.036,.057],[.009,.033,.047],[.004,.029,.041]]
  function shoe(levels,col) {
    const start=t.count(), N=sole.length*2
    levels.forEach(([base,scale,level],k)=>{
      for(let i=0;i<N;i++) {
        const side=i<sole.length ? 1:-1
        const l=side>0?i:N-1-i
        const [d,w]=sole[l]
        const j=start+k*N+i, next=start+k*N+(i+1)%N
        t.vertex(x+side*w*scale,y+base+(level!=null?profile[l][level]:0),-d,new Color(col),bone)
        if(k)t.quad(j-N,next-N,next,j)
        if(!k && i>0&&i<N-1) t.quad(start,next,j,start)
        if(k===levels.length-1 && i>0&&i<N-1) t.quad(j-i,j,next,j-i)
      }
    })
  }
  shoe([[0,1],[.009,1],[.016,1]],0x352a26)
  shoe([[.013,1],[.026,1.02],[.036,.99]],0xe7d5ba)
  shoe([[.034,.98],[.036,.96,0],[.011,.88,1],[.001,.7,2]],0xf4e9d7)
  const at=(a,b,c)=>[x+a,y+b,c]
  for(const a of [-1,1]) {
    t.tube([at(.042*a,.091,.055),at(.047*a,.06,-.006),at(.051*a,.05,-.094)],.008,navy,bone)
    t.tube([at(.043*a,.12,.074),at(.047*a,.104,.041),at(.047*a,.092,.017)],.009,rust,bone)
  }
  for(let i=0;i<5;i++) {
    const h=.151-i*.012,z=-.03-i*.02
    t.tube([at(-.031,h-.007,z),at(0,h,z-.004),at(.031,h-.007,z)],.0032,cream,bone)
  }
  t.tube([at(-.026,.087,.087),at(0,.085,.092),at(.026,.087,.087)],.009,navy,bone)
}

function trousers(t,s,hip,leg,knee,shoe) {
  const x=s*legX
  const weight=y=>y>-.09?[leg,hip,M.smoothstep(y,-.09,.06)*.52]:
    [knee,leg,M.smoothstep(y,-thigh-.072,-thigh+.065)]
  const cuts=[
    [-.879,.05,.052,.001,.002,.7],[-.846,.057,.059,.003,.003,1.32],[-.833,.052,.06,.005,.002,.74],
    [-.813,.058,.061,.006,.003,1.07],[-.797,.055,.058,.005,.005,.95],[-.765,.054,.056,.006,.004,1],
    [-.694,.062,.065,.012,.001,1],[-.617,.069,.075,.014,.002,.94],[-.552,.067,.074,.008,.003,.85],
    [-.511,.061,.067,.001,.004,.72],[-.493,.064,.077,0,.006,.91],[-.468,.065,.079,-.008,.004,1.22],
    [-.445,.067,.074,-.009,.002,1.17],[-.409,.069,.079,-.008,.003,1.14],[-.384,.072,.078,-.007,.006,.86],
    [-.361,.071,.086,-.002,.004,.97],[-.317,.075,.088,-.006,.002,1.13],[-.222,.084,.099,-.009,.003,1.06],
    [-.14,.091,.111,-.004,.003,.94],[-.083,.094,.12,.004,.003,.86],[-.042,.094,.128,.009,.002,.87],
    [.013,.09,.128,.008,.002,.82],[.065,.08,.108,.002,.002,.7]
  ]
  t.loft(cuts.map(([y,w,d,z,f,k])=>[y,w,d,x,z,f,k]),jeans,weight,28,(p,a,c)=>{
    c.multiplyScalar(1-.4*Math.max(0,-s*sin(a))**3)
  })
  t.tube(cuts.filter((_,i)=>i%2===0).map(([y,w,,z])=>[x+s*w,y,z]),.0023,0x516375,weight)
  t.tube([[x-s*.046,-.022,.126],[x-s*.043,-.099,.12],[x,-.121,.126],[x+s*.044,-.104,.117],[x+s*.045,-.02,.126]],.0015,0x947659,weight)
  t.loft([[-.88,.055,.059,x,.003],[-.872,.055,.061,x,.002],[-.851,.055,.061,x,0],[-.847,.053,.059,x,0]],0x455668,weight)
  trainers(t,s,shoe)
}

function jacket(t,hip,spine,chest,neck) {
  const weight=y=>y>.23?[spine,chest,M.smoothstep(y,.23,.43)]:[hip,spine,M.smoothstep(y,-.03,.21)]
  t.loft([[-.086,.099,.094,0,.016],[-.054,.153,.119,0,.01],[.02,.18,.124,0,.012],[.105,.155,.114]],jeans,hip)
  t.loft([[-.033,.193,.154],[-.024,.199,.156],[.049,.193,.152]],navy,weight)
  const stripe=(lo,hi,w,d,c,j=weight)=>t.loft([[lo,w,d],[hi,w,d]],c,j)
  stripe(-.016,-.011,.201,.157,cream)
  stripe(-.005,.007,.2,.157,0xce6229)
  const rows=[
    [.018,.2,.156,0,.001,.002,.72],[.039,.206,.158,0,.002,.004,.81],[.077,.198,.158,0,.003,.006,1],
    [.091,.191,.149,0,.006,.01,.91],[.104,.197,.158,0,.006,.007,1],[.128,.189,.15,0,.008,.009,1.05],
    [.15,.184,.145,0,.009,.006,.9],[.176,.188,.148,0,.007,.005,.95],[.221,.191,.141,0,.009,.005,.96],
    [.27,.197,.142,0,.009,.003,.99],[.325,.208,.147,0,.004,.002,1],[.37,.222,.148,0,0,.003,1],
    [.419,.231,.147,0,-.005,.003,1.03],[.466,.239,.135,0,-.001,.003,1],[.503,.22,.117,0,.003,.002,1.06],
    [.529,.17,.094,0,.007,.002,1],[.552,.105,.084,0,0,.001,.9]
  ]
  t.loft(rows,rust,weight,52,(p,a,c)=>c.multiplyScalar(1-.22*sin(a)**4))
  const edge=rows.map(([y,,rz,,z])=>[0,y,z-rz-.003])
  t.tube(edge,.006,0x742811,weight)
  t.tube(edge.map(([x,y,z])=>[x,y,z-.005]),.002,0xe1b685,weight)
  for(const s of [-1,1]) {
    t.tube([[s*.079,.088,-.14],[s*.115,.145,-.114],[s*.159,.228,-.079]],.008,0x762a18,weight)
    t.tube([[s*.08,.083,-.142],[s*.118,.143,-.115],[s*.162,.225,-.08]],.005,rust,weight)
    t.tube([[s*.084,.539,.054],[s*.146,.473,.108],[s*.191,.387,.079],[s*.211,.353,.027]],.0035,0x802c17,weight)
  }
  t.loft([[.474,.078,.066,0,-.018],[.545,.065,.062],[.63,.058,.057,0,-.024],[.67,.06,.058,0,-.031]],skin,neck)
  t.loft([[.519,.124,.101],[.54,.117,.097],[.562,.096,.086],[.581,.085,.078]],navy,chest)
  stripe(.555,.563,.099,.088,cream,chest)
  stripe(.57,.575,.092,.083,rust,chest)
}

function sleeve(t,s,arm,elbow,hand) {
  const x=s*shoulder, y=shoulderY-upper, wrist=y-lower
  const weight=h=>[elbow,arm,M.smoothstep(h,y-.071,y+.069)]
  const p=[
    [wrist+.005,.046,.044],[wrist+.046,.05,.054],[wrist+.059,.058,.061,.004],
    [wrist+.08,.061,.064,.006],[wrist+.097,.056,.059,.006],[wrist+.129,.062,.064,.003],
    [wrist+.174,.067,.07,.004],[wrist+.205,.071,.074,.005],[y-.036,.068,.069,.006],
    [y-.009,.065,.072,.004],[y+.016,.068,.073,.007],[y+.045,.072,.076,.008],
    [y+.086,.072,.078,.004],[y+.122,.076,.081,.003],[y+.181,.081,.088,.002],
    [y+.242,.084,.092,.002],[y+.293,.081,.091,.002],[y+.328,.071,.078,.002],
    [y+.352,.049,.064],[y+.366,.018,.033]]
  t.loft(p.map(([h,w,d,f=0])=>[h,w,d,x,0,f]),0xe2c39a,weight,32,(p,a,c)=>{
    c.multiplyScalar(.99-.26*Math.max(0,-s*sin(a)))
  })
  for(const [height,col,width] of [[0,navy,.052],[.009,cream,.005],[.023,rust,.009],[.442,navy,.033],[.488,rust,.012]]) {
    const h=height+wrist, widthX=height<.1?.052:.086, widthZ=height<.1?.055:.094
    t.loft([[h,widthX,widthZ,x],[h+width,widthX+.001,widthZ+.001,x]],col,weight)
  }
  t.loft([[wrist-.101,.022,.035,x,0],[wrist-.076,.026,.044,x],[wrist-.043,.024,.04,x],[wrist,.023,.033,x],[wrist+.028,.028,.033,x]],skin,hand,20)
  for(let i=0;i<4;i++){
    const z=-.029+i*.019, end=wrist-.15+.007*(i-1)**2
    t.tube([[x,wrist-.082,z],[x-s*.006,end+.023,z],[x-s*.025,end,z+.003],[x-s*.038,end+.005,z+.004]],.0092,skin,hand)
  }
  t.tube([[x,wrist-.039,-.026],[x-s*.02,wrist-.069,-.049],[x-s*.031,wrist-.106,-.038]],.013,skin,hand)
}

function jerseyBadge(){
  const c=document.createElement('canvas')
  c.width=768;c.height=420
  const ctx=c.getContext('2d')
  ctx.textAlign='center'
  ctx.lineJoin='round'
  ctx.font='900 122px Georgia,serif'
  Array.from('CANYON').forEach((ch,i)=>{
    ctx.save()
    ctx.translate(384,960)
    ctx.rotate((i-2.5)*.112)
    ctx.lineWidth=15;ctx.strokeStyle='#41251d';ctx.strokeText(ch,0,-768)
    ctx.lineWidth=6;ctx.strokeStyle='#efd6ab';ctx.strokeText(ch,0,-768)
    ctx.fillStyle='#ffe7bf';ctx.fillText(ch,0,-768)
    ctx.restore()
  })
  ctx.fillStyle='#ffdfaa'
  ctx.beginPath();ctx.arc(384,272,54,Math.PI,Math.PI*2);ctx.fill()
  for(let i=0;i<3;i++)for(const s of [-1,1]) {
    ctx.fillRect(384+s*71,230+i*17,s*(142-i*30),9)
  }
  ctx.font='bold 38px Arial,sans-serif'
  ctx.fillText('T R A C K    C L U B',384,337)
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
  const geo=new T.PlaneGeometry(.334,.182,32,12)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i)
    const z=(.147-y*.09)*Math.sqrt(Math.max(0,1-(x/(.217+.265*y))**2))+.008
    pos.setZ(i,z)
  }
  geo.computeVertexNormals()
  const badge=new T.Mesh(geo,new T.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:1}))
  badge.position.set(0,.369-.28,0)
  return badge
}

function textile() {
  const pixels=new Uint8Array(256*256)
  let s=9217
  for(let i=0;i<pixels.length;i++){
    s=s*16807%2147483647
    pixels[i]=202+32*s/2147483647+17*sin((i%256+Math.floor(i/256))*PI/2)
  }
  const tex=new T.DataTexture(pixels,256,256,T.RedFormat)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.generateMipmaps=true
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
  return tex
}

export function createAthlete(scene, headModel=makeHead(), badge=jerseyBadge()) {
  const t=tailor(), bones=[]
  const root=new T.Group()
  scene.add(root)
  function joint(name,parent,x,y,z=0) {
    const b=new Bone()
    b.bindPoint=new V(x,y,z); b.name=name
    b.position.copy(b.bindPoint)
    b.worldP=new V();b.worldQ=new Q()
    if(parent!=null) {
      b.position.sub(bones[parent].bindPoint)
      bones[parent].add(b)
    } else root.add(b)
    return bones.push(b)-1
  }
  const hips=joint('Pelvis',null,0,0)
  const spine=joint('Spine',hips,0,.11)
  const chest=joint('Chest',spine,0,.28)
  const neck=joint('Neck',chest,0,.51)
  const head=joint('Head',neck,0,.598,-.022)
  jacket(t,hips,spine,chest,neck)
  bones[head].add(headModel)
  bones[chest].add(badge)
  const limbs=[-1,1].map(s=>{
    const side=s>0?'R':'L'
    const leg=joint('Thigh.'+side,hips,legX*s,0)
    const knee=joint('Calf.'+side,leg,legX*s,-thigh)
    const shoe=joint('Foot.'+side,knee,legX*s,-thigh-shin)
    trousers(t,s,hips,leg,knee,shoe)
    const arm=joint('UpperArm.'+side,chest,shoulder*s,shoulderY)
    const elbow=joint('Forearm.'+side,arm,shoulder*s,shoulderY-upper)
    const hand=joint('Hand.'+side,elbow,shoulder*s,shoulderY-upper-lower)
    sleeve(t,s,arm,elbow,hand)
    return {leg,knee,shoe,arm,elbow,hand,s}
  })
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide,bumpMap:textile(),bumpScale:.0016})
  const body=new T.SkinnedMesh(t.geometry(),mat)
  body.name='Canyon · procedural bind'
  root.add(body)
  root.updateMatrixWorld(true)
  body.bind(new T.Skeleton(bones))
  body.frustumCulled=false
  root.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}})
  // Convert absolute IK goals into the local frame of each parent.
  function set(id,rot,pos) {
    const b=bones[id],par=b.parent
    b.worldQ.copy(rot)
    if(par.isBone){
      const inv=par.worldQ.clone().invert()
      if(pos)b.position.copy(pos).sub(par.worldP).applyQuaternion(inv)
      b.quaternion.copy(inv).multiply(rot)
      b.worldP.copy(b.position).applyQuaternion(par.worldQ).add(par.worldP)
    } else {
      b.position.copy(pos); b.quaternion.copy(rot)
      b.worldP.copy(pos)
    }
  }
  function orient(a,b,angle) {
    const y=a.clone().sub(b).normalize()
    const z=right(angle).cross(y).normalize()
    const x=y.clone().cross(z).normalize()
    return new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
  }
  function update(w) {
    const idle=1-w.moving
    const lean=-.037-w.run*.195-w.pitch*.81
    const roll=-w.bank-.48*w.sway
    const breath=sin(w.time*2.42)*idle
    set(hips,w.hipRotation,w.pelvis)
    set(spine,turn(w.yaw).multiply(angles(lean*.64,0,roll*.54)))
    const q=turn(w.torso+.117*w.stride).multiply(angles(lean+.012*breath,0,roll))
    set(chest,q)
    set(neck,turn(w.gaze).multiply(angles(lean*.43,0,roll*.42)))
    set(head,turn(w.gaze+.032*sin(w.time*1.31)*idle).multiply(angles(.035+lean*.16+.014*breath,0,roll*.16)))
    for(let i=0;i<2;i++) {
      const f=w.feet[i],l=limbs[i],s=l.s
      const a=w.yaw+wrap(f.a-w.yaw)*.36
      set(l.leg,orient(f.hip,f.knee,a),f.hip)
      set(l.knee,orient(f.knee,f.ankle,a),f.knee)
      set(l.shoe,f.rotation,f.ankle)
      const swing=-s*w.stride*(.34+.36*w.run)
      const flex=.235+.17*w.moving+1.06*w.run
      const qa=q.clone().multiply(angles(swing-.117-.035*w.moving+.246*w.run+.019*breath,
        s*(.052+.19*w.run),s*(.135+w.run*.092)))
      const qe=qa.clone().multiply(angles(flex+.15*swing,s*.074,-s*.06))
      set(l.arm,qa)
      set(l.elbow,qe)
      set(l.hand,qe.clone().multiply(angles(-.093*swing,-s*.09,-s*.052)))
    }
    root.updateMatrixWorld(true)
  }
  return {root,body,bones,update}
}
