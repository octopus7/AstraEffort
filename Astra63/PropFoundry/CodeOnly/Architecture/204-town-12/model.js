import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.64,.29,1];

export function createProp() {
  const root = new THREE.Group(), PI = Math.PI, V = THREE.Vector3;
  function finish(name, color, roughness=.63, metalness=0, options={}) {
    return new THREE.MeshStandardMaterial({ name, color, roughness, metalness, ...options });
  }
  function mesh(parent, geo, material, x=0, y=0, z=0) {
    const o = new THREE.Mesh(geo, material);
    o.position.set(x,y,z);
    parent.add(o);
    return o;
  }
  function box(parent,m,x,y,z,w,h,d,r=0) {
    const geo = r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    return mesh(parent,geo,m,x,y,z);
  }
  function ball(parent,m,x,y,z,w,h,d,n=10,k=6) {
    const o = mesh(parent,new THREE.SphereGeometry(1,n,k),m,x,y,z);
    o.scale.set(w,h,d);
    return o;
  }
  function rod(parent,m,a,b,r,top=r,n=10) {
    const v = new V(...b).sub(new V(...a)), mid = v.clone().multiplyScalar(.5).add(new V(...a));
    const o = mesh(parent,new THREE.CylinderGeometry(top,r,v.length(),n),m,...mid.toArray());
    o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());
    return o;
  }
  function path(parent,m,p,r,n=16,s=6) {
    return mesh(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(x=>new V(...x))),n,r,s),m);
  }
  // Bake rigid assemblies in model space and batch equal finishes.
  function assemble() {
    root.updateMatrixWorld(true);
    const groups = new Map(), result = new THREE.Group();
    root.traverse(o=>{
      if(!o.isMesh) return;
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
      g.applyMatrix4(o.matrixWorld);
      if(o.material.transparent) {
        mesh(result,g,o.material);
        return;
      }
      if(!groups.has(o.material)) groups.set(o.material,[]);
      groups.get(o.material).push(g);
    });
    for(const [m,gs] of groups) {
      const o=mesh(result,mergeGeometries(gs),m);
      o.name=m.name;
    }
    return result;
  }

  const iron=finish('Blue black wrought iron',0x263f46,.42,.47);
  const enamel=finish('Burnished pine enamel',0x28605c,.41,.17);
  const copper=finish('Aged copper ferrules',0xb66538,.38,.57);
  const bronze=finish('Polished brass hardware',0xe5ad56,.31,.62);
  const oak=finish('Oiled roller drum',0x8d472a,.55);
  const cord=finish('Flax draw rope',0xd7ad77,.88);
  const red=finish('Vermilion duck canvas',0xffffff,.9,0,{vertexColors:true,side:THREE.DoubleSide});
  const cream=finish('Unbleached cotton canvas',0xffffff,.88,0,{vertexColors:true,side:THREE.DoubleSide});
  const edge=finish('Marigold woven binding',0xdb8c32,.73,0,{side:THREE.DoubleSide});
  const cordRed=finish('Claret edge piping',0x882331,.73);
  const rollRed=finish('Rolled claret canvas',0x902529,.84);
  const rollCream=finish('Rolled linen canvas',0xe2c695,.87);
  const stripe=.252, width=stripe*13, front=.725, height=.879;
  function shaft(m,x1,x2,y,z,r,n=16,r2=r){
    return rod(root,m,[x1,y,z],[x2,y,z],r,r2,n);
  }
  // The first eleven rows of each sewn gore sag lengthwise, then wrap
  // around the nose rail. Keep the skirt tangent to this roll.
  const colors=[0x93202a,0xe1c295,0xa5252a,0xe5c795,0x9d2625,0xe2c18b];
  function fabricPoint(i,u,t) {
    const x=(i+u-6.5)*stripe;
    const billow=Math.sin(PI*u), profile=.003*Math.cos(x*6);
    if(t<=1) {
      const ripple=Math.sin(t*PI);
      const wrinkle=(.011*billow*billow+.002*Math.cos(39*x+t*5))*ripple;
      return [x,1.691-.744*t-.116*ripple-wrinkle+profile,-.635+1.36*t];
    }
    if(t<2) {
      const a=(t-1)*PI/2;
      return [x,height+.068*Math.cos(a)+profile,front+.068*Math.sin(a)];
    }
    const v=t-2;
    const swag=.148+.133*Math.pow(Math.max(0,billow),.56);
    const fold=Math.sin(2*PI*u+.16*i)*.01+.005*Math.sin(2.7*x);
    return [x,height-v*swag+profile,front+.068+v*(.013+fold)+.019*billow*Math.sin(v*PI)];
  }
  // Plane grids share matching boundary coordinates at all seams. The
  // gold tapes follow the sewn edge even around the hanging scallops.
  function sheet(m,us,ts,point,base=null) {
    const p=[],uv=[],cs=[],indices=[];
    for(let j=0;j<ts.length;j++)for(let k=0;k<us.length;k++) {
      const [x,y,z]=point(us[k],ts[j]); p.push(x,y,z); uv.push(us[k],ts[j]/3);
      if(base){
        const c=new THREE.Color(base);
        const seam=.053*Math.pow(Math.abs(2*us[k]-1),6);
        const nap=.994+.032*Math.sin(x*19+y*3)+.012*Math.cos(y*17+z*8);
        const fade=.09*Math.max(0,1-ts[j]);
        c.lerp(new THREE.Color(0xffdaa0),fade).multiplyScalar(nap-seam);
        cs.push(c.r,c.g,c.b);
      }
      if(j&&k) {
        const d=j*us.length+k,b=d-us.length;
        indices.push(b-1,d-1,b,b,d-1,d);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(base)g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));
    g.setIndex(indices);g.computeVertexNormals();
    return mesh(root,g,m);
  }
  const us=[0,.018,.06,.11,.18,.25,.33,.42,.5,.58,.67,.75,.82,.89,.94,.982,1];
  const ts=[0,.08,.16,.27,.4,.55,.69,.8,.89,.96,1,1.2,1.4,1.6,1.8,2,2.22,2.45,2.72,2.84,2.91,3];
  for(let i=0;i<13;i++) {
    const sample=(u,t)=>fabricPoint(i,u,t);
    sheet(i%2?cream:red,us,ts,sample,colors[i%6]);
    sheet(edge,us,[2.84,2.91],(u,t)=>{
      const p=sample(u,t); p[2]+=.0016; return p;
    });
    // Narrow woven pinstripes along both sides of each ivory band.
    if(i%2) for(const q of [.11,.89]) {
      sheet(rollRed,[q-.013,q+.013],ts.slice(0,20),(u,t)=>{
        const p=sample(u,t),a=Math.min(1,Math.max(0,t-1))*PI/2;
        p[1]+=.0018*Math.cos(a); p[2]+=.0018*Math.sin(a); return p;
      });
    }
    path(root,cordRed,us.map(u=>sample(u,3)),.006,18,5);
    shaft(i%2?rollCream:rollRed,(i-6.5)*stripe,(i-5.5)*stripe,1.603,-.668,.097,22);
  }
  for(const i of [0,12]) {
    const sample=(u,t)=>fabricPoint(i,u,t);
    path(root,cordRed,ts.map(t=>sample(i?1:0,t)),.009,28,7);
  }
  shaft(iron,-1.774,1.774,height,front,.04,18);
  shaft(oak,-1.754,1.754,1.603,-.668,.054,18);
  // The shop wall touches the rear mounting shoes at Z -0.825 m.
  // Two swept iron drop arms are pinned to the roller stays.
  for(const s of [-1,1]){
    const x=s*1.565;
    box(root,enamel,x,.869,-.79,.059,1.47,.043,.012);
    for(const [y,h] of [[.149,.298],[1.526,.287]]) {
      box(root,iron,x,y,-.799,.15,h,.052,.017);
      box(root,enamel,x,y,-.763,.114,h-.034,.027,.011);
      for(const k of [-1,1])rod(root,bronze,[x,y+k*.096,-.746],[x,y+k*.096,-.731],.015,.015,6);
    }
    for(const y of [.47,1.27]){
      box(root,iron,x,y,-.783,.078,.078,.069,.009);
      box(root,copper,x,y,-.747,.048,.044,.012,.004);
    }
    // Cast fillet and pivot knuckles.
    for(const [y,z] of [[.152,-.672],[1.601,-.668]]){
      box(root,enamel,x,y,-.713,.101,.123,.13,.018);
      shaft(iron,x-.065,x+.065,y,z,.07);
      shaft(bronze,x+s*.066,x+s*.083,y,z,.047,12);
      shaft(copper,x+s*.083,x+s*.096,y,z,.026,6);
    }
    const xyz=t=>[x,.152+.727*t,-.672+1.397*t];
    rod(root,iron,xyz(0),xyz(1),.028,.025,12);
    for(const t of [.055,.91]){
      rod(root,enamel,xyz(t-.024),xyz(t+.024),.039,.037,12);
      for(const q of [-.026,.026])rod(root,bronze,xyz(t+q-.004),xyz(t+q+.004),.042,.042,12);
    }
    // Arced braces and rolled ends are forged from square-stock iron.
    function scroll(m,p,r,n){
      path(root,m,p.map(([z,y])=>[x,y,z]),r,n,7);
    }
    scroll(enamel,[[-.624,.18],[-.43,.343],[-.137,.537],[.234,.676],[.516,.755],[.619,.819]],.017,24);
    scroll(enamel,[[-.354,.323],[-.502,.285],[-.604,.344],[-.61,.46],[-.539,.516],[-.455,.494],[-.444,.429],[-.497,.411]],.018,22);
    scroll(enamel,[[-.437,.49],[-.323,.53],[-.152,.555],[.006,.578],[.067,.539]],.014,16);
    shaft(bronze,x-.027,x+.027,.412,-.502,.025);
    for(const [y,z] of [[height,front],[1.603,-.668]]) {
      shaft(enamel,s*1.632,s*1.687,y,z,.092,18,.084);
      shaft(bronze,s*1.68,s*1.699,y,z,.078,18);
      shaft(iron,s*1.699,s*1.751,y,z,.058,14,.044);
      shaft(copper,s*1.745,s*1.767,y,z,.05);
      ball(root,bronze,s*1.78,y,z,.049,.042,.042,12,8);
    }
    shaft(iron,x-.039,x+.039,height,front,.062);
    // Small brass strap at each pivot.
    shaft(bronze,x-.047,x-.037,height,front,.064);
  }
  // Side pulley and endless hemp control loop. Hardwood cleat below.
  const x=1.716;
  for(const k of [-1,1]) shaft(bronze,x+k*.018,x+k*.029,1.603,-.668,.098,22);
  shaft(iron,x-.018,x+.018,1.603,-.668,.077,22);
  const loop=[];
  for(let j=0;j<=10;j++) {
    loop.push([x,1.603+.085*Math.sin(j*PI/10),-.668+.085*Math.cos(j*PI/10)]);
  }
  for(let j=0;j<=10;j++) {
    loop.push([x,.322-.055*Math.sin(j*PI/10),-.675-.055*Math.cos(j*PI/10)]);
  }
  mesh(root,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loop.map(v=>new V(...v)),true),64,.008,7,true),cord);
  box(root,enamel,1.565,.32,-.724,.057,.062,.14,.01);
  shaft(enamel,1.56,1.74,.32,-.675,.024);
  shaft(copper,1.675,1.739,.32,-.675,.052);
  shaft(bronze,1.74,1.754,.32,-.675,.07);
  shaft(iron,1.754,1.77,.32,-.675,.021,6);
  return assemble();
}
