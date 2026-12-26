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

// 그물 수선 틀 — freestanding 2.17 m mending stand, net on the +Z side.
// Foot soles share y=0. Leave about 0.8 m on the working side for a seated user.
export const view=[.32,.237,1];
export function createProp(){
  const {paint,put,box,rod,curve,ball,random:r,finish}=workshop(357);
  const cedar=paint('Salt faded cedar',.78);
  const iron=paint('Oiled iron pins',.46,.53);
  const tar=paint('Blue green marine paint',.64);
  const rope=paint('Flax lashings',.87);
  const net=paint('Sea green seine twine',.92);
  const cork=paint('Painted cork floats',.72);
  const patch=paint('Freshly waxed repair thread',.69);
  const dark=0x38434a, aqua=0x276665, ochre=0xdba75f, line=0xd9b87a;
  const shade=(x,y,z,n)=>.77+Math.min(y*1.58,.21)+n*.1+.044*sin(25*y+22*x);
  function timber(x,y,z,w,h,d,c,cut=.013,rot=null){
    box(cedar,c,x,y,z,w,h,d,.009,rot,cut,shade);
  }
  function cross(p,q,w,h,c) {
    const a=V(...p),b=V(...q),dir=b.clone().sub(a),mid=a.add(b).multiplyScalar(.5);
    const rot=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize());
    timber(mid.x,mid.y,mid.z,w,dir.length(),h,c,.007,rot);
  }
  function grain(x,y,z,length,w,angle,clr) {
    put(stock([[0,-length*.55],[w*.7,-length*.23],[w*.42,length*.23],[0,length*.45],
      [-w*.22,length*.13],[-w*.42,-length*.13]],.0012),
      cedar,clr,x,y,z,[0,0,angle]);
  }
  function eye(x,y,z,angle,sc=1){
    const offset=(x0,y0)=>[x+(cos(angle)*x0-sin(angle)*y0)*sc,y+(sin(angle)*x0+cos(angle)*y0)*sc,z];
    put(new THREE.SphereGeometry(1,8,4).scale(.012*sc,.026*sc,.0015),cedar,0x693c26,x,y,z,[0,0,angle]);
    for(const side of [-1,1])
      curve(cedar,0x7c4b30,[[0,-.066],[side*.019,-.01],[side*.017,.014],[side*.003,.058]].map(p=>offset(...p)),.0018,4,7);
  }
  function pin(x,y,z,s=1){
    rod(iron,dark,[x,y,z-.006*s],[x,y,z+.005*s],.023,.023,10);
    rod(iron,0x63686a,[x,y,z+.005*s],[x,y,z+.017*s],.014,.012,6);
  }
  const X=.946;
  for(const side of [-1,1]){
    const x=X*side;
    timber(x,.049,0,.154,.098,.822,0x8a5634,.014);
    for(const j of [-1,1]){
      // Oak sled ends are shod to prevent splitting along the grain.
      box(tar,aqua,x,.051,.343*j,.158,.102,.042,.005,null,.016);
      rod(iron,dark,[x,.1,.345*j],[x,.108,.345*j],.012,.014,6);
      for(let k=0;k<3;k++)grain(x+r(-.051,.051),r(.025,.07),.411*j,r(.036,.062),.004,PI*.5,0x603821);
    }
    const top=side<0?1.8:1.774;
    const p=[[x-.056,.091],[x+.056,.091],[x+.056,top-.038],[x+.033,top],
      [x-.029,top-.003],[x-.056,top-.019]];
    put(stock(p,.121,.011),cedar,side>0?0xa16337:0x9a5b32,0,0,0,null,shade);
    for(const j of [-1,1]){
      cross([x,.088,.312*j],[x,.462,.051*j],.079,.074,0x9b6038);
      for(let i=0;i<11;i++)
        grain(x+r(-.036,.036),r(.45,1.637),j*.0606,r(.076,.306),r(.0018,.0056),r(-.014,.014),i%3===0?0xb97c46:0x7a472e);
      eye(x+.017*side,side>0?.735:1.108,j*.061,0,.87);
      pin(x,.51,j*.061,j);
    }
    // Iron pegging on the side faces of the knee joints.
    for(const y of [.164,.378]){
      for(const s of [-1,1]){
        const z=(.312-(y-.088)*.697)*s;
        rod(iron,dark,[x+.033*side,y,z],[x+.048*side,y,z],.012,.013,7);
      }
    }
    box(tar,aqua,x,top-.061,0,.115,.056,.124,.005,null,.01);
    box(tar,0x47847c,x,.584,0,.115,.076,.124,.006,null,.008);
    for(const y of [.633,.649,.665]){
      box(rope,line,x,y,0,.125,.016,.134,.005,null,.004);
    }
    box(cedar,0xa76d39,x,1.612,.063,.088,.161,.058,.007,null,.012);
  }
  timber(0,1.608,.109,2.17,.102,.093,0xad6c3e,.019);
  timber(0,.258,-.084,2.086,.092,.1,0x905532,.013);
  for(const [y,z] of [[1.608,.109],[.258,-.084]]){
    for(const s of [-1,1]){
      const front=z+s*(y>1?.0465:.05);
      for(let k=0;k<14;k++){
        grain(r(-.911,.916),y+r(-.033,.03),front,r(.07,.27),r(.002,.005),PI*.5+r(-.023,.018),k%3?0x824c2c:0xc48652);
      }
      eye(y>1?-.322:.185,y-.011,front,PI/2,.76);
    }
  }
  for(const s of [-1,1]){
    pin(X*s,1.609,.155);
    pin(X*s,.258,-.134,-1);
    for(let k=0;k<3;k++){
      const x=s*(.865+.018*k);
      box(rope,k===1?0x95612f:0xbb9056,x,1.608,.109,.018,.113,.104,.005,null,.006);
    }
    for(const yy of [.363,1.422]){
      rod(cedar,0x9e5e2e,[X*s,yy,.052],[X*s,yy,.18],.018,.015,10);
      rod(iron,dark,[X*s,yy,.177],[X*s,yy,.191],.024,.021,10);
    }
  }

  // The net is tensioned at its corners. Its diamonds sag toward the middle.
  // Every second row lies half a cell over. A torn opening leaves free ends.
  const rows=12,cols=10;
  const P=(i,j)=>{
    const u=(i+(j%2)*.5)/cols,v=j/rows;
    const slack=sin(PI*u),fold=sin(PI*v);
    const x=(u-.5)*1.637+(u-.5)*-.055*fold+.012*sin(9*v+21*u)*fold;
    const y=1.417-v*1.007-slack*(.05+v*.039)+.011*sin(24*u-6*v)*fold;
    const z=.134+fold*(.023*sin(16*u+v*3)+.011*cos(10*v+u*11))+.004*cos(j*PI);
    return [x,y,z];
  };
  const edges=Array.from({length:rows+1},(_,j)=>Array.from({length:cols+1-j%2},(_,i)=>P(i,j)));
  const missing=(i,j)=>(j===5&&i===6)||(j===6&&i>=6&&i<=7)||(j===7&&i===6);
  const fresh=0xf1b452;
  for(let j=0;j<=rows;j++){
    const row=edges[j];
    for(let i=0;i<row.length;i++){
      const a=row[i];
      if(missing(i,j))continue;
      const [x,y,z]=a;
      const patched=(j===8||j===9)&&x>.095&&x<.435;
      rod(patched?patch:net,patched?0xe8b35e:0x5c8e7a,[x-.004,y-.009,z],[x+.004,y+.009,z],.009,.0095,5);
      if(j===rows)continue;
      for(const u of [i-(j%2?0:1),i+(j%2?1:0)]){
        const b=edges[j+1][u];
        if(!b)continue;
        if(missing(u,j+1)){
          const d=Math.sign(b[0]-x);
          curve(net,0xbac2a0,[a,[x+d*.029,y-.036,z+.012],[x+d*.022,y-.076,z+.02]],.005,5,5);
          continue;
        }
        const splice=(patched&&j===8)||(j===7&&(i===5&&u===6||i===7&&u===7));
        rod(splice?patch:net,splice?fresh:(i===u?0x9eb8a0:0x87af9d),a,b,.0054,.0054,5);
      }
    }
  }
  for(const j of [0,rows]){
    const edge=edges[j];
    curve(rope,line,edge,.011,7,30);
    for(let i=0;i<=cols;i++){
      const [x,y,z]=edge[i];
      if(j===0){
        if(i%2===0){
          const points=[[x+.011,y,z],[x+.012,1.532,.153],[x+.016,1.57,.167],[x+.011,1.659,.164],
            [x,1.67,.119],[x-.011,1.656,.052],[x-.016,1.567,.053],[x-.012,1.526,.095],[x-.011,y,z]];
          for(let k=0;k<2;k++)
            rod(rope,k?0xc39753:0xb5874a,[x-.017,y+.018*k,z],[x+.017,y+.018*k,z],.015,.016,7);
          curve(rope,0xcda466,points,.008,6,17);
        }else{
          // Bicolour barrel-shaped floats strung on the head rope.
          const p=(f)=>[x+f,y-(.5-i/10)*.19*f,z];
          const c=i===3||i===9?0xd28734:0xcc5326;
          for(const side of [-1,1]){
            rod(cork,c,p(.014*side),p(.048*side),.047,.044,12);
            rod(cork,c,p(.048*side),p(.063*side),.044,.031,12);
            rod(cork,0x8a4825,p(.063*side),p(.067*side),.03,.021,12);
          }
          rod(cork,0xffe5ae,p(-.0141),p(.0141),.047,.047,12);
        }
      }else if(i%2===0){
        rod(iron,0x505e62,[x-.027,y,z],[x+.027,y,z],.023,.023,9);
        for(const s of [-1,1])rod(iron,0x687171,[x+s*.02,y,z],[x+s*.029,y,z],.026,.021,9);
      }
    }
  }
  for(const side of [-1,1]){
    const linePoints=edges.filter((e,j)=>j%2===0).map(row=>row[side===1?cols:0]);
    curve(rope,0xb59156,linePoints,.0115,6,18);
    for(const i of [0,6]){
      const a=linePoints[i],x=side*X,y=i===0?1.422:.363;
      curve(rope,0xc9a264,[a,[x,y+.021,.149],[x+.022*side,y,.145],[x,y-.019,.149],a],.009,6,12);
    }
  }
  // A half-made repair. The bone netting needle carries the same waxed line
  // as the new diamonds. The pointed fork has a real open eye and a tongue.
  const needle=[.228,.882,.201],ang=-.53;
  const Q=(x,y,z)=>[needle[0]+x*cos(ang)-y*sin(ang),needle[1]+y*cos(ang)+x*sin(ang),needle[2]+z];
  const bone=0xe5ba75;
  const profile=[[-.034,-.165],[-.018,-.164],[-.014,-.122],[.014,-.122],[.022,-.164],
    [.035,-.165],[.032,.093],[.021,.139],[0,.173],[-.022,.138],[-.032,.093]];
  const shape=new THREE.Shape(profile.map(([x,y])=>new THREE.Vector2(x,y)));
  shape.holes.push(new THREE.Path([[-.022,.031],[-.021,.09],[0,.146],[.021,.09],[.022,.031],
    [.007,.031],[.004,.099],[0,.111],[-.005,.099],[-.007,.031]].map(([x,y])=>new THREE.Vector2(x,y))));
  put(new THREE.ExtrudeGeometry(shape,{depth:.011,bevelThickness:.0015,bevelSize:.0015,bevelSegments:1}),
    cedar,bone,...needle,[0,0,ang]);
  for(let j=0;j<10;j++){
    const y=-.093+j*.011;
    box(patch,j%3===1?0xd58831:fresh,...Q(0,y,.005),.083,.012,.032,.004,[0,0,ang+.074*sin(j*4)],.003);
  }
  curve(patch,fresh,[Q(-.03,-.058,.017),[.108,.782,.215],[.142,.64,.178],edges[8][6],
    [.25,.709,.165],edges[8][7]],.006,6,18);
  curve(patch,fresh,[edges[4][7],[.309,1.011,.217],Q(-.016,.094,.016),Q(-.012,.049,.021)],.005,5,10);
  // Coiled spare cord hanging from its own hooked pin.
  const peg=X+.038;
  rod(cedar,0x99572a,[X,1.233,.024],[peg,1.253,.229],.019,.018,9);
  rod(iron,dark,[peg,1.245,.228],[peg,1.278,.232],.018,.014,8);
  for(let j=0;j<6;j++){
    const points=[];
    for(let k=0;k<=18;k++){
      const a=k*2*PI/18,t=.063+.023*(1-cos(a));
      points.push([peg+(t+.006*cos(j*2))*sin(a)+.009*cos(j+a*3),
        1.259-(.205+.01*sin(j*3))*(1-cos(a)),.107+j*.017+.009*sin(a*2+j)]);
    }
    curve(rope,j%2?0xc29352:0xe2b065,points,.009,6,22);
  }
  for(let j=0;j<4;j++){
    const y=1.17-j*.016,w=.067+.005*j;
    const tie=[[-w,.179],[-w,.122],[-w+.01,.091],[0,.083],[w-.01,.091],[w,.122],
      [w,.18],[w-.013,.209],[0,.216],[-w+.01,.209],[-w,.179]];
    curve(tar,j%2?0x387777:0x326968,tie.map(([u,z])=>[peg+u,y+.005*u,z]),.009,6,22);
  }
  curve(rope,ochre,[[peg+.019,1.164,.179],[peg+.037,1.058,.226],[peg+.009,.971,.241],[peg+.038,.894,.232]],.01,6,11);
  return finish('그물 수선 틀');
}
