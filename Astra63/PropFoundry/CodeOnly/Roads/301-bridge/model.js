import * as THREE from 'three'

// 돌다리 난간 | 4 m straight bay. Snap every 4 m along X, bed at Y=0.
// End newels meet back to back at X=±2. Masonry depth 0.52 m, leaves reach 0.61 m.
export const view = [.48,.37,1]

export function createProp() {
  const root=new THREE.Group()
  root.name='돌다리 난간'
  const V=(x,y,z)=>new THREE.Vector3(x,y,z)
  const C=hex=>new THREE.Color(hex)
  const tau=Math.PI*2
  const {cos,sin}=Math
  let seed=301
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const jitter=(r)=>(2*random()-1)*r
  function batch(name,roughness) {
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness})
    m.name=name
    return {p:[],n:[],c:[],u:[],m}
  }
  const stone=batch('Dressed honey limestone',.83)
  const trim=batch('Fine grain limestone | coping and turned balusters',.68)
  const dark=batch('Weathered stone recesses',.94)
  const leaf=batch('Trailing wall pennywort',.72)
  leaf.m.side=THREE.DoubleSide
  const cream=0xa49d8b, pale=0xb5ad9d, sand=0x968f80, ochre=0x918673
  const grey=0x767870, blue=0x636965, coal=0x474942
  if(typeof document!=='undefined') {
    const c=document.createElement('canvas')
    c.width=c.height=384
    const ctx=c.getContext('2d')
    ctx.fillStyle='#f3f1eb'
    ctx.fillRect(0,0,384,384)
    for(let i=0;i<680;i++) {
      const x=random()*384,y=random()*384,w=i<110?random()*87+12:random()*8+1
      ctx.fillStyle=i%2?'rgba(155,135,105,.104)':'rgba(255,255,255,.38)'
      const h=w*(.15+random()*.44)
      const outline=Array.from({length:9},(_,j)=>{
        const t=j*tau/9, r=1+jitter(.39)
        return [r*w*cos(t),r*h*sin(t)+w*.13*cos(t)]
      })
      for(const dx of [-384,0,384]) for(const dy of [-384,0,384]) {
        if(x+dx+w*1.5<0||x+dx-w*1.5>384||y+dy+h*2<0||y+dy-h*2>384) continue
        ctx.beginPath()
        for(const [u,v] of outline) ctx.lineTo(x+dx+u,y+dy+v)
        ctx.closePath()
        ctx.fill()
      }
    }
    const map=new THREE.CanvasTexture(c)
    map.wrapS=map.wrapT=THREE.RepeatWrapping
    map.colorSpace=THREE.SRGBColorSpace
    map.name='Chisel facets and mineral bloom'
    map.anisotropy=4
    for(const b of [stone,trim,dark]) b.m.map=map
  }
  function vertex(b,p,n,c) {
    b.p.push(p.x,p.y,p.z)
    b.n.push(n.x,n.y,n.z)
    b.c.push(c.r,c.g,c.b)
    const ax=Math.abs(n.x), ay=Math.abs(n.y), az=Math.abs(n.z)
    b.u.push(ax>az&&ax>ay?p.z:p.x,ay>=az&&ay>=ax?p.z:p.y)
  }
  function face(b,a,d,e,u,v=u,w=u,smooth=null) {
    const n=d.clone().sub(a).cross(e.clone().sub(a)).normalize()
    if(n.lengthSq()<.9) return
    for (const [k,p,c] of [[0,a,u],[1,d,v],[2,e,w]]) {
      vertex(b,p,smooth?n.clone().lerp(smooth[k],.52).normalize():n,c)
    }
  }
  function quad(b,a,d,e,f,ca,cd=ca,ce=ca,cf=ca) {
    face(b,a,d,e,ca,cd,ce)
    face(b,a,e,f,ca,ce,cf)
  }
  // Perimeter vertices interrupt the dressed edges with individual chisel bites.
  // Profile stations are [height, half-width, half-depth, corner, value].
  function course(b,x,profile,color,wear=0) {
    const mult=1+jitter(.044)
    const base=C(color).multiplyScalar(mult)
    const cx=profile[0][1]
    const fractures=[]
    if(wear>0) {
      const shoulder=profile.at(-2)
      if(shoulder[0]-profile.at(-3)[0]>wear*2.2) {
        profile.splice(-2,0,[shoulder[0]-wear*1.93,shoulder[1],shoulder[2],shoulder[3],shoulder[4]*.97])
      }
      const perSide=cx>.44?2:1
      for(let i=0;i<perSide;i++) {
        const centre=(i+.5+jitter(.25))/perSide
        const radius=Math.min(.076,wear*.9/cx)
        fractures.push([centre-radius,0],[centre,wear*(.64+random()*.36)],[centre+radius,0])
      }
    }
    const rings=[]
    for(let j=0;j<profile.length;j++) {
      const [y,rx,rz,r,l]=profile[j], points=[]
      const put=(u,v,h=0,scale=1)=>{
        const p=V(x+u,y+h,v)
        const c=base.clone().multiplyScalar(l*scale*(1+jitter(.016)))
        if(p.y<.26) c.lerp(C(0x5c613a),Math.max(0,.25-p.y)*1.14*(1+sin(x*15+u*8+v*12)))
        points.push({p,c})
      }
      for(const sign of [-1,1]) {
        put(-sign*(rx-r),sign*rz)
        for(const [t,depth] of fractures) {
          const chip=sign>0?depth:depth*.61
          const nearTop=j===profile.length-2
          const tip=j===profile.length-1
          const nick=nearTop?chip*.72:tip?chip*.96:0
          put(sign*(rx-r)*(2*t-1),sign*(rz-nick),nearTop?-chip*.74:0,nearTop&&nick>0?.79:1)
        }
        put(sign*(rx-r),sign*rz)
        put(sign*rx,sign*(rz-r))
        put(sign*rx,-sign*(rz-r))
      }
      rings.push(points)
    }
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b2=rings[j]
      for(let i=0;i<a.length;i++){
        const n=(i+1)%a.length
        quad(b,a[i].p,a[n].p,b2[n].p,b2[i].p,a[i].c,a[n].c,b2[n].c,b2[i].c)
      }
    }
    for(const top of [false,true]) {
      const row=top?rings.at(-1):rings[0]
      const centre=V(x,row[0].p.y,0)
      const c=base.clone().multiplyScalar(top?profile.at(-1)[4]:.49)
      for(let k=0;k<row.length;k++) {
        const a=row[k], d=row[(k+1)%row.length]
        if(top) face(b,centre,a.p,d.p,c,a.c,d.c)
        else face(b,centre,d.p,a.p,c,d.c,a.c)
      }
    }
  }
  function block(b,x,y0,y1,w,d,color,bevel=.014,wear=0) {
    const rx=w/2,rz=d/2,t=Math.min((y1-y0)*.34,rx*.31,rz*.31,bevel)
    course(b,x,[[y0,rx-t,rz-t,t*.52,.66],[y0+t,rx,rz,t,.79],[y1-t,rx,rz,t,1.026],
      [y1,rx-t,rz-t,t*.55,1.125]],color,wear)
  }
  function turned(x,rings,color,sections=14) {
    // The profile widens below the waist and opens into a square abacus.
    const base=C(color).multiplyScalar(1+jitter(.04))
    const rows=rings.map(([y,r,l],i)=>{
      const above=rings[Math.min(rings.length-1,i+1)], below=rings[Math.max(0,i-1)]
      return Array.from({length:sections},(_,k)=>{
        const a=tau*(k+.5)/sections
        const p=V(x+r*cos(a),y,r*sin(a))
        const n=V(cos(a),-(above[1]-below[1])/(above[0]-below[0]),sin(a)).normalize()
        const c=base.clone().multiplyScalar(l*(1+.017*cos(3*a+x*7)))
        return {p,n,c}
      })
    })
    for(let j=1;j<rows.length;j++) {
      for(let k=0;k<sections;k++) {
        const t=(k+1)%sections
        const a=rows[j-1][k],d=rows[j][k],e=rows[j][t],f=rows[j-1][t]
        face(trim,a.p,d.p,e.p,a.c,d.c,e.c,[a.n,d.n,e.n])
        face(trim,a.p,e.p,f.p,a.c,e.c,f.c,[a.n,e.n,f.n])
      }
    }
  }
  for(const s of [-1,1]) {
    const x=s*.957
    block(dark,x,.01,.176,1.477,.336,coal,.008)
    for(let k=0;k<3;k++) {
      const p=s*(.244+.47*(k+.5))
      block(stone,p,.001,.165,.465,.404,[grey,ochre,grey][k],.021,.014)
    }
    block(dark,x,.161,.19,1.46,.356,blue,.007)
    for(const p of [.598,1.312]) {
      block(stone,s*p,.18,.257,.711,.422,sand,.018,.016)
    }
    block(dark,x,.252,.273,1.445,.32,blue,.006)
    for(let i=0;i<4;i++){
      const X=s*(.426+i*.352)
      block(stone,X,.264,.315,.239,.244,cream,.009,.005)
      turned(X,[[.309,.099,.48],[.32,.112,.77],[.339,.113,1.03],[.354,.088,.96],
        [.369,.078,.59],[.38,.082,.69],[.417,.105,.8],[.454,.111,.95],[.492,.106,1.01],
        [.55,.088,1.04],[.632,.063,.93],[.686,.056,.84],[.716,.057,.79],
        [.73,.072,.68],[.742,.076,.94],[.756,.067,.87],[.77,.076,.59],
        [.785,.097,.69],[.799,.109,.77],[.816,.109,.48]],i%2?cream:sand)
      block(stone,X,.811,.85,.249,.252,cream,.009)
    }
    block(dark,x,.847,.875,1.48,.289,grey,.008)
    course(stone,x,[[.863,.741,.153,.014,.64],[.898,.741,.173,.018,.92],[.919,.741,.176,.016,1.06]],sand,.012)
    block(dark,x,.913,.946,1.465,.152*2,blue,.006)
    const halves=[.599,1.313]
    for(const X of halves){
      course(trim,s*X,[[.935,.339,.184,.013,.68],[.954,.355,.204,.017,.94],
        [1.017,.355,.204,.022,1],[1.045,.338,.178,.016,1.085],[1.053,.336,.125,.014,1.09]],pale,.016)
    }
  }
  // Face relief is carved into both sides so the rail can face the river either way.
  function panel(x,cy,z,w,h,sign) {
    const p=(u,v,t)=>V(x+u*sign,cy+v,sign*(z+t))
    const shape=(a,b,d,r)=>[[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],
      [a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]].map(([u,v])=>p(u,v,d))
    const frames=[[w,h,-.004,.022,.62],[w-.015,h-.015,.016,.018,1.14],
      [w-.029,h-.03,.016,.016,1.02],[w-.043,h-.044,.002,.013,.57]]
    let prev
    for(const [a,b,d,r,l] of frames){
      const ring=shape(a,b,d,r)
      const c=C(cream).multiplyScalar(l)
      if(prev) for(let i=0;i<8;i++) {
        const j=(i+1)%8
        quad(stone,prev.ring[i],prev.ring[j],ring[j],ring[i],prev.c,prev.c,c,c)
      }
      prev={ring,c}
    }
    const center=p(0,0,.002)
    for(let i=0;i<8;i++) face(dark,center,prev.ring[i],prev.ring[(i+1)%8],C(sand),C(grey),C(grey))
    if(w<.15) return
    // Restrained stone daisy on the centre newel, carved as a shallow relief.
    for(let i=0;i<8;i++) {
      const a=i*tau/8, u=sin(a),v=cos(a)
      const q=(x,y,d)=>p(x*v+y*u,-x*u+y*v,d)
      const outline=[[0,.012],[.024,.068],[.022,.094],[0,.124],[-.022,.094],[-.024,.068]]
      const ring=outline.map(([dx,dy])=>q(dx,dy,.002))
      const ridge=q(0,.078,.026)
      for(let k=0;k<6;k++) face(trim,ridge,ring[k],ring[(k+1)%6],C(pale),C(cream),C(sand))
      face(trim,p(0,0,.034),q(.011,.029,.013),q(-.011,.029,.013),C(pale),C(cream),C(cream))
    }
  }
  for(const s of [-1,0,1]) {
    const x=1.833*s, w=s?.334:.505
    block(stone,x,0,.209,w,.49,grey,.022,.014)
    block(stone,x,.202,.266,w-.014,.469,sand,.015,.01)
    block(dark,x,.257,.292,w-.051,.398,blue,.009)
    block(stone,x,.283,1.023,w-.054,.397,cream,.022,.018)
    for(const dir of [-1,1]) panel(x,.648,.1985,s?.109:.186,.293,dir)
    block(dark,x,1.004,1.036,w-.062,.38,grey,.008)
    block(stone,x,1.027,1.072,w-.025,.444,sand,.011,.008)
    const a=w*.5, h=s?1.195:1.246
    course(trim,x,[[1.07,a-.025,.227,.016,.73],[1.09,a,.26,.02,.96],
      [1.144,a,.26,.02,1.02],[1.161,a-.018,.239,.018,1.1],[h,a-.084,.136,.013,1.13]],pale,.011)
  }
  function sprig(x,y,z,dir,drop,reach,count) {
    const p=t=>V(x+t*reach+.025*sin(t*8),y-t*drop+.016*sin(t*5),dir*(z+.016*sin(t*3)-.032*Math.max(0,1-t*count)))
    const stem=C(0x506133)
    for(let i=0;i<count;i++){
      const a=p(i/count),d=p((i+1)/count)
      const offset=V(.009,.004,0)
      quad(leaf,a,d,d.clone().add(offset),a.clone().add(offset),stem)
      const scale=(1-i/count*.49)*(.9+random()*.29)
      const s=i%2?1:-1
      const b=d.clone().add(V(0,0,.006*dir))
      const axis=V(.073*s,-.041+jitter(.035),dir*.034).multiplyScalar(scale)
      const side=V(.014*s,.048,dir*jitter(.017)).multiplyScalar(scale)
      const ridge=b.clone().addScaledVector(axis,.56).add(V(0,0,dir*.021))
      const outline=[[-.14,.55],[.13,1],[.72,.76],[1.36,.12],[.77,-.67],[.3,-.92],[-.095,-.55],[0,0]]
      const ring=outline.map(([t,u])=>b.clone().addScaledVector(axis,t).addScaledVector(side,u))
      const mid=C([0x758834,0x527031,0x567944,0x93a444][i%4])
      for(let j=0;j<ring.length;j++) face(leaf,ridge,ring[j],ring[(j+1)%ring.length],
        mid.clone().multiplyScalar(1.26),mid.clone().multiplyScalar(j>3?.67:.91),mid)
    }
  }
  sprig(-1.756,1.071,.228,1,.347,.181,9)
  sprig(-1.753,1.067,.238,1,.221,-.098,6)
  sprig(.863,.184,.21,1,.067,.26,7)
  sprig(.175,1.05,.234,-1,.311,.093,8)
  sprig(-1.122,.215,.202,-1,.103,-.203,6)
  for(const b of [stone,trim,dark,leaf]) {
    if(!b.p.length) continue
    const g=new THREE.BufferGeometry()
    for(const [k,v,d] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.u,2]])
      g.setAttribute(k,new THREE.Float32BufferAttribute(v,d))
    const ob=new THREE.Mesh(g,b.m)
    ob.name=b.m.name
    root.add(ob)
  }
  return root
}
