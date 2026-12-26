import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// 떠밀려온 유목 — the thicker, hollow end lies to the right. Beach plane at Y=0.
export const view = [.57,.416,1]
const tau=2*Math.PI, {cos,sin}=Math
const c=x=>new THREE.Color(x), v=(...xyz)=>new THREE.Vector3(...xyz)
const blend=THREE.MathUtils.lerp, smooth=THREE.MathUtils.smoothstep

function saltGrain(rand) {
  if(typeof document==='undefined') return null
  const cv=document.createElement('canvas')
  cv.width=512; cv.height=1024
  const ctx=cv.getContext('2d')
  ctx.fillStyle='#fcf0da'
  ctx.fillRect(0,0,512,1024)
  // Splinters running with the fibres, wrapping the circular seam.
  for (let i=0;i<450;i++) {
    const x=rand()*512,y=rand()*1210-182,h=41+rand()*437,w=rand()**2*9+1
    const line=t=>x+11*sin(t*.013+x*.017)+4*sin(t*.028-x*.037)+6*cos(t*.005+x*.029)
    ctx.globalAlpha=.22+rand()*.41
    ctx.fillStyle=['#bd9262','#c39768','#fffbec','#dcbe97','#99704e','#faf2e5'][i%6]
    for (const offset of (x<30?[0,512]:x>482?[0,-512]:[0])) {
      ctx.beginPath()
      for(let j=0;j<=18;j++) ctx.lineTo(offset+line(y+h*j/18),y+h*j/18)
      for(let j=18;j>=0;j--) ctx.lineTo(offset+line(y+h*j/18)+w*sin(Math.PI*j/18),y+h*j/18)
      ctx.fill()
    }
  }
  const map=new THREE.CanvasTexture(cv)
  map.anisotropy=4
  map.colorSpace=THREE.SRGBColorSpace
  map.wrapS=THREE.RepeatWrapping
  return map
}

function patch(nx,ny,fn,wrap=true) {
  const geo=new THREE.BufferGeometry(),pos=[],uv=[],col=[],tris=[]
  for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++){
    const [p,tint,u=i/nx,w=j/ny]=fn(i/nx,j/ny,i,j)
    pos.push(p.x,Math.max(0,p.y),p.z)
    uv.push(u,w);col.push(tint.r,tint.g,tint.b)
    const a=i+j*(nx+1)
    if(i<nx&&j<ny)tris.push(a,a+1,a+nx+1,a+nx+1,a+1,a+nx+2)
  }
  for (const [name,arr,k] of [['position',pos,3],['color',col,3],['uv',uv,2]]) {
    geo.setAttribute(name,new THREE.Float32BufferAttribute(arr,k))
  }
  geo.setIndex(tris)
  geo.computeVertexNormals()
  if(wrap)for(let j=0;j<=ny;j++) {
    const k=j*(nx+1),a=geo.attributes.normal
    const n=v().fromBufferAttribute(a,k).add(v().fromBufferAttribute(a,k+nx)).normalize()
    a.setXYZ(k,n.x,n.y,n.z);a.setXYZ(k+nx,n.x,n.y,n.z)
  }
  return geo
}

export function createProp() {
  let seed=63175
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const root=new THREE.Group(),timber=[],cut=[],shell=[]
  root.name='Salt bleached driftwood'
  function limb(points,n,steps,offset,twist=1,open=false) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>v(p[0],p[1],p[2])))
    const width=new THREE.CatmullRomCurve3(points.map((p,i)=>v(p[3],i,0)),false,'catmullrom',.4)
    const axes=[]
    let side=v(0,0,1)
    for(let j=0;j<=steps;j++){
      const t=j/steps,dir=curve.getTangent(t),ctr=curve.getPoint(t)
      const up=side.clone().cross(dir).normalize()
      side=dir.clone().cross(up).normalize()
      axes.push({dir,ctr,up,side,r:width.getPoint(t).x*(open?1:.27+.73*smooth(t,0,.21))})
    }
    const rings=(u,j)=>{
      const {ctr,r,up,side,dir}=axes[j],t=j/steps
      const a=u*tau,phi=a+offset
      const spin=twist*(.68*t+.295*sin(5.6*t+offset)+.114*cos(11*t))+.064*sin(phi*4+3*t)
      const theta=a+spin
      const flute=cos(5*phi-.9*t+.48*sin(13*t+phi))*.083+.051*sin(phi*9+5*t)
      const deep=Math.pow(.5+.5*cos(phi*7+.56*sin(10*t+phi)),4)
      const radius=r*(1+flute+.072*sin(3*phi+4*t)-.10*deep)
      const rim=smooth(t,.80,1)-smooth(1-t,.83,1)
      const crack=.23*sin(5*phi)+.18*sin(8*phi)-.4*Math.pow(.5+.5*sin(4*phi),7)
      const p=ctr.clone().addScaledVector(up,cos(theta)*radius)
        .addScaledVector(side,sin(theta)*radius*(.91+.12*cos(t*5)))
        .addScaledVector(dir,r*rim*crack)
      const tint=c(0x795640).lerp(c(0xeec68e),.45+.46*cos(theta))
      tint.lerp(c(0x617074),.75*(1-smooth(p.y,.036,.195)))
      const light=1+flute*1.69-deep*.37+.095*sin(6*phi-t*8)
      tint.multiplyScalar(light*(open?1:.63+.37*smooth(t,.02,.36))*(.61+.31*smooth(p.y,.01,.126)))
      return [p,tint,u+offset*.7,t]
    }
    timber.push(patch(n,steps,(u,t,i,j)=>rings(u,j)))
    // Rings of end grain fold into the broken heartwood instead of ending in a saw cut.
    for (const end of (open?[0,1]:[1])) {
      const j=end*steps,{ctr,dir,r,up}=axes[j]
      const lip=open&&end===1
      const layers=lip ?
        [[1,0,0xc29566],[.963,.029,0xffe9b1],[.883,.015,0xe2b37d],[.818,0,0xc79562],
         [.769,.009,0xf8d399],[.698,.006,0xe6b67e],[.641,-.024,0xffd99b],
         [.564,-.083,0xa76d43],[.536,-.30,0x724226],[.484,-.58,0x472a22],[.374,-.77,0x33211c],[0,-.91,0x311e19]]
        : [[1,0,0xa47649],[.932,.031,0xffe0ae],[.796,.01,0xe6bb86],[.67,-.004,0xc5915c],
          [.574,-.002,0xeab379],[.41,-.041,0xac7043],[.325,-.043,0xda9f61],[0,-.089,0x99613e]]
      cut.push(patch(n,layers.length-1,(u,t,i,k)=>{
        const [rad,push,tone]=layers[k]
        const a=(end?u:1-u),outer=rings(a,j)[0].sub(ctr)
        const p=ctr.clone().addScaledVector(outer,rad).addScaledVector(dir,push*r*(end?1:-1))
          .addScaledVector(up,.16*r*(1-rad))
        const shade=1-.36*Math.pow(.5+.5*sin(a*tau*5+.05*k),9)
        return [p,c(tone).multiplyScalar(shade)]
      }))
    }
    // Fine dark checks have a lifted, pale side where the fibres have split.
    const check=(a,from,to,w)=>{
      cut.push(patch(3,to-from,(u,t,i,j)=>{
        const width=.79*w*(.013+sin(Math.PI*t)**.75)
        const at=a+.011*sin(t*5+offset)+.009*t+width*(u-.5)
        const x=Math.floor(at*n),f=at*n-x
        const p=rings(x/n,from+j)[0].lerp(rings((x+1)/n,from+j)[0],f)
        const {ctr,r}=axes[from+j]
        p.addScaledVector(p.clone().sub(ctr),(.0027+(i===2?.0023:0))/r)
        return [p,c([0x986743,0x714c34,0x815837,0xeec49a][i])]
      },false))
    }
    if(open)for(let i=0;i<10;i++){
      const start=Math.floor(steps*rand()*.6)
      const stop=Math.min(steps,Math.floor(start+steps*(.25+.33*rand())))
      check(rand()*.51-.11,start,stop,.012+rand()*.02)
    }
    return {axes,rings,n,steps}
  }
  const trunk=limb([
    [-1.087,.061,-.125,.047],[-.894,.099,-.069,.089],[-.676,.136,.017,.126],
    [-.438,.197,.012,.153],[-.213,.283,-.036,.147],[.044,.299,-.022,.166],
    [.301,.249,.026,.193],[.504,.20,.038,.219],[.693,.205,.046,.196],[.868,.249,.112,.177]
  ],40,50,.03,1.26,true)
  // Long scoured fork, small broken shoots and spreading root toes.
  limb([[-.288,.218,.012,.117],[-.441,.298,-.032,.118],[-.52,.431,-.098,.081],
    [-.631,.531,-.163,.059],[-.793,.59,-.181,.041],[-.941,.66,-.193,.019]],22,21,1.03,1.1)
  limb([[-.6,.50,-.143,.057],[-.608,.618,-.19,.046],[-.548,.729,-.238,.024]],14,8,3.24,.81)
  limb([[-.312,.212,.026,.108],[-.456,.181,.123,.081],[-.557,.148,.236,.068],
    [-.687,.071,.30,.047],[-.803,.028,.347,.029]],18,16,.108,1.1)
  limb([[-.666,.114,-.002,.107],[-.808,.099,-.131,.059],[-.84,.098,-.257,.046],[-.951,.086,-.356,.019]],15,10,5.11)
  limb([[.049,.289,-.021,.12],[.168,.313,-.11,.117],[.25,.352,-.25,.091],
    [.334,.238,-.4,.069],[.442,.109,-.417,.046],[.579,.031,-.481,.031]],20,18,.17,.84)
  limb([[.182,.262,.012,.124],[.337,.344,-.012,.126],[.454,.491,-.015,.094],
    [.496,.629,.008,.068],[.603,.738,.017,.047],[.779,.801,-.04,.026]],24,21,4.31,.98)
  limb([[.465,.578,.005,.057],[.455,.686,.011,.041],[.422,.739,-.019,.029]],14,8,4.81,.7)
  limb([[.406,.182,.043,.126],[.596,.126,.182,.091],[.734,.082,.287,.078],
    [.916,.075,.366,.053],[1.055,.137,.314,.029]],20,15,2.76,1.28)
  limb([[.62,.164,.006,.139],[.715,.127,-.127,.097],[.884,.075,-.191,.073],
    [.971,.046,-.249,.052]],18,13,1.17,.75)
  limb([[.705,.233,.06,.101],[.752,.316,-.019,.071],[.851,.445,-.016,.045],
    [.837,.513,.031,.034]],16,11,2.44,1.14)
  limb([[-.099,.26,.061,.074],[-.077,.317,.128,.063],[-.129,.389,.182,.046]],14,9,2.15)
  // Small communities of acorn barnacles settled in the sheltered channels.
  function barnacle(u,j,r) {
    const origin=trunk.rings(u,j)[0],{ctr,dir}=trunk.axes[j]
    const n=origin.clone().sub(ctr).normalize(),side=n.clone().cross(dir).normalize()
    const profile=[[-.58,.68,0x69523a],[.034,1.18,0x9c7350],[.21,1,0xc79c68],
      [.69,.66,0xf9ecd8],[.76,.48,0xfff8e2],[.58,.36,0x855839],[.23,0,0x44332a]]
    shell.push(patch(10,profile.length-1,(u,v,i,k)=>{
      const [h,w,col]=profile[k],a=tau*u
      const radius=r*w*(i%2?.84:1)
      const p=origin.clone().addScaledVector(n,h*r).addScaledVector(side,radius*sin(a))
        .addScaledVector(dir,radius*cos(a))
      return [p,c(col).multiplyScalar(i%2?.86:1)]
    }))
  }
  for (const p of [[.151,40,.037],[.199,40,.025],[.177,41,.021],[.185,39,.026],
    [.212,38,.018],[.12,41,.022],[.139,42,.029],[.10,43,.013],[.188,44,.029],
    [.161,45,.017],[.158,11,.032],[.21,11,.022],[.18,12,.021],[.135,13,.016]]) barnacle(...p)
  for(const [parts,name,map] of [[timber,'Salt washed hardwood fibres',saltGrain(rand)],
    [cut,'Checked and hollow heartwood',null],[shell,'Chalk and ochre barnacle plates',null]]) {
    const mat=new THREE.MeshStandardMaterial({name,map,vertexColors:true,roughness:.88})
    const obj=new THREE.Mesh(mergeGeometries(parts),mat)
    obj.name=name
    root.add(obj)
  }
  return root
}
