import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Sill-centre pivot (0,0,0), +Z to street. Clear opening 1.20 x 2.30 m,
// semicircular soffit springing at 2.30 m, apex 2.90 m. Brickwork 0.35 m deep.
// The 0.375 m jambs and 0.125 m courses line up with a factory wall.
export const view=[.46,.262,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Open round-headed brick portal';
  const batches=new Map();
  const material=(name,color,roughness=.84)=>new THREE.MeshStandardMaterial({name,color,roughness,vertexColors:true});
  const mortar=material('Recessed lime mortar',0xc1aa8e,.97);
  const common=material('Red-orange kiln brick',0xa7543c);
  const blush=material('Light fired brick',0xb86243);
  const red=material('Iron-rich burnt brick',0x91432f);
  const dressed=material('Rubbed arch brick',0xb9583d);
  const bullnose=material('Salt glazed terracotta drip',0x8f412c,.58);
  const stone=material('Warm granite',0x998f80,.78);
  const lightStone=material('Tooled granite',0xb1a48c,.76);
  const recess=material('Granite necking',0x766b5b,.86);
  let seed=85357;
  function rand(){seed=Math.imul(seed,1664525)+1013904223|0; return (seed>>>0)/4294967296}
  const brickTones=[common,common,blush,common,red,common,blush,common];
  const clay=()=>brickTones[Math.floor(rand()*brickTones.length)];

  // Rhythmic local variations in firing and edge wear. Planar UVs at one tile/m.
  function add(mat,g,mix=1){
    if(g.index)g=g.toNonIndexed();
    const a=g.getAttribute('position'), n=g.getAttribute('normal');
    const uv=[],rgb=[];
    for(let i=0;i<a.count;i+=3){
      const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
      const axis=nx>ny&&nx>nz?0:ny>nz?1:2;
      for(let j=i;j<i+3;j++){
        const x=a.getX(j),y=a.getY(j),z=a.getZ(j);
        const fleck=.021*Math.sin(85*x+29*y+7*z)+.018*Math.sin(37*y+79*z-21*x);
        const tone=(.86+.14*Math.min(1,y*1.63)+fleck+.048*n.getY(j))*mix;
        rgb.push(tone,tone*(.998+.009*Math.cos(x*11)),tone*(.993+.017*Math.sin(y*9)));
        uv.push(axis===0?z:x,axis===1?z:y);
      }
    }
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    if(!batches.has(mat))batches.set(mat,[]);
    batches.get(mat).push(g);
  }
  function block(mat,x,y,z,w,h,d,b=0,gain=1){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    add(mat,g.translate(x,y,z),gain);
  }
  // Horizontal bed profiles, with a clipped arris on each of the four corners.
  function course(s,mat,levels){
    const rings=levels.map(([y,inset,outset,d,c])=>{
      const a=s>0?inset:-outset,b=s>0?outset:-inset;
      return [[a+c,y,-d],[b-c,y,-d],[b,y,-d+c],[b,y,d-c],[b-c,y,d],[a+c,y,d],[a,y,d-c],[a,y,-d+c]];
    });
    const pts=[];
    for(let k=1;k<rings.length;k++){
      const l=rings[k-1],u=rings[k];
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        pts.push(...l[i],...u[i],...u[j],...l[i],...u[j],...l[j]);
      }
    }
    const l=rings[0],u=rings[rings.length-1];
    for(let i=1;i<7;i++)pts.push(...l[0],...l[i],...l[i+1],...u[0],...u[i+1],...u[i]);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    g.computeVertexNormals();
    add(mat,g);
  }
  for(const s of [-1,1]){
    course(s,stone,[[0,.606,1.043,.22,.021],[.012,.6,1.056,.231,.021],[.098,.6,1.056,.231,.021],[.128,.6,1.025,.203,.022]]);
    course(s,recess,[[.128,.61,1.018,.198,.018],[.139,.61,1.018,.198,.018]]);
    course(s,stone,[[.139,.606,1.013,.192,.018],[.151,.6,1.025,.205,.024],[.315,.6,1.025,.205,.024],[.352,.6,.987,.178,.016]]);
    course(s,lightStone,[[.352,.604,.988,.18,.015],[.363,.6,.993,.187,.015],[.375,.6,.993,.187,.015]]);
    block(mortar,s*.7875,1.25,0,.362,1.75,.336);
    // Alternating through headers and paired stretchers preserve the bond at the reveals.
    for(let row=0;row<14;row++){
      const y=.4375+row*.125;
      const outer=(row+(s<0?1:0))%2===0;
      const header=outer?.91525:.65975,stretcher=outer?.7225:.8525;
      const h=.114+rand()*.002;
      block(clay(),s*header,y,0,.1195,h,.35,.007,.95+.095*rand());
      for(const face of [-1,1]){
        block(clay(),s*stretcher,y,face*.089,.245,h,.172,.007,.947+.109*rand());
      }
    }
    // Splayed stone imposts carry the arch without encroaching on the clear span.
    course(s,recess,[[2.125,.605,.97,.17,.011],[2.147,.605,.97,.17,.011]]);
    course(s,stone,[[2.147,.604,.974,.172,.012],[2.162,.6,1.006,.19,.014],[2.18,.6,1.006,.19,.014],[2.227,.6,1.043,.223,.022]]);
    course(s,recess,[[2.227,.603,1.032,.211,.012],[2.239,.603,1.032,.211,.012]]);
    course(s,lightStone,[[2.239,.603,1.046,.229,.019],[2.252,.6,1.058,.238,.019],[2.288,.6,1.058,.238,.019],[2.3,.6,1.046,.226,.019]]);
  }

  // Radial joints are cut through the full arch depth, including the intrados.
  const half=Math.PI/2, spring=2.3;
  function wedge(mat,a,b,inner,outer,depth,bevel,parts,gain=1){
    const contour=[];
    const arc=(t,r)=>new THREE.Vector2(r*Math.sin(t),spring+r*Math.cos(t));
    for(let i=0;i<=parts;i++)contour.push(arc(a+(b-a)*i/parts,inner));
    for(let i=parts;i>=0;i--)contour.push(arc(a+(b-a)*i/parts,outer));
    const shape=new THREE.Shape(contour);
    const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1});
    add(mat,g.translate(0,0,-depth/2),gain);
  }
  wedge(mortar,-half,half,.609,.946,.334,0,64);
  wedge(mortar,-half,half,.858,.997,.369,0,64);
  const keyAngle=.13;
  for(const s of [-1,1]){
    // Deep first ring, tighter outer hood and projecting water table.
    for(let k=0;k<9;k++){
      const t=(half-keyAngle)/9;
      const start=keyAngle+t*k+.014,finish=keyAngle+t*(k+1)-.014;
      const a=s<0?-finish:start,b=s<0?-start:finish;
      wedge(k%3===2?common:dressed,a,b,.608,.84,.344,.006,3,.938+rand()*.137);
    }
    for(let k=0;k<6;k++){
      const t=(half-keyAngle)/6;
      const start=keyAngle+t*k+.012,finish=keyAngle+t*(k+1)-.012;
      const a=s<0?-finish:start,b=s<0?-start:finish;
      wedge(k%3===0?red:common,a,b,.86,.968,.376,.006,4,.946+rand()*.101);
      wedge(bullnose,a,b,.96,1.004,.405,.007,4,.965+rand()*.064);
    }
  }
  // Broad dressed keystone and a smaller proud chisel face on both elevations.
  wedge(stone,-.121,.121,.614,1.038,.443,.011,5);
  wedge(lightStone,-.088,.088,.672,.994,.471,.008,4);
  for(const [m,parts] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(parts,false),m);
    mesh.name=m.name;
    root.add(mesh);
  }
  return root;
}
