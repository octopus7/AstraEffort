import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.53,.86,1];

export function createProp(){
  const root=new THREE.Group();
  root.scale.setScalar(.001);
  root.name='Joiner’s case of replacement machine parts';
  const pi=Math.PI, TAU=2*pi, V=THREE.Vector3;
  let seed=356;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;
  const c=canvas.getContext('2d');
  c.fillStyle='#efdfc3';c.fillRect(0,0,768,256);
  for(let i=0;i<1050;i++){
    const x=random()*950-200,y=random()*256,len=8+random()**2*400,h=random()**4*6+1;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+len*.32,y+h,x+len,y-3);
    c.quadraticCurveTo(x+len*.6,y-h,x,y);c.fillStyle=i%3?'#8f431d37':'#fffae98e'; c.fill();
  }
  for(let j=0;j<4;j++){
    const y=j*64;c.fillStyle='#80471b42';c.fillRect(0,y,768,3);c.fillStyle='#fffdea96';c.fillRect(0,y+4,768,2);
  }
  const grain=new THREE.CanvasTexture(canvas);
  grain.colorSpace=THREE.SRGBColorSpace;grain.anisotropy=4;
  const mat=(name,color,roughness=.65,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const shell=mat('Quarter sawn red oak','#bd7240',.72,0,grain);
  const rail=mat('Amber shellac on oak','#e1a76e',.68,0,grain);
  const pine=mat('Pine compartment slats','#f9c68c',.8,0,grain);
  const inner=mat('Walnut lid lining','#aa643b',.81,0,grain);
  const lining=mat('Worn felt in the parts tray','#573930');
  const steel=mat('Machined steel','#a4b0b2',.35,.73);
  const dark=mat('Blued steel banding','#344852',.43,.66);
  const iron=mat('Blue grey cast iron','#486373',.61,.51);
  const brass=mat('Gunmetal bronze','#d28b3c',.38,.68);
  const light=mat('Polished brass latch','#edb459',.32,.73);
  const leather=mat('Waxed oxhide','#824127',.69);
  const shadow=mat('Tool recesses','#28363b',.68,.38);
  const draw=(parent,geometry,material,x=0,y=0,z=0)=>{
    const o=new THREE.Mesh(geometry,material);o.position.set(x,y,z);parent.add(o);return o;
  };
  const group=(parent,x=0,y=0,z=0)=>{
    const g=new THREE.Group();parent.add(g);g.position.set(x,y,z);return g;
  };
  function box(parent,m,x,y,z,w,h,d,b=2.2){
    const geom=new RoundedBoxGeometry(w,h,d,1,b);
    if(m.map){
      const {position:p,uv}=geom.attributes;
      const v0=Math.floor(random()*4)*.25,offset=random()*.25;
      for(let i=0;i<p.count;i++){
        const v=h>=d?p.getY(i)/h:p.getZ(i)/d;
        uv.setXY(i,.36+offset+p.getX(i)/w*.72,v0+(v+.5)*.25);
      }
    }
    return draw(parent,geom,m,x,y,z);
  }
  function turn(parent,m,x,y,z,profile,n=24){
    const geom=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n);
    const o=draw(parent,geom,m,x,y,z);o.rotation.x=pi/2;return o;
  }
  function pin(parent,x,y,z,r=5,m=light){
    const o=draw(parent,new THREE.SphereGeometry(r,8,4),m,x,y,z);o.scale.z=.51;return o;
  }
  function plate(parent,m,xy,depth,b=1.3,x=0,y=0,z=0,opening=0){
    const shape=new THREE.Shape(xy.map(p=>new THREE.Vector2(...p)));
    if(opening){
      const h=new THREE.Path();h.absarc(0,0,opening,0,TAU,true);shape.holes.push(h);
    }
    return draw(parent,new THREE.ExtrudeGeometry(shape,{depth,curveSegments:16,bevelSize:b,bevelThickness:b,bevelSegments:1}),m,x,y,z-depth/2);
  }
  // Involute approximations with relieved roots, machined rims and a separate press-fit bushing.
  function gear(parent,x,y,z,r,n,m,rim){
    const assembly=group(parent,x,y,z);assembly.scale.setScalar(r/100);
    const pts=[];
    for(let i=0;i<n;i++)for(const [t,radius] of [[-.5,88],[-.31,88],[-.177,100],[.177,100],[.31,88]]){
      const a=(i+t)*TAU/n;
      pts.push([Math.cos(a)*radius,Math.sin(a)*radius]);
    }
    plate(assembly,m,pts,22,.82,0,0,0,71);
    turn(assembly,rim,0,0,11.7,[[73,-1],[73,1.1],[74,1.9],[85,1.9],[86,1],[86,-1]].reverse(),40);
    for(let i=0;i<6;i++){
      const spoke=plate(assembly,m,[[19,-12],[31,-8],[62,-7],[74,-12],[74,12],[62,7],[31,8],[19,12]],13,1.4);
      spoke.rotation.z=i*pi/3;
    }
    turn(assembly,m,0,0,0,[[14,-15],[26,-15],[28,-12],[28,11],[26,15],[14,15],[14,-15]]);
    turn(assembly,rim,0,0,0,[[11,-17],[16,-17],[17,-16],[17,17],[16,18],[11,18],[11,-17]]);
    return assembly;
  }

  // The lid closes over the tall parts. Its raised rim clears the tops of the gears.
  const lid=group(root,0,224,-232);lid.rotation.x=-.29;
  box(root,inner,0,15,0,852,30,458,4);
  box(root,lining,0,34,0,825,12,427,2);
  for(let i=0;i<4;i++)box(lid,i%2?inner:shell,0,58+116*i,-91,860,115,22,3.5);
  for(let side of [-1,1]){
    const front=group(root);front.rotation.y=side>0?0:pi;
    const end=group(root);end.rotation.y=side*pi/2;
    for(let i=0;i<3;i++){
      box(front,i===1?rail:shell,0,51+i*64,220,860,63,24,3.1);
      box(end,i===1?rail:shell,0,51+i*64,418,416,63,24,3.1);
    }
    box(front,rail,0,214,221,860,20,28,3.2);
    box(end,rail,0,214,418,414,20,28,3.2);
    box(front,dark,0,26,235,858,23,7);
    box(end,dark,0,26,433,466,23,7);
    box(lid,rail,0,232+side*219,-41,860,26,85,3.5);
    box(lid,rail,side*417,232,-41,412,26,85,3.5).rotation.z=pi/2;
    box(lid,shell,side*287,232,-108,462,58,16,3.5).rotation.z=pi/2;
    box(lid,dark,side*287,232,-117,461,33,6).rotation.z=pi/2;
    for(let j of [-1,1]){
      box(front,dark,j*402,123,235,60,201,8,2);
      box(end,dark,j*202,123,434,65,201,8,2);
      box(lid,dark,side*431,232+j*195,-52,9,76,99,3);
      box(lid,dark,side*395,232+j*195,-104,75,75,10,3);
      for(let y of [55,124,199]){
        pin(front,j*401,y,239,6.5);
        pin(end,j*199,y,438,6.5);
      }
      pin(lid,side*395,232+195*j,-109,6);
      pin(lid,side*287,232+198*j,-120,6);
    }
    // Three interlocking knuckles at each hinge.
    box(root,brass,side*287,177,-237,68,79,11);
    box(lid,brass,side*287,4,-42,68,12,83);
    for(let i=-1;i<=1;i++)
      draw(root,new THREE.CylinderGeometry(10,10,21,12),i?brass:dark,side*287+i*22,224,-232).rotation.z=pi/2;

    // Paired toggle catches and their mates in the open lid.
    const catchPlate=group(root,side*279,0,0);
    box(catchPlate,dark,0,158,237,71,122,10,3);
    box(catchPlate,brass,0,164,246,51,99,11,4);
    box(catchPlate,shadow,0,154,252,28,49,5,1.8);
    box(catchPlate,light,0,150,260,37,56,12,4).rotation.x=-.18;
    draw(catchPlate,new THREE.CylinderGeometry(8,8,58,12),light,0,189,257).rotation.z=pi/2;
    for(let x of [-24,24])pin(catchPlate,x,110,243,5);
    box(lid,dark,side*279,462,-53,65,12,77);
    box(lid,brass,side*279,469,-48,49,9,57);
    box(lid,light,side*279,475,-27,49,11,14);

    // Leather handle pulled forward between two swivelling brass blocks.
    box(root,brass,side*123,131,241,43,66,13,5);
    for(let y of [109,153])pin(root,side*123,y,248,5,dark);
    draw(root,new THREE.CylinderGeometry(7,7,48,10),light,side*123,131,262);
    box(root,leather,side*102,131,275,68,31,16,5).rotation.y=side*.42;
  }
  box(root,leather,0,131,288,156,36,24,7);
  for(let x of [-66,66])box(root,brass,x,131,288,12,39,27,4);

  // A ring-and-open-end spanner clipped against the inside of the lid.
  const wrench=group(lid,0,264,-62);wrench.rotation.z=.09;
  box(wrench,steel,4,0,0,534,46,23,7);
  box(wrench,iron,0,0,11,395,24,3,1.4);
  turn(wrench,steel,-288,0,0,[[31,-13],[49,-13],[54,-9],[54,9],[49,13],[31,13],[31,-13]]);
  plate(wrench,steel,[[223,-20],[253,-51],[299,-57],[333,-38],[335,-29],[273,-29],
    [264,-18],[264,18],[273,29],[335,29],[333,38],[299,57],[253,51],[223,20]],23,2);
  for(let s of [-1,1]){
    box(wrench,leather,s*153,0,19,43,111,9,3);
    for(let t of [-1,1]){
      box(wrench,leather,s*153,t*50,0,43,12,37,3);pin(wrench,s*153,t*44,24,6);
    }
  }
  box(root,pine,-2,121,0,413,167,18,2).rotation.y=pi/2; 

  box(root,pine,204,116,17,398,156,14,2);
  box(root,pine,204,113,-95,219,147,12,2).rotation.y=pi/2;
  // Lower and upper cradle blocks support the inclined wheel.
  for(let s of [-1,1]){
    box(root,inner,-204+s*84,55,111,54,33,144);
    box(root,inner,-204+s*84,89,-93,54,106,117);
  }
  const bull=gear(root,-204,180,9,178,24,iron,steel);
  bull.rotation.x=-.8;bull.rotation.z=.22;
  turn(bull,brass,0,0,0,[[8,-18],[12,-18],[12,18],[11,19],[8,19],[8,-18]]);
  box(root,inner,105,86,-94,149,98,149);
  const pinion=gear(root,106,185,-76,88,16,brass,light);
  pinion.rotation.x=-.84;pinion.rotation.z=-.17;

  // Flanged shaft bearing with four recessed bolt holes.
  const sleeve=group(root,307,136,-78);sleeve.rotation.x=-1.17;
  turn(sleeve,iron,0,0,0,[[25,-91],[47,-91],[54,-84],[54,-22],[77,-19],[82,-14],[82,6],
    [78,10],[48,10],[45,47],[39,52],[25,52],[25,-91]]);
  turn(sleeve,light,0,0,0,[[20,-88],[26,-88],[26,50],[34,50],[34,55],[20,55],[20,-88]]);
  for(let s of [-1,1])for(let k of [-1,1]){
    turn(sleeve,steel,s*44,k*44,10,[[0,-1],[13,-1],[13,1],[11,3],[0,3]],12);
    turn(sleeve,shadow,s*44,k*44,13,[[0,-1],[8,-1],[8,1],[0,1]],12);
  }
  // Shoulder studs and chunky matching nuts sit upright in a drilled packing batten.
  box(root,inner,204,92,116,394,113,168,4);
  for(let i=0;i<4;i++){
    const part=group(root,61+95*i,150,115);part.rotation.x=-pi/2;part.rotation.z=i*.18;
    const collar=i%2?steel:brass;
    turn(part,collar,0,0,0,[[14,0],[37,0],[44,6],[44,38],[37,44],[14,44],[14,0]],6);
    if(i%2===0){
      turn(part,steel,0,0,0,[[0,-1],[16,-1],[16,100],[13,103],[0,103]],14);
      for(let k=0;k<6;k++)turn(part,iron,0,0,50+k*8,[[15,-3],[18,0],[15,3]],14);
    }else{
      turn(part,light,0,0,45,[[15,0],[34,0],[34,5],[29,9],[15,9],[15,0]],16);
    }
  }
  return root;
}
