import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.52,.29,1];

// Worker’s flat enamel water bottle. Dimensions below in millimetres.
// The stiff leather bail turns on the two shoulder rings about the X axis.
export function createProp() {
  const root=new THREE.Group(),pi=Math.PI;
  root.name='Enamel workman’s canteen';
  const V=(...p)=>new THREE.Vector3(...p);
  const body=new THREE.Group(),cap=new THREE.Group(),bail=new THREE.Group();
  body.name='Pressed reservoir and harness';
  cap.name='Threaded stopper';
  bail.name='Pivoting leather carrying handle';
  cap.position.y=.209;bail.position.y=.171;
  root.add(body,bail,cap);
  const batches=new Map([[body,new Map()],[cap,new Map()],[bail,new Map()]]);
  function finish(name,color,roughness=.54,metalness=.1) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,vertexColors:true});
  }
  const enamel=finish('Bottle green fired enamel',0x23605b,.31,.28);
  const panel=finish('Recessed enamel blue-green',0x204a4d,.38,.26);
  const edge=finish('Rolled teal enamel edges',0x437b73,.34,.3);
  const ivory=finish('Fired ivory pinstripes',0xebd6a3,.44,.17);
  const steel=finish('Worn tinned steel',0x8a9291,.4,.65);
  const gun=finish('Oxidised iron hardware',0x394849,.47,.54);
  const brass=finish('Warm burnished brass',0xc48b40,.32,.7);
  const light=finish('Bright brass high points',0xe1b864,.31,.68);
  const hide=finish('Waxed chestnut bridle leather',0x90472a,.63,.02);
  const backing=finish('Russet strap lining',0x68351f,.69,.02);
  const leatherEdge=finish('Burnished hide edges',0x52291d,.58,.03);
  const thread=finish('Oiled flax thread',0xd7a665,.79,.0);
  const cork=finish('Compressed cork washer',0xb58253,.83,.02);
  const seam=finish('Mouth recess and buckle holes',0x232f2c,.77,.04);
  const Q=(a,b)=>new THREE.Quaternion().setFromUnitVectors(a,b);
  function put(g,m,group=body,tone=1) {
    if(g.index)g=g.toNonIndexed();
    if(!g.attributes.color){
      const color=new Float32Array(g.attributes.position.count*3);color.fill(tone);
      g.setAttribute('color',new THREE.BufferAttribute(color,3));
    }
    g.scale(.001,.001,.001);g.translate(0,-group.position.y,0);
    const bucket=batches.get(group);if(!bucket.has(m))bucket.set(m,[]);
    bucket.get(m).push(g);
  }
  function place(g,m,x,y,z,group=body,rotation=null,tone=1){
    if(rotation)g.applyQuaternion(rotation);
    put(g.translate(x,y,z),m,group,tone);
  }
  const quad=(a,b,c,d)=>[a,b,c,a,c,d];
  function surface(points,uv,color,idx,m,group,wrap=0) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
    g.setIndex(idx);g.computeVertexNormals();
    if(wrap){
      const n=g.attributes.normal;
      for(let i=0;i<n.count;i+=wrap+1){
        const v=V().fromBufferAttribute(n,i).add(V().fromBufferAttribute(n,i+wrap)).normalize();
        n.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i+wrap,v.x,v.y,v.z);
      }
    }
    put(g,m,group);
  }
  function line(a,b,r,m,n=10,group=body,R=r){
    const dir=V(...b).sub(V(...a)),mid=V(...a).addScaledVector(dir,.5);
    const g=new THREE.CylinderGeometry(R,r,dir.length(),n);
    place(g,m,...mid.toArray(),group,Q(V(0,1,0),dir.normalize()));
  }
  function button(x,y,z,r,d,m,group=body,axis=V(0,0,1),n=12){
    const geo=new THREE.SphereGeometry(1,n,6).scale(r,r,d);
    place(geo,m,x,y,z,group,Q(V(0,0,1),axis));
  }
  function bar(x,y,z,w,h,d,m,r=.7,group=body,rot=null) {
    place(new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z,group,rot);
  }
  function torus(x,y,z,r,t,m,group=body,rotation=null,n=36,squash=1) {
    place(new THREE.TorusGeometry(r,t,6,n).scale(1,squash,1),m,x,y,z,group,rotation);
  }
  function pipe(path,r,m,n=16,group=body,sides=6) {
    const curve=new THREE.CatmullRomCurve3(path.map(p=>V(...p)));
    put(new THREE.TubeGeometry(curve,n,r,sides,false),m,group);
  }
  const exp=(u,p)=>Math.sign(u)*Math.abs(u)**p;
  const point=(a,x,z,e=.82)=>[x*exp(Math.sin(a),e),z*exp(Math.cos(a),e)];
  // Elliptical draws imitate a pair of pressed metal shells. V measures
  // arc length up the side, so turned lips also have usable UVs.
  function shell(rows,m,group=body,n=48) {
    const positions=[],uv=[],colors=[],idx=[];let dist=0;
    for(let j=0;j<rows.length;j++){
      const [w,h,y,e=.82,tone=1]=rows[j];
      if(j)dist+=Math.hypot(w-rows[j-1][0],h-rows[j-1][1],y-rows[j-1][2]);
      for(let i=0;i<=n;i++){
        const a=2*pi*i/n-pi,[x,z]=point(a,w,h,e);
        positions.push(x,y,z);uv.push(i/n,dist/180);
        const k=tone*(1+.023*Math.sin(5*a+.012*y)+.018*Math.cos(8*a-.022*y));
        colors.push(k,k,k);
        const s=j*(n+1)+i;
        if(i<n&&j<rows.length-1)idx.push(...quad(s,s+1,s+n+2,s+n+1));
      }
    }
    surface(positions,uv,colors,idx,m,group,n);
  }
  function turn(profile,m,group=body,n=36) {
    const curve=profile.map(([x,y])=>new THREE.Vector2(x,y));
    put(new THREE.LatheGeometry(curve,n),m,group);
  }

  shell([[.5,.4,4],[49,27,4],[66,34,5],[77,40,12],[84,43,20],[88,45,33],
         [89,46,49],[89,46,79],[88,46,116],[86,45,145],[83,44,158],[76,42,171],
         [65,38,180],[46,32,187,.88],[31,26,191,.93],[22,22,196,1],[19,19,199,1]],enamel);
  shell([[.2,.2,1.8],[45,23,1.8],[59,29,1.6],[64,32,0],[71,36,0],[76,39,3],
         [80,41,8],[81,41.7,12],[81,41.8,15],[80.5,41.6,16],[77,39,16]],gun);
  line([0,1.25,0],[0,3,0],1,gun);
  shell([[78,40,5],[80.6,41.6,8],[81.4,42.1,12],[81.2,42,14],[80,41.3,14.8]],steel);
  shell([[84.25,44.56,152],[84.8,45.05,152.4],[84,44.87,155.3],[83.5,44.05,155.7]],ivory);
  shell([[82.3,44,158.7],[82.85,44.3,158.9],[82.1,44.1,160.1],[81.8,43.2,160.3]],ivory);
  shell([[85.8,44.1,26],[86.5,44.6,26.5],[87.1,45,28.7],[86,44.3,29]],ivory);

  // Wide threaded neck with a cork sealing washer and scalloped grip.
  turn([[18,192],[24,193],[24.8,195],[24,197],[21,198],[19,200],[19,214],[15.5,214],[15.5,193]],brass);
  turn([[17,197],[20.5,198],[20.5,201],[19.5,202]],light);
  turn([[17,202],[19.8,202],[19.8,206],[17,207]],cork);
  line([0,195,0],[0,196,0],16,seam,32);
  line([0,204,0],[0,216,0],14.8,cork,32,cap);
  turn([[15,206],[20,206],[22,207],[22.3,210],[21.4,211],[21.4,224],[20.6,225],[18.4,226],[.4,226]],brass,cap);
  turn([[21,211],[21.7,212],[21.7,221],[21.4,223]],gun,cap);
  for(let i=0;i<24;i++){
    const t=i*pi/12,x=21.7*Math.sin(t),z=21.7*Math.cos(t);
    line([x,211,z],[x,222.5,z],1.07,i%3===0?light:brass,6,cap);
  }
  line([0,225,0],[0,226.6,0],15,light,32,cap);
  line([0,226.5,0],[0,227,0],12.9,enamel,32,cap);
  button(0,227,0,6,1.2,brass,cap,V(0,1,0));

  // Folded leather girth with a working tongue, keeper and punched holes.
  shell([[87.9,45.2,40],[90,47.7,40],[91.2,48,41],[91.9,48.8,44],
         [91.9,48.8,65],[91.3,48,67],[89,46,68]],hide);
  for(const y of [41.2,66.2]){
    shell([[90,47.3,y-.9],[91.7,48.6,y-.38],[91.8,48.7,y+.38],[91.3,48.1,y+.84]],leatherEdge);
  }
  // Double row of stitches seated on the girth.
  for(const y of [44.2,63.6])for(let i=0;i<64;i++){
    const t=i*pi/32;
    if(Math.cos(t)>0&&Math.abs(point(t,92,49)[0]+3)<25)continue;
    const at=a=>{const [x,z]=point(a,92.05,48.98);return [x,y,z]};
    line(at(t-.026),at(t+.026),.46,thread,5);
  }
  for(const y of [38.7,69.3])line([-17,y,51],[17,y,51],2.06,brass,10);
  for(const x of [-17,17]){
    line([x,39,51],[x,69,51],2.12,light,10);
    for(const y of [39,69])button(x,y,51,2.17,2.05,brass);
  }
  line([-10,54,52.7],[18,54,51.4],1.65,light,8);
  line([-9,42,52],[-9,66,52],1.44,brass,8);
  bar(-24,54,48.7,8,29,4.4,backing,1);
  for(const y of [45,63])button(-24,y,50.68,1.65,.92,brass);
  for(const x of [21,31,41,51]){
    const z=48.85*(1-(x/91.85)**(2/.82))**(.82/2);
    button(x,54,z,1.9,.53,seam);
  }

  // Shoulder straps and swivelling loops. The two brass eyes share one axle.
  const zx=Q(V(0,0,1),V(1,0,0));
  for(const s of [-1,1]) {
    bar(s*88.4,106,0,5.6,109,22,backing,2.35);
    bar(s*89.6,109,0,5.1,108,18,hide,2.2);
    bar(s*89.8,151.4,0,6,22.5,25,hide,1.8);
    for(const y of [78,146,157]) {
      line([s*91,y,0],[s*93.5,y,0],4.22,leatherEdge,12);
      button(s*93.7,y,0,3.12,1.65,light,body,V(s,0,0));
    }
    for(const z of [-7,7])for(let i=0;i<9;i++)
      line([s*92.2,82+i*6,z],[s*92.2,85+i*6,z],.49,thread,5);
    torus(s*89.5,171,0,12.7,2.3,brass,body,zx,24,.96);
    bar(s*89.5,184,0,8.5,7,19.3,hide,1.65,bail);
  }
  // A continuous curved handle with rounded edges, a dark lining and
  // stitches on the outer grain. The local side axis is always parallel to Z.
  const arc=new THREE.CatmullRomCurve3([
    [-89.5,183,0],[-93.4,209,0],[-90.7,239,-2],[-79,264,-4],
    [-60.1,278,-6],[-30,285,-8],[0,286.5,-9],[30,285,-8],
    [60.1,278,-6],[79,264,-4],[90.7,239,-2],[93.4,209,0],[89.5,183,0]
  ].map(a=>V(...a)));
  const outer=(t,h,z)=>{
    const p=arc.getPointAt(t),d=arc.getTangentAt(t);
    return p.add(V(-d.y,d.x,0).normalize().multiplyScalar(h)).add(V(0,0,z)).toArray();
  };
  const bounds=[[-2.1,-9.6],[-1,-10.7],[1,-10.7],[2.1,-9.6],[2.1,9.6],[1,10.7],[-1,10.7],[-2.1,9.6]];
  for(let j=0;j<8;j++) {
    const pos=[],uv=[],col=[],idx=[];
    for(let i=0;i<=44;i++){
      const t=i/44;
      for(const side of [j,(j+1)%8]){
        pos.push(...outer(t,...bounds[side]));uv.push(t,side===j?0:1);col.push(1,1,1);
      }
      const a=i*2;
      if(i<44)idx.push(...quad(a,a+1,a+3,a+2));
    }
    surface(pos,uv,col,idx,j===3?hide:j===7?backing:leatherEdge,bail);
  }
  for(const z of [-7.6,7.6])for(let i=0;i<50;i++){
    const t=(i+.5)/50;
    line(outer(t-.0055,2.17,z),outer(t+.0055,2.17,z),.5,thread,5,bail);
  }
  for(const t of [.037,.963]){
    const p=outer(t,2.38,0);
    button(...p,3.4,1.6,light,bail,V(t<.5?-1:1,0,0));
  }

  // Recessed stamped water mark. No printed brand, just the raised drop
  // and a pair of wavelets enclosed by narrow rolled bands.
  const die=[[36,42],[36,44],[35.4,45.6],[33.9,47.2],[31.8,48.1],[29,48.1],[29,43]];
  const stamping=new THREE.LatheGeometry(die.map(a=>new THREE.Vector2(...a)),48).rotateX(pi/2);
  place(stamping,edge,0,110,0);
  line([0,110,46],[0,110,48.1],31.5,panel,44);
  torus(0,110,47.8,31.9,1.9,edge,body,null,44);
  torus(0,110,48.84,28.4,.86,ivory,body,null,44);
  const drop=new THREE.Shape();
  drop.moveTo(0,17);drop.bezierCurveTo(2,10,10,4,10,-2);
  drop.bezierCurveTo(10,-15,-10,-15,-10,-2);
  drop.bezierCurveTo(-10,4,-2,10,0,17);
  const g=new THREE.ExtrudeGeometry(drop,{depth:1.3,curveSegments:7,bevelThickness:.63,bevelSize:.7,bevelSegments:2});
  place(g,ivory,0,115.4,48.2);
  pipe([[-5.2,113.3,50.2],[-4.5,111.1,50.2],[-2.2,110,50.2]],.79,edge,6);
  for(const y of [95.4,99.8]){
    const w=y>96?20:16;
    const path=Array.from({length:9},(_,j)=>[(j/4-1)*w,y+1.4*Math.sin(j*pi*.5),48.85]);
    pipe(path,.91,ivory,20);
  }
  // The screw cap is tethered to a lug on the right shoulder.
  line([19.2,208.5,2],[24.5,208.5,4],2.3,brass,8,cap);
  torus(26,208,5,3.2,1.03,light,cap,null,12);
  line([63,177,6],[65,185,8],2.9,gun,10);
  torus(65,187,9,3.5,1.13,brass,body,null,12);
  const tether=new THREE.CatmullRomCurve3([
    V(27,208,5),V(31,203,19),V(42,189,27),V(56,180,30),
    V(67,176,24),V(68,181,14),V(65,187,9)
  ]);
  // Interlocking, flattened links follow the local tangent of the slack chain.
  for(let i=0;i<16;i++) {
    const t=(i+.5)/16,p=tether.getPointAt(t),d=tether.getTangentAt(t);
    const q=Q(V(0,1,0),d).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),i%2*pi/2));
    torus(...p.toArray(),2.35,.68,i%2?brass:light,body,q,10,1.55);
  }
  for(const [parent,materials] of batches){
    for(const [m,geos] of materials) {
      const mesh=new THREE.Mesh(mergeGeometries(geos),m);
      mesh.name=m.name;parent.add(mesh);
    }
  }
  return root;
}
