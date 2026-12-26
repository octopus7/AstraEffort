import * as THREE from 'three'

export const view = [.77,.63,1]

export function createProp(){
  const pile = new THREE.Group()
  pile.name='Folded winter blankets'
  const PI=Math.PI,tau=2*PI
  const {sin,cos}=Math
  const clamp=v=>Math.min(1,Math.max(0,v))
  const material=(name,color)=>new THREE.MeshStandardMaterial({name,color,roughness:.96})
  const fringe=material('Undyed twisted wool',0xe4c492)
  const knot=material('Ochre fringe knots',0xb68a5d)
  const stitch=material('Unbleached blanket stitch',0xe8c191)
  // Repeating wool swatches. The warp runs continuously through each fold.
  function weave(layer,base,name){
    const m=material(name,base)
    m.vertexColors=true
    if(typeof document==='undefined')return m
    const c=document.createElement('canvas')
    const n=1024
    c.width=c.height=n
    const ctx=c.getContext('2d')
    const band=(x,w,color)=>{
      ctx.fillStyle=color;ctx.fillRect(x,0,w,n);ctx.fillRect(n-x-w,0,w,n)
    }
    ctx.fillStyle=base;ctx.fillRect(0,0,n,n)
    if(layer===0){
      band(0,20,'#173a45')
      band(25,4,'#bda27b')
      band(90,10,'#d9bb8e')
      band(110,5,'#e0ad58')
      band(130,35,'#173c43')
      band(138,19,'#c28348')
      band(176,5,'#d9b286')
      band(194,11,'#d2af76')
    } else if(layer===1){
      for(let axis=0;axis<2;axis++){
        for(let i=0;i<4;i++){
          const x=i*256
          ctx.fillStyle='#c6914f88';ctx.fillRect(x,0,66,n)
          ctx.fillStyle='#86373399';ctx.fillRect(x+9,0,42,n)
          ctx.fillStyle='#702825aa';ctx.fillRect(x+57,0,6,n)
          ctx.fillStyle='#2d535679';ctx.fillRect(x+127,0,27,n)
          ctx.fillStyle='#2d535699';ctx.fillRect(x+167,0,7,n)
          ctx.fillStyle='#ffead2ab';ctx.fillRect(x+24,0,6,n)
        }
        ctx.translate(n,0);ctx.rotate(PI/2)
      }
      ctx.resetTransform();band(0,21,'#bc8c53')
    } else {
      band(0,25,'#73292a')
      band(38,6,'#ebbc74')
      band(70,170,'#772327')
      band(75,13,'#f3d9a8')
      band(94,5,'#ca9054')
      band(204,5,'#ca9054')
      band(216,13,'#f3d9a8')
      band(254,7,'#e3aa65')
      for(const s of [-1,1])for(let i=0;i<8;i++){
        ctx.save()
        ctx.translate(512+s*360,128*i+64)
        ctx.fillStyle='#ecc892'
        for(let j=0;j<8;j++){
          ctx.rotate(PI/4)
          ctx.beginPath();ctx.moveTo(-3,7);ctx.lineTo(-13,27)
          ctx.lineTo(0,j%2?46:53);ctx.lineTo(13,27)
          ctx.lineTo(3,7);ctx.closePath();ctx.fill()
        }
        ctx.fillStyle='#dd994f';ctx.fillRect(-8,-8,16,16)
        ctx.restore()
      }
      for(let i=0;i<5;i++)for(let j=0;j<8;j++){
        const x=332+i*90,y=j*128+(i%2?30:94)
        ctx.fillStyle='#d67044'
        ctx.fillRect(x-2,y-11,4,22);ctx.fillRect(x-10,y-2,20,4)
      }
    }
    // A small alternating twill and seeded flecking soften the colour joins.
    let seed=91+layer
    const im=ctx.getImageData(0,0,n,n), d=im.data
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const v=(((x+2*y)%7<3)?6:-6)+(seed/4294967296-.5)*19+2*cos(y*1.55)
      const o=(y*n+x)*4
      for(let k=0;k<3;k++)d[o+k]+=v
    }
    ctx.putImageData(im,0,0)
    m.map=new THREE.CanvasTexture(c)
    m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping
    m.map.colorSpace=THREE.SRGBColorSpace
    m.color.set(0xffffff)
    return m
  }
  function add(g,m){
    const item=new THREE.Mesh(g,m)
    pile.add(item)
    return item
  }
  function cord(points,r,m,sections=5){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)))
    return add(new THREE.TubeGeometry(curve,sections,r,5),m)
  }
  // Displace all the pieces in the same coordinates, keeping the blankets in contact.
  function settling(x,y,z){
    return clamp(y/.085)*(.007*sin(10*x+3*z)+.005*cos(16*z-2*x)+.0022*cos(27*x+15*z))
  }
  function fold(layer,w,d,pitch,base,angle,dx,dz,color,name){
    const mat=weave(layer,color,name)
    const path=[]
    const radius=pitch*.5, half=pitch*.476, A=w*.5, L=d*.5-pitch
    let distance=0
    function row(z,y,theta){
      const last=path.at(-1)
      if(last)distance+=Math.hypot(z-last.z,y-last.y)
      path.push({z,y,theta,distance})
    }
    // A single serpentine strip, folded back on itself three times.
    let start=-L+.012
    for(let i=0;i<4;i++){
      const sign=i%2?-1:1
      const finish=sign*(L+(i===1?.008:i===2?-.013:i===3?-.013:0))
      for(let j=i===0?0:1;j<=9;j++)row(start+(finish-start)*j/9,pitch*(i+.5),i%2?PI:0)
      if(i<3){
        for(let j=1;j<=8;j++){
          const a=j*PI/8
          row(finish+sign*radius*sin(a),pitch*(i+1)-radius*cos(a),i%2?PI-a:a)
        }
      }
      start=finish
    }
    // Rounded selvages on both sides with slightly different offsets on each leaf.
    const cross=[]
    const R=half*.89
    for(let j=0;j<14;j++)cross.push([(-1+2*j/14)*(A-R),half])
    for(let j=0;j<=6;j++)cross.push([A-R+R*sin(j*PI/6),half*cos(j*PI/6)])
    for(let j=1;j<14;j++)cross.push([(1-2*j/14)*(A-R),-half])
    for(let j=0;j<=6;j++)cross.push([-A+R-R*sin(j*PI/6),-half*cos(j*PI/6)])
    function warp(X,Y,Z){
      const u=X/A,v=Z/L,level=Y/(4*pitch)
      const taper=clamp((Math.abs(v)-.75)*3.5)
      const x=X+u*(.006*sin(3*PI*level+3*v+layer)-.011*taper*taper+.005*sin(10*Z+layer))+.011*sin(5*level+layer)
      const z=Z+.01*sin(X*9+layer)+.004*sin(23*X-4*level)-.014*v*Math.abs(u)**7
      const wx=dx+x*cos(angle)+z*sin(angle)
      const wz=dz+z*cos(angle)-x*sin(angle)
      const ripple=.003*sin(15*X-11*Z+layer)+.0024*cos(31*X+8*Z-3*level)
      const shoulder=level**3*(-.009*Math.abs(u)**4-.006*Math.abs(v)**4+.008)
      const y=base+Y
      const height=y+settling(wx,y,wz)+clamp(y/.054)*ripple+shoulder
      return [wx,height,wz]
    }
    const positions=[],uv=[],colors=[],tri=[]
    function vert(p,u,v,occlusion){
      positions.push(...p);uv.push(u,v)
      colors.push(occlusion,occlusion,occlusion)
      return positions.length/3-1
    }
    const count=cross.length
    for(let i=0;i<path.length;i++){
      const r=path[i]
      for(let j=0;j<count;j++){
        const [x,h]=cross[j]
        const y=r.y+h*cos(r.theta),z=r.z-h*sin(r.theta)
        const u=(x/A+1)/2
        const shade=1-.27*(1-Math.abs(h)/half)*0.65-.29*Math.max(0,h/half)*sin(r.theta)
        const b=vert(warp(x,y,z),u,r.distance/w,shade)
        if(i>0){
          const k=j===count-1?b-count+1:b+1
          tri.push(b-count,b,k-count,k-count,b,k)
        }
      }
    }
    // Rolled hems close the two cut ends, preserving the warp around each lip.
    for(const end of [false,true]){
      const row=end?path.at(-1):path[0],sign=end?-1:1
      let offset=end?(path.length-1)*count:0
      for(let i=1;i<=5;i++){
        const theta=i*PI/10,baseIndex=positions.length/3
        for(let j=0;j<count;j++){
          const [x,h]=cross[j],k=(j+1)%count
          const p=warp(x*(1-.023*sin(theta)),row.y+sign*h*cos(theta),row.z-half*sin(theta))
          vert(p,(x/A+1)/2,(row.distance-sign*theta*half)/w,1-.1*sin(theta))
          const a=offset+j,b=offset+k,c=baseIndex+j,d=baseIndex+k
          tri.push(...(end?[a,c,b,b,c,d]:[a,b,c,b,d,c]))
        }
        offset=baseIndex
      }
    }
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
    g.setIndex(tri);g.computeVertexNormals()
    add(g,mat)
    if(layer===1){
      // Knotted warp ends, displaced individually by the weight of the upper throw.
      for(const sign of [-1,1])for(let j=0;j<19;j++){
        const z=(-.93+1.86*j/18)*L+.002*sin(5*j)
        const y=3.61*pitch
        const [x0,y0,z0]=warp(sign*A,y,z)
        const l=.041+.011*cos(8*j)+.008*sin(5*j)
        function p(a,b,c){return [x0+sign*a*cos(angle)+c*sin(angle),y0+b,z0-sign*a*sin(angle)+c*cos(angle)]}
        cord([p(-.005,0,0),p(.006,0,0),p(.014,-.008,0),p(.015,-.018,.001)],.004,fringe,4)
        const tie=add(new THREE.SphereGeometry(.0053,6,4),knot)
        tie.position.set(...p(.015,-.017,.001))
        for(let k=-1;k<=1;k+=2){
          const a=k*.0036
          cord([p(.015,-.017,a*.4),p(.018,-.031,a),p(.02+.004*sin(j*3),-.022-l,a*1.45+.005*cos(j*4))],.0032,fringe,3)
        }
      }
    }
    if(layer===2)for(const sign of [-1,1]){
      for(let j=0;j<23;j++){
        const z=(-.96+1.92*j/22)*L
        const y=pitch*3.5
        const p=(x,h,t)=>warp(sign*(A+x),y+h,z+t)
        cord([p(-.024,half-.0015,0),p(-.017,half+.001,0),p(-.006,half-.0015,.0006),p(.001,.003,.001),p(-.001,-.005,.003)],.00165,stitch,5)
      }
    }
  }
  fold(0,.764,.533,.034,0,-.033,-.006,.002,'#315e65','Blue wool with ochre bands')
  fold(1,.711,.494,.031,.134,.098,.013,-.002,'#ead0a1','Sand and russet check')
  fold(2,.646,.473,.0325,.255,-.085,-.01,-.012,'#ac4233','Madder and straw jacquard')
  const ground=new THREE.Box3().setFromObject(pile,true).min.y
  for(const item of pile.children)item.position.y-=ground
  return pile
}
