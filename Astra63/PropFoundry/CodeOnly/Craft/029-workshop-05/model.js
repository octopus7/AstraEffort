import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.62, .36, 1];

// A saddler's roll-top fitter's bag. The pattern dimensions below are in mm.
export function createProp() {
  const group = new THREE.Group();
  const V = THREE.Vector3, halfPi = Math.PI / 2;
  const parts = new Map();
  const mat = (name, color, roughness=.57, metalness=0) =>
    new THREE.MeshStandardMaterial({name, color, roughness, metalness});
  const body = mat('Oil darkened hide',0x713725);
  const flap = mat('Oiled chestnut leather',0xab5832,.49);
  const end = mat('Cordovan bellows',0x803d2c);
  const pocket = mat('Honey saddle hide',0xb86536,.51);
  const saddle = mat('Saddle brown straps',0x683023,.44);
  const sole = mat('Brown skirting leather',0x452729);
  const edge = mat('Rubbed leather edge',0xd38a50,.49);
  const recess = mat('Dark suede lining',0x361e1b,.83);
  const thread = mat('Waxed flax thread',0xe8b875,.75);
  const brass = mat('Worn yellow brass',0xdfa650,.32,.7);
  const old = mat('Aged brass',0x95602a,.45,.65);
  const steel = mat('Frosted tool steel',0x9caab4,.37,.74);
  const stamp = mat('Sunk forged steel',0x526473,.44,.62);
  const wood = mat('Rosewood varnish',0x8e3021,.31);
  const worn = new Set([body,flap,end,pocket,saddle,sole]);

  // Periodic grain and a broad, cloudy rubbed finish across each leather skin.
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width=c.height=256;
    const ctx=c.getContext('2d'), img=ctx.createImageData(256,256), a=img.data;
    let seed=781631;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const field = new Float32Array(65536);
    for (const [n,weight] of [[4,14],[8,9],[32,8],[128,10],[256,14]]) {
      const noise=Float32Array.from({length:n*n},()=>random()-.5);
      const sample=(x,y)=>noise[(x%n)+(y%n)*n];
      for(let i=0;i<65536;i++){
        const x=(i%256)*n/256,y=(i>>8)*n/256,X=x|0,Y=y|0,u=x-X,v=y-Y;
        field[i]+=weight*((1-v)*((1-u)*sample(X,Y)+u*sample(X+1,Y))
                    +v*((1-u)*sample(X,Y+1)+u*sample(X+1,Y+1)));
      }
    }
    for(let i=0;i<65536;i++){
      a[4*i]=a[4*i+1]=a[4*i+2]=240+field[i];
      a[4*i+3]=255;
    }
    ctx.putImageData(img,0,0);
    const t=new THREE.CanvasTexture(c);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.colorSpace=THREE.SRGBColorSpace;
    for(const m of worn)m.map=t;
  }
  function put(g,m,p=[0,0,0],rotation=null) {
    if(rotation)g.applyQuaternion(rotation.isQuaternion ? rotation :
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)));
    g.translate(...p);
    if(g.index)g=g.toNonIndexed();
    if(worn.has(m)){
      const {position:v,normal:n,uv}=g.attributes;
      for(let i=0;i<v.count;i++) {
        const x=v.getX(i), y=v.getY(i), z=v.getZ(i);
        uv.setXY(i,(Math.abs(n.getX(i))>.65 ? z : x)/145,
                     (Math.abs(n.getY(i))>.65 ? z : y)/145);
      }
    }
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g);
  }
  const box=(s,p,r,m,rot)=>put(new RoundedBoxGeometry(...s,1,r),m,p,rot);
  function pattern(points,depth,r) {
    const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:depth-2*r,bevelThickness:r,
      bevelSize:r,bevelSegments:2,bevelEnabled:r>0,curveSegments:5});
    return g.translate(0,0,r-depth/2);
  }
  const across=(points,w,r,m,x=0)=>put(toCreasedNormals(pattern(points,w,r),.66),m,[x,0,0],[0,-halfPi,0]);
  const pipe=(points,r,m,n=6,closed=false)=>{
    const c=new THREE.CatmullRomCurve3(points.map(p=>new V(...p)),closed);
    put(new THREE.TubeGeometry(c,Math.ceil(points.length*2.4),r,n,closed),m);
  };
  function stitch(points,step=7) {
    const path=new THREE.CurvePath();
    for(let i=1;i<points.length;i++)path.add(new THREE.LineCurve3(new V(...points[i-1]),new V(...points[i])));
    const count=Math.round(path.getLength()/step);
    for(let i=0;i<count;i++){
      const a=path.getPoint((i+.12)/count),b=path.getPoint((i+.8)/count);
      const q=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize());
      put(new THREE.CylinderGeometry(.64,.64,a.distanceTo(b),4,1,true),thread,a.lerp(b,.5).toArray(),q);
    }
  }
  function rivet(p,r,axis=2,metal=brass) {
    const s=[r,r,r];s[axis]*=.45;
    put(new THREE.SphereGeometry(1,10,6).scale(...s),metal,p);
  }
  const zy=(points,x)=>points.map(([z,y])=>[x,y,z]);
  const profile=[[85,15],[95,20],[100,33],[102,70],[100,112],[94,138],
    [79,165],[59,187],[33,200],[0,205],[-33,200],[-59,187],[-79,165],
    [-94,138],[-100,112],[-102,70],[-100,33],[-95,20],[-85,15]];
  across(profile,416,4,body);
  box([438,20,209],[0,16,0],8,sole);
  box([440,5,210],[0,24,0],2,body);
  const cover=[[108,114],[104,139],[89,168],[67,193],[38,207],[0,212],
    [-38,207],[-67,193],[-89,168],[-104,139],[-108,114],[-108,90]];
  const shell=arr=>[...arr,...arr.slice().reverse().map(([z,y])=>[z*.906, y*.921])];
  across(shell(cover),421,1.75,flap);
  for(const [y,z] of [[114,109],[90,-109]]){
    pipe([[-208,y,z],[0,y,z],[208,y,z]],2.4,saddle);
    stitch([[-206,y+5,z],[206,y+5,z]]);
  }
  for(const s of [-1,1]){
    for(const z of [-77,77]){
      put(new THREE.CylinderGeometry(10,8,8,12),old,[s*177,4,z]);
      rivet([s*217,18,z],4,0);
    }
    across(profile,8,2,end,s*209);
    pipe(zy(profile,s*212.5),3,sole,7,true);
    const inset=profile.map(([z,y])=>[z*.935,100+(y-100)*.935]);
    stitch(zy([...inset,inset[0]],s*213.3),7.5);
    pipe(zy(cover,s*209),2.45,saddle,6);
    stitch(zy(cover.map(([z,y])=>[z*1.016,y*1.009]),s*202));
    // Folded side pocket with a snap fastener.
    across([[-60,34],[-69,44],[-69,107],[69,107],[69,44],[60,34]],20,3,body,s*220);
    box([16,4,128],[s*220,109,0],2,recess);
    const lid=[[-69,114],[-62,126],[62,126],[69,114],[66,94],[21,78],
      [13,69],[-13,69],[-21,78],[-66,94]];
    across(lid,7,1.6,flap,s*232);
    stitch(zy([[-63,112],[-61,97],[-18,81],[-11,74],[11,74],[18,81],[61,97],[63,112]],s*235.6));
    stitch(zy([[-64,88],[-64,45],[-57,38],[57,38],[64,45],[64,88]],s*230));
    rivet([s*236,85,0],8,0,old);
    rivet([s*239,85,0],5.5,0);
    // Stout belts, harness loops and roller buckles.
    const x=s*143;
    const strap=[[114,90],[113,115],[109,141],[94,171],[71,197],[40,212],[0,217],
      [-40,212],[-71,197],[-94,171],[-109,141],[-113,115],[-113,91],[-107,80],[-105,37]];
    across(shell(strap),35,1.15,saddle,x);
    for(const dx of [-13,13])stitch(zy(strap.map(([z,y])=>[z*1.011,y*1.006]),x+dx),9);
    for(const y of [47,69])rivet([x,y, -107],4);
    box([39,68,10],[x,54,105],4,saddle);
    box([44,13,12],[x,37,111],4,body);
    const tail=[[-15,95],[-15,33],[0,24],[15,33],[15,95]];
    put(pattern(tail,6,1.15),saddle,[x,0,115]);
    for(const y of [37,51,65,82]){
      rivet([x,y,118],2.5,2,old);
      rivet([x,y,118.6],1.8,2,recess);
    }
    const frame=[[-23,81],[-23,102],[-18,107],[18,107],[23,102],[23,80],[18,75],[-18,75]];
    pipe(frame.map(([a,y])=>[x+a,y,120]),3.35,brass,8,true);
    put(new THREE.CylinderGeometry(4.4,4.4,36,12),old,[x,75,120],[0,0,halfPi]);
    pipe([[x,108,119],[x,98,122],[x,85,123],[x,77,122],[x,73,118]],2.4,brass,8);
    box([46,12,11],[x,53,118],3,flap);
    for(const dx of [-18,18])rivet([x+dx,53,124],2.7);
    // Handle escutcheons are riveted into the framed mouth.
    box([55,9,39],[s*89,215,0],4,saddle);
    box([43,5,26],[s*89,220,0],2,old);
    for(const dx of [-16,16])rivet([s*89+dx,223,0],3.4,1);
    pipe([[s*89,221,-10],[s*89,235,-12],[s*89,240,0],[s*89,235,12],[s*89,221,10]],3.4,brass,8);
    box([12,26,21],[s*83,246,0],5,body,[0,0,s*.35]);
    rivet([s*84,243,10.5],4);
    rivet([s*84,243,-10.5],4);
  }
  const grip=[[-81,249,0],[-68,267,0],[-51,274,0],[0,277,0],[51,274,0],[68,267,0],[81,249,0]];
  pipe(grip,11.7,saddle,12);
  pipe(grip.map(([x,y,z])=>[x,y-2,z+11]),1.4,body);
  for(const s of [-1,1]){
    put(new THREE.CylinderGeometry(13,13,8,16),old,[s*61,271,0],[0,0,halfPi-s*.42]);
    put(new THREE.CylinderGeometry(13.3,13.3,3,16),brass,[s*61,271,0],[0,0,halfPi-s*.42]);
  }
  // Open wrench and turned driver slipped through two separately stitched sleeves.
  const wrench=[[-7,-70],[-8,8],[-10,16],[-19,23],[-23,33],[-23,42],[-17,50],
    [-12,52],[-12,32],[-6,27],[8,27],[13,32],[13,52],[21,45],[24,35],[21,25],[11,16],[8,6],[7,-70]];
  put(pattern(wrench,10,1.4),steel,[-46,117,122],[0,0,.255]);
  box([8,69,2],[-39,91,127],1,stamp,[0,0,.255]);
  const driver=[[0,0],[4,0],[4,44],[9,44],[11,54],[10,62],[16,79],[17,101],
    [14,113],[8,117],[0,117]].map(p=>new THREE.Vector2(...p));
  put(new THREE.LatheGeometry(driver,12),wood,[29,72,125],[0,0,-.205]);
  put(new THREE.CylinderGeometry(11.3,10,15,14),brass,[38.6,118,125],[0,0,-.205]);
  for(const [x,w,m] of [[-47,96,pocket],[49,84,flap]]) {
    box([w-6,78,32],[x,64,116],7,body);
    box([w-12,5,28],[x,101,117],2,recess);
    const b=w/2-2;
    const sleeve=[[-b,99],[-b,44],[-b+10,29],[b-10,29],[b,44],[b,99]];
    put(pattern(sleeve,8,2),m,[x,0,134]);
    box([w+1,10,11],[x,98,135],4,saddle);
    pipe([[x-b,102,138],[x,102,138],[x+b,102,138]],1.35,edge);
    stitch([[-b+4,92],[-b+4,45],[-b+12,34],[b-12,34],[b-4,45],[b-4,92]].map(([u,y])=>[x+u,y,138.4]),6.3);
    for(const dx of [7-b,b-7])rivet([x+dx,96,140],3);
  }
  for (const [m,geos] of parts) {
    const mesh=new THREE.Mesh(mergeGeometries(geos).scale(.001,.001,.001),m);
    mesh.name=m.name; group.add(mesh);
  }
  return group;
}
