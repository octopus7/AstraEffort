import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [-.46,.33,1];

export function createProp() {
  const gate=new THREE.Group();
  gate.name='Hand-wound crossing barrier with folding skirt';
  const PI=Math.PI, A=PI*26/180, H=1.194;
  const V=(...a)=>new THREE.Vector3(...a);
  const coat=(name,color,metalness=.37,roughness=.48,emissive=0)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,emissive});
  const frame=coat('Bottle green iron',0x23484b,.54),
    trim=coat('Sea green enamel',0x367071,.44),
    shadow=coat('Blackened iron',0x1c2a32,.62),
    blue=coat('Galvanised braces',0x5b737b,.64,.37),
    silver=coat('Worn steel',0x9da6a2,.77,.31),
    red=coat('Signal red lacquer',0xc43324,.23,.42),
    rust=coat('Dark red undercoat',0x892a22,.29,.53),
    ivory=coat('Cream weatherproof paint',0xf4e4bf,.12,.54),
    tan=coat('Worn timber',0xbd925f,.16,.65),
    oak=coat('Varnished oak',0x965125,.05,.44),
    brass=coat('Oil darkened gunmetal',0xac783e,.78,.39),
    gold=coat('Brass edges',0xe2b667,.73,.32),
    glass=coat('Ruby warning lamp',0xf32f17,.14,.19,0x8d0a00);
  function add(g,m,x,y,z) {
    const o=new THREE.Mesh(g,m);
    o.position.set(x,y,z);gate.add(o);return o;
  }
  function box(m,x,y,z,w,h,d,b=.01) {
    return add(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function rod(m,a,b,r,n=12,t=r) {
    const u=V(...b).sub(V(...a));
    const o=add(new THREE.CylinderGeometry(t,r,u.length(),n),m,...V(...a).addScaledVector(u,.5).toArray());
    o.quaternion.setFromUnitVectors(V(0,1,0),u.normalize());
    return o;
  }
  const pin=(m,x,y,z,r,d,n=16,t=r)=>rod(m,[x,y,z],[x,y,z+d],r,n,t);
  const col=(m,x,y,z,r,h,n=16,t=r)=>rod(m,[x,y,z],[x,y+h,z],r,n,t);
  const ring=(m,x,y,z,R,r,n=32)=>add(new THREE.TorusGeometry(R,r,7,n),m,x,y,z);
  function face(m,z,d,points,b=.005) {
    const s=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    const geo=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1});
    return add(geo,m,0,0,z);
  }
  // Local coordinates along and perpendicular to the raised gate.
  const point=(r,l=0)=>[r*Math.cos(A)-l*Math.sin(A),H+r*Math.sin(A)+l*Math.cos(A)];
  function beam(m,r,l,z,w,h,d,drop=0,b=.006) {
    const [x,y]=point(r,l);
    const a=box(m,x,y-drop,z,w,h,d,b);a.rotation.z=A;return a;
  }
  const stay=(m,r1,l1,r2,l2,z,w)=>rod(m,[...point(r1,l1),z],[...point(r2,l2),z],w);

  // Two stanchions leave a clear throat for the timber and tail weights.
  box(shadow,0,.049,0,.765,.098,.825,.024);
  box(frame,0,.115,0,.676,.075,.739,.015);
  box(trim,0,.167,0,.602,.058,.65,.013);
  box(frame,0,.29,0,.55,.218,.594,.017);
  box(trim,0,.395,0,.605,.062,.642,.015);
  for(const x of [-.305,.305])for(const z of [-.337,.337]) {
    col(blue,x,.148,z,.042,.016);
    col(brass,x,.164,z,.034,.034,6);
    col(shadow,x,.198,z,.019,.012);
  }
  for(const s of [-1,1]) {
    const z=.228*s;
    const pts=[[-.248,.417],[-.219,.493],[-.182,.538],[-.121,1.023],[-.173,1.101],
      [-.148,1.263],[-.091,1.312],[.091,1.312],[.148,1.263],[.173,1.101],[.121,1.023],
      [.182,.538],[.219,.493],[.248,.417]];
    face(frame,z-.066,.132,pts,.012);
    face(trim,z+s*.067-.011,.022,[[-.175,.464],[-.09,.995],[.09,.995],[.175,.464]],.006);
    face(frame,z+s*.083-.007,.014,[[-.125,.496],[-.064,.952],[.064,.952],[.125,.496]],.004);
    box(blue,0,.468,z,.488,.071,.198);
    box(trim,0,1.101,z,.369,.074,.198);
    pin(frame,0,H,z-.109,.166,.218,28);
    pin(shadow,0,H,z+s*.106-.017,.143,.034,28);
    pin(brass,0,H,z+s*.13-.024,.119,.048,24);
    ring(gold,0,H,z+s*.154,.101,.009);
    pin(blue,0,H,z+s*.163-.025,.079,.05,12);
    pin(gold,0,H,z+s*.2-.022,.05,.044,6);
    for(const x of [-.171,.171]) {
      col(gold,x,.5,z,.026,.021,6);
      pin(brass,x,.273,.294*s-.016,.027,.032,6);
    }
  }
  pin(shadow,0,H,-.258,.089,.52,24);

  // Reduction drum, drive shaft and handwheel.
  pin(shadow,0,.747,-.355,.174,.768,28);
  pin(trim,0,.747,-.382,.132,.077,24);
  pin(brass,0,.747,-.411,.089,.064,8);
  pin(blue,0,.747,.366,.147,.067,28);
  pin(gold,0,.747,.43,.081,.051);
  pin(shadow,0,.747,.459,.056,.131);
  for (let i=0;i<6;i++) {
    const a=i*PI/3;
    pin(brass,.114*Math.cos(a),.747+.114*Math.sin(a),.424,.017,.026,6);
  }
  ring(rust,0,.747,.566,.267,.033,44);
  ring(red,0,.747,.58,.268,.025,44);
  for(let i=0;i<5;i++) {
    const a=(i*2/5+.13)*PI;
    rod(red,[0,.747,.555],[.262*Math.cos(a),.747+.262*Math.sin(a),.565],.029,10,.019);
  }
  pin(rust,0,.747,.511,.082,.097,24);
  pin(gold,0,.747,.6,.053,.035,6);
  const hx=.258*Math.cos(.93*PI),hy=.747+.258*Math.sin(.93*PI);
  pin(brass,hx,hy,.557,.045,.092);
  pin(oak,hx,hy,.642,.038,.151,16,.052);
  pin(gold,hx,hy,.793,.052,.019,16,.031);

  // Layered iron slabs clamp the tail of the boom.
  for(const s of [-1,1]) {
    beam(frame,-.24,s*.09,0,1.824,.088,.193);
    beam(trim,-.191,s*.091,.095,1.628,.041,.019);
    beam(trim,-.191,s*.091,-.095,1.628,.041,.019);
  }
  beam(shadow,-.87,0,0,.64,.399,.282,0,.023);
  for(const i of [-1,0,1]) {
    const p=-.885+i*.201;
    beam(frame,p,0,0,.189,.454,.457,0,.023);
    for (const s of [-1,1]) {
      beam(blue,p,0,s*.227,.137,.342,.018,0,.008);
      for (const h of [-.098,.098])pin(brass,...point(p,h),s*.242-.021,.031,.042,6);
    }
  }

  // Matched red and ivory timber sections taper towards the road centre.
  const half=r=>.129-r*.011;
  for(let i=0;i<8;i++) {
    const a=.455+i*.463,b=a+.463;
    const shape=[[a,-half(a)],[b,-half(b)],[b,half(b)],[a,half(a)]];
    face(i%2?red:ivory,-.077,.154,shape.map(p=>point(...p)),.0035);
    if(i===0)continue;
    for (const sign of [-1,1]) {
      const top=sign*(half(a)-.023);
      const nick=[[a+.011,top],[a+.031,top-.012],[a+.153,top-.002],[a+.048,top-.004]];
      face(i%2?rust:tan,-.0819,.001,nick.map(p=>point(...p)),0);
      face(i%2?rust:tan,.0809,.001,nick.map(p=>point(...p)),0);
    }
  }
  beam(frame,.306,0,0,.589,.224,.17);
  for (const r of [.45,.602,1.383,3.72,4.134]) {
    beam(r===4.134?brass:blue,r,0,0,.046,half(r)*2+.034,.208);
    for(const h of [-.056,.056])pin(gold,...point(r,h),-.119,.014,.238,8);
  }
  beam(rust,4.177,0,0,.053,.177,.165,0,.017);
  // Tension wire with king post, support lugs and turnbuckle.
  beam(frame,1.381,.332,0,.058,.477,.075);
  pin(brass,...point(1.381,.55),-.056,.052,.112);
  stay(blue,.453,.114,1.384,.553,0,.015);
  stay(blue,1.384,.553,3.711,.104,0,.014);
  stay(gold,2.892,.263,3.138,.215,0,.026);
  stay(shadow,2.928,.256,3.101,.223,0,.028);

  // Vertical hinged palings hang plumb. Their second rail follows the boom.
  const drop=.671;
  beam(rust,2.274,0,0,3.125,.092,.087,drop);
  for (let i=0;i<9;i++) {
    const r=.818+i*.364;
    const [x,y]=point(r);
    box(ivory,x,y-.38,.103,.051,.726,.048,.005);
    box(red,x,y-.704,.104,.055,.149,.051,.006);
    for(const dy of [0,drop]) {
      pin(blue,x,y-dy,.037,.043,.1,12);
      pin(gold,x,y-dy,.136,.021,.022,8);
      pin(brass,x,y-dy,dy?-.067:-.099,.018,.024,8);
    }
  }
  const [dx,dy]=point(2.274),diskY=dy-.332;
  pin(shadow,dx,diskY,.147,.278,.034,48);
  pin(ivory,dx,diskY,.18,.268,.014,48);
  pin(red,dx,diskY,.194,.225,.009,48);
  ring(rust,dx,diskY,.204,.218,.005,48);
  pin(ivory,dx,diskY,.137,.269,.011,48);
  pin(red,dx,diskY,.129,.225,.009,48);
  for(const l of [-.247,.247])pin(brass,dx,diskY+l,.096,.014,.11,8);

  // A fixed oil lamp marks the gate even while the timber is moving.
  const lx=-.026,lz=.265;
  box(frame,lx,1.366,lz,.245,.066,.234);
  col(brass,lx,1.392,lz,.119,.066,20,.142);
  col(shadow,lx,1.454,lz,.154,.036,20);
  col(glass,lx,1.49,lz,.122,.176,24);
  for(const y of [1.507,1.561,1.617,1.66])col(red,lx,y,lz,.127,.009,24);
  for(const x of [-.092,.092])for(const z of [-.092,.092]) {
    col(brass,lx+x,1.475,lz+z,.012,.205,8);
  }
  col(shadow,lx,1.666,lz,.163,.03,20);
  col(frame,lx,1.693,lz,.159,.084,20,.065);
  col(shadow,lx,1.77,lz,.064,.07,16);
  col(brass,lx,1.82,lz,.087,.027,16,.062);
  col(frame,lx,1.846,lz,.067,.036,16,.02);
  return gate;
}
