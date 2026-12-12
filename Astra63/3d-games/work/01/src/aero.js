import * as T from 'three'
import {patch} from './panels'
import {finish} from './reflections'

// A closed extrusion with a real, bevelled lightening hole for each upright.
// The end fins use the same sweeping rim, but are skinned on both sides.
const arc=Array.from({length:33},(_,i)=>{
  const f=(i%32)*Math.PI/16
  const shape=a=>Math.sign(a)*Math.abs(a)**.59
  return [shape(Math.cos(f)),shape(Math.sin(f))]
})
function band(mesh,m,side,shape,steps){
  const pos=([u,v],[dx,r])=>{
    const [x,y,z]=shape(r*u,r*v)
    return [side*(x+dx),y,z]
  }
  const g=patch(arc,steps,pos,side>0)
  const n=g.attributes.normal,a=new T.Vector3(),b=a.clone()
  for(let i=0;i<n.count;i+=arc.length){
    const end=i+arc.length-1
    a.fromBufferAttribute(n,i).add(b.fromBufferAttribute(n,end)).normalize()
    n.setXYZ(i,a.x,a.y,a.z);n.setXYZ(end,a.x,a.y,a.z)
  }
  mesh(g,m,0,0,0)
}
function cap(mesh,m,side,shape,dx,r){
  const g=new T.BufferGeometry(),index=[],points=[]
  for(const [u,v] of arc.slice(0,-1)){
    const [x,y,z]=shape(r*u,r*v)
    points.push(side*(x+dx),y,z)
  }
  for(let i=2;i<32;i++)index.push(0,i,i-1)
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex((dx>0)===(side>0)?index:index.reverse())
  g.computeVertexNormals()
  mesh(g,m,0,0,0)
}

export function aero(mesh,surface,rounded,body,roof,trim,carbon,ink,metal){
  const resin=finish(0x232234,.32,.13,.78)
  resin.clearcoatRoughness=.174
  const span=[-1,-.983,-.924,-.836,-.73,-.585,-.431,-.224,0,.224,.431,.585,.73,.836,.924,.983,1]
  // The leading edge wraps under the foil. The span curls upwards into
  // the two end fins and sweeps back slightly towards the tips.
  const foil=(u,[z,y])=>[1.22*u,y+.026*u*u+.046*u**6,z+.05*u**4]
  surface(resin,span,[[2.163,1.534],[2.097,1.511],[1.976,1.476],[1.857,1.454],[1.783,1.455],
    [1.745,1.466],[1.728,1.483],[1.729,1.499],[1.748,1.518],[1.797,1.532],
    [1.887,1.536],[1.988,1.537],[2.06,1.546],[2.117,1.567],[2.151,1.574],
    [2.165,1.568],[2.171,1.555],[2.17,1.543],[2.163,1.534]],foil)
  surface(trim,span,[[2.125,1.572],[2.149,1.579],[2.166,1.573],[2.173,1.56],[2.174,1.553]],foil)
  const bolt=(s,x,y,z,r)=>{
    const g=new T.CylinderGeometry(r*.89,r,.012,10)
    mesh(g,metal,s*x,y,z).rotation.z=-s*Math.PI/2
  }
  for(const s of [-1,1]){
    const leg=(u,v)=>[.752+.034*v,1.324+.179*v,1.926+.059*v+u*(.102-.025*v+.017*v*v)]
    band(mesh,carbon,s,leg,[[.023,.568],[.023,.907],[.018,.976],[.01,1],
      [-.01,1],[-.018,.976],[-.023,.907],[-.023,.568],[-.019,.515],[-.012,.49],[.012,.49],[.019,.515],[.023,.568]])
    band(mesh,metal,s,leg,[[.0236,.56],[.0236,.615]])
    rounded(ink,s*.718,1.164,1.862,.163,.051,.353,.023)
    rounded(metal,s*.718,1.189,1.862,.13,.018,.308,.008)
    rounded(carbon,s*.783,1.47,1.966,.101,.062,.213,.028).rotation.x=-.19
    for(const t of [-1,1]){
      bolt(s,.752,1.218,1.884+t*.074,.017)
      bolt(s,.834,1.464,1.969+t*.054,.014)
    }
    const fin=(u,v)=>[1.216+.018*v,1.579+.049*u+v*(.133+.037*u),1.967+.288*u-.023*v]
    band(mesh,resin,s,fin,[[.022,.849],[.022,.92],[.018,.977],[.008,1],
      [-.008,1],[-.018,.977],[-.022,.926],[-.022,.849]])
    cap(mesh,body,s,fin,.022,.849)
    cap(mesh,ink,s,fin,-.022,.849)
    for(const u of [-.48,.29]){
      const [x,y,z]=fin(u,0)
      bolt(s,x+.025,y,z,.017)
    }
    // Livery stripes follow the swept profile on the outboard surface.
    for(let i=-1;i<=1;i++)surface(i?roof:trim,[-1,1],[-.64,.64],(u,v)=>{
      const [x,y,z]=fin(.158*i+.046*u-.109*v-.048,v)
      return [s*(x+.0235),y,z]
    },s<0)
  }
}
