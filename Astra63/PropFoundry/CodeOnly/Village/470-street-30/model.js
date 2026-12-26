import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.71,.69,1];

// Repeat at 4 m intervals along X. Cut planes x = +/-2, wire axes y = 0.572;
// crossarm centres z = +/-0.285 and +/-0.855 (570 mm pin spacing).
export function createProp(){
  const root=new THREE.Group();
  root.name='Four wire telegraph span with ceramic stays and take-up screws';
  const bins=new Map(), pi=Math.PI;
  const V=(...args)=>new THREE.Vector3(...args), Y=V(0,1,0), Z=V(0,0,1);
  const metal=(name,color,roughness=.44,metalness=.65)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const wire=metal('Weathered galvanised line',0x606f78,.42,.54);
  const bronze=metal('Drawn bronze line',0x986442,.49,.53);
  const iron=metal('Forged iron',0x344952,.46,.57);
  const tin=metal('Zinc plated threads',0xa4b5b3,.39,.7);
  const brass=metal('Bronze take-up screws',0xd6964a,.36,.74);
  const tie=metal('Soft copper serving wire',0xd47846,.38,.64);
  const sea=metal('Jade glaze',0x54b5a4,.19,.17);
  const white=metal('Honey glazed porcelain',0xf0d6a1,.23,.04);
  const rubber=metal('Black resin tape',0x3d3937,.71,.02);
  let origin=V(0,0,0), rot=new THREE.Quaternion();
  function add(mat,geo){
    geo.applyQuaternion(rot);
    geo.translate(...origin.toArray());
    if(!bins.has(mat))bins.set(mat,[]);
    bins.get(mat).push(geo.index?geo.toNonIndexed():geo);
  }
  function rod(mat,a,b,r,n=10,r2=r){
    const u=V(...a),v=V(...b),p=u.clone().lerp(v,.5);
    const geo=new THREE.CylinderGeometry(r2,r,u.distanceTo(v),n);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,v.sub(u).normalize()));
    add(mat,geo.translate(...p.toArray()));
  }
  function along(m,x1,x2,r,n=12,r2=r){
    rod(m,[x1,0,0],[x2,0,0],r,n,r2);
  }
  function sweep(m,pts,r,n=20,k=8){
    const path=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
    add(m,new THREE.TubeGeometry(path,n,r,k));
  }
  function serving(x1,x2,r,turns,m=tie){
    const pts=[], count=turns*7;
    for(let i=0;i<=count;i++){
      const u=i/count,a=u*pi*2*turns;
      pts.push([x1+(x2-x1)*u,r*Math.cos(a),r*Math.sin(a)]);
    }
    sweep(m,pts,.0055,count,6);
  }
  function spool(glaze){
    // Rounded porcelain barrel with waisted neck, raised anti-drip lips and two iron caps.
    const profile=[[.017,-.122],[.042,-.118],[.057,-.108],[.061,-.084],
      [.074,-.077],[.077,-.066],[.074,-.056],[.057,-.05],[.052,-.03],
      [.051,.03],[.057,.05],[.074,.056],[.077,.066],[.074,.077],[.061,.084],
      [.057,.108],[.042,.118],[.017,.122]];
    const body=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),18);
    add(glaze,body.rotateZ(-pi/2));
    for(const d of [-1,1]){
      along(iron,d*.106,d*.134,.05,12,.038);
      along(brass,d*.119,d*.132,.045);
      along(iron,d*.13,d*.173,.024);
      along(tin,d*.157,d*.175,.031,6);
      along(wire,d*.172,d*.25,.019);
    }
    serving(-.242,-.182,.021,4);
    serving(.182,.242,.021,4);
  }
  function strainer(){
    // Open forged turnbuckle. Opposed screws stop short of one another in the cage.
    for(const s of [-1,1]){
      const v=s*.046;
      sweep(brass,[[-.145,0,0],[-.107,v,0],[0,v,0],[.107,v,0],[.145,0,0]],.015,14);
      along(tin,s*.051,s*.206,.017,10);
      along(brass,s*.116,s*.157,.039,8);
      along(iron,s*.16,s*.184,.033,6);
      along(wire,s*.188,s*.253,.019);
      for(let i=0;i<4;i++)along(iron,s*(.059+i*.014),s*(.065+i*.014),.021,10);
    }
    serving(-.244,-.19,.022,4);
    serving(.19,.244,.022,4);
  }
  const endY=.572, half=2, stock=.247;
  const sags=[.425,.332,.475,.554];
  for(let j=0;j<4;j++){
    const z=(j-1.5)*.57, sag=sags[j];
    const m=j===1?bronze:wire, r=.018;
    // Fit an independent catenary to the amount of slack in each conductor.
    let lo=1, hi=12;
    for(let i=0;i<34;i++) {
      const b=(lo+hi)/2;
      if(b*(Math.cosh(half/b)-1)>sag)lo=b;
      else hi=b;
    }
    const a=(lo+hi)/2, y=x=>endY-sag+a*(Math.cosh(x/a)-1);
    const center=1.635;
    const angle=Math.atan(Math.sinh(center/a)), c=Math.cos(angle), s=Math.sin(angle);
    const join=center-stock*c, pivot=y(join)+stock*s;
    const main=[];
    for(let i=0;i<=34;i++){
      const x=join*(i/17-1);
      main.push([x,y(x),z]);
    }
    origin.set(0,0,0);rot.identity();
    sweep(m,main,r,42,12);

    // The last centimetres enter each cut plane horizontally to meet the next span.
    for(const side of [-1,1]){
      origin.set(0,0,0);rot.identity();
      const x=center+stock*c,h=pivot+stock*s;
      sweep(m,[[side*x,h,z],[side*((x+1.971)/2),(h+endY)/2,z],
         [side*1.963,endY,z],[side*1.976,endY,z]],r,6,10);
      rod(m,[side*1.971,endY,z],[side*half,endY,z],r);
      rod(brass,[side*1.931,endY-.008,z],[side*1.965,endY,z],.025,10);
      origin.set(side*center,pivot,z);
      rot.setFromAxisAngle(Y,side>0?0:pi).multiply(new THREE.Quaternion().setFromAxisAngle(Z,angle));
      if(side===-1)spool(j%2?white:sea);
      else strainer();
    }
    // Western Union repairs on two runs, with tightly wound tails and a sealed join.
    if(j===1||j===3){
      const x=j===1?-.57:.358;
      origin.set(x,y(x),z);
      rot.setFromAxisAngle(Z,Math.atan(Math.sinh(x/a)));
      along(rubber,-.128,.128,.021,12);
      along(iron,-.048,.048,.028,10);
      for(const d of [-1,1]){
        serving(d*.048,d*.116,.022,5);
        along(tin,d*.031,d*.043,.029);
      }
    }
  }
  for(const [mat,geos] of bins) {
    const mesh=new THREE.Mesh(mergeGeometries(geos),mat);
    mesh.name=mat.name;root.add(mesh);
  }
  return root;
}
