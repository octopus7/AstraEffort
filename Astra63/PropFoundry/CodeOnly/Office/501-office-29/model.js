import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.53,.37,1];

// Double-faced grocer's spring scale. The customer's dial and the clerk's
// dial share a spindle. Geometry is drawn in millimetres.
export function createProp(){
  const root=new THREE.Group(), batches=new Map();
  const pi=Math.PI, R=pi/2, tau=2*pi;
  const finish=(name,color,metalness,roughness,map=null)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const enamel=finish('Oxblood stove enamel',0x922e21,.3,.27);
  const lip=finish('Vermilion enamel edges',0xb03b24,.26,.29);
  const wine=finish('Deep red lacquer reveals',0x581e1e,.32,.37);
  const dark=finish('Graphite cast iron',0x253138,.54,.38);
  const bronze=finish('Bronze green patina',0x345958,.52,.36);
  const brass=finish('Spun yellow brass',0xe7ab53,.71,.3);
  const gold=finish('Hand buffed gilt rim',0xffdb87,.72,.23);
  const shade=finish('Recessed brown brass',0x89502d,.59,.35);
  const steel=finish('Cold polished shaft',0xa5b9bf,.69,.28);
  const red=finish('Scarlet index',0xd42212,.13,.27);
  const pan=finish('Brushed weighing brass',0xe3b568,.61,.39);
  const inside=finish('Scrubbed brass bowl lining',0xf4ce89,.53,.4);
  const cork=finish('Dark rubber feet',0x302522,.03,.75);
  const center=219;
  function add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    g.rotateZ(rz);g.rotateX(rx);g.rotateY(ry);g.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,b=0){
    add(m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),x,y,z);
  }
  function disc(m,x,y,z,r,d,rx=0,ry=0,n=32){
    add(m,new THREE.CylinderGeometry(r,r,d,n),x,y,z,rx,ry);
  }
  function lathe(m,x,y,z,points,rx=0,ry=0,n=48){
    add(m,new THREE.LatheGeometry(points.map(([r,h])=>new THREE.Vector2(r,h)),n),x,y,z,rx,ry);
  }
  function plate(m,points,x,y,z,d,bevel,ry=0){
    const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2});
    add(m,g.translate(0,0,-d/2),x,y,z,0,ry);
  }
  function rivet(x,y,z,ry=0,r=4){
    disc(shade,x,y,z,r,2.2,R,ry,16);
    disc(gold,x+Math.sin(ry),y,z+Math.cos(ry),r*.83,2.5,R,ry,16);
    add(dark,new THREE.BoxGeometry(r*1.15,.93,.4),x+Math.sin(ry)*2.33,y,z+Math.cos(ry)*2.33,0,ry,.5);
  }

  // A loft through horizontal sections gives both the case mouldings and
  // the pan a continuous rolled edge. The pan rises higher at the ends.
  function loft(m,profile,steps,point){
    const pts=[],uv=[],ix=[];
    profile.forEach((row,j)=>{
      for(let i=0;i<steps;i++){
        pts.push(...point(row,i,steps));uv.push(i/steps,j/(profile.length-1));
        if(j===0)continue;
        const a=(j-1)*steps+i,b=(j-1)*steps+(i+1)%steps;
        ix.push(a,b,a+steps,b,b+steps,a+steps);
      }
    });
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    add(m,g);
  }
  function plinth(m,sections){
    loft(m,sections,36,([y,w,d,r],i)=>{
      const q=Math.floor(i/9),a=R*(q+i%9/8);
      return [(q<2?1:-1)*(w-r)+r*Math.sin(a),y,(q===0||q===3?1:-1)*(d-r)+r*Math.cos(a)];
    });
  }
  function bowl(m,sections){
    loft(m,sections,72,([r,h,raise],i,n)=>{
      const a=tau*i/n;
      return [r*Math.sin(a),h+raise*Math.sin(a)**2,.738*r*Math.cos(a)];
    });
  }

  // Levelling screws, heel and stepped red casting.
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=119*s,z=83*t;
    disc(cork,x,4,z,21,8,0,0,24);
    lathe(brass,x,0,z,[[19,6],[21,8],[21,12],[18,14],[12,15],[12,21]],0,0,24);
    disc(dark,x,20,z,14,8,0,0,8);
  }
  box(dark,0,25,0,295,9,214,4);
  plinth(dark,[[20,144,105,18],[21,153,113,24],[24,156,116,26],[30,156,116,26],[32,153,113,24]]);
  plinth(brass,[[30,155,115,26],[31,156,116,26],[34,156,116,26],[35,153,113,24]]);
  plinth(enamel,[[34,154,114,24],[37,155,115,25],[40,155,115,25],[44,150,110,21],[46,147,107,21],[63,145,105,20],[66,143,103,19],[68,140,100,18],[69,133,93,15],[69,126,86,14]]);
  box(enamel,0,66,0,267,6,185,2.5);
  plinth(gold,[[47,147.2,107.2,21],[48,147.5,107.5,21],[49.5,147,107,21]]);
  plinth(brass,[[60,146,106,20],[62,145.7,105.7,20],[63,145.2,105.2,20]]);
  box(wine,0,74,0,266,13,176,6);
  box(lip,0,81,0,259,10,170,4);
  for(const s of [-1,1]){
    const ry=s===1?0:pi;
    for(const t of [-1,1]){
      rivet(119*t,54.5,s*107,ry,3);
      rivet(147*s,54.5,t*74,s*R,3);
    }
    plate(gold,[[-19,0],[0,6],[19,0],[0,-6]],0,54.5,107*s,1.5,.5,ry);
    disc(wine,0,54.5,109*s,4,2,R,ry,20);
    for(const x of [-59,59])box(brass,x,54.5,s*107.3,69,1.5,1.4,.45);
  }

  // The cast cheeks splay toward the base, with a rolled toe at either end.
  const foot=[[-121,84],[-119,91],[-105,102],[-99,117],[-99,150],[-83,182],[83,182],[99,150],[99,117],[105,102],[119,91],[121,84]];
  plate(enamel,foot,0,0,0,135,6);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const rib=[[86,88],[109,88],[105,96],[94,112],[93,145],[86,147]].map(([x,y])=>[x*s,y]);
      plate(lip,rib,0,0,70*t,9,3);
      rivet(s*96,96,t*78,t===1?0:pi,5);
    }
  }
  disc(enamel,0,center,0,134,132,R,0,80);
  disc(wine,0,center,0,135,7,R,0,80);
  disc(brass,0,center,0,135.7,2.8,R,0,80);
  for(const s of [-1,1]){
    const ry=s*R;
    disc(wine,s*133,center,0,33,10,R,ry,40);
    disc(brass,s*139,center,0,28.5,6,R,ry,40);
    disc(bronze,s*142,center,0,24,6,R,ry);
    disc(dark,s*146,center,0,18,5,R,ry);
    disc(brass,s*152,center,0,15,12,R,ry,16);
    for(let j=0;j<16;j++){
      const a=tau*j/16;
      disc(gold,s*153,center+15*Math.cos(a),15*Math.sin(a),1.1,10,R,ry,7);
    }
    disc(gold,s*159,center,0,13,3,R,ry,24);
    rivet(s*161,center,0,ry,6.5);
  }

  // Fired cream dial, engraved 50 g subdivisions and an underglaze wheat
  // device. Only the measuring scale is printed. The pointer is real metal.
  const c=document.createElement('canvas');c.width=c.height=1280;
  const ctx=c.getContext('2d');ctx.translate(640,640);
  const patina=ctx.createRadialGradient(-80,-120,30,0,0,655);
  patina.addColorStop(0,'#fff5dc');patina.addColorStop(.82,'#f8e8c2');
  patina.addColorStop(.94,'#ecce93');patina.addColorStop(1,'#c19762');
  ctx.fillStyle=patina;ctx.fillRect(-640,-640,1280,1280);
  for(let i=0;i<20000;i++){
    ctx.fillStyle=i%2?'#85501b16':'#8244100e';
    ctx.fillRect(i*627%1280-640,636*Math.sin(i*311),2.5,2);
  }
  function rule(r,w,col){
    ctx.lineWidth=w;ctx.strokeStyle=col;ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();
  }
  rule(606,4,'#453122');rule(598,1.6,'#73372b');rule(487,3,'#76432c');
  rule(342,4,'#a67137');rule(331,2,'#b38143');
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(let i=0;i<200;i++){
    const major=i%20===0,half=i%10===0;
    const w=major?10:half?7:i%2?2:4;
    ctx.save();ctx.rotate(i*tau/200);
    ctx.fillStyle=major?'#a2291b':'#172930';
    ctx.fillRect(-w/2,-593,w,major?107:half?82:i%2?32:53);ctx.restore();
    if(major){
      const a=i*tau/200;
      ctx.fillStyle=i===0?'#af2a1c':'#1c2a2c';
      ctx.font='bold 127px Georgia,serif';
      ctx.fillText(String(i/20),419*Math.sin(a),-419*Math.cos(a)+6);
    }
  }
  ctx.fillStyle='#692f22';ctx.font='bold 88px Georgia,serif';ctx.fillText('kg',0,241);
  for(const s of [-1,1]){
    ctx.save();ctx.scale(s,1);
    ctx.strokeStyle='#a46b2f';ctx.lineWidth=5;ctx.beginPath();
    ctx.moveTo(95,230);ctx.bezierCurveTo(180,234,276,141,253,3);ctx.stroke();
    for(let j=0;j<8;j++){
      ctx.save();ctx.rotate(-j*.173+.04);
      ctx.fillStyle=j%2?'#a97136':'#b98a4e';
      ctx.beginPath();ctx.ellipse(223,10,8,32,-.51,0,tau);ctx.fill();
      ctx.beginPath();ctx.ellipse(272,5,8,31,.58,0,tau);ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=8;
  const dial=finish('Fired cream porcelain dial',0xffffff,.05,.36,texture);
  for(const s of [-1,1]){
    const ry=s===1?0:pi;
    // A removable stepped bezel sits proud of the drum seam.
    lathe(lip,0,center,0,[[132,49],[138,52],[142,57],[143.5,63],[143,75],[141,80],[138,84],[131,86],[120,86],[117,82]],R,ry,72);
    lathe(brass,0,center,0,[[142,68],[144,69],[144,72],[142,73]],R,ry,72);
    disc(dark,0,center,80*s,129,8,R,ry,72);
    lathe(shade,0,center,0,[[132,85],[133,89],[130,94],[115,94],[113,83]],R,ry,72);
    lathe(gold,0,center,0,[[130,90],[131,94],[128,98],[122,99],[118,96],[116,91],[115,85]],R,ry,72);
    lathe(brass,0,center,0,[[121,96],[118.4,95],[117,94],[115,87]],R,ry,72);
    add(dial,new THREE.CircleGeometry(116.8,80),0,center,84.2*s,0,ry);
    for(let k=0;k<6;k++){
      const a=(k+.5)*tau/6;
      rivet(125*Math.sin(a),center+125*Math.cos(a),99*s,ry,3.5);
    }
    // Open lance allows the zero to show through the tip.
    plate(dark,[[-2.5,58],[-5,22],[-6,-13],[-3,-19],[-8,-24],[0,-31],[8,-24],[3,-19],[6,-13],[5,22],[2.5,58]],0,center,89*s,2,.75,ry);
    const lance=[[-3,-12],[-2,57],[-15,74],[0,109],[15,74],[2,57],[3,-12]];
    const tip=new THREE.Shape(lance.map(p=>new THREE.Vector2(...p)));
    tip.holes.push(new THREE.Path([[0,60],[12,75],[0,100],[-12,75]].map(p=>new THREE.Vector2(...p))));
    add(red,new THREE.ExtrudeGeometry(tip,{depth:1.4,bevelSize:.28,bevelThickness:.3,bevelSegments:1}),0,center,90*s,0,ry);
    disc(shade,0,center,90*s,17,7,R,ry);
    disc(brass,0,center,94*s,15,5,R,ry);
    disc(dark,0,center,98*s,10,5,R,ry);
    rivet(0,center,101*s,ry,7);
  }
  // Calibrating sleeve, exposed piston and cast pan cradle.
  lathe(enamel,0,0,0,[[54,340],[54,349],[51,354],[43,357],[41,361],[41,368],[34,371],[0,371]]);
  disc(gold,0,356,0,47,3);
  disc(wine,0,369,0,42,5);
  disc(brass,0,372,0,41,4);
  disc(steel,0,384,0,27,23);
  disc(dark,0,394,0,33,6);
  disc(brass,0,398,0,40,5);
  for(const z of [-26,26]){
    const beam=[[-110,410],[-110,415],[-97,415],[-66,406],[-14,403],[14,403],[66,406],[97,415],[110,415],[110,410],[67,394],[27,386],[-27,386],[-67,394]];
    plate(bronze,beam,0,0,z,13,2);
    for(const x of [-88,88])rivet(x,405,z+Math.sign(z)*9,z>0?0:pi,3);
  }
  disc(shade,0,404,0,65,7);
  // Spun elliptic shop scoop, rolled bead and the brighter scoured inside.
  bowl(pan,[[1,406,0],[55,406,0],[85,408,2],[114,413,5],[148,421,10],[174,430,15],[193,441,21],[202,448,24],[205,453,25]]);
  bowl(shade,[[201,447,24],[204,448,24.5],[206,451,25]]);
  bowl(gold,[[204,449,24.5],[208,451,25],[209,455,25],[207,458,25],[203,459,25],[200,456,25],[199,452,24.8]]);
  bowl(inside,[[201,456,25],[198,451,24],[189,445,21],[170,435,15],[146,426,10],[112,418,5],[84,413,2],[54,411,0],[1,411,0]]);
  disc(inside,0,410,0,2.5,2);
  for(const [m,gs] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);mesh.name=m.name;root.add(mesh);
  }
  root.name='Double dial shop scale';root.scale.setScalar(.001);
  return root;
}
