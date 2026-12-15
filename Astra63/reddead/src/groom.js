import * as T from 'three'
import {seeded,clamp,smooth} from './land.js'

// Guide curves are part of the rig, so flyaways can reuse the same weights.
// Reconstruct by connectivity and ring ID, independent of GLB vertex order.
function locks(g){
  const {uv,position}=g.attributes
  const links=new Int32Array(uv.count).fill(-1)
  const index=g.index.array
  function root(k){
    while(links[k]!==k)k=links[k]
    return k
  }
  for(let i=0;i<uv.count;i++){
    const kind=uv.getX(i)*16
    if((kind>2&&kind<2.5)||(kind>3&&kind<3.5))links[i]=i
  }
  for(let i=0;i<index.length;i+=3){
    const a=index[i],b=index[i+1],c=index[i+2]
    if(links[a]<0||links[b]<0||links[c]<0)continue
    const r=root(a)
    links[root(b)]=r
    links[root(c)]=r
  }
  const clumps=new Map(),p=new T.Vector3()
  for(let i=0;i<uv.count;i++){
    if(links[i]<0)continue
    const k=root(i)
    let curve=clumps.get(k)
    if(!curve){curve=[];clumps.set(k,curve)}
    const j=Math.round((uv.getX(i)*16%1)*64)-1
    const q=curve[j]??={p:new T.Vector3(),id:i,n:0}
    q.n++
    q.p.add(p.fromBufferAttribute(position,i))
  }
  for(const curve of clumps.values())for(const q of curve)q.p.divideScalar(q.n)
  return clumps
}

function comb(g,bones){
  const {position,color,normal,skinIndex,skinWeight,uv}=g.attributes
  const r=seeded(19377), pi=Math.PI
  const attributes={position:[],normal:[],color:[],width:[],comb:[],fly:[],skinIndex:[],skinWeight:[]}
  const indices=[]
  const p=new T.Vector3(),n=new T.Vector3(),c=new T.Vector3(),t=new T.Vector3()
  const a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3(),bitangent=new T.Vector3()
  function vertex(width,kind,joints,flex=0,phase=0){
    attributes.position.push(p.x,p.y,p.z)
    attributes.normal.push(n.x,n.y,n.z)
    attributes.comb.push(t.x,t.y,t.z)
    attributes.color.push(c.x,c.y,c.z)
    attributes.width.push(width,kind)
    attributes.fly.push(flex,phase)
    if(typeof joints==='number'){
      const base=joints*4
      for(let i=base;i<base+4;i++){
        attributes.skinIndex.push(skinIndex.array[i])
        attributes.skinWeight.push(skinWeight.array[i])
      }
    }else{
      for(let i=0;i<4;i++){
        attributes.skinIndex.push(joints[i]?.[0]??0)
        attributes.skinWeight.push(joints[i]?.[1]??0)
      }
    }
  }
  const guides=locks(g)
  let strandsCount=0
  for(const curve of guides.values()){
    const tail=curve.length>12
    // The nine-ring forelock is visible against Clove's bright blaze.
    const count=curve.length===9?22:tail?11:7
    strandsCount+=count
    for(let hair=0;hair<count;hair++){
      const angle=r()*pi*2, wave=r()*pi*2, drift=(r()-.5)*(tail?.073:.055)
      const radius=.002+r()*(tail?.023:.017)
      const width=.00032+r()*.00047
      const gain=.54+r()**2*2.03
      const base=attributes.position.length/3
      for(let j=0;j<curve.length;j++){
        const q=curve[j],frac=j/(curve.length-1)
        t.subVectors(curve[Math.min(j+1,curve.length-1)].p,curve[Math.max(j-1,0)].p).normalize()
        v.set(Math.cos(angle),0,Math.sin(angle)).addScaledVector(t,-v.dot(t)).normalize()
        n.copy(v)
        const twist=radius*(1.+.42*Math.sin(frac*10+wave))*Math.min(1,frac*5)
        p.copy(q.p).addScaledVector(n,twist)
        p.x+=frac*frac*drift
        p.y-=frac**3*(.027+.022*Math.sin(wave))
        c.fromBufferAttribute(color,q.id).multiplyScalar(gain*(.7+.3*frac))
        const radiusAt=width*(1-frac**3*.984)
        const flex=frac*frac*(tail?1:.74)
        vertex(radiusAt,1,q.id,flex,wave)
        vertex(-radiusAt,1,q.id,flex,wave)
        const k=base+j*2
        if(j)indices.push(k-2,k-1,k,k,k-1,k+1)
      }
    }
  }
  // The old face included lashes and whiskers. Follow the new upper lid in
  // its tilted plane and distribute the longer tactile hairs over the lip.
  function filament(direction,length,halfWidth,droop,joints){
    const base=attributes.position.length/3
    n.copy(direction).normalize()
    t.copy(n)
    for(let j=0;j<=3;j++){
      const f=j/3,w=halfWidth*(1-.986*f*f)
      vertex(w,1,joints)
      vertex(-w,1,joints)
      const k=base+j*2
      if(j)indices.push(k-2,k-1,k,k,k-1,k+1)
      p.addScaledVector(t,length/3)
      t.y-=droop
      t.normalize()
    }
    strandsCount++
  }
  const joint=name=>bones.findIndex(b=>b.name===name)
  for(const sign of [-1,1]){
    const side=sign<0?'L':'R'
    const lid=[[joint('lid'+side),1]],nose=joint('nose'+side),head=joint('head')
    for(let k=0;k<52;k++){
      const f=(k+r())/52,u=.043*f-.014
      const d=.0292+.125*u-15.5*u*u
      p.set(sign*(.102+.515*u+.857*d),1.874-.225*u-5.2*u*u,-1.289+.857*u-.515*d)
      c.set(.072,.056,.045).multiplyScalar(.57+.83*r())
      a.set(sign*(.67+.55*f),.02+.21*r(),-.82+.76*f)
      filament(a,.009+.006*r(),.00038+.00023*r(),.32,lid)
    }
    for(let k=0;k<27;k++){
      const f=(k+r())/27,x=.009+.055*f,y=1.442+.015*f+.021*r()
      p.set(sign*x,y,-1.564+9.2*x*x+.33*(1.452-y))
      c.set(.287,.212,.163).multiplyScalar(.47+.87*r())
      a.set(sign*(.35+.64*f),-.22-.51*r(),-.95+.57*f)
      const flaring=.31*f
      filament(a,.017+.014*r(),.00033+.00018*r(),.126,[[head,1-flaring],[nose,flaring]])
    }
  }
  const strands=indices.length
  // The short guard coat grows from triangle interiors. Barycentric skinning
  // keeps the base attached at the shoulder when the mare bends to drink.
  const ii=g.index.array
  const byWeight=(a,b)=>b[1]-a[1]
  const weights=new Map()
  let hairs=0
  for(let j=0;j<ii.length;j+=3){
    // Meshopt may cyclically rotate triangle indices. Start at the same
    // vertex in both exports so the seeded follicle positions stay identical.
    const low=Math.min(ii[j],ii[j+1],ii[j+2])
    const first=ii[j]===low?0:ii[j+1]===low?1:2
    const i=low,k=ii[j+(first+1)%3],l=ii[j+(first+2)%3]
    if(uv.getX(i)!==1/16||position.getY(i)<.56)continue
    v.fromBufferAttribute(position,i)
    a.fromBufferAttribute(position,k).sub(v)
    b.fromBufferAttribute(position,l).sub(v)
    const area=bitangent.crossVectors(a,b).length()*.5
    const samples=Math.floor(area*8520+r())
    for(let h=0;h<samples;h++){
      let u=r(),w=r()
      if(u+w>1){u=1-u;w=1-w}
      p.copy(v).addScaledVector(a,u).addScaledVector(b,w)
      if((Math.abs(p.z)<.49&&p.y>1.04)||(p.z< -1.32&&p.y<1.75))continue
      // The two lids have their own lashes, including when the mare blinks.
      if(((p.z+1.302)/.046)**2+((p.y-1.877)/.039)**2<1)continue
      const mix=1-u-w
      n.set(0,0,0);c.set(0,0,0)
      weights.clear()
      for(const id of [i,k,l]){
        const weight=id===i?mix:id===k?u:w
        bitangent.fromBufferAttribute(normal,id);n.addScaledVector(bitangent,weight)
        bitangent.fromBufferAttribute(color,id);c.addScaledVector(bitangent,weight)
        for(let slot=0;slot<4;slot++){
          const at=id*4+slot,bone=skinIndex.array[at]
          const f=skinWeight.array[at]*weight
          if(f>0)weights.set(bone,(weights.get(bone)??0)+f)
        }
      }
      n.normalize()
      const jointList=Array.from(weights).sort(byWeight).slice(0,4)
      const sum=jointList.reduce((v,j)=>v+j[1],0)
      for(const pair of jointList)pair[1]/=sum
      c.multiplyScalar(.56+r()*.57)
      const drape=Math.max(1-smooth(.69,1.24,p.y),smooth(.16,.9,p.z),1-smooth(-1.17,-.65,p.z))
      t.set(.23*(r()-.5)+.13*Math.sin(7*p.z),-.25-.82*drape+.075*Math.sin(8*p.y),1.-.88*drape)
      t.addScaledVector(n,-n.dot(t)).normalize()
      const facial=smooth(-1.34,-.97,p.z)
      const length=(.009+r()*.013)*(.6+.4*smooth(.56,1.,p.y))*(.47+.53*facial)
      const width=(.00034+.0004*r())*(.64+.36*facial)
      const ix=attributes.position.length/3
      p.addScaledVector(n,-.00051)
      vertex(width,0,jointList);vertex(-width,0,jointList)
      p.addScaledVector(t,length).addScaledVector(n,length*(.16+.23*r()))
      vertex(0,0,jointList)
      indices.push(ix,ix+1,ix+2)
      hairs++
    }
  }
  const geo=new T.BufferGeometry()
  for(const [name,values] of Object.entries(attributes)){
    const size=name==='width'||name==='fly'?2:name.startsWith('skin')?4:3
    const Type=name==='skinIndex'?T.Uint16BufferAttribute:T.Float32BufferAttribute
    geo.setAttribute(name,new Type(values,size))
  }
  geo.setIndex(indices)
  geo.userData={guides:guides.size,strands:strandsCount,hairs,longIndices:strands}
  return geo
}

export function addGroom(mare){
  const geo=comb(mare.geometry,mare.skeleton.bones)
  const hair=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const rain=mare.material.userData.rainOnCoat
  const breeze=hair.userData.breeze={value:new T.Vector3()}
  hair.customProgramCacheKey=()=> 'separate guard coat'
  hair.onBeforeCompile=s=>{
    s.uniforms.squall=rain
    s.uniforms.breeze=breeze
    s.vertexShader=`
      attribute vec2 width,fly;
      uniform vec3 breeze;
      attribute vec3 comb;
      varying vec3 strand;
      varying float longHair;
      uniform float squall;
    `+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float t=breeze.x;
      float gust=sin(t*3.4-4.*position.y+fly.y*.25)+.43*sin(6.4*t+fly.y+position.z*5.);
      float lift=fly.x*(1.-.44*squall);
      transformed.x+=lift*(gust*(.006+.012*breeze.y)-.017*breeze.z);
      transformed.y+=lift*(.004+.011*breeze.y)*sin(t*5.2+fly.y+position.y*4.);
      transformed.z+=lift*breeze.y*(.039+.017*gust);
    `).replace('#include <project_vertex>',`
      strand=normalize(normalMatrix*mat3(skinMatrix)*comb);
      longHair=width.y;
      vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);
      vec3 edge=cross(strand,normalize(-mvPosition.xyz));
      float size=width.x*(1.-.24*squall)*(1.-smoothstep(6.,10.,-mvPosition.z));
      mvPosition.xyz+=edge*inversesqrt(max(.00001,dot(edge,edge)))*size;
      gl_Position=projectionMatrix*mvPosition;
    `)
    s.fragmentShader='varying vec3 strand; varying float longHair; uniform float squall;\n'+s.fragmentShader
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
      .replace('#include <opaque_fragment>',`
        vec3 eye=normalize(vViewPosition);
        vec3 h=normalize(eye+directLight.direction);
        float a=dot(normalize(strand),h)+.08;
        float light=exp(-43.*a*a);
        float edge=1.-abs(dot(eye,normal));
        float back=max(0.,dot(directLight.direction,-eye));
        outgoingLight=outgoingLight*(1.-.29*squall)+diffuseColor.rgb*.12;
        outgoingLight+=directLight.color*(.025*light*longHair+
           (.075+.43*back*back)*pow(edge,3.)*sqrt(diffuseColor.rgb));
        #include <opaque_fragment>
      `)
  }
  const fibres=new T.SkinnedMesh(geo,hair)
  fibres.name='Clove guard hairs'
  fibres.bind(mare.skeleton,mare.bindMatrix)
  fibres.boundingSphere=mare.boundingSphere.clone()
  fibres.receiveShadow=true
  mare.add(fibres)
  return fibres
}
