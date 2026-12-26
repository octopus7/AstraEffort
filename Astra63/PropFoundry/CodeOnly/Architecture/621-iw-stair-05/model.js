import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.63,.245,1];
const pi=Math.PI,tau=2*pi;

// Stair-foot newel, dimensions in mm. Footprint 252 square, centred over
// the rail line on the lower landing, y=0. Stairs rise to -Z by 1.5 per 2m.
// The rear ferrule takes a 62 mm round handrail on that pitch.
function oakGrain(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=canvas.getContext('2d'), p=c.createImageData(512,512);
  for(let i=0;i<512;i++) for(let j=0;j<512;j++){
    const u=tau*j/512, v=tau*i/512;
    const t=19*v+2.1*Math.sin(2*u+v)+.7*Math.sin(4*u-3*v)+.25*Math.cos(3*u+12*v);
    const pore=(.5+.5*Math.sin(3*t+.72*Math.sin(7*u+v)))**8;
    const value=224+10*Math.sin(t)+8*Math.sin(.5*t)+6*Math.cos(3*v+2*u)-31*pore+4*Math.cos(j*57+i*11);
    const index=(i*512+j)*4;
    p.data[index]=value+12;p.data[index+1]=value+1;p.data[index+2]=value-1;p.data[index+3]=255;
  }
  c.putImageData(p,0,0);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return map;
}

export function createProp(){
  const root=new THREE.Group();root.scale.setScalar(.001);root.name='Lower landing | cast iron newel';
  function mat(name,color,metalness=.36,roughness=.39,map=null){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map,vertexColors:true});
  }
  const iron=mat('Deep teal foundry enamel','#255052');
  const satin=mat('Rubbed verdigris highlights','#477673',.45);
  const shade=mat('Blue black enamel in recesses','#182e36',.28,.51);
  const patina=mat('Oxidised brass in collars','#955f36',.64,.43);
  const brass=mat('Warm satin brass trim','#d49a4d',.74,.32);
  const polished=mat('Hand polished brass ridges','#efbe72',.72,.26);
  const bolt=mat('Bright forged bolt steel','#849192',.76,.35);
  const oak=mat('Turned and waxed honey oak','#cf7740',.02,.31,oakGrain());

  // Bake all transforms into one draw per surface. A little tonal variation
  // through the castings keeps rubbed ribs distinct from shaded indentations.
  const bins=new Map();
  function add(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(g.index)g=g.toNonIndexed();
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')));
    g.translate(x,y,z);
    const p=g.attributes.position, n=g.attributes.normal, colors=[];
    for(let i=0;i<p.count;i++){
      const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);
      const wear=(Math.cos(X*.133-Z*.056)+Math.sin(Y*.21+Z*.28)+Math.cos(X*.537+Y*.157+Z*.637))*.018;
      const v=.965+.089*n.getY(i)+wear;
      colors.push(v,v+.014*Math.cos(.17*Y),v-.014*Math.sin(.031*Y));
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    if(!bins.has(m))bins.set(m,[]);bins.get(m).push(g);
  }
  function turn(points,m,n=40){
    add(new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),n),m);
  }
  function tier(w,h,y,corner,bevel,m){
    const a=w*.5-bevel,b=a-corner;
    const shape=new THREE.Shape([[-a,-b],[-b,-a],[b,-a],[a,-b],[a,b],[b,a],[-b,a],[-a,b]].map(([x,y])=>new THREE.Vector2(x,y)));
    add(new THREE.ExtrudeGeometry(shape,{depth:h-2*bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1}),m,0,y+bevel,0,-pi/2);
  }
  function ring(r,t,y,m,n=40){
    add(new THREE.TorusGeometry(r,t,6,n),m,0,y,0,pi/2);
  }
  function radial(g,m,a,r,y,rx=0,rz=0){
    add(g,m,r*Math.sin(a),y,r*Math.cos(a),rx,a,rz);
  }
  function stud(a,r,y,radius,t,m,n=24){
    radial(new THREE.CylinderGeometry(radius,radius,t,n),m,a,r,y,pi/2);
  }
  // The four through-bolts sit in the corners of a chamfered cast shoe.
  tier(244,11,0,25,2.5,shade);tier(252,22,9,29,4,iron);
  tier(239,7,30,25,1.9,satin);
  for(const x of [-88,88])for(const z of [-88,88]){
    add(new THREE.CylinderGeometry(17,17,4,16),shade,x,38,z);
    add(new THREE.CylinderGeometry(14,16,4,16),patina,x,42,z);
    add(new THREE.CylinderGeometry(12,12,11,6),brass,x,48,z,0,x*.02);
    add(new THREE.CylinderGeometry(6.3,7.4,4.3,12),bolt,x,55,z);
  }
  turn([[0,35],[105,35],[108,40],[108,47],[103,54],[96,58],[93,62],[93,76],[99,82],[98,88],[92,93],[89,100],[88,118],[86,138],[79,171],[73,205],[72,225],[77,233],[78,239],[71,246],[0,246]],iron);
  ring(97,4.8,60,shade);ring(93,3,69,satin);ring(97,3.5,85,brass);
  ring(73.6,4.1,219,satin);ring(71,4,245,shade);
  // Cast lancet ribs around the bell foot. Each rib curves with the wall.
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    const pos=[],uv=[],idx=[];
    const rows=[[100,87,6,4],[118,87,16,8],[135,85,18,10],[168,78,14,9],[195,73,8,6],[214,71,2,3]];
    for(let j=0;j<rows.length;j++){
      const [y,r,w,h]=rows[j];
      for(let k=0;k<5;k++){
        const edge=(k-2)/2;
        pos.push(w*edge,y,r-2+h*(1-Math.abs(edge)**1.35));
        uv.push(k/4,j/5);
        if(k<4 && j<rows.length-1){
          const v=5*j+k;idx.push(v,v+1,v+5,v+5,v+1,v+6);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    add(g,i%2?iron:satin,0,0,0,0,a);
    if(i%2===0)stud(a,93.2,132,5.6,5,brass,12);
  }
  // Twelve true flutes. Their scalloped section runs out smoothly beneath
  // the two collars, following a modest entasis through the centre.
  const pos=[],uv=[],idx=[],segments=96;
  const sections=[[239,67,0],[255,68,0],[274,67,.82],[296,67,1],[437,65,1],[663,58,1],[721,57,1],[747,57,.8],[764,58,0],[784,58,0]];
  for(let j=0;j<sections.length;j++){
    const [y,r,weight]=sections[j];
    for(let i=0;i<=segments;i++){
      const a=i*tau/segments;
      const R=r+weight*([3,3,-1,-5.2,-6.5,-5.2,-1,3][i%8]);
      pos.push(R*Math.sin(a),y,R*Math.cos(a));uv.push(i/segments,(y-239)/545);
      if(i<segments&&j<sections.length-1){
        const k=j*(segments+1)+i,l=k+segments+1;
        idx.push(k,k+1,l,l,k+1,l+1);
      }
    }
  }
  const shaft=new THREE.BufferGeometry();
  shaft.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));shaft.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  shaft.setIndex(idx);shaft.computeVertexNormals();add(shaft,iron);
  turn([[64,241],[72,245],[74,249],[73,256],[71,260],[71,265],[61,266]],brass);
  ring(72.1,2.5,251,polished);
  turn([[56,753],[64,759],[65,769],[69,778],[69,784],[65,791],[64,801],[71,811],[78,815],[79,826],[0,826]],iron);
  ring(62,4.3,759,brass);ring(68.3,3,781,satin);ring(69.3,4,809,patina);
  // Four flat faces allow a receiving plate, escutcheons cover the other three.
  tier(181,17,820,22,4.5,shade);
  tier(178,8.5,836,22,2.1,brass);
  tier(164,147,844,21,4,iron);
  for(const a of [-pi/2,0,pi/2]){
    for(const s of [-1,1]){
      const x=52*s;
      add(new THREE.BoxGeometry(4,124,6),satin,Math.sin(a)*82+Math.cos(a)*x,916,Math.cos(a)*82-Math.sin(a)*x,0,a);
      radial(new THREE.BoxGeometry(99,4,5),satin,a,82,916+s*60);
    }
    stud(a,83.2,916,48,5,shade,36);
    radial(new THREE.TorusGeometry(45,3.1,6,36),brass,a,86,916);
    radial(new THREE.TorusGeometry(39,1.55,5,32),patina,a,86,916);
    for(let i=0;i<8;i++){
      const t=tau*i/8,offset=21*Math.sin(t);
      const petal=new THREE.SphereGeometry(1,8,5);petal.scale(i%2?6.5:8,i%2?11:16,5);
      add(petal,i%2?satin:brass,Math.sin(a)*86.2+Math.cos(a)*offset,916+21*Math.cos(t),Math.cos(a)*86.2-Math.sin(a)*offset,0,a,-t);
    }
    stud(a,89.8,916,12,6,patina,20);
    stud(a,93,916,8,4,polished,16);
  }
  // Socket faces uphill. Its dark bore is recessed, with a turned lip.
  add(new THREE.CylinderGeometry(53,53,11,36),shade,0,917,-83,pi/2);
  add(new THREE.CylinderGeometry(48,48,10,32),brass,0,917,-89,pi/2);
  const socket=[[0,-27],[42,-27],[42,4],[39,8],[36,11],[36,46],[39,49],[39,56],[37,59],[31,59],[31,52]];
  add(new THREE.LatheGeometry(socket.map(p=>new THREE.Vector2(...p)),36),brass,0,919,-91,-Math.atan2(4,3));
  add(new THREE.LatheGeometry([[31,52],[31,26],[0,26]].map(p=>new THREE.Vector2(...p)),36),shade,0,919,-91,-Math.atan2(4,3));
  for(const s of [-1,1]){
    add(new THREE.CylinderGeometry(7,7,5,6),patina,s*36,937,-115,0,0,pi/2);
    add(new THREE.CylinderGeometry(4,4,2,12),bolt,s*39,937,-115,0,0,pi/2);
  }
  tier(176,10,986,20,2.9,satin);
  tier(189,17,995,24,4.2,iron);
  tier(182,9,1012,22,2.2,brass);
  // Lathe-turned oak ball, brass ferrule and blackened separation lines.
  turn([[0,1019],[82,1019],[84,1023],[81,1030],[66,1037],[55,1047],[56,1056],[0,1056]],iron);
  ring(79,3.3,1029,satin);ring(55,4.8,1050,shade);
  turn([[0,1049],[55,1049],[60,1054],[61,1062],[58,1068],[47,1073],[0,1073]],brass);
  ring(59,2.6,1063,polished);
  const ball=[[0,1070],[48,1070],[53,1075],[52,1082],[47,1087]];
  for(let i=0;i<=24;i++){
    const a=-1.074+i*(pi/2+1.074)/24;
    ball.push([97*Math.cos(a),1172+97*Math.sin(a)]);
  }
  turn(ball,oak,56);
  ring(52.3,2.4,1080,patina);
  for(const [m,parts] of bins){
    const mesh=new THREE.Mesh(mergeGeometries(parts),m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
