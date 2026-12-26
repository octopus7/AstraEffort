import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const { PI, cos, sin } = Math
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1], signs=[-1,1]
const vector = p => new THREE.Vector3(...p)
const finish = (name,color,roughness=.54,metalness=.12) =>
  new THREE.MeshStandardMaterial({name,color,roughness,metalness})

// Work in the local space of one functional part. Keep an indexed batch per finish.
function workshop(name) {
  const root = new THREE.Group()
  root.name=name
  const batches=new Map()
  const frame=new THREE.Matrix4()
  function pose(y=0,z=0,a=0){frame.makeRotationX(a).setPosition(0,y,z)}
  function add(m,g,p,q) {
    if(q) g.applyQuaternion(q.isQuaternion?q:new THREE.Quaternion().setFromEuler(new THREE.Euler(...q)))
    if(p) g.translate(...p)
    g.applyMatrix4(frame)
    const {position,normal,uv}=g.attributes
    if(!batches.has(m)) batches.set(m,{positions:[],normals:[],coords:[],indices:[],colors:[]})
    const {positions,normals,coords,indices}=batches.get(m)
    const base=positions.length/3
    for(let i=0;i<position.count;i++) {
      positions.push(position.getX(i),position.getY(i),position.getZ(i))
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i))
      coords.push(uv.getX(i),uv.getY(i))
      if(m.vertexColors){ const c=g.attributes.color; batches.get(m).colors.push(c.getX(i),c.getY(i),c.getZ(i)) }
    }
    if(g.index) for(const index of g.index.array) indices.push(base+index)
    else for(let i=0;i<position.count;i++) indices.push(base+i)
    g.dispose()
  }
  function assemble() {
    for(const [m,{positions,normals,coords,indices,colors}] of batches) {
      const g=new THREE.BufferGeometry()
      g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
      g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3))
      g.setAttribute('uv',new THREE.Float32BufferAttribute(coords,2))
      if(colors.length) g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
      g.setIndex(indices)
      const mesh=new THREE.Mesh(g,m)
      mesh.name=m.name
      root.add(mesh)
    }
    return root
  }
  function box(m,p,size,edge=0,q) {
    const g=edge?new RoundedBoxGeometry(...size,1,edge):new THREE.BoxGeometry(...size)
    add(m,g,p,q)
  }
  function hub(m,p,r,h,axis=Y,n=12,top=r) {
    const q = new THREE.Quaternion().setFromUnitVectors(vector(Y),vector(axis).normalize())
    add(m,new THREE.CylinderGeometry(top,r,h,n),p,q)
  }
  function bar(m,a,b,r,n=7,top=r) {
    const p=vector(a),d=vector(b).sub(p)
    hub(m,p.addScaledVector(d,.5).toArray(),r,d.length(),d.toArray(),n,top)
  }
  function profile(m,vertices,depth,at,rotation) {
    const shape=new THREE.Shape(vertices.map(v=>new THREE.Vector2(...v)))
    const g=new THREE.ExtrudeGeometry(shape,{bevelEnabled:false,depth})
    g.translate(0,0,-depth*.5)
    add(m,g,at,rotation)
  }
  return {assemble,box,hub,bar,profile,add,pose}
}

export const view=[.59,.295,1]
const mechanisms=new WeakMap()

// The upper hooks stay fast. Release the keeper and the rolled lower run drops
// below the sill. The joint is the centre line of the first captive rung.
export function setState(root,active) {
  const mechanism=mechanisms.get(root)
  if(!mechanism) return
  const {joint,stored,lowered}=mechanism
  const next=active?lowered:stored
  if(next.parent!==joint){
    joint.remove(active?stored:lowered)
    joint.add(next)
  }
  root.userData.extended=!!active
}

export function createProp() {
  const root=new THREE.Group()
  root.name='Dockside roll-up rope ladder'
  const hemp=finish('Hemp with golden spun strands',0xd9ac69,.82,0)
  hemp.vertexColors=true
  const cord=finish('Tarred whipping',0x5c402d,.83,0)
  const twine=finish('Flax binding',0xbf8a4d,.77,0)
  const pitch=finish('Darkened knot ends',0x412e23,.8,0)
  const oak=[0xb77039,0xcb8847,0xc47c3c,0xba733c].map((c,i)=>finish('Sun worn oak '+(i+1),c,.64,0))
  const grain=finish('Dark open grain',0x8e552b,.8,0)
  const edge=finish('Sand scuffed oak headers',0xe4a75d,.67,0)
  const red=finish('Oxide dipped rung ends',0xa03f2a,.57,.07)
  const teal=finish('Oilcloth keeper strap',0x1f625d,.67,.06)
  const welt=finish('Verdigris seam',0x47867a,.64,.08)
  const metal=finish('Forged lifting hooks',0x465961,.38,.59)
  const cast=finish('Burnished iron at bends',0x758788,.37,.64)
  const brass=finish('Salt worn brass',0xc38a42,.4,.63)
  const glint=finish('High polished pin heads',0xf6ca7c,.3,.67)
  const R=.23, spacing=.29, jointHeight=.301, xRope=.293

  // A continuous three-lobed cross section follows the transported normal.
  // The helical surface shares its seam normals. V repeats once per lay.
  function hawser(build,points,r=.022){
    const curve=new THREE.CatmullRomCurve3(points.map(vector))
    const length=curve.getLength(), pitch=.137*(r/.022)
    const count=Math.ceil(length/pitch*11), sides=12
    const {normals,binormals}=curve.computeFrenetFrames(count,false)
    const pos=[],uv=[],rgb=[],idx=[]
    for(let i=0;i<=count;i++){
      const u=i/count,t=length*u/pitch,mid=curve.getPointAt(u)
      for(let j=0;j<=sides;j++){
        const f=j/sides,a=2*PI*(f+t)
        const dip=j%4===0
        const width=r*(dip?.803:j%4===2?1:.97)
        const v=mid.clone().addScaledVector(normals[i],width*cos(a)).addScaledVector(binormals[i],width*sin(a))
        pos.push(v.x,v.y,v.z)
        uv.push(f,t)
        const tone=dip?.485:j%4===1?.86:j%4===2?1:.93
        rgb.push(tone,tone,tone*.98)
        if(i<count && j<sides){
          const b=i*(sides+1)+j,c=b+sides+1
          idx.push(b,b+1,c+1,b,c+1,c)
        }
      }
    }
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
    g.setIndex(idx)
    g.computeVertexNormals()
    const n=g.attributes.normal
    for(let i=0;i<=count;i++){
      const a=i*(sides+1),b=a+sides
      const v=new THREE.Vector3().fromBufferAttribute(n,a).add(new THREE.Vector3().fromBufferAttribute(n,b)).normalize()
      n.setXYZ(a,v.x,v.y,v.z)
      n.setXYZ(b,v.x,v.y,v.z)
    }
    build.add(hemp,g)
  }
  function tube(builder,m,path,r,n=10,s=7,closed=false) {
    const curve=new THREE.CatmullRomCurve3(path.map(vector),closed)
    builder.add(m,new THREE.TubeGeometry(curve,n,r,s,closed))
  }
  // Every stave has two bored rope positions, painted tips and broad tread.
  function stave(builder,y,z,a,i){
    const {box,pose,bar,hub,profile}=builder
    pose(y,z,a)
    const half=i===3?.438:.391
    const main=oak[i%oak.length]
    box(main,[0,0,0],[2*half,.066,.116],.012)
    for(const s of signs){
      const x=s*xRope
      box(i===3?teal:red,[s*(half-.03),0,0],[.062,.068,.118],.008)
      box(edge,[s*(half-.073),0,0],[.01,.067,.117])
      hub(brass,[s*(half-.034),0,.06],.011,.006,Z,8)
      hub(brass,[s*(half-.034),0,-.06],.011,.006,Z,8)
      // Tight tapered knot under each tread and a smaller seizing above.
      hub(cord,[x,-.054,0],.025,.047,Y,10,.037)
      hub(twine,[x,-.041,0],.038,.011,Y,10)
      hub(twine,[x,-.057,0],.035,.012,Y,10)
      bar(pitch,[x-s*.013,-.078,.018],[x+s*.023,-.031,.029],.009,6)
      hub(pitch,[x,.042,0],.032,.023,Y,10,.026)
      hub(twine,[x,.048,0],.029,.008,Y,10)
      // Narrow grooves and broken grain are carried around both faces.
      box(grain,[0,.033,s*.018],[.456,.002,.005])
      const px=.117*sin(1.9*i+s),v=.014*cos(i+.21*s)
      profile(grain,[[px-.086,v-.003],[px-.039,v+.001],[px+.119,v+.004],[px+.047,v]],.001,[0,0,s*.0585])
      box(edge,[.056*cos(i+s),.02,s*.0585],[.293+.039*sin(i),.003,.001])
    }
    pose()
  }

  const fixed=workshop('Standing section and forged suspension hooks')
  for(let i=0;i<4;i++) stave(fixed,jointHeight+(4-i)*spacing,0,0,i)
  for(const s of signs){
    const x=s*xRope
    hawser(fixed,[[x,jointHeight,0],[x,.834,0],[x,1.393,0],[x,1.587,0],
      [x,1.637,.034],[x,1.678,.031],[x,1.693,-.003],[x,1.672,-.037],[x,1.619,-.033],[x,1.528,-.029]])
    // Splice, hook eye and swivel.
    fixed.hub(cord,[x,1.571,-.012],.038,.074,Y,12)
    for(let j=0;j<5;j++) fixed.hub(j===2?teal:twine,[x,1.542+j*.014,-.012],.039,.011,Y,12)
    fixed.add(metal,new THREE.TorusGeometry(.056,.017,7,17),[x,1.714,0])
    fixed.hub(brass,[x,1.788,0],.031,.053,Y,12)
    fixed.hub(glint,[x,1.805,0],.034,.012,Y,12)
    const shank=[[x,1.79,0],[x,1.847,0],[x+.006,1.927,-.013],
      [x+.021,1.982,-.065],[x+.052,1.994,-.125],
      [x+.078,1.958,-.189],[x+.085,1.899,-.191]]
    tube(fixed,metal,shank,.025,19,9)
    fixed.bar(cast,shank.at(-1),[x+.076,1.853,-.171],.025,9,.012)
    fixed.hub(cast,[x,1.841,0],.026,.024,Y,12)
    // A burnished rubbed patch along the crook.
    tube(fixed,cast,[[x+.009,1.93,.006],[x+.021,1.989,-.045],
      [x+.051,2.012,-.12],[x+.082,1.975,-.172]],.005,9,5)
  }
  root.add(fixed.assemble())

  // Five staves roll around the last one. The hemp takes the same path as
  // the staves, keeping the visible knots in the correct places on release.
  const rolled=workshop('Secured coil with central keeper')
  const points=[]
  for(let i=0;i<5;i++){
    const a=2*PI*i/5, y=-R*sin(a),z=R*(1-cos(a))
    stave(rolled,y,z,-a,i+4)
    points.push([y,z])
  }
  stave(rolled,0,R,-PI/2,9)
  for(const s of signs){
    const x=xRope*s
    hawser(rolled,[...points,[.143,.069],[0,R],[-.063,R+.085]].map(([y,z])=>[x,y,z]))
    rolled.bar(cord,[x,-.041,R+.059],[x,-.079,R+.103],.025,9,.012)
  }
  // The leather-bound keeper is drawn around the whole bundle.
  function keeper(m,x,w,r){
    const g=new THREE.LatheGeometry([[r-.009,-w/2],[r,-w/2],[r,w/2],
      [r-.009,w/2],[r-.009,-w/2]].map(a=>new THREE.Vector2(...a)),32)
    g.rotateZ(-PI/2)
    rolled.add(m,g,[x,0,R])
  }
  keeper(teal,0,.083,.3)
  for(const s of signs) keeper(welt,.033*s,.004,.301)
  rolled.box(brass,[0,.026,R+.297],[.108,.083,.019],.008)
  rolled.box(pitch,[0,.027,R+.31],[.075,.051,.01],.004)
  rolled.box(teal,[0,.006,R+.318],[.06,.094,.011],.005)
  rolled.hub(glint,[0,.028,R+.327],.012,.009,Z,10)
  rolled.hub(brass,[0,-.021,R+.327],.007,.009,Z,8)

  const deployed=workshop('Released lower ladder')
  for(let i=0;i<6;i++) stave(deployed,-i*spacing,0,0,i+4)
  for(const s of signs){
    const x=s*xRope,bottom=-5*spacing
    hawser(deployed,[[x,0,0],[x,-.57,0],[x,-1.145,0],[x,bottom,0],
      [x,bottom-.098,0],[x+s*.018,bottom-.155,.013]])
    deployed.hub(cord,[x,bottom-.102,0],.024,.027,Y,10)
    deployed.bar(twine,[x+s*.006,bottom-.138,.009],[x+s*.024,bottom-.174,.017],.024,10,.014)
  }
  const joint=new THREE.Group()
  joint.name='Roll axis at the fifth rung'
  joint.position.y=jointHeight
  root.add(joint)
  mechanisms.set(root,{joint,stored:rolled.assemble(),lowered:deployed.assemble()})
  setState(root,false)
  return root
}
