import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.665,.46,1];

export function createProp(){
  const cell=new THREE.Group(), batches=new Map(), pi=Math.PI;
  const mat=(name,color,roughness,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const clear=(name,color,alpha,roughness=.14)=>{
    const m=mat(name,color,roughness);
    m.transparent=true;m.opacity=alpha;m.depthWrite=false;
    return m;
  };
  const glass=clear('Blown blue green soda glass',0x6ca9a5,.215,.105);
  const farGlass=clear('Far wall of the cell',0x356566,.42);
  farGlass.side=THREE.BackSide;
  const foot=clear('Thick bottle glass heel',0x206460,.71,.12);
  const bead=clear('Rolled glass mouldings',0x519e92,.59,.115);
  const gleam=clear('Pale internal glass reflections',0xd4ffff,.57,.09);
  const acid=clear('Dilute electrolyte',0x157f80,.258,.21);
  const line=clear('Curved electrolyte meniscus',0xafe9dc,.62);
  const lead=mat('Soft blue lead frames',0x768889,.44,.51);
  const pewter=mat('Freshly cast lead grid',0x9daaa5,.355,.56);
  const oxide=mat('Formed red brown plate paste',0x7d3d28,.69,.18);
  const sponge=mat('Porous negative plate',0x425662,.7,.21);
  const separator=mat('Pale sanded cedar separators',0xb79b65,.73);
  const boot=mat('Vulcanized caulking',0x241f20,.45);
  const black=mat('Deep petrol ebonite',0x254344,.27,.1);
  const worn=mat('Worn moulded ebonite edges',0x395656,.33,.14);
  const positive=mat('Red sealing lacquer',0xb43e28,.28);
  const negative=mat('Navy sealing lacquer',0x253344,.27);
  const gold=mat('Aged terminal brass',0xcd974b,.305,.75);
  const bright=mat('Burnished brass edges',0xe7b668,.266,.74);
  const bronze=mat('Browned metal seats',0x795337,.41,.65);
  const silver=mat('Nickel plated terminal screws',0xbfc2bc,.27,.8);
  const cream=mat('Glazed ceramic vent cap',0xded2b7,.215);
  function put(m,g,x=0,y=0,z=0){
    g.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(m,x,y,z,w,h,d,r=0){
    put(m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z);
  }
  function roll(m,x,y,z,r,h,n=24){
    put(m,new THREE.CylinderGeometry(r,r,h,n),x,y+h/2,z);
  }
  function turn(m,x,y,z,p,n=32){
    put(m,new THREE.LatheGeometry(p.map(([r,h])=>new THREE.Vector2(r,h)),n),x,y,z);
  }
  // Rounded rectangular loft. Profiles give height, half-width, half-depth and corner radius.
  function jar(m,profile,segments=7){
    const pos=[],uv=[],index=[], per=4*(segments+1);
    for(let k=0;k<profile.length;k++){
      const [y,rx,rz,r]=profile[k];
      for(let i=0;i<4;i++)for(let j=0;j<=segments;j++){
        const a=(i+j/segments)*pi/2, t=i*(segments+1)+j;
        const x=(i===0||i===3?1:-1)*(rx-r)+r*Math.cos(a);
        const z=(i<2?1:-1)*(rz-r)+r*Math.sin(a);
        pos.push(x,y,z);uv.push(t/per,k/(profile.length-1));
        if(k){
          const b=(k-1)*per+t,c=(k-1)*per+(t+1)%per;
          index.push(b,b+per,c+per,b,c+per,c);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(index); g.computeVertexNormals();
    put(m,g);
  }
  // Viewing order is explicit for the overlapping transparent layers of the cell.
  const shell=[[10,114,76,19],[21,115,77,20],[218,115,77,20],[229,113,75,18],[235,111,73,17]];
  jar(farGlass,shell);
  jar(glass,shell);
  jar(foot,[[0,104,66,16],[1,109,71,16],[4,113,75,17],[9,115,77,20],
    [14,115,77,20],[19,112,74,19],[19,103,65,17],[14,101,63,16]]);
  block(foot,0,9,0,211,17,135,8);
  jar(bead,[[1,108,70,16],[4,114,76,20],[7,115,77,20],[10,114,76,19]]);
  jar(bead,[[16,114,76,20],[20,116,78,21],[24,116,78,21],[26,114.8,76.8,20]]);
  jar(bead,[[215,114.9,76.9,20],[218,117,79,22],[223,117,79,22],[226,114,76,19]]);
  jar(foot,[[227,111,73,17],[230,117,79,22],[234,118,80,23],[239,116,78,21],[242,112,74,19],[242,104,66,15]]);
  jar(acid,[[18,103,65,15],[21,106,68,16],[190,106,68,16],[194,105,67,15]]);
  block(acid,0,192,0,209,3,133,1.4);
  jar(line,[[191,105,67,15],[194,106,68,16],[196,106,68,16],[193.5,102,64,15]]);
  // Fine blown ribs and broken glints along the glass corners.
  for(const s of [-1,1]){
    for(const f of [-1,1]){
      const x=94*s,z=76*f;
      block(bead,x,120,z,5,192,5,2.1);
      block(gleam,x+s*.7,105,f*78.5,1.55,139,.65,.3);
      block(gleam,x+s*.7,193,f*78.5,1.4,25,.6,.26);
      block(bead,114*s,120,56*f,5,192,5,2.1);
      block(gleam,116.55*s,142,56*f,.6,122,1.7,.27);
      const a=.81;
      const u=s*(95+20*Math.cos(a)),v=f*(57+20*Math.sin(a));
      put(gleam,new RoundedBoxGeometry(3.4,153,1.2,1,.59).rotateY(f*s*(Math.PI/2-a)),u,112,v);
    }
    for(const h of [7,22,220,235])block(gleam,-32*s,h,(h===7?77.2:h===235?80.1:h===220?79.1:78.1)*s,94,1.25,.53,.23);
    for(const x of [-53,53])block(bead,x,26,0,17,17,126,5);
  }
  // Eight pasted plates hang from two opposing straps. Slotted cedar slips separate them.
  for(let j=0;j<8;j++){
    const z=-49+j*14, p=j%2===1, sign=p?-1:1;
    block(p?oxide:sponge,0,108,z,164,141,6,1.7);
    for(const s of [-1,1]){
      block(lead,s*83,108,z,7,148,8,1);
      block(lead,0,108+s*71,z,165,7,8,1);
    }
    block(lead,sign*65,194,z,19,35,8,1.2);
    if(j<7){
      block(separator,0,108,z+7,172,140,3.5,.7);
    }
  }
  for(const side of [-1,1]){
    const z=side*52.9;
    for(let j=-5;j<=5;j++)block(pewter,j*14.1,108,z,2.4,136,2);
    for(let j=-4;j<=4;j++)block(lead,0,108+j*14.9,z,160,2.9,2.6);
    for(const x of [-62,0,62])block(separator,x,108,side*55,5.5,144,4,1.1);
    block(pewter,side*65,213,0,27,15,119,2);
    roll(lead,side*65,218,0,13,34,20);
  }
  // A few trapped gas beads caught just under the fluid line.
  let seed=71455;
  function fraction(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
  for(let j=0;j<27;j++){
    const t=j%2?1:-1, r=.65+fraction()*1.83;
    put(line,new THREE.SphereGeometry(r,8,5),t*(66+fraction()*24),188-109*fraction()**2,62.5);
  }
  // Hand-moulded hard rubber cover seated in a pitch seal.
  block(boot,0,240,0,218,11,144,5.2);
  block(black,0,250,0,229,18,151,6.2);
  block(worn,0,248,0,232,5,154,2.25);
  block(black,0,259,0,216,10,138,4.8);
  block(boot,0,263,0,194,4,114,1.9);
  block(black,0,265,0,190,5,110,2.35);
  for(const f of [-1,1]){
    for(const side of [-1,1]){
      const x=side*96,z=f*58;
      roll(boot,x,263.3,z,6.25,1.7,18);
      roll(gold,x,264.8,z,4.8,2.8,16);
      put(boot,new THREE.BoxGeometry(6.7,.32,1.3).rotateY(side*f*.48),x,267.6,z);
    }
  }
  // Shoulder washers, terminals and two pierced brass wing nuts.
  for(const side of [-1,1]){
    const x=side*65, color=side===-1?positive:negative;
    turn(worn,x,267,0,[[33,0],[32,4],[27,10],[25,12],[0,12]]);
    turn(color,x,275,0,[[26,0],[27,3],[26,9],[21,13],[0,13]]);
    turn(bronze,x,286,0,[[18.5,0],[21,3],[21,6],[17,8],[0,8]]);
    roll(gold,x,294,0,15,10,6);
    roll(silver,x,303,0,8.9,25);
    for(let h=0;h<4;h++)roll(bronze,x,315.9+h*3,0,9.4,.78,20);
    put(boot,new THREE.BoxGeometry(12,.3,2.5).rotateY(side*.5),x,328,0);
    turn(bright,x,299,0,[[0,0],[19,0],[19,2],[16,4],[14,10],[13,15],[9,16],[0,16]]);
    for(const dir of [-1,1]){
      const wing=new THREE.Shape();
      wing.moveTo(8,0);wing.lineTo(15,1);wing.lineTo(28,12);
      wing.quadraticCurveTo(34,19,28,23);wing.quadraticCurveTo(24,26,19,22);
      wing.lineTo(8,13);wing.closePath();
      const hole=new THREE.Path();hole.absarc(24,16.6,4.6,0,pi*2,true);wing.holes.push(hole);
      const g=new THREE.ExtrudeGeometry(wing,{depth:7,bevelSize:1.25,bevelThickness:1.5,bevelSegments:2,curveSegments:7});
      put(gold,g.translate(0,0,-3.5).rotateY((dir===1?0:pi)+side*.14),x,302,0);
    }
    // Polarity keys moulded in the ebonite.
    block(color,x,269,39,21,4.5,5,1.2);
    if(side===-1)block(color,x,269.1,39,5,4.5,21,1.1);
  }
  turn(boot,0,266,0,[[31,0],[31,5],[26,9],[0,9]]);
  turn(cream,0,274,0,[[22,0],[23,3],[23,6],[18,8],[16,13],[16,19],[21,22],
    [23,25],[22,30],[18,32],[9,33],[7,31],[0,31]]);
  roll(bronze,0,284,0,17.6,3);
  roll(boot,0,305,0,7,.45);
  roll(gold,0,305.4,0,4,1);
  for(let j=0;j<6;j++){
    const a=j*pi/3;
    put(boot,new THREE.CylinderGeometry(2.8,2.8,2.6,10).rotateX(pi/2).rotateY(a),16*Math.sin(a),290.6,16*Math.cos(a));
  }
  const layers=[farGlass,acid,line,glass,foot,bead,gleam];
  for(const [m,parts] of batches){
    const g=mergeGeometries(parts).scale(.001,.001,.001);
    const mesh=new THREE.Mesh(g,m);
    if(m.transparent)mesh.renderOrder=1+layers.indexOf(m);
    cell.add(mesh);
  }
  return cell;
}
