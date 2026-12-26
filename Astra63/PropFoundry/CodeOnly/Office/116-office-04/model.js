import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.90,.435,1];

// A 10 by 8 inch double-extension plate camera. Workshop dimensions in mm.
export function createProp() {
  const root=new THREE.Group();
  const pi=Math.PI, tau=pi*2, parts=new Map(), V=THREE.Vector3;
  function finish(name,color,roughness=.48,metalness=0,map=null){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  }
  // Quarter-sawn cherry. Fibres follow the longest dimension of each board.
  const canvas=document.createElement('canvas');
  canvas.width=768; canvas.height=256;
  const ctx=canvas.getContext('2d'), im=ctx.createImageData(768,256);
  let seed=37;
  const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  for(let y=0;y<256;y++)for(let x=0;x<768;x++){
    const t=x/768*tau, q=y+4*Math.sin(t+.1*y)+1.8*Math.sin(2*t-y*.03)+.48*Math.sin(4*t+.19*y);
    const b=225+9*Math.sin(q*.235)+7*Math.sin(q*1.67)+5*Math.sin(q*3.2)+6*Math.sin(y*.052)-24*Math.pow(.5+.5*Math.cos(q*.57+.6*Math.sin(q*.2)),7)+13*rand();
    let i=(y*768+x)*4;
    im.data.set([b+6,b,b-7,255],i);
  }
  ctx.putImageData(im,0,0);
  const grain=new THREE.CanvasTexture(canvas);
  grain.colorSpace=THREE.SRGBColorSpace; grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
  grain.anisotropy=4;
  const cherry=finish('Varnished cherry wood',0xc97639,.37,0,grain),
    light=finish('Polished cherry mouldings',0xea9650,.34,0,grain),
    walnut=finish('Dark walnut casings',0x8c4529,.44,0,grain),
    brass=finish('Honey brass',0xd59441,.29,.74),
    edge=finish('Polished brass edges',0xf7c66a,.23,.78),
    tarnish=finish('Oxidized gunmetal',0x69442c,.45,.67),
    black=finish('Blackened brass',0x283032,.34,.54),
    iris=finish('Matte aperture',0x0b1519,.56,.1),
    grainRed=finish('Cordovan leather',0xa63734,.52),
    deepRed=finish('Dressed leather folds',0x80282b,.62),
    crease=finish('Worn raised folds',0xb14d3e,.59),
    glass=finish('Crown glass',0x185168,.105,.61),
    glassEdge=finish('Optical edge',0x317c83,.16,.5),
    silver=finish('Nickel plated hardware',0xbfc1b5,.27,.74),
    screen=finish('Ground glass',0xb9cfbf,.7),
    grid=finish('Etched glass lines',0x748c82,.6);
  function add(g,m,x=0,y=0,z=0,axis='y',angle=0){
    if(axis==='z') g.rotateX(pi/2);
    if(axis==='x') g.rotateZ(-pi/2);
    if(angle) g.rotateZ(angle);
    g.translate(x,y,z);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,r=.7,a=0){
    const g=r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    if(m.map){
      const {position:p,normal:n,uv}=g.attributes;
      const length=[w,h,d], l=length.indexOf(Math.max(...length)),i=(l+1)%3,j=(l+2)%3;
      const phase=rand(),side=rand();
      for(let k=0;k<p.count;k++){
        const s=Math.abs(n.getComponent(k,i))>Math.abs(n.getComponent(k,j))?j:i;
        uv.setXY(k,phase+p.getComponent(k,l)/440,side+p.getComponent(k,s)/160);
      }
    }
    add(g,m,x,y,z,'y',a);
  }
  function cyl(m,x,y,z,r,len,axis='z',n=24){
    add(new THREE.CylinderGeometry(r,r,len,n),m,x,y,z,axis);
  }
  function turn(m,x,y,z,profile,axis='z',n=48){
    const pts=profile.map(([a,b])=>new THREE.Vector2(a,b));
    add(new THREE.LatheGeometry(pts,n),m,x,y,z,axis);
  }
  function screw(x,y,z,r=3.2,axis='z'){
    cyl(tarnish,x,y,z,r+0.65,1.3,axis,12);
    if(axis==='z'){
      cyl(edge,x,y,z+.9,r,1.5,axis,12);
      box(tarnish,x,y,z+1.68,r*1.65,.87,.23,0,rand()*pi);
    }else{
      const s=Math.sign(x);
      cyl(edge,x+s*.85,y,z,r,1.6,axis,12);
      box(tarnish,x+s*1.72,y,z,.23,.9,r*1.6,0);
    }
  }
  function wheel(x,y,z,r,s){
    cyl(black,x,y,z,5,25,'x',16);
    x+=s*9;
    cyl(tarnish,x,y,z,r,9,'x');
    cyl(brass,x,y,z,r-1,11,'x');
    for(let i=0;i<20;i++)cyl(edge,x,y+Math.cos(i*pi/10)*r,z+Math.sin(i*pi/10)*r,1.08,8,'x',6);
    cyl(edge,x+s*5.6,y,z,r*.72,1,'x');
    screw(x+s*6,y,z,r*.3,'x');
  }
  // The removable tailboard rides on two mortised runners.
  for(const s of [-1,1]){
    box(walnut,118*s,15,-27,40,30,526,3);
    box(cherry,118*s,27,-27,41,12,526,2);
    box(brass,118*s,34,-32,15,3,502,.6);
    box(tarnish,s*118,35.65,-32,5,.7,500,0);
    box(light,137.9*s,14,-29,1.4,2,511,.4);
    box(brass,118*s,16,233,41,25,8,2);
    for(const x of [-10,10])screw(s*118+x,16,237);
    box(walnut,s*89,47,56,18,24,318,1.8);
    box(light,s*89,57,56,18,4,318,1.2);
    box(brass,s*89,47,214,18,24,4,1);
    screw(s*89,47,216,3.5);
    box(cherry,s*76,24,-100,44,14,340,1.5);
  }
  box(cherry,0,16,-256,205,29,61,2);
  box(cherry,0,16,-69,210,29,102,2);
  cyl(tarnish,0,2,-69,45,4,'y');
  cyl(black,0,1,-69,9,2,'y');
  box(cherry,0,16,213,202,28,44,2);
  box(light,0,26,227,202,4,12,1);
  box(brass,0,21,145,19,5,131,1);
  for(let j=0;j<20;j++)box(tarnish,0,23.6,92+j*5.4,18,.6,1.6,0);
  box(walnut,0,46,122,261,22,61,2);
  box(cherry,0,56,122,263,11,62,1.6);
  cyl(tarnish,0,43,125,5,300,'x');
  for(const s of [-1,1]){
    box(brass,s*126,46,126,21,26,61,2.5);
    wheel(s*140,43,125,16,s);
  }
  // Spring back, ground-glass frame and its brass corner shoes.
  box(walnut,0,199,-259,346,327,36,5);
  box(light,0,199,-244,347,327,14,3);
  box(cherry,0,199,-238,335,316,16,3);
  box(walnut,0,199,-230,310,282,12,3);
  box(cherry,0,199,-285,324,301,24,3);
  box(walnut,0,199,-297,281,238,6,2);
  box(screen,0,199,-300,259,215,4,1.2);
  for(let i=-2;i<=2;i++){
    box(grid,i*43,199,-302.15,.72,214,.4,0);
    box(grid,0,199+i*36,-302.15,258,.72,.4,0);
  }
  for(const s of [-1,1]){
    box(light,0,199+s*112,-302,278,9,8,1.5);
    box(light,s*134.5,199,-302,10,216,8,1.5);
    box(brass,s*150,199,-299,16,206,5,2);
    for(const y of [105,293])cyl(edge,s*150,y,-303,4,4,'z',12);
    box(brass,s*174,63,-257,5,67,43,2);
    box(brass,s*174,333,-257,5,50,43,2);
    for(const y of [44,77,321,345])screw(s*176, y,-257,3,'x');
    box(light,s*122,37,-255,85,13,66,2);
    cyl(brass,s*178,166,-254,10,10,'x',18);
    wheel(s*182,166,-254,14,s);
    for(const j of [-1,1]){
      box(brass,s*149,199+140*j,-229,36,15,6,2);
      box(brass,s*158,199+128*j,-229,18,36,6,2);
      screw(s*158,199+120*j,-226);
      screw(s*140,199+140*j,-226);
    }
  }
  box(walnut,0,359,-277,135,16,10,2);
  box(light,0,370,-277,144,9,19,3);
  // Fold the gussets on a bias. The corner pinches alternate with the pleats.
  const foldBuckets=new Map();
  function belt(z,w,h,r){
    return [[w-r,h],[r-w,h],[-w,h-r],[-w,r-h],[r-w,-h],[w-r,-h],[w,r-h],[w,h-r]].map(([x,y])=>[x,y+199,z]);
  }
  let prev;
  let lastTone=.2;
  function row(next,mat,tone=.2){
    if(prev)for(let i=0;i<8;i++){
      const j=(i+1)%8, m=i%2?deepRed:mat;
      if(!foldBuckets.has(m))foldBuckets.set(m,{p:[],c:[]});
      const {p,c}=foldBuckets.get(m);
      p.push(...prev[i],...prev[j],...next[j],...next[j],...next[i],...prev[i]);
      for(const v of [lastTone,lastTone,tone,tone,tone,lastTone])c.push(v,v,v);
    }
    prev=next;lastTone=tone;
  }
  for(let i=0;i<=14;i++){
    const z=-226+23.4*i, w=140-4*i, h=126-3*i;
    row(belt(z,w,h,3),deepRed);
    if(i===14)break;
    row(belt(z+10.6,w+10,h+10,18),grainRed,1);
    row(belt(z+12.2,w+10,h+10,18),crease,1);
  }
  for(const [m,{p,c}] of foldBuckets){
    const g=new THREE.BufferGeometry();
    m.vertexColors=true;
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();
    add(g,m);
  }
  // Rising front standard with slotted guides and a removable lens panel.
  box(walnut,0,199,107,208,217,22,3);
  box(cherry,0,199,126,226,234,30,4);
  box(light,0,199,140,229,237,10,3);
  box(walnut,0,199,146,202,211,7,1.8);
  box(cherry,0,199,150,186,195,10,2.5);
  for(const s of [-1,1]){
    box(cherry,s*123,176,122,20,240,42,3.5);
    box(brass,s*134,185,122,5,205,29,2);
    box(tarnish,s*137,182,122,2,162,9,.9);
    for(const y of [92,278])screw(s*137,y,122,3.1,'x');
    box(brass,s*123,291,122,23,11,45,2);
    wheel(s*140,199,122,14,s);
    box(brass,s*123,75,123,24,36,50,2);
    screw(s*123,74,148,3.25);
    for(const j of [-1,1]){
      box(brass,s*74,199+j*100,155,30,11,5,1.5);
      screw(s*76,199+j*100,158,2.75);
    }
  }
  box(brass,0,304,152,83,10,9,1.6);
  box(edge,0,299,158,34,16,6,1.3);
  screw(0,301,161,3.2);
  // Brass rapid rectilinear barrel, waterhouse stop slot and recessed glass.
  const lathe=(m,p)=>turn(m,0,199,0,p);
  cyl(tarnish,0,199,157,73,6,'z',48);
  cyl(brass,0,199,162,71,7,'z',48);
  for(let j=0;j<8;j++)screw(63*Math.cos(j*pi/4),199+63*Math.sin(j*pi/4),165.5,3);
  lathe(edge,[[58,165],[58,169],[55,171],[52,171],[51,178],[48,179]]);
  lathe(brass,[[49,177],[49,190],[47,192],[47,225],[49,227],[49,242],[53,246],[53,251]]);
  lathe(black,[[49.3,193],[49.3,198],[48,199]]);
  lathe(edge,[[48,224],[51,225],[51,228],[48,230]]);
  lathe(tarnish,[[51,239],[51,242],[50,243]]);
  box(tarnish,0,245,209,46,7,8,1.4);
  box(brass,0,254,209,30,16,4,.8);
  box(edge,0,262,209,34,5,9,1.4);
  cyl(tarnish,50,199,212,6,19,'x');
  cyl(edge,61,199,212,10,6,'x');
  screw(64,199,212,3.5,'x');
  lathe(brass,[[52,247],[57,249],[57,252],[56,254],[56,286],[57,287],[57,291],[55,293],[51.5,293]]);
  lathe(edge,[[57,285],[58,286],[58,291],[56,293],[52,293],[51,292]]);
  lathe(black,[[52,293],[50,291],[49,265],[46,262],[43,262],[42,259],[42,253]]);
  lathe(glassEdge,[[43,255],[42,258],[38,261],[35,262]]);
  lathe(glass,[[35,262],[31,263.1],[25,264.1],[21,264.7],[19,264.9]]);
  lathe(iris,[[19.05,264.9],[12,265.5],[0,265.8]]);
  const reflection=finish('Pale reflection on crown glass',0x8ab7b3,.12,.36);
  add(new THREE.LatheGeometry([new THREE.Vector2(33,262.8),new THREE.Vector2(30,264.1),new THREE.Vector2(29,264.2)],12,-1,.64),reflection,0,199,0,'z');
  cyl(reflection,-11,215,265.15,2.7,.72,'z',16);
  // Batch all fixed parts by finish, retaining explicit UVs and natural creases.
  for(const [m,gs] of parts){
    const obj=new THREE.Mesh(mergeGeometries(gs),m);
    obj.name=m.name;root.add(obj);
  }
  root.scale.setScalar(.001);
  return root;
}
