import * as THREE from 'three'

// Inside return. Set the origin on the junction of the two wall centrelines.
// Each 0.60 m wide arm runs 2 m to its flush -X or -Z cut. Bed -0.60, top 0.
export const view = [-.795,.614,-1]

export function createProp(){
  const root=new THREE.Group()
  root.name='Granite strip footing | inside return'
  const V=(x,y,z)=>new THREE.Vector3(x,y,z)
  const groups=new Map()
  function series(state){
    return ()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
  }
  const random=series(5015677)
  // Polychrome mica and feldspar grains in a weathered, brushed surface.
  function granite(){
    if(typeof document==='undefined')return null
    const c=document.createElement('canvas'),size=512
    c.width=c.height=size
    const ctx=c.getContext('2d'),rng=series(4811), pixels=ctx.createImageData(size,size)
    const layers=[4,16,64,128].map(n=>{
      const f=Array.from({length:n*n},()=>rng()-.5)
      const at=(x,y)=>f[(x%n)+(y%n)*n]
      return function(u,v){
        const x=Math.floor(u*n),y=Math.floor(v*n)
        const a=u*n-x,b=v*n-y
        return ((1-a)*at(x,y)+a*at(x+1,y))*(1-b)+((1-a)*at(x,y+1)+a*at(x+1,y+1))*b
      }
    })
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const u=x/size,v=y/size,i=(y*size+x)*4
      const hue=layers[0](u,v)
      const b=222+34*hue+38*layers[1](u,v)+29*layers[2](u,v)+57*layers[3](u,v)+31*(rng()-.5)
      pixels.data.set([b+13*hue,b+6*hue,b-17*hue,255],i)
    }
    ctx.putImageData(pixels,0,0)
    for(let i=0;i<11000;i++){
      ctx.fillStyle=rng()>.54?'rgba(60,51,46,.42)':'rgba(255,252,227,.8)'
      const x=rng()*size,y=rng()*size,d=.55+rng()**3*2.15
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+d,y-.38*d)
      ctx.lineTo(x+d*1.66,y+d*.69);ctx.lineTo(x+d*.47,y+d);ctx.fill()
    }
    const tex=new THREE.CanvasTexture(c)
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping
    tex.anisotropy=4;tex.colorSpace=THREE.SRGBColorSpace
    return tex
  }
  const grain=granite()
  const stone=(name,color)=>new THREE.MeshStandardMaterial({
    name,color,map:grain,bumpMap:grain,bumpScale:.0013,roughness:.89,vertexColors:true
  })
  const lime=stone('Recessed buff lime mortar',0xaea38e)
  const foundation=stone('Water-darkened granite foot',0x908b81)
  const ashlar=[
    stone('Warm granite',0x998f80),stone('Sandy hewn granite',0xb4a38d),
    stone('Rose dressed granite',0xb19a82),stone('Ash grey gritstone',0x9b988e),
    stone('Honey grey granite',0xb0a48e)]
  const slab=[stone('Dressed granite coping',0xbab2a2),stone('Buff coping stone',0xc2b49e),stone('Grey coping stone',0xb1aca2)]
  const lead=new THREE.MeshStandardMaterial({name:'Hammered lead grout',color:0x636264,vertexColors:true,metalness:.42,roughness:.75})
  const cramp=new THREE.MeshStandardMaterial({name:'Oxidised iron cramps',color:0x574638,vertexColors:true,metalness:.48,roughness:.59})
  let offset=0
  function face(m,a,b,c,d,value=1){
    if(!groups.has(m))groups.set(m,{pos:[],uv:[],col:[]})
    const {pos,uv,col}=groups.get(m)
    const n=V().subVectors(b,a).cross(V().subVectors(c,a)), axis=[Math.abs(n.x),Math.abs(n.y),Math.abs(n.z)]
    const i=axis.indexOf(Math.max(...axis))
    for(const p of d?[a,b,c,a,c,d]:[a,b,c]){
      pos.push(p.x,p.y,p.z)
      uv.push((i===0?p.z:p.x)*1.4+offset,(i===1?p.z:p.y)*1.4+offset*.52)
      col.push(value,value,value)
    }
  }
  // Offset an arbitrary convex plan, keeping both connection planes square.
  function course(m,plan,levels,rough=0){
    offset=random()*3
    const len=plan.length
    const dir=plan.map((p,i)=>plan[(i+1)%len].clone().sub(p).normalize())
    const normal=dir.map(e=>V(-e.z,0,e.x))
    function ring(h,s){
      return plan.map((p,i)=>{
        const j=(i+len-1)%len,a=normal[j],b=normal[i]
        const da=(p.x===-2&&Math.abs(a.x)>.99)||(p.z===-2&&Math.abs(a.z)>.99)?0:s
        const db=(p.x===-2&&Math.abs(b.x)>.99)||(p.z===-2&&Math.abs(b.z)>.99)?0:s
        const den=a.x*b.z-b.x*a.z
        return V(p.x+(da*b.z-db*a.z)/den,h,p.z+(db*a.x-da*b.x)/den)
      })
    }
    const rings=levels.map(([h,s])=>ring(h,s))
    for(let j=0;j<2;j++){
      const r=rings[j?rings.length-1:0]
      for(let i=2;i<len;i++){
        if(j)face(m,r[0],r[i],r[i-1])
        else face(m,r[0],r[i-1],r[i])
      }
    }
    for(let i=0;i<len;i++){
      const k=(i+1)%len
      for(let j=1;j<rings.length;j++){
        const r=rings[j-1],t=rings[j], v=levels[j][2]??1
        face(m,r[i],t[i],t[k],r[k],v)
      }
      if(!rough)continue
      // Rock-faced ashlar with a continuous flat drafted margin.
      const j=2,a=rings[j][i],b=rings[j][k],width=a.distanceTo(b)
      if(width<.15||Math.abs(normal[i].x)>.1&&Math.abs(normal[i].z)>.1)continue
      if(Math.abs(a.x+2)<.001&&Math.abs(b.x+2)<.001||Math.abs(a.z+2)<.001&&Math.abs(b.z+2)<.001)continue
      const outward=normal[i].clone().negate()
      const y0=levels[0][0], y1=levels.at(-1)[0]
      const n=Math.ceil(width/.054)
      const edge=[0,.056,.241,.462,.74,.917,1]
      let prev
      for(let h=0;h<edge.length;h++){
        const row=[]
        for(let u=0;u<=n;u++){
          const lip=u===0||u===n||h===0||h===edge.length-1
          const alpha=(u+(lip?0:(random()-.5)*.56))/n
          const beta=edge[h]+(lip?0:(random()-.5)*.087)
          const p=a.clone().lerp(b,(.017+alpha*(width-.034))/width)
          p.y=y0+.019+beta*(y1-y0-.038)
          const depth=lip?-.001:rough*(.31+random()*.69)
          p.addScaledVector(outward,depth)
          row.push(p)
          if(u&&prev){
            const v=.894+.178*random()
            face(m,prev[u-1],row[u-1],row[u],null,v)
            face(m,prev[u-1],row[u],prev[u],null,v+.022)
          }
        }
        prev=row
      }
    }
  }
  function plan(a,b,r,turn=false,miter=false){
    const pts=[[a,-r],[miter?-r-.006:b,-r],[miter?r-.006:b,r],[a,r]]
    return turn?pts.reverse().map(([x,z])=>V(z,0,x)):pts.map(([x,z])=>V(x,0,z))
  }
  // Lime core spans the returns, stops just behind the dressed ends.
  course(lime,plan(-1.998,.276,.276),[[-.596,0],[-.013,0]])
  course(lime,plan(-1.998,-.276,.276,true),[[-.596,0],[-.013,0]])
  // Staggered bond. Header direction changes at every course.
  function bond(turn,r,levels,ends,returns,options,relief){
    let k=0
    for(const [cross,cuts] of [[turn,ends],[!turn,returns]]){
      for(let j=0;j<cuts.length-1;j++){
        const gap=.005
        const a=cuts[j]+(j===0?0:gap),b=cuts[j+1]-(j+2===cuts.length?0:gap)
        course(options[k++%options.length],plan(a,b,r,cross),levels,relief)
      }
    }
  }
  bond(false,.3,[[-.6,.008],[-.592,0],[-.509,0,.91],[-.483,.011],[-.465,.011],[-.459,.018]],
    [-2,-1.24,-.544,.30],[-2,-1.113,-.31],[foundation,ashlar[3],foundation],0)
  for(let i=0;i<2;i++){
    const y=-.449+.171*i
    const levels=[[y,.008],[y+.008,.002],[y+.016,0,.97],[y+.145,0],[y+.154,.003],[y+.161,.01]]
    if(!i)bond(true,.281,levels,[-2,-1.514,-.936,-.362,.281],[-2,-1.306,-.809,-.291],
      [ashlar[0],ashlar[2],ashlar[3],ashlar[1],ashlar[4]],.014)
    else bond(false,.281,levels,[-2,-1.483,-.978,-.435,.281],[-2,-1.25,-.735,-.291],
      [ashlar[4],ashlar[1],ashlar[3],ashlar[2],ashlar[0]],.014)
  }
  // Weathered drip, square fillet and a rubbed top bevel on the coping.
  const cap=[[-.107,.015],[-.099,.015],[-.085,.005],[-.081,0],[-.019,0],[-.004,.011],[-.0006,.017]]
  for(const turn of [false,true]){
    const cuts=turn?[-2,-1.334,-.72]:[-2,-1.278,-.764]
    for(let i=0;i<3;i++){
      const a=cuts[i]+(i ? .0045 : 0)
      course(slab[(i+Number(turn))%3],plan(a,i===2?0:cuts[i+1]-.0045,.30,turn,i===2),cap)
    }
  }
  // Two shallow leaded iron dogs crossing the mitre, flush with the bed.
  for(const q of [-.13,.13]){
    const place=(x,z)=>V(q+(x+z)*Math.SQRT1_2,0,q+(z-x)*Math.SQRT1_2)
    for(const [m,r,l,y] of [[lead,.024,.116,-.0004],[cramp,.016,.107,0]]){
      course(m,[place(-l,-r),place(l,-r),place(l,r),place(-l,r)],[[-.016,0],[y-.002,0],[y,.002]])
    }
    for(const t of [-1,1]){
      const x=t*.091
      const socket=[place(x-.024,-.034),place(x+.024,-.034),place(x+.024,.034),place(x-.024,.034)]
      course(lead,socket,[[-.012,0],[-.0002,0]])
    }
  }
  for(const [m,data] of groups){
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(data.pos,3))
    g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(data.pos.length),3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(data.uv,2))
    g.setAttribute('color',new THREE.Float32BufferAttribute(data.col,3))
    g.computeVertexNormals()
    const mesh=new THREE.Mesh(g,m)
    mesh.name=m.name
    root.add(mesh)
  }
  return root
}
