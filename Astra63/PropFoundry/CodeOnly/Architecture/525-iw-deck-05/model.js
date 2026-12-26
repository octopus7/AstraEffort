import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Jack arch floor bay. Repeat 4 x 4 m with no gap, the street faces +Z.
// Paving datum y=0. Three cast girders run along Z below the walking surface.
export const view=[.39,-.535,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Twin brick jack arches and cast iron girders';
  const material=(name,color,metalness,roughness,vertexColors=false)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors});
  const clay=material('Red orange wedge brick',0xa7543c,.015,.81,true);
  const granite=material('Honed warm granite flags',0x998f80,.02,.74,true);
  const lime=material('Cream lime and sand mortar',0xcbb8a2,.01,.87);
  const ballast=material('Warm lime concrete spandrels',0xb39d84,.015,.82,true);
  const paint=material('Teal cast iron beams',0x255052,.45,.43);
  const edge=material('Scuffed flange ridges',0x497071,.48,.44);
  const soot=material('Dark iron joint lines',0x303e42,.6,.46);
  const rod=material('Blued wrought iron ties',0x506068,.65,.38);
  const washer=material('Iron oxide on washers',0x8e5a3d,.56,.53);
  const head=material('Worn steel bolt heads',0x929088,.69,.38);
  const PI=Math.PI;
  const bins=new Map();
  function insert(m,g){
    if(!bins.has(m)) bins.set(m,[]);
    bins.get(m).push(g.index?g.toNonIndexed():g);
  }
  // Each masonry course is batched, with independent tint and planar UVs.
  function masonry(mat){
    const pos=[],uv=[],tints=[];
    function tri(p,q,r,tone){
      const u=new THREE.Vector3(...q).sub(new THREE.Vector3(...p));
      const v=new THREE.Vector3(...r).sub(new THREE.Vector3(...p));
      const n=u.cross(v),a=Math.abs(n.x),b=Math.abs(n.y),c=Math.abs(n.z);
      for(const point of [p,q,r]){
        const [x,y,z]=point;
        pos.push(x,y,z);
        if(a>b&&a>c)uv.push(z,y);
        else if(b>c)uv.push(x,z);
        else uv.push(x,y);
        tints.push(tone[0],tone[1],tone[2]);
      }
    }
    const quad=(a,b,c,d,t)=>{tri(a,b,c,t);tri(a,c,d,t)};
    // Rings run counterclockwise in XY, from the back of the brick to its face.
    function solid(rings,tone){
      const first=rings[0],last=rings.at(-1),n=first.length;
      for(let i=1;i<n-1;i++){
        tri(first[0],first[i+1],first[i],tone);
        tri(last[0],last[i],last[i+1],tone);
      }
      for(let j=1;j<rings.length;j++){
        const a=rings[j-1],b=rings[j];
        for(let i=0;i<n;i++){
          const k=(i+1)%n;
          quad(a[i],a[k],b[k],b[i],tone);
        }
      }
    }
    function finish(){
      const g=new THREE.BufferGeometry();
      for(const [name,values,size] of [['position',pos,3],['color',tints,3],['uv',uv,2]])
        g.setAttribute(name,new THREE.Float32BufferAttribute(values,size));
      g.computeVertexNormals();insert(mat,g);
    }
    return {quad,solid,finish};
  }
  const bricks=masonry(clay),fill=masonry(ballast),flags=masonry(granite);
  const variance=k=>{const v=Math.sin(k*17.73+6.54)*5284.899;return v-Math.floor(v)};
  function profile(mat,outline,z0,z1,b=0){
    const path=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(path,{depth:z1-z0-2*b,bevelSegments:1,bevelThickness:b,
      bevelSize:b,bevelEnabled:b>0,curveSegments:3});
    g.translate(0,0,z0+b);insert(mat,g);
  }
  function box(m,w,h,d,x,y,z,b=0){
    const a=w/2-b,t=h/2-b;
    profile(m,[[x-a,y-t],[x+a,y-t],[x+a,y+t],[x-a,y+t]],z-d/2,z+d/2,b);
  }
  function round(m,r,h,x,y,z,axis='y',n=10,r2=r) {
    const g=new THREE.CylinderGeometry(r2,r,h,n);
    if(axis==='x')g.rotateZ(-PI/2);
    if(axis==='z')g.rotateX(PI/2);
    g.translate(x,y,z);insert(m,g);
  }
  box(lime,4,.073,4,0,-.043,0);
  // Half-bonded granite flags. Flush upper faces, chipped bevels and recessed pointing.
  for(let j=0;j<8;j++){
    const z=-2+j*.5,shift=(j%2)*.25;
    for(let i=0;i<8+(j%2);i++){
      const x0=Math.max(-2,-2+.5*i-shift)+.003,x1=Math.min(2,-1.5+.5*i-shift)-.003;
      const id=i+j*11,v=.87+variance(id)*.24;
      const chamfer=.004+variance(id+173)*.004;
      const course=(y,t)=>[[x0+t,y,z+.497-t],[x1-t,y,z+.497-t],[x1-t,y,z+.003+t],[x0+t,y,z+.003+t]];
      flags.solid([course(-.071,0),course(-.007,0),course(0,chamfer)],
        [v*1.025,v,v*(.94+.1*variance(id+49))]);
    }
  }
  const half=.874, rise=.2655, radius=(half*half+rise*rise)/(2*rise);
  const alpha=Math.asin(half/radius), cy=-.219-radius;
  for(const side of [-1,1]){
    const center=side*.9525;
    const arc=(a,r)=>[center+r*Math.sin(a),cy+r*Math.cos(a)];
    const N=15,delta=alpha*2/N;
    // Recessed continuous mortar bed. The spandrels are lime concrete above the extrados.
    for(let k=0;k<N;k++){
      const a=-alpha+k*delta,b=a+delta;
      const left=arc(a,radius+.009),right=arc(b,radius+.009);
      profile(lime,[left,right,[right[0],-.080],[left[0],-.080]],-1.992,1.992);
      for(const s of [-1,1]){
        const p=arc(a,radius+.116),q=arc(b,radius+.116);
        const z=s*1.994;
        const front=[[...p,z],[...q,z],[q[0],-.079,z],[p[0],-.079,z]];
        if(s===-1)front.reverse();
        const v=.96+variance(k+80)*.066;
        fill.quad(...front,[v,v,v*.99]);
      }
    }
    for(const sign of [-1,1]){
      const pt=arc(alpha*sign,radius+.009);
      const end=center+sign*.893;
      const x0=Math.min(pt[0],end),x1=Math.max(pt[0],end);
      profile(lime,[[x0,-.482],[x1,-.482],[x1,-.079],[x0,-.079]],-1.991,1.991);
    }
    // Stagger the head joints through the barrel. Nominal bed 125 mm, length 250 mm.
    for(let j=0;j<16;j++){
      const z0=-2+.25*j+.004,z1=z0+.242;
      for(let k=0;k<N+j%2;k++){
        const start=-alpha+delta*(k-(j%2)*.5);
        const a=Math.max(-alpha,start)+.0023,b=Math.min(alpha,start+delta)-.0023;
        const id=j*62+k+(side+1)*14;
        const value=.784+variance(id+35)*.431, burnt=variance(id+72)-.5;
        const tone=[value*1.07,value*(1+.27*burnt),value*(.96+.31*burnt)];
        const bevel=.0028+variance(id+197)*.0022;
        const r=radius+variance(id+981)*.0014;
        // Four edge bevels around the exposed intrados. Wedges splay toward the top.
        const section=(z,t)=>[
          [...arc(a+bevel/r,r+t),z],[...arc(b-bevel/r,r+t),z],
          [...arc(b,r+bevel),z],[...arc(b,radius+.114),z],
          [...arc(a,radius+.114),z],[...arc(a,r+bevel),z]];
        bricks.solid([section(z0,bevel*.76),section(z0+bevel,0),
          section(z1-bevel,0),section(z1,bevel*.76)],tone);
      }
    }
  }
  bricks.finish();fill.finish();flags.finish();

  // The return along the bottom of each flange is cast, with a soft edge.
  for(const x of [-1.905,0,1.905]){
    const section=[[-.089,-.54],[.089,-.54],[.095,-.534],[.095,-.491],[.089,-.485],
      [.045,-.485],[.028,-.477],[.02,-.461],[.02,-.136],[.03,-.125],[.084,-.115],
      [.091,-.11],[.091,-.074],[-.091,-.074],[-.091,-.11],[-.084,-.115],[-.03,-.125],
      [-.02,-.136],[-.02,-.461],[-.028,-.477],[-.045,-.485],[-.089,-.485],[-.095,-.491],[-.095,-.534]];
    profile(paint,section.map(([u,v])=>[x+u,v]),-2,2);
    for(const t of [-1,1]){
      box(edge,.015,.006,4,x+t*.077,-.541,0,.0018);
      box(paint,.15,.377,.043,x,-.30,t*1.948,.008);
      box(edge,.104,.29,.009,x,-.3,t*1.971,.004);
      box(paint,.087,.261,.003,x,-.3,t*1.976,.001);
      for(const y of [-.177,-.426]){
        round(soot,.034,.008,x,y,t*1.978,'z',12);
        round(head,.025,.018,x,y,t*1.99,'z',6);
      }
      const z=t*1.207;
      box(soot,.167,.018,.29,x,-.543,z,.004);
      box(paint,.172,.022,.279,x,-.557,z,.005);
      for(const dx of [-.049,.049])for(const dz of [-.092,.092]){
        round(washer,.025,.006,x+dx,-.57,z+dz,'y',10);
        round(head,.019,.018,x+dx,-.58,z+dz,'y',6);
      }
      for(const u of [-1,1]){
        box(paint,.047,.352,.042,x+.036*u,-.301,z,.006);
        round(soot,.037,.016,x+.064*u,-.462,z,'x',12);
        round(rod,.031,.019,x+.078*u,-.462,z,'x',6);
      }
    }
    for(let j=0;j<8;j++){
      const z=(j-3.5)*.5;
      if(Math.abs(z)>1.11&&Math.abs(z)<1.34)continue;
      round(rod,.023,.012,x,-.545,z,'y',10,.029);
    }
  }
  // Tension rods tie the opposing springings together below the vault.
  for(const z of [-1.207,1.207]){
    round(rod,.016,3.971,0,-.462,z,'x',12);
    for(const s of [-1,1]){
      const x=s*.953;
      round(soot,.029,.146,x,-.462,z,'x',6);
      round(washer,.024,.022,x-.087,-.462,z,'x',8);
      round(washer,.024,.022,x+.087,-.462,z,'x',8);
    }
  }
  for(const [mat,geos] of bins){
    const mesh=new THREE.Mesh(mergeGeometries(geos),mat);
    mesh.name=mat.name;
    root.add(mesh);
  }
  return root;
}
