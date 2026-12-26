import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// 상추 모판. A slatted, 72 × 50 cm nursery flat sitting on y=0.
export const view = [.49,.79,1]
export function createProp() {
  const group = new THREE.Group()
  group.name = 'Kitchen garden lettuce starts'
  let seed=1906327
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  const V=(...p)=>new THREE.Vector3(...p),C=(c,k=1)=>new THREE.Color(c).multiplyScalar(k)
  const {sin,cos,PI,pow}=Math
  function paint(name,roughness,double=false,metalness=0) {
    const positions=[],colors=[],indices=[],uvs=[],normals=[]
    function put(p,c,u=p.x+p.z*.39,v=p.y+p.z*.68,n=null) {
      positions.push(...p.toArray());colors.push(...c.toArray());uvs.push(u,v)
      if(n)normals.push(...n.toArray())
      return positions.length/3-1
    }
    function tri(a,b,c,tone){
      indices.push(put(a,tone),put(b,tone),put(c,tone))
    }
    function use(g,col,shade=0) {
      const a=g.attributes
      const start=positions.length/3
      for(let i=0;i<a.position.count;i++) {
        const p=V().fromBufferAttribute(a.position,i),n=V().fromBufferAttribute(a.normal,i)
        const k=1+shade*(p.y/.11-.74+n.y*.18+sin(27*p.x+7*p.z)*.15)
        put(p,C(col,k),a.uv.getX(i),a.uv.getY(i),n)
      }
      for(let i=0;i<(g.index?.count??a.position.count);i++)indices.push(start+(g.index?g.index.getX(i):i))
      g.dispose()
    }
    function bake() {
      const g=new THREE.BufferGeometry()
      g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2))
      g.setIndex(indices)
      if(normals.length===positions.length)g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3))
      else g.computeVertexNormals()
      const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness,side:double?THREE.DoubleSide:THREE.FrontSide})
      m.name=name
      const mesh=new THREE.Mesh(g,m);mesh.name=name;group.add(mesh)
    }
    return {indices,put,tri,use,bake}
  }
  const box=paint('Honeyed cedar boards',.78)
  const cuts=paint('Rift grain, knots and end checks',.87,true)
  const iron=paint('Antique tack heads',.58,false,.52)
  const soil=paint('Compost, grit and seed husks',.99)
  const greens=paint('Butterhead and bronze fringe seedlings',.66,true)
  const plank=(x,y,z,w,h,d,r,col)=>
    box.use(new RoundedBoxGeometry(w,h,d,1,r).translate(x,y,z),C(col),.35)
  // Bottom slats rest directly on the bench. Rounded open grips in the raised ends.
  for(let i=0;i<5;i++)plank(0,.009,(i-2)*.092,.674,.018,.091,.002,i%2?'#a06539':'#925b35')
  function handle(x){
    const shape=new THREE.Shape()
    shape.moveTo(-.25,.003);shape.lineTo(-.25,.096)
    shape.quadraticCurveTo(-.25,.11,-.235,.11)
    shape.lineTo(-.173,.11);shape.bezierCurveTo(-.108,.11,-.122,.165,-.068,.165)
    shape.lineTo(.068,.165)
    shape.bezierCurveTo(.122,.165,.108,.11,.173,.11)
    shape.lineTo(.235,.11);shape.quadraticCurveTo(.25,.11,.25,.096)
    shape.lineTo(.25,.003);shape.closePath()
    const hole=new THREE.Path()
    hole.moveTo(-.058,.109);hole.lineTo(.058,.109)
    hole.absarc(.058,.127,.018,-PI/2,PI/2,false)
    hole.lineTo(-.058,.145);hole.absarc(-.058,.127,.018,PI/2,PI*1.5,false)
    shape.holes.push(hole)
    const g=new THREE.ExtrudeGeometry(shape,{depth:.017,bevelThickness:.003,bevelSize:.0026,bevelSegments:1,curveSegments:5})
    g.translate(0,0,-.0085).rotateY(PI/2).translate(x,0,0)
    box.use(g,C('#a56434'),.32)
  }
  for(let s of [-1,1]){
    handle(s*.349)
    for(let row=0;row<2;row++){
      const y=.026+row*.053
      plank(0,y,s*.24,.675,.052,.024,.0035,row?'#ab6939':'#96552e')
    }
    for(let x of [-.303,.303]){
      plank(x,.055,s*.257,.038,.11,.014,.0035,'#b07c4e')
      for(let y of [.026,.081]){
        const disk=new THREE.CylinderGeometry(.006,.007,.0032,8)
        iron.use(disk.rotateX(s*PI/2).translate(x,y,s*.265),C('#55493d'))
        iron.use(new THREE.DodecahedronGeometry(.0042,0).scale(1,1,.63).translate(x,y,s*.267),C('#998166'))
      }
    }
    // Hand-drawn timber checks on the two pairs of boards.
    for(const [length,outer,side] of [[.58,.25225,false],[.45,.36072,true]]){
      const P=(u,v)=>side?V(s*outer,v,u):V(u,v,s*outer)
      for(let i=0;i<44;i++){
        const x=length*(rand()*.91-.49),y=.006+(i%2)*.053+rand()*.038
        const end=Math.min(x+.013+rand()*.15,length*.5)
        const mid=x+(end-x)*.59,h=.00046+rand()*.00155,offset=(rand()-.5)*.006
        const c=C(i%3?'#713a1e':'#d59954',.76+.32*rand())
        cuts.tri(P(x,y),P(mid,y+h+offset),P(end,y+offset),c)
        cuts.tri(P(x,y),P(end,y+offset),P(mid,y+offset-h*.36),c)
      }
      for(let i=0;i<3;i++){
        const x=length*(i-1+.35*rand())*.29,y=.019+.053*(i%2)+rand()*.016
        const at=(a,k)=>P(x+.013*k*cos(a),y+.0041*k*sin(a))
        for(let j=0;j<10;j++) {
          const a=j*PI/5,b=a+PI/5
          cuts.tri(P(x+.003,y),at(a,1),at(b,1),C('#61351f'))
          cuts.tri(at(a,1.37),at(b,1.37),at(a,1.68),C('#864622'))
        }
        cuts.tri(P(x-.031,y-.001),P(x-.013,y+.0015),P(x-.01,y-.001),C('#65361d'))
      }
    }
  }
  // A slightly heaped, coarse bed with shallow depressions between drills.
  const height=(x,z)=>.083+.005*cos(z*39)+.0017*sin(40*x+12*z)
  const rows=[]
  for(let j=0;j<=16;j++){
    const row=[]
    for(let i=0;i<=24;i++){
      const x=(i/24-.5)*.679,z=(j/16-.5)*.461
      const y=height(x,z)+rand()*.0045
      row.push(soil.put(V(x,y,z),C('#583423',.69+.59*rand())))
      if(i&&j)soil.indices.push(rows[j-1][i-1],row[i-1],row[i],rows[j-1][i-1],row[i],rows[j-1][i])
    }
    rows.push(row)
  }
  for(let i=0;i<176;i++){
    const x=(rand()-.5)*.652,z=(rand()-.5)*.438
    const r=.0025+rand()*.005
    const col=['#826247','#75482d','#492c1f','#ad865e','#663a24'][i%5]
    const g=new THREE.OctahedronGeometry(r,0)
    g.scale(i%5===3?1.85:1.25,.81,i%5===3?.39:.9)
    g.rotateY(rand()*PI);g.translate(x,height(x,z)+.002,z)
    soil.use(g,C(col))
  }

  // A fluted spoon shape around a pale embossed midrib. Each leaf has a
  // different droop, scalloping phase and its own shade of green or bronze.
  const up=V(0,1,0)
  function leaf(root,angle,length,w,spread,curl,tone,ruby,young){
    const out=V(cos(angle),0,sin(angle)),right=V(-sin(angle),0,cos(angle))
    const turn=(rand()-.5)*.46, phase=rand()*2*PI
    const sections=9
    let last
    const rib=C('#c8db63'),heart=C('#69952e'),hem=ruby?C('#a83e2d'):C('#97c634')
    const origin=root.clone().addScaledVector(out,.004*rand())
    for(let i=0;i<=sections;i++){
      const t=i/sections
      const r=length*(spread*(.62*t+.38*t*t)-curl*t*t*t*.126)
      const y=length*(t*(1.13-.32*spread)-(spread*.42-.04*curl)*t*t-.224*spread*t*t*t)
      const p=origin.clone().addScaledVector(out,r).addScaledVector(up,y).addScaledVector(right,length*turn*t*t)
      const width=w*(.08+1.14*pow(sin(PI*t*.877),.76)*(.42+t))
      const fold=out.clone().multiplyScalar(-.86*(1-t*spread)).addScaledVector(up,.45+t*spread*.52).normalize()
      const row=[]
      for(const u of [-1,-.77,-.47,-.124,0,.124,.47,.77,1]){
        const e=Math.abs(u),wave=sin(t*23+u*2.25+phase)+.46*sin(t*14-u*4+phase)
        const lip=(.54+.46*t)*pow(e,2.4)
        const rim=.16*wave*lip
        const q=p.clone().addScaledVector(right,width*u*(1+rim))
          .addScaledVector(fold,width*(e*e*(.27+.11*curl)+.19*lip*wave+.054*cos(u*PI*4+t*5)+(u===0?.046:0)))
          .addScaledVector(out,-length*(.062*e*e*t*t*t+.024*lip*wave+.032*cos(u*13+phase)*t*t))
          .addScaledVector(up,-length*(.096*e*e*t*t+.046*cos(u*14+phase)*t*t))
        const c=heart.clone().lerp(tone,Math.min(1,.15+t*1.46)).multiplyScalar(.48+t*.61+.13*wave*e)
        if(u===0)c.lerp(rib,.61*(1-t*.77))
        if(e===.124)c.lerp(rib,.15*(1-t))
        if(ruby)c.lerp(C('#8c2938'),Math.min(.89,Math.max(0,(t-.55)*1.81)+e*e*pow(t,1.6)*.61))
        c.lerp(hem,(ruby?.29:.23)*Math.max(0,Math.min(1,t*t*t+e*e*t)))
        if(young)c.lerp(C('#c2db50'),.09*t)
        row.push(greens.put(q,c,u*.5+.5,t))
      }
      if(last)for(let j=1;j<row.length;j++)
        greens.indices.push(last[j-1],last[j],row[j],last[j-1],row[j],row[j-1])
      last=row
    }
  }
  function lettuce(x,z,size,phase,bronze){
    const root=V(x,height(x,z)-.006,z),palette=bronze?['#4c8339','#709335','#59803a']:['#22723a','#448822','#599326']
    const count=size<.78?8:10
    for(let k=0;k<count;k++){
      const f=k/(count-1),a=phase+2.39996*k+(rand()-.5)*.24
      const young=f>.64
      const l=size*(.084+rand()*.011)*(1.04-.15*f)
      const w=size*(.034+rand()*.006)*(1.04-.29*f)
      const color=C(young?'#80b02b':palette[k%3],.79+.20*rand())
      leaf(root,a,l,w,.91-.57*f*f,.05+.76*f,color,bronze&&f<.61,young)
    }
  }
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
    const x=(i-1.5)*.163+(rand()-.5)*.01,z=(j-1)*.146+(rand()-.5)*.009
    const size=[.85,1.01,.91,.83,.95,.76,.98,1.01,.87,1,.89,.73][j*4+i]
    lettuce(x,z,size,rand()*PI*2,i===0||i===3&&j===1)
  }
  for(let m of [box,cuts,iron,soil,greens])m.bake()
  return group
}
