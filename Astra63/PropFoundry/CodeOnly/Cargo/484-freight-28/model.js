import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.64,.37,1];

export function createProp(){
  const root=new THREE.Group();root.name='Tea garden export chest';
  root.scale.setScalar(.001);
  let seed=48427;
  const tau=Math.PI*2;
  function rng(){ seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296; }

  // Two hand-cut blocks, a flowering tea shoot and a view over the terraced garden.
  function print(pattern){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=768;
    const c=canvas.getContext('2d');
    const paper='#f4d498',gold='#efc86b',teal='#124c45',pine='#113c35',red='#c04929';
    function fill(color){c.fillStyle=color;c.fill();}
    function line(color,width){c.lineCap='round';c.lineWidth=width;c.strokeStyle=color;c.stroke();}
    function circle(x,y,r,color){c.beginPath();c.arc(x,y,r,0,tau);fill(color);}
    function stroke(path,color,width){c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path));}
    function solid(path,color){c.fillStyle=color;c.fill(new Path2D(path));}
    function leaf(x,y,angle,length,width,tint){
      c.save();c.translate(x,y);c.rotate(angle);
      c.beginPath();c.moveTo(0,0);
      // Toothed edges and a pale central rib.
      for(let side of [-1,1])for(let i=1;i<=48;i++){
        const f=side<0?i/48:1-i/48;
        c.lineTo(length*f,width*(side*Math.sin(Math.PI*f)**.83*(i%2?.93:1)+.19*Math.sin(tau*f)));
      }
      c.closePath();fill(tint);line(gold,2.9);
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(length*.38,width*.28,length*.94,-width*.05);line(gold,3.4);
      for(let j=1;j<6;j++)for(let s of [-1,1]){
        let t=.124*j;
        c.beginPath();c.moveTo(t*length,width*.09);
        c.quadraticCurveTo((t+.1)*length,s*width*.23,(t+.18)*length,s*width*Math.sin((t+.15)*Math.PI)*.73);
        line('#f7df8db6',1.9);
      }
      c.restore();
    }
    function flower(x,y,r){
      c.save();c.translate(x,y);c.rotate(.32);
      for(let i=0;i<6;i++){
        c.rotate(tau/6);c.beginPath();c.ellipse(r*.47,0,r*.59,r*.38,.21,0,tau);
        fill(i%2?'#fff4cf':'#ffeabb');line('#c9893b',2);
      }
      circle(0,0,r*.36,'#b97027');
      for(let j=0;j<18;j++){
        c.rotate(2.39996);circle(r*.08*Math.sqrt(j),0,r*.062,'#ffd065');
      }
      c.restore();
    }
    const bg=pattern===0?teal:pattern===1?paper:'#993a26';
    c.fillStyle=bg;c.fillRect(0,0,768,768);
    c.save();
    if(pattern!==2){c.translate(0,37);c.scale(1,.94);}
    if(pattern===0){
      circle(384,374,252,'#144337');
      circle(384,374,243,red);
      circle(384,374,229,'#c84b2a');
      c.beginPath();c.arc(384,374,237,0,tau);line(gold,4.5);
      c.save();c.beginPath();c.arc(384,374,229,0,tau);c.clip();
      for(let i=0;i<12;i++){
        c.fillStyle='#e3753c';c.fillRect(186+i*3,475+i*8,383-i*6,3);
      }
      c.restore();
      const twig='M 236 659 C 305 555 345 501 395 383 Q 452 225 538 169 M 325 520 Q 437 435 569 456 M 388 399 Q 393 346 311 265 M 439 280 L 527 281';
      stroke(twig,pine,22);stroke(twig,gold,10);
      leaf(298,567,-2.51,190,47,'#2c7160');
      leaf(312,538,.48,230,53,'#306947');
      leaf(369,438,-2.79,215,46,'#347d60');
      leaf(385,360,-2.00,206,49,'#256249');
      leaf(442,283,-1.47,171,40,'#347653');
      leaf(478,223,-.76,169,35,'#318364');
      leaf(454,280,-.36,180,37,'#408861');
      leaf(442,458,.15,197,41,'#246047');
      leaf(471,451,-.53,208,47,'#42845d');
      flower(405,398,75);flower(278,458,41);flower(513,304,40);
      circle(300,352,16,'#fff3cc');circle(546,518,13,paper);
    }else if(pattern===1){
      circle(475,253,106,red);
      solid('M98 385 L196 305 L256 343 L420 217 L488 262 L537 226 L683 364 L683 515 L98 515Z','#71918a');
      solid('M204 373 L420 217 L391 272 L333 313 L361 269 Z M420 217 L467 249 L475 274 L450 250 L443 271Z','#f8e6b2');
      solid('M92 417 Q255 275 420 370 L560 288 L683 368 L683 551 L92 537Z','#366961');
      solid('M92 432 Q250 349 376 412 Q548 317 683 396 L683 642 L92 642Z',teal);
      solid('M92 457 Q350 346 683 542 L683 647 L92 647Z','#77934d');
      for(let i=0;i<6;i++)stroke('M96 '+(466+i*34)+' Q320 '+(348+i*15)+' 675 '+(534+i*23),pine,10+2*i);
      solid('M689 396 Q385 361 128 648 L689 648Z','#135548');
      for(let i=0;i<6;i++)stroke('M681 '+(410+i*29)+' Q'+(443+40*i)+' '+(380+35*i)+' '+(169+i*91)+' 642','#e5bd62',6+2*i);
      for(let j=0;j<3;j++){
        c.save();c.translate(210+36*j,206-12*Math.sin(j));
        stroke('M-14 -4 Q-4 -6 0 5 Q4 -7 14 -8',pine,4);c.restore();
      }
    }else{
      for(let j=0;j<4;j++){
        c.save();c.translate(384,384);c.rotate(j*Math.PI/2);
        c.beginPath();c.arc(0,0,218,.08,1.49);line(gold,4);
        c.restore();
      }
      leaf(382,388,-2.28,199,47,teal);
      leaf(385,382,-.86,192,48,teal);
      leaf(391,377,.75,186,47,pine);
      leaf(380,383,2.4,193,44,pine);
    }
    const ink=pattern===1?pine:gold;
    c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(89,93,590,558);
    c.strokeStyle=pattern===1?red:gold;c.lineWidth=2;c.strokeRect(80,84,608,576);
    for(let x of [89,679])for(let y of [93,651]){
      c.save();c.translate(x,y);c.scale(x===89?1:-1,y===93?1:-1);
      stroke('M0 40 H42 V14 H15 V28 H30 M42 0 V14 M0 14 H15',pattern===1&&x>384&&y>384?gold:ink,4);c.restore();
    }
    c.restore();
    for(let i=0;i<1500;i++){
      c.fillStyle=i%3?'#56251617':'#fff2c41a';
      c.fillRect(rng()*768,rng()*768,rng()**4*2+.45,6+96*rng());
    }
    for(let i=0;i<1700;i++){
      const x=i%3===0?rng()*768:i%2?42+rng()**3*84:726-rng()**3*84;
      c.fillStyle=i%2?'#6d321e77':'#ebb77898';c.fillRect(x,rng()*768,1.5*rng()+.7,rng()**3*9);
    }
    const t=new THREE.CanvasTexture(canvas);
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
  }

  const mat=(name,color,roughness=.65,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const branch=mat('Flowering tea shoot on green lacquer','#edecdd',.62,.04,print(0));
  const landscape=mat('Garden terraces on rice paper','#e6d3b6',.79,0,print(1));
  const cover=mat('Four tea leaves on vermilion lacquer','#ebd0ae',.59,.05,print(2));
  const wood=mat('Camphor wood lining','#9b512f');
  const dark=mat('Verdigris in folded edges','#244d47',.56,.32);
  const lip=mat('Sealing wax red lacquer','#953829',.53,.14);
  const brass=mat('Rolled brass edge bands','#b9803c',.47,.59);
  const gold=mat('Brightly worn corners','#e9b765',.39,.63);
  const pin=mat('Oxidised copper tacks','#75462b',.43,.52);
  const hide=mat('Dyed leather grip','#532c21',.72);
  const strands=['#d4a761','#b97b3b','#eaca84'].map((tone,i)=>mat('Hemp strand '+(i+1),tone,.94));
  function put(parent,g,m,x=0,y=0,z=0){
    const mesh=new THREE.Mesh(g,m);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  function box(parent,m,x,y,z,w,h,d,bevel=2){
    return put(parent,new RoundedBoxGeometry(w,h,d,1,bevel),m,x,y,z);
  }
  function nail(parent,x,y,z,r=4.5,m=pin,up=false){
    const o=put(parent,new THREE.SphereGeometry(r,8,4),m,x,y,z);
    if(up)o.scale.y=.47;else o.scale.z=.47;
  }
  box(root,wood,0,253,0,482,502,436,6);
  box(root,dark,0,15,0,507,30,459,4);
  box(root,lip,0,502,0,508,42,460,4);
  const lid=box(root,cover,0,522,0,506,14,460,2);
  lid.rotation.z=Math.PI;
  // Each face shares the folded edge cap with its neighbour. The lid is packed separately.
  for(let i=0;i<4;i++){
    const face=new THREE.Group();face.rotation.y=i*Math.PI/2;root.add(face);
    const isEnd=i%2===1;
    const half=isEnd?228:252,z=isEnd?252:228;
    box(face,isEnd?landscape:branch,0,264,z-7,half*2,518,14,3);
    for(let side of [-1,1]){
      const corner=side*(half-12);
      box(face,brass,corner,248,z+3,29,457,7,1.8);
      box(face,gold,side*(half-25),250,z+7,3,404,2,1);
      for(let y of [61,162,294,422,498]) nail(face,corner,y,y===498?z+11:z+7);
      box(face,gold,side*(half-19),32,z+7,47,51,7,1.6);
      box(face,gold,side*(half-19),505,z+7,47,51,7,1.6);
      box(face,brass,side*(half-19),532,z-20,47,8,48,2);
      nail(face,side*(half-19),536,z-20,5,pin,true);
      nail(face,corner,30,z+11,5);
    }
    for(let y of [23,465,520]){
      const h=y===23?39:y===465?26:25;
      box(face,brass,0,y,z+4,half*2+12,h,7,1.6);
      box(face,gold,0,y+h/2-2.8,z+8,half*2+16,5,3,1.4);
      box(face,pin,0,y-h/2+2,z+8,half*2+13,3,2,1);
      for(let s of [-1,1])nail(face,s*half*.63,y,z+8,4);
    }
    box(face,dark,0,481,z+2,half*2+8,6,6,1.6);
    box(face,lip,0,496,z+2,half*2-70,20,7,1.5);
    box(face,brass,0,530,z-9,half*2-76,7,22,1.6);
    if(i===0||i===2){
      for(let s of [-1,1]){
        const x=s*half*.45;
        box(face,dark,x,484,z+10,34,76,6,2.1);
        box(face,gold,x,487,z+15,24,64,6,2.4);
        for(let y of [463,507])nail(face,x,y,z+18,4.3);
        put(face,new THREE.CylinderGeometry(6,6,38,12),brass,x,483,z+20).rotation.z=Math.PI/2;
      }
    }
  }
  // Hand-laid carry loop, anchored through two punched brass ferrules.
  for(let s of [-1,1]){
    box(root,dark,s*153,533,0,54,9,95,4);
    box(root,brass,s*153,540,0,45,8,85,3.5);
    for(let k of [-1,1])nail(root,s*153,544,32*k,5,pin,true);
    put(root,new THREE.TorusGeometry(15,4.4,6,18),gold,153*s,545,0).rotation.x=Math.PI/2;
  }
  const v=THREE.Vector3;
  const curve=new THREE.CatmullRomCurve3([[-153,533,0],[-150,559,0],[-124,582,0],[-68,592,0],
    [0,593,0],[68,592,0],[124,582,0],[150,559,0],[153,533,0]].map(p=>new v(...p)));
  const steps=128,frame=curve.computeFrenetFrames(steps,false);
  for(let j=0;j<3;j++){
    const pts=[];
    for(let k=0;k<=steps;k++){
      const a=(k*12/steps+j/3)*tau;
      pts.push(curve.getPointAt(k/steps).addScaledVector(frame.normals[k],5.7*Math.cos(a))
        .addScaledVector(frame.binormals[k],5.7*Math.sin(a)));
    }
    put(root,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),steps,6.1,6,false),strands[j]);
  }
  put(root,new THREE.CylinderGeometry(14,14,139,14),hide,0,593,0).rotation.z=Math.PI/2;
  for(let s of [-1,1])for(let k=0;k<3;k++){
    put(root,new THREE.TorusGeometry(14,1.55,5,16),k===0?gold:brass,s*(69-4*k),593,0).rotation.y=Math.PI/2;
  }
  return root;
}
