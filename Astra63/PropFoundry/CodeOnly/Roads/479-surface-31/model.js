import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Garden wall along X. Flush joints at ±2 m, nominal height 1 m.
// The rough coping alternates long and short stones across the wall.
export const view=[.63,.425,1];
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
    const v=218+field[i]*1.76+(rand()-.5)*32-(rand()<.03?50:0);
    const l=field[i]+(rand()-.5)*8;
    const moss=Math.max(0,Math.min(1,(-l-12)*.15));
    pixels.data.set([v-moss*11,v+moss*12,v-moss*23,255],4*i);
  }
  ctx.putImageData(pixels,0,0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.anisotropy=4;
  return t;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Old boundary wall | fieldstone and ivy';
  let seed=479263;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=arr=>arr[Math.floor(rand()*arr.length)];
  const grain=stoneGrain(rand);
  const rock=new THREE.MeshStandardMaterial({name:'Weathered limestone and grit',map:grain,bumpMap:grain,bumpScale:.018,vertexColors:true,roughness:.97});
  const core=new THREE.MeshStandardMaterial({name:'Dark earth and lime',vertexColors:true,roughness:1});
  const stems=new THREE.MeshStandardMaterial({name:'Ivy runners',vertexColors:true,roughness:.85});
  const leaves=new THREE.MeshStandardMaterial({name:'Ivy | waxed leaf and rib',vertexColors:true,roughness:.66,side:THREE.DoubleSide});
  const cold=[0x81837a,0x7f827f,0x727e7e,0x91897c,0x939186,0x8b8076];
  const warm=[0xac9d82,0xb89b7d,0xb0a691,0xb59c82,0xa39078,0x887f73,0xa3a296,0xaba292];
  const cap=[0xb7a586,0xb6ae91,0xa99a85,0xc4ac8e,0xa2927c,0xaba792,0x909684];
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

  // L and R are the bed edges. Four different heels and the two bulging
  // faces are cut independently. Stones at the module ends have a plumb cut.
  function boulder(L,R,bl,br,tl,tr,depth,tone,crown=false){
    const shape=[],index=[];
    const w=R-L,h=(tl-bl+tr-br)*.5;
    const k=()=>.07+rand()*.16;
    const a=k(),b=k(),c=k(),d=k(),m=()=>.38+rand()*.24;
    const heel=[[a,0],[m(),0],[1-b,0],[1,b],[1,m()],[1,1-c],[1-c,1],[m(),1],[d,1],[0,1-d],[0,m()],[0,a]];
    const shift=(rand()-.5)*.035, tilt=(rand()-.5)*.035;
    const apex=rand()*.16+.37;
    const ring=(side,z,inset)=>{
      for(const [u,v] of heel){
        const du=inset*(.92+rand()*.16), q=u+du*(1-2*u),s=v+du*(1-2*v);
        const x=L+q*w+(L===-2||R===2?0:shift*(s-.5));
        const y0=bl+(br-bl)*q, y1=tl+(tr-tl)*q;
        let y=y0+s*(y1-y0)+tilt*(q-.5)*Math.sin(Math.PI*s);
        if(crown) y+=s*s*(.027-.053*Math.abs(apex-u));
        const z1=side*(depth*z+(rand()-.5)*.015-.015*s);
        shape.push(x,y,z1);
      }
    };
    ring(-1,1,.22);
    ring(-1,.944,.076);
    ring(-1,.81,0);
    ring(1,.81,0);
    ring(1,.944,.076);
    ring(1,1,.22);
    const mid=(tl+tr+bl+br)*.25,center=L+(.43+rand()*.14)*w;
    shape.push(center,mid,-depth-.006,center,mid,depth+.006);
    for(let i=0;i<12;i++){
      const j=(i+1)%12;
      index.push(72,j,i,73,60+i,60+j);
      for(let r=0;r<5;r++){
        const a=i+12*r,b=j+12*r;
        index.push(a,b,a+12,a+12,b,b+12);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(shape,3));
    g.setIndex(index);
    g.computeVertexNormals();
    const s=g.toNonIndexed(),smooth=s.attributes.normal.clone();
    s.computeVertexNormals();
    const face=s.attributes.normal;
    const u=new THREE.Vector3(),v=new THREE.Vector3();
    for(let i=0;i<face.count;i++){
      u.fromBufferAttribute(face,i).lerp(v.fromBufferAttribute(smooth,i),.47).normalize();
      face.setXYZ(i,u.x,u.y,u.z);
    }
    add(s,rock,tone,crown?.38:.30);
  }

  // Three shifting courses with a few doubled pinnings where the bed widens.
  const rows=[
    [-2,-1.43,-.91,-.36,.35,.74,1.32,2],
    [-2,-1.63,-1.19,-.55,.06,.49,.97,1.54,2],
    [-2,-1.37,-.97,-.31,.24,.8,1.28,1.64,2],
    [-2,-1.78,-1.61,-1.39,-1.2,-1.03,-.81,-.61,-.45,-.23,.02,.22,.39,.65,.81,.975,1.15,1.35,1.62,1.77,2]
  ];
  const level=(x,k)=>[0,.293+.023*Math.sin(2*Math.PI*x),.533+.02*Math.sin(5*Math.PI*x/2),.744+.013*Math.sin(3*Math.PI*x)][k];
  add(new RoundedBoxGeometry(3.968,.746,.379,1,.012).translate(0,.375,0),core,0x565347,.27);
  for(let k=0;k<4;k++){
    const row=rows[k];
    for(let i=0;i<row.length-1;i++){
      const L=row[i],R=row[i+1],bl=level(L,k),br=level(R,k);
      const d=[.298,.274,.251,.272][k]+(rand()-.5)*.022;
      if(k===3){
        const top=.941+rand()*.082, tilt=.071*(rand()-.5);
        boulder(L,R,bl,br,top+tilt,top-tilt,d,pick(cap),true);
      }else{
        const tl=level(L,k+1),tr=level(R,k+1);
        const color=pick(rand()<(k===0?.75:.43)?cold:warm);
        if ((k===0&&i===2)||(k===1&&[0,5].includes(i))||(k===2&&i===4)){
          boulder(L,R,bl,br,bl*.49+tl*.51,br*.53+tr*.47,d-.003,color);
          boulder(L,R,bl*.49+tl*.51,br*.53+tr*.47,tl,tr,d,pick(warm));
        } else boulder(L,R,bl,br,tl,tr,d,color);
      }
    }
  }

  // Ivy roots between coping stones. Each leaf is a shallow, lobed fan with
  // its own folded blade, raised midrib, and a little stalk back to the runner.
  const leafColors=[0x556f42,0x657f42,0x4e6b43,0x507545,0x74894b,0x748342,0x859448];
  const vec=(...p)=>new THREE.Vector3(...p);
  function twig(a,b,r,s,c=0x655537,material=stems){
    const dir=b.clone().sub(a),mid=a.clone().lerp(b,.5);
    const rot=new THREE.Quaternion().setFromUnitVectors(vec(0,1,0),dir.clone().normalize());
    add(new THREE.CylinderGeometry(s,r,dir.length(),5).applyQuaternion(rot).translate(...mid),material,c);
  }
  function leaf(base,angle,size,side){
    const u=vec(Math.cos(angle),Math.sin(angle),.22*side*(rand()-.5));
    const down=vec(Math.sin(angle),-Math.cos(angle),.23*side);
    const p=(a,b,d)=>base.clone().addScaledVector(u,a*size).addScaledVector(down,b*size).add(vec(0,0,d*size*side));
    const ring=[[0,0],[-.35,-.12],[-.29,.14],[-.57,.28],[-.29,.47],[-.26,.63],[0,1],[.26,.63],[.29,.47],[.57,.28],[.29,.14],[.35,-.12]];
    const pts=ring.map(([x,y])=>p(x,y,-Math.abs(x)*.08+rand()*.05));
    const blade=[],ridge=p(0,.32,.11);
    for(let i=0;i<12;i++) blade.push(...ridge,...pts[i],...pts[(i+1)%12]);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(blade,3));
    g.computeVertexNormals();
    const col=rand()<.06?0x988441:pick(leafColors);
    add(g,leaves,col,.22);
    const midrib=new THREE.Color(col).lerp(new THREE.Color(0xc0b862),.48);
    twig(base,ridge,size*.019,size*.013,midrib,leaves);
    twig(ridge,p(0,.82,.043),size*.013,size*.003,midrib,leaves);
  }
  function runner(x,y,drop,reach,side,count){
    const phase=rand()*Math.PI;
    const trace=t=>{
      const h=y-drop*t;
      return vec(x+reach*t+.036*Math.sin(t*6+phase),h,side*(.276+.032*(1-h)+.008*Math.sin(phase+t*9)));
    };
    const start=trace(0);
    twig(vec(x,y,.17*side),start,.008,.006);
    let a=start;
    for(let j=1;j<=count;j++){
      const b=trace(j/count);
      twig(a,b,.006,.004);
      for(const flip of [-1,1]){
        const origin=a.clone().lerp(b,flip===1?.2:.75);
        const base=origin.clone().add(vec(flip*(.013+rand()*.026),.02*rand(),(.021+rand()*.012)*side));
        twig(origin,base,.003,.002);
        const len=(.09+rand()*.05)*(1-.35*j/count);
        leaf(base,flip*(.19+rand()*.95),len,side);
      }
      a=b;
    }
    leaf(a,.3,.072,side);
  }
  runner(-1.03,.938,.63,.23,1,9);
  runner(-1.03,.917,.39,-.19,1,6);
  runner(-.81,.911,.257,.14,1,4);
  runner(1.35,.89,.4,-.14,1,6);
  runner(1.35,.91,.17,.13,1,3);
  runner(1.35,.891,.37,.17,-1,6);
  runner(-.81,.92,.55,-.26,-1,8);
  // Sparse tufts take root in the pockets of soil between upright copes.
  function fescue(x,z,h){
    for(let k=-3;k<=3;k++){
      const foot=vec(x,.91,z+.045*(rand()-.5));
      const tip=vec(x+k*.042*rand(),1+h*(.6+.4*rand())-.02*Math.abs(k),z+.098*(rand()-.5));
      const knee=foot.clone().lerp(tip,.56).add(vec(-k*.008,.026,0));
      const offset=vec(.009,.001,(rand()-.5)*.02);
      const pts=[foot.clone().sub(offset),foot.clone().add(offset),knee.clone().sub(offset),knee.clone().add(offset),tip];
      const g=new THREE.BufferGeometry().setFromPoints(pts);
      g.setIndex([0,1,2,2,1,3,2,3,4]);
      g.computeVertexNormals();
      add(g,leaves,pick([0x768345,0x696e33,0xa9a156,0x8a9141]),.46);
    }
  }
  fescue(-1.03,.119,.166);
  fescue(-.81,.074,.084);
  fescue(.65,-.072,.09);
  fescue(1.35,.108,.127);
  return finish();
}
