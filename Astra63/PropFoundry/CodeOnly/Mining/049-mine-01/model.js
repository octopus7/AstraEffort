import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Tandem head sheaves over a twin-compartment shaft. The winding house goes to +X.
export const view = [.62, .325, 1];

export function createProp() {
  const group = new THREE.Group();
  group.name = 'Colliery headframe';
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const batches = new Map(), pi = Math.PI, both = [-1, 1];
  function finish(name, color, metalness = .42, roughness = .54) {
    const m = new THREE.MeshStandardMaterial({name, color, metalness, roughness, vertexColors:true});
    batches.set(m, []);
    return m;
  }
  const web = finish('Deep teal rolled iron', 0x235059);
  const edge = finish('Verdigris green flange paint', 0x397575);
  const join = finish('Blue steel joint plates', 0x304451, .58);
  const soot = finish('Oiled iron and wire ropes', 0x293138, .65);
  const iron = finish('Burnished forged steel', 0x829094, .75, .34);
  const red = finish('Red lead sheave enamel', 0xb13e28, .4, .4);
  const orange = finish('Faded red oxide edges', 0xd96838, .35);
  const brass = finish('Bronze bearings and fastenings', 0xc28b45, .66, .39);
  const buff = finish('Old ivory trim paint', 0xe0c794, .2, .6);
  const wood = finish('Creosoted oak decking', 0x926545, .03, .82);
  const roof = finish('Weathered standing seam iron', 0x773f36, .41, .58);
  const stone = finish('Grey sandstone ashlar', 0x958876, .02, .88);
  const cap = finish('Pale dressed stone caps', 0xb3a68c, .03, .81);

  // Batch after transformation. Vary paint by component and darken sheltered lower edges.
  function put(g, m, p, rotation) {
    if (g.index) g = g.toNonIndexed();
    if (rotation) g.applyMatrix4(rotation);
    g.translate(...p);
    const points = g.getAttribute('position'), n = points.count, tint = new Float32Array(n*3);
    const shade = 1 + .063*Math.sin(37.2*p[0]+17.8*p[1]+5.1*p[2]);
    for (let i=0; i<n; i++) {
      const y=points.getY(i), t=shade*(.8+.2*Math.min(1,y/3.1))*(1+.036*Math.cos(4.3*y));
      tint.set([t, t, t*.985], i*3);
    }
    g.setAttribute('color',new THREE.BufferAttribute(tint,3));
    batches.get(m).push(g);
  }
  function box(m, x,y,z, w,h,d, a=0) {
    put(new THREE.BoxGeometry(w,h,d), m, [x,y,z], new THREE.Matrix4().makeRotationZ(a));
  }
  function section(m, pts, len, origin, basis, bevel=0) {
    const path = new THREE.Shape(pts.map(([x,y]) => new THREE.Vector2(x,y)));
    const g = new THREE.ExtrudeGeometry(path,{depth:len-2*bevel,bevelEnabled:bevel>0,bevelSegments:1,
      bevelThickness:bevel,bevelSize:bevel,steps:1});
    put(g.translate(0,0,bevel),m,origin,basis);
  }
  const I = new THREE.Matrix4();
  function plinth(m, x,y,z,w,h,d, b=.05) {
    w=w/2-b; d=d/2-b;
    section(m,[[-w,-d],[w,-d],[w,d],[-w,d]],h,[x,y,z],new THREE.Matrix4().makeRotationX(-pi/2),b);
  }
  function rod(m, a,b,r,n=8) {
    const dir = V(...b).sub(V(...a)), len=dir.length();
    const quaternion = new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize());
    put(new THREE.CylinderGeometry(r,r,len,n).applyQuaternion(quaternion),m,
      V(...a).lerp(V(...b),.5).toArray());
  }
  function bar(m,a,b,w,d,normal=[0,0,1]) {
    const u=V(...b).sub(V(...a)), len=u.length();
    const v=V(...normal).cross(u.normalize()).normalize(), k=V().crossVectors(u,v);
    put(new THREE.BoxGeometry(len,w,d),m,V(...a).lerp(V(...b),.5).toArray(),new THREE.Matrix4().makeBasis(u,v,k));
  }
  function girder(a,b,w,d) {
    const u=V(...b).sub(V(...a)).normalize(), v=V(0,0,1).cross(u);
    bar(web,a,b,w,.42*d);
    for (const s of both) {
      const off = v.clone().multiplyScalar(.42*w*s);
      bar(edge,V(...a).add(off).toArray(),V(...b).add(off).toArray(),.16*w,d);
    }
  }
  function stud(x,y,z,s) {
    rod(brass,[x,y,z],[x,y,z+.052*s],.049,6);
  }
  function plate(x,y,z,s,r) {
    const pts=[[-.55,1],[.55,1],[1,.55],[1,-.55],[.55,-1],[-.55,-1],[-1,-.55],[-1,.55]];
    section(join,pts.map(([a,b])=>[a*r,b*r]),.065,[x,y,z-.0325],I);
    for(const i of both) for(const j of both) stud(x+i*r*.52,y+j*r*.52,z+.033*s,s);
  }

  const xs=[-4.76,-1.38], Z=1.7, levels=[1.05,4.06,7.14,10.29];
  const shoeX=5.55, headX=.14, foot=.78;
  const slopeX=y=>shoeX+(headX-shoeX)*(y-foot)/(10.32-foot);
  // Six independent foundations, capstones and bolted shoes.
  for(const s of both) for(const x of [...xs,shoeX]) {
    const z=s*Z, w=(x===shoeX?1.68:1.31);
    plinth(stone,x,0,z,w,.27,1.30);
    plinth(stone,x,.26,z,w-.16,.27,1.13,.025);
    plinth(cap,x,.53,z,w-.04,.17,1.25,.032);
    plinth(join,x,.70,z,w-.31,.11,.93,.023);
    for (const i of both) for(const j of both) {
      const bx=x+i*(w-.54)*.5, bz=z+j*.326;
      rod(iron,[bx,.808,bz],[bx,.902,bz],.068,6);
    }
    box(web,x,.97,z,.59,.34,.53);
    for(const t of both)
      section(edge,[[0,0],[.24*t,0],[0,.42]],.30,[x+.27*t,.81,z-.15],I);
  }

  for (const s of both) {
    const z=s*Z;
    for (const x of xs) girder([x,.8,z],[x,10.42,z],.39,.40);
    for(const y of levels) {
      girder([xs[0],y,z],[xs[1],y,z],.28,.27);
      for(const x of xs) if(s===1) bar(web,[x,y,-Z],[x,y,Z],.28,.27,[1,0,0]);
    }
    for(let j=0;j<3;j++){
      const lo=levels[j],hi=levels[j+1];
      for(const t of both) {
        const z1 = z+.083*t;
        bar(t===s?edge:web,[xs[0],t===1?lo:hi,z1],[xs[1],t===1?hi:lo,z1],.162,.111);
        if(j>0){
          const x=xs[(s+1)/2]+.077*t;
          bar(web,[x,lo,t*Z],[x,hi,-t*Z],.15,.085,[1,0,0]);
        }
      }
      plate(-3.07,(lo+hi)/2,z+s*.15,s,.167);
    }
    for(const y of levels) for(const x of xs) plate(x,y,z+s*.217,s,.335);
    // Paired raking struts with an open laced web.
    const A=V(shoeX,foot,z), B=V(headX,10.32,z), e=B.clone().sub(A).normalize();
    const normal=V(e.y,-e.x,0);
    function lacing(t,side){ return A.clone().lerp(B,t).addScaledVector(normal,.237*side).toArray(); }
    for (const t of both) girder(lacing(0,t),lacing(1,t),.158,.366);
    for(let i=0;i<17;i++){
      const side=i%2?-1:1;
      bar(edge,lacing(i/17,side),lacing((i+1)/17,-side),.103,.195);
    }
    const braceX=slopeX(4.06);
    girder([xs[1],4.06,z],[braceX,4.06,z],.273,.29);
    girder([xs[1],8.61,z],[braceX,4.06,z],.242,.26);
    plate(braceX,4.06,z+s*.203,s,.345);
    plate(xs[1],8.61,z+s*.21,s,.263);
    for(const t of [.057,.706,.935]) {
      const p=A.clone().lerp(B,t);
      box(join,p.x,p.y,z,.742,.272,.413,Math.atan2(normal.y,normal.x));
      for(const i of both) stud(p.x+normal.x*.246*i,p.y+normal.y*.246*i,z+s*.21,s);
    }
    // Guide timbers and descending haul lines in the shaft.
    box(wood,-3.29,5.6,s*1.42,.16,9.67,.16);
    rod(soot,[-3.36,0,s*1.05],[-3.36,12.94,s*1.05],.047,10);
  }
  for(const y of [4.06,10.14]) bar(web,[slopeX(y),y,-Z],[slopeX(y),y,Z],.26,.24,[1,0,0]);
  for(const s of both) bar(web,[slopeX(4.06),4.06,Z*s],[slopeX(10.14),10.14,-Z*s],.158,.115,[1,.55,0]);

  // Ladder and a small intermediate rest landing.
  for(const s of both){
    const x=-4.09+.285*s;
    box(join,x,5.975,2.205,.074,11.25,.09);
    for(const y of levels) box(edge,x,y,1.97,.07,.106,.51);
  }
  for(let j=0;j<33;j++) rod(iron,[-4.365,.55+j*.313,2.2],[-3.815,.55+j*.313,2.2],.034);
  for(let i=0;i<5;i++) box(wood,-3.71,4.25,1.94+i*.153,2.42,.109,.143);
  for(const x of [-4.71,-2.62]){
    bar(edge,[x,3.37,1.72],[x,4.2,2.63],.107,.093,[1,0,0]);
    box(edge,x,4.65,2.57,.072,1.2,.072);
  }
  for(const y of [4.79,5.25]) box(brass,-3.665,y,2.57,2.18,.063,.069);

  // Sheave floor. Leave a hatch clear of the ladder.
  for(const s of both) {
    girder([-5.12,10.23,s*2.02],[1.59,10.23,s*2.02],.43,.27);
    for(const x of [-4.64,-1.33,.39]) bar(edge,[x,9.45,s*1.7],[x,10.31,s*2.42],.17,.15,[1,0,0]);
    bar(web,[s===1?1.51:-5.02,10.26,-2.13],[s===1?1.51:-5.02,10.26,2.13],.343,.167,[1,0,0]);
  }
  for(let j=0;j<21;j++){
    const hatch=j>18, z=-2.20+j*.22;
    if(hatch) box(wood,-4.82,10.51,z,.60,.153,.209);
    box(wood,hatch?-.99:-1.765,10.51,z,hatch?5.15:6.70,.153,.209);
  }
  for(const s of both) {
    for(const x of [-5,1.46]) {
      for(let j=0;j<5;j++) if(s===1) box(edge,x,11.095,-2.18+j*1.09,.071,1.08,.071);
      for(const y of [11.05,11.6]) if(s===1) box(buff,x,y,0,.061,.059,4.41);
    }
    for(let j=s===1?2:1;j<6;j++) box(edge,-5+j*1.079,11.095,s*2.185,.071,1.08,.071);
    for(const y of [11.05,11.6]){
      if(s===1) {
        box(buff,-4.69,y,2.185,.68,.062,.062);
        box(buff,-1.16,y,2.185,5.31,.062,.062);
      } else box(buff,-1.765,y,-2.185,6.53,.062,.062);
    }
    if(s===1) {
      box(red,-4.82,10.605,2.288,.60,.175,.095);
      box(red,-.99,10.605,2.288,5.15,.175,.095);
    } else box(red,-1.765,10.605,-2.288,6.72,.175,.095);
  }

  const cx=-1.36, cy=12.94;
  const axle=(m,x,y,z,r,d,n=32)=>rod(m,[x,y,z-d*.5],[x,y,z+d*.5],r,n);
  for(const z of [-1.68,0,1.68]) {
    for(const t of both) {
      const x=cx+1.40*t;
      girder([x,10.58,z],[cx+.182*t,cy-.19,z],.305,.283);
      box(join,x,10.67,z,.68,.17,.48);
    }
    box(join,cx,cy-.303,z,1.18,.22,.54);
    box(edge,cx,cy-.145,z,.733,.289,.49);
    axle(brass,cx,cy,z,.337,.496,24);
  }
  axle(soot,cx,cy,0,.177,3.97);
  for(const s of both) {
    axle(iron,cx,cy,s*1.956,.24,.145,16);
    axle(brass,cx,cy,s*2.055,.152,.11,8);
    const z=s*1.05;
    function ring(m, profile) {
      const lathe = new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),64);
      put(lathe.rotateX(pi/2),m,[cx,cy,z]);
    }
    // Narrow iron lips retain the wire rope. Inner annulus carries the spokes.
    ring(red,[[1.826,-.119],[1.94,-.119],[1.983,-.09],[1.983,.09],[1.94,.119],[1.826,.119],[1.826,-.119]]);
    ring(iron,[[1.934,-.128],[2.04,-.128],[2.04,-.08],[1.982,-.037],[1.982,.037],[2.04,.08],[2.04,.128],[1.934,.128],[1.934,-.128]]);
    for(const t of both)
      ring(orange,[[1.811,.119*t-.016],[1.864,.119*t-.016],[1.864,.119*t+.016],[1.811,.119*t+.016],[1.811,.119*t-.016]]);
    for(let i=0;i<12;i++) {
      const a=i*pi/6, C=Math.cos(a), S=Math.sin(a);
      section(red,[[.16,-.119],[.57,-.074],[1.67,-.054],[1.847,-.126],[1.847,.126],[1.67,.054],[.57,.074],[.16,.119]],
              .124,[cx,cy,z-.062],new THREE.Matrix4().makeRotationZ(a),.012);
      box(orange,cx+C*1.09,cy+S*1.09,z,1.47,.041,.151,a);
      axle(brass,cx+C*1.90,cy+S*1.90,z,.042,.279,8);
    }
    axle(red,cx,cy,z,.414,.359);
    axle(orange,cx,cy,z,.347,.404);
    axle(join,cx,cy,z,.28,.48);
    axle(brass,cx,cy,z,.251,.551);
  }

  // Open gable canopy above the bearings. Folded metal roof on timber purlins.
  const peak=16.15, run=3.46, rise=.91, roofCenter=-1.76;
  const angle=Math.atan2(rise,run), len=Math.hypot(rise,run);
  for (const s of both) {
    const x=roofCenter+s*3.095;
    for(const t of both){
      box(web,x,12.95,1.93*t,.16,4.85,.17);
      box(buff,x,15.01,1.93*t,.252,.28,.251);
      bar(buff,[x,14.25,t*1.93],[x-s*.95,15.34,t*1.93],.129,.14);
      bar(edge,[x,14.47,t*1.93],[x,15.27,t*.96],.134,.141,[1,0,0]);
    }
    box(web,x,15.25,0,.214,.19,4.922);
    box(web,roofCenter,15.33,s*1.94,6.45,.161,.17);
    const X=roofCenter+s*run/2, Y=peak-rise/2;
    box(roof,X,Y,0,len+.035,.13,5.04,-s*angle);
    for(let j=0;j<13;j++) box(red,X,Y+.084,-2.45+j*4.90/12,len,.063,.053,-s*angle);
    for(const t of both) box(buff,X,Y-.076,t*2.514,len+.035,.186,.13,-s*angle);
    box(red,roofCenter+s*run,peak-rise-.037,0,.119,.196,5.16);
  }
  box(red,roofCenter,peak+.05,0,.164,.154,5.16);

  for(const [material,geometries] of batches) {
    if(!geometries.length) continue;
    const mesh = new THREE.Mesh(mergeGeometries(geometries),material);
    mesh.name=material.name;
    group.add(mesh);
  }
  const pivot = new THREE.Box3().setFromObject(group,true).getCenter(V());
  for (const mesh of group.children) mesh.geometry.translate(-pivot.x,0,-pivot.z);
  return group;
}
