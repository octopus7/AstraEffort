import * as THREE from 'three';

export const view = [.57, .425, 1];

export function createProp(){
  const group=new THREE.Group();
  let seed=0xc015a;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const {sin, cos, PI}=Math, turn=2*PI;
  const pick=a=>a[Math.floor(rng()*a.length)];
  const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
  const materials=[];
  function grade(name,roughness,metalness){
    const material=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true});
    const batch={material,p:[],col:[]};
    materials.push(batch);
    return batch;
  }
  const slack=grade('Coal fines and dust',.83,.08),
    black=grade('Carbon fracture',.48,.28),
    bright=grade('Glossy anthracite cleavage',.314,.41),
    seams=grade('Mineral inclusions',.36,.41);
  const color=hex=>new THREE.Color(hex);
  const tints=[0x161c24,0x191c24,0x242937,0x17202c,0x24232c,0x292f38,0x31353a];
  function tri(m,a,b,c,tint){
    m.p.push(...a,...b,...c);
    for(let j=0;j<3;j++)m.col.push(tint.r,tint.g,tint.b);
  }

  // The crest is offset from the footprint of the dumped coal.
  function surface(r,a){
    const k=1+.078*cos(3*a-.3)+.061*sin(5*a+1)+.031*cos(8*a+.12)+.026*sin(15*a);
    const x=r*k*1.945*cos(a)-.289*(1-r);
    const z=r*k*1.612*sin(a)-.186*(1-r);
    const shoulder=sin(PI*r)*(.072*sin(3*a-.93)+.106*cos(2*a-.134)+.043*cos(7*a+r*3));
    const slope=1.463*(1-r)+shoulder+.044*sin(r*26)*sin(PI*r)*cos(9*a);
    return [x,Math.max(0,slope),z];
  }
  // A rough skin of packed fragments fills the spaces between large pieces.
  const rings=16, spokes=48;
  const core=[surface(0,0)];
  for(let i=1;i<=rings;i++){
    const band=[];
    for(let j=0;j<spokes;j++){
      const r=(i+(rng()-.5)*(i===rings?.88:.49))/rings;
      const pt=surface(r,(j+.56*rng())*turn/spokes);
      pt[1]=i===rings?0:Math.max(.016,pt[1]+(rng()-.71)*.109);
      band.push(pt);
    }
    const old=core[i-1];
    for(let j=0;j<spokes;j++){
      const k=(j+1)%spokes;
      const C=color(pick(tints)).multiplyScalar(.49+.34*rng());
      if(i===1)tri(slack,old,band[k],band[j],C);
      else {
        tri(slack,old[j],old[k],band[k],C);
        tri(slack,old[j],band[k],band[j],C.clone().multiplyScalar(.89));
      }
      if(i===rings)tri(slack,band[j],band[k],[0,0,0],C);
    }
    core.push(band);
  }

  // Set small fragments directly into the undulations of the packed bed.
  const baseCount=slack.p.length;
  function bed([x,_,z]){
    const p=slack.p;
    for(let i=0;i<baseCount;i+=9){
      const u=p[i+3]-p[i],v=p[i+5]-p[i+2];
      const a=p[i+6]-p[i],b=p[i+8]-p[i+2];
      const det=u*b-v*a;
      if(det>=0)continue;
      const s=((x-p[i])*b-(z-p[i+2])*a)/det;
      if(s<0||s>1)continue;
      const t=((z-p[i+2])*u-(x-p[i])*v)/det;
      if(t>=0&&s+t<=1)return [x,p[i+1]*(1-s-t)+p[i+4]*s+p[i+7]*t,z];
    }
    return [x,0,z];
  }

  // Each lump is split into a bedding plane, joint faces, and a chipped
  // upper arris. Slant varies with the underlying slope.
  function lump(pos,r,angle){
    const [x,y,z]=pos;
    const w=r*(.96+.46*rng()), d=r*(.55+.39*rng()), h=r*(.43+.62*rng());
    const yaw=turn*rng(), c=cos(yaw), s=sin(yaw);
    const slopeX=-.38*cos(angle-yaw)+.36*(rng()-.5);
    const slopeZ=-.38*sin(angle-yaw)+.36*(rng()-.5);
    const grounded=y<h*1.39;
    const stone=color(pick(tints)).multiplyScalar(.78+.5*rng());
    const tint=(v=1)=>stone.clone().multiplyScalar(v*(.72+.54*rng()));
    const mat=pick([black,bright,black]);
    const point=(u,v,q)=>[
      x+w*u*c-d*v*s,
      grounded?h*q:y+h*(q-.79+slopeX*u+slopeZ*v),
      z+w*u*s+d*v*c
    ];
    const count=5+Math.floor(3*rng());
    const lo=[],mid=[],hi=[];
    const shear=(rng()-.5)*.42, skew=(rng()-.5)*.47;
    const topShiftX=(rng()-.5)*.448,topShiftZ=(rng()-.5)*.346;
    const start=turn*rng();
    for(let j=0;j<count;j++){
      const a=start+turn*(j+.43*rng())/count;
      const k=.83+.26*rng(),u=k*cos(a),v=k*sin(a);
      const q=1.49+shear*u+skew*v;
      const b=.57+.37*rng();
      lo.push(point(u*(.63+rng()*.35),v*(.68+rng()*.32),0));
      mid.push(point(u,v,q*(.4+.55*rng())));
      hi.push(point(u*b+topShiftX,v*b+topShiftZ,q));
    }
    const banded=r>.119&&rng()<.82;
    const mineral=color(pick([0x596376,0x465364,0x5c606f,0x7b6345]));
    for(let i=0;i<count;i++){
      const j=(i+1)%count;
      const side=tint(.847);
      tri(mat,lo[i],mid[i],mid[j],side);
      tri(mat,mid[j],lo[j],lo[i],side.clone().multiplyScalar(.75));
      tri(black,mid[i],hi[i],hi[j],tint(1.11));
      tri(mat,mid[i],hi[j],mid[j],tint(1.41));
      if(banded) {
        // Thin, broken bedding seams on the sides of large pieces.
        for(const h of [.13,.245,.34]){
          const a=lerp(mid[i],lo[i],h),b=lerp(mid[j],lo[i],h+.01);
          const e=lerp(mid[i],lo[i],h+.061);
          for(const v of [a,b,e]){
            v[0]+=(v[0]-x)*.009;
            v[2]+=(v[2]-z)*.009;
          }
          tri(seams,e,a,b,h===.13?mineral:stone);
        }
      }
    }
    const top=tint(1.19);
    for(let i=1;i<count-1;i++){
      tri(mat,hi[0],hi[i+1],hi[i],top);
      tri(black,lo[0],lo[i],lo[i+1],stone);
    }
  }
  // Place the most legible pieces first and use smaller grades to fill valleys.
  const placed=[];
  function fill(tries,min,max,spacing,limit){
    let n=0;
    for(let i=0;i<tries&&n<limit;i++){
      const a=turn*rng(),t=Math.sqrt(rng())*1.012;
      const p=surface(t,a),r=min+(max-min)*rng();
      if(placed.some(m=>{
        const dx=p[0]-m.x, dz=p[2]-m.z;
        return dx*dx+dz*dz<(r+m.r)**2*spacing**2;
      }))continue;
      placed.push({x:p[0],z:p[2],r});
      lump(bed(p),r,a);
      n++;
    }
  }
  fill(530,.143,.259,.797,74);
  fill(2300,.083,.144,.678,212);
  fill(2600,.055,.097,.603,198);
  // Small wedge-shaped splinters and a few spilled lumps.
  function chip(p,r){
    const [x,y,z]=p;
    const c=color(pick(tints)).multiplyScalar(.84+rng()*.594),a=turn*rng();
    const A=[x+r*cos(a),Math.max(0,y-.38*r),z+r*sin(a)];
    const B=[x+r*.755*cos(a+1.97),A[1],z+r*.755*sin(a+1.97)];
    const C=[x+r*.956*cos(a+3.52),A[1],z+r*.956*sin(a+3.52)];
    const D=[x+r*.608*cos(a+5.07),A[1],z+r*.608*sin(a+5.07)];
    const E=[x+r*.669*cos(a),A[1]+r*.602,z+r*.669*sin(a)];
    const F=[x+r*.642*cos(a+3.234),A[1]+r*(.465+rng()*.602),z+r*.642*sin(a+3.234)];
    tri(slack,A,B,C,c);tri(slack,C,D,A,c);
    tri(black,A,E,B,c);tri(black,B,E,F,c);tri(black,B,F,C,c);
    tri(black,D,E,A,c);tri(bright,D,F,E,c);tri(bright,D,C,F,c);
  }
  for(let i=0;i<810;i++){
    const a=turn*rng(),r=Math.sqrt(rng())*1.071;
    chip(bed(surface(r,a)),.021+.071*rng());
  }
  for(let j=0;j<15;j++){
    const a=turn*rng(),p=surface(1.025+rng()*.134,a);
    lump(p,.066+rng()*.079,a);
    for(let k=0;k<8;k++)chip([p[0]+.323*(rng()-.5),0,p[2]+.272*(rng()-.5)],.018+.051*rng());
  }
  const bounds = new THREE.Box3();
  for(const {material,p,col} of materials){
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    bounds.union(geometry.boundingBox);
    const mesh=new THREE.Mesh(geometry,material);
    mesh.name=material.name;
    group.add(mesh);
  }
  const center=bounds.getCenter(new THREE.Vector3());
  group.children.forEach(child=>child.geometry.translate(-center.x,0,-center.z));
  return group;
}
