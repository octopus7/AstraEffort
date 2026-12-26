import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Factory cross joint. Centre on the 1 m grid, y=0 at the floor, +Z street.
// Four 2 m arms in ±X, ±Z. Full height 4 m, .35 m brickwork, flush end planes.
// The thicker iron and granite ties remain at the crossing.
export const view=[.68,1.27,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Four way bonded factory wall junction';
  const V=THREE.Vector3, half=Math.PI/2;
  const batches=new Map();
  let seed=72813;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const material=(name,color,metalness=0,roughness=.87,opts={})=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,...opts});
  const clay=material('Kiln fired red orange brick',0xa7543c,.02,.86,{vertexColors:true});
  const stone=material('Warm split granite',0x998f80,.04,.81,{vertexColors:true});
  const mortar=material('Recessed warm lime mortar',0xc7b8a0);
  const iron=material('Deep teal painted angle iron',0x255052,.52,.46);
  const shadow=material('Blackened steel backing',0x303f41,.54,.53);
  const trim=material('Worn cap edges',0x768282,.64,.41);
  const stud=material('Peened iron fasteners',0x948877,.62,.39);
  function add(m,geometry,angle=0){
    const b=geometry.index?geometry.toNonIndexed():geometry;
    b.rotateY(angle);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(b);
  }
  function box(m,x,y,z,w,h,d,q=0){
    add(m,new THREE.BoxGeometry(w,h,d).translate(x,y,z),q);
  }
  function bolt(x,y,z,r,q,top=false){
    const head=new THREE.CylinderGeometry(r*.86,r,.018,6);
    if(!top)head.rotateX(half);
    add(stud,head.translate(x,y,z),q);
  }
  // Paired chamfered faces share four reveals. Each face uses planar metre UVs.
  function block(m,x,y,z,w,h,d,bevel,q,tint=1,shade=0){
    const xyz=[],uv=[],colors=[];
    const r=m===clay?rand()-.5:0;
    function face(a,b,c,e,v){
      const uAxis=b.clone().sub(a).normalize();
      const vAxis=new V().crossVectors(uAxis,c.clone().sub(a)).normalize().cross(uAxis);
      for(const p of [a,b,c,a,c,e]){
        xyz.push(...p);
        uv.push(p.dot(uAxis),p.dot(vAxis));
        const f=tint*v*(1-shade*(.54-.46*(p.x-x)/w));
        colors.push(f*(1-.035*r),f*(1+.17*r),f*(1+.225*r));
      }
    }
    const rows=[];
    for(const s of [-1,1]){
      const rect=(i,j)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
        new V(x+(w/2-i)*a,y+(h/2-i)*b,z+(d/2-j)*s));
      const f=rect(bevel,0),b=rect(0,bevel);
      rows.push(b);
      if(s>0)face(...f,1);else face(...f.slice().reverse(),1);
      for(let i=0;i<4;i++){
        const k=(i+1)%4;
        const vs=[b[i],b[k],f[k],f[i]];
        if(s<0)vs.reverse();
        face(...vs,i===2?1.09:.89);
      }
    }
    for(let i=0;i<4;i++){
      const k=(i+1)%4;
      face(rows[0][i],rows[0][k],rows[1][k],rows[1][i],.94);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();add(m,geo,q);
  }
  // Granite socket, mortared centre and crown. Plate lies below the y=4 datum.
  block(stone,0,.144,0,.704,.288,.704,.014,0,.92);
  block(stone,0,.32,0,.737,.083,.737,.01,0,1.1);
  box(mortar,0,1.978,0,.503,3.31,.503);
  block(stone,0,3.702,0,.722,.192,.722,.011,0,.89);
  block(stone,0,3.88,0,.757,.164,.757,.012,0,1.1);
  box(iron,0,3.969,0,.423,.044,.423);
  for(let i=0;i<4;i++){
    const q=i*half;
    // Full stretchers alternate with half stretchers on a 250 x 125 mm bond.
    box(mortar,1.122,1.982,0,1.744,3.926,.329,q);
    for(let row=2;row<31;row++){
      const soldier=row===29;
      const module=soldier?.125:.25, count=soldier?14:7;
      const offset=!soldier&&row%2===1;
      let start=.25;
      for(let k=0;k<count+Number(offset);k++){
        const length=offset&&(k===0||k===count)?module*.5:module;
        const last=k===count+Number(offset)-1;
        const width=length-(last?.004:.008);
        const centre=start+width*.5+.004;
        const value=(.71+.41*rand())*(soldier?.76:row===2?.79:1);
        const shade=.24*Math.max(0,(.82-centre)/.5);
        block(clay,centre,(row+.5)*.125,0,width,.117,.35-.002*rand(),.005,q,value,shade);
        start+=length;
      }
    }
    // Dressed sill and coping are through stones. Their ends align with the bay.
    for(const top of [false,true]){
      let start=top?.379:.353;
      for(let j=0;j<4;j++){
        const end=j===3?2:top?.75+.5*j:.5+.5*j;
        const width=end-start-(j===3?0:.005);
        block(stone,start+width/2,top?3.9375:.123,0,width,top?.125:.246,.35,.009,q,.95+.16*rand());
        start=end+.004;
      }
    }
    // A single rolled angle and its two leaves lock each inside corner.
    box(shadow,.244,1.998,.244,.143,3.281,.143,q);
    box(iron,.254,1.997,.254,.143,3.27,.143,q);
    box(iron,.344,1.994,.187,.238,3.28,.033,q);
    box(iron,.187,1.994,.344,.033,3.28,.238,q);
    box(trim,.455,1.99,.205,.012,3.257,.011,q);
    box(trim,.205,1.99,.455,.011,3.257,.012,q);
    for(const y of [.424,1.995,3.55]){
      box(shadow,.265,y,.265,.182,.133,.182,q);
      box(iron,.269,y,.269,.189,.093,.189,q);
      box(trim,.265,y+.053,.265,.183,.016,.183,q);
    }
    for(const y of [.554,1.023,1.505,1.995,2.49,2.96,3.427]){
      bolt(.395,y,.211,.022,q);
      bolt(-.395,y,.211,.022,q-half);
    }
    // Paired triangular gussets beneath the granite bearing block.
    for(const side of [-1,1]){
      const s=new THREE.Shape();
      s.moveTo(.317,3.175);s.lineTo(.317,3.605);s.lineTo(.731,3.605);
      s.lineTo(.731,3.547);s.quadraticCurveTo(.453,3.522,.393,3.175);s.closePath();
      const gusset=new THREE.ExtrudeGeometry(s,{depth:.031,bevelSize:.004,bevelThickness:.004,bevelSegments:1,curveSegments:5});
      add(iron,gusset.translate(0,0,side*.282-.0155),q);
      box(iron,.515,3.612,side*.264,.478,.041,.169,q);
      box(trim,.526,3.637,side*.264,.469,.014,.161,q);
      block(stone,.536,3.712,side*.25,.348,.137,.157,.007,q,1);
      block(stone,.448,.122,side*.234,.208,.244,.123,.007,q,.98);
      box(shadow,.478,.27,side*.226,.291,.048,.112,q);
      bolt(.564,.298,side*.229,.023,q,true);
    }
    box(iron,.239,3.972,0,.18,.036,.176,q);
    bolt(.278,3.99,0,.029,q,true);
  }
  for(const [m,parts] of batches){
    const o=new THREE.Mesh(mergeGeometries(parts),m);o.name=m.name;root.add(o);
  }
  return root;
}
