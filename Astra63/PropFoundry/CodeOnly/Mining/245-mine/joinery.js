import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const {sin,cos,PI,exp}=Math;
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const C=h=>new THREE.Color(h);
const pt=p=>p.isVector3?p.clone():V(...p);

// A continuous field of latewood stripes with swoops around the knot.
// Linear greyscale keeps the same grain when the plank stain changes.
function grainMap() {
  const w=384,h=96,data=new Uint8Array(w*h*4);
  for(let j=0;j<h;j++) for(let i=0;i<w;i++){
    const u=i/w, v=j/h;
    const x=2*PI*u,y=2*PI*v;
    const kx=2.25*sin((u-.45)*PI), ky=sin((v-.63)*PI);
    const d=kx*kx+ky*ky*1.35;
    const stripe=y+.065*sin(x+sin(y*3))+.03*sin(x*2-y)+.012*sin(x*6+2*y)+.38*ky*exp(-d*4);
    const a=stripe*6+sin(stripe*2+x)*.65;
    const b=9*stripe+.36*sin(a+x*2);
    const variation=sin(a)*10+7*sin(stripe*2)+6*sin(21*stripe+sin(b))+
      9*sin(4*stripe-x)+4*cos(4*b+x*.55)-32*exp(-d*65)+18*cos(32*Math.sqrt(d))*exp(-d*9);
    const hairline=(.5+.5*sin(b))**18*(.5+.5*cos(x*3+sin(y*6)));
    const worn=(.5+.5*cos(stripe*17+.32*sin(x*3-y)))**6*(.5+.5*sin(x+y*8));
    const g=Math.max(85,Math.min(255,209+variation-46*hairline+23*worn));
    const idx=(j*w+i)*4;
    data[idx]=data[idx+1]=data[idx+2]=g; data[idx+3]=255;
  }
  const tex=new THREE.DataTexture(data,w,h);
  tex.name='Hand planed growth rings';
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.minFilter=THREE.LinearMipmapLinearFilter; tex.magFilter=THREE.LinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
}

export function joinery(name,seed=1){
  const root=new THREE.Group(), batches=new Map();
  root.name=name;
  const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  function material(name,roughness,metalness=0,map=null){
    const m=new THREE.MeshStandardMaterial({name,metalness,roughness,vertexColors:true,map,side:THREE.DoubleSide});
    batches.set(m,[]);return m;
  }
  const wood=material('Oiled and weathered oak',.84,0,grainMap());
  const iron=material('Hammered iron with polished edges',.47,.54);
  function add(geometry,mat,color,paint){
    const g=geometry.index?geometry.toNonIndexed():geometry;
    const pos=g.attributes.position,colors=[];
    for(let j=0;j<pos.count;j++){
      const col=C(color);
      if(paint)paint(col,j,g);
      colors.push(col.r,col.g,col.b);
    }
    if(!g.attributes.uv) g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.count*2),2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    batches.get(mat).push(g);
  }
  function beam(from,to,height,depth,color,mat=wood,bevel=.01,up=null,warp=null){
    const start=pt(from),end=pt(to),center=start.clone().lerp(end,.5);
    const X=end.sub(start), length=X.length(); X.normalize();
    const guide=up?pt(up):Math.abs(X.y)>.95?V(-1,0,0):V(0,1,0);
    const Z=X.clone().cross(guide).normalize(), Y=Z.clone().cross(X);
    const rot=new THREE.Matrix4().makeBasis(X,Y,Z);
    const g=bevel>0?new RoundedBoxGeometry(length,height,depth,1,bevel):new THREE.BoxGeometry(length,height,depth);
    const attr=g.attributes, offset=random(),shift=random(),shading=[];
    const extentU=.54+length*.28,extentV=.42+.29*random();
    for(let i=0;i<attr.position.count;i++){
      const p=V().fromBufferAttribute(attr.position,i),n=V().fromBufferAttribute(attr.normal,i);
      const {x,y,z}=p;
      if(mat===wood){
        const v=Math.abs(n.z)>.66?y/height:z/depth;
        attr.uv.setXY(i,offset+(x/length)*extentU,shift+v*extentV);
      }
      const edge=1-Math.max(Math.abs(n.x),Math.abs(n.y),Math.abs(n.z));
      shading.push((1+.075*(y/height)+.047*(x/length))*(1+edge*(mat===iron?1.1:.55))*(1-.12*Math.abs(n.x)));
      if(warp)warp(p,n);
      p.applyMatrix4(rot).add(center);
      n.transformDirection(rot);
      attr.position.setXYZ(i,p.x,p.y,p.z); attr.normal.setXYZ(i,n.x,n.y,n.z);
    }
    add(g,mat,color,(col,i)=>col.multiplyScalar(shading[i]??1));
  }
  function box(x,y,z,l,h,d,color,mat=wood,r=.01){
    beam([x-l/2,y,z],[x+l/2,y,z],h,d,color,mat,r);
  }
  function rod(from,to,r0,r1,color,mat=iron,sides=10){
    const start=pt(from),end=pt(to),axis=end.clone().sub(start);
    const g=new THREE.CylinderGeometry(r1,r0,axis.length(),sides,1);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),axis.normalize());
    g.applyQuaternion(q);g.translate(...start.lerp(end,.5).toArray());
    add(g,mat,color);
  }
  function tube(points,r,color,mat=iron,sides=7,segments=points.length-1,closed=false){
    const crv=new THREE.CatmullRomCurve3(points.map(pt),closed);
    add(new THREE.TubeGeometry(crv,segments,r,sides,closed),mat,color);
  }
  function finish(){
    for(const [mat,parts] of batches) if(parts.length){
      const mesh=new THREE.Mesh(mergeGeometries(parts),mat);
      mesh.name=mat.name;root.add(mesh);
    }
    return root;
  }
  return {material,iron,wood,beam,box,rod,tube,add,finish,random};
}
