import * as THREE from 'three'

// 바위틈 잡초. Origin at the crown in the cleft. Ground plane y=0, metres.
export const view = [0.31, 0.44, 1]
export function createProp() {
  const plant = new THREE.Group()
  plant.name = 'Ribwort in a shale cleft'
  let seed = 71231
  const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296
  const V = (x,y,z) => new THREE.Vector3(x,y,z)
  const C = c => new THREE.Color(c)
  const { PI, sin, cos, pow } = Math
  const up = V(0,1,0), rad = a => V(cos(a),0,sin(a))
  function part(name, leaf=false) {
    const xyz=[],rgb=[],uv=[],ix=[]
    const geo = new THREE.BufferGeometry()
    const mat = new THREE.MeshStandardMaterial({vertexColors:true, roughness:leaf?.72:.94,
      side:leaf?THREE.DoubleSide:THREE.FrontSide})
    mat.name = name
    const mesh = new THREE.Mesh(geo,mat)
    mesh.name = name
    plant.add(mesh)
    function put(p,c,u=p.x,v=p.y+p.z) {
      xyz.push(...p.toArray());rgb.push(...c.toArray());uv.push(u,v)
      return xyz.length/3-1
    }
    function face(a,b,c,col,k=1) {
      ix.push(put(a,col),put(b,col),put(c,col.clone().multiplyScalar(k)))
    }
    function finish() {
      geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
      geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
      geo.setIndex(ix);geo.computeVertexNormals()
    }
    return {put,ix,face,finish}
  }
  const stones = part('Banded grey shale and chartreuse lichen')
  const leaves = part('Folded ribwort leaves and meadow grasses',true)
  const heads = part('Russet spathes and cream anthers')
  function rock(x,z,w,d,h,tone,tilt,major=true) {
    const rim = major ? [[-1,-.48],[-.68,-.97],[.53,-1],[1,-.58],[1,.47],[.57,.91],[-.68,1],[-1,.62]]
                      : [[-1,0],[-.28,-1],[.9,-.7],[.9,.4],[-.48,1]]
    const n = rim.length
    const pts = rim.map(([u,v]) => [u*(.83+.17*rand()),v*(.86+.14*rand()),rand()])
    const layers = (major?[[.82,0],[1,.20],[.94,.76],[.79,.91],[.56,.99]]:[[.86,0],[1,.52],[.53,.94]])
      .map(([r,y])=>pts.map(([u,v,k])=>{
        const rr = r*(.94+.06*rand())
        return V(x+w*(u*rr+.13*y*tilt),h*y*(1+tilt*u*.16+.14*v+.12*(k-.5)),z+d*(v*rr+.07*y))
      }))
    const shade = C(tone)
    for (let i=0;i<n;i++) {
      const j=(i+1)%n
      for (let k=1;k<layers.length;k++) {
        const a=layers[k-1][i], b=layers[k][i], c=layers[k][j], e=layers[k-1][j]
        const col=shade.clone().multiplyScalar((major?[0,.44,.79,.91,1.06][k]:.81)*(.9+.16*rand()))
        stones.face(a,b,c,col,1.09); stones.face(a,c,e,col,.89)
      }
      const a=layers.at(-1)[i], b=layers.at(-1)[j], c=V(x+w*.14*tilt,h,z)
      stones.face(b,a,c,shade.clone().multiplyScalar(1.05+.08*rand()))
      stones.face(layers[0][i],layers[0][j],V(x,0,z),shade.clone().multiplyScalar(.45))
      if (major && rand()<.43) {
        const p=c.clone().lerp(a,.3).lerp(b,.39).addScaledVector(up,.00042)
        const u=b.clone().sub(a), v=c.clone().sub(a)
        const s=C(rand()<.5?'#b3b563':'#939653')
        for (let m=0;m<3;m++) {
          const spot=p.clone().addScaledVector(v,(m-1)*.145).addScaledVector(u,rand()*.12)
          const size=rand()*.12+.055
          const ring=Array.from({length:6},(_,l)=>spot.clone().addScaledVector(v,sin(l*PI/3)*size).addScaledVector(u,cos(l*PI/3)*size*(.67+rand()*.35)))
          for(let l=0;l<6;l++)stones.face(spot,ring[(l+1)%6],ring[l],s)
        }
      }
    }
  }
  rock(-.12,-.049,.099,.093,.106,'#74777b',-.76)
  rock(.077,-.088,.083,.055,.066,'#8d887d',.55)
  rock(.149,.061,.073,.055,.069,'#798085',.45)
  rock(-.079,.103,.066,.04,.038,'#9c9889',.96)
  rock(.022,.102,.039,.026,.023,'#777a76',-.5,false)
  rock(.004,.012,.197,.105,.034,'#493625',.1,false)
  for(const [x,z,r] of [[-.177,.09,.029],[-.145,.132,.012],[-.129,.149,.008],[.183,-.04,.036],[.078,.119,.025],[.106,.121,.012],[-.21,.047,.019],[.035,.135,.011],[.06,.137,.007],[.174,.114,.01],[.223,.035,.013]]){
    rock(x,z,r,r*.8,r*.96,['#999186','#6a7073','#b0a080'][Math.floor(3*rand())],.2,false)
  }

  function blade(root,a,l,lean,bend,w,green,grass=false) {
    const dir=rad(a), side=rad(a+PI/2), sway=(rand()-.5)*.4, curl=(rand()-.5)*1.6
    const n=grass?6:10,cols=grass?[-1,0,1]:[-1,-.13,0,.13,1]
    const start=leaves.put, dark=C('#584421'), tip=C(grass?'#c8ac5a':'#9abc44')
    const origin=root.clone().addScaledVector(dir,.014*rand())
    let last
    for(let i=0;i<=n;i++){
      const t=i/n
      const p=origin.clone().addScaledVector(dir,l*(lean*t*(.24+.76*t)+.28*bend*t*t))
        .addScaledVector(up,l*(t*(1+.38*bend)-1.21*bend*t*t)).addScaledVector(side,l*sway*t*t)
      const width=w*(grass?1-t*.93:.06+pow(sin(PI*t),.81)*(.48+.93*t))
      const across=side.clone().multiplyScalar(cos(t*curl)).addScaledVector(up,sin(t*curl))
      const hue=dark.clone().lerp(green,Math.min(1,t*2+.08)).lerp(tip,t*t*.72)
      const row=cols.map((u,j)=>{
        const edge=Math.abs(u)===1
        const q=p.clone().addScaledVector(across,width*u*(edge?.91+.16*rand():1))
        const fold=width*(edge?.19+.25*sin(t*9+u):u===0?.097:0)
        q.addScaledVector(up,fold).addScaledVector(dir,-fold*.65)
        if(edge&&!grass) q.addScaledVector(dir,width*.1*(i%2))
        const color=hue.clone().multiplyScalar(u<0?.89:1.06)
        if(u===0)color.lerp(tip,grass?.10:.29)
        return start(q,color,(u+1)/2,t)
      })
      if(last)for(let j=1;j<row.length;j++)leaves.ix.push(last[j-1],last[j],row[j],last[j-1],row[j],row[j-1])
      last=row
    }
  }
  function sprout(root,l,count) {
    for(let i=0;i<count;i++){
      const outer=i/count
      blade(root,i*2.4+rand()*.39,l*(.82+rand()*.32),.09+outer*.67,.14+outer*.67,
        l*(.065+.044*rand()),C(['#619020','#39723b','#568326','#739d29'][i%4]))
    }
    for(let i=0;i<count;i++){
      const age=i%5===0
      blade(root,i*2.4-.5,l*(age?.8:.77+rand()*.61),.06+.47*rand(),age?.68:.05+.65*rand(),
        l*(.014+.012*rand()),C(age?'#c48339':i%2?'#a1b332':'#709336'),true)
    }
  }
  const center=V(.009,.025,.012)
  sprout(center,.209,16)
  sprout(V(-.144,.018,.058),.135,8)
  sprout(V(.135,.018,-.012),.146,7)
  sprout(V(.052,.01,.094),.078,5)
  function spike(root,h,dx,dz,diam) {
    const curve = t=>root.clone().add(V(dx*(.46*t+.54*t*t),h*t,dz*t))
    const norm=curve(1).sub(curve(.95)).normalize()
    const axis=V(1,0,0).cross(norm).normalize(),side=norm.clone().cross(axis)
    const offset=a=>axis.clone().multiplyScalar(cos(a)).addScaledVector(side,sin(a))
    const end=curve(1)
    let last
    const layers=[[0,1.6,'#63481e'],[.25,1.47,'#8e9c32'],[.5,1.24,'#96ae38'],[.75,1.16,'#bdb444'],[1,1.1,'#c5c459'],
      [1.002,3.3,'#79542b'],[1.007,4,'#9c6b30'],[1.021,5.2,'#9b6e31'],[1.028,4.5,'#c9a343'],[1.037,3.1,'#b48f40'],[1.04,.6,'#ebc461']]
    for(let k=0;k<layers.length;k++) {
      const [t,r,col]=layers[k],p=t<=1?curve(t):end.clone().addScaledVector(norm,(t-1)*diam)
      const row=Array.from({length:7},(_,i)=>heads.put(p.clone().addScaledVector(offset(i*2*PI/7+.27*(k%2)),diam*r*.001),
        C(col).multiplyScalar(.76+.39*rand()),i/7,t))
      if(last)for(let i=0;i<7;i++) {
        let j=(i+1)%7
        heads.ix.push(last[i],last[j],row[i],last[j],row[j],row[i])
      }
      last=row
    }
    for(let i=0;i<16;i++){
      const a=i*2.4
      const body=end.clone().addScaledVector(norm,diam*(.009+i*.00098)).addScaledVector(offset(a),diam*.004)
      const tip=body.clone().addScaledVector(offset(a),diam*(.003+rand()*.002)).addScaledVector(norm,diam*.0018)
      const b=body.clone().addScaledVector(offset(a+PI/2),diam*.0019), c=body.clone().addScaledVector(norm,diam*.0038)
      const shade=C(i%3?'#f9e390':'#fff3ce')
      heads.face(body,b,tip,shade);heads.face(b,c,tip,shade);heads.face(c,body,tip,shade)
    }
  }
  spike(center,.285,.036,-.021,1.03)
  spike(center,.226,-.067,.014,.96)
  spike(center,.198,.095,.026,.87)
  spike(V(-.144,.018,.058),.162,-.022,.019,.75)
  rock(-.058,.033,.067,.046,.063,'#817d72',-.53)
  rock(.082,.061,.039,.033,.052,'#908d7d',.82)
  rock(-.153,.051,.038,.045,.02,'#64523e',.45,false)
  rock(.04,.084,.046,.038,.019,'#67533d',.5,false)
  rock(-.009,.074,.028,.023,.04,'#9b9077',.3,false)
  for(let i=0;i<15;i++) {
    const a=i*2.399
    blade(center,a,.065+.038*rand(),.69+.35*rand(),.66+rand()*.09,.004,
      C(i%3?'#9aab33':'#c08031'),true)
  }
  for(const part of [stones,leaves,heads])part.finish()
  return plant
}
