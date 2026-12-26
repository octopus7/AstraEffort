import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.52,.314,1];

export function createProp(){
  // Fuse case with open inspection door. Dimensions are in millimetres.
  const group=new THREE.Group(), buckets=new Map(), pi=Math.PI;
  const mat=(name,color,roughness,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const glaze=mat('Ivory high fired porcelain',0xd7caaf,.242);
  const shade=mat('Unpolished buff porcelain',0xb6a284,.455);
  const white=mat('Fine white ceramic cartridges',0xe0ded1,.195);
  const green=mat('Bottle green glazed cover',0x235454,.205,.05);
  const teal=mat('Pressed green porcelain beads',0x477571,.27);
  const dark=mat('Slate lined arc chamber',0x2b3c40,.415);
  const black=mat('Pitch impregnated cloth',0x292729,.54);
  const copper=mat('Folded copper shoes',0xb96139,.315,.72);
  const brass=mat('Satin brass bindings',0xd5a151,.286,.72);
  const worn=mat('Weathered hinge brass',0x855734,.394,.65);
  const silver=mat('Nickel plated screw heads',0xbabab1,.282,.8);
  const red=mat('Oxide red ceramic glaze',0xad3426,.257);
  const blue=mat('Cobalt ceramic glaze',0x284b6b,.27);
  const centre=203;
  const pivot=new THREE.Vector3(-135,0,132), angle=-pi*.646;
  let onDoor=false;
  function add(m,g,x=0,y=0,z=0){
    g.translate(x,y,z);
    if(onDoor)g.rotateY(angle).translate(pivot.x,pivot.y,pivot.z);
    if(!buckets.has(m))buckets.set(m,[]);
    buckets.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(m,x,y,z,w,h,d,b=0){
    add(m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),x,y,z);
  }
  function path(w,h,r,x=0,y=0){
    const s=new THREE.Shape(), l=x-w/2,a=x+w/2,b=y-h/2,t=y+h/2;
    s.moveTo(l+r,b);s.lineTo(a-r,b);s.quadraticCurveTo(a,b,a,b+r);
    s.lineTo(a,t-r);s.quadraticCurveTo(a,t,a-r,t);s.lineTo(l+r,t);
    s.quadraticCurveTo(l,t,l,t-r);s.lineTo(l,b+r);s.quadraticCurveTo(l,b,l+r,b);
    return s;
  }
  function panel(m,x,y,z,w,h,r,d,b,holes=[]){
    const p=path(w,h,r);
    p.holes.push(...holes);
    const g=new THREE.ExtrudeGeometry(p,{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:5});
    add(m,g,x,y,z-d/2+b);
  }
  function spindle(m,x,y,z,p,n=24,axis='y'){
    const g=new THREE.LatheGeometry(p.map(([r,u])=>new THREE.Vector2(r,u)),n);
    if(axis==='x')g.rotateZ(-pi/2);
    if(axis==='z')g.rotateX(pi/2);
    add(m,g,x,y,z);
  }
  function wheel(m,x,y,z,r,d,axis='z',n=20){
    const g=new THREE.CylinderGeometry(r,r,d,n);
    if(axis==='x')g.rotateZ(pi/2);
    if(axis==='z')g.rotateX(pi/2);
    add(m,g,x,y,z);
  }
  function bolt(x,y,z,r,face=1){
    wheel(worn,x,y,z+face,r*1.32,2,'z',16);
    wheel(brass,x,y,z+3*face,r*1.13,3,'z',6);
    wheel(silver,x,y,z+5.2*face,r*.82,3.3,'z',16);
    add(black,new THREE.BoxGeometry(r*1.27,r*.28,.25).rotateZ(Math.sin(x+y)*.85),x,y,z+6.88*face);
  }
  // A single thick ceramic basin, rolled shoulder and inner seating ring.
  panel(shade,0,centre,0,263,327,22,17,3);
  panel(glaze,0,centre,9,263,327,22,15,4);
  panel(glaze,0,centre,63,253,317,20,102,4,[path(223,287,13)]);
  panel(shade,0,centre,110,255,319,20,9,2,[path(223,287,13)]);
  panel(glaze,0,centre,116,259,323,21,10,3,[path(225,289,14)]);
  panel(green,0,centre,121.5,249,313,18,4,1.3,[path(231,295,15)]);
  panel(dark,0,centre,17,226,289,12,6,1.7);
  panel(green,0,centre,20,211,277,11,5,2,[path(183,255,8)]);
  panel(shade,0,centre,25,13,274,6,11,2.8);
  block(glaze,0,centre,51,9,271,53,4);
  block(white,0,centre,79,12,266,8,3.5);
  for(const side of [-1,1]){
    const x=side*55;
    for(const end of [-1,1]){
      // Glazed cable-entry bushes with a central bore.
      const base=centre+end*158;
      const p=[[24,-2],[24,5],[21,9],[16,10],[16,15],[20,16],[20,19],[16,21],
        [16,24],[19,26],[19,29],[15,31],[15,34],[17,36],[17,41],[14,45],[10,45],[9,41],[9,18]];
      spindle(glaze,x,base,49,end>0?p:p.slice().reverse().map(([r,v])=>[r,-v]));
      wheel(black,x,base+end*37.5,49,9.4,11,'y');
      wheel(green,x,base+end*12,49,17,3,'y');
      // Recessed mounting holes at the back, including a visible brass liner.
      wheel(shade,side*99,centre+end*128,-10,14,5);
      wheel(worn,side*99,centre+end*128,-12,9,3);
      wheel(dark,side*99,centre+end*128,-13.5,5,1);
      bolt(side*96,centre+end*125,22,5.4);
    }
    block(shade,side*98,centre,-10,12,216,6,2.8);
  }
  panel(shade,0,centre,-9,151,270,14,6,2,[path(136,254,10)]);
  for(const x of [-46,0,46])block(shade,x,centre,-10,6,244,6,2);
  // Cartridge assemblies. A ferrule is captured by each pair of spring contacts.
  function cartridge(x,y,z,band,horizontal=false){
    const axis=horizontal?'x':'y';
    const slide=(m,r,t,h,n=24)=>wheel(m,horizontal?x+t:x,horizontal?y:y+t,z,r,h,axis,n);
    spindle(white,x,y,z,[[19,-62],[20,-58],[20,-53],[18,-49],[18,49],[20,53],[20,58],[19,62]],28,axis);
    for(const e of [-1,1]){
      slide(band,18.6,42*e,6);
      slide(band,18.3,35*e,2);
      slide(copper,20.8,70*e,30);
      slide(brass,21.5,57*e,5.3);
      slide(brass,21.6,81*e,5);
      slide(worn,18.3,85*e,2.7);
      slide(silver,12.5,86.5*e,1.7);
    }
  }
  for(const side of [-1,1]){
    const x=55*side;
    for(const e of [-1,1]){
      const y=centre+e*70;
      block(teal,x,centre+e*90,27,73,81,12,5);
      block(worn,x,centre+e*90,35,53,73,7,2.6);
      block(copper,x,centre+e*89,41,47,71,9,2.7);
      wheel(black,x,centre+e*131,49,9,33,'y',16);
      block(brass,x,centre+e*111,54,43,30,30,4.8);
      bolt(x,centre+e*111,69,10.2);
      for(const hand of [-1,1]){
        block(copper,x+hand*22,y,59,6.4,22,37,2);
        add(brass,new RoundedBoxGeometry(6,22,15,1,1.6).rotateY(-hand*.32),x+hand*20.6,y,80);
        add(brass,new RoundedBoxGeometry(5,22,10,1,1.3).rotateY(hand*.41),x+hand*20.3,y,89.4);
      }
    }
    cartridge(x,centre,67,side<0?red:blue);
  }
  // Three-part knuckle hinges are common to the cabinet and its swinging door.
  for(const e of [-1,1]){
    const y=centre+e*103;
    block(worn,-132,y,101,9,55,62,3.2);
    wheel(worn,-135,y,132,8.6,71,'y',16);
    wheel(brass,-135,y,132,10.2,33,'y',18);
    for(const a of [-1,1]){
      wheel(brass,-135,y+a*26.1,132,9.6,14,'y',18);
      wheel(worn,-135,y+a*35.8,132,7.5,5,'y',14);
    }
  }
  // Over-centre brass catch on the right and its ceramic thumb rest.
  block(worn,133,centre,87,8,65,53,3);
  block(brass,141,centre,100,11,41,63,4.2);
  wheel(brass,140,centre,74,10,59,'y');
  wheel(worn,140,centre,74,7,65,'y');
  block(copper,137,centre,129,25,37,9,3.8);
  block(glaze,150,centre,101,13,28,27,6);
  // The vented door has an ivory inner face with storage for a third, spare fuse.
  onDoor=true;
  const u=135;
  panel(green,u,centre,0,250,314,21,14,4,[path(215,278,14)]);
  panel(teal,u,centre,7,244,308,19,6,2,[path(226,290,16)]);
  const slots=[];
  for(const row of [-1,1]){
    for(let i=-1;i<=1;i++)slots.push(path(133,14,6.95,0,row*85+22*i));
  }
  panel(glaze,u,centre,0,223,287,16,16,2.35,slots);
  panel(shade,u,centre,-7,204,269,12,4,1.4,[path(193,258,10)]);
  panel(green,u,centre,8,210,275,13,7,2,[path(189,253,10)]);
  panel(green,u,centre,-8,186,75,12,5,1.75);
  panel(teal,u,centre,-11,176,65,10,5,1.65);
  for(const s of [-1,1]){
    const x=u+70*s;
    block(worn,x,centre,-18,24,59,12,3);
    for(const dir of [-1,1]){
      block(brass,x,centre+22*dir,-32,21,6,32,2);
      add(brass,new RoundedBoxGeometry(21,6,13,1,2).rotateX(-dir*.39),x,centre+dir*20,-52);
    }
    const y=centre+103*s;
    panel(brass,22,y,8,42,31,7,7,2);
    block(brass,5,y,4,21,31,10,2.3);
    bolt(32,y,11,5.8);
  }
  cartridge(u,centre,-36,red,true);
  // Latch eye and pull on the exterior.
  block(worn,254,centre,9,19,48,12,3);
  block(brass,260,centre,12,20,24,12,3);
  for(const s of [-1,1]){
    wheel(brass,u+s*48,centre,17,13,22);
    wheel(worn,u+s*48,centre,30,12,11);
  }
  spindle(green,u,centre,31,[[10,-49],[12,-46],[13,-41],[10,-34],[9,-19],[9,19],
    [10,34],[13,41],[12,46],[10,49]],22,'x');
  const bounds=new THREE.Box3();
  for(const [m,parts] of buckets){
    const g=mergeGeometries(parts);
    g.computeBoundingBox();bounds.union(g.boundingBox);
    group.add(new THREE.Mesh(g,m));
  }
  const mid=bounds.getCenter(new THREE.Vector3());
  for(const mesh of group.children)mesh.geometry.translate(-mid.x,-bounds.min.y,-mid.z).scale(.001,.001,.001);
  return group;
}
