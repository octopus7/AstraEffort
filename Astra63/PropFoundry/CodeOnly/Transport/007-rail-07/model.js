import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 15 m clear pit, 16.4 m overall. Set coping at grade (y=0) over a 1.47 m recess.
// Bridge track and approach seats at both ends run on X, heads at y=.20.
// 65 mm rail head, 1.435 m between inside faces. Cardinal and diagonal exits.
export const view = [.68,1.26,1];
export function createProp() {
  const root = new THREE.Group();
  const parts = new Map();
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const pi = Math.PI, tau = 2*pi;
  function finish() {
    for (const [material, shapes] of parts) {
      const mesh = new THREE.Mesh(mergeGeometries(shapes), material);
      mesh.name = material.name;
      root.add(mesh);
    }
    return root;
  }
  function paint(name, color, roughness=.72, metalness=0) {
    const m = new THREE.MeshStandardMaterial({ color, metalness, roughness });
    m.name = name;
    return m;
  }
  function place(g, m, x=0, y=0, z=0, rotation=null) {
    if (rotation) g.applyQuaternion(rotation);
    g.translate(x,y,z);
    if (!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function box(m,x,y,z,w,h,d,r=0,angle=0) {
    const g = r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    if (angle) g.rotateY(angle);
    place(g,m,x,y,z);
  }
  function post(m,x,y,z,r,h,n=12) {
    place(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
  }
  function rod(m,a,b,r,n=8) {
    const d=V(...b).sub(V(...a)), mid=V(...a).addScaledVector(d,.5);
    const g=new THREE.CylinderGeometry(r,r,d.length(),n);
    place(g,m,mid.x,mid.y,mid.z,new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
  }
  function beam(m,a,b,h,d,r=0) {
    const dir=V(...b).sub(V(...a)), mid=V(...a).addScaledVector(dir,.5);
    const g=r ? new RoundedBoxGeometry(dir.length(),h,d,1,r) : new THREE.BoxGeometry(dir.length(),h,d);
    place(g,m,mid.x,mid.y,mid.z,new THREE.Quaternion().setFromUnitVectors(V(1,0,0),dir.normalize()));
  }
  function facet(m,vertices) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    const uv=[];
    for(let i=0;i<vertices.length;i+=3) uv.push(vertices[i]+vertices[i+1]*.35,vertices[i+2]+vertices[i+1]*.5);
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    place(g,m);
  }
  root.name='Locomotive turntable';
  const masonry=paint('Lime and coal dust',0x65594e);
  const bricks=[0x985640,0xa06148,0x8b4b38,0xb16849,0x865341].map((c,i)=>paint('Kiln brick '+(i+1),c,.86));
  const stone=[0xbda789,0xcab89d,0xb29981,0xd2bfa5].map((c,i)=>paint('Sandstone coping '+(i+1),c,.85));
  const grout=paint('Pitch joints',0x3c4241);
  const bed=[0x797772,0x847f76,0x787571,0x81796e].map((c,i)=>paint('Weathered well flagging '+(i+1),c,.88));
  const steel=paint('Rail polish',0xb9bdba,.30,.68);
  const iron=paint('Forged iron',0x424d53,.5,.6);
  const rust=paint('Oxidised rail web',0x83472d,.65,.32);
  const teal=paint('Bridge green enamel',0x246261,.42,.32);
  const petrol=paint('Recessed plate paint',0x20494c,.57,.28);
  const edges=paint('Weathered edge paint',0x45817a,.46,.26);
  const bolts=paint('Blued fasteners',0x7d9391,.41,.56);
  const brass=paint('Machine bronze',0xc89446,.32,.58);
  const buff=paint('Ivory rail lacquer',0xecd8aa,.49,.14);
  const red=paint('Signal red',0xb53726,.43,.26);
  const roof=paint('Red iron oxide roof',0x9e402b,.54,.3);
  const glass=paint('Smoked cab glazing',0x365e70,.2,.43);
  const wood=[0xaa7142,0x956139,0xbb8552,0xb57944,0x995f36].map((c,i)=>paint('Seasoned oak '+(i+1),c));
  const ties=paint('Tarred pitch pine',0x563b30,.85);

  // Sweep a counterclockwise radial section. Cut the joints into the stonework.
  function arc(m,profile,start=0,end=tau,count=96){
    const p=(i,t)=>[profile[i][0]*Math.cos(t),profile[i][1],profile[i][0]*Math.sin(t)];
    const f=[];
    for(let s=0;s<count;s++){
      const a=start+(end-start)*s/count, b=start+(end-start)*(s+1)/count;
      for(let i=0;i<profile.length;i++){
        const j=(i+1)%profile.length;
        f.push(...p(i,a),...p(j,a),...p(j,b),...p(i,a),...p(j,b),...p(i,b));
      }
    }
    if(end-start<tau-.00001) for(let i=2;i<profile.length;i++){
      f.push(...p(0,start),...p(i,start),...p(i-1,start),...p(0,end),...p(i-1,end),...p(i,end));
    }
    facet(m,f);
  }
  const ring=(m,r,R,y,Y,start,end,n)=>arc(m,[[r,y],[R,y],[R,Y],[r,Y]],start,end,n);
  function radial(m,r,y,t,l,h,w){
    box(m,r*Math.cos(t),y,r*Math.sin(t),l,h,w,0,-t);
  }
  post(grout,0,-1.4,0,8.12,.14,128);
  for(let j=0;j<2;j++) for(let i=0;i<32;i++){
    const t=(i+j*.5)*tau/32;
    ring(bed[(i*7+Math.floor(i/3)+j)%4],j?4.55:1.22,j?7.56:4.528,-1.34,-1.303,t+.0016,t+tau/32-.0016,3);
  }
  ring(masonry,7.555,8.106,-1.365,-.066);
  for(let j=0;j<4;j++) for(let i=0;i<64;i++){
    const t=(i+(j%2)*.5)*tau/64, y=-1.31+.268*j;
    ring(bricks[(13*i+i*i*3+Math.floor(i/5)+j)%5],7.51,8.134,y,y+.249,t+.0014,t+tau/64-.0014,1);
  }
  ring(masonry,7.55,8.115,-.25,-.028);
  for(let i=0;i<48;i++){
    const t=(i-.5)*tau/48;
    arc(stone[(i*3+Math.floor(i/4))%4],[[7.50,-.242],[8.2,-.242],[8.2,-.035],[8.165,0],[7.535,0],[7.5,-.035]],t+.0013,t+tau/48-.0013,2);
  }
  // Eight pairs of shoes for the roundhouse roads.
  for(let i=0;i<8;i++){
    const a=i*tau/8, c=Math.cos(a), s=Math.sin(a);
    const along=(m,x,y,z,l,h,w)=>box(m,x*c-z*s,y,x*s+z*c,l,h,w,0,-a);
    for(const side of [-1,1]){
      const z=.75*side;
      along(iron,7.82,.026,z,.62,.052,.31);
      along(rust,7.82,.074,z,.71,.055,.15);
      along(iron,7.82,.124,z,.71,.061,.046);
      along(steel,7.82,.177,z,.71,.046,.065);
      along(brass,7.585,.044,z+side*.105,.08,.062,.085);
      along(brass,8.015,.044,z+side*.105,.08,.062,.085);
    }
    along(iron,7.804,.007,0,.45,.035,.36);
    along(grout,7.764,.028,0,.25,.016,.16);
    along(buff,7.56,.007,0,.108,.024,.32);
  }
  // Circular running rail, inspection drains, and the central bearing.
  for(let i=0;i<72;i++) radial(ties,6.65,-1.25,i*tau/72,.82,.13,.18);
  ring(rust,6.55,6.75,-1.201,-1.145);
  ring(iron,6.61,6.69,-1.15,-1.027);
  ring(steel,6.595,6.705,-1.044,-.984);
  for(const s of [-1,1]){
    box(iron,0,-1.288,4.92*s,1.24,.046,.6);
    for(let i=-5;i<=5;i++) box(bolts,.102*i,-1.256,4.92*s,.044,.025,.566);
  }
  post(masonry,0,-1.18,0,1.31,.34,48);
  post(iron,0,-.96,0,1.08,.16,40);
  post(rust,0,-.81,0,.91,.2,36);
  post(brass,0,-.72,0,.93,.075,36);
  post(petrol,0,-.6,0,1.05,.18,36);
  for(let i=0;i<18;i++) post(bolts,Math.cos(i*tau/18),-.87,Math.sin(i*tau/18),.038,.079,6);

  // Cradle, wheel carriers and outboard axle boxes.
  for(const s of [-1,1]){
    const x=6.455*s;
    box(petrol,x,-.357,0,.75,.46,3.88,.045);
    for(const k of [-1,1]){
      const z=k*1.595;
      rod(iron,[x,-.626,z-.15],[x,-.626,z+.15],.358,20);
      rod(rust,[x,-.626,z+.141*k],[x,-.626,z+.194*k],.287,20);
      rod(steel,[x,-.626,z+.19*k],[x,-.626,z+.22*k],.126,12);
      box(teal,x,-.426,z+.239*k,.39,.65,.182,.057);
      rod(brass,[x,-.626,z+.33*k],[x,-.626,z+.38*k],.113,10);
    }
  }
  for(let i=-11;i<=11;i++) box(iron,i*.61,-.254,0,.18,.4,3.24);
  for(let i=-13;i<=13;i++){
    const x=i*.54;
    box(ties,x,-.049,0,.25,.17,4.09);
    for(const k of [-1,1]) box(iron,x,.049,.75*k,.21,.041,.29);
  }
  for(let i=-25;i<=25;i++){
    const x=i*.285;
    box(wood[(i+25)*3%5],x,.083,0,.278,.095,1.168);
    for(const k of [-1,1]) {
      box(wood[(i+28+k)%5],x,.078,1.117*k,.279,.109,.45);
      if(Math.abs(i)<25) box(wood[(i+25+2*k+5)%5],i*.291,.078,1.911*k,.284,.109,.61);
    }
  }
  for(const k of [-1,1]){
    const z=k*.75;
    box(rust,0,.076,z,14.89,.045,.151);
    box(iron,0,.126,z,14.89,.082,.046);
    box(steel,0,.178,z,14.89,.044,.065,.011);
    for(let i=-13;i<=13;i++) for(const s of [-1,1]) box(bolts,.54*i,.098,z+s*.106,.068,.068,.062);
  }

  // Tapered through-girder sides with separate flanges, web stiffeners and rivets.
  function web(m,outline,z,d){
    const shape=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)));
    const body=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});
    place(body,m,0,0,z-d/2);
  }
  const shoulder=x=>.574-Math.max(Math.abs(x)-3.64,0)*.083;
  for(const s of [-1,1]){
    const z=s*1.478;
    web(petrol,[[-7.28,-.381],[7.28,-.381],[7.28,.272],[3.64,.574],[-3.64,.574],[-7.28,.272]],z,.16);
    box(teal,0,-.4,z,14.56,.108,.28,.019);
    for(const x of [-7.28,-3.64,3.64]){
      const b=x===-3.64 ? 3.64 : x+3.64;
      beam(teal,[x,shoulder(x),z],[b,shoulder(b),z],.126,.291,.018);
      beam(edges,[x,shoulder(x)+.061,z],[b,shoulder(b)+.061,z],.029,.264);
    }
    for(let i=-8;i<=8;i++){
      const x=i*.9,y=shoulder(x);
      box(teal,x,(y+.111)*.5,z-.094*s,.097,y-.111,.058);
      box(teal,x,(y-.37)*.5,z+.06*s,.125,y+.366,.179);
      box(edges,x,(y-.37)*.5,z+.15*s,.144,y+.366,.03);
      for(const h of [-.257,y-.147,(y-.37)*.5])
        rod(bolts,[x,h,z+.163*s],[x,h,z+.197*s],.037,7);
      if(i<8){
        const a=i>=0 ? x : x+.9,b=i>=0 ? x+.9 : x;
        beam(teal,[a,-.331,z+.1*s],[b,shoulder(b)-.045,z+.1*s],.085,.055);
      }
    }
    // Oak inspection gallery with ivory tube guardrails.
    box(teal,0,.013,2.186*s,14.25,.181,.09);
    for(let i=-6;i<=6;i++){
      const x=i*1.18;
      beam(petrol,[x,-.357,1.582*s],[x,.009,2.162*s],.109,.093);
      if(s<0 && i>=3 && i<=4) continue;
      post(teal,x,.239,s*1.8,.091,.244,8);
      post(buff,x,.718,s*1.8,.037,1.015,8);
      post(brass,x,1.228,s*1.8,.051,.069,8);
    }
    for(const y of [.688,1.208]) for(const [a,b] of s>0?[[-7.08,7.08]]:[[-7.08,3.37],[5.259,7.08]])
      rod(buff,[a,y,2.149*s],[b,y,2.149*s],.035);
  }

  // Glazed operating shelter. Curved sheet-metal roof with rolled standing seams.
  const cx=4.28,cz=-2.385;
  box(petrol,cx,-.035,cz,2.211,.301,1.625,.043);
  for(const s of [-1,1]){
    const x=cx+s*.799;
    beam(teal,[x,-.379,-1.507],[x,-.089,-3.032],.198,.17);
  }
  box(teal,cx,.56,cz,1.889,.891,1.323,.038);
  box(petrol,cx,1.647,cz,1.767,1.269,1.189);
  box(glass,cx,1.659,cz,1.809,1.24,1.229,.018);
  for(const y of [.256,1.026,2.253]) box(buff,cx,y,cz,1.958,.093,1.401,.021);
  for(const s of [-1,1]){
    const z=cz+s*.647, x=cx+s*.931;
    for(let i=-1;i<=1;i++){
      box(petrol,cx+.589*i,.641,z+.021*s,.505,.535,.043);
      box(teal,cx+.589*i,.641,z+.047*s,.421,.441,.025);
    }
    for(let i=-3;i<=3;i++) box(edges,x+s*.012,.637,cz+i*.148,.042,.68,.042);
    for(let i=-1;i<=1;i++) box(buff,cx+i*.451,1.652,z,.055,1.209,.074);
    box(buff,x,1.647,cz,.073,1.2,.06);
    box(buff,cx,1.98,z,1.855,.054,.073);
    box(buff,x,1.98,cz,.073,.054,1.26);
    for(const k of [-1,1]) box(teal,x,1.251,cz+.62*k,.101,2.143,.111,.018);
  }
  box(petrol,cx,2.352,cz,2.108,.155,1.525,.04);
  const eave=z=>2.55-.209*z*z;
  for(let i=-4;i<4;i++){
    const a=i*.208,b=a+.208;
    const g=new THREE.BoxGeometry(2.22,.079,.219);
    g.rotateX(-Math.atan2(eave(b)-eave(a),.208));
    place(g,roof,cx,(eave(a)+eave(b))/2,cz+(a+b)/2);
    for(let j=-2;j<=2;j++) rod(j===-2||j===2?brass:rust,[cx+j*.548,eave(a)+.039,cz+a],[cx+j*.548,eave(b)+.039,cz+b],.023,6);
  }
  // Bridge locking mechanism and mechanical stop target.
  for(const s of [-1,1]){
    const x=s*5.993,z=s*1.857;
    box(iron,x,.357,z,.37,.45,.343,.059);
    post(teal,x,.864,z,.108,.769);
    post(brass,x,1.219,z,.131,.118);
    post(iron,x,1.534,z,.046,.589);
    rod(buff,[x,1.715,z-.055],[x,1.715,z+.055],.263,24);
    for(const t of [-1,1]) {
      rod(red,[x,1.715,z+.053*t],[x,1.715,z+.079*t],.224,24);
      box(buff,x,1.715,z+.082*t,.36,.069,.017);
    }
    post(brass,x,2.009,z,.056,.092);
  }
  return finish();
}
