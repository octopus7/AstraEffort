import * as THREE from 'three'

// 나선형 정령 수목. The tree carries an old, luminous seed at the heart of its spiral.
// Distances in metres. Root collar at the origin. Each shoot inherits the motion
// of its parent at the fork, with the greatest flexibility in the last leaf blade.
export const view=[.263,.273,1]
const {PI,sin,cos,abs,min,max,pow,floor}=Math
const tau=PI*2
const V=(x,y,z)=>new THREE.Vector3(x,y,z)
const C=x=>new THREE.Color(x)
const lerp=(a,b,t)=>a+(b-a)*t
const norm=t=>min(1,max(t,0))
const smooth=(a,b,t)=>{ const k=norm((t-a)/(b-a));return k*k*(3-2*k) }
const fade=(a,b,t)=>a.clone().lerp(b,norm(t))
const tint=(a,t)=>a.clone().multiplyScalar(t)
const radial=a=>V(sin(a),0,cos(a))
const side=a=>V(cos(a),0,-sin(a))

export function createProp(){
  const tree=new THREE.Group()
  tree.name='Spiral spirit tree'
  let state=537671
  const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  const bags=[]
  function finish(name,roughness,glow=0,both=false){
    const b={m:new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,emissive:glow,
      side:both?THREE.DoubleSide:THREE.FrontSide}),p:[],c:[],uv:[],w:[],idx:[]}
    bags.push(b)
    return b
  }
  const wood=finish('Spiral rosewood and fluted cambium',.77)
  const sap=finish('Luminous amber sap',.36,0x7d2c04)
  const leaf=finish('Graduated jade crown leaves',.68,0,true)
  const petals=finish('Folded turquoise sepals',.53,0,true)
  const heart=finish('Sunlit spirit fruit',.29,0xff7605)
  const rootShade=C(0x42223b),bark=C(0x854043),beech=C(0xaa5440),copper=C(0xe89a59)
  const umber=C(0x59293a),gold=C(0xffaf2c),lemon=C(0xffef83)
  const deep=C(0x0d233d),pine=C(0x0e4058),jade=C(0x07696b),aqua=C(0x069984)
  const mint=C(0x54d89b),spring=C(0xbbdf66),ice=C(0x8ef3d6)
  function patch(b,n,m,fn,reverse=false){
    const start=b.p.length/3
    // Each folded half-leaf has a single point at its stem and its tip.
    // Share these two indices instead of emitting thin degenerate end quads.
    const tapered=b===leaf
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      if(tapered&&i===1&&(j===0||j===m))continue
      const [p,c,w]=fn(i/n,j/m,i,j)
      b.p.push(p.x,max(0,p.y),p.z)
      b.c.push(c.r,c.g,c.b);b.w.push(p.y<.002?0:norm(w));b.uv.push(i/n,j/m)
      const a=start+i*(m+1)+j,r=a+m+1
      if(i===n||j===m)continue
      const q=tapered?(j===0?a:r-1):r
      if(!tapered||j!==0){
        if(reverse)b.idx.push(a,a+1,q)
        else b.idx.push(a,q,a+1)
      }
      if(!tapered||j!==m-1){
        const next=tapered?r:r+1
        if(reverse)b.idx.push(q,a+1,next)
        else b.idx.push(q,next,a+1)
      }
    }
  }

  // A transported frame gives even taper around all of the bends. Vertices on
  // the long ridges are rotated along the branch, following the twist of the fibres.
  function limb(keys,facets,steps,baseWeight,endWeight,kind='limb'){
    const path=new THREE.CatmullRomCurve3(keys.map(k=>V(...k)))
    const frames=[]
    let normal=V(0,0,1)
    const main=kind==='trunk',foot=kind==='root',twig=kind==='twig'
    const seed=rand()*tau
    for(let j=0;j<=steps;j++){
      const t=j/steps,k=t*(keys.length-1),a=min(keys.length-2,floor(k)),s=k-a
      const p=path.getPoint(t),d=path.getTangent(t)
      normal=normal.clone().addScaledVector(d,-d.dot(normal))
      if(normal.length()<.02)normal=V(1,0,0).cross(d)
      normal.normalize()
      const binormal=d.clone().cross(normal)
      const radius=lerp(keys[a][3],keys[a+1][3],s)
      const wind=foot?0:lerp(baseWeight,endWeight,main?pow(t,1.35):t)
      frames.push({p,d,normal,binormal,radius,wind})
    }
    function node(u,j){
      const t=j/steps,theta=u*tau
      const {p,d,normal,binormal,radius,wind}=frames[j]
      const a=theta+(main?3.62:1.12)*t+.146*sin(t*6+seed)
      const flute=main?cos(5*theta+.2*sin(15*t+theta)):cos(theta*3+seed)
      const ripple=.077*sin(3*theta+seed+t*6)+.048*cos(2*theta+3*t)
      const size=radius*(1+(twig ? .037 : .159)*flute+ripple)
      const v=p.clone().addScaledVector(normal,size*cos(a)).addScaledVector(binormal,size*sin(a))
      const base=fade(foot?rootShade:umber,main?beech:bark,.3+.61*smooth(0,1.81,v.y))
      const hi=fade(beech,copper,.4+.37*t)
      const c=fade(base,hi,.135+.29*flute+.14*cos(3*theta+6*t)+.145*normal.y*cos(a))
      const light=(.827+.318*flute+.116*cos(19*t-3*theta)+.054*sin(24*t+theta))
      return {v,c:tint(c,light*(foot?.82+.31*smooth(0,.41,v.y):1)),wind}
    }
    patch(wood,facets,steps,(u,v,i,j)=>{
      const {v:q,c,wind}=node(u,j)
      return [q,c,wind]
    })
    for(const j of [0,steps]){
      const {p,wind}=frames[j]
      patch(wood,facets,1,(u,v)=>{
        const {v:q,c}=node(u,j)
        return [q.lerp(p,v*.9999),tint(c,.83),wind]
      },j===0)
    }
    // Thin luminous seams spring from the cambium and reunite at the fruit.
    // Each is sampled on the actual bark facets to avoid floating strokes.
    function streak(start,last,offset,width,hot){
      patch(hot?sap:wood,2,last-start,(u,v,i,k)=>{
        const j=k+start
        const f=frames[j],t=j/steps
        const wave=.28*sin(9*t+offset)+.2*sin(16*t+seed)
        const ix=offset+wave+(u-.5)*width*(.015+pow(sin(PI*v),.56))
        const a=floor(ix),local=ix-a
        const left=node(a/facets,j),right=node((a+1)/facets,j)
        const p=left.v.lerp(right.v,local)
        p.addScaledVector(p.clone().sub(f.p),i===1 ? .052 : .01)
        const c=hot?fade(gold,lemon,.32+.4*sin(PI*u)):fade(bark,copper,u)
        return [p,tint(c,.8+.18*sin(v*PI)+.148*cos(15*t)),f.wind]
      })
    }
    if(main){
      streak(0,steps,1,.592,true)
      streak(2,steps,16,.382,true)
      streak(7,steps-12,12,.417,true)
      streak(0,steps-4,8,.58,false)
      streak(4,steps-8,19,.278,false)
    }
    else if(kind==='shoot')streak(1,steps,0,.285,true)
    else if(foot&&seed<4.87)streak(1,steps,0,.39,false)
    return frames
  }

  // The main bough makes a full turn and a half, travelling toward the viewer.
  const trunk=[
    [0,0,0,.575],[-.122,.352,-.026,.513],[-.377,.804,-.024,.389],
    [-.292,1.244,-.037,.336],[.158,1.592,-.064,.296],[.882,1.936,-.104,.273],
    [1.286,2.488,-.105,.246],[1.354,3.086,-.171,.212],[1.103,3.735,-.22,.196],
    [.397,4.119,-.154,.18],[-.466,4.098,-.008,.166],[-1.103,3.74,.151,.147],
    [-1.33,3.099,.294,.134],[-1.088,2.506,.409,.124],[-.462,2.219,.504,.112],
    [.197,2.298,.51,.096],[.64,2.723,.462,.081],[.621,3.232,.374,.069],
    [.296,3.57,.331,.062],[-.071,3.547,.309,.052],[-.223,3.377,.359,.04],
  ]
  const main=limb(trunk,20,68,0,.317,'trunk')
  const at=t=>.317*pow(t,1.35)
  const branches=[
    [[-.339,.684,-.05,.255],[-.87,1.038,.012,.229],[-1.557,1.18,.024,.198],
      [-1.961,1.568,.148,.156],[-2.011,1.908,.191,.129],[-1.819,2.131,.257,.063]],
    [[-1.88,1.456,.119,.134],[-2.239,1.531,.024,.11],[-2.522,1.786,.004,.08],[-2.591,2.008,-.002,.045]],
    [[1.035,2.057,-.072,.178],[1.491,2.078,.047,.158],[1.904,2.027,.094,.139],
      [2.303,2.258,.165,.109],[2.41,2.55,.26,.075],[2.286,2.765,.35,.045]],
    [[1.948,2.048,.097,.115],[1.8,2.25,.306,.082],[1.879,2.465,.521,.055]],
    [[-.824,3.963,.08,.135],[-1.277,3.687,-.073,.125],[-1.698,3.75,-.17,.104],
      [-1.964,4.02,-.133,.058]],
    [[1.238,3.51,-.182,.131],[1.507,3.442,-.144,.128],[1.834,3.618,-.243,.089],
      [1.914,3.947,-.338,.039]],
    [[.556,4.03,-.201,.161],[.059,4.308,-.269,.137],[-.273,4.533,-.19,.111],[-.392,4.893,.015,.068]],
    [[-.092,4.399,-.215,.099],[.438,4.211,.122,.086],[.806,4.299,.394,.06],[1.024,4.427,.565,.03]],
    [[-.177,1.278,-.135,.163],[-.821,1.291,-.612,.141],[-1.638,1.554,-1.165,.107],
      [-2.229,1.78,-1.472,.089],[-2.602,2.029,-1.582,.049]],
    [[-.387,4.115,-.1,.119],[-.647,4.018,-.639,.117],[-.966,4.113,-1.096,.086],[-1.045,4.406,-1.286,.036]],
  ]
  const origins=[at(.11),.124,at(.26),.15,at(.52),at(.38),at(.447),.16,at(.17),at(.498)]
  const stemWeights=[.24,.287,.271,.293,.338,.321,.347,.378,.257,.37]
  const boughs=branches.map((keys,i)=>limb(keys,i===0||i===2?11:8,(keys.length-1)*3,
    origins[i],stemWeights[i],i===0||i===2||i===4||i===6?'shoot':'limb'))
  const tips=boughs.map(b=>b[b.length-1].p)

  // Root fans emerge in staggered pairs. Their lower surfaces settle onto y=0.
  const roots=[]
  for(let i=0;i<8;i++){
    const a=i*tau/8+.13*sin(i*2.7)
    const len=1.06+rand()*.58
    const bend=(i%2?1:-1)*(.18+rand()*.16)
    const height=.455+rand()*.29
    const keys=[[0,height,.021,.235],[.33,.32,.022,.231],[.54,.182,.065,.188],
      [.704,.122,.47,.118],[.849,.07,.84,.077],[1,.014,1,.021]].map(([t,y,q,r])=>{
      const p=radial(a+bend*q).multiplyScalar(t*len)
      return [p.x-.254*(1-t),y,p.z,r]
    })
    roots.push(limb(keys,8,8,0,0,'root'))
  }

  // Whorls of fluted blades form the canopy. Outer leaves hang over one
  // another. The newest inner growth curls upwards into the sun.
  function blade(p,theta,length,width,arc,lift,twirl,base,mid,tip,w,small=false){
    const fold=.48+rand()*.37, edge=rand()*.32-.16
    const end=.807+rand()*.193
    for(const hand of [-1,1])patch(leaf,1,small?4:5,(u,v)=>{
      const s=u*hand,t=theta+twirl*v
      const bell=pow(max(0,sin(PI*v)),.827)*(.747+.32*v)
      const radius=length*v*(1+.069*sin(v*PI))
      const q=p.clone().addScaledVector(radial(t),radius)
      q.addScaledVector(side(t),s*width*bell)
      q.y+=arc*sin(v*PI*.94)+v*lift
        +width*bell*((1-abs(s))*.48*fold+s*(edge+.173*v))
        +.032*length*sin(PI*2*v)
      const body=fade(base,mid,smooth(.17,.63,v))
      const highlight=fade(body,tip,smooth(.574,1,v))
      const c=tint(highlight,(.626+.4*(1-abs(s))*bell+.158*v)*(1+.098*hand))
      return [q,c,lerp(w,end,pow(v,1.23))]
    },hand===1)
  }
  function crown(id,radius,seed,temperature){
    const p=tips[id], w=stemWeights[id]
    const palette=[
      [deep,pine,fade(jade,aqua,.34)],[pine,jade,fade(mint,aqua,.64)],
      [fade(pine,jade,.47),aqua,fade(mint,spring,temperature)]]
    const layers=radius<.7?[9,6,4]:[12,9,6]
    for(let tier=0;tier<3;tier++){
      const n=layers[tier]
      for(let i=0;i<n;i++){
        const a=seed+tau*i/n+.32*tier+(rand()-.5)*.192
        const scale=radius*(.837+.26*rand()+.117*sin(3*a+seed))
        const len=scale*[1,.799,.59][tier]
        const half=scale*(.253+rand()*.074)*[1,.931,.817][tier]
        const arch=scale*(.344+.052*rand()+.024*tier)
        const lift=scale*([-.434,-.052,.283][tier]+.096*cos(a+seed)+.131*(rand()-.5))
        const [low,middle,high]=palette[tier]
        const colour=fade(middle,tier===0?jade:mint,.183*rand())
        const turn=(id%2?1:-1)*(.18+.402*rand())
        const tip=fade(high,spring,temperature*(.023+.122*rand()))
        blade(p,a,len,half,arch,lift,turn,low,colour,tip,w,radius<.67)
      }
    }
  }
  for(const k of [[0,.814,3,.51],[1,.614,1.46,.32],[2,.918,1,.53],[3,.545,2,.54],
    [4,1.055,2.9,.53],[5,.849,3.47,.64],[6,1.302,4.5,1],[7,.943,1.5,.91],
    [8,.799,2.16,.459],[9,.956,4,.78]])crown(...k)

  function shoots(p,a,size,w,n){
    for(let i=0;i<n;i++) {
      const t=i/(n-1),f=.68+.31*rand()
      const s=size*(1-.27*abs(t-.5))*f
      blade(p,a+(t-.5)*2.814,s,s*.275,s*.518,.095+s*(.472*rand()),.38*sin(i*2.65),
        pine,fade(jade,aqua,rand()*.59),fade(mint,spring,rand()*.8),w,true)
    }
  }
  shoots(V(-.356,.834,.275),-.6,.51,.024,5)
  shoots(V(.758,1.879,.077),.78,.452,.043,4)
  shoots(V(-.918,2.429,.506),-.91,.319,.177,3)
  shoots(V(1.389,3.104,-.003),1.706,.421,.114,3)
  for(const i of [0,2,5,7]){
    const p=roots[i][4].p.clone()
    p.y+=.071
    shoots(p,i*tau/8,.48+rand()*.137,0,6)
  }

  // The heart fruit is suspended from the very end of the coil. A small
  // number of younger lanterns hang from woody pedicels under the canopy.
  function fruit(p,length,zest,w,big=false){
    const sides=big?16:8
    const end=big?.479:.734
    const colour=[C(0xb93512),C(0xe75215),gold,lemon,C(0xfff8d1),lemon,gold]
    const radii=[.038,.148,.266,.311,.276,.169,.003]
    const axis=t=>p.clone().add(V(.071*sin(PI*t)*length*cos(zest),-length*t,.066*t*length))
    patch(heart,sides,6,(u,v,i,j)=>{
      const a=tau*u+.39*v
      const q=axis(v).addScaledVector(radial(a),length*radii[j]*(1+.057*cos(4*a)))
      return [q,tint(colour[j],.94+.104*cos(4*a)),lerp(w,end,v)]
    },true)
    const n=big?6:4
    for(let i=0;i<n;i++){
      const phase=zest+tau*i/n
      const extent=i%2 ? .562:.786
      patch(petals,2,big?6:4,(u,v)=>{
        const t=phase+v*.87,s=u*2-1
        const swell=.083+.316*sin(v*PI*.639)
        const q=axis(extent*v).addScaledVector(radial(t),length*(swell-.056*abs(s)*sin(PI*v)))
        q.addScaledVector(side(t),s*length*(.065*(1-v)+.147*sin(v*PI)))
        const c=fade(fade(deep,jade,smooth(0,.62,v)),ice,smooth(.39,1,v))
        return [q,tint(c,.91+.32*(1-abs(s))),lerp(w,end,v)]
      },true)
    }
  }
  const centre=main[main.length-1]
  fruit(centre.p,.846,.173,centre.wind,true)
  const garlands=[
    [0,5,.553,.312,-.411],[1,6,.417,.21,-.243],[2,6,.759,.355,.351],[3,3,.412,.212,.196],
    [4,6,.477,.229,-.349],[5,6,.192,.16,.688],[8,7,.878,.215,-.97],[9,6,.543,.182,-.721]
  ]
  for(const [id,k,length,size,x] of garlands){
    const {p,wind}=boughs[id][k]
    const z=.109+rand()*.146
    const key=[[p.x,p.y,p.z,.031],
      [p.x+.113*x,p.y-length*.322,p.z+z*.49,.026],
      [p.x+.585*x,p.y-length*.618,p.z+z*.96,.016],
      [p.x+.543*x,p.y-length,p.z+z,.011]]
    const stalk=limb(key,5,6,wind,.548,'twig')
    fruit(stalk[6].p,size,rand()*tau,.548)
    if(size>.2)shoots(stalk[2].p,.459,.158,stalk[2].wind,3)
  }

  for(const b of bags){
    if(!b.idx.length) continue
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2))
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.w,1))
    g.setIndex(b.idx)
    g.computeVertexNormals()
    const mesh=new THREE.Mesh(g,b.m)
    mesh.name=b.m.name
    tree.add(mesh)
  }
  return tree
}
