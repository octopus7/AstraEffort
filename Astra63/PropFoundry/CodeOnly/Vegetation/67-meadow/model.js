import * as THREE from 'three'

// 길가 눌린 풀. Root line follows X, the path is on the +Z side.
// Lay neighbours about 0.74 m apart, with a little overlap at the ends.
export const view = [.32,.55,1]

export function createProp(){
  const group = new THREE.Group()
  group.name = '길가 눌린 풀'
  let seed = 0x590f67
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const R=(a,b)=>a+(b-a)*rng()
  const V=(x,y,z)=>new THREE.Vector3(x,y,z)
  const C=(c)=>new THREE.Color(c)
  const {sin,cos,PI}=Math
  const pos=[], col=[], uv=[], ids=[]
  function point(p,c,u,v){
    pos.push(...p.toArray());col.push(...c.toArray());uv.push(u,v)
    return pos.length/3-1
  }
  function quad(a,b,c,d){ids.push(a,b,c,a,c,d)}

  // Each blade is folded into a shallow V. Pressed blades kneel sharply at
  // the collar, then follow the ground before lifting at the very tip.
  const greens=[
    [0x315f38,0x629b3b,0xbacd56],
    [0x2a5837,0x498842,0x93bf50],
    [0x3c6328,0x84a531,0xd7d952],
    [0x435e22,0x94a83e,0xe7cf62],
    [0x645125,0xb49d46,0xffdc7a],
    [0x785729,0xc2a056,0xffe392],
    [0x215647,0x468956,0x93c35a]
  ]
  function blade(x,z,dir,length,width,standing,tint,broad=false){
    const [a,b,c]=greens[tint].map(C)
    const d=V(cos(dir),0,sin(dir)), side=V(-d.z,0,d.x)
    const drift=R(-.24,.24),rise=R(.075,.16),lean=R(.27,.95)
    const fold=R(-.47,.47), twist=R(-.83,.83),curl=R(.02,.18)
    const dry=rng()<.18, value=R(.63,.94), shoulder=R(.75,1.4)
    const shape=broad?[.12,.38,.95,1,.64]:[.34,.81,1,.84,.46]
    const stops=broad?[0,.19,.42,.65,.84,1]:[0,.137,.31,.6,.82,1]
    let last
    for(let j=0;j<stops.length;j++){
      const t=stops[j]
      const p=V(x,0,z)
      const stride=(1-standing)*t*(.62+.38*Math.min(1,3*t))+standing*lean*t**1.6
      p.addScaledVector(d,length*stride)
      p.addScaledVector(side,length*drift*t*t)
      p.x -= length*standing*.215*t*t
      p.y = length*(standing*(1.37*t-.61*shoulder*t**3) +
        (1-standing)*(rise*Math.min(t*7,1)*(.72+.42*cos(PI*t))+.028*sin(t*PI*2)+curl*t**5))
      const shade=t<.4?a.clone().lerp(b,t/.4):b.clone().lerp(c,(t-.4)/.6)
      if(standing<.22 && j===1)shade.lerp(C(0xcaba63),.37)
      if(dry && t>.81)shade.lerp(C(0xe2b773),.59)
      shade.multiplyScalar(value)
      if(j===5){
        const n=point(p,shade,.5,t)
        ids.push(last,last+1,n,last+1,last+2,n)
        break
      }
      const bank=fold+twist*t, r=.5*width*shape[j]
      const across=side.clone().multiplyScalar(cos(bank)).add(V(0,sin(bank),0)).multiplyScalar(r)
      const left=p.clone().sub(across), right=p.clone().add(across)
      left.y=Math.max(0,left.y);right.y=Math.max(0,right.y)
      const idx=point(left,shade.clone().multiplyScalar(.8),0,t)
      p.y+=r*(broad?.3:.41)
      point(p,shade.clone().multiplyScalar(1.14),.5,t)
      point(right,shade.clone().multiplyScalar(.95),1,t)
      if(j)for(let k=0;k<2;k++)quad(last+k,last+k+1,idx+k+1,idx+k)
      last=idx
    }
  }
  // Short unbroken grass behind the wheel line, progressively more horizontal
  // towards the road. A few bleached ribbons are interlaced with the fresh ones.
  for(let row=0;row<4;row++){
    const count=[8,10,10,7][row]
    for(let i=0;i<count;i++){
      const q=(i+.5)/count, x=(q-.5)*.91 +R(-.023,.023)+.05*row
      const z=-.192+row*.085+R(-.023,.023)+.045*sin(q*PI*2)
      const scale=(.78+.22*sin(q*PI))*R(.82,1.14)
      const run=PI-R(.03,.71)
      const upright=[.92,.63,.13,.025][row]
      for(let k=0;k<6;k++){
        const h=Math.max(.01,Math.min(1,upright+R(-.21,.17)))
        const dir=row<2?run+R(-2.56,2.56):run+R(-.64,.51)
        let tint=(rng()<[.04,.1,.26,.37][row]?4+Math.floor(rng()*2):Math.floor(R(0,row<2?3:4)))
        blade(x+R(-.018,.018),z+R(-.018,.018),dir,
          scale*R(.145,.31)*(row>=2?1.15:.93),R(.015,.036),h,tint)
      }
    }
  }
  for(const [x,z] of [[.34,.02],[-.24,-.036],[.07,-.003],[.445,.076]]){
    for(let k=0;k<5;k++)
      blade(x,z,2.4+k*.87,R(.087,.169),R(.034,.059),R(.13,.38),6,true)
  }

  // Nodding foxtails with knuckled, two-tone spikelets.
  function seedHead(x,z,h,dx,dz){
    const at=t=>V(x+dx*t**1.71,h*(1.25*t-.34*t*t),z+dz*t*t)
    const base=at(1), axis=base.clone().sub(at(.93)).normalize()
    const u=V(0,0,1).cross(axis).normalize(),v=axis.clone().cross(u)
    let prev
    function ring(p,r,c,n,phase,t){
      const begin=pos.length/3
      for(let i=0;i<n;i++){
        const a=2*PI*i/n+phase
        point(p.clone().addScaledVector(u,r*cos(a)).addScaledVector(v,r*sin(a)),
          C(c).multiplyScalar(i%2?.84:1.07),i/n,t)
      }
      if(prev!==undefined)for(let i=0;i<n;i++){
        let j=(i+1)%n;quad(prev+i,prev+j,begin+j,begin+i)
      }
      prev=begin
    }
    for(let i=0;i<5;i++)ring(at(i/4),.0029-.00028*i,i<2?0x779437:0xb5b754,4,0,i/4)
    prev=undefined
    const len=R(.065,.093)
    for(let j=0;j<=7;j++){
      const t=j/7
      ring(base.clone().addScaledVector(axis,len*t),
        .00018+(.0101-.0027*t)*sin(PI*t)**.65*(j%2?1:.77),
        [0x8e8b30,0xc5a640,0xd3b654,0xfbd777,0xe4b954,0xffdf83,0xffea9b,0xffedbf][j],6,j*.32,t)
    }
  }
  seedHead(.31,-.215,.286,-.09,.044)
  seedHead(.277,-.217,.256,-.168,.02)
  seedHead(-.29,-.149,.22,-.148,.04)
  seedHead(-.146,-.16,.255,-.119,-.027)
  seedHead(.15,.04,.091,-.263,.132)
  const g=new THREE.BufferGeometry()
  for(const [attr,data,n] of [['position',pos,3],['color',col,3],['uv',uv,2]])
    g.setAttribute(attr,new THREE.Float32BufferAttribute(data,n))
  g.setIndex(ids);g.computeVertexNormals()
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide})
  mat.name='Creased meadow grass and ripe foxtails'
  const meadow=new THREE.Mesh(g,mat)
  group.add(meadow)
  return group
}
