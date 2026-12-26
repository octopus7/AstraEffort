import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 놋쇠 주전자. Axis of the hearth ring is the origin. Modelled in centimetres.
export const view=[.185,.403,1];
const {PI,cos,sin,sqrt,abs,pow}=Math,TAU=2*PI;
const C=hex=>new THREE.Color(hex);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const mix=(a,b,t)=>a+(b-a)*t;

function patina() {
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=256;
  const ctx=canvas.getContext('2d');
  let n=57412;
  const rnd=()=>(n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296;
  ctx.fillStyle='#f9f1de';ctx.fillRect(0,0,1024,256);
  // Soft overlapping hammer marks and fine horizontal burnishing lines.
  for(let i=0;i<950;i++){
    const x=1024*rnd(),y=256*rnd(),r=rnd()*11+5;
    const fade=ctx.createRadialGradient(x,y,.7,x,y,r);
    fade.addColorStop(0,'rgba(136,96,53,.064)');
    fade.addColorStop(.62,'rgba(194,143,66,.043)');
    fade.addColorStop(.76,'rgba(255,255,250,.44)');
    fade.addColorStop(1,'rgba(255,246,218,0)');
    ctx.fillStyle=fade;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  for(let i=0;i<530;i++){
    const x=rnd()*1024,y=256*rnd(),length=3+36*rnd();
    ctx.strokeStyle=rnd()<.53?'rgba(255,255,255,.38)':'rgba(111,75,27,.12)';
    ctx.lineWidth=.22+rnd()*.73;
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.quadraticCurveTo(x+length*.47,y+.21,x+length,y-.44*(rnd()-.32));ctx.stroke();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.name='Burnished hand beaten brass';
  map.wrapS=THREE.RepeatWrapping;
  return map;
}

function surface(mat,n,rows,sample) {
  const xyz=[],rgb=[],uv=[],indices=[];
  for(let j=0;j<rows.length;j++){
    for(let i=0;i<=n;i++) {
      const a=TAU*i/n;
      const [p,tint]=sample(a,rows[j],j);
      xyz.push(...p.toArray());rgb.push(tint.r,tint.g,tint.b);uv.push(i/n,j/(rows.length-1));
      if(i===n||j===rows.length-1)continue;
      const k=j*(n+1)+i,l=k+n+1;
      indices.push(k,k+1,l,l,k+1,l+1);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  const norm=geo.attributes.normal;
  for(let j=0;j<rows.length;j++){
    const a=j*(n+1),b=a+n;
    const q=V(0,0,0).fromBufferAttribute(norm,a).add(V(0,0,0).fromBufferAttribute(norm,b)).normalize();
    norm.setXYZ(a,q.x,q.y,q.z);norm.setXYZ(b,q.x,q.y,q.z);
  }
  mat.parts.push(geo);
  return geo;
}

const profile=[
  [.12,.008,0x613923],[.12,5.58,0x583520],[.18,5.79,0x855536],[.19,7.19,0x5f3d2c],
  [.025,7.64,0x704632],[0,8.13,0x62483b],[.085,8.42,0xa96936],
  [.32,8.61,0x49342e],[.56,8.56,0x543729],[.78,8.65,0x76502e],[.93,9.23,0x79512f],
  [1.38,10.22,0x90542b],[2.05,11.18,0xa95f27],[2.94,12.01,0xcb7a2d],
  [4.13,12.69,0xe79837],[5.43,13.03,0xf3a83d],[7.37,13.25,0xf0af46],
  [9.28,13.24,0xe5a23f],[10.67,13.06,0xe3a33e],[11.84,12.75,0xe7ab49],
  [12.58,12.44,0xeaaa49],[12.77,12.35,0xfac666],[12.94,12.34,0xb0762f],
  [13.03,12.25,0xb88438],[13.24,12.16,0xf6bf59],[14.16,11.58,0xe4a448],
  [15.03,10.76,0xc08a39],[15.7,9.83,0xc78a33],[16.27,8.73,0xe7a84b],
  [16.45,8.18,0x965425],[16.52,7.92,0x744423],[16.52,.009,0x4d2b1b]
];
function radius(y) {
  for(let i=10;i<profile.length;i++){
    const [h,r]=profile[i],[last,previous]=profile[i-1];
    if(h>=y)return mix(previous,r,(y-last)/(h-last));
  }
  return 7.92;
}

export function createProp() {
  const root=new THREE.Group();
  root.name='놋쇠 주전자';
  const batches=[];
  function material(name,metalness,roughness,map=null) {
    const mat={name,parts:[],metalness,roughness,map};
    batches.push(mat);return mat;
  }
  const brass=material('Hammered yellow brass',.64,.31,patina());
  const rim=material('Polished rolled brass lips',.71,.248);
  const black=material('Forged and blackened iron',.44,.43);
  const wood=material('Oiled walnut handle and knob',.08,.41);
  const dark=material('Darkened internal surfaces',.16,.78);
  const baseGold=0xe6aa4c,lightGold=0xffda78,shadow=0x8e5424,deep=0x54331d;

  function turned(mat,points,n=40,shade=null){
    return surface(mat,n,points,(a,[y,r,tint],j)=>{
      const col=C(tint);
      if(shade) col.multiplyScalar(shade(a,j));
      return [V(r*sin(a),y,r*cos(a)),col];
    });
  }
  function stud(p,axis,r,mat=rim,base=baseGold) {
    const g=turned(mat,[[-.25*r,.94*r,shadow],[0,r,base],[.28*r,.83*r,base],
      [.48*r,.51*r,lightGold],[.54*r,.006,base]],12);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),axis.normalize()));
    g.translate(p.x,p.y,p.z);
  }

  const body=surface(brass,64,profile,(a,[y,r,tint],j)=>{
    const lip=(j>10&&j<29);
    const beaten=lip?.026*sin(a*13+j*2.35)*cos(a*7-j*.97)+.017*sin(4*a+.57*j):0;
    const color=C(tint).multiplyScalar(.96+.045*sin(a*3+.03*y)+.025*cos(9*a-y*.22));
    if(y<3)color.multiplyScalar(.89+.085*sin(5*a)*sin(3*a+y));
    return [V((r+beaten)*sin(a),y,(r+beaten)*cos(a)),color];
  });
  for(let i=0;i<body.attributes.uv.count;i++){
    body.attributes.uv.setY(i,.038+body.attributes.position.getY(i)*.055);
  }
  // Lower rolled seam with a dark heat stain above the kettle's hearth ring.
  turned(rim,[[2.68,11.69,deep],[2.77,12.06,shadow],[2.99,12.25,0xae702e],
    [3.12,12.27,0xe1a14c],[3.32,12.14,shadow]],64);
  turned(rim,[[12.67,12.26,shadow],[12.79,12.45,baseGold],[12.915,12.46,lightGold],
    [13,12.39,baseGold],[13.1,12.13,shadow]],56);

  // Rolled mouth, shadow gap, stepped lid and small steam vents.
  turned(rim,[[16.22,8.53,shadow],[16.32,8.48,0xd69235],[16.51,8.45,shadow],
    [16.57,8.7,baseGold],[16.79,8.81,lightGold],[16.96,8.78,lightGold],
    [17.09,8.58,baseGold],[17.08,8,deep],[17.04,7.7,deep],[17.04,.01,deep]],52);
  turned(brass,[[16.79,7.82,deep],[17.23,7.98,0x86491e],[17.36,8.22,baseGold],
    [17.53,8.33,lightGold],[17.75,8.21,baseGold],[17.88,7.92,0xefb552],
    [17.92,7.48,0xd59032],[17.91,7.34,shadow],[17.99,7.23,baseGold],
    [18.43,6.6,0xf2b04d],[18.87,5.59,0xf1b75d],[19.21,4.07,0xe6ac4f],
    [19.39,2.67,0xc38335],[19.43,1.4,shadow],[19.43,.01,shadow]],52);
  for(const a of [.87,1.11,1.35]){
    const q=V(5.59*sin(a),18.872,5.59*cos(a));
    const hole=turned(dark,[[0,.255,0xb47b36],[.043,.224,0x523021],[.049,.174,0x271a16],[.05,.004,0x201411]],14);
    hole.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),V(.29*sin(a),1,.29*cos(a)).normalize()));
    hole.translate(q.x,q.y,q.z);
  }
  turned(rim,[[19.28,2.43,deep],[19.48,2.54,shadow],[19.61,2.45,lightGold],[19.71,1.72,baseGold],
    [19.9,1.36,shadow],[20.14,1.41,baseGold],[20.21,1.65,lightGold],[20.34,1.46,shadow]],32);
  const grain=(a,j)=>.84+.116*sin(9*a+.38*j)+.15*sin(4*a-.22*j)+.09*cos(15*a+.47*j);
  turned(wood,[[20.21,1.34,0x492119],[20.36,1.49,0x70321d],[20.77,1.61,0x7e381d],
    [21.11,2.09,0x773117],[21.45,2.36,0x954721],[21.91,2.34,0xa75827],
    [22.27,2.12,0x9c4b21],[22.46,1.78,0x813918],[22.57,1.21,0x713119],
    [22.62,.01,0x5c2515]],36,grain);
  stud(V(0,22.61,0),V(0,1,0),.53);

  // The spout is swept in a radial plane. Inner rings curl back under the lip.
  const out=V(-.855,0,.519).normalize(),side=V(out.z,0,-out.x);
  function polar(x,y,z) {return out.clone().multiplyScalar(x).addScaledVector(side,z).add(V(0,y,0));}
  const neck=[
    [10.7,6.98,3.83,.17,shadow],[12.84,7.49,3.95,.255,0x9c6328],[13.68,7.78,3.81,.34,0xdb9338],
    [14.83,8.34,3.4,.53,0xd8933d],[15.76,9.1,2.97,.794,baseGold],
    [16.59,10.16,2.56,1,0xf1b753],[17.3,11.73,2.08,1.21,0xdca245],
    [17.92,13.76,1.77,1.296,0xe8b550],[18.54,15.93,1.59,1.249,0xeaaa42],
    [19.12,17.35,1.53,1.075,baseGold],[19.94,18.59,1.53,.876,baseGold],
    [20.87,19.52,1.65,.717,baseGold],[21.83,20.23,1.87,.614,0xecaf53],
    [22.63,20.75,2.18,.589,baseGold],[22.95,20.96,2.31,.589,0xffcf69],
    [23.23,21.15,2.34,.589,lightGold],[23.38,21.25,2.22,.589,lightGold],
    [23.4,21.265,2.03,.589,0xf4c25f],[23.24,21.16,1.87,.589,0xb07832]
  ];
  function spout(a,[x,y,r,tilt,col],j) {
    const B=r*cos(a),beak=Math.max(0,Math.min(1,(x-19)/3.9));
    const tip=beak*pow(.5-.5*cos(a),3);
    const p=polar(x-B*sin(tilt)+.62*tip,y+B*cos(tilt)+.32*tip,-r*sin(a)*(1-.13*beak));
    return [p,C(col).multiplyScalar(.925+.11*cos(a)-.058*cos(3*a+.24*j))];
  }
  surface(dark,40,[neck.at(-1),[22.81,20.86,1.72,.59,0x825024],
    [21.83,20.23,1.48,.614,0x40251a],[20.85,19.52,1.28,.717,0x291b16],
    [19.94,18.59,1.16,.876,0x181411],[19.12,17.35,.01,1.075,0x161210]],spout);
  const flange=[[4.9,-.08,deep],[4.83,.12,shadow],[4.65,.28,lightGold],[4.39,.31,baseGold],
    [4.16,.245,0xb87934],[4.01,.38,shadow],[3.91,.565,0xd99d46],[3.73,.62,0xb37228]];
  function collar(a,[r,lift,col]){
    const h=7.62+1.03*r*cos(a),w=-r*sin(a);
    return [polar(sqrt(radius(h)**2-w*w)+lift,h,w),C(col)];
  }
  surface(rim,40,flange,collar);
  // Smooth the bell of the spout into a socket cut to the bowl's curvature.
  surface(brass,40,[0,.16,.43,.73,...neck.slice(5)],(a,row,j)=>{
    if(j>3)return spout(a,row,j);
    const [p]=collar(a,flange.at(-1)), [end]=spout(a,neck[5],5);
    const inset=sin(PI*row),point=p.lerp(end,row);
    point.y-=inset*(.46-.25*cos(a));
    point.addScaledVector(out,inset*(.18-.13*cos(a)));
    const tint=C(0x9f6023).lerp(C(baseGold),sqrt(row));
    return [point,tint.multiplyScalar(.98+.095*cos(a))];
  });
  for(let i=0;i<6;i++) {
    const a=i*PI/3+.29,p=collar(a,[4.4,.31,0])[0];
    stud(p,V(p.x,.066*(p.y-8),p.z),.29);
  }

  // The cheeks of the forged bail hang on solid turned pins just above the seam.
  for(const dir of [-1,1]){
    const rotate=g=>g.rotateZ(-dir*PI*.5).translate(0,14.82,0);
    const boss=[[1.83,2.17,14.39,-.12,0,deep],[1.8,2.12,14.39,.06,0,shadow],
      [1.68,2,14.39,.21,0,lightGold],[1.54,1.84,14.43,.26,0,baseGold],
      [1.4,1.61,14.59,.22,.37,0xcd8c34],[1.3,1.43,14.74,.22,.82,0xd99e48],
      [1.29,1.41,14.82,.25,1,lightGold],[1.14,1.26,14.82,.3,1,shadow],
      [.81,.82,14.82,.41,1,deep]];
    surface(rim,32,boss,(a,[ry,rz,h,d,k,tint])=>{
      const z=dir*rz*sin(a),y=h+ry*cos(a);
      const shell=sqrt(radius(y)**2-z*z);
      return [V(dir*(mix(shell,11.99,k)+d),y,z),C(tint)];
    });
    rotate(turned(black,[[12.16,1,0x261e1a],[12.24,1.39,0x3e3025],[12.45,1.47,0x6f5340],
      [12.92,1.48,0x4e3b2e],[13.12,1.38,0x2f2826],[13.2,1.2,0x342920],[13.2,.61,0x372d25]],24));
    rotate(turned(rim,[[13.13,.85,shadow],[13.32,.89,baseGold],[13.41,.76,lightGold],
      [13.47,.64,0xca8b33],[13.61,.43,0xe3ad53],[13.64,.006,lightGold]],20));
  }

  // The hand grip and ferrules follow the same elliptical sweep as the iron.
  function handle(a,[t,r,col],j,forged=false) {
    const x=12.62*sin(t),y=14.82+15.77*cos(t);
    const normal=V(15.77*sin(t),12.62*cos(t),0).normalize();
    const curve=b=>forged?Math.sign(b)*pow(abs(b),.48):b;
    const width=forged?.35:r;
    const z=forged?.96:r;
    const point=V(x,y,z*curve(sin(a))).addScaledVector(normal,width*curve(cos(a)));
    point.z-=(point.y-14.82)*.102;
    return [point,C(col).multiplyScalar(forged?.91+.1*cos(a):1)];
  }
  const arc=Array.from({length:41},(_,i)=>[(i/40-.5)*PI,1,0x4e3b32]);
  surface(black,16,arc,(a,row,j)=>handle(a,row,j,true));
  const halfGrip=[[0,1.59,0x984220],[.086,1.58,0x8f411b],[.165,1.53,0xa95829],
    [.219,1.48,0x8e3919],[.29,1.38,0x8c3819],[.346,1.33,0x7d3114],
    [.373,1.33,0x924621],[.376,1.28,0x552211],[.389,1.26,0x6d331b],
    [.396,1.35,0xb76a3b],[.43,1.41,0xab5124],[.46,1.43,0x713018],
    [.47,1.32,0x602211],[.525,1.25,0x502011]];
  const grip=halfGrip.slice(1).reverse().map(([t,r,col])=>[-t,r,col]).concat(halfGrip);
  surface(wood,32,grip,(a,row,j)=>{
    const [p,tint]=handle(a,row,j);
    return [p,tint.multiplyScalar(grain(a,j*.44))];
  });
  for(const sign of [-1,1]) {
    const cuff=[[.468,1.24,shadow],[.473,1.44,lightGold],[.49,1.49,baseGold],[.505,1.43,baseGold],
      [.529,1.34,0xc27e33],[.571,1.26,0xd5943a],[.59,1.31,lightGold],
      [.605,1.26,baseGold],[.615,1.13,shadow],[.615,.32,deep]];
    const data=cuff.map(([t,r,col])=>[sign*t,r,col]);
    surface(rim,24,sign<0?data.reverse():data,handle);
  }
  for(const {parts,...params} of batches) {
    const mat=new THREE.MeshStandardMaterial({...params,vertexColors:true});
    const geo=mergeGeometries(parts,false);
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=mat.name;
    root.add(mesh);
    for(const g of parts)g.dispose();
  }
  root.scale.setScalar(.01);
  return root;
}
