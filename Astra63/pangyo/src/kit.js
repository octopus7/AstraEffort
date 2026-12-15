import * as T from 'three'
// Preserve the city seed independently of sky, droplets and texture resolution.
let seed=3851966873
export const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
export const pick=a=>a[Math.floor(rand()*a.length)]
export function canvas(w,h,draw){
 const el=document.createElement('canvas')
 el.width=w;el.height=h;draw(el.getContext('2d'),w,h)
 const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
export const glowMap=canvas(128,128,(c,w)=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 for(const [f,a] of [[0,1],[.07,.85],[.18,.38],[.4,.12],[1,0]])g.addColorStop(f,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,w,w)
})
export function glow(group,x,y,z,color,size,opacity=.65){
 const o=new T.Sprite(new T.SpriteMaterial({color,map:glowMap,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}))
 o.material.color.multiplyScalar(1.55);o.scale.setScalar(size);o.position.set(x,y,z);group.add(o);return o
}
export const circle=new T.CylinderGeometry(.5,.5,1,12)
const cube=new T.BoxGeometry(),ballGeo=new T.SphereGeometry(.5,12,8)
// Linear radiance above white is kept intact until the lens pass.
const basic=new T.MeshBasicMaterial({color:new T.Color().setScalar(2.65)})
const matte=new T.MeshStandardMaterial({roughness:.49,metalness:.24})
const colors=new Map()
export function material(color,lit=true){
 const key=String(color)+lit
 if(!colors.has(key))colors.set(key,new (lit?T.MeshLambertMaterial:T.MeshBasicMaterial)({color}))
 return colors.get(key)
}
export function obj(g,geo,color,x,y,z,w,h,d,lit=true){
 const o=new T.Mesh(geo,color?.isMaterial?color:material(color,lit))
 o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
}
export const box=(g,...p)=>obj(g,cube,...p), ball=(g,...p)=>obj(g,ballGeo,...p), cyl=(g,...p)=>obj(g,circle,...p)
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
export function batch(parent){
 const pools=new Map(),dummy=new T.Object3D()
 function add(geo,c,x,y,z,w,h,d,ry=0,rx=0,rz=0,emissive=false){
  const key=geo.id+':'+emissive
  if(!pools.has(key))pools.set(key,{geo,emissive,items:[]})
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix()
  pools.get(key).items.push([dummy.matrix.clone(),new T.Color(c)])
 }
 const block=(...p)=>add(cube,...p),post=(...p)=>add(circle,...p)
 function strip(c,x,y,z,w,h,d,ry=0,rx=0,rz=0){add(cube,c,x,y,z,w,h,d,ry,rx,rz,true)}
 function finish(){
  for(const {geo,emissive,items} of pools.values()){
   const o=new T.InstancedMesh(geo,emissive?basic:matte,items.length)
   items.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)})
   o.computeBoundingSphere();parent.add(o)
  }
  pools.clear()
 }
 return {add,block,strip,post,finish}
}
export function signMap(text,bg,fg,sub='',width=512){
 return canvas(width,128,(c,w,h)=>{
  c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg
  c.textAlign='center';c.textBaseline='middle'
  c.font='900 '+(sub?70:85)+'px "Noto Sans KR","Malgun Gothic",sans-serif'
  c.fillText(text,w/2,sub?48:65,w*.89)
  if(sub){c.font='bold 26px Arial, sans-serif';c.fillText(sub,w/2,102,w*.92)}
 })
}
const plane=new T.PlaneGeometry()
export function panel(g,tex,x,y,z,w,h,rot=0){
 const o=obj(g,plane,new T.MeshBasicMaterial({map:tex,color:new T.Color().setScalar(1.43),side:T.DoubleSide}),x,y,z,w,h,1)
 o.rotation.y=rot;return o
}
export function lettering(g,x,y,z,w,h,rot,text,bg,fg,sub=''){
 return panel(g,signMap(text,bg,fg,sub,w/h>5?768:384),x,y,z,w,h,rot)
}
export function shade(g,x,z,w,d){
 const o=obj(g,plane,new T.MeshBasicMaterial({map:glowMap,color:0x020609,transparent:true,depthWrite:false,opacity:.94}),x,.035,z,w,d,1)
 o.rotation.x=-Math.PI/2;return o
}
export function noiseTexture(size=256){
 const data=new Uint8Array(size*size)
 let local=1193
 for(let i=0;i<data.length;i++){
  local=(Math.imul(local,1664525)+1013904223)>>>0
  data[i]=local>>>24
 }
 const tex=new T.DataTexture(data,size,size,T.RedFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
