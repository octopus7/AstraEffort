import * as THREE from 'three'

// 동굴 석회 기둥 • a grown-together stalactite and stalagmite
// Both cut faces are closed. Plant the root at y=0 under a 3 m cave roof.
export const view=[.54,.105,1]
const {sin,cos,PI,abs,pow,max,min}=Math, tau=PI*2
const lim=x=>max(0,min(1,x))
const fade=x=>{x=lim(x);return x*x*(3-2*x)}
const C=h=>new THREE.Color(h)
const mix=(a,b,t)=>a.clone().lerp(b,lim(t))
const warm=C(0x915835), ash=C(0x574b51), chalk=C(0xe1c99c), honey=C(0xb97334)
const pool=C(0x385959),sand=C(0x998374)

export function createProp(){
  const group=new THREE.Group()
  group.name='동굴 석회 기둥'
  const pos=[],rgb=[],uv=[],idx=[]
  const vertex=(p,c,u,v)=>{
    pos.push(...p);rgb.push(c.r,c.g,c.b);uv.push(u,v)
    return pos.length/3-1
  }
  let seed=970246
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // Join each section as a single smooth skin. End caps use a separate normal.
  function loft(n,keys,point,invert=false){
    const ringStart=pos.length/3
    for(let j=0;j<keys.length;j++)for(let i=0;i<n;i++){
      const u=i/n,v=keys[j][0]
      const [p,c]=point(tau*u,...keys[j])
      const b=vertex(p,c,u,v),d=ringStart+n*j+(i+1)%n
      if(j===0)continue
      if(invert)idx.push(b-n,b,d-n,d-n,b,d)
      else idx.push(b-n,d-n,b,d-n,d,b)
    }
    for(const j of [0,keys.length-1]){
      const k=pos.length/3
      const center=[0,0,0]
      for(let i=0;i<n;i++){
        const [p,c]=point(i*tau/n,...keys[j])
        vertex(p,(j && n>20)?ash:c,.5+.5*sin(tau*i/n),.5+.5*cos(tau*i/n))
        p.forEach((v,d)=>{center[d]+=v/n})
      }
      const pole=vertex(center,ash,.5,.5)
      for(let i=0;i<n;i++){
        const a=k+i,b=k+(i+1)%n
        if(!!j===invert)idx.push(pole,b,a)
        else idx.push(pole,a,b)
      }
    }
  }

  const clay=(a,y)=>.48*sin(3*a+.72*y+2.2)+.28*cos(6*a-1.1*y-.8)+.16*sin(11*a+.72*y)+.08*cos(19*a+.55*y)
  function mantle(a,h,r,shade,shelf,lip=0){
    const t=h/3, at=a+.074*sin(h*1.76+a)+.05*cos(3*a-.8*h)
    const fold=pow(.5+.5*sin(8*at+.41*sin(a*3+1)+1.12),2.3)
    const flute=pow(.5+.5*cos(16*at+.34*sin(7*a-.8*h)),3)
    const w=clay(a,h)
    const grain=sin(at*29+.88*sin(2*h+11*a))
    const drape=.4*sin(3*a-1.8*h)+.3*cos(5*a+h)+.2*sin(11*a+h)+.1*cos(21*a-h)
    const reach=min(h,3-h,.195)
    const y=h+reach*(.27*drape+.16*fold-.09*flute)
    const R=r*(.912+.202*w+.194*fold+.088*flute+.014*grain+shelf*(.1+.22*fold+.1*drape))
    const dx=.088*sin(1.58*h-.26)-.062*sin(3.95*h)*sin(t*PI)
    const dz=.061*cos(2.8*h+.3)-.044*cos(3.4*h)
    const p=[dx+R*sin(a),y,dz+R*cos(a)*.92]
    const wash=pow(.5+.5*sin(4*at-1.17+.45*cos(h*1.9)),2.7)
    let c=mix(sand,warm,.15+.8*wash+.13*w)
    c=mix(c,chalk,.12+.34*fold+.28*flute+.26*sin(4*at+.91)+.45*lip)
    c=mix(c,ash,.22-.18*fold-.15*w+.68*fade((.48-h)*2.4)+.5*fade((h-2.51)*2.3))
    c=mix(c,pool,.88*fade((.42-y+w*.11)*2.63)+.59*fade((y-2.61+w*.2)*2.5))
    const lum=.72+.214*fold+.166*flute+.058*grain+.135*w
    return [p,c.multiplyScalar(shade*lum)]
  }
  // Material changes mark successive mineral-rich floods and quieter seasons.
  loft(96,[
    [0,.79,.52,.08],[.025,.803,.8,.115],[.077,.785,.98,.13],[.121,.747,1.1,.12],
    [.147,.72,1.05,.086],[.174,.68,.84,.05],[.193,.663,.73,.025],[.216,.686,.96,.075],
    [.236,.683,1.15,.081,.7],[.263,.649,1.12,.074,.45],[.318,.61,.98,.07],
    [.358,.59,.99,.105],[.397,.55,.96,.072],[.437,.522,.75,.038],[.466,.53,.91,.069],
    [.487,.531,1.23,.08,.84],[.518,.5,1.1,.069,.45],[.56,.469,1.02,.087],
    [.642,.432,.91,.098],[.703,.406,.81,.068],[.725,.414,1,.09],[.753,.412,1.26,.103,.9],
    [.792,.39,1.1,.064,.3],[.871,.348,.98,.089],[.976,.327,.94,.12],
    [1.046,.311,.85,.062],[1.07,.317,1.04,.109],[1.103,.308,1.19,.093,.81],
    [1.183,.266,.98,.05],[1.29,.235,.92,.043],[1.39,.214,.89,.06],
    [1.455,.203,.86,.05],[1.504,.195,.98,.073],[1.535,.203,1.07,.06,.58],
    [1.603,.208,1,.096],[1.727,.229,1.03,.091],[1.839,.243,1.09,.128],
    [1.948,.277,1.15,.112,.5],[1.996,.286,1.06,.092],[2.088,.307,.96,.093],
    [2.208,.338,.92,.152],[2.317,.393,.99,.12],[2.424,.45,1.01,.126],
    [2.492,.468,.94,.128],[2.552,.502,.82,.124],[2.618,.543,.88,.09],
    [2.695,.566,.77,.086],[2.773,.619,.83,.078],[2.815,.672,.84,.099],
    [2.891,.725,.9,.12],[2.943,.78,.94,.085],[2.985,.829,.79,.067],[3,.829,.61,.065]
  ],mantle)

  const up=[[0,1.19,.57],[.09,1.28,.68],[.18,1.15,.82],[.31,1.012,.96],[.416,.86,.75],
    [.442,.894,.91],[.467,.89,1.04],[.5,.811,.96],[.65,.666,1],[.75,.53,1.03],
    [.788,.513,.95],[.824,.517,1.07],[.852,.493,1.14],[.913,.366,1.11],[.962,.256,1.08],[.99,.132,1.18],[1,.061,1.12]]
  const down=[[0,1.53,.63],[.102,1.27,.72],[.191,1.1,.85],[.265,.99,.92],[.362,.891,.93],
    [.474,.77,1.02],[.561,.67,1.08],[.682,.527,1.05],[.786,.42,1.12],[.87,.305,1.09],
    [.918,.229,1.04],[.957,.173,1.02],[.988,.13,1.15],[1,.069,1.14]]
  const stub=[[0,1.18,.64],[.23,1.03,.79],[.52,.93,.96],[.76,.741,1.09],[.9,.57,1.18],[.978,.287,1.13],[1,.137,1.07]]
  // Rooted axial growths. Each drip is broader where it merges with the crust.
  function growth(ceiling,angle,dist,start,length,r,lean=0,n=13){
    const seed1=tau*rand(), seed2=tau*rand(), tint=rand()
    const base=ceiling?2.992:.008, accent=mix(warm,honey,tint)
    length+=start
    const short=length<.28
    loft(n,short?stub:ceiling?down:up,(a,t,R,b)=>{
      const phi=angle+.014*cos(t*5+seed2)
      const d=(dist+lean*t+r*.18*sin(t*5+seed1))*(.63+.37*fade(t*length/.11))
      const q=a+.093*sin(4*t+seed1)
      const w=.48*cos(3*q+seed1)+.32*sin(5*q+seed2)+.2*cos(8*q+.5*seed1)
      const s=R*r*(1+(.24*w+.13*sin(4*q+seed1))*(1-.63*t)+.21*(tint-.5)*sin(4*t+seed2))
      const top=sin(PI*t)*.032*w
      const p=[sin(phi)*d+sin(a)*s,base+length*(t+top)*(ceiling?-1:1),cos(phi)*d+cos(a)*s*.94]
      let c=mix(sand,accent,.24+.55*tint+.28*w)
      c=mix(c,chalk,.019+.26*sin(q*3+seed1)+.18*w+.53*fade(t)+.12*(b>1.07))
      c=mix(c,ash,.53-.9*t+.22*w)
      if(!ceiling)c=mix(c,pool,.92*fade((.285-p[1]+w*.05)*4.33))
      else c=mix(c,pool,.7*fade((p[1]-2.66+w*.053)*2.92))
      return [p,c.multiplyScalar(b*(.94+.11*w+.095*cos(q*4+seed2)))]
    },ceiling)
  }
  const roots=[
    [-.91,.549,.021,1.27,.179,.071],[-.58,.635,.015,.686,.119,.027],
    [-1.393,.525,.007,.79,.14,-.033],[-1.232,.756,.02,.477,.089,-.006],
    [-1.767,.628,.018,.599,.123,.018],[-2.05,.409,.047,1.108,.124,-.025],
    [-2.61,.521,.031,.683,.149,.026],[-2.394,.68,.034,.395,.106,0],
    [2.85,.587,.023,.854,.145,.013],[2.459,.557,.011,.497,.095,-.023],
    [2.141,.552,.027,.95,.152,-.015],[2.016,.743,.023,.491,.099,-.015],
    [1.674,.691,.008,.657,.127,.041],[1.888,.45,.055,1.068,.132,.048],
    [1.11,.552,.003,.553,.127,.039],[.62,.513,.022,.9,.137,.034],
    [.39,.643,.002,.494,.107,-.004],[.163,.645,.004,.389,.103,0],
    [-.18,.408,.156,.645,.119,.025]
  ]
  const roof=[
    [-2.75,.54,.01,.791,.133,-.009],[-2.32,.617,.012,.493,.088,-.004],
    [-1.94,.566,.01,.72,.12,.015],[-1.43,.645,.009,.61,.11,.028],
    [-1.149,.456,.019,.918,.156,.024],[-.906,.673,.003,.442,.074,.004],
    [-.52,.57,.009,.676,.117,-.023],[-.185,.612,.018,.824,.134,-.04],
    [.08,.631,.014,.543,.108,-.018],[.295,.518,.005,.742,.093,.006],
    [.613,.533,.01,.585,.119,.019],[1.133,.554,.019,.647,.116,-.002],
    [1.494,.523,.004,.949,.147,-.021],[1.846,.699,.011,.694,.106,-.006],
    [2.039,.576,.036,.5,.115,.001],[2.21,.477,.01,1.068,.143,.018],
    [2.706,.674,.035,.683,.092,-.023],[3.025,.44,.026,1.018,.123,.003]
  ]
  for(const p of roots)growth(false,...p)
  for(const p of roof)growth(true,...p)
  for(const [a,d,h,r] of [[-.736,.663,.97,.088],[-1.19,.638,1.067,.095],[.86,.606,.757,.087],[1.858,.645,.471,.095],[2.32,.6,.713,.108],[-2.47,.603,.529,.094]])growth(false,a,d,0,h,r,0,10)
  for(let j=0;j<12;j++){
    const a=tau*j/12+.17
    growth(j%2===1,a,.64+.034*rand(),.016,.151+.117*rand(),.086+.025*rand(),.04,9)
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  const mat=new THREE.MeshStandardMaterial({name:'Flowstone • iron oxide, blue clay and wet calcite',roughness:.47,vertexColors:true})
  const model=new THREE.Mesh(g,mat)
  model.name='Flowstone curtains and rimstone'
  group.add(model)
  return group
}
