import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.925, .634, 1];

export function createProp() {
  const root = new THREE.Group();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const up = V(0, 1, 0), tau = Math.PI * 2;
  const metal = (name, color, metalness = .56, roughness = .45) =>
    new THREE.MeshStandardMaterial({ name, color, metalness, roughness });
  function group(parent, x=0, y=0, z=0, angle=0) {
    const g = new THREE.Group();
    g.position.set(x,y,z); g.rotation.y = angle; parent.add(g); return g;
  }
  function mesh(parent, geo, mat, x=0, y=0, z=0) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x,y,z); parent.add(m); return m;
  }
  // Each face keeps its own normal. The 12 bevel strips blend between faces.
  function block(g, mat, w,h,d, x,y,z, radius=.012) {
    const r = Math.min(w*.48,h*.48,d*.48,radius);
    if (!r) return mesh(g, new THREE.BoxGeometry(w,h,d), mat, x,y,z);
    const verts=[], normals=[], idx=[], half=[w*.5,h*.5,d*.5];
    for (let corner=0;corner<8;corner++) for(let axis=0;axis<3;axis++)
      for(let k=0;k<3;k++) {
        const s = corner & (1<<k) ? 1 : -1;
        verts.push(s*(half[k]-(k===axis?0:r))); normals.push(k===axis?s:0);
      }
    const pos=i=>V().fromArray(verts,i*3);
    function face(a,b,c,d) {
      const p=pos(a), flip=pos(b).sub(p).cross(pos(c).sub(p)).dot(p)<0;
      if(flip) idx.push(c,b,a); else idx.push(a,b,c);
      if(d!==undefined) { if(flip) idx.push(d,c,a); else idx.push(a,c,d); }
    }
    for(let i=0;i<8;i++) {
      const n=i*3; face(n,n+1,n+2);
      for(let a=0;a<3;a++){
        const b=(a+1)%3,c=(a+2)%3;
        if(!(i&(1<<a))) {
          const t=3*(i|(1<<a)); face(n+b,n+c,t+c,t+b);
        }
        if(!(i&(1<<b)) && !(i&(1<<c)))
          face(n+a,n+a+3*(1<<b),n+a+3*((1<<b)|(1<<c)),n+a+3*(1<<c));
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3)); geo.setIndex(idx);
    return mesh(g,geo,mat,x,y,z);
  }
  function span(g,m,a,b,w,d,r=.012) {
    const u=V(...a), v=V(...b), c=u.clone().lerp(v,.5);
    const obj=block(g,m,w,u.distanceTo(v),d,...c.toArray(),r);
    obj.quaternion.setFromUnitVectors(up,v.sub(u).normalize()); return obj;
  }
  function rod(g,m,a,b,r,n=12,end=r) {
    const u=V(...a), v=V(...b), c=u.clone().lerp(v,.5);
    const obj=mesh(g,new THREE.CylinderGeometry(end,r,u.distanceTo(v),n),m,...c.toArray());
    obj.quaternion.setFromUnitVectors(up,v.sub(u).normalize()); return obj;
  }
  function pipe(g,m,points,r,n=10,steps=16) {
    const path=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    return mesh(g,new THREE.TubeGeometry(path,steps,r,n,false),m);
  }
  function ring(g,m,x,y,z,r,t,n=24) {
    return mesh(g,new THREE.TorusGeometry(r,t,6,n),m,x,y,z);
  }
  function finish() {
    // Batch fixed hardware by finish to keep draw calls independent of bolt count.
    const bins=new Map(), out=new THREE.Group(); root.updateMatrixWorld(true);
    root.traverse(obj=>{
      if(!obj.isMesh) return;
      const geo=obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry;
      geo.deleteAttribute('uv'); geo.applyMatrix4(obj.matrixWorld);
      if(!bins.has(obj.material)) bins.set(obj.material,[]);
      bins.get(obj.material).push(geo);
    });
    for(const [mat,geos] of bins) {
      const m=mesh(out,mergeGeometries(geos),mat); m.name=mat.name;
    }
    return out;
  }
  // A solid plate cut from a convex pattern in the local plane.
  function plate(g,mat,corners,offset) {
    const n=corners.length, pts=corners.map(p=>V(...p)), step=V(...offset);
    const normal=pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0]));
    if(normal.dot(step)<0) pts.reverse();
    const q=pts.map(p=>p.clone().add(step)),data=[];
    function tri(a,b,c){ data.push(...a.toArray(),...b.toArray(),...c.toArray()); }
    for(let i=1;i<n-1;i++){
      tri(pts[0],pts[i+1],pts[i]); tri(q[0],q[i],q[i+1]);
    }
    for(let i=0;i<n;i++) {
      const j=(i+1)%n;
      tri(pts[i],pts[j],q[j]); tri(pts[i],q[j],q[i]);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(data,3)); geo.computeVertexNormals();
    return mesh(g,geo,mat);
  }

  // Rail-side loading chute. Origin at centre of four feet, discharge towards +Z.
  // Inclined shoe clears the rail head by 2.36 m on 0.20 m track.
  const ox=metal('Red lead structural paint',0x93452f,.4,.53);
  const edge=metal('Faded rolled angle edges',0xb65a40,.41,.51);
  const oxide=metal('Oxidized rivet straps',0x713c31,.38,.58);
  const dark=metal('Blackened wrought iron',0x26343b,.6,.54);
  const iron=metal('Hopper blue steel',0x415564,.53,.52);
  const steel=metal('Polished abrasion edges',0x869193,.67,.42);
  const plateBlue=metal('Slate mill scale',0x394b55,.45,.57);
  const liner=metal('Coal scoured liner plate',0x4d555b,.58,.56);
  const ochre=metal('Oxide yellow mechanism paint',0xd0953f,.43,.49);
  const brass=metal('Oiled bronze bearings',0xc98a4c,.7,.35);
  const brick=metal('Grey limestone pad',0x9c9280,0,.86);
  const wood=[0x915934,0x986546,0xad7853].map((c,i)=>metal('Oiled oak '+(i+1),c,.01,.84));
  const coals=[0x252934,0x24272d,0x1d222b,0x353943,0x262d35,0x40434b].map((c,i)=>{
    const m=metal('Broken anthracite '+(i+1),c,.22,.52); m.flatShading=true; return m;
  });
  const signs=[-1,1];
  function peg(g,x,y,z,m=steel,r=.033,h=.033){
    rod(g,m,[x,y,z],[x,y,z+h],r,6,r*.86);
  }
  function sidePeg(g,x,y,z,m=steel,r=.033,h=.033){
    rod(g,m,[x,y,z],[x+h,y,z],r,6,r*.86);
  }
  // Paired flange columns with riveted connections and stiffener gussets.
  for(const i of signs) for(const j of signs){
    const leg=group(root,i*1.136,0,j*1.03);
    block(leg,brick,.597,.193,.577,0,.0965,0,.033);
    block(leg,dark,.473,.093,.442,0,.236,0,.014);
    block(leg,ox,.083,4.019,.20,0,2.27,0);
    for(const s of signs) {
      block(leg,ox,.226,4.009,.054,0,2.267,s*.105,.009);
      block(leg,oxide,.26,.405,.032,0,.489,s*.138,.007);
      for(const k of signs){
        rod(leg,brass,[s*.176,.28,k*.138],[s*.176,.342,k*.138],.038,6);
        peg(leg,k*.076,.591,s*.145,steel,.032,s*.036);
      }
    }
    block(leg,oxide,.263,.486,.277,0,4.096,0);
    block(leg,ox,.369,.085,.395,0,4.324,0);
    for(const y of [3.916,4.173]) {
      sidePeg(leg,.121*i,y,0,steel,.045,.049*i); peg(leg,0,y,.134*j,steel,.045,.044*j);
    }
  }
  // The lower bracing leaves the front of the chute clear of obstructions.
  for(const s of signs){
    const bent=group(root,0,0,0,s*Math.PI/2);
    for(const h of [.687,2.677,3.537]) block(bent,ox,2.195,.144,.126,0,h,1.123);
    for(const k of signs) {
      const z=1.131+k*.113;
      span(bent,k===1?edge:ox,[-k*1.023,.675,z],[k*1.024,2.687,z],.139,.071);
      for(const [x,y] of [[-k*.973,.732],[k*.983,2.63]]){
        peg(bent,x,y,1.21,dark,.057,.061); peg(bent,x,y,1.258,steel,.038);
      }
      span(bent,ox,[k*.976,2.712,1.107],[k*.375,3.531,1.107],.118,.097);
    }
    peg(bent,0,1.68,.967,dark,.064,.323);peg(bent,0,1.68,1.287,steel,.039);
  }
  for(const s of signs) {
    span(root,ox,[-s*1.126,.729,-1.081+s*.103],[s*1.125,3.467,-1.081+s*.103],.156,.064);
    block(root,ox,2.258,.166,.173,0,s>0?3.244:3.461,s*1.012);
    span(root,ox,[s*1.137,2.66,1.031],[s*.424,3.267,1.031],.148,.133);
    plate(root,oxide,[[s*1.249,3.049,1.166],[s*1.249,3.453,1.166],[s*.896,3.311,1.166]], [0,0,.029]);
    for(const h of [3.144,3.312]) peg(root,s*1.134,h,1.187);
  }
  block(root,ox,2.237,.145,.133,0,.684,-1.03);

  // Four taper plates feed a riveted rectangular stock bin.
  for(const s of signs){
    plate(root,plateBlue,[[-.648,3.67,s*.463],[.648,3.67,s*.463],[1.48,4.412,s*1.226],[-1.48,4.412,s*1.226]], [0,0,s*.062]);
    plate(root,iron,[[s*.646,3.67,-.494],[s*.646,3.67,.494],[s*1.485,4.412,1.246],[s*1.485,4.412,-1.246]], [s*.052,0,0]);
    block(root,iron,3.028,.955,.09,0,4.855,s*1.239);
    block(root,plateBlue,.088,.958,2.468,s*1.475,4.855,0);
    // Oversize rolled lips, lower shelf and overlapping vertical seam plates.
    for(const y of [4.406,5.317]) {
      block(root,ox,3.156,.164,.17,0,y,s*1.258,.021);
      block(root,ox,.17,.164,2.381,s*1.487,y,0,.021);
      block(root,edge,3.183,.043,.208,0,y+.082,s*1.264);
      block(root,edge,.198,.043,2.354,s*1.494,y+.082,0);
      for(let i=-5;i<=5;i++) peg(root,i*.286,y,s*1.335,dark,.033,s*.047);
      for(let i=-4;i<=4;i++) sidePeg(root,s*1.558,y,i*.263,dark,.033,s*.047);
    }
    for(const x of [-1.417,-.497,.497,1.417]) {
      block(root,ox,.115,.779,.084,x,4.864,1.304*s);
      for(const y of [4.594,4.873,5.134]) peg(root,x,y,1.338*s,steel,.032,s*.039);
    }
    for(const z of [-1.178,0,1.178]){
      block(root,ox,.078,.782,.118,1.533*s,4.864,z);
      for(const y of [4.594,4.873,5.137]) sidePeg(root,s*1.566,y,z,steel,.032,s*.035);
    }
    // Narrow vertical rain tracks under the cap.
    for(let j=0;j<14;j++){
      const x=1.31*Math.sin(j*1.32),h=.06+.448*Math.cos(j*8.18)**4;
      plate(root,plateBlue,[[x-.023,5.253,s*1.284],[x+.008,5.253,s*1.284],[x,5.253-h,s*1.284]], [0,0,s*.002]);
    }
  }

  // Fracture low-poly coal in object space. Matching vertices get matching offsets.
  let seed=193037;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function chunk(g,x,y,z,r) {
    const geo=new THREE.IcosahedronGeometry(1,0),p=geo.attributes.position;
    const shift=random()*24;
    for(let i=0;i<p.count;i++){
      const v=V().fromBufferAttribute(p,i);
      v.multiplyScalar(1+.204*Math.sin(shift+v.x*7+v.y*3.28+v.z*8.51));
      p.setXYZ(i,v.x,v.y,v.z);
    }
    geo.computeVertexNormals();
    const b=mesh(g,geo,coals[Math.floor(random()*coals.length)],x,y,z);
    b.scale.set(r*(1+random()*.25),r*(.74+random()*.28),r*(.7+random()*.28));
    b.rotation.set(random()*.69,random()*3,random()*.93);
  }
  block(root,coals[2],2.89,.202,2.404,0,5.145,0,.048);
  const heap=mesh(root,new THREE.SphereGeometry(1,14,8),coals[1],0,5.183,0);
  heap.scale.set(1.412,.516,1.164);
  for(let i=-5;i<=5;i++) for(let k=-4;k<=4;k++) {
    const x=i*.254+(random()-.5)*.127,z=k*.261+(random()-.5)*.143;
    const mound=Math.max(0,1-(x/1.472)**2-(z/1.213)**2);
    chunk(root,x,5.238+mound*.372+random()*.09,z,.174+random()*.109);
  }
  for(let i=0;i<36;i++){
    const a=tau*random(),r=random()*.89;
    chunk(root,1.23*r*Math.cos(a),5.71-.34*r*r,.972*r*Math.sin(a),.103+random()*.128);
  }

  // Hinged trough with overlapping scuff plates, folded sides and a replaceable lip.
  const tray=group(root,0,3.946,-.464);
  tray.rotation.x=.311;
  const point=(x,y,z)=>[x,3.946+y*Math.cos(.311)-z*Math.sin(.311),-.464+y*Math.sin(.311)+z*Math.cos(.311)];
  block(tray,dark,1.418,.143,4.093,0,-.083,2.046,.021);
  for(let i=0;i<4;i++){
    block(tray,i%2===0?liner:plateBlue,1.273,.047,1.014,0,.007,.509+i*1.02,.008);
  }
  for(const s of signs) {
    const x=s*.636;
    plate(tray,iron,[[x,-.112,0],[x,.547,0],[x,.478,2.22],[x,.311,4.112],[x,-.112,4.112]], [s*.064,0,0]);
    block(tray,ox,.088,.126,4.124,s*.693,-.077,2.059);
    span(tray,edge,[s*.672,.551,.032],[s*.672,.477,2.232],.117,.099);
    span(tray,edge,[s*.672,.477,2.217],[s*.672,.303,4.141],.117,.099);
    for(const z of [1.062,2.136,3.171,4.009]) {
      const h=z>2?.477-.089*(z-2.223):.509;
      block(tray,ox,.055,h+.123,.134,s*.722,(h-.123)/2,z);
      for(const y of [-.071,h*.73]) sidePeg(tray,.737*s,y,z,steel,.038,s*.039);
    }
    block(tray,steel,.066,.036,3.79,.579*s,.044,2.144,.005);
    for(let j=0;j<8;j++) {
      const x=(.115+j*.052)*s,z=1+random()*2.42;
      block(tray,plateBlue,.012,.003,.191+random()*.58,x,.032,z,0);
    }
  }
  block(tray,steel,1.396,.098,.135,0,-.011,4.059);
  block(tray,oxide,1.452,.106,.121,0,-.119,4.062);
  // The leading edge of the coal stream breaks up towards the lip.
  for(let i=0;i<41;i++){
    const z=1.025+Math.pow(random(),2.8)*2.711,r=.052+.117*random()*(1-z*.121);
    chunk(tray,(random()-.5)*.962,.041+r*.62,z,r);
  }
  for(let j=0;j<11;j++) for(let k=-2;k<=2;k++){
    const x=k*.177+(random()-.5)*.107,z=1.04+j*.175+random()*.153;
    const r=.116+random()*.079-j*.003;
    chunk(tray,x,.015+r*.699,z,r);
  }
  block(root,dark,1.37,.12,.981,0,3.675,0,.019);
  for(const s of signs){
    block(root,oxide,.11,.719,.121,s*.649,4.013,.657);
    rod(root,dark,[s*.647,3.659,.577],[s*.89,3.659,.577],.118,16);
    sidePeg(root,.88*s,3.659,.577,brass,.077,s*.057);
  }
  block(root,dark,1.234,.481,.115,0,4.11,.62);
  block(root,edge,1.245,.095,.093,0,3.888,.686);
  for(const x of [-.398,0,.398]) block(root,ox,.073,.349,.099,x,4.094,.689);
  rod(root,dark,[-1.205,4.191,.747],[1.805,4.191,.747],.075,14);
  for(const s of signs){
    block(root,ox,.14,.331,.42,1.128*s,4.105,.864);
    sidePeg(root,s*1.185,4.191,.747,brass,.114,.066*s);
  }

  // Adjustable lifting chains out to each cheek plate.
  for(const s of signs){
    const a=V(s*1.005,5.271,1.423),b=V(...point(s*.747,.379,3.173));
    block(root,oxide,.174,.413,.198,s*1.006,5.171,1.395);
    rod(root,dark,[.849*s,5.25,1.451],[1.157*s,5.25,1.451],.084,14);
    sidePeg(root,s*1.156,5.25,1.451,brass,.057,.046*s);
    const linkCount=26, step=a.distanceTo(b)/linkCount;
    const holder=group(root,...a.toArray());
    holder.quaternion.setFromUnitVectors(up,b.sub(a).normalize());
    for(let i=0;i<linkCount;i++){
      const chain=mesh(holder,new THREE.TorusGeometry(.043,.013,5,8),dark,0,step*(i+.5),0);
      chain.rotation.y=(i%2)*Math.PI/2+.38; chain.scale.y=(step+.028)/.086;
    }
    sidePeg(tray,s*.716,.373,3.173,brass,.062,.089*s);
  }

  // Narrow operating gallery and ladder, supported by the right-hand bent.
  block(root,ox,.149,.097,2.117,1.16,1.753,0);
  block(root,ox,.149,.097,2.117,1.16,2.279,0);
  for(const z of [-.983,.045,1.038]) {
    block(root,ox,1.061,.134,.143,1.659,2.973,z);
    span(root,oxide,[1.215,2.28,z],[2.103,2.981,z],.108,.09);
  }
  for(const x of [1.272,2.126]) block(root,ox,.088,.143,2.484,x,2.964,0);
  for(let i=0;i<12;i++){
    block(root,wood[i%3],.962,.084,.191,1.712,3.079,-1.123+i*.204,.013);
  }
  const post=(x,z)=> {
    rod(root,dark,[x,3.063,z],[x,4.063,z],.034,9);
    rod(root,brass,[x,3.11,z],[x,3.225,z],.056,9);
  };
  for(const s of signs){
    post(1.278,1.181*s);post(2.11,1.181*s);
    for(const h of [3.563,4.038]){
      rod(root,h>4?ochre:dark,[1.257,h,1.181*s],[2.148,h,1.181*s],.032,9);
      rod(root,h>4?ochre:dark,[2.11,h,1.181*s],[2.11,h,-.37+.319*s],.032,9);
    }
    const z=-.37+.319*s;
    post(2.11,z);
    block(root,dark,.078,3.306,.065,2.405,1.653,z);
    pipe(root,ochre,[[2.405,3.271,z],[2.405,3.856,z],[2.367,3.994,z],[2.26,4.039,z],[2.11,4.039,z]],.037,8,10);
    for(const h of [.629,1.753,2.971]){
      block(root,ox,1.224,.079,.066,1.812,h,z);
      block(root,oxide,.074,.18,.122,2.355,h,z);
      sidePeg(root,2.383,h,z,brass);
    }
  }
  for(let i=0;i<11;i++){
    const y=.232+i*.282;
    rod(root,steel,[2.413,y,-.689],[2.413,y,-.051],.029,8);
  }
  // Handwheel, spindle bearings and ratcheted gate control.
  const control=group(root,1.805,4.191,.747,Math.PI/2);
  function hub(m,z1,z2,r,n=18){rod(control,m,[0,0,z1],[0,0,z2],r,n);}
  block(control,ox,.193,.369,.212,0,-.147,-.437);
  hub(iron,-.582,-.313,.116); hub(brass,-.317,-.154,.091,10);
  hub(oxide,-.146,-.056,.15);
  for(let i=0;i<14;i++){
    const tooth=group(control,0,0,-.101);tooth.rotation.z=tau*i/14;
    block(tooth,oxide,.041,.065,.085,0,.146,0,.006);
  }
  hub(dark,-.159,.08,.076);hub(brass,.065,.113,.055,6);
  ring(control,ochre,0,0,0,.362,.042,28);
  for(let j=0;j<6;j++){
    const a=tau*j/6;
    rod(control,ochre,[0,0,0],[Math.cos(a)*.365,Math.sin(a)*.365,0],.028,8);
  }
  rod(control,brass,[.364,0,-.028],[.364,0,.079],.051,10);
  rod(control,dark,[.364,0,.079],[.364,0,.176],.038,10);
  return finish();
}

