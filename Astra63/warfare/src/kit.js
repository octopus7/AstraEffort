import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function group(parent,name,x=0,y=0,z=0) {
  const o=new T.Group();
  o.name=name; o.position.set(x,y,z); parent.add(o);
  return o;
}
function mesh(parent,g,m,x,y,z,name) {
  const o=new T.Mesh(g,m);
  o.name=name; o.position.set(x,y,z);
  o.castShadow=o.receiveShadow=true;
  parent.add(o);
  return o;
}
export function box(parent,m,w,h,d,x=0,y=0,z=0,bevel=0,name='') {
  return mesh(parent,bevel>0 ? new RoundedBoxGeometry(w,h,d,1,Math.min(bevel,w*.49,h*.49,d*.49)):new T.BoxGeometry(w,h,d),m,x,y,z,name);
}
export function cylinder(parent,m,r1,r2,h,x=0,y=0,z=0,sides=12,name='') {
  return mesh(parent,new T.CylinderGeometry(r1,r2,h,sides),m,x,y,z,name);
}
export function sphere(parent,m,rx,ry,rz,x=0,y=0,z=0,sides=12,name='') {
  return mesh(parent,new T.SphereGeometry(1,sides,Math.max(5,sides>>1)).scale(rx,ry,rz),m,x,y,z,name);
}
export function beam(parent,m,a,b,r,sides=8,name='') {
  const from=new T.Vector3(...a), to=new T.Vector3(...b), mid=from.clone().lerp(to,.5);
  const o=cylinder(parent,m,r,r,from.distanceTo(to),mid.x,mid.y,mid.z,sides,name);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),to.sub(from).normalize());
  return o;
}
export function torus(parent,m,r,tube,x=0,y=0,z=0,segments=24,name='') {
  return mesh(parent,new T.TorusGeometry(r,tube,8,segments),m,x,y,z,name);
}
