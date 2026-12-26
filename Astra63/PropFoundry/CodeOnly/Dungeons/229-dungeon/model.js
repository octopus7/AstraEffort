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

// 물 새는 벽 — modular dungeon wall. Floor y=0. Butt adjacent ends every 4 m.
// 3 m to crown. Depth at plinth and coping 0.50 m. Wet face points out along +Z.
export const view=[.32,.21,1];

const seam=1.836;
const streams=[[-.392,seam,.45],[-.124,seam,.22],[.542,1.36,.217],[-.968,1.36,.15]];

// A single painted wash in elevation space. Darker patches are also more polished.
function makeWash() {
  const width=512,height=384;
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(width,height);
  const clamp=x=>Math.max(0,Math.min(1,x));
  const values=new Float32Array(256*256);
  let seed=229;
  for(let i=0;i<values.length;i++){
    seed=(Math.imul(seed,1103515245)+12345)>>>0;
    values[i]=seed/4294967296;
  }
  const field=(x,y)=>{
    const a=Math.floor(x),b=Math.floor(y);
    let u=x-a,v=y-b;
    u=u*u*(3-2*u);v=v*v*(3-2*v);
    const v0=(b&255)<<8,v1=((b+1)&255)<<8,c0=a&255,c1=(a+1)&255;
    return ((1-u)*values[v0+c0]+u*values[v0+c1])*(1-v)
      + ((1-u)*values[v1+c0]+u*values[v1+c1])*v;
  };
  for(let j=0;j<height;j++){
    const y=(1-(j+.5)/height)*3;
    for(let i=0;i<width;i++){
      const x=(i+.5)/width*4-2;
      const stain=field(x*4,y*5)-.5,grain=field(x*29,y*32)-.5,fine=field(67*x,58*y)-.5;
      const veins=field(x*38,y*1.7)-.5;
      let damp=0,scale=0;
      for(const [cx,cy,w] of streams){
        const d=cy-y,dist=Math.abs(x-cx+.057*sin(3*y+cx*23)+.05*stain+.013*grain);
        const q=(dist+Math.max(0,-d)*1.44)/w;
        const falloff=(1.26-q*.8-d*.13+veins*.5+stain*.46+grain*.21);
        damp=Math.max(damp,clamp(falloff));
        scale=Math.max(scale,clamp(1-Math.abs(falloff-.45)*13)*clamp(.6+.93*veins));
      }
      const wick=clamp((.414-y)*3+stain*.6);
      const crack=clamp(1-Math.abs(x-(y*.67-1.615)+stain*.19)*3-Math.max(0,1.82-y)*3-Math.max(0,y-2.44)*2.5);
      damp=Math.min(1,damp*.98+wick*.43+crack*.74);
      const moss=clamp(1.4-Math.abs(y-1.78)*3.6-Math.abs(x+.45)*1.2+stain+grain*.52);
      const base=245+stain*12+grain*8+fine*5+scale*14;
      const k=(i+j*width)*4;
      pixels.data[k]=base-damp*107-moss*10;
      pixels.data[k+1]=base-damp*57+moss*11;
      pixels.data[k+2]=base-damp*51-moss*48;
      pixels.data[k+3]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
  const wash=new THREE.CanvasTexture(canvas);
  wash.name='Basalt seep and tide marks';
  wash.colorSpace=THREE.SRGBColorSpace;
  return wash;
}
export function createProp(){
  const {paint,put,box,rod,curve,ball,random:r,finish}=workshop(229);
  const wash=makeWash();
  const stone=paint('Iron grey masonry • absorbed moisture',.91,0,{map:wash,roughnessMap:wash});
  const back=paint('Recessed hydraulic mortar',.97);
  const moss=paint('Soft cushions of cave moss',.94);
  const lime=paint('Mineral fringes • travertine',.72);
  const water=paint('Cold runnels • teal',.21,.22);
  const pearl=paint('Caustic glints',.17,.15);
  const field=[0x757780,0x777c83,0x636b76,0x757883,0x736f75,0x6f7981,0x818183,0x6b717c,0x75727a];
  const choose=a=>a[Math.floor(r(0,a.length))];
  const gradient=(x,y,z,n)=>.89+.1*Math.min(y,.88)+.13*n+.046*cos(x*9+y*5);
  box(back,0x2d353c,0,1.5,0,3.97,2.976,.356,.009);
  function face(p,z,clr,b=.023) {
    const g=stock(p,z*2,b);
    const {position,uv}=g.attributes;
    for(let k=0;k<position.count;k++){
      const x=position.getX(k),y=position.getY(k);
      if(position.getZ(k)>0&&g.attributes.normal.getZ(k)>.01)uv.setXY(k,x/4+.5,y/3);
      else uv.setXY(k,.876+.028*x,.81+.06*y);
    }
    put(g,stone,clr,0,0,0,null,gradient);
  }
  function ashlar(l,u,b,t,z,clr,split=null){
    const a=r(.024,.071),c=r(.016,.053),v=r(.016,.065),h=r(.016,.071);
    const left=[[l+a,t],[l,t-a],[l,b+c],[l+c,b]];
    const right=[[u-v,b],[u,b+v],[u,t-h],[u-h,t]];
    const chips=[];
    if(r()>.62&&t-b>.24&&u-l>.56){
      const x=r(l+.19,u-.172);
      chips.push([x+.075,t],[x+.021,t-r(.031,.068)],[x-.016,t-.023],[x-.058,t]);
    }
    if(!split){
      face([...left,...right,...chips],z,clr,t-b>.22?.026:.015);
    }else{
      const fissure=split.map(([x,y])=>[x,b+(t-b)*y]);
      face([...left,...fissure.map(([x,y])=>[x-.019,y])],z,clr,.018);
      face([...right,...fissure.reverse().map(([x,y])=>[x+.018,y])],z-.007,choose(field),.016);
    }
  }
  const courses=[
    [-2,-1.25,-.43,.65,1.46,2],
    [-2,-1.53,-.85,.112,1.086,2],
    [-2,-1.28,-.548,.518,1.382,2],
    [-2,-.965,.266,1.12,2],
    [-2,-1.39,-.536,.72,1.494,2]
  ];
  for(let row=0;row<5;row++){
    const x=courses[row];
    const b=.42+row*.472+.008,t=b+.455;
    for(let j=0;j<x.length-1;j++){
      const split=row===4&&j===2 ? [[-.076,0],[.012,.215],[-.055,.372],[.166,.64],[.139,.782],[.255,1]]:
        row===3&&j===1 ? [[-.386,0],[-.423,.225],[-.214,.474],[-.24,.61],[-.074,1]] : null;
      const z=row===3&&j===1?.229:row===2&&j===2?.203:row===1?.211:r(.206,.222);
      ashlar(x[j]+(j?.011:0),x[j+1]-(j===x.length-2?0:.009),b,t,z,choose(field),split);
    }
  }
  for(const [b,t,z,x] of [
    [0,.302,.25,[-2,-.95,.19,1.241,2]],
    [.315,.409,.238,[-2,-1.427,-.27,.925,2]],
    [2.789,3,.25,[-2,-1.08,.19,1.324,2]]
  ]){
    for(let j=0;j<x.length-1;j++)
      ashlar(x[j]+(j?.009:0),x[j+1]-(j===x.length-2?0:.01),b,t,z,choose([0x696a6f,0x716f73,0x6b727a,0x717880]));
  }

  // Small limy lips and soft moss follow the wet joints rather than a regular grid.
  const greens=[0x4b612e,0x617936,0x375145,0x697935,0x779144,0x526c33];
  function cushion(x,y,z,w){
    for(let k=0;k<Math.ceil(w*22);k++){
      const a=r(-1,1),d=r(.021,.058)*(1-.44*a*a);
      const yy=y+r(-.023,.018);
      ball(moss,choose(greens),x+a*w/2,yy,z+r(-.002,.014),1.34*d,d*.79,d*.75);
      if(k%3===0){
        const l=r(.018,.092);
        rod(moss,0x516836,[x+a*w/2,yy,z+.012],[x+a*w/2+r(-.017,.017),yy-l,z+.024],d*.62,.006,6);
      }
    }
  }
  for(const [x,y,z,w] of [
    [-.328,1.836,.222,.69],[-.773,1.84,.214,.217],[.556,1.355,.212,.37],
    [-.894,.888,.222,.25],[-.355,.406,.236,.386],[1.006,.312,.234,.215],
    [-.129,2.31,.211,.21],[.898,.314,.242,.071],[-1.161,1.357,.216,.185]
  ])cushion(x,y,z,w);
  for(const [x,y,z,len] of [[-.72,1.831,.218,.13],[.41,1.347,.218,.089],[-.243,1.826,.233,.149],[-.015,1.818,.218,.088]]){
    for(let i=-2;i<=2;i++){
      const d=.013*r(.77,1.2),u=x+i*.019;
      rod(lime,choose([0x919979,0xbbba9b,0xaaa68b]),[u,y+.003,z],[u+r(-.013,.013),y-len*r(.19,1),z+.019],d,.003,6);
    }
  }

  // Short fan where water squeezes out of the fracture. The sheet loses volume
  // and splits into separate, rounded threads and falling beads below it.
  function flow(path,clr,gleam=true){
    const verts=[],uv=[],idx=[],n=10;
    for(let j=0;j<path.length;j++){
      const [x,y,z,w,d]=path[j];
      for(let i=0;i<=n;i++){
        const a=i*PI*2/n;
        verts.push(x+w*cos(a),y,z+d*sin(a));
        uv.push(i/n,j/(path.length-1));
        if(i<n&&j>0){
          const q=j*(n+1)+i;
          idx.push(q-n-1,q,q+1,q-n-1,q+1,q-n);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    put(g,water,clr,0,0,0,null,(x,y,z,n)=>.87+.14*sin(21*y)+.17*n);
    if(gleam){
      for(let j=1;j<path.length-1;j+=3){
        const arc=path.slice(j,j+3).map(([x,y,z,w,d])=>[x-w*.36,y,z+.935*d]);
        if(arc.length>1)curve(pearl,0xb4efed,arc,.004,4,6);
      }
    }
  }
  function drop(x,y,z,w,h){
    ball(water,0x49b3bb,x,y,z,w,h,w*.93,10);
    ball(pearl,0xd7faf1,x-.3*w,y+h*.22,z+w*.85,w*.24,h*.34,w*.12,6);
  }
  const cold=0x4599a8,light=0x68bdc4;
  flow([[-.409,1.877,.206,.053,.009],[-.403,1.849,.238,.093,.024],
    [-.398,1.806,.254,.13,.039],[-.409,1.723,.251,.097,.042],
    [-.432,1.598,.239,.061,.026],[-.445,1.487,.236,.071,.026],
    [-.463,1.403,.231,.067,.027],[-.47,1.36,.24,.075,.021],
    [-.49,1.313,.251,.049,.02],[-.499,1.204,.272,.03,.016],
    [-.512,1.082,.285,.024,.018],[-.508,.907,.298,.016,.014],
    [-.512,.757,.31,.01,.013],[-.515,.716,.314,.002,.002]],cold);
  flow([[-.35,1.817,.269,.019,.009],[-.299,1.747,.251,.034,.016],[-.304,1.624,.224,.022,.016],
    [-.32,1.489,.221,.01,.009],[-.324,1.387,.228,.029,.018],[-.325,1.324,.235,.008,.008],
    [-.325,1.23,.242,.004,.005]],light);
  for(const [x,y,z,w,h] of [[-.52,.623,.323,.019,.044],[-.529,.509,.331,.014,.025],[-.533,.334,.344,.023,.039],
    [-.533,.128,.357,.013,.034],[-.324,1.225,.242,.014,.021],[-.323,1.079,.248,.013,.028],
    [-.322,.706,.259,.012,.021],[-.321,.405,.26,.009,.018]])drop(x,y,z,w,h);
  for(const [x,y,h,w] of [[-.106,1.84,.44,.04],[.567,1.36,.315,.034],[-.95,1.37,.165,.025],
    [.503,1.36,.14,.016],[-.619,1.835,.189,.014],[-.071,1.847,.19,.02]]){
    flow([[x,y+.015,.209,w,.012],[x-.013,y-.017,.251,w*1.06,.017],
      [x+.007,y-.081,.259,w*.67,.016],[x+.01,y-h*.77,.258,w*.25,.009],
      [x+.007,y-h,.258,w*.17,.005]],light,w>.021);
    drop(x+.007,y-h,.258,.014,.026);
    drop(x+.008,y-h-r(.094,.23),.261,.011,.023);
    if(w>.028)drop(x+.016,y-h-.443,.269,.012,.032);
  }
  // Narrow reflected edges and a few bubbles caught on the broken lip.
  for(const [x,y,z,s] of [[-.475,1.829,.262,.015],[-.422,1.843,.263,.014],[-.326,1.809,.276,.01],
    [-.303,1.823,.252,.008],[-.506,1.373,.257,.009],[-.533,1.355,.26,.012],[.552,1.339,.267,.008]]){
    ball(pearl,0xd2f0dc,x,y,z,s,s*.76,s);
    ball(pearl,0x7fced1,x+s*1.5,y+.014,z+.004,s*.48);
  }
  curve(pearl,0x8ed8d8,[[-.341,1.769,.281],[-.366,1.713,.283],[-.389,1.63,.262]],.004,5,7);
  curve(pearl,0x96d4da,[[-.452,1.279,.261],[-.472,1.204,.282],[-.489,1.118,.294]],.003,5,7);
  // A few lance-shaped leaves rooted in the moss. Front and back are both cut.
  for(const [x,y,z,factor] of [[-.681,1.835,.246,1],[-.147,1.85,.248,.8],
    [.671,1.355,.241,.9],[-.344,.417,.265,.7],[-1.116,1.358,.235,.65]]){
    for(let j=-2;j<=2;j++){
      const len=r(.048,.109)*factor,w=len*r(.15,.24);
      put(stock([[0,0],[w,len*.55],[w*.72,len*.78],[0,len],[-w,len*.61]],.003,.0008),
        moss,choose([0x839645,0x779344,0x8f9941,0x617d37]),x+j*.008,y,z,[r(.22,.98),0,j*.586+r(-.18,.18)]);
    }
  }
  return finish('물 새는 벽');
}
