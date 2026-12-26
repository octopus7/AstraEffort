import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 4 m factory wall along X, centered on Z. Floor datum y=0; street at +Z.
// Repeat at x=+/-2 m. 32 courses, 250 x 125 mm bond, 350 mm field thickness.
// Granite jambs, folded weather strips and the slip dogs stand proud of the face.
export const view=[.57,.26,1];
export function createProp(){
  const pi = Math.PI;
  const pieces = new Map();
  function mat(name, color, metalness=.32, roughness=.52) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  function part(g,m,x,y,z,rot) {
    if (rot) {
      if (rot.isQuaternion) g.applyQuaternion(rot);
      else g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    }
    g.translate(x,y,z);
    if (!pieces.has(m)) pieces.set(m,[]);
    pieces.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function finish() {
    const root=new THREE.Group();
    root.name="Factory wall expansion joint";
    for(const [m,parts] of pieces){
      const mesh=new THREE.Mesh(mergeGeometries(parts),m);
      mesh.name=m.name;
      root.add(mesh);
    }
    return root;
  }
  function box(m,x,y,z,w,h,d,r=0,rot) {
    part(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,rot);
  }
  function cyl(m,x,y,z,r,h,axis='z',n=16,r2=r) {
    const rot=axis==='z'?[pi/2,0,0]:axis==='x'?[0,0,-pi/2]:null;
    part(new THREE.CylinderGeometry(r2,r,h,n),m,x,y,z,rot);
  }
  function plate(m,x,y,z,pts,depth,r=.007,axis='z'){
    const path=new THREE.Shape(pts.map(([u,v])=>new THREE.Vector2(axis==='x'?-u:u,v)));
    const g=new THREE.ExtrudeGeometry(path,{depth:depth-2*r, bevelEnabled:!!r,bevelSize:r,bevelThickness:r,bevelSegments:1,steps:1});
    g.translate(0,0,-depth/2+r);
    part(g,m,x,y,z,axis==='x'?[0,pi/2,0]:null);
  }

  let state=536;
  function random(){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  }

  // A small kiln atlas, varied at three scales. Each cell covers one brick.
  // Assign cells by hand-laid course rather than tiling noise over the joints.
  function kiln(){
    const w=512,h=256,data=new Uint8Array(w*h*4);
    const grades=[[167,84,60],[173,87,61],[162,78,56],[177,91,62],
      [161,81,60],[167,86,63],[159,77,54],[170,85,59],
      [166,83,59],[176,90,64],[162,82,62],[171,81,56],
      [175,94,69],[153,74,56],[169,86,62],[171,86,60]];
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const g=grades[(j>>6)*4+(i>>7)], u=(i%128)/128, v=(j%64)/64;
      const bloom=2.45*Math.sin(.062*i+.111*j)+1.85*Math.cos(.147*i-.137*j)+1.6*Math.sin(.36*i+.55*j);
      const edge=Math.min(1,11*Math.min(u,1-u,v,1-v));
      const fleck=random(), t=bloom+11*(random()-.5)+(edge-1)*10+(fleck<.016?-17:fleck>.988?21:0);
      const k=4*(i+j*w);
      data[k]=g[0]+t; data[k+1]=g[1]+.97*t; data[k+2]=g[2]+.83*t; data[k+3]=255;
    }
    const tex=new THREE.DataTexture(data,w,h);
    tex.name="Hand pressed clay with pale inclusions";
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.magFilter=THREE.LinearFilter; tex.minFilter=THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps=true; tex.needsUpdate=true;
    return tex;
  }
  const clay=mat('Iron red pressed brick',0xffffff,0,.89);
  clay.map=kiln();
  const lime=mat('Warm recessed lime joints',0xbba58b,0,.99);
  const rim=mat('Brick returns',0x9e503a,0,.86);
  const granite=[mat('Warm granite',0x998f80,.01,.85),mat('Fresh dressed granite',0xa39886,.02,.86),
    mat('Soot stained granite',0x8c8376,.02,.88),mat('Buff stone',0xa19682,.02,.87)];
  const packing=mat('Tarred oakum joint',0x312f2c,.02,.97);
  const green=mat('Weathered copper flashing',0x3e7772,.39,.59);
  const deep=mat('Deep green oxidised returns',0x255052,.37,.57);
  const lip=mat('Polished copper hems',0xad693d,.61,.43);
  const brass=mat('Brass nuts',0xd6994e,.63,.37);
  const iron=mat('Blue iron slip dogs',0x394d52,.58,.4);
  const steel=mat('Worn pin and slot',0x87908c,.67,.39);
  const recess=mat('Slot shadow',0x243239,.51,.56);
  const sides=[-1,1];

  // Two independent beds. The outer arrises are real chipped bevels with
  // random variation in depth, shoulder width and firing tone. The unseen
  // backs of the bricks terminate inside the mortar.
  const pos=[],uv=[];
  function brick(l,r,b,t,facade){
    const atlas=Math.floor(random()*16);
    const z=.1724+.0026*random(), bevel=.003+.002*random();
    const corners=[1,1,1,1].map(()=>.002+.006*random());
    const edge=(inset,h)=>{
      const x=l+inset,y=b+inset,x2=r-inset,y2=t-inset;
      return [[x+corners[0],y],[x2-corners[1],y],[x2,y+corners[1]],[x2,y2-corners[2]],
        [x2-corners[2],y2],[x+corners[3],y2],[x,y2-corners[3]],[x,y+corners[0]]].map(([u,v])=>[u,v,facade*h]);
    };
    const e=edge(0,.167), top=edge(bevel,z);
    function tri(a,c,d){
      for(const [x,y,h] of (facade===1?[a,c,d]:[a,d,c])){
        pos.push(x,y,h);
        uv.push(((atlas%4)+.012+.976*(x-l)/(r-l))/4,((atlas>>2)+.021+.958*(y-b)/(t-b))/4);
      }
    }
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      tri(e[i],e[j],top[j]); tri(e[i],top[j],top[i]);
      if(i>0&&i<7)tri(top[0],top[i],top[j]);
    }
  }
  for(const s of sides){
    box(lime,s*1.012,1.999,0,1.968,3.998,.336);
    for(let row=0;row<32;row++){
      const y=row*.125;
      const start=(row>>1)%2?.375:.25;
      for(let a=start;a<1.9999;) {
        const len=Math.min(2-a, a===start && ((row+(row>>1))%2===1)?.125:.25);
        const b=a+len;
        const l=Math.min(s*a,s*b)+.004, r=Math.max(s*a,s*b)-.004;
        for(const t of sides)brick(l,r,y+.004,y+.121,t);
        if(row===31) box(rim,(l+r)/2,3.997,0,r-l,.006,.336);
        a=b;
      }
      box(rim,s*1.997,y+.0625,0,.006,.116,.335);
    }
    // Alternating through-stones interlock the corners with the brick bond.
    for(let i=0;i<16;i++){
      const width=(i%2?.375:.25)-.035;
      const g=i===0?granite[2]:granite[Math.floor(random()*4)];
      box(g,s*(.028+width/2),i*.25+.125,0,width,.24,.371+.005*random(),.011);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  part(g,clay,0,0,0);

  box(packing,0,2,0,.057,4,.312);
  // Paired folded hems make a narrow, continuous, dark movement reveal.
  for(const t of sides){
    for(const s of sides){
      box(deep,s*.073,2,t*.189,.103,4,.009);
      box(green,s*.072,2,t*.196,.087,4,.011);
      box(deep,s*.027,2,t*.185,.016,4,.066);
      cyl(lip,s*.028,2,t*.215,.009,4,'y',8);
      box(lip,s*.117,2,t*.203,.009,4,.006);
      for(let k=0;k<8;k++){
        const y=.119+k*.5;
        cyl(deep,s*.086,y,t*.202,.023,.012,'z',6);
        cyl(brass,s*.086,y,t*.212,.014,.013,'z',6);
      }
      for(const y of [1,2,3]){
        box(deep,s*.076,y,t*.203,.091,.044,.005);
        box(green,s*.076,y+.006,t*.209,.091,.023,.008);
      }
    }

    // The left end of each slip dog is fixed. The right stud bears on a
    // washer and travels in a slot, allowing relative horizontal movement.
    for(const y of [.375,1.375,2.375,3.375]){
      for (const s of sides){
        box(deep,s*.222,y,t*.197,.153,.144,.035);
        box(iron,s*.222,y,t*.214,.132,.115,.023);
      }
      plate(iron,0,y,t*.233,[[-.302,-.036],[-.27,-.064],[-.177,-.064],[-.121,-.042],[.121,-.042],[.176,-.064],[.291,-.064],[.324,-.034],[.324,.034],[.291,.064],[.176,.064],[.121,.042],[-.121,.042],[-.177,.064],[-.27,.064],[-.302,.036]],.024,.004);
      box(steel,-.02,y+.036,t*.245,.193,.009,.006);
      box(recess,.221,y,t*.247,.155,.058,.008);
      for(const s of sides){
        cyl(steel,s*.223,y,t*.254,.043,.011,'z',10);
        cyl(brass,s*.223,y,t*.267,.031,.019,'z',6);
        cyl(iron,s*.223,y,t*.278,.016,.009,'z',6);
      }
    }
  }
  return finish();
}
