import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Straight retaining wall. Module along X between ±2 m, earth on -Z,
// 960 mm base, 2.25 m coping level. The return has an identical section.
export const view=[.48,.4,1];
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
    const v=224+field[i]*1.55+(rand()-.5)*30-(rand()<.032?45:0);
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
  let seed=239907;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=arr=>arr[Math.floor(rand()*arr.length)];
  const grain=stoneGrain(rand);
  function mat(name,roughness,metalness,map=null) {
    return new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,map,bumpMap:map,bumpScale:.017});
  }
  const granite=mat('Rusticated blue whinstone',.91,0,grain);
  const buff=mat('Dressed sandstone',.82,0,grain);
  const grout=mat('Recessed lime and ash mortar',.99,0,grain);
  const iron=mat('Weathered green-black cast iron',.56,.5), bronze=mat('Old copper alloy',.44,.68);
  const blocks=[0x8f9186,0x798687,0x958e81,0x8d938e,0x8e9591,0x858a89,0x727e81,0x7d878a];
  const damp=[0x576a6a,0x606f6e,0x6b7470,0x6f7874,0x687475];
  const pale=[0xc4b297,0xb9a991,0xcab89e,0xbba989];
  const green=0x365253, black=0x263a3b, copper=0xb08149;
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
      let tint=c;
      if (m===granite) {
        const salt=THREE.MathUtils.clamp((.74-v.y)/.65,0,1);
        const water=Math.abs(Math.abs(v.x-.08)-1);
        const streak=Math.max(0,1-water/.25)*Math.min(1,salt*2.2)*(v.z>.29?1:0);
        tint=c.clone().lerp(new THREE.Color(0x556354),salt*.27);
        tint.multiplyScalar(1-.49*streak);
      }
      data.color.push(tint.r*f,tint.g*f,tint.b*f);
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

  // Work in the plane of one wall. The main face has a 1:9 batter.
  let turn=0;
  const face=y=>.414-y/9;
  function place(g,m,col,shade=0) {
    add(g.rotateY(turn),m,col,shade);
  }
  function cut(x,y,z,w,h,d,r,m,c) {
    const g=new RoundedBoxGeometry(w,h,d,1,r);
    place(g.translate(x,y,z),m,c,.14);
  }
  function solid(x,y,z,w,h,d,m,c) {
    place(new THREE.BoxGeometry(w,h,d).translate(x,y,z),m,c,.08);
  }
  function strip(edges,base,h,back,front,r,m,palette) {
    for(let i=1;i<edges.length;i++) {
      const a=edges[i-1],b=edges[i];
      cut((a+b)/2,base+h*.5,(front+back)/2,b-a-.003,h,front-back,r,m,pick(palette));
    }
  }
  function shell(tri) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(tri,3));
    g.computeVertexNormals();
    return g;
  }

  // Broken quarry faces surrounded by a narrow, tooled margin.
  // Four little cuts, with an occasional larger flake, vary the silhouettes.
  function ashlar(L,R,b,t,color) {
    const cuts=Array.from({length:4},()=>.015+.022*rand()+(rand()<.17?.034:0));
    const q=Array.from({length:4},()=>.31+rand()*.38);
    const rough=Array.from({length:12},()=>rand());
    const width=R-L,height=t-b;
    function rim(inset,z,breaks=0) {
      const x=L+inset,r=R-inset,y=b+inset,s=t-inset;
      const [a,d,e,f]=cuts.map(k=>Math.min(k,.15*(s-y),.16*(r-x)));
      return [[x+a,y],[x+(r-x)*q[0],y],[r-d,y],[r,y+d],[r,y+(s-y)*q[1]],[r,s-e],
              [r-e,s],[x+(r-x)*q[2],s],[x+f,s],[x,s-f],[x,y+(s-y)*q[3]],[x,y+a]].map(([u,v],i)=>{
        const dx=breaks*(rough[(i+5)%12]-.5),dy=breaks*(rough[(i+2)%12]-.5);
        return [u+dx,v+dy,z===null?-.451:face(v+dy)+z+breaks*rough[i]];
      });
    }
    const push=(out,a,c)=>{for(let i=0;i<12;i++){
      const j=(i+1)%12;
      out.push(...a[i],...a[j],...c[i],...c[i],...a[j],...c[j]);
    }};
    const cap=(out,a,center,front)=>{for(let i=0;i<12;i++){
      out.push(...a[i],...a[(i+(front?1:11))%12],...center);
    }};
    const z=(rand()-.5)*.012;
    const a=rim(.013,null),d=rim(.002,-.019),e=rim(.015,z),f=rim(.032,z),h=rim(.058,.017+z,.016);
    let tri=[];
    cap(tri,a,[L+.5*width,b+.5*height,-.451],false);
    push(tri,a,d);
    place(shell(tri),granite,new THREE.Color(color).multiplyScalar(.82),.13);
    tri=[];
    push(tri,d,e);
    push(tri,e,f);
    place(shell(tri),granite,new THREE.Color(color).multiplyScalar(1.16),.21);
    tri=[];
    push(tri,f,h);
    const flat=h.map(([x,y,v],i)=>{
      const u=L+width*.5+(x-L-width*.5)*(.745+.015*rand());
      const w=b+height*.5+(y-b-height*.5)*(.63+.025*rand());
      return [u,w,face(w)+z+.029+rough[(i+4)%12]*.006];
    });
    push(tri,h,flat);
    const yc=b+height*(.4+.2*rand());
    cap(tri,flat,[L+width*(.42+.16*rand()),yc,face(yc)+z+.033+rand()*.004],true);
    place(shell(tri),granite,color,.2);
  }

  // Spin hardware out from the battered face, including its slight inclination.
  function disk(x,y,z,ra,rb,depth,m,c,sides=24) {
    const g=new THREE.CylinderGeometry(rb,ra,depth,sides);
    place(g.rotateX(Math.PI/2-Math.atan(1/9)).translate(x,y,z),m,c);
  }
  function collar(x,y,z,r,s,m,c) {
    const g=new THREE.TorusGeometry(r,s,6,24);
    place(g.rotateX(-Math.atan(1/9)).translate(x,y,z),m,c);
  }
  function drain(x,y) {
    const z=face(y);
    disk(x,y,z+.012,.193,.181,.096,iron,black);
    disk(x,y,z+.068,.177,.169,.026,iron,green);
    disk(x,y,z+.083,.126,.126,.005,iron,0x161f20);
    collar(x,y,z+.085,.121,.011,bronze,0x9e7146);
    for (let k=0;k<6;k++) {
      const a=(k+.5)*Math.PI/3,dy=.148*Math.sin(a);
      disk(x+.148*Math.cos(a),y+dy,z+.088-dy/9,.014,.012,.017,bronze,copper,6);
    }
    for (let i=-2;i<=2;i++) {
      const g=new RoundedBoxGeometry(.017,Math.sqrt(.118**2-(.038*i)**2)*2,.019,1,.004);
      place(g.rotateX(-Math.atan(1/9)).translate(x+.038*i,y,z+.091),iron,green);
    }
  }

  // Cast wall anchor. A projecting boss protects the end of the tie rod.
  function anchor(x,y) {
    const z=face(y)+.047;
    const ring=[];
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,r=(i%2?.105:.228);
      ring.push(new THREE.Vector2(r*Math.cos(a),r*Math.sin(a)));
    }
    const g=new THREE.ExtrudeGeometry(new THREE.Shape(ring),{depth:.022,bevelThickness:.009,bevelSize:.009,bevelSegments:2});
    place(g.rotateX(-Math.atan(1/9)).translate(x,y,z-.012),iron,green,.14);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      const rib=new RoundedBoxGeometry(.153,.016,.016,1,.006);
      place(rib.translate(.116,0,.019).rotateZ(a).rotateX(-Math.atan(1/9)).translate(x,y,z),iron,0x476864);
    }
    disk(x,y,z+.025,.086,.073,.036,iron,black);
    disk(x,y,z+.05,.066,.058,.039,bronze,copper,6);
    disk(x,y,z+.075,.032,.029,.022,iron,0x604935,12);
  }

  // Cast-iron dovetail cramps let into lead across alternate coping joints.
  function cramp(x) {
    const outline=[[-.116,-.046],[0,-.021],[.116,-.046],[.116,.046],[0,.021],[-.116,.046]];
    const path=new THREE.Shape(outline.map(([u,v])=>new THREE.Vector2(u,v)));
    const g=new THREE.ExtrudeGeometry(path,{depth:.005,bevelThickness:.002,bevelSize:.002,bevelSegments:1});
    place(g.rotateX(-Math.PI/2).translate(x,2.248,-.123),iron,0x545950);
  }
  function backing(a,b) {
    const g=new THREE.BoxGeometry(b-a,1.73,1);
    const p=g.attributes.position;
    for (let i=0;i<p.count;i++) {
      const y=p.getY(i)+1.075;
      p.setZ(i,p.getZ(i)>0?face(y)-.05:-.43);
    }
    g.computeVertexNormals();
    place(g.translate((a+b)/2,1.075,0),grout,0x5c605b);
  }
  root.name='Dock embankment | battered retaining wall';
  backing(-2,2);
  solid(0,.112,-.004,4,.224,.893,grout,0x56615e);
  strip([-2,-1.12,-.35,.56,1.29,2],0,.229,-.48,.48,.024,granite,damp);

  const bond=[
    [-2,-1.29,-.56,.21,.8,1.36,2],
    [-2,-1.62,-.92,-.17,.53,1.08,1.68,2],
    [-2,-1.34,-.62,.06,.78,1.4,2],
    [-2,-1.57,-.9,-.34,.34,.97,1.73,2],
    [-2,-1.24,-.57,.1,.65,1.36,2]
  ];
  for (let row=0;row<bond.length;row++){
    const course=bond[row],b=.23+row*.34;
    for(let j=1;j<course.length;j++){
      const c=pick(row===0?damp:blocks);
      ashlar(course[j-1]+.003,course[j]-.003,b+.004,b+.336,c);
    }
  }
  // A double table projects over the battered face and casts a deep drip shadow.
  solid(0,2.067,-.077,4,.28,.644,grout,0x565852);
  strip([-2,-1.48,-.74,-.02,.77,1.49,2],1.93,.058,-.455,.248,.008,granite,damp);
  strip([-2,-.9,.02,.95,2],1.988,.082,-.459,.291,.012,buff,[0xa39987,0xa79d8e,0x989284]);
  strip([-2,-1.19,-.425,.425,1.19,2],2.07,.18,-.48,.34,.023,buff,pale);
  for(const x of [-1.19,1.19]) cramp(x);
  for(const x of [-.92,1.08]) drain(x,.57);
  anchor(0,1.42);
  return finish();
}
