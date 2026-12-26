import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const view = [1.04, .77, 1.19]

export function createProp() {
  const bed = new THREE.Group()
  bed.name = 'Iron single bed'
  const PI = Math.PI, V = (x,y,z)=>new THREE.Vector3(x,y,z)
  function material(name,color,roughness=.78,metalness=0) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness})
  }
  const iron = material('Bottle blue japanned iron',0x205157,.34,.43)
  const dark = material('Blued angle iron',0x18383e,.45,.49)
  const gilt = material('Polished brass highlights',0xe6b362,.28,.77)
  const cast = material('Mellowed cast brass',0xb47736,.43,.67)
  const ash = material('Steamed ash laths',0x956043)
  const tick = material('Oatmeal mattress ticking',0xd8bc92)
  const cord = material('Caramel cotton welting',0xb08b5e)
  const white = material('Washed unbleached linen',0xe8d4ac,.94)
  const seam = material('Cotton pillow cord',0xe1bc85)
  const red = material('Madder wool coverlet',0xa84131,.94)
  const turn = material('Folded percale',0xf8e5be,.92)
  const pip = material('Wool blanket binding',0x732b27,.87)
  function part(g,m,x=0,y=0,z=0) {
    const o = new THREE.Mesh(g,m)
    o.position.set(x,y,z)
    bed.add(o)
    return o
  }
  const box = (x,y,z,w,h,d,r,m)=>part(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z)
  function rod(a,b,r,m,sides=10) {
    const v = V(...b).sub(V(...a))
    const p = part(new THREE.CylinderGeometry(r,r,v.length(),sides),m,...V(...a).lerp(V(...b),.5).toArray())
    p.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())
    return p
  }
  function turning(x,y,z,profile,m,n=14) {
    const g=new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),n)
    g.normalizeNormals()
    return part(g,m,x,y,z)
  }
  function tube(path,r,m,segments,sides=7,closed=false) {
    const curve = new THREE.CatmullRomCurve3(path.map(p=>V(...p)),closed)
    return part(new THREE.TubeGeometry(curve,segments,r,sides,closed),m)
  }
  // Two keyed angle irons, the dovetailed rail sockets and the sprung laths.
  for(const s of [-1,1]){
    box(.451*s,.353,0,.037,.071,1.972,.005,iron)
    box(.428*s,.328,0,.061,.016,1.97,.003,dark)
    for(const z of [-.94,.94]){
      box(s*.458,.352,z,.047,.082,.068,.005,dark)
      for(const y of [.334,.372]) rod([s*.48,y,z],[s*.488,y,z],.008,cast,6)
    }
  }
  for(let j=0;j<13;j++)box(0,.354,(j-6)*.147,.874,.036,.091,0,ash)
  for(const end of [-1,1]){
    const z = .99*end, head = end<0
    const H = head?1.108:.762
    const arch = x=>H+(head?.094:.079)*(1-(x/.47)**2)-.045
    for(const s of [-1,1]){
      const x = .47*s
      rod([x,.049,z],[x,H,z],.023,iron,14)
      turning(x,0,z,[[0,0],[0,.031],[.009,.033],[.019,.031],[.026,.024],[.043,.021],[.053,.025],[.061,.025]],cast)
      turning(x,.062,z,[[0,.024],[.015,.026],[.038,.021],[.098,.023]],dark)
      for(const at of [.35,.43,H-.058]){
        turning(x,at,z,[[-.03,.023],[-.027,.031],[-.022,.031],[-.018,.028],[.018,.028],[.022,.031],[.028,.03],[.03,.023]],at==.35?dark:cast,12)
      }
      turning(x,H-.027,z,[[0,.023],[.016,.02],[.029,.031],[.033,.031],[.043,.017],[.055,.014]],gilt)
      part(new THREE.SphereGeometry(.043,16,10),gilt,x,H+.066,z)
      turning(x,H+.105,z,[[0,.01],[.005,.012],[.011,0]],cast)
    }
    rod([-.465,.351,z],[.465,.351,z],.019,dark,12)
    rod([-.465,.429,z],[.465,.429,z],.014,iron,12)
    const arc = Array.from({length:11},(_,i)=>{let x=(i-5)*.094;return [x,arch(x),z]})
    tube(arc,.017,gilt,22,12)
    tube(arc.map(([x,y])=>[x,y-.065,z]),.009,iron,22,8)
    for(let i=-3;i<=3;i++){
      const x = i*.118, y = arch(x)
      rod([x,.433,z],[x,y-.012,z],i===0?.012:.009,iron,9)
      turning(x,y-.065,z,[[-.024,.009],[-.014,.014],[0,.021],[.014,.014],[.023,.009]],cast,9)
      turning(x,.434,z,[[-.01,.016],[.012,.016],[.021,.01]],cast,8)
    }
    // A pair of bent-iron lyres behind a pressed brass flower.
    const mid = arch(0)-.19
    for(const s of [-1,1]) {
      const path = [[.119,-.052],[.154,-.069],[.19,-.04],[.186,.019],[.134,.068],[.069,.057],[0,-.004],[.054,-.07],[.128,-.122],[.208,-.133],[.278,-.11],[.314,-.047],[.312,.018],[.276,.045],[.241,.027],[.236,0]]
      tube(path.map(([x,h])=>[x*s,mid+h,z+.013*end]),.0085,iron,36,7)
      for(const [x,h] of [path[0],path.at(-1)]) part(new THREE.SphereGeometry(.013,8,6),gilt,x*s,mid+h,z+.013*end)
    }
    rod([0,mid,z-.027],[0,mid,z+.027],.043,cast,12)
    for(const f of [-1,1]){
      const rose=part(new THREE.SphereGeometry(.031,12,7),gilt,0,mid,z+f*.028)
      rose.scale.z=.45
      rod([0,mid,z+f*.038],[0,mid,z+f*.047],.011,dark,8)
    }
  }
  // Broadly rounded mattress and raised corded edges.
  part(new RoundedBoxGeometry(.914,.178,1.927,3,.066),tick,0,.461,0)
  for(const y of [.416,.503]){
    const path=[]
    for(let j=0;j<4;j++)for(let k=0;k<=5;k++){
      const a=(j+k/5)*PI/2
      path.push([.39*(j==0||j==3?1:-1)+.063*Math.cos(a),y,.895*(j<2?1:-1)+.064*Math.sin(a)])
      if(k===5){
        const [x0,,z0]=path.at(-1)
        for(let i=1;i<12;i++)path.push([j%2?x0:x0*(1-i/6),y,j%2?z0*(1-i/6):z0])
      }
    }
    tube(path,.005,cord,92,6,true)
  }
  // A compressed feather pillow, with pinched piping and small gathers.
  function surface(n,m,sample,reverse=false){
    const p=[],uv=[],idx=[]
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      p.push(...sample(i/n,j/m))
      uv.push(i/n,j/m)
      if(j&&i){
        const d=j*(n+1)+i,c=d-1,b=d-n-1,a=b-1
        idx.push(...(reverse?[a,c,b,b,c,d]:[a,b,c,b,d,c]))
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
  const pow=v=>Math.sign(v)*Math.pow(Math.abs(v),.47)
  function pillow(t,v){
    const a = t*PI*2, b=(v-.5)*PI
    const u=pow(Math.cos(a)),w=pow(Math.sin(a)),k=Math.cos(b)**.59
    const wrinkle = (.004*Math.sin(17*a)+.003*Math.sin(29*a+1))*k**7
    const x = (.377*u+.011*w)*k, z = (.225*w-.02*u)*k
    return [x,.633-.115*z+.014*u*u*w*w*k+Math.sin(b)*(.095+.006*Math.sin(4*a)*k)+wrinkle,z-.686]
  }
  const cushion=surface(48,16,pillow,true)
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas')
    c.width=512;c.height=16
    const ctx=c.getContext('2d')
    ctx.fillStyle='#dfceae';ctx.fillRect(0,0,512,16)
    for(const x of [37,45,87,424,466,474]){
      ctx.fillStyle='#557b79';ctx.fillRect(x,0,2,16)
    }
    ctx.fillStyle='#ae794f';ctx.fillRect(50,0,6,16);ctx.fillRect(456,0,6,16)
    const {position,uv}=cushion.attributes
    for(let i=0;i<position.count;i++)uv.setXY(i,.5+1.26*(position.getX(i)-.049*(position.getZ(i)+.686)),.5)
    white.map=new THREE.CanvasTexture(c);white.map.colorSpace=THREE.SRGBColorSpace
    white.color.set(0xffffff)
  }
  part(cushion,white)
  tube(Array.from({length:64},(_,i)=>pillow(i/64,.5)),.004,seam,84,5,true)
  // Woven bands cross the whole width, including the cloth on both sides.
  function clothPattern(m,base,cover){
    if(typeof document==='undefined')return
    const c=document.createElement('canvas')
    c.width=c.height=1024
    const ctx=c.getContext('2d')
    const stripe=(y,h,color)=>{ctx.fillStyle=color;ctx.fillRect(0,y,1024,h)}
    stripe(0,1024,base)
    if(cover){
      for(const d of [0,1]){
        const y=78+d*115
        stripe(y-13,3,'#ebae65')
        stripe(y,15,'#672b2c')
        stripe(y+4,6,'#f6cd8a')
        stripe(y+26,3,'#ebae65')
      }
      stripe(118,49,'#843429')
      for(let i=0;i<24;i++){
        const x=(i+.5)*1024/24
        ctx.beginPath()
        ctx.moveTo(x,125);ctx.lineTo(x+16,142);ctx.lineTo(x,159);ctx.lineTo(x-16,142)
        ctx.closePath();ctx.lineWidth=4;ctx.strokeStyle='#eabd79';ctx.stroke()
      }
    } else {
      for(const y of [100,146,247])stripe(y,y==146?37:13,'#996344')
    }
    for(let i=0;i<1024;i+=3){
      stripe(i,1,'#55281812')
      ctx.fillStyle='#fff9c312'; ctx.fillRect(i,0,1,1024)
    }
    m.map=new THREE.CanvasTexture(c)
    m.map.colorSpace=THREE.SRGBColorSpace
    m.color.set(0xffffff)
  }
  clothPattern(red,'#ad4234',true)
  clothPattern(turn,'#ead6b7',false)
  // Drape over a circular shoulder and let the hanging portion flute freely.
  function blanket(u,v,sheet=false,under=false) {
    const s = 2*u-1, a = Math.abs(s)*.686, sign=Math.sign(s)
    const b = Math.max(0,Math.min(PI/2,(a-.38)/.098)),drop = Math.max(0,a-.38-.098*PI/2)
    const z = (sheet?-.446+v*.187:-.4+v*1.326)+.011*Math.sin(3*s+1)+.006*Math.sin(8*s)
    const folds = .008*Math.cos(22*z+2*s)+.007*Math.sin(38*z+s)+.008*Math.cos(9*z)
    const lift = (sheet?.018+.004*Math.cos(v*PI*2):0)+(under?-.014:0)
    const r = .098 + lift + folds*(Math.sin(b)*.57+drop*3)
    const x = sign*(Math.min(.38,a)+r*Math.sin(b)+drop*.1)
    const y = .477+r*Math.cos(b)-drop+.005*Math.sin(8*s+3*z)+.003*Math.cos(17*s-8*z)+.006*Math.sin(14*z)*s*s+.007*Math.cos(7*z+1.4*s)
    return [x,y,z]
  }
  for(const sheet of [false,true]){
    const n=32,m=sheet?6:25,mat=sheet?turn:red
    const p=(u,v,w)=>blanket(u,v,sheet,w)
    part(surface(n,m,(u,v)=>p(u,v,false),true),mat)
    part(surface(n,m,(u,v)=>p(u,v,true)),mat)
    for(const edge of [0,1]){
      for(const along of [false,true]){
        const length=along?n:m, q=(t,k)=>along?p(t,edge,k):p(edge,t,k)
        part(surface(length,1,q,along?edge===1:edge===0),sheet?seam:pip)
        const path=Array.from({length:length+1},(_,i)=>q(i/length,0))
        tube(path,.0045,sheet?seam:pip,length*2,5)
      }
    }
  }
  return bed
}
