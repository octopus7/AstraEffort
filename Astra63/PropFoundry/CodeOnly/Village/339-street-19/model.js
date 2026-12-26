import * as THREE from 'three';

export const view=[.37,.16,1];

// Domed and edge-rolled porcelain-on-steel street plaque.
// The press tool and artwork are laid out together in millimetres.
export function createProp(){
  const root=new THREE.Group(), plate=new THREE.Group();
  plate.scale.setScalar(.001);root.add(plate);
  const tau=Math.PI*2;
  let seed=33628951;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function material(name,color,metalness,roughness,map){
    const m=new THREE.MeshStandardMaterial({name,color,metalness,roughness});
    if(map)m.map=map;
    return m;
  }
  const backing=material('Blue grey counter enamel',0x4a6466,.32,.45);
  const edge=material('Glazed malachite rolled edge',0x126058,.22,.24);
  const shade=material('Deep blue green ferrule',0x173d41,.38,.4);
  const bronze=material('Tarnished brass bushings',0x95673d,.68,.41);
  const brass=material('Slotted brass screw heads',0xd9a351,.72,.3);
  const iron=material('Blued iron pegs',0x37404b,.59,.45);
  const white=material('Oyster white enamel bead',0xffefc7,.1,.29);
  const black=material('Recess patina',0x422f23,.32,.59);
  function add(g,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);plate.add(o);return o;
  }
  function outline(d){
    const s=new THREE.Shape(),r=61-d,k=.55228475*r;
    s.moveTo(-389,d);s.lineTo(389,d);
    s.bezierCurveTo(389+k,d,450-d,61-k,450-d,61);
    s.lineTo(450-d,355);s.bezierCurveTo(450-d,355+k,389+k,416-d,389,416-d);
    s.lineTo(161,416-d);
    s.bezierCurveTo(108,416-d,111,509-d,0,509-d);
    s.bezierCurveTo(-111,509-d,-108,416-d,-161,416-d);
    s.lineTo(-389,416-d);s.bezierCurveTo(-389-k,416-d,-450+d,355+k,-450+d,355);
    s.lineTo(-450+d,61);s.bezierCurveTo(-450+d,61-k,-389-k,d,-389,d);
    s.closePath();return s;
  }
  const base=new THREE.ExtrudeGeometry(outline(3),{
    depth:6,bevelEnabled:true,bevelSegments:4,bevelSize:3,bevelThickness:3,curveSegments:14
  });
  add(base,backing,0,0,-6);
  // A shaped section swept around the entire pressed border, crown included.
  function band(m,section){
    const positions=[],indices=[];
    const profile=section.map(([d,z])=>{
      const pts=outline(d).getPoints(18);
      if(pts[0].distanceTo(pts.at(-1))<1e-6)pts.pop();
      return pts.map(p=>[p.x,p.y,z]);
    });
    const n=profile[0].length;
    for(let i=0;i<section.length;i++){
      for(let j=0;j<n;j++){
        positions.push(...profile[i][j]);
        if(i){
          const u=(i-1)*n+j,v=(i-1)*n+(j+1)%n;
          indices.push(u,v,u+n,v,v+n,u+n);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setIndex(indices);g.computeVertexNormals();add(g,m);
  }
  band(shade,[[.3,-3],[.3,.5],[1,3],[3,4],[7,4]]);
  band(edge,[[2,3],[3.5,6],[6,8],[9,8.4],[12,7.3],[16,4.3],[18,4],[30,4],[33,5],[37,5]]);
  band(white,[[17.8,4],[18.5,4.55],[21,4.55],[21.7,4]]);
  band(white,[[30,4.1],[32,6.3],[34,6.9],[38,6.9],[40,5.1],[41,4]]);
  band(shade,[[40,5],[41,4.6],[43,4.5],[44,4.2]]);
  // Draw the kiln-fired lettering, rules, and a port authority anchor crest.
  const canvas=document.createElement('canvas');
  canvas.width=2250;canvas.height=1300;
  const c=canvas.getContext('2d'),scale=2.5;
  c.setTransform(scale,0,0,-scale,450*scale,520*scale);
  const porcelain='#fff1cc', gold='#e8b962', deep='#102f50';
  const ground=c.createLinearGradient(0,0,0,512);
  ground.addColorStop(0,'#123961');ground.addColorStop(.52,'#19477c');ground.addColorStop(1,'#18375e');
  c.fillStyle=ground;c.fillRect(-450,0,900,520);
  function stroke(col,w,...p){
    c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();
  }
  function petal(col,x,y,w,h,angle){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.fill();
  }
  function fill(col,...p){
    c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill();
  }
  function lettering(text,x,y,width,height,gap,face){
    c.save();c.font='bold 200px '+face;c.textAlign='left';c.textBaseline='alphabetic';
    const chars=Array.from(text);
    const total=chars.reduce((w,ch)=>w+c.measureText(ch).width,0)+gap*(chars.length-1);
    c.translate(x-width/2,y);c.scale(width/total,-height/c.measureText('D').actualBoundingBoxAscent);
    for(const ch of chars){
      c.fillStyle=deep;c.fillText(ch,1.9,4.4);
      c.fillStyle=porcelain;c.fillText(ch,0,0);
      c.translate(c.measureText(ch).width+gap,0);
    }
    c.restore();
  }
  lettering('DOCKS',0,99,698,144,3,'Georgia');
  lettering('RUE DES',0,274,364,54,16,'Georgia');
  for(let dir of [-1,1]){
    c.save();c.scale(dir,1);
    // Fine enamel lines stop short of the fixing bosses.
    c.strokeStyle=porcelain;c.lineWidth=2.6;c.beginPath();
    c.moveTo(0,57);c.lineTo(349,57);c.quadraticCurveTo(354,94,393,99);
    c.lineTo(393,317);c.quadraticCurveTo(353,321,349,359);c.lineTo(180,359);c.stroke();
    stroke(gold,2.1,199,301,348,301);
    fill(gold,204,301,236,294,333,301,236,308);
    fill(gold,346,301,355,295,364,301,355,307);
    // Short laurel bough either side of the anchor.
    c.strokeStyle=gold;c.lineWidth=2.8;c.beginPath();c.moveTo(14,356);c.quadraticCurveTo(75,357,121,386);c.stroke();
    for(let j=0;j<5;j++){
      const x=48+16*j,y=361+2.2*j+j*j*.81;
      petal(gold,x-3,y+8,10,3.4,1.06+.063*j);
      petal(gold,x+5,y-5,11,3.5,-.34+.093*j);
    }
    petal(gold,127,390,14,4,.62);
    c.restore();
  }
  c.lineCap='round';c.lineJoin='round';c.strokeStyle=porcelain;c.lineWidth=5;
  c.beginPath();c.arc(0,442,10,0,tau);c.stroke();
  stroke(porcelain,8,0,430,0,362);stroke(porcelain,6,-24,418,24,418);
  c.beginPath();c.moveTo(-39,389);c.quadraticCurveTo(-32,369,0,366);c.quadraticCurveTo(32,369,39,389);c.stroke();
  for(const s of [-1,1])fill(porcelain,42*s,401,23*s,385,45*s,381);
  fill(porcelain,-8,366,0,357,8,366);

  // Dark edge freckles and slight rust blooms where the glaze has broken.
  const mounts=[[-389,61],[389,61],[389,355],[-389,355]];
  for(const [x,y] of mounts){
    const g=c.createRadialGradient(x,y,11,x,y,31);
    g.addColorStop(0,'#8e4526b0');g.addColorStop(1,'#65361900');
    petal(g,x,y,31,31,0);
    if(y>100){
      const h=34+rand()*68;
      const run=c.createLinearGradient(0,y-12,0,y-h);
      run.addColorStop(0,'#ae593a91');run.addColorStop(1,'#a4673f00');
      fill(run,x-8,y-10,x+9,y-10,x+1,y-h,x-2,y-h);
    }
    for(let j=0;j<28;j++){
      const a=rand()*tau,r=12+rand()*13;
      petal(j%2?'#703e2d':'#b37846',x+Math.sin(a)*r,y+Math.cos(a)*r,1+rand()*2,1+rand(),a);
    }
  }
  for(let j=0;j<145;j++){
    const x=rand()*790-395,y=41+rand()*4;
    const size=.3+rand()*5;
    petal('#9c623e',x,y,size,rand()*2,rand()-.5);
    petal('#352e30',x,y,size*.67,rand()*1.5,rand()-.5);
  }
  for(let j=0;j<7500;j++){
    const x=rand()*900-450,y=rand()*510;
    c.fillStyle=j%3?'#10203834':'#fff6ce45';
    c.fillRect(x,y,rand()*1.6+.2,rand()*.87+.2);
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const enamel=material('Cobalt blue porcelain with cream lettering',0xffffff,.12,.285,tex);
  const face=new THREE.ShapeGeometry(outline(40.5),18);
  const p=face.attributes.position,uv=face.attributes.uv;
  for(let j=0;j<p.count;j++)uv.setXY(j,(450+p.getX(j))/900,p.getY(j)/520);
  add(face,enamel,0,0,4.47);
  // Each screw has a recessed slot and a steel standoff, visible on the reverse.
  function cylinder(m,x,y,z,a,b,h,n=28){
    const o=add(new THREE.CylinderGeometry(a,b,h,n),m,x,y,z);
    o.rotation.x=Math.PI/2;return o;
  }
  function rim(m,x,y,z,r,t){add(new THREE.TorusGeometry(r,t,6,32),m,x,y,z);}
  for(const [x,y] of mounts){
    cylinder(iron,x,y,-12,22,20,6);
    rim(shade,x,y,-14.6,17.5,1.5);
    cylinder(bronze,x,y,-18,14.9,14.9,8,6);
    cylinder(iron,x,y,-23,8.5,8.3,4);
    cylinder(shade,x,y,5.5,18,19,2.3);
    cylinder(bronze,x,y,7.6,16,17.7,2.8);
    rim(brass,x,y,9,15.4,1.2);
    cylinder(brass,x,y,10.2,11.7,13,3.6);
    cylinder(black,x,y,12.2,11.55,11.55,.75);
    const angle=rand()*Math.PI;
    for(let j=0;j<2;j++){
      const cap=new THREE.Shape();
      cap.absarc(0,0,11,.17,Math.PI-.17,false);cap.closePath();
      const g=new THREE.ExtrudeGeometry(cap,{depth:1.6,bevelSize:.62,bevelThickness:.75,bevelSegments:3,curveSegments:12});
      add(g,brass,x,y,12.4).rotation.z=angle+j*Math.PI;
    }
  }
  // Centre the fixing depth on the mounting axis.
  plate.position.z=.005;
  return root;
}
