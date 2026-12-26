import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.375,.206,1];
const circle=2*Math.PI;

function canvasMap(w,h,paint){
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  paint(canvas.getContext('2d'));
  const t=new THREE.CanvasTexture(canvas); t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=4; return t;
}

function oakGrain(){
  const t=canvasMap(512,1024,c=>{
    const data=c.createImageData(512,1024);
    let state=1304;
    const noise=()=>((state=Math.imul(state,16807)>>>0)/4294967296)-.5;
    const grain=Array.from({length:512},()=>noise()*25);
    for(let y=0;y<1024;y++){
      const v=y*circle/1024;
      for(let x=0;x<512;x++){
        const u=x*circle/512;
        const waved=x+6*Math.sin(2*u+v)+3*Math.cos(3*v-u)+1.2*Math.sin(11*u+2*v);
        const a=circle*waved/512;
        const fleck=Math.max(0,Math.cos(93*a+Math.sin(52*v)))**9;
        const g=grain[(Math.floor(waved)+512)%512]+10*Math.cos(10*a)+
          7*Math.sin(38*a+Math.sin(6*a)) + 6*Math.cos(4*a+v) + noise()*16 - fleck*18;
        const idx=(y*512+x)*4;
        data.data[idx]=195+g; data.data[idx+1]=127+g*.83;
        data.data[idx+2]=76+g*.75; data.data[idx+3]=255;
      }
    }
    c.putImageData(data,0,0);
    for(let i=0;i<1600;i++){
      c.fillStyle=i%2?'rgba(91,34,21,.19)':'rgba(249,195,123,.17)';
      c.fillRect((noise()+.5)*512,(noise()+.5)*1024,(noise()+.7)*1.75,(noise()+.52)*27);
    }
  });
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  return t;
}

function clockDial(){
  return canvasMap(1024,1024,c=>{
    c.translate(512,512);
    const antique=c.createRadialGradient(-52,-64,35,0,0,511);
    antique.addColorStop(0,'#ffefcf');antique.addColorStop(.87,'#f7e6c7');antique.addColorStop(1,'#c69968');
    c.fillStyle=antique;c.fillRect(-512,-512,1024,1024);
    const dark='#26252a', red='#b74027';
    function ring(r,s,color){
      c.beginPath();c.arc(0,0,r,0,circle);c.strokeStyle=color;c.lineWidth=s;c.stroke();
    }
    ring(462,9,dark);ring(411,5,dark);ring(404,2,dark);
    ring(258,5,dark);ring(248,2,dark);ring(160,2,red);
    c.fillStyle=dark;c.textAlign='center';c.textBaseline='middle';
    const figures=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];
    for(let i=0;i<60;i++){
      const width=i%5?7:20;
      c.fillRect(-width/2,-463,width,53);
      if(i%5===0){
        c.save();c.translate(0,-332);c.scale(.65,1);
        c.font='bold 158px "Times New Roman", serif';
        c.fillText(figures[i/5],0,8,238);
        c.restore();
      }
      c.rotate(circle/60);
    }
    c.fillStyle=red; c.font='bold 56px Georgia,serif';
    for(let i=0;i<12;i++){
      const a=i*circle/12;
      c.fillText(12+(i||12),Math.sin(a)*204,4-Math.cos(a)*204);
    }
  });
}

function cardStock(){
  return canvasMap(576,864,c=>{
    const page=c.createLinearGradient(0,0,0,864);
    page.addColorStop(0,'#ffedc3');page.addColorStop(.9,'#f3dfba');page.addColorStop(1,'#a37a52');
    c.fillStyle=page;c.fillRect(0,0,576,864);
    c.fillStyle='#a63524';c.fillRect(0,15,576,17);
    c.font='bold 81px Georgia,serif'; c.fillText('047',373,119);
    c.fillStyle='#f0c396';c.fillRect(32,145,62,640);
    c.fillStyle='#ab4e36';c.fillRect(25,132,526,9);
    c.fillRect(318,136,6,657);
    c.fillStyle='#417078';
    for(const x of [25,94,210,431,548]) c.fillRect(x,140,3,660);
    for(let i=0;i<=10;i++) c.fillRect(25,144+65*i,526,3.3);
    c.textAlign='center';c.font='bold 32px Georgia,serif';
    for(let i=0;i<10;i++) c.fillText(i+1,61,189+65*i);
    const marks=['7:54 12:01 1:00 5:15','7:59 12:07 1:04 5:10','8:02 12:04 1:05 5:25','8:07'];
    marks.forEach((line,j)=>{
      line.split(' ').forEach((mark,i)=>{
        c.save();c.translate(150+113*i,185+65*j+(i*j%3)*5);c.rotate(-.06+(i%3)*.036);
        c.font='bold 34px monospace';
        c.fillStyle=(i+j)%2?'#ac432f':'#353544';c.fillText(mark,0,0);c.restore();
      });
    });
  });
}

export function createProp(){
  const root=new THREE.Group();root.name='Oak case card time recorder';
  const body=new THREE.Group();body.scale.setScalar(.001);body.position.z=-.015;root.add(body);
  const material=(name,color,metalness,roughness,map=null)=>new THREE.MeshStandardMaterial({
    name,color,roughness,metalness,map
  });
  const grain=oakGrain();
  const oak=material('Quarter sawn golden oak',0xd5bbab,0,.41,grain);
  const honey=material('Amber shellac high edges',0xeecdb6,0,.34,grain);
  const stain=material('Dark walnut stain',0x8f7867,0,.38,grain);
  const casting=material('Painted midnight teal iron',0x1f494b,.46,.32);
  const castEdge=material('Worn green raised mouldings',0x356867,.4,.35);
  const bronze=material('Oxidized bronze',0x89532c,.7,.46);
  const brass=material('Polished yellow brass',0xd9a04c,.77,.31);
  const highlight=material('Brass cut edges',0xf2c57d,.74,.28);
  const nickel=material('Steel guides',0x939f9e,.74,.31);
  const red=material('Lacquer red',0xba3520,.27,.31);
  const black=material('Blued tool steel',0x202832,.47,.26);
  const grip=material('Rosewood handle',0x6b251b,.1,.29);
  const dial=material('Roman porcelain dial',0xe5e0dc,.04,.55,clockDial());
  const card=material('Ruled time card',0xf2e8d8,0,.79,cardStock());
  const add=(geometry,m,x,y,z)=>{
    const part=new THREE.Mesh(geometry,m);
    part.position.set(x,y,z);body.add(part);return part;
  };
  const box=(m,x,y,z,w,h,d,r=0)=>{
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(m.map===grain){
      // Project the grain along each stile and cross-wise on mouldings.
      const p=g.attributes.position,uv=g.attributes.uv;
      for(let i=0;i<p.count;i++){
        const gx=p.getX(i),gy=p.getY(i),gz=p.getZ(i);
        const u=h>w ? gx+gz : gz+gy;
        const v=h>w ? gy : gx+.3*gz;
        uv.setXY(i,(u+.3*x+y)/175,(v+x*.6-y)/510);
      }
    }
    return add(g,m,x,y,z);
  };
  function turn(m,x,y,z,points,n=32,axis='z'){
    const g=new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),n);
    if(axis==='z')g.rotateX(Math.PI/2);
    if(axis==='x')g.rotateZ(-Math.PI/2);
    return add(g,m,x,y,z);
  }
  function post(m,x,y,z,r,l,axis='y',n=16){
    const g=new THREE.CylinderGeometry(r,r,l,n);
    if(axis==='z')g.rotateX(Math.PI/2);
    if(axis==='x')g.rotateZ(-Math.PI/2);
    return add(g,m,x,y,z);
  }
  const bead=(m,x,y,z,r,t,n=56)=>add(new THREE.TorusGeometry(r,t,6,n),m,x,y,z);
  function rivet(x,y,z,r=4.5,angle=.5,side=1) {
    turn(brass,x,y,z,[[0,-1],[r,-1],[r,.18*r],[.76*r,.41*r],[0,.46*r]],14).rotation.y=side<0?Math.PI:0;
    box(black,x,y,z+side*.45*r,r*1.4,r*.23,.55).rotation.z=angle;
  }
  function stamped(m,points,z,d,b=1){
    const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    shape.closePath();
    return add(new THREE.ExtrudeGeometry(shape,{depth:d,bevelSize:b,
      bevelThickness:b,bevelSegments:2}),m,0,0,z);
  }

  // Cabinet with a stepped cap and plinth. The right-hand side carries
  // the crank bearing while the front door is hung from the left.
  box(stain,0,338,-37,342,600,195,5);
  box(oak,0,338,59,338,588,19,4);
  for(const [y,width,height,depth,m] of [[9,401,18,260,stain],[23,397,12,256,honey],
    [33,385,10,245,oak],[46,366,17,229,stain],[628,366,13,229,stain],
    [639,380,12,245,oak],[650,400,13,259,honey],[663,407,15,264,stain],
    [674,398,9,260,oak]]){
    box(m,0,y,-20,width,height,depth,Math.min(4,height*.42));
  }
  for(const s of [-1,1]) {
    box(oak,s*174,338,-40,14,560,151,4);
    box(stain,s*181,338,-40,5,510,119,2);
    box(oak,s*185,338,-40,6,491,106,2.8);
    for(const z of [-122,43]){
      box(honey,s*175,338,z,24,561,26,3.8);
    }
    for(const y of [68,610])box(oak,s*174,y,-41,22,25,150,3.5);
    box(stain,s*157,338,70,30,565,17,3);
    box(honey,s*157,338,80,18,560,12,3.5);
    box(oak,s*157,338,86,8,552,4,1.7);
    for(const y of [70,605]) {
      box(oak,s*157,y,78,35,29,26,3);
      box(brass,s*157,y,93,23,17,3,1.35);
      rivet(s*157,y,95,4,y);
    }
  }
  for(const y of [140,540]){
    box(bronze,-178,y,70,20,50,10,2.6);
    post(brass,-180,y,78,6.3,54);
    post(highlight,-180,y,78,7,24);
  }
  box(stain,0,337,70,292,14,9,3);box(honey,0,341,78,281,8,8,3);
  // Rear cover, rebate and recessed keyhole hangers.
  box(oak,0,339,-136,301,531,9,4);
  for(const s of [-1,1]) {
    box(stain,s*128,338,-142,25,545,8,2);
    for(const y of [102,572])rivet(s*128,y,-147,5,s*.7,-1);
    box(bronze,s*86,569,-143,32,51,5,1.8);
    post(black,s*86,562,-146,8,2,'z');
    box(black,s*86,571,-146,7,20,2);
    rivet(s*86,588,-146,3.7,s*.32,-1);
  }

  // Bezel in three finishes with an inner sight ring and railway minutes.
  const cy=484;
  turn(casting,0,cy,69,[[0,-2],[133,-2],[137,1],[138,6],[135,11],[129,14],
    [126,19],[119,22],[111,13],[0,13]],72);
  turn(brass,0,cy,69,[[117,16],[125,14],[127,17],[126,22],[123,26],
    [117,27],[112,24],[109,17],[108,11],[120,11]],72);
  bead(highlight,0,cy,96,119,1.5,72);
  bead(bronze,0,cy,82,129,2,72);
  add(new THREE.CircleGeometry(111,80),dial,0,cy,83);
  for(let i=0;i<4;i++){
    const a=(i+.5)*circle/4;
    rivet(133*Math.cos(a),cy+133*Math.sin(a),80,4,i*.4);
  }
  function pointer(a,l,w,z){
    const h=stamped(black,[[0,-.21*l],[-w,-.11*l],[-w*.53,.45*l],[-1.7*w,.64*l],
      [0,l],[1.7*w,.64*l],[w*.53,.45*l],[w,-.11*l]],z,1.8,.67);
    h.rotation.z=a;h.position.y=cy;
    if(w>4)bead(highlight,-.64*l*Math.sin(a),cy+.64*l*Math.cos(a),z+2.5,3.1,1.2,16);
  }
  pointer((4-7/60)*circle/12,68,4.85,86);
  pointer(-7*circle/60,97,2.9,90);
  post(bronze,0,cy,90,8.6,10,'z',24);rivet(0,cy,95,5.9,.2);
  // Brass escutcheon for the locked record compartment.
  turn(brass,125,350,77,[[0,-5],[13,-5],[14,0],[12,4],[0,4]],24);
  post(black,125,353,81.3,4.6,1.5,'z');box(black,125,348,81.5,5,12,1.5);

  // Cast recorder head, raised ribs, brass guide rails and ticket mouth.
  box(stain,0,191,72,279,266,16,7);
  box(bronze,0,192,82,270,259,11,5);
  box(casting,0,192,88,264,252,16,7);
  box(castEdge,0,235,98,221,148,12,5);
  box(black,0,232,105,210,140,8,3);
  for(const s of [-1,1]){
    for(const y of [81,301])rivet(s*115,y,96,5.5,s*y*.12);
    box(casting,s*94,232,110,24,132,12,4);
    box(brass,s*87,232,118,7,129,7,2.8);
    for(const y of [182,282])rivet(s*95,y,117,3.2,y);
    box(nickel,s*64,222,118,10,143,15,3);
    box(bronze,s*65,216,128,14,128,9,3);
    box(brass,s*64,216,133,15,122,5,2);
  }
  box(casting,0,131,123,246,83,65,9);
  box(castEdge,0,167,130,255,19,86,5);
  box(brass,0,176,131,245,8,76,3);
  box(black,0,180,131,147,3,22,1.2);
  for(const z of [118,145])post(highlight,0,181,z,3.5,153,'x');
  for(const s of [-1,1]) {
    for(const y of [107,147])rivet(s*105,y,156,4.9,.62*y);
    post(brass,s*99,179,136,6,5);
  }

  // The card is cut at one corner and has two real registration holes.
  const paper=new THREE.Shape();
  paper.moveTo(-56,0);paper.lineTo(56,0);paper.lineTo(56,156);
  paper.lineTo(-43,156);paper.lineTo(-56,143);paper.closePath();
  for(const x of [-34,-21]){
    const hole=new THREE.Path();hole.absarc(x,142,3.3,0,circle,false);paper.holes.push(hole);
  }
  const sheet=new THREE.ExtrudeGeometry(paper,{depth:1,bevelEnabled:false,curveSegments:8});
  for(let i=0;i<sheet.attributes.position.count;i++){
    const p=sheet.attributes.position;
    sheet.attributes.uv.setXY(i,(p.getX(i)+56)/112,p.getY(i)/156);
  }
  add(sheet,card,0,173,130).rotation.x=-.045;

  box(bronze,0,129,156,174,41,5,2);
  box(black,0,129,159,166,34,3,1);
  post(nickel,0,125,164,4.2,173,'x');
  for(let i=-3;i<=3;i++){
    box(brass,23*i,141,161,3.1,6,1.9);
    if(i<3)box(nickel,23*i+11.5,143,161,1.7,3.8,1.9);
  }
  box(brass,-23,125,166,31,18,12,3);
  stamped(red,[[-30,131],[-23,143],[-16,131]],171,2,.65);
  box(grip,-23,123,176,20,9,12,3);

  // Throw lever, tapered web and turned rosewood grip. Axle runs along X.
  const pivotY=161,pivotZ=-7;
  turn(bronze,179,pivotY,pivotZ,[[0,0],[44,0],[46,3],[45,10],[42,12],[0,12]],40,'x');
  turn(casting,191,pivotY,pivotZ,[[0,0],[38,0],[36,7],[26,12],[25,24],[0,24]],40,'x');
  post(brass,220,pivotY,pivotZ,24,18,'x',32);
  post(black,235,pivotY,pivotZ,15,14,'x',8);
  post(highlight,244,pivotY,pivotZ,9,6,'x',24);
  const endY=288,endZ=102;
  const dy=endY-pivotY,dz=endZ-pivotZ,L=Math.hypot(dy,dz),ang=Math.atan2(dz,dy);
  for(const [mat,x,w,d] of [[brass,221,18,14],[bronze,230,8.4,3]]) {
    const arm=stamped(mat,[[-w,9],[-w*.62,L-12],[w*.62,L-12],[w,9]],-d/2,d,1.7);
    arm.position.set(x-d/2,pivotY,pivotZ);
    arm.rotation.set(ang,Math.PI/2,0);
  }
  post(brass,222,endY,endZ,19,20,'x',32);
  post(nickel,245,endY,endZ,11,32,'x',24);
  post(bronze,236,endY,endZ,15,4,'x',24);
  turn(grip,259,endY,endZ,[[0,-2],[13,-2],[17,3],[17,8],[14,12],[14,17],
    [19,30],[21,42],[20,52],[17,59],[10,64],[0,65]],32,'x');
  post(brass,260,endY,endZ,17,7,'x',28);
  post(highlight,324,endY,endZ,7.5,4,'x',24);
  for(let i=0;i<6;i++) {
    const a=i*circle/6;
    post(brass,190,pivotY+39*Math.cos(a),pivotZ+39*Math.sin(a),4.5,7,'x',8);
  }
  return root;
}
