import * as THREE from 'three'

// 속 빈 나무 — an old pollard. The foot of the hollow is at the ground pivot.
export const view = [.435,.42,1]

const {sin,cos,PI,pow,abs,max,min,floor} = Math
const tau = PI*2
const mix=(a,b,t)=>a+(b-a)*t
const clamp=t=>max(0,min(t,1))
const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
const V=(x,y,z)=>new THREE.Vector3(x,y,z)
const C=h=>new THREE.Color(h)
const tone=(a,f)=>a.clone().multiplyScalar(f)
const fade=(a,b,f)=>a.clone().lerp(b,clamp(f))
const radial=a=>V(sin(a),0,cos(a))
const side=a=>V(cos(a),0,-sin(a))

export function createProp(){
  const root=new THREE.Group()
  root.name='Hollow pollard'
  const parts=[]
  function finish(name,roughness){
    const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true})
    const batch={mat,pos:[],col:[],uv:[],idx:[]}
    parts.push(batch)
    return batch
  }
  function grid(batch,n,m,sample,reverse=false){
    const first=batch.pos.length/3
    for(let i=0;i<=n;i++) for(let j=0;j<=m;j++){
      const [p,c]=sample(i/n,j/m,i,j)
      batch.pos.push(p.x,p.y,p.z)
      batch.col.push(c.r,c.g,c.b)
      batch.uv.push(i/n,j/m)
      if(i===n||j===m) continue
      const k=first+i*(m+1)+j,b=k+m+1
      if(reverse) batch.idx.push(k,k+1,b,b,k+1,b+1)
      else batch.idx.push(k,b,k+1,b,b+1,k+1)
    }
  }
  const bark=finish('Warm furrowed chestnut bark',.89)
  const cut=finish('Weathered honey heartwood',.82)
  const moss=finish('Soft olive cushion moss',.96)
  const shelf=finish('Apricot bracket fungi',.75)
  const inside=finish('Charcoal inner bark',.98)
  const low=C(0x462a23),mid=C(0x774332),high=C(0xa26b48)
  const cream=C(0xecbe77), gold=C(0xc0874e), ochre=C(0x94512e)
  const dark=C(0x281a1a),soil=C(0x372225)
  const herb=C(0x5a772e),lime=C(0x9bb03b),forest=C(0x304825)
  const front=.26
  const yRows=[0,.076,.184,.37,.55,.74,.92,1.1,1.29,1.47,1.63,1.77,1.92,2.086,2.22,2.39,2.54,2.68,2.78]
  const widths=[.805,.646,.471,.641,.789,.833,.79,.747,.723,.655,.539,.403,.255,.433,.589,.731,.832,.843,.857]
  const count=80, left=29, right=51, bottom=2, top=12
  const last=yRows.length-1
  function body(i,j){
    const a=tau*(i/count-.5), w=widths[j]
    const f=abs(i-count/2)/11, y0=yRows[j]
    const corner=clamp(f)**2
    const cutOffset=j===2 ? .132*corner-.043 : j===12 ? .165*(1-corner)-.032
      : j===13 ? .111*(1-corner) : j===3 ? .046*corner : 0
    const q=f<=1 ? f : max(0,1-(f-1)*.407)
    const edgeInfluence=1-ease(1,2.25,f)
    const theta=a+front+Math.sign(a)*(w-11*tau/count)*q+
      .072*sin(y0*2.73+1.9*a)+.027*cos(7*a+3.3*y0)+.041*sin(4.76*y0)*edgeInfluence
    const tooth=.59*sin(3*a+1.2)+.42*cos(5*a+1.06)+.21*sin(a*9-.54)+.09*sin(18*a+1)
        +.64*pow(max(0,cos(7*a+.37)),8)
    const y=y0+cutOffset*edgeInfluence+.029*sin(3.6*y0+a*4)*ease(0,.23,y0)
      +ease(2.15,2.86,y0)*(.311*tooth-.04)
    const fluting=[-.055,-.005,.026,.018][i%4]
    const grooves=.018*sin(i*.5+y*2.43)+.014*sin(i*1.806-1.1*y)
    const radius=.585+.195*pow(1-clamp(y/2.55),1.4)+.285*pow(1-clamp(y/.92),2.3)
      +.041*sin(a*5+y*1.33)+.035*cos(a*3-1.32*y)+.022*sin(a*8-y*1.63)
    const corrugate=(.93+.28*sin(y*3+floor(i/4)*2.4))*fluting+grooves
    const center=V(-.094*sin(y*2.2)+.021*y,y,-.15*ease(1,2.5,y)+.026*sin(3*y))
    const r=radial(theta)
    const outer=center.clone().addScaledVector(r,radius+corrugate)
    const inner=center.clone().addScaledVector(r,.74*radius-.064+(.44*corrugate))
    const pigment=fade(fade(low,mid,ease(0,.88,y)),high,.63*ease(.8,2.9,y))
    const stroke=.95+.12*sin(i*3.4+.89*y)+.077*sin(y*4+1.7*i)+.051*cos(.55*i+7*y)
    const accent=[.35,.84,1.33,1.07][i%4]
    const c=tone(pigment,stroke*accent*(.91+.21*ease(2.5,3,y)))
    const shaded=tone(fade(dark,low,ease(1.4,2.99,y)),stroke*accent*(.56+.49*ease(.05,2.46,y)))
    return {outer,inner,c,shaded,r,theta}
  }
  const shell=Array.from({length:count+1},(_,i)=>yRows.map((_,j)=>body(i%count,j)))
  function rectangle(a,b,c,d){
    for (const external of [true,false]) grid(external?bark:inside,b-a,d-c,(u,v,i,j)=>{
      const node=shell[a+i][c+j]
      return external ? [node.outer,node.c] : [node.inner,node.shaded]
    },!external)
  }
  rectangle(0,count,0,bottom)
  rectangle(0,left,bottom,top)
  rectangle(right,count,bottom,top)
  rectangle(0,count,top,last)
  // The doorway is a true opening, with a rolled, weather-polished edge.
  const edge=[]
  for(let i=left;i<right;i++)edge.push([i,bottom])
  for(let j=bottom;j<top;j++)edge.push([right,j])
  for(let i=right;i>left;i--)edge.push([i,top])
  for(let j=top;j>bottom;j--)edge.push([left,j])
  const ringColors=[mid,high,cream,ochre,low,soil]
  grid(cut,edge.length,5,(u,v,i,j)=>{
    const [a,b]=edge[i%edge.length], {outer,inner}=shell[a][b]
    const p=outer.clone().lerp(inner,[0,.086,.254,.44,.84,1][j])
    const middle=V(-.048,1.09,0)
    const axis=side(front),toward=middle.clone().sub(p)
    const n=axis.multiplyScalar(toward.dot(axis))
    n.y=toward.y*.65
    p.addScaledVector(n.normalize(),[0,.067,.105,.093,.04,0][j])
    const wear=.82+.17*sin(11*tau*u+v*.44)+.08*cos(5*tau*u)+.11*sin(24*tau*u)
    return [p,tone(ringColors[j],wear)]
  })
  // A broken crown exposes the latewood and earlywood bands across its torn lip.
  const annulus=[mid,high,cream,gold,cream,gold,ochre,low]
  grid(cut,count,7,(u,v,i,j)=>{
    const {outer,inner}=shell[i][last]
    const p=outer.clone().lerp(inner,[0,.059,.176,.415,.506,.75,.92,1][j])
    p.y+=.036*sin(PI*v)
    const split=(i%4===0?1-.45*(1-v):1)*(.95+.17*sin(15*u*tau)+.09*cos(4*u*tau))
    return [p,tone(annulus[j],split)]
  })
  grid(inside,count,3,(u,v,i)=>{
    const {outer}=shell[i][0]
    const p=outer.clone().multiplyScalar(1-.9999*v)
    p.y=.006+.025*v*v
    return [p,tone(soil,.235+.41*v+.062*sin(i*.847))]
  })
  grid(inside,count,1,(u,v,i)=>[shell[i][0].outer.clone().multiplyScalar(1-.9999*v),soil],true)

  function spline(keys,t){
    const x=clamp(t)*(keys.length-1), n=min(keys.length-2,floor(x)),s=x-n
    const a=keys[max(0,n-1)],b=keys[n],c=keys[n+1],d=keys[min(n+2,keys.length-1)]
    return b.map((k,i)=>k+.5*s*(c[i]-a[i]+s*(2*a[i]-5*k+4*c[i]-d[i]+s*(3*(k-c[i])+d[i]-a[i]))))
  }
  // Individual buttress roots flare along a twisting keel and meet the floor
  // along an entire footprint rather than touching it at a round tube tip.
  function rootFlare(a,length,width,h,bend,greenery){
    function point(t,s,raise=0){
      const angle=a+bend*sin(t*2.58)+.072*sin(t*6.48+a)
      const d=mix(.768,length,t)
      const w=width*(1-pow(t,1.9))*(.92+.1*sin(t*7+a))+.007
      const height=(h*pow(1-t,3.2)+.155*sin(t*PI)+.011)*(1+.17*cos(t*11+a*4))
      const rr=radial(angle).multiplyScalar(d)
      rr.addScaledVector(side(angle),w*sin(s)*(.93+.08*cos(s*3+t*7)))
      rr.y=max(0,(height+raise)*cos(s)*(1+.1*sin(s*6-t*3+a)))
      rr.addScaledVector(radial(angle),-.174*rr.y*pow(1-t,2))
      return rr
    }
    grid(bark,10,10,(u,t)=>{
      const s=PI*(u-.5)
      const q=.87+.15*sin(t*6.8-a)+.16*cos(s*7-t*4)+.13*sin(s*4+a)
      return [point(t,s),tone(fade(low,high,.56*cos(s)*(.6+.4*sin((1-t)*PI))),q)]
    },true)
    grid(bark,1,10,(u,v)=>[point(v,PI*(u-.5)),low])
    if(greenery) grid(moss,7,9,(u,v)=>{
      const t=.19+v*.66
      const s=.125*sin(a*5+t*9)+(u-.5)*(1.5+.31*sin(a+13*t))*pow(.003+sin(v*PI),.38)
      const falloff=sin(PI*u)*sin(PI*v)
      return [point(t,s,.067*pow(falloff,.46)-.007),tone(fade(forest,lime,.36+.53*falloff),.83+.19*sin(a*7+t*15-3*u)+.1*cos(18*s))]
    },true)
  }
  for(const k of [
    [-.77,1.52,.305,1.31,-.154,1],[1.189,1.61,.363,1.26,.153,1],[1.87,1.47,.289,1.26,-.14,0],
    [2.45,1.31,.278,1.38,-.081,1],[3.16,1.62,.395,1.46,.14,0],[3.97,1.37,.289,1.11,.06,1],
    [4.56,1.54,.353,1.3,-.19,1],[5.126,1.21,.233,.94,.129,0]
  ])rootFlare(...k)

  // Limbs and knots.
  function limb(keys,seed,major=false){
    const n=major?24:16, m=(keys.length-1)*4
    const frames=[]
    let N=V(.08,0,1)
    for(let k=0;k<=m;k++){
      const t=k/m
      const [x,y,z,r]=spline(keys,t)
      const tangent=V(...spline(keys,t+.001)).sub(V(...spline(keys,t-.001))).normalize()
      N=N.clone().addScaledVector(tangent,-N.dot(tangent)).normalize()
      const B=tangent.clone().cross(N)
      frames.push({p:V(x,y,z),r,tangent,N,B})
    }
    function point(i,k){
      const {p,r,tangent,N,B}=frames[k],u=i/n,v=k/m
      const a=u*tau+.172*sin(seed+v*4)+.21*v
      const w=r*(1+.085*sin(a*3+v*4+seed)+.06*cos(5*a+v*2)+[-.098,.022,.075,.012][i%4])
      const tip=(.27*sin(3*a)+.23*sin(7*a)+.118*cos(a))*r*ease(.71,1,v)
      return p.clone().addScaledVector(N,w*cos(a)).addScaledVector(B,w*sin(a)).addScaledVector(tangent,tip)
    }
    grid(bark,n,m,(u,v,i,k)=>{
      const tint=[.41,.95,1.24,.97][i%4]*(.89+.16*sin(tau*5*u-3*v+seed)+.09*sin(15*v+6*u))
      return [point(i,k),tone(fade(mid,high,.42+.32*v+.17*sin(3*tau*u)),tint*mix(.23,1,ease(0,.255,v)))]
    })
    if(major)for(let i=1;i<n;i+=4){
      const start=2+(i*3)%5,len=m-start-1-(i*7)%4
      grid(bark,3,len,(u,v,l,k)=>{
        const j=start+k,a=point(i,j),b=point(i+1,j)
        const spread=pow(sin(PI*v)+.006,.72)
        const x=.42+.162*sin(seed+v*6+i)+spread*[-.226,-.023,.019,.202][l]
        const p=a.lerp(b,x)
        p.addScaledVector(p.clone().sub(frames[j].p),.027)
        return [p,tone([mid,low,high,high][l],[.87,.93,1.42,.89][l])]
      })
    }
    const rings=[mid,cream,gold,high,cream,gold,ochre]
    grid(cut,n,6,(u,v,i,k)=>{
      const {p,r,tangent,N}=frames[m]
      const tip=point(i,m).lerp(p,[0,.104,.34,.57,.68,.903,.9995][k])
      tip.addScaledVector(tangent,r*.105*sin(PI*v)).addScaledVector(N,.09*r*v)
      return [tip,tone(rings[k],.97+.13*cos(7*tau*u))]
    })
  }
  limb([[-.416,1.46,-.17,.195],[-.636,1.76,-.085,.332],[-.944,2.01,.008,.288],
    [-1.22,2.42,.05,.244],[-1.25,2.81,.12,.213],[-1.46,3.225,.167,.144],[-1.41,3.551,.211,.111]],.7,true)
  limb([[-1.204,2.387,.04,.177],[-1.49,2.548,.125,.137],[-1.752,2.553,.066,.096],[-1.953,2.754,.033,.063]],3.1)
  limb([[-1.39,3.094,.16,.097],[-1.19,3.232,.206,.074],[-1.07,3.415,.31,.052]],1.8)
  limb([[.411,1.092,-.334,.191],[.651,1.446,-.269,.35],[.935,1.551,-.26,.313],
    [1.261,1.818,-.187,.259],[1.451,2.25,-.14,.194],[1.69,2.396,-.069,.147]],2.38,true)
  limb([[1.215,1.782,-.216,.184],[1.154,2.082,-.147,.161],[1.19,2.393,-.111,.097],[1.099,2.583,-.058,.065]],4)
  limb([[.04,2.129,-.593,.173],[.29,2.551,-.598,.284],[.425,2.859,-.667,.215],[.717,3.145,-.629,.136]],3.22,true)
  limb([[-.328,2.192,.217,.13],[-.484,2.416,.343,.192],[-.602,2.546,.467,.15]],5.2)
  limb([[1.187,1.752,-.104,.151],[1.269,1.838,.042,.113],[1.284,1.913,.124,.079]],1.24)

  // Living seams of moss follow the bark, spreading around the hollow and rim.
  function surface(x,y){
    const i=floor(x),j=floor(y),a=x-i,b=y-j
    const at=k=>shell[i][k].outer.clone().lerp(shell[i+1][k].outer,a)
    return [at(j).lerp(at(j+1),b),shell[i][j].r]
  }
  // Short, tapering strips of torn cambium along the split bark.
  for(let i=0;i<80;i+=4){
    const j0=i>=28&&i<52 ? 13 : 1+(i*7)%6
    const len=min(18-j0,6+(i*7)%11)
    grid(bark,3,len,(u,v,l,k)=>{
      const x=i+.49+.172*sin(i+6*v)+[-.243,-.036,.034,.14][l]*pow(.002+sin(v*PI),.6)
      const a=shell[i][j0+k], b=shell[i+1][j0+k]
      const p=a.outer.clone().lerp(b.outer,x-i).addScaledVector(a.r,.003)
      return [p,tone([low,soil,high,mid][l],.83+.21*v)]
    })
  }
  function growth(x,y,w,h,seed){
    grid(moss,w>3?22:13,w>3?7:4,(u,v)=>{
      const a=u*tau, warp=(.972+.126*sin(seed+3*a)+.1*cos(5*a-seed))*(v+.0001)
      const i=x+w*warp*cos(a), j=y+h*warp*sin(a)
      const [p,r]=surface(i,j)
      const wave=.081+.021*cos(seed+2*i+.63*j)+.015*sin(1.2*i-2*j)
      const edgePower=pow(1-pow(v,3.6),.75)
      p.addScaledVector(r,wave*edgePower-.016)
      const color=fade(forest,herb,edgePower)
      return [p,tone(fade(color,lime,(.45+.39*warp*sin(a))*edgePower),.81+.16*sin(seed+j*1.75+i*.74)+.14*cos(2*i+j*.64))]
    },true)
  }
  for(const k of [
    [56,10.9,4.2,2.54,.941],[55,12.7,3.27,1.92,.77],[52.8,9.4,1.18,1.17,2.1],
    [24,7,4.21,3.27,2.5],[26,4.34,2.33,1.7,.82],[26,10.3,1.6,1.34,1.2],
    [33,14.36,6.01,1.79,1.5],[28,13.7,2.94,1.61,.6],[37.9,15.6,2.45,1.35,1.6],
    [70,5,5,3.23,1.4],[68,8,2.6,1.65,.24],[12,13.2,4.33,2.68,3.1],[15.8,11.5,2.03,1.47,2.6],
    [58,4.7,5,2.8,1.16],[63,3.32,2.71,1.48,.35],[9,3,4,2.16,.88]
  ])growth(...k)

  function conk(i,j,span,depth,seed,offset=-.062){
    const {outer,r,theta}=shell[i][j]
    const axis=side(theta),p=outer.clone().addScaledVector(r,offset)
    const colors=[ochre,C(0xc47336),C(0xe89742),C(0xbd5827),C(0xf09743),C(0xffdb8c),C(0xffe6b2),C(0xae6235)]
    grid(shelf,16,7,(u,v,k,l)=>{
      const t=(u-.5)*PI*1.155
      const s=[.004,.22,.49,.65,.82,.97,1,.005][l]
      const a=s*(.967+.038*cos(4.2*t+seed)+.035*sin(8*t))
      const q=p.clone().addScaledVector(axis,span*a*sin(t)).addScaledVector(r,depth*a*cos(t))
      q.y+=span*([.36,.35,.323,.255,.234,.125,.04,-.245][l]+.16*a*sin(1.43*t+seed)+.04*a*cos(6*t))
      return [q,tone(colors[l],.921+.113*sin(seed+t*3.11)+.039*cos(k*2))]
    },true)
  }
  conk(54,8,.302,.384,.22)
  conk(56,7,.232,.326,.8)
  conk(54,6,.147,.289,.3,.084)
  conk(27,11,.196,.293,1.5,.018)
  conk(25,10,.144,.237,3.25,.049)
  conk(8,5,.261,.359,1.445)
  conk(10,4,.166,.269,1.986)
  for(const {mat,pos,col,uv,idx} of parts){
    const geo=new THREE.BufferGeometry()
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    const mesh=new THREE.Mesh(geo,mat)
    mesh.name=mat.name
    root.add(mesh)
  }
  return root
}
