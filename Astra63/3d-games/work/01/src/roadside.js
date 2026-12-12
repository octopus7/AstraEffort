import * as T from 'three'
import {finish} from './reflections'
import {onGround,groundY} from './surface'
import {road} from './physics'
import {shadeBase} from './shadowfield'

// Pack albedo, metalness, roughness and a small reflective marking term.
// Every component of a 100 m sector uses the same physical shader and draw.
function coat(rgb,metal,rough,returnLight=0){
  return [...new T.Color(rgb).toArray(),metal,rough,returnLight].map(x=>Math.round(x*255))
}
export const ink=coat(0x302c43,.32,.51),alloy=coat(0x9195a6,.81,.33)
export const lime=coat(0xe0ff2e,.04,.42,.45),orange=coat(0xff5117,.08,.37,.33),bone=coat(0xffedd8,.06,.39,.25)
const satin=coat(0xc7bfbb,.86,.28),dark=coat(0x454359,.64,.48),rubber=coat(0x261f2a,.04,.88)
const metal=finish(0xffffff,.42,.7)
metal.vertexColors=true
const paint=metal.onBeforeCompile
metal.onBeforeCompile=shader=>{
  paint(shader)
  // At MSAA silhouettes the pixel centre may lie outside the pressed lip.
  // Sample both colour and coating at a covered position on the triangle.
  shader.vertexShader='attribute vec3 coating;centroid varying vec3 filmGrade;\n'+shader.vertexShader
    .replace('#include <color_pars_vertex>','centroid varying vec3 vColor;')
    .replace('#include <color_vertex>','#include <color_vertex>\nfilmGrade=coating;')
  shader.fragmentShader='centroid varying vec3 filmGrade;\n'+shader.fragmentShader
    .replace('#include <color_pars_fragment>','centroid varying vec3 vColor;')
    .replace('#include <metalnessmap_fragment>',`
      float metalnessFactor=filmGrade.x;
      roughnessFactor=min(1.,filmGrade.y+.18*smoothstep(15.,65.,length(vViewPosition)));
      totalEmissiveRadiance+=filmGrade.z*diffuseColor.rgb;`)
    .replace('sunlightAt(sunPoint)','sunlightAt(sunPoint+.13*surfaceNormal)')
}
const circle=n=>Array.from({length:n},(_,i)=>[Math.cos(2*Math.PI*i/n),Math.sin(2*Math.PI*i/n)])
const pin=circle(8),rim=circle(12)
const loop=n=>Array.from({length:n},(_,i)=>i)
const square=[0,2,4,6],cross=[0,3,6,9],plate=[0,3,4,7,8,11,12,15],cap=[1,5,9,13]
const ring8=loop(8),ring12=loop(12),ring16=loop(16),edge=loop(22)
const shaft=[[-.17,.168,rubber],[.071,.168,rubber],[.113,.134,dark,.78],[.122,.103,alloy,.9]]
const staff=[...shaft,[.164,.059,dark],[5.751,.055,alloy],[5.776,.046,satin,1.1]]
const pole=[...shaft,[.163,.096,dark],[1.67,.091,dark],[1.724,.109,alloy],[1.806,.109,alloy],[1.84,.089,dark],[2.54,.089,dark]]
const marker=[...shaft,[.176,.109,ink],[.706,.092,ink],[.724,.1,satin,.35],
  [.753,.099,ink],[.754,.099,bone],[.948,.099,bone],[.949,.099,ink],[.977,.104,ink],
  [.984,.106,orange],[1.065,.106,orange],[1.079,.10,orange,.65],[1.089,.084,ink,1.4]]
const mount=[...shaft,[.165,.096,dark],[.755,.091,dark],[.79,.081,alloy,.61],[.805,.052,satin,1.4]]
// Cross section of the rolled edge and pressed double rib. Coordinates
// are metres above the foot and metres inward, followed by the normal angle.
const folds=[
  [.32,-.028,-2.89,dark],[.267,-.019,-1.81,alloy],[.259,.016,-1.41,alloy],
  [.305,.143,-1.03,alloy],[.327,.164,-.46,satin],[.351,.168,.09,satin],
  [.372,.151,.8,alloy],[.434,.046,.91,dark],[.451,.035,0,dark],
  [.472,.045,-.84,dark],[.53,.151,-.96,alloy],[.552,.174,-.39,satin],
  [.571,.177,0,ink],[.581,.178,0,ink],[.582,.178,0],[.71,.178,0],
  [.711,.178,0,ink],[.727,.175,.26,ink],[.75,.157,.91,satin],
  [.797,.038,1.26,alloy],[.804,-.003,1.71,satin],[.79,-.028,2.76,dark]
]
export function furniture(){
  const positions=[],normals=[],colors=[],traits=[],parts=[]
  let index,far
  function section(s){
    index=[];far=[]
    parts.push({s,index,far})
  }
  const count=()=>positions.length/3
  function vert(x,y,z,nx,ny,nz,m){
    positions.push(x,y,z)
    normals.push(Math.round(nx*127),Math.round(ny*127),Math.round(nz*127))
    colors.push(m[0],m[1],m[2]);traits.push(m[3],m[4],m[5])
  }
  // Bridge two closed, consistently wound sections.
  function bridge(out,first,second,ring,flip=false){
    for(let i=0;i<ring.length;i++){
      const u=ring[i],v=ring[(i+1)%ring.length],a=first+u,b=first+v
      if(flip)out.push(a,second+v,second+u,a,b,second+v)
      else out.push(a,second+u,second+v,a,second+v,b)
    }
  }
  function lid(out,first,ring,flip){
    for(let i=1;i<ring.length-1;i++)out.push(first+ring[0],first+ring[i+(flip?1:0)],first+ring[i+(flip?0:1)])
  }
  function post(x,y,z,shape,ring=pin){
    const n=ring.length,detail=n===8?ring8:ring12,simple=n===8?square:cross
    let last=-1
    for(let i=0;i<shape.length;i++){
      const [height,r,m,angle=0]=shape[i]
      const base=count(),ca=Math.cos(angle),sa=Math.sin(angle)
      for(const [u,v] of ring)vert(x+r*u,y+height,z+r*v,ca*u,sa,ca*v,m)
      if(i)bridge(index,base-n,base,detail)
      // Preserve both ends of the white and orange bands at any distance.
      if(i<2||i===4||i===shape.length-1||shape===marker&&(i>=7&&i<=10||i===12)){
        if(last>=0)bridge(far,last,base,simple)
        last=base
      }
    }
    lid(index,last,detail,true)
    lid(far,last,simple,true)
  }
  function box(m,x,y,z,w,h,d,yaw=0,roll=0){
    const cs=Math.cos(yaw),sn=Math.sin(yaw),ct=Math.cos(roll),st=Math.sin(roll)
    const r=Math.min(.156,w*.22,h*.22),bevel=Math.min(d*.246,r*.42),first=count()
    // Round the four corners, then sweep a short fillet along the rim.
    const emit=(u,v,t,nx,ny,nz)=>{
      const along=ct*u-st*v,n=ct*nx-st*ny
      vert(x+cs*along+sn*t,y+st*u+ct*v,z-sn*along+cs*t,
        cs*n+sn*nz,st*nx+ct*ny,-sn*n+cs*nz,m)
    }
    for(let j=0;j<4;j++){
      const edge=j===0||j===3,a=edge?r-bevel:r
      const t=[-d*.5,-d*.5+bevel,d*.5-bevel,d*.5][j]
      for(let i=0;i<4;i++){
        const tx=(i===0||i===3?1:-1)*(w/2-r),ty=(i<2?1:-1)*(h/2-r)
        for(let k=0;k<4;k++){
          const f=Math.PI*(i/2+k/6),u=Math.cos(f),v=Math.sin(f)
          emit(tx+a*u,ty+a*v,t,edge?0:u,edge?0:v,edge?(j?1:-1):0)
        }
      }
      if(j)bridge(index,count()-32,count()-16,ring16,true)
    }
    lid(index,first,ring16,true);lid(index,first+48,ring16,false)
    // Keep each bevel ring even on distant beams. Connecting the two
    // end faces directly would interpolate between opposing normals.
    const contour=Math.max(w,h)>1?plate:cap
    for(let j=0;j<48;j+=16)bridge(far,first+j,first+j+16,contour,true)
    lid(far,first,contour,true);lid(far,first+48,contour,false)
  }
  function board(s,dir,face){
    section(s)
    const d=-dir*12.85,p=road(s,d),yaw=-p.a+dir*.63
    const px=Math.cos(yaw),pz=-Math.sin(yaw)
    const h=onGround(s,d)[1]+2.125
    for(const u of [-1.28,1.28]){
      const x=p.x+px*u,z=p.z+pz*u
      const ds=u*dir*Math.sin(.63),dsSide=u*Math.cos(.63)
      const y=groundY(x,z,s+ds,d+dsSide)??onGround(s+ds,d+dsSide)[1]
      shadeBase(s+ds,d+dsSide,.55,.44,.68)
      post(x,y,z,pole)
      box(dark,x,h-1.005,z,.294,.12,.26,yaw)
    }
    box(alloy,p.x,h,p.z,4.013,1.86,.22,yaw)
    box(ink,p.x-pz*.111,h,p.z+px*.111,3.899,1.751,.058,yaw)
    face(p.x-pz*.145,h,p.z+px*.145,yaw,dir<0)
  }
  function flag(s,side){
    section(s)
    const d=side*11.68,p=onGround(s,d)
    post(...p,staff)
    shadeBase(s,d,.43,.42,.61)
    return p
  }
  function rail(from,to,side,accent,head,tail){
    section(from)
    const d=side*11.22
    // Use the very same endpoint frame for each neighbouring panel.
    // A continuous cross section follows the curve, including tile seams.
    for(const s of [from,to]){
      // Fittings are emitted first to keep the two rail profiles adjacent.
      const [x,y,z]=onGround(s,d),a=road(s).a
      const nx=-side*Math.cos(a),nz=-side*Math.sin(a)
      if(s===from||tail){
        const px=x-.076*nx,pz=z-.076*nz
        post(px,groundY(px,pz,s,d+.076*side)??y,pz,mount)
        shadeBase(s,d+.076*side,.43,.39,.66)
      }
      if(s===from?head:tail){
        box(dark,x+.073*nx,y+.531,z+.073*nz,.247,.576,.106,-a)
        box(orange,x+.073*nx,y+.645,z+.073*nz,.254,.139,.114,-a)
      }
    }
    for(const s of [from,to]){
      const [x,y,z]=onGround(s,d),a=road(s).a
      const nx=-side*Math.cos(a),nz=-side*Math.sin(a)
      for(const [h,q,f,m] of folds){
        const k=Math.cos(f)
        vert(x+q*nx,y+h,z+q*nz,k*nx,Math.sin(f),k*nz,m||accent)
      }
      // Both ranges use exactly the same rib profile to avoid a crack.
      if(s===to)for(const out of [index,far])bridge(out,count()-2*edge.length,count()-edge.length,edge,side>0)
    }
    shadeBase((from+to)/2,d,.62,to-from,.29)
  }
  function bollard(s,d){
    section(s)
    shadeBase(s,d,.56,.48,.65)
    post(...onGround(s,d),marker,rim)
  }
  function build(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('normal',new T.Int8BufferAttribute(normals,3,true))
    geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
    geo.setAttribute('coating',new T.Uint8BufferAttribute(traits,3,true))
    // Two runs in descending road order. A single contiguous draw spans
    // the near run's tail and far run's head. No streaming or extra draws.
    parts.sort((a,b)=>b.s-a.s)
    const faces=[],cuts=[]
    for(const p of parts){
      faces.push(...p.index)
      cuts.push([p.s,faces.length])
    }
    const full=faces.length
    for(let i=0;i<parts.length;i++){
      faces.push(...parts[i].far)
      cuts[i].push(faces.length)
    }
    geo.setIndex(faces)
    geo.setDrawRange(0,full)
    const mesh=new T.Mesh(geo,metal)
    mesh.onBeforeRender=(_,scene,camera)=>{
      // Keep the quarter-metre shadow grid independent of camera LOD.
      if(camera.isOrthographicCamera)return geo.setDrawRange(full,geo.index.count-full)
      const s=camera.station
      let start=0,end=full,prev=0
      for(const [at,a,b] of cuts){
        if(at>s+82){start=a;end=b}
        else if(start)break
        else if(at<s-26){end=prev;break}
        prev=a
      }
      geo.setDrawRange(start,end-start)
    }
    return mesh
  }
  return {build,box,board,rail,bollard,flag,section}
}
