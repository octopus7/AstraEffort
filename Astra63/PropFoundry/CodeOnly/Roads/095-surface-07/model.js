import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// 4 m between flush outboard edges. Eight 180 mm risers ascend toward -Z.
// 360 mm going, then a 600 mm top tread. Overall run 3.12 m.
export const view=[.78,.56,1];
// Tileable stone grain. A broad mineral wash under a finer crystalline grain.
function stoneGrain(rand) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  const N = c.width = c.height = 256, ctx = c.getContext('2d');
  const pixels = ctx.createImageData(N,N), field = new Float32Array(N*N);
  for (const [n,amp] of [[4,27],[8,18],[16,14],[32,12],[64,13],[128,12]]) {
    const grid = Float32Array.from({length:n*n}, () => rand()-.5);
    for (let j=0;j<N;j++) for (let i=0;i<N;i++) {
      const u=i*n/N,v=j*n/N,x=u|0,y=v|0,fx=u-x,fy=v-y;
      const a=y*n,b=(y+1)%n*n,r=(x+1)%n;
      field[j*N+i] += amp*((1-fy)*((1-fx)*grid[a+x]+fx*grid[a+r])+fy*((1-fx)*grid[b+x]+fx*grid[b+r]));
    }
  }
  for (let i=0;i<N*N;i++) {
    const v=226+field[i]+(rand()-.5)*24-(rand()<.021?40:0);
    pixels.data.set([v,v,v,255],4*i);
  }
  ctx.putImageData(pixels,0,0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.anisotropy=4;
  return t;
}

export function createProp() {
  const root = new THREE.Group();
  root.name='Customs quay | stone stair';
  let seed=9519;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=arr=>arr[Math.floor(rand()*arr.length)];
  const grain=stoneGrain(rand);
  function mat(name,roughness,metalness,map=null) {
    return new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,map,bumpMap:map,bumpScale:.011});
  }
  const granite=mat('Hammer-dressed harbour granite',.9,0,grain);
  const buff=mat('Pale gritstone | worn arrises',.76,0,grain);
  const iron=mat('Bottle green painted iron',.46,.44), brass=mat('Hand-burnished bronze',.35,.72);
  const blocks=[0x858884,0x768084,0x868782,0x8f8b83,0x717e80,0x808686];
  const treads=[0xc7b79e,0xbdaF99,0xcabeaa,0xb9af9f,0xc4b7a2];
  const green=0x245053,shadow=0x303c3c, copper=0xba8140, gold=0xdea756;
  // Bake the separate courses and fittings into material batches, retaining local colour.
  const batches = new Map(), v=new THREE.Vector3(), n=new THREE.Vector3();
  function add(g,m,col,shade=0) {
    const geom = g.index ? g.toNonIndexed() : g, a=geom.attributes;
    if (!batches.has(m)) batches.set(m,{position:[],normal:[],color:[],uv:[]});
    const data=batches.get(m), c = new THREE.Color(col);
    if (shade) geom.computeBoundingBox();
    const box = geom.boundingBox;
    let axis=0;
    for (let i=0;i<a.position.count;i++) {
      v.fromBufferAttribute(a.position,i);
      n.fromBufferAttribute(a.normal,i);
      if (!(i%3)) {
        const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);
        axis = x>y && x>z ? 0 : y>z ? 1 : 2;
      }
      data.position.push(v.x,v.y,v.z);
      data.normal.push(n.x,n.y,n.z);
      data.uv.push((axis===0?v.z:v.x)*1.25,(axis===1?v.z:v.y)*1.25);
      const f = shade ? 1-shade*(box.max.y-v.y)/(box.max.y-box.min.y+.0001) : 1;
      data.color.push(c.r*f,c.g*f,c.b*f);
    }
  }
  function finish() {
    for (const [m,data] of batches) {
      const g=new THREE.BufferGeometry();
      for (const k in data) g.setAttribute(k,new THREE.Float32BufferAttribute(data[k],k==='uv'?2:3));
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      root.add(mesh);
    }
    return root;
  }

  function cut(x,y,z,w,h,d,r,m,c,rx=0) {
    const g=new RoundedBoxGeometry(w,h,d,1,r);
    add(g.rotateX(rx).translate(x,y,z),m,c,m===granite?.23:.105);
  }
  function rod(a,b,r,t,m,c,k=14) {
    const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);
    const dir=B.clone().sub(A), mid=A.add(B).multiplyScalar(.5);
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.clone().normalize());
    add(new THREE.CylinderGeometry(t,r,dir.length(),k).applyQuaternion(q).translate(...mid),m,c);
  }
  function bead(x,y,z,r,m,c) {
    add(new THREE.SphereGeometry(r,14,9).translate(x,y,z),m,c);
  }

  // Each nosing projects over the darker riser. Stagger the deep joints.
  const rows=[[-1.605,-.49,.57,1.605],[-1.605,-.96,.08,1.02,1.605],[-1.605,-.67,.44,1.605],[-1.605,-1.03,-.08,.86,1.605]];
  for (let i=0;i<8;i++) {
    const nose=1.56-i*.36,h=(i+1)*.18,d=i===7?.60:.36;
    const joints=rows[(i+1)%4];
    for(let j=1;j<joints.length;j++) {
      const x=(joints[j]+joints[j-1])/2,w=joints[j]-joints[j-1]-.006;
      cut(x,h-.134,nose-.114,w,.092,.15,.009,granite,pick(blocks));
    }
    const edges=rows[i%4];
    for(let j=1;j<edges.length;j++) {
      const x=(edges[j]+edges[j-1])/2,w=edges[j]-edges[j-1]-.006;
      cut(x,h-.046,nose-d/2,w,.092,d-.002,.013,buff,pick(treads));
    }
  }
  // Rear coursework and bed close the stair on all sides.
  cut(0,.042,-.029,3.21,.084,3.02,.01,granite,0x6e746f);
  for(let k=0;k<4;k++) {
    const edges=rows[k];
    for(let j=1;j<edges.length;j++) {
      const x=(edges[j]+edges[j-1])/2,w=edges[j]-edges[j-1]-.007;
      cut(x,.1685+k*.337,-1.449,w,.335,.216,.015,granite,pick(blocks));
    }
  }
  for (const side of [-1,1]) {
    const X=1.75*side, angle=Math.atan(.5);
    // Clip individual cheek stones to the pitch of the flight.
    for (let i=0;i<5;i++) {
      const b=.329*i+.011, a=Math.min(1.075,2*(1.045-b));
      const start=-1.075, count=Math.max(1,Math.round((a-start)/.55)+i%2);
      for(let j=0;j<count;j++) {
        const L=start+(a-start)*j/count+.012,R=start+(a-start)*(j+1)/count-.012;
        const top=b+.302, profile=[[L,b],[R,b],[R,Math.min(top,1.061-.5*R)]];
        const knee=2*(1.061-top);
        if(knee>L+.025&&knee<R-.025) profile.push([knee,top]);
        profile.push([L,Math.min(top,1.061-.5*L)]);
        const poly=new THREE.Shape(profile.map(([z,y])=>new THREE.Vector2(-z,y)));
        const d=.334+rand()*.012;
        const g=new THREE.ExtrudeGeometry(poly,{depth:d,bevelSegments:1,bevelThickness:.012,bevelSize:.011});
        add(g.rotateY(Math.PI/2).translate(X-d/2,0,0),granite,pick(blocks),.24);
      }
    }
    for(let k=0;k<4;k++) {
      const z=-.81+.54*k,y=1.235-.5*z;
      cut(X,y-.146,z,.38,.051,.601,.008,granite,0x938e83,angle);
      cut(X,y-.061,z,.434,.119,.598,.016,buff,pick(treads),angle);
    }
    // Piers, torus mouldings and the foundry rosettes set in their front faces.
    for(const end of [-1,1]) {
      const z=end*1.31, h=1.36-.5*z, nBlocks=end===1?1:4;
      cut(X,.085,z,.5,.17,.5,.015,granite,0x687479);
      cut(X,.193,z,.454,.056,.464,.008,buff,0xaa9c88);
      const dh=(h-.381)/nBlocks;
      for(let k=0;k<nBlocks;k++) {
        cut(X,.221+dh*(k+.5),z,.412,dh-.003,.448,.016,granite,pick(blocks));
      }
      cut(X,h-.152,z,.438,.057,.46,.009,granite,0x777b77);
      cut(X,h-.112,z,.46,.037,.474,.008,buff,0xb0a18d);
      cut(X,h-.046,z,.50,.096,.5,.014,buff,0xd2bfa0);
      const y=h-.327, s=z+end*.225;
      rod([X,y,s-end*.004],[X,y,s+end*.011],.106,.095,iron,green,20);
      add(new THREE.TorusGeometry(.079,.007,6,24).translate(X,y,s+end*.012),brass,copper);
      rod([X,y,s],[X,y,s+end*.026],.049,.031,brass,gold,8);
    }
    // Cast balusters fixed to the sloped stone coping by bronze ferrules.
    for (const z of [-1.31,-.428,.428,1.31]) {
      const end=Math.abs(z)>1, top=1.752-.5*z, base=(end?1.36:1.235)-.5*z;
      const r=end?.035:.026;
      const pin=(a,b,r,t,m,c)=>rod([X,a,z],[X,b,z],r,t,m,c);
      pin(base-.042,base+.035,r*2.6,r*2.2,iron,shadow);
      pin(base+.035,base+.062,r*2.1,r*2.1,brass,copper);
      pin(base+.062,base+.124,r*1.85,r,iron,green);
      pin(base+.12,top,r,r*.88,iron,green);
      pin(top-.104,top-.08,r*1.27,r*1.27,brass,copper);
      pin(top-.08,top-.014,r*1.02,r*1.48,iron,green);
      bead(X,top,z,r*1.61,iron,green);
      if(end) {
        pin(top+.032,top+.075,.035,.026,brass,copper);
        bead(X,top+.111,z,.056,brass,gold);
      }
    }
    for(const [a,b] of [[-1.31,-.428],[-.428,.428],[.428,1.31]]) {
      rod([X,1.752-.5*a,a],[X,1.752-.5*b,b],.034,.034,iron,green,16);
      rod([X,1.778-.5*a,a],[X,1.778-.5*b,b],.024,.024,brass,copper,16);
    }
  }
  return finish();
}
