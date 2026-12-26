import * as THREE from 'three'

// 천장 뿌리. Socket at y=2.4 m from the tip pivot. Bury the collars
// above this line in the vault. The most open arch faces +Z.
export const view = [.33,-.18,1]

export function createProp(){
  const root=new THREE.Group()
  root.name='천장 뿌리'
  let seed=98653
  const r=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=xs=>xs[Math.floor(r(0,xs.length))]
  const vec=(...args)=>new THREE.Vector3(...args)
  const col=(c,k=1)=>new THREE.Color(c).multiplyScalar(k)
  const tau=Math.PI*2
  const surfaces=[]
  function surface(name,roughness,both=false){
    const position=[],color=[],normal=[],uv=[]
    const mat=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,side:both?THREE.DoubleSide:THREE.FrontSide})
    surfaces.push({mat,position,color,normal,uv})
    return (a,b,c)=>{
      for(const v of [a,b,c]){
        const [p,n,k,u,t]=v
        position.push(p.x,p.y,p.z);normal.push(n.x,n.y,n.z)
        color.push(k.r,k.g,k.b);uv.push(u,t)
      }
    }
  }
  const wood=surface('Twisted chestnut taproot • warm ridged bark',.83)
  const cambium=surface('Pale dry fibres and broken heartwood',.71)
  const moss=surface('Cave lichen • muted yellow-green',.99)
  const leaf=surface('Sprigs of glossy maidenhair on the damp collars',.58,true)
  const palette=['#82472d','#905035','#995d3d','#834b34','#905638','#864929']
  const fiber=['#a97149','#b67e51','#c48a55','#915730','#a36239']
  // Parallel transport around the bends keeps the grain continuous.
  // Input is x, depth below ceiling, z, radius, all in metres.
  function limb(path,sides=12,steps=18,swatch=pick(palette),broken=false) {
    const cv=path.map(([x,h,z])=>vec(x,2.4-h,z))
    const curve=new THREE.CatmullRomCurve3(cv)
    const trace = new THREE.CatmullRomCurve3(path.map((v,i)=>vec(i,v[3],0)),false,'catmullrom',.32)
    const base=col(swatch,r(.87,1.08))
    const phase=r(0,tau),twist=r(-2.32,2.32),oval=r(.78,.97)
    const length=curve.getLength()
    let b=vec(.01,0,1)
    if(Math.abs(b.dot(curve.getTangent(0)))>.9)b=vec(0,1,0)
    const rows=[]
    for(let i=0;i<=steps;i++){
      const t=i/steps
      const p=curve.getPoint(t),dir=curve.getTangent(t)
      const a=b.clone().cross(dir).normalize()
      b=dir.clone().cross(a).normalize()
      const radius=Math.max(.0016,trace.getPoint(t).y)
      const twistA=phase+twist*t+.21*Math.sin(t*7+phase)
      const fade=Math.min(1,Math.max(0,(2.41-p.y)*2.8))
      const warm=base.clone().lerp(col('#d19861'),Math.pow(t,3.5)*(broken?.24:.35))
      if(path.at(-1)[1]<0)warm.copy(base)
      warm.multiplyScalar((.47+.55*fade)*(.91+.09*Math.sin(phase+t*13)))
      const ring=[]
      for(let j=0;j<sides;j++){
        const theta=tau*j/sides,psi=theta+twistA
        const flute=.075*Math.cos(theta*4+phase+t*4)+.09*Math.sin(theta*3-2*t)
        const k=1+flute+.05*Math.sin(theta*7+phase+t*2)
        const pos=p.clone().addScaledVector(a,Math.cos(psi)*k*radius)
                        .addScaledVector(b,Math.sin(psi)*k*radius*oval)
        const shade=(1+flute*1.02)*(j%2?.76:1.09)
        ring.push([pos,null,col(warm,shade),j/sides,t*length])
      }
      rows.push({ring,dir,p,radius})
    }
    for(let i=0;i<=steps;i++){
      const {ring,p}=rows[i],lo=rows[Math.max(0,i-1)].ring,hi=rows[Math.min(steps,i+1)].ring
      for(let j=0;j<sides;j++){
        const du=ring[(j+1)%sides][0].clone().sub(ring[(j+sides-1)%sides][0])
        const dv=hi[j][0].clone().sub(lo[j][0])
        const n=du.cross(dv).normalize()
        if (n.lengthSq()<.8 || n.dot(ring[j][0].clone().sub(p))<0) n.copy(ring[j][0]).sub(p).normalize()
        ring[j][1]=n
      }
      const dup=[...ring[0]];dup[3]=1;ring.push(dup)
      if(i>0) for(let j=0;j<sides;j++){
        wood(lo[j],lo[j+1],ring[j+1]);wood(lo[j],ring[j+1],ring[j])
      }
    }
    // A few narrow splits and polished ridges taper out along the bark.
    if(sides>7) for(let k=0;k<sides;k++){
      const first=Math.floor(r(0,steps*.5))
      const last=Math.floor(r(Math.max(first+3,.61*steps),steps))
      const dark=k%2===1
      let prev
      for(let i=first;i<=last;i++){
        const v=(i-first)/(last-first),{ring,radius}=rows[i]
        const w=(dark?.21:.107)*Math.sin(v*Math.PI)**.46+.001
        const a=ring[k],b=ring[k+1]
        const center=.127+.071*Math.sin(v*5+k)
        const edge=s=>{
          const f=center+s*w*.5
          const p=a[0].clone().lerp(b[0],f)
          const n=a[1].clone().lerp(b[1],f).normalize()
          p.addScaledVector(n,radius*.011)
          const c=col(a[2],dark?.45:1.42)
          return [p,n,c,s,v]
        }
        const next=[edge(-1),edge(1)]
        if(prev){
          wood(prev[0],prev[1],next[0]);wood(prev[1],next[1],next[0])
        }
        prev=next
      }
    }
    for(const side of [-1,1]){
      const {ring,p,dir}=rows[side===1?steps:0]
      const n=dir.clone().multiplyScalar(side)
      const split=side>0&&broken
      const bands=split?[[1,'#673923'],[.83,'#c8864c'],[.75,'#f2bd71'],[.53,'#d89554'],[.45,'#a96c3e'],[.32,'#efb365'],[.12,'#ad6c38']]:[[1,'#63351b']]
      let last
      for(const [scale,hue] of bands){
        const band=ring.map(([point],j)=>[p.clone().lerp(point,scale),n,col(hue,r(.92,1.06)),.5+.5*scale*Math.cos(j*tau/sides),.5+.5*scale*Math.sin(j*tau/sides)])
        if(last) for(let j=0;j<sides;j++) {
          const q=(j+side+sides)%sides
          cambium(last[j],last[q],band[q]);cambium(last[j],band[q],band[j])
        }
        last=band
      }
      for(let j=0;j<sides;j++) cambium(last[j],last[(j+side+sides)%sides],[p,n,col(split?'#834622':'#54321c'),.5,.5])
    }
    return rows
  }
  // Two large woody bridges are partly buried in the vault.
  limb([[-1.02,-.16,-.05,.34],[-.85,.14,.0,.31],[-.62,.51,.035,.242],[-.34,.72,.16,.161],[.04,.853,.15,.135],[.37,.75,.012,.112],[.63,.38,-.13,.19],[.8,-.135,-.19,.296]],18,36,'#874a30')
  limb([[-.72,-.13,-.22,.29],[-.4,.18,-.21,.214],[.05,.29,-.42,.123],[.45,.19,-.41,.133],[.91,.09,-.245,.244],[1.33,-.17,-.115,.278]],16,28,'#663921')
  limb([[-1.45,-.12,.11,.205],[-1.18,.165,.15,.147],[-.82,.25,.235,.168],[-.61,.146,.31,.145],[-.377,-.145,.41,.191]],14,24,'#995936')
  // Nested S curves split at different depths. Ends are deliberately offset
  // so several distinct silhouettes remain visible from underneath.
  limb([[-.81,.036,.104,.241],[-.935,.386,.22,.202],[-.857,.669,.198,.164],[-.593,.977,.165,.12],[-.531,1.2,.068,.105],[-.66,1.416,.074,.077],[-.638,1.623,.205,.058],[-.778,1.91,.194,.043],[-.795,2.041,.147,.025],[-.692,2.238,.14,.014],[-.73,2.4,.175,.002]],16,42,'#945335')
  limb([[.87,-.12,.18,.218],[.8,.237,.156,.208],[.593,.48,.226,.154],[.326,.7,.317,.116],[.29,.913,.348,.104],[.489,1.161,.224,.079],[.569,1.344,.169,.063],[.453,1.629,.158,.049],[.428,1.782,.21,.029],[.539,1.952,.235,.004]],16,38,'#82482c')
  limb([[-1.21,.063,-.019,.176],[-1.394,.377,-.06,.117],[-1.37,.537,-.076,.092],[-1.17,.825,-.06,.075],[-1.164,1.119,-.11,.036],[-1.272,1.352,-.139,.023],[-1.19,1.62,-.174,.004]],10,24)
  limb([[1.35,-.124,-.085,.192],[1.36,.112,.017,.167],[1.194,.33,.14,.123],[1.124,.57,.125,.073],[1.264,.844,.03,.059],[1.196,1.096,-.025,.025],[1.228,1.31,.053,.003]],12,23)
  limb([[.98,.046,.07,.136],[1.103,.392,-.117,.098],[.929,.672,-.29,.063],[.67,.764,-.205,.048],[.439,.529,-.06,.038],[.34,.27,-.21,.028]],10,20)
  limb([[-.751,.57,-.094,.095],[-.483,.68,-.245,.067],[-.24,.794,-.323,.048],[-.168,.998,-.27,.028],[-.237,1.324,-.262,.009],[-.223,1.48,-.23,.002]],10,18)
  limb([[-.537,.205,.206,.109],[-.575,.462,.282,.076],[-.42,.708,.257,.051],[-.206,.957,.163,.045],[.027,1.055,.108,.041],[.266,.929,.045,.024],[.38,.705,.021,.019]],10,23,'#a2633b')
  // Weather-snapped spurs with ringed end grain.
  limb([[-.784,.627,.205,.123],[-.872,.778,.339,.102],[-.943,.846,.42,.081]],12,9,'#85432c',true)
  limb([[.526,.511,.27,.105],[.7,.59,.37,.079],[.756,.694,.41,.062]],12,9,'#8a4b2f',true)
  limb([[-.56,1.226,.078,.076],[-.478,1.448,-.047,.056],[-.395,1.596,-.131,.04]],10,8,'#915434',true)
  limb([[1.18,.354,.12,.081],[1.36,.462,.217,.052],[1.467,.454,.26,.033]],10,7,'#894630',true)

  const wisps=[
    [[-1.42,.34,-.049],[-1.588,.546,.06],[-1.56,.759,.162],[-1.477,.923,.143]],
    [[-1.175,.826,-.051],[-1.01,1.092,.035],[-1.054,1.321,.08],[-.963,1.492,.043]],
    [[-1.26,1.26,-.124],[-1.381,1.344,-.155],[-1.35,1.588,-.073]],
    [[-1.035,.241,.245],[-1.169,.438,.348],[-1.177,.738,.348],[-1.003,.847,.303],[-.811,.739,.214]],
    [[-.89,.803,.348],[-.994,.95,.348],[-.928,1.119,.322],[-.917,1.219,.269]],
    [[-.574,.999,.176],[-.427,1.189,.286],[-.436,1.461,.391],[-.275,1.753,.32],[-.32,2.01,.283]],
    [[-.637,1.411,.081],[-.763,1.603,.041],[-.838,1.746,.135],[-.957,1.846,.207],[-.982,2.105,.237]],
    [[-.785,2.043,.15],[-.706,2.085,.182],[-.588,2.154,.17],[-.576,2.292,.195]],
    [[-.54,1.152,.057],[-.442,1.117,-.152],[-.287,1.254,-.258],[-.206,1.475,-.221]],
    [[-.41,.75,.154],[-.187,.873,.23],[-.121,1.121,.268],[-.046,1.222,.351],[.005,1.502,.284]],
    [[-.115,1.109,.274],[-.17,1.223,.314],[-.144,1.467,.371]],
    [[.287,.792,.309],[.134,.928,.381],[.094,1.164,.432],[.248,1.4,.455],[.19,1.675,.346]],
    [[.453,1.139,.233],[.644,1.111,.331],[.788,1.278,.333],[.728,1.532,.313],[.804,1.709,.253]],
    [[.492,1.564,.171],[.59,1.705,.157],[.559,1.89,.181],[.647,2.061,.16]],
    [[.426,1.768,.209],[.342,1.88,.256],[.352,2.169,.316]],
    [[.56,.599,.271],[.527,.837,.439],[.597,1.044,.433],[.521,1.207,.269]],
    [[.85,.179,.263],[.964,.492,.36],[.851,.7,.277],[.873,.934,.326],[1,1.141,.329]],
    [[.908,.477,.336],[.974,.744,.33],[1.127,.831,.347],[1.029,1.14,.387]],
    [[1.197,.814,.046],[1.423,1.014,.015],[1.53,1.313,.087]],
    [[1.3,.28,.107],[1.478,.39,.13],[1.577,.707,.071],[1.453,.948,.051]],
    [[.183,.237,-.411],[.114,.41,-.385],[-.018,.51,-.303],[-.149,.887,-.285]],
    [[-.469,.217,-.209],[-.333,.399,-.289],[-.363,.616,-.235],[-.587,.758,-.154],[-.793,.496,-.13]]
  ]
  wisps.forEach((path,k)=>{
    const size=k===7||k===10||k===14?.014:r(.019,.039)
    limb(path.map((p,i)=>[...p,size*(1-i/(path.length-1))**.82+.0018]),6,path.length*3,pick(fiber))
  })
  // Clusters of lichen nestled in bark grooves with tiny, paired fronds.
  function clump(x,h,z,radius,squash){
    const center=vec(x,2.4-h,z)
    const c=col(pick(['#7c8c3f','#939c41','#637637','#768644','#637445']))
    const rows=[]
    for(let i=0;i<=4;i++) {
      const u=i*Math.PI/4
      const ring=[]
      for(let j=0;j<=7;j++){
        const v=tau*(j%7)/7
        const n=vec(Math.cos(v)*Math.sin(u),Math.cos(u),Math.sin(v)*Math.sin(u))
        const p=n.clone().multiply(vec(radius,radius*squash,radius*.81)).multiplyScalar(i===0||i===4?1:r(.88,1.13)).add(center)
        ring.push([p,n,col(c,.82+n.y*.36),j/7,i/4])
      }
      rows.push(ring)
      if(i>0) for(let j=0;j<7;j++){
        const upper=rows[i-1]
        if(i>1)moss(upper[j],upper[j+1],ring[j])
        if(i<4)moss(upper[j+1],ring[j+1],ring[j])
      }
    }
  }
  function frond(x,h,z,dir,L) {
    const path=[]
    for(let i=0;i<6;i++){
      const t=i/5
      const p=[x+dir*(Math.sin(t*2)*.14+t*.11)*L,h+.42*t*L,z+.121*L*t,.009*L*(1-.8*t)]
      path.push(p)
      if(!i)continue
      const v=vec(p[0],2.4-p[1],p[2])
      for(const s of [-1,1]){
        const width=L*(1-.49*t)
        const out=vec(s*.118,-.061+s*dir*.032,.05).multiplyScalar(width)
        const across=vec(.01,.054,.008).multiplyScalar(width)
        const at=(u,w,k)=>v.clone().addScaledVector(out,u).addScaledVector(across,w).add(vec(0,0,k*width))
        const normal=vec(.156,-.186,1).normalize()
        const c=col(pick(['#83a34d','#b5b856','#99b755','#6f9949']))
        const mid=[at(.53,0,.021),normal,col(c,1.21),.5,.5]
        const ring=[[0,0],[.68,.84],[.871,.75],[1.037,.274],[1.041,-.33],[.774,-.778],[.623,-.719]].map(([u,w])=>[at(u,w,0),normal,col(c,.61+.4*u),u,.5+.5*w])
        for(let j=0;j<ring.length;j++)leaf(ring[j],ring[(j+1)%ring.length],mid)
      }
    }
    limb(path,5,9,'#5d762d')
  }
  for(const [x,y,z,rad] of [[-1.33,.177,.244,.14],[-.983,.317,.376,.152],[-.69,.259,.382,.127],[-.686,.666,.28,.093],[.821,.187,.285,.153],[1.18,.232,.222,.134],[.594,.464,.326,.083],[-.573,.238,-.381,.162],[.414,.216,-.519,.132],[1.104,.148,-.231,.17],[-1.206,.187,-.12,.171]]) {
    clump(x,y,z,rad,.82)
    for(let i=0;i<4;i++) clump(x+r(-.93,.93)*rad,y+r(-.78,.83)*rad,z+r(-.4,.28)*rad,rad*r(.42,.76),r(.63,1.13))
  }
  frond(-1.29,.181,.302,-1,.91)
  frond(-.99,.354,.453,-1,1.17)
  frond(-.65,.276,.424,1,.87)
  frond(.86,.209,.364,1,1.17)
  frond(1.26,.211,.256,1,.86)
  frond(-.589,.253,-.426,-1,.87)
  frond(.499,.235,-.541,1,1.06)

  let low=Infinity
  for(const {mat,position,normal,color,uv} of surfaces){
    const g=new THREE.BufferGeometry()
    for(const [key,value,count] of [['position',position,3],['normal',normal,3],['color',color,3],['uv',uv,2]])g.setAttribute(key,new THREE.Float32BufferAttribute(value,count))
    g.computeBoundingBox()
    low=Math.min(low,g.boundingBox.min.y)
    const mesh=new THREE.Mesh(g,mat)
    mesh.name=mat.name
    root.add(mesh)
  }
  for(const mesh of root.children) mesh.geometry.translate(0,-low,0)
  return root
}
