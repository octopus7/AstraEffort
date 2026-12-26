import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x,y,z) => new THREE.Vector3(x,y,z);
const PI = Math.PI;
const {sin,cos,sqrt} = Math;

// Cut polygon stock with two small chamfer planes on each rim.
function stock(points,d,b=0) {
  const p=points.map(([x,y])=>new THREE.Vector2(x,y));
  if(THREE.ShapeUtils.isClockWise(p)) p.reverse();
  const n=p.length, pos=[], uv=[];
  const directions=p.map((v,i)=>p[(i+1)%n].clone().sub(v).normalize());
  const offset=p.map((v,i)=>{
    const a=directions[(i+n-1)%n], c=directions[i];
    return new THREE.Vector2(-a.y-c.y,a.x+c.x).divideScalar(Math.max(.34,1+a.dot(c)));
  });
  const ring=(z,r)=>p.map((v,i)=>V(v.x+offset[i].x*r,v.y+offset[i].y*r,z));
  const emit=(v,x=v.x,y=v.y)=>{pos.push(v.x,v.y,v.z);uv.push(x,y)};
  const a=d/2;
  b=Math.min(b,a*.9);
  const rings=b ? [ring(-a,b),ring(-a+.36*b,.21*b),ring(-a+b,0),
    ring(a-b,0),ring(a-.36*b,.21*b),ring(a,b)] : [ring(-a,0),ring(a,0)];
  const front=rings.at(-1), back=rings[0];
  for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(p,[])){
    emit(front[i]);emit(front[j]);emit(front[k]);
    emit(back[k]);emit(back[j]);emit(back[i]);
  }
  let u=0;
  for(let i=0;i<n;i++){
    const j=(i+1)%n, next=u+p[i].distanceTo(p[j]);
    for(let h=1;h<rings.length;h++){
      const l=rings[h-1],r=rings[h];
      emit(l[i],u,l[i].z); emit(l[j],next,l[j].z); emit(r[j],next,r[j].z);
      emit(l[i],u,l[i].z); emit(r[j],next,r[j].z); emit(r[i],u,r[i].z);
    }
    u=next;
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  return g;
}
function rectangle(w,h,c=0) {
  const x=w/2,y=h/2;
  return c ? [[-x+c,-y],[x-c,-y],[x,-y+c],[x,y-c],[x-c,y],[-x+c,y],[-x,y-c],[-x,-y+c]]
    : [[-x,-y],[x,-y],[x,y],[-x,y]];
}

function workshop(seed) {
  const batches=new Map();
  const random=(a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const paint=(name,roughness=.8,metalness=0,other={})=>{
    const m=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,...other});
    batches.set(m,[]);
    return m;
  };
  function put(geometry,m,tone,x=0,y=0,z=0,rot=null,shade=null){
    const g=geometry.index?geometry.toNonIndexed():geometry;
    if(rot)g.applyQuaternion(rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(x,y,z);
    const p=g.attributes.position,n=g.attributes.normal,c=new THREE.Color(tone);
    const colors=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){
      const a=shade?shade(p.getX(i),p.getY(i),p.getZ(i),n.getY(i)):1;
      colors[3*i]=c.r*a;colors[3*i+1]=c.g*a;colors[3*i+2]=c.b*a;
    }
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));
    batches.get(m).push(g);
  }
  const box=(m,c,x,y,z,w,h,d,b=0,rot=null,edge=0,shade=null)=>
    put(stock(rectangle(w,h,edge),d,b),m,c,x,y,z,rot,shade);
  const rod=(m,c,p,q,r,t=r,n=8)=>{
    const a=V(...p), b=V(...q), dir=b.clone().sub(a), center=a.add(b).multiplyScalar(.5);
    put(new THREE.CylinderGeometry(t,r,dir.length(),n),m,c,...center.toArray(),
      new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
  };
  const curve=(m,c,points,r,n=5,k=points.length*2)=>{
    const path=new THREE.CatmullRomCurve3(points.map(a=>V(...a)));
    put(new THREE.TubeGeometry(path,k,r,n,false),m,c);
  };
  const ball=(m,c,x,y,z,w,h=w,d=w,n=8)=>{
    put(new THREE.SphereGeometry(1,n,Math.max(4,n>>1)).scale(w,h,d),m,c,x,y,z);
  };
  function finish(name) {
    const root=new THREE.Group();
    root.name=name;
    for(const [material,pieces] of batches) if(pieces.length){
      const mesh=new THREE.Mesh(mergeGeometries(pieces),material);
      mesh.name=material.name;
      root.add(mesh);
    }
    return root;
  }
  return {paint,put,box,rod,curve,ball,random,finish};
}

export const view=[.335,.215,1];
// 성벽 좁은 문 — 4 x 4 m panel. Butt ends at x = ±2, nominal Z thickness 1 m.
// Floor pivot at the threshold center. The arch trim and ironwork stand proud.
export function createProp(){
  const {paint,put,box,rod,ball,curve,random:r,finish}=workshop(101);
  const stone=paint('Warm limestone • split field faces',.91);
  const dress=paint('Honed limestone • arch and sill',.84);
  const grout=paint('Recessed lime mortar',.97);
  const oak=paint('Rift sawn gate oak',.73);
  const iron=paint('Blued hammer-forged iron',.42,.58);
  const brass=paint('Rubbed brass fasteners',.36,.69);
  const spring=1.75, radius=.64, outer=1.032;
  const shade=(x,y,z,n)=>.68+.11*n+.22*Math.min(1,y*2)+.12*Math.min(1,y*.55)+.035*sin(x*8+y*17);
  const stoneColors=[0x928e82,0x9b9484,0xa7a394,0xa49b89,0x918e83,0x9c998f,0xaaa594];
  const ashlar=[0xc1b392,0xb6ab97,0xb9af98,0xb2a68c,0xc1b8a2];
  const pick=a=>a[Math.floor(r(0,a.length))];
  const circle=(a,b,R,n)=>Array.from({length:n+1},(_,i)=>{
    const t=a+(b-a)*i/n;
    return [R*cos(t),spring+R*sin(t)];
  });
  const wall=[[-1.989,.009],[-radius-.006,.009],...circle(PI,0,radius+.006,32),[radius+.006,.009],[1.989,.009],[1.989,3.989],[-1.989,3.989]];
  put(stock(wall,.887),grout,0x514b42);
  function chunk(points,z0,z1,trim=false,bevel=.025,clr=null){
    put(stock(points,z1-z0,bevel),trim?dress:stone,clr??pick(trim?ashlar:stoneColors),0,0,(z1+z0)/2,null,shade);
  }
  // Each face has its own nicks at the bed and head joints.
  function block(l,u,b,t,trim=false,depth=.5) {
    const a=r(.018,.064),v=r(.008,.038),s=r(.017,.061),d=r(.01,.06);
    const j=r(-.016,.016);
    const p=[[l+a,b],[u-v,b],[u,b+v],[u+j,t-s],[u-s,t],[l+d,t],[l,t-d],[l,b+a]];
    if(u>=1.99||trim) p[3][0]=u;
    if(!trim&&b<3.49&&u-l>.8&&sin(l*4+t*7.4)>.38){
      const x=l+(u-l)*(.48+.27*cos(32*l+b*9));
      p.splice(5,0,[x+.063,t],[x-.015,t-.034-.012*sin(8*t+l)],[x-.056,t]);
    }
    const z=trim?depth:depth-r(0,.017);
    chunk(p,-z,z,trim,trim?.032:r(.018,.029));
    if(!trim){
      for(const face of [-1,1]){
        const x=r(l+.09,u-.17), y=r(b+.10,t-.065),length=r(.037,.124);
        const pale=r()<.46;
        const fleck=[[x,y],[x+length*.46,y+.015],[x+length,y+.012],[x+.71*length,y-.006],[x+.25*length,y-.012]];
        put(stock(fleck,.0013),stone,pale?0xa8a397:0x918d84,0,0,face*z);
      }
    }
  }
  for(const side of [-1,1]){
    const segment=(a,b)=>side===1?[a,b]:[-b,-a];
    for(let i=0;i<3;i++){
      const [l,u]=segment(outer+.009,2);
      block(l,u,i*.5+(i?.011:0),(i+1)*.5-.009);
    }
    for(let i=0;i<4;i++){
      const [l,u]=segment(radius,outer-.007-(i%2)*.012);
      block(l,u,i*spring/4+(i?.007:0),(i+1)*spring/4-.007,true,r(.534,.554));
    }
    const R=outer+.012;
    const theta=y=>Math.asin((y-spring)/R);
    for(let i=3;i<=4;i++){
      const b=i*.5+.011,t=i*.5+.488;
      const edges=circle(theta(t),b<=spring?0:theta(b),R,6);
      let p=[[2,b+.029],[2,t-.016],[1.978,t],...edges];
      if(b<spring)p.push([R,b+.015],[R+.026,b]);
      p.push([1.959,b]);
      chunk(p.map(([x,y])=>[side*x,y]),-.496,.496,false,.023);
    }
    block(...segment(.894,2),2.51,2.989);
  }
  const ang=Math.asin((2.51-spring)/(outer+.012));
  chunk([[-.873,2.51],...circle(PI-ang,ang,outer+.012,13),[.873,2.51],[.873,2.968],[.852,2.99],[-.842,2.99],[-.873,2.964]],-.488,.488);
  const rows=[[-2,-1.4,-.49,.56,1.486,2],[-2,-1.034,.004,.967,2]];
  rows.forEach((x,j)=>{
    for(let i=0;i<x.length-1;i++)
      block(x[i]+(i?.009:0),x[i+1]-(i===x.length-2?0:.01),3+.5*j+.01,3.49+.51*j);
  });
  for(let i=0;i<11;i++){
    const a=i*PI/11+.009,b=(i+1)*PI/11-.009;
    const key=i===5, z=key?.596:r(.535,.554);
    const p=[...circle(a,b,outer-.005,3),...circle(b,a,radius-(key?.029:0),3)];
    chunk(p,-z,z,true,.023,key?0xcbbd9f:null);
  }
  for(const s of [-1,1]){
    box(dress,0xb5a98f,.837*s,spring-.015,0,.462,.105,1.148,.017,null,.015);
    box(dress,0xc2b495,.837*s,spring+.042,0,.481,.048,1.159,.01);
    box(dress,0xa2957d,.848*s,.085,0,.463,.17,1.126,.017,null,.02);
  }
  box(dress,0x938879,0,.034,0,1.28,.068,1.083,.014);
  // Through-peep with bars. Recessed door has a dark oak stop and two working faces.
  const gate=(x)=>spring+sqrt(Math.max(0,.623**2-x*x));
  const stop=[[-.639,.066],[-.622,.066],...circle(PI,0,.622,24),[.622,.066],[.639,.066],...circle(0,PI,.639,24)];
  put(stock(stop,.18,.004),oak,0x40291f,0,0,.098);
  const oakTints=[0x804125,0x93512b,0x99582e,0x8f4a28,0x7f3d20,0x8e4e29,0xa35a30,0x8e4425];
  function board(i,l,u,y0,y1){
    const top=y1?[[u,y1],[l,y1]]:Array.from({length:9},(_,k)=>{
      const x=u-(u-l)*k/8;return [x,gate(x)];
    });
    const p=[[l,y0],[u,y0],...top];
    put(stock(p,.127,.008),oak,oakTints[i],0,0,.092,null,(x,y,z,n)=>.77+.20*y/2.1+.10*n+.07*sin(x*35));
    const last=y1||Math.min(gate(l),gate(u));
    for(const s of [-1,1]){
      for(let k=0;k<5;k++){
        const x=r(l+.015,u-.018),mid=r(y0+.04,last-.04);
        const p=r(.036,.235), y=Math.max(y0+.01,mid-p), t=Math.min(last-.01,mid+p);
        const a=[[x,y],[x+.003,mid],[x-.003,t],[x-.002,mid+.017]];
        put(stock(a,.001),oak,k%3===0?0xb26a39:0x642f1c,0,0,.092+.0636*s);
      }
    }
  }
  for(let i=0;i<8;i++){
    const l=-.622+i*.1555+.0015,u=l+.1525;
    if(i>1&&i<6){board(i,l,u,.077,1.381);board(i,l,u,1.653,null)}
    else board(i,l,u,.077,null);
  }
  for(const [x,y] of [[-.4,.738],[-.208,1.81],[.055,.419],[.392,1.241],[.24,2.027]]){
    for(const s of [1,-1]){
      const z=.092+.0637*s;
      ball(oak,0x592e1e,x,y,z,.014,.035,.0014);
      for(const v of [-1,1])
        curve(oak,0x6a351e,[[x,y-.102,z],[x+v*.023,y-.022,z],[x+v*.019,y+.03,z],[x+v*.006,y+.102,z]],.002,4,7);
    }
  }
  const blue=0x364046, slate=0x4e5b5d;
  for(let j=-2;j<=2;j++){
    rod(iron,slate,[j*.105,1.36,.119],[j*.105,1.68,.119],.015,.015);
  }
  for(const s of [1,-1]){
    const z=(d=0)=>.092+s*(.064+d);
    function stud(x,y,depth=.032,d=.017){
      ball(brass,0xc7954d,x,y,z(depth),d,d,d*.68);
    }
    for(const y of [1.356,1.677]){
      box(iron,blue,0,y,z(.019),.762,.062,.044,.008,null,.011);
      for(const x of [-.335,0,.335])stud(x,y,.042);
    }
    for(const x of [-.342,.342]){
      box(iron,blue,x,1.516,z(.016),.066,.272,.038,.008);
    }
    for(const y of [.316,1.132,1.89]){
      const end=y>1.8?.022:.175, start=y>1.8?-.589:-.614;
      const p=[[start,-.065],[start+.122,-.065],[start+.19,-.045],[end-.114,-.03],[end-.085,-.062],
        [end,0],[end-.085,.062],[end-.114,.03],[start+.19,.045],[start+.122,.065],[start,.065]];
      put(stock(p,.036,.007),iron,blue,0,y,z(.016));
      for(const x of [start+.088,(start+end)/2,end-.076])stud(x,y,.035,.018);
      rod(iron,slate,[start+.006,y-.087,z(.04)],[start+.006,y+.087,z(.04)],.035,.035,10);
      for(const j of [-1,1])rod(brass,0xa07a40,[start+.006,y+j*.074,z(.04)],[start+.006,y+j*.094,z(.04)],.037,.035,10);
    }
    box(iron,blue,0,.137,z(.012),1.22,.087,.031,.006,null,.013);
    for(let j=-3;j<=3;j++)stud(j*.17,.134,.028,.014);
    const x=.337;
    box(iron,blue,x,.916,z(.015),.162,.212,.042,.008,null,.04);
    for(const j of [-1,1])stud(x+.054*j,.886,.036,.013);
    rod(brass,0xbb8b47,[x,.959,z(.031)],[x,.959,z(.109)],.044,.03,12);
    put(new THREE.TorusGeometry(.091,.016,7,22),brass,0xcc9e54,x,.873,z(.096),[-s*.092,0,0]);
    box(iron,blue,.464,.73,z(.012),.084,.128,.026,.006,null,.021);
    ball(brass,0xae8546,.464,.746,z(.026),.022,.022,.009);
    box(iron,0x1c1d1d,.464,.734,z(.036),.012,.039,.004);
  }
  box(oak,0x70381d,0,.607,-.014,1.219,.137,.086,.01);
  for(const x of [-.52,-.27,.27,.52])ball(iron,slate,x,.607,-.056,.024,.024,.014);
  return finish('성벽 좁은 문');
}
