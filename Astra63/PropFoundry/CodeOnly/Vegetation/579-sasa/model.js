import * as THREE from 'three'

// 조릿대 군락 | Korean dwarf bamboo. The rhizome runs below the root plane.
export const view = [.43, .51, 1]

export function createProp(){
  const plant = new THREE.Group()
  plant.name = '조릿대 군락'
  let seed=0x5795aba
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const R=(a,b)=>a+(b-a)*rng()
  const {sin,cos,PI}=Math, tau=2*PI
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z)
  const C=(c,k=1)=>new THREE.Color(c).multiplyScalar(k)
  const radial=a=>V(sin(a),0,cos(a))
  const Y=V(0,1,0)

  function material(name,roughness){
    const p=[],uv=[],color=[],wind=[],idx=[]
    function add(point,c,u,v,w){
      p.push(point.x,point.y,point.z);color.push(c.r,c.g,c.b);uv.push(u,v)
      wind.push(Math.min(1,Math.max(0,w)))
      return wind.length-1
    }
    function tri(a,b,c){idx.push(a,b,c)}
    function quad(a,b,c,d){idx.push(a,b,c,a,c,d)}
    function finish(){
      const g=new THREE.BufferGeometry()
      for(const [key,data,n] of [['position',p,3],['uv',uv,2],['color',color,3],['windWeight',wind,1]]){
        g.setAttribute(key,new THREE.Float32BufferAttribute(data,n))
      }
      g.setIndex(idx);g.computeVertexNormals()
      const m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness})
      m.name=name
      const mesh=new THREE.Mesh(g,m);mesh.name=name
      plant.add(mesh)
    }
    return {add,tri,quad,finish}
  }
  const cane=material('Dwarf bamboo culms and papery sheaths',.77)
  const green=material('Glossy sasa foliage with parallel veins',.62)

  // A slightly oval section, with a sunward stripe along its length.
  function stem(at,wind,rows,n){
    let prev
    for(let k=0;k<rows.length;k++){
      const [t,r,c]=rows[k],p=at(t)
      const d=at(t+.001).sub(at(t-.001)).normalize()
      const u=d.clone().cross(V(1,0,.13)).normalize()
      const v=d.clone().cross(u)
      let start
      for(let j=0;j<n;j++){
        const a=tau*j/n
        const pt=p.clone().addScaledVector(u,r*cos(a)).addScaledVector(v,r*.966*sin(a))
        pt.y=Math.max(0,pt.y)
        const id=cane.add(pt,C(c,.91+.19*sin(a+1)+.055*cos(3*a)),j/n,t,wind(t))
        if(!j)start=id
      }
      if(k)for(let j=0;j<n;j++){
        const next=(j+1)%n
        cane.quad(prev+j,prev+next,start+next,start+j)
      }
      if(!k||k===rows.length-1){
        const center=cane.add(p,C(c),.5,.5,wind(t))
        for(let j=0;j<n;j++){
          const next=(j+1)%n
          if(k)cane.tri(center,start+j,start+next)
          else cane.tri(center,start+next,start+j)
        }
      }
      prev=start
    }
  }

  // A clasping lower sheath peels away at the tip. The same folded form,
  // overlapping in two ranks, makes the pointed scales on emerging shoots.
  function sheath(at,wind,t0,dt,angle,r,flare,fresh=false){
    const palette=fresh?[0x795332,0x987232,0xb19539,0xcdb056,0xb8ce65]:
      [0x835537,0xa46b37,0xc1934a,0xdab76e,0xf3ce80]
    let last
    const stops=[0,.34,.66,.865,1]
    for(let k=0;k<5;k++){
      const t=stops[k],h=t0+dt*t
      const base=at(h)
      const halfAngle=[1.92,1.4,.86,.36,.015][k]
      const radius=r*(1.13-.32*t)+flare*t*t
      const c=C(palette[k])
      let start
      for(let j=0;j<3;j++){
        const dir=radial(angle+halfAngle*(j-1)+.174*t)
        const p=base.clone().addScaledVector(dir,radius*(j===1?1.22:1))
        const id=cane.add(p,c.clone().multiplyScalar(j===1?1.12:.76),j/2,t,
          wind(h)+.096*t*t)
        if(!j)start=id
      }
      if(k)for(let j=0;j<2;j++)cane.quad(last+j,last+j+1,start+j+1,start+j)
      last=start
    }
  }

  // Mature evergreen blades, spring flush, and a few overwintered tips.
  const colors=[
    [0x1d5339,0x237346,0x649843],
    [0x285b31,0x3e8735,0x89b54b],
    [0x285f43,0x308350,0x73b762],
    [0x3c722b,0x6fa332,0xb5cc4a],
    [0x4d7929,0x89b437,0xdfdf64],
    [0x315b31,0x507f35,0xc0a74c]
  ]
  const stations=[0,.069,.162,.31,.516,.699,.841,.937,1]
  const widths=[.078,.101,.611,.961,1,.818,.518,.216,0]
  // A broad base with a short petiole, an off-centre glossy ridge, and
  // an attenuated tip. Pitch, twist and curvature act along arc length.
  function leaf(base,w0,angle,length,width,pitch,drop,tint,furled=false){
    const [deep,middle,pale]=colors[tint].map(h=>C(h))
    const bank=R(-.63,.63),roll=R(-.89,.89),yaw=R(-.61,.61)
    const light=R(.81,1.044),side=R(.84,1.135),curl=R(-.23,.28)
    const blade=[-1,-.59,-.084,0,.084,.52,1]
    let p=base.clone(),last
    function tangent(t){
      const a=angle+yaw*t*t,h=pitch+.205*sin(PI*t)-drop*t**1.42
      return V(sin(a)*cos(h),sin(h),cos(a)*cos(h))
    }
    for(let j=0;j<stations.length;j++){
      const t=stations[j],prev=stations[j-1]
      if(j)p.addScaledVector(tangent((t+prev)/2),length*(t-prev))
      const tan=tangent(t)
      const transverse=radial(angle+yaw*t*t+PI/2).applyAxisAngle(tan,bank+roll*t)
      const normal=tan.clone().cross(transverse)
      const w=w0+(.975-w0)*t**1.37
      const shade=(t<.51?deep.clone().lerp(middle,t/.51):middle.clone().lerp(pale,(t-.51)/.49)).multiplyScalar(light)
      if(j<2)shade.lerp(C(0xb3bc54),.68)
      if(tint===5&&j===7)shade.lerp(C(0xdfaf5e),.66)
      if(j===stations.length-1){
        const tip=green.add(p,shade,.5,1,1)
        for(let i=0;i<6;i++)green.tri(last+i,tip,last+i+1)
        break
      }
      const r=width*widths[j]*.5
      const ridge=shade.clone().lerp(C(0xbad066),.5-.19*t)
      let start
      for(let i=0;i<blade.length;i++){
        const f=blade[i],af=Math.abs(f)
        const crease=(furled?.94:.29+.1*sin(t*6+angle))*af
        const height=crease + (i===3?.078:0) + curl*af*af*t
        const q=p.clone().addScaledVector(transverse,r*f*(f>0?side:1))
          .addScaledVector(normal,r*height).addScaledVector(tan,-.085*r*af)
        let c=shade.clone().multiplyScalar([.87,1.12,.79,1,.92,1.14,.96][i])
        if(i===3)c=ridge
        if((i===0||i===6)&&j>4)c.lerp(C(0xbac359),tint===5?.37:.106)
        const id=green.add(q,c,(f+1)/2,t,w)
        if(!i)start=id
      }
      if(j)for(let i=0;i<6;i++)green.quad(last+i,start+i,start+i+1,last+i+1)
      last=start
    }
  }

  // Each twig carries alternate leaves in two ranks. The newer end pair
  // point upwards between older, pendulous blades.
  function plume(base,w0,a,scale,tier,level){
    const d=radial(a),cross=radial(a+PI/2),sway=R(-.041,.041)
    const height=(tier?.183:.121)*scale,reach=(tier?.158:.21)*scale
    function at(t){
      return base.clone().addScaledVector(d,reach*t*(.54+.46*t))
        .addScaledVector(cross,sway*t*t)
        .addScaledVector(Y,height*(1.455*t-.455*t*t))
    }
    const wind=t=>w0+(.61-w0)*t
    const count=tier?7:5
    const rows=[[0,.0049*scale,0x597734]]
    for(let k=0;k<count;k++){
      const t=(k+1)/count
      rows.push([t,.0042*scale*(1-.67*t),k===count-1?0xb8ca5e:0x809942])
    }
    stem(at,wind,rows,5)
    let side=rng()<.5?1:-1
    const bias=R(-.22,.22)
    for(let k=0;k<count;k++){
      const t=(k+1)/count,tip=k===count-1
      const dir=a+(tip?bias:side*(1.84-1.26*t)+R(-.22,.22))
      const tint=tip?(level>.68?4:3):k===0&&rng()<.24?5:
        k>count-3?3:Math.floor(R(0,level>.67?4:3))
      const L=scale*R(.255,.344)*(tip?.849:1)
      const W=L*R(.19,.274)*(tip?.61:1)
      const pitch=tip?R(.67,1.21):R(.065,.52)+.359*t
      const drop=tip?R(.55,1.06):R(1.164,1.975)
      leaf(at(t),wind(t),dir,L,W,pitch,drop,tint,tip)
      side*=-1
    }
  }

  function culm(x,z,h,dx,dz,a,scale,branches){
    const kink=R(-.021,.021), lean=R(.013,.03)
    const at=t=>V(.903*x+dx*t*(.341+.54*t)+kink*sin(PI*t),
      h*t,.91*z+dz*t*(.62+.38*t)+lean*sin(PI*t))
    const wind=t=>.415*t**1.83
    const n=Math.max(3,Math.round(h/.137))
    const r=.0092*scale, radius=t=>r*(1-.436*t)
    const rows=[[0,r*1.16,0x775630],[.029,r,0x718037]]
    for(let j=1;j<=n;j++){
      const t=j/n,rr=radius(t)
      rows.push([t-.017/h,rr,0x537333],[t-.01/h,rr*1.178,0x486327],
        [t-.005/h,rr*1.207,0xbbbe65],[t,rr,0x809445])
    }
    stem(at,wind,rows,7)
    const ph=R(0,tau)
    sheath(at,wind,0,.125/h,ph,r,.027)
    for(let j=1;j<n;j++){
      if(j>1&&rng()<.32)continue
      const t=j/n
      sheath(at,wind,t-.012/h,Math.min(1-t,R(.061,.118)/h),ph+j*3.36,radius(t),R(.009,.035),j===n-1)
    }
    for(let j=0;j<branches.length;j++){
      const t=(n-1-j)/n
      plume(at(t),wind(t),branches[j],scale*(j?.839:.913),false,h*t)
    }
    plume(at(1),wind(1),a,scale,true,h)
    if(h>.8){
      const saved=seed
      plume(at(1),wind(1),1.91,.978,false,h)
      seed=saved
    }
  }

  // A high, loose crown on the left, a low arch on the right and shorter
  // culms at the front, with room to see the jointed stems between fans.
  const plants=[
    [-.207,-.12,.826,-.104,-.058,-1.22,1.04,[.88,-2.62]],
    [.036,-.189,.721,.057,-.121,2.082,.94,[-1.91]],
    [.257,-.09,.621,.148,-.027,1.35,1,[2.88]],
    [-.337,.002,.535,-.138,.035,-1.209,.935,[.04]],
    [-.062,.026,.636,-.079,.039,.264,1.021,[1.581]],
    [.166,.03,.49,.159,.119,.993,.994,[-.42]],
    [-.244,.154,.35,-.079,.077,-.888,.847,[.57]],
    [.026,.21,.296,.095,.086,.621,.849,[]],
    [.352,.116,.316,.125,-.02,1.6,.742,[]]
  ]
  for(const p of plants)culm(...p)

  function sprout(x,z,h,a){
    const at=t=>V(x+.29*h*t*t*sin(a),h*t,z+.29*h*t*t*cos(a))
    const wind=t=>.33*t**1.53
    stem(at,wind,[[0,.018,0x644028],[.265,.016,0x977040],[.641,.011,0xb8953c],
      [.922,.005,0x96b53d],[1,.001,0xbad053]],8)
    for(let j=0;j<5;j++){
      const t=j*.154
      sheath(at,wind,t,.367,a+PI*j,.0175*(1-.81*t),.0092*(1-t),true)
    }
    leaf(at(.93),wind(.93),a,.111,.022,1.245,.477,4,true)
  }
  sprout(-.131,.238,.162,-.56)
  sprout(.277,.203,.223,.812)
  sprout(-.414,-.099,.215,-2.012)
  sprout(.167,-.244,.176,2.45)
  cane.finish();green.finish()
  return plant
}
