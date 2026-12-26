import * as THREE from 'three';

// Slant-mouth coal scuttle. The front lip is a drawn extension of the sheet body.
export const view=[1,.78,.46];
export function createProp(){
  const hod=new THREE.Group(),pi=Math.PI;
  hod.name='Japanned coal scuttle';
  let seed=361;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  function material(name,color,metalness=.53,roughness=.42) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const ox=material('Oxide red japan',0x9e4230,.36,.4);
  ox.vertexColors=true;
  const pressed=material('Raised vermilion fluting',0xa24a34,.39,.38);
  const dark=material('Burgundy enamel in seams',0x5d291f,.42,.54);
  const tin=material('Scoured tinned edges',0x879093,.75,.39);
  const steel=material('Black iron strapping',0x313941,.62,.49);
  const brass=material('Antique brass fittings',0xb27b3e,.67,.43);
  const polished=material('Worn brass high points',0xe7b761,.73,.34);
  const lining=material('Smoke stained iron lining',0x343031,.45,.76);
  const wood=material('Turned oiled beech',0x96512f,.06,.39);
  const woodcut=material('Darker lathe grooves',0x5d301d,.08,.51);
  const anthracite=material('Facets of broken anthracite',0xffffff,.27,.46);
  anthracite.vertexColors=true;
  anthracite.flatShading=true;
  function mesh(geo,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);hod.add(o);return o;
  }
  function lathe(profile,m,n=48){
    return mesh(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n),m);
  }
  function ring(x,y,z,r,t,m,axis='y',n=32) {
    const o=mesh(new THREE.TorusGeometry(r,t,7,n),m,x,y,z);
    if(axis==='x')o.rotation.y=pi*.5;
    if(axis==='y')o.rotation.x=pi*.5;
    return o;
  }
  function rod(a,b,r,m,r2=r,n=16) {
    const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b);
    const o=mesh(new THREE.CylinderGeometry(r2,r,p.distanceTo(q),n),m);
    o.position.addVectors(p,q).multiplyScalar(.5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),q.sub(p).normalize());return o;
  }
  function head(x,y,z,r,m,sx=1,sz=1){
    const o=mesh(new THREE.SphereGeometry(r,12,7),m,x,y,z);o.scale.set(sx,1,sz);return o;
  }
  function bent(points,r,m,n=24,closed=false,sides=8) {
    const path=new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)),closed);
    return mesh(new THREE.TubeGeometry(path,n,r,sides,closed),m);
  }
  // Short rolled foot, spun base and brazed lower seam.
  lathe([[0,0],[.139,0],[.147,.004],[.15,.011],[.147,.019],[.135,.029],
    [.134,.035],[.144,.044],[.144,.054],[0,.054]],steel);
  ring(0,.01,0,.146,.004,tin,'y',48);
  ring(0,.034,0,.134,.003,brass);
  ring(0,.048,0,.144,.005,dark,'y',48);
  // One continuous section for the circular bottom, flared walls and pointed spout.
  function wall(a,t,offset=0){
    const c=Math.cos(a),s=Math.sin(a),forward=Math.max(0,c);
    const flare=.055*t-.007*Math.sin(pi*t);
    return [(.143+flare+offset)*s*(1-.28*forward*forward*t),
      .047+t*(.262+.107*c+.021*c*c),
      (.143+flare+offset)*c+.128*forward*forward*t*t];
  }
  function skin(inside){
    const pts=[],idx=[],colors=[];
    const n=72,rows=14;
    for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
      const a=2*pi*i/n,t=j/rows;
      pts.push(...wall(a,t,inside?-.006:0));
      if(j<rows){
        const l=j*n+i,r=j*n+(i+1)%n;
        if(inside)idx.push(l,l+n,r,r,l+n,r+n);
        else idx.push(l,r,l+n,r,r+n,l+n);
      }
      const bloom=.89+.105*Math.sin(t*3.2)+.047*Math.cos(5*a)+.072*(random()-.5);
      const patina=t>.91||t<.08?.83:1;
      colors.push(bloom*patina,bloom*patina*(.89+.14*random()),bloom);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setIndex(idx);g.computeVertexNormals();
    mesh(g,inside?lining:ox);
  }
  skin(false);skin(true);
  function wire(t,offset,r,m){
    bent(Array.from({length:48},(_,j)=>wall(j*pi/24,t,offset)),r,m,72,true);
  }
  wire(1,-.0026,.0082,brass);
  wire(.936,.0007,.004,dark);
  wire(.917,.002,.0026,polished);
  wire(.112,.001,.004,brass);
  wire(.163,.0005,.003,dark);
  // Rolled seams and ribs stamped into the working end for stiffness.
  for(const s of [-1,1]) {
    const seam=2.47*s;
    bent(Array.from({length:10},(_,i)=>wall(seam,.014+i*.109,.001)),.004,dark,12);
    for(let j=0;j<5;j++){
      const [x,y,z]=wall(seam,.207+j*.145,.003);
      head(x,y,z,.005,brass);
    }
    for(let j=0;j<3;j++){
      const a=s*(.22+.36*j);
      const low=.22+j*.035,high=.85-j*.068;
      bent(Array.from({length:9},(_,i)=>wall(a,low+(high-low)*i/8,.0022)),
        .0048,pressed,12);
      const [x,y,z]=wall(a,high+.03,.001);
      head(x,y,z,.006,brass);
    }
  }
  // Drop-shaped pivot plates, peened hinge pins and rolled eyes at the bail ends.
  const hingeY=.256,hingeZ=-.022;
  for(const s of [-1,1]){
    const pts=[[0,-.123],[.017,-.102],[.019,-.057],[.031,-.015],[.033,.007],
      [.025,.023],[.014,.032],[0,.035],[-.014,.032],[-.025,.023],[-.033,.007],
      [-.031,-.015],[-.019,-.057],[-.017,-.102]];
    const plate=mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(v=>new THREE.Vector2(...v))),
      {depth:.01,bevelEnabled:true,bevelSegments:2,bevelSize:.002,bevelThickness:.002}),
      steel,.179*s,hingeY,hingeZ);
    plate.rotation.order='ZXY';
    plate.rotation.y=s*pi/2;plate.rotation.z=-s*.24;
    for(const y of [-.093,-.051]){
      head((.192+y*.24)*s,hingeY+y,hingeZ,.008,polished,.65);
    }
    rod([s*.187,hingeY,hingeZ],[s*.198,hingeY,hingeZ],.026,brass,.024,24);
    rod([s*.191,hingeY,hingeZ],[s*.22,hingeY,hingeZ],.012,tin);
    ring(.207*s,hingeY,hingeZ,.016,.006,steel,'x',20);
    head(.22*s,hingeY,hingeZ,.015,polished,.59);
  }
  const gripY=.552,gripZ=-.033;
  for(const s of [-1,1]){
    bent([[.207*s,.269,hingeZ],[.209*s,.302,-.023],[.211*s,.383,-.026],
      [.199*s,.459,-.028],[.173*s,.512,-.031],[.134*s,.543,gripZ],
      [.105*s,gripY,gripZ],[.07*s,gripY,gripZ]],.0075,steel,32,false,10);
    rod([.086*s,gripY,gripZ],[.103*s,gripY,gripZ],.015,brass,.012);
    ring(.089*s,gripY,gripZ,.015,.0023,polished,'x',20);
  }
  const grip=lathe([[0,-.087],[.015,-.087],[.02,-.08],[.02,-.07],
    [.018,-.065],[.017,-.057],[.021,-.03],[.022,0],[.021,.03],[.017,.057],
    [.018,.065],[.02,.07],[.02,.08],[.015,.087],[0,.087]],wood,24);
  grip.rotation.z=-pi/2;grip.position.set(0,gripY,gripZ);
  for(const x of [-.065,-.057,.057,.065])ring(x,gripY,gripZ,.0178,.0016,woodcut,'x',20);
  // Rear tilting handle with a pair of riveted sockets.
  for(const [y,z] of [[.19,-.185],[.098,-.156]]){
    const o=head(0,y,z,.029,steel,1,.31);o.rotation.x=-.277;
    for(const x of [-.019,.019])head(x,y,z-.006,.005,polished,1,.75);
  }
  bent([[0,.19,-.19],[0,.202,-.234],[0,.2,-.268],[0,.179,-.282],
    [0,.11,-.266],[0,.094,-.244],[0,.098,-.16]],.011,brass,30,false,10);
  // A low bed fills gaps below the irregular upper layer of split coal.
  const bed=mesh(new THREE.CylinderGeometry(.159,.13,.054,36),lining,0,.202,.003);
  bed.rotation.x=-.32;
  const res=bed.geometry.attributes.position;
  for(let i=0;i<res.count;i++){
    res.setZ(i,res.getZ(i)*(res.getZ(i)>0?1.35:1));
  }
  bed.geometry.computeVertexNormals();
  // Fit every lump to the inner cross-section at its own height. At the
  // spout a horizontal section is neither a circle nor an ellipse.
  function fit(pos){
    const d=Math.hypot(pos.x,pos.z);
    if(d<.128)return;
    let lo=0,hi=pi,bound=0;
    for(let j=0;j<13;j++){
      const a=(lo+hi)/2;
      const t=Math.min(1,(pos.y-.047)/(wall(a,1)[1]-.047));
      const [x,,z]=wall(a,t);
      if(x*pos.z<Math.abs(pos.x)*z)lo=a;else hi=a;
      bound=Math.hypot(x,z)-.015;
    }
    if(d>bound){
      pos.x*=bound/d;pos.z*=bound/d;
    }
  }
  function coal(x,y,z,r){
    const g=new THREE.DodecahedronGeometry(1,0);
    const pos=g.attributes.position;
    const vertices=new Map(),col=[];
    const base=new THREE.Color().setHSL(.56+random()*.084,.09+random()*.115,.104+random()*.134,THREE.SRGBColorSpace);
    const scale=new THREE.Vector3(r*(.89+random()*.4),r*(.62+random()*.4),r);
    const rot=new THREE.Euler(-.42+random()*.42,random()*pi,random()*.7-.35);
    const center=new THREE.Vector3(x,y,z);
    let face=.8;
    for(let i=0;i<pos.count;i++){
      const p=new THREE.Vector3().fromBufferAttribute(pos,i);
      const key=p.toArray().join(',');
      if(!vertices.has(key)){
        p.x+=.52*p.y+.15*(random()-.5);
        p.y+=.24*(random()-.5);p.z+=.27*(random()-.5);
        p.multiply(scale).applyEuler(rot).add(center);
        fit(p);
        vertices.set(key,p);
      }
      const q=vertices.get(key);
      pos.setXYZ(i,q.x,q.y,q.z);
      if(i%3===0)face=.68+random()*.73;
      col.push(base.r*face,base.g*face,base.b*face);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
    mesh(g,anthracite);
  }
  for(let j=0;j<6;j++) {
    const count=[3,5,5,5,4,3][j];
    for(let i=0;i<count;i++){
      const x=(i-(count-1)*.5)*.059+.014*(random()-.5);
      const z=-.116+j*.06+.022*(random()-.5);
      const dome=Math.max(0,1-22*(x*x+z*z));
      const y=.238+z*.395+dome*.033+.019*(random()-.5);
      coal(x,y,z,.035+.014*random());
    }
  }
  for(let i=0;i<9;i++){
    const a=i*pi*.77,r=.036+i*.009,x=r*Math.cos(a),z=r*Math.sin(a);
    coal(x,.313+z*.4-r*.17,z,.029+random()*.015);
  }
  return hod;
}
