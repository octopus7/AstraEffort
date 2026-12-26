import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// 야영용 접이 의자. Open scissor frame, y=0 on the four soles, seat lip at 45 cm.
export const view = [.72,.42,1]
export function createProp(){
  const chair=new THREE.Group()
  chair.name='Folding ash and duck canvas camp chair'
  const V=(...p)=>new THREE.Vector3(...p), C=(c,k=1)=>new THREE.Color(c).multiplyScalar(k)
  const {sin,cos,PI,pow}=Math, X=V(1,0,0), Y=V(0,1,0), Z=V(0,0,1)
  let seed=986431
  const rand=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
  function surface(name,roughness,double=false,metalness=0){
    const positions=[],colors=[],uv=[],index=[],normals=[]
    function put(p,c,u=.5,v=.5,n){
      positions.push(...p.toArray()); colors.push(...c.toArray());uv.push(u,v)
      if(n)normals.push(...n.toArray())
      return positions.length/3-1
    }
    function grid(us,vs,f){
      let prev
      for(let j=0;j<vs.length;j++){
        const row=us.map((u,i)=>{
          const {p,c}=f(u,vs[j],i,j)
          return put(p,c,u,vs[j])
        })
        if(prev)for(let i=1;i<row.length;i++)
          index.push(prev[i-1],prev[i],row[i],prev[i-1],row[i],row[i-1])
        prev=row
      }
    }
    function shape(g,col,shade=0){
      const a=g.attributes,start=positions.length/3
      for(let i=0;i<a.position.count;i++){
        const p=V().fromBufferAttribute(a.position,i),n=V().fromBufferAttribute(a.normal,i)
        const scale=1+shade*(n.y*.3+p.y-.42+sin(p.z*12+p.y*6)*.18)
        put(p,C(col,scale),a.uv.getX(i),a.uv.getY(i),n)
      }
      for(let i=0;i<(g.index?.count??a.position.count);i++)index.push(start+(g.index?g.index.getX(i):i))
      g.dispose()
    }
    function quad(a,b,c,d,color){
      const i=put(a,color,0,0)
      put(b,color,1,0);put(c,color,1,1);put(d,color,0,1)
      index.push(i,i+1,i+2,i,i+2,i+3)
    }
    function bake(){
      const g=new THREE.BufferGeometry()
      for(const [id,array,n] of [['position',positions,3],['color',colors,3],['uv',uv,2]])g.setAttribute(id,new THREE.Float32BufferAttribute(array,n))
      g.setIndex(index)
      if(normals.length===positions.length)g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3))
      else g.computeVertexNormals()
      const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness,side:double?THREE.DoubleSide:THREE.FrontSide})
      m.name=name
      const mesh=new THREE.Mesh(g,m);mesh.name=name;chair.add(mesh)
    }
    return {grid,shape,quad,bake}
  }
  const wood=surface('Oiled mountain ash',.69)
  const grain=surface('Fine grain and worn edges',.83,true)
  const steel=surface('Gunmetal ferrules and washers',.54,false,.62)
  const brass=surface('Bronze carriage bolts',.38,false,.68)
  const cloth=surface('Lagoon canvas with woven saffron border',.91,true)
  const leather=surface('Russet leather stays',.74,true)
  const cord=surface('Flax stitching and bound seams',.85,true)
  const range=n=>Array.from({length:n+1},(_,i)=>i/n)
  function beam(a,b,w,h,col,detail=0,mat=wood){
    const dir=b.clone().sub(a).normalize(),len=a.distanceTo(b),p=a.clone().lerp(b,.5)
    const up=dir.clone().cross(X)
    const g=new RoundedBoxGeometry(w,h,len,1,Math.min(w,h,len)*.17)
    g.rotateX(Math.atan2(-dir.y,dir.z)).translate(...p.toArray())
    mat.shape(g,C(col),mat===wood?.34:0)
    if(!detail)return
    for(let i=0;i<4;i++){
      const normal=i%2?up:X,cross=i%2?X:up
      const d=(i%2?h:w)*.5+.00028,k=(i%2?w:h)*.32
      const at=(t,z)=>a.clone().addScaledVector(dir,t*len).addScaledVector(normal,i>1?d:-d).addScaledVector(cross,z)
      for(let j=0;j<detail;j++){
        const x=.02+rand()*.86,y=(rand()-.5)*k*1.84
        const end=Math.min(.979,x+.05+rand()*.29),mid=(end+x)*.5,dy=y+(rand()-.5)*.0026
        grain.quad(at(x,y),at(mid,dy+.0013),at(end,y),at(mid,dy),C(col,j%3===2?1.57:.6))
      }
    }
  }
  function rod(x,y,z,l,r,mat,tone,r2=r,n=16){
    const g=new THREE.CylinderGeometry(r2,r,l,n).rotateZ(-PI/2).translate(x,y,z)
    mat.shape(g,C(tone),mat===wood?.3:0)
  }
  const black='#41454a',bronze='#dea251'
  function hinge(s,x,y,z,r){
    rod(s*(x+.0015),y,z,.003,r,steel,black)
    rod(s*(x+.004),y,z,.002,r*.78,brass,'#a96930')
    const cap=new THREE.SphereGeometry(r*.64,12,6).scale(.53,1,1).translate(s*(x+.0042),y,z)
    brass.shape(cap,C(bronze))
  }
  for(const s of [-1,1]){
    for(const frame of [-1,1]){
      const x=s*(frame===1?.226:.268)
      const a=V(x,.021,frame*.24647),b=V(x,.441,-frame*.218)
      const dir=b.clone().sub(a).normalize()
      beam(a.clone().addScaledVector(dir,.012),b,.038,.049,frame===1?'#a6602f':'#ad6d35',12)
      const start=V(x,.021,frame*.24647)
      beam(start,start.clone().addScaledVector(dir,.051),.041,.052,black,0,steel)
      // A short, flat, rounded sole is let into the angled steel end shoe.
      steel.shape(new RoundedBoxGeometry(.043,.025,.053,1,.004).translate(x,.0125,.238*frame),C('#373c40'))
      const y=.077,z=frame*(.252-(y-.016)*(.470/.425))
      const radius=frame===1?.015:.016
      if(s===1)rod(0,y,z,Math.abs(x)*2,radius,wood,'#88502b')
      hinge(s,Math.abs(x)+.019,y,z,.011)
    }
    const rear=V(s*.268,.418,-.193),top=V(s*.268,.86,-.299)
    beam(rear.clone().lerp(top,-.045),top,.035,.038,'#985325',8)
    beam(rear.clone().lerp(top,.962),top.clone().lerp(rear,-.004),.038,.041,black,0,steel)
    // Washer between the scissor members and exposed hinge pins.
    const y=.016+.425*.252/.470
    rod(s*.247,y,0,.006,.021,steel,black)
    hinge(s,.287,y,0,.023)
    rod(s*.247,.418,-.193,.006,.021,steel,black)
    hinge(s,.2855,.418,-.193,.021)
    hinge(s,.287,.418,.193,.018)
  }
  rod(0,.418,-.193,.477,.021,wood,'#8e522c')
  rod(0,.418,.193,.549,.021,wood,'#995629')
  const duck='#167372',shade='#134d50',sun='#e89a32',flax='#f3d699'
  function stitch(a,b,n,w=.0013,color=flax){
    const cross=b.clone().sub(a).cross(n).normalize().multiplyScalar(w*.5)
    cord.quad(a.clone().sub(cross),a.clone().add(cross),b.clone().add(cross),b.clone().sub(cross),C(color))
  }
  // Sling seat wraps both cross dowels. The weft is taut along Z, the centre
  // hangs lower than the reinforced edges and there are little tension folds.
  function seat(t,v){
    const u=t*2-1, sag=sin(v*PI), edge=pow(Math.abs(u),3)
    const y=.442-sag*(.053-.024*edge)+sag*.003*cos(u*15+v*2)+.002*edge*sin(15*v)
    return V(u*(.204-sag*.006),y,.193*(2*v-1))
  }
  const weft=[0,.009,.018,.034,.036,.048,...range(18).slice(1,-1).map(t=>.05+.9*t),.952,.964,.966,.982,.991,1]
  function seatColor(t,v){
    const edge=Math.min(t,1-t)
    return C(edge<.01?shade:edge<.034?'#226663':edge<.036?'#105054':duck,
      .89+.11*cos(t*12+v)+.19*sin(v*PI)+.13*pow(Math.abs(t*2-1),3))
  }
  cloth.grid(weft,range(20),(u,v)=>({p:seat(u,v),c:seatColor(u,v)}))
  for(let s of [-1,1]){
    const v=s===1?1:0
    cloth.grid(weft,range(13),(u,t)=>{
      const p=seat(u,v)
      const a=t*PI*1.23
      p.z+=s*.024*sin(a)
      p.y+=.024*(cos(a)-1)
      return {p,c:seatColor(u,v).multiplyScalar(1-t*.28)}
    })
    const u=s>0?.976:.024
    cloth.grid(range(8),range(20),(t,q)=>{
      const p=seat(v,q)
      p.x+=.0024*sin(t*2*PI)
      p.y+=.0024*cos(t*2*PI)-.0008
      return {p,c:C('#1c5653')}
    })
    cloth.grid(range(8),range(13),(t,q)=>{
      const p=seat(v,v),a=q*PI*1.23
      const r=.0232+.0024*cos(t*2*PI)
      p.x+=.0024*sin(t*2*PI)
      p.y+=r*cos(a)-.024
      p.z+=s*r*sin(a)
      return {p,c:C('#1c5653')}
    })
    for(let i=0;i<29;i++){
      const path=t=>seat(u,t).addScaledVector(Y,.00081)
      stitch(path((i+.11)/29),path((i+.68)/29),Y,.00146)
    }
  }
  // The back panel has a bowed lower edge, a gently eased top and full
  // rolled sleeves over both posts. Woven bands continue around the back.
  const stripe=[0,.015,.033,.054,.064,.088,.093,.117,.123,.142,.15,.178,.184,.22,.31,.41,.51,.61,.72,.806,.812,.839,.846,.856,.86,.898,.904,.928,.957,.982,1]
  const band=v=> v<.03||v>.974?shade:v<.062||v>.95?'#216562':
    (v>=.093&&v<=.117)||(v>=.812&&v<=.839)?flax:
    (v>=.15&&v<=.178)||(v>=.86&&v<=.898)?sun:duck
  function back(u,v){
    const x=2*u-1,loose=(1-x*x)
    const y=.606+.221*v-loose*(.028-.013*v)+loose*.003*sin(8*u+v*2)
    const z=-.193-(y-.418)*.106/.442+.019-loose*(.056+.01*sin(4*v))
      +loose*.0042*cos(17*u+v*5)+.003*sin(13*v)*pow(x,4)
    return V(.247*x,y,z)
  }
  cloth.grid(range(28),stripe,(u,v)=>({
    p:back(u,v),c:C(band(v),.89+.16*v+.095*sin(u*10+v*1.7)+.06*sin(29*u)*sin(PI*v))
  }))
  for(let s of [-1,1]){
    const u=s===1?1:0
    cloth.grid(range(18),stripe,(f,v)=>{
      const p=back(u,v),a=(f*2-1)*PI
      p.x=s*(.268+.0265*sin(a))
      p.z=-.193-(p.y-.418)*.106/.442+.027*cos(a)
      return {p,c:C(band(v),.96+.08*cos(a))}
    })
    // Folded flap and welt at the inside of each pocket.
    cloth.grid([0,.08,.17,.82,.96,1],stripe,(t,v)=>{
      const p=back(u,v)
      p.x=s*(.24+t*.027)
      p.z+=.008*t+.0017*sin(t*PI)
      return {p,c:C(band(v),t<.17?.75:1.07)}
    })
    for(let i=0;i<16;i++){
      const seam=t=>back(u,t).addScaledVector(Z,.004)
      stitch(seam((i+.1)/16),seam((i+.63)/16),Z)
    }
    for(let i=0;i<34;i++){
      const seam=t=>back(t,s===1?.962:.042).addScaledVector(Z,.0013)
      stitch(seam((i+.08)/34),seam((i+.64)/34),Z)
    }
  }
  // Two flexible back stays. The front end has a strap eye on the same axis
  // as the forward seat dowel, the other end is riveted under the sleeve.
  for(let s of [-1,1]){
    const a=V(s*.293,.418,.193),b=V(s*.293,.58,-.232)
    function strap(u,t){
      const point=a.clone().lerp(b,t)
      point.y-=.024*sin(t*PI)
      const k=.015+.005*pow(cos(PI*t),10)
      const norm=V(0,.425,.162-.024*PI*cos(PI*t)).normalize()
      return point.addScaledVector(norm,(2*u-1)*k)
    }
    const steps=range(18)
    for(let f of [-1,1]){
      leather.grid([0,.067,.14,.87,.934,1],steps,(u,t)=>{
        const d=Math.min(u,1-u)
        return {p:strap(u,t).addScaledVector(X,s*f*.0028),
          c:C(d<.06?'#57311e':d<.1?'#be7543':'#934020',.85+.15*cos(PI*t*2))}
      })
      leather.grid([0,1],steps,(u,t)=>({
        p:strap(f===1?1:0,t).addScaledVector(X,s*.0056*(u-.5)),c:C('#764324')
      }))
      for(let i=0;i<24;i++){
        const seam=t=>strap(f>0?.824:.176,t).addScaledVector(X,s*.00324)
        stitch(seam((i+.14)/24),seam((i+.64)/24),X,.00114,'#dfa262')
      }
    }
    for(const p of [a,b]){
      rod(s*.291,p.y,p.z,.012,.019,leather,'#8d4023')
      hinge(s,.297,p.y,p.z,.0137)
    }
  }
  for(const m of [wood,grain,steel,brass,cloth,leather,cord])m.bake()
  return chair
}
