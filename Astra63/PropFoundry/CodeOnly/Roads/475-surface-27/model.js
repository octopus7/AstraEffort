import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.48,1.36,1];

// Four-metre open drain. Repeat along X, ends at +/- 2 m, bed at y=0.
// Copings at .58 m, 0.84 m clear opening. The side inlet faces +Z.
export function createProp(){
  const root=new THREE.Group(),registry=new Map(),pi=Math.PI;
  root.name='Open drain with flanged side inlet';
  const V=(...args)=>new THREE.Vector3(...args);
  let seed=140853;
  const rand=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  function finish(name,palette,roughness=.84,metalness=0){
    const m=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness});
    registry.set(m,{parts:[],palette:palette.split(' ')});return m;
  }
  const basalt=finish('Split basalt foundation','676d6c 686e69 666962 5e6668');
  const grout=finish('Silt in mortar beds','686054 5e574b');
  const tile=finish('Rubbed red clay lining','a25337 974a34 a55336 aa6448 b56247 954d37');
  const damp=finish('Tide mark on clinker','785141 764633 855339 865039');
  const kerb=finish('Pale sandstone coping','c7b18b bca785 c3aa85 b5a180 c2ac8d');
  const lintel=finish('Bluestone lintels','889087 939789 888b81 869088');
  const tar=finish('Blackened pipe bore','1b2b2b',.77);
  const teal=finish('Painted iron elbow','355857 2e5353 32514f',.5,.48);
  const wear=finish('Verdigris on socket rim','597e74 61897e',.48,.45);
  const ochre=finish('Rust under joints','945532 83472b 9b5e36',.72,.24);
  const gold=finish('Weathered bronze bolts','c59044 bc8943 d09b52',.46,.65);
  const flow=finish('Green canal water','377370',.28,.18);
  const jet=finish('Water over the lip','73ada1',.23,.12);
  const skim=finish('Surface eddies','8bb6a9 76aa9e 78a89b',.32,.1);
  const bubbles=finish('Aerated water','bedacd b1d7ca d6e6d9',.34,.06);
  const moss=finish('Wet joint moss','536235 65703e 637134 59633d');
  const blades=finish('Stonecrop and sedge','748844 81933f 566c34 9a9c48 677b37');
  const leaves=finish('Floating poplar leaves','c68b38 c69545 a36e32');

  function add(g,m,x=0,y=0,z=0,q=null,k=1) {
    if(g.index)g=g.toNonIndexed();
    if(q)g.applyQuaternion(q);
    g.translate(x,y,z);g.deleteAttribute('uv');
    const b=registry.get(m),color=new THREE.Color('#'+b.palette[Math.floor(rand()*b.palette.length)]).multiplyScalar(k);
    if(!g.attributes.color){
      const c=new Float32Array(g.attributes.position.count*3);
      for(let i=0;i<c.length;i+=3)color.toArray(c,i);
      g.setAttribute('color',new THREE.BufferAttribute(c,3));
    }
    b.parts.push(g);
  }
  function rod(a,b,r,m,n=10,r2=r){
    const dir=V(...b).sub(V(...a)),mid=V(...a).addScaledVector(dir,.5);
    add(new THREE.CylinderGeometry(r2,r,dir.length(),n),m,...mid.toArray(),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
  }
  function panel(a,m,k=1) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();
    add(g,m,0,0,0,null,k);
  }
  // Each course is a mitred extrusion of its own (z,y) cross section.
  // Front-to-back wall batter is part of the stone, including the end caps.
  function stone(p,x,w,m,r=.008,k=1){
    const norms=p.map(([a,b],i)=>{
      const [c,d]=p[(i+1)%4],s=Math.hypot(c-a,d-b);return [(b-d)/s,(c-a)/s];
    });
    const data=[],pts=[];
    for(let i=0;i<4;i++){
      const [a,b]=norms[(i+3)%4],[c,d]=norms[i];
      const f=r/(1+a*c+b*d);
      const z=p[i][0]+(a+c)*f,y=p[i][1]+(b+d)*f;
      pts.push([[x+w/2,y,z],[x+w/2-r,y-r*b,z-r*a],[x+w/2-r,y-r*d,z-r*c],
                [x-w/2,y,z],[x-w/2+r,y-r*b,z-r*a],[x-w/2+r,y-r*d,z-r*c]]);
    }
    const tri=(a,b,c)=>data.push(...a,...b,...c);
    const q=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
    for(let i=0;i<4;i++){
      const [a,b,c,d,e,f]=pts[i],[A,B,C,D,E,F]=pts[(i+1)%4];
      tri(a,c,b);tri(d,e,f);q(b,c,f,e);q(c,B,E,f);q(a,A,B,c);q(f,E,D,d);
    }
    q(pts[3][0],pts[2][0],pts[1][0],pts[0][0]);
    q(pts[0][3],pts[1][3],pts[2][3],pts[3][3]);
    panel(data,m,k);
  }
  function box(x,y,z,w,h,l,m,r=.009,k=1){
    const a=z-l/2,b=z+l/2,u=y-h/2,v=y+h/2;
    stone([[a,u],[b,u],[b,v],[a,v]],x,w,m,r,k);
  }
  function wedge(s,x,w,u,v,a,b,outer,m,r=.007,k=1) {
    const p=[[s*a,u],[s*outer,u],[s*outer,v],[s*b,v]];
    if(s===-1)p.reverse();
    stone(p,x,w,m,r,k);
  }
  box(0,.04,0,4,.08,1.644,basalt,.006);
  for (const s of [-1,1]) {
    wedge(s,0,3.962,.07,.47,.258,.48,.761,grout);
    for(let i=0;i<8;i++){
      const x=.5*i-1.75;
      wedge(s,x,.5,.052,.18,.22,.291,.82,basalt,.01);
      if(!(s===-1&&(i===2||i===3)))box(x,.523,s*.634,.5,.114,.428,kerb,.014);
    }
    for(let j=0;j<3;j++) {
      let a=-2;
      while(a<1.995) {
        const d=Math.min(2-a,a===-2&&j%2?.2:.4);
        const y=.178+.097*j;
        const left=a===-2?0:.003,right=a+d>1.999?0:.003;
        wedge(s,a+(d+left-right)/2,d-left-right,y,y+.092,.29+.053*j,.34+.053*j,.79,j===0?damp:tile,.006,j===1?.92:1);
        a+=d;
      }
    }
    box(0,.459,s*.624,4,.032,.344,lintel,.005);
    // Occasional drowned seams and algal stains.
    for(let i=0;i<11;i++){
      const x=-1.82+i*.354;
      if(rand()<.64)wedge(s,x,.079+.22*rand(),.15,.185+rand()*.014,.265,.291,.303,moss,.003,.74);
    }
  }
  // A single raised inlet interrupts two coping stones on the back bank.
  const X=-.5,Y=.496;
  box(X,.594,-.61,.966,.294,.402,grout);
  for(const s of [-1,1]){
    box(X+s*.422,.536,-.62,.147,.137,.454,tile,.008);
    box(X+s*.422,.674,-.62,.147,.128,.454,tile,.009);
    box(X+s*.423,.755,-.62,.16,.055,.466,lintel,.009);
  }
  box(X,.557,-.615,.704,.418,.473,lintel,.015);
  box(X,.801,-.616,1.063,.092,.516,kerb,.014);
  box(X,.859,-.609,.874,.045,.455,kerb,.01);
  // Flange rings run round a hollow socket. The flared mouth projects
  // far enough into the channel for the outflow to clear the sloped wall.
  function tube(profile,m,n=40) {
    const path=profile.concat([profile[0]]).map(([r,z])=>new THREE.Vector2(r,z));
    add(new THREE.LatheGeometry(path,n).rotateX(pi/2),m,X,Y,0);
  }
  tube([[.098,-.409],[.211,-.409],[.211,-.371],[.197,-.352],[.098,-.352]],ochre);
  tube([[.098,-.383],[.2,-.383],[.2,-.339],[.192,-.33],[.098,-.33]],teal);
  tube([[.098,-.342],[.149,-.342],[.149,-.315],[.125,-.288],[.125,-.161],[.098,-.161]],teal);
  tube([[.102,-.224],[.134,-.224],[.136,-.199],[.124,-.19],[.102,-.19]],ochre);
  tube([[.098,-.197],[.145,-.197],[.145,-.153],[.139,-.144],[.098,-.144]],wear);
  tube([[.096,-.334],[.101,-.334],[.101,-.144],[.096,-.144]],tar);
  rod([X,Y,-.385],[X,Y,-.322],.098,tar,40);
  for(let i=0;i<10;i++){
    const t=2*pi*i/10,x=X+.172*Math.cos(t),y=Y+.172*Math.sin(t);
    rod([x,y,-.343],[x,y,-.322],.021,wear,10);
    rod([x,y,-.327],[x,y,-.302],.016,gold,6);
  }
  // Barrel terminus on the opposite face.
  rod([X,Y,-.886],[X,Y,-.832],.174,teal,32);
  rod([X,Y,-.888],[X,Y,-.881],.114,tar,32);
  for(let i=0;i<8;i++){
    const t=i*pi/4,x=X+.146*Math.cos(t),y=Y+.146*Math.sin(t);
    rod([x,y,-.897],[x,y,-.883],.014,ochre,6);
  }

  // A continuous, periodically rippled water surface, shaded along the banks.
  const level=(x,z)=>.164+.004*Math.sin(5*pi*x+8*z)+.003*Math.sin(3*pi*x-27*z);
  box(0,.116,0,4,.076,.553,flow,.003,.74);
  const water=new THREE.PlaneGeometry(4,.586,80,12);
  water.rotateX(-pi/2);
  const pos=water.attributes.position,col=[];
  for(let i=0;i<pos.count;i++) {
    const x=pos.getX(i),z=pos.getZ(i),h=level(x,z);
    const splashes=Math.exp(-18*((x-X)**2+(z-.061)**2));
    pos.setY(i,h);
    const c=new THREE.Color(0x387a73).multiplyScalar(1.04-4.7*z*z+splashes*.59+(h-.164)*12);
    col.push(...c.toArray());
  }
  water.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  water.computeVertexNormals();add(water,flow);
  for(const s of [-1,1]) {
    const x=2*s,data=[];
    for(let i=0;i<12;i++){
      const a=(i/12-.5)*.586,b=((i+1)/12-.5)*.586;
      const u=[x,.136,a],v=[x,level(x,a),a],w=[x,level(x,b),b],l=[x,.136,b];
      if(s===1)data.push(...u,...v,...w,...u,...w,...l);
      else data.push(...u,...w,...v,...u,...l,...w);
    }
    panel(data,flow);
  }
  // A parabolic sheet connects the lower interior of the pipe to the eddy.
  const current=(t,a)=>{
    const r=.074-.024*t, h=.052-.018*t;
    const y=.444-.303*t*t, z=-.176+.263*t;
    const slope=Math.atan2(.606*t,.263);
    return [X+r*Math.cos(a),y+h*Math.sin(a)*Math.cos(slope),z+h*Math.sin(a)*Math.sin(slope)];
  };
  const stream=[],colors=[],indices=[];
  for(let i=0;i<=15;i++){
    for(let j=0;j<16;j++){
      const t=i/15,a=pi*j/8,id=i*16+j,next=i*16+(j+1)%16;
      stream.push(...current(t,a));
      const color=new THREE.Color([2,5,10].includes(j)?0xb4d9cc:0x65a99e).multiplyScalar(.63+.46*t);
      colors.push(...color.toArray());
      if(i<15)indices.push(id,next,next+16,id,next+16,id+16);
    }
  }
  const cascade=new THREE.BufferGeometry();
  cascade.setAttribute('position',new THREE.Float32BufferAttribute(stream,3));
  cascade.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  cascade.setIndex(indices);cascade.computeVertexNormals();add(cascade,jet);
  for(let i=0;i<23;i++){
    const a=rand()*pi*2,r=.035+rand()*.078;
    const g=new THREE.IcosahedronGeometry(.019+rand()*.018,0).scale(1,.5,.77);
    add(g,bubbles,X+Math.cos(a)*r,.172+rand()*.014,.073+Math.sin(a)*r*.75);
  }
  for(let i=0;i<6;i++){
    const start=i*1.06,r=.137+.062*(i%3);
    const at=t=>[X+1.24*r*Math.cos(t),.173,.065+r*.58*Math.sin(t)];
    for(let j=0;j<7;j++)rod(at(start+.105*j),at(start+.105*(j+1)),.005,bubbles,5);
  }
  for(let i=0;i<42;i++){
    const x=rand()*3.71-1.855,z=rand()*.47-.235,w=.027+rand()*.102;
    rod([x-w,level(x-w,z)+.001,z],[x+w,level(x+w,z)+.001,z+.008],.003+rand()*.003,skim,5,.001);
  }
  for(const [x,z] of [[.88,.144],[.747,.183],[-1.65,-.122],[1.457,-.175]]){
    const q=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),rand()*pi);
    add(new THREE.OctahedronGeometry(1).scale(.061,.006,.028),leaves,x,level(x,z)+.003,z,q);
  }
  // Small clumps in the coping joints, away from the cut faces.
  for(const [x,y,z,count] of [[-1.48,.573,.507,9],[.491,.571,.464,12],[.518,.572,.78,6],[1.49,.575,-.527,9],[1.02,.559,-.75,7],[-1.039,.575,-.438,14],[.036,.566,-.667,13],[-1.93,.183,-.282,5],[1.314,.182,.287,6]]){
    for(let j=0;j<count;j++) {
      const h=.054+rand()*.119,a=rand()*2*pi,f=.18+rand()*.89;
      const p=V(x+rand()*.046-.023,y-.009,z+rand()*.076-.038);
      const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(f,a,0,'YXZ'));
      const tip=p.clone().add(V(0,.32*h,0).applyQuaternion(q));
      add(new THREE.OctahedronGeometry(1).scale(.014+rand()*.008,h*.69,.009),j%3===0?moss:blades,...tip.toArray(),q);
    }
  }
  for(const [m,b] of registry){
    const mesh=new THREE.Mesh(mergeGeometries(b.parts),m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
