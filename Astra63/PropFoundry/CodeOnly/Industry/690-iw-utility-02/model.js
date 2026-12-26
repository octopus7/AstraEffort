import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.43,1,1];
const coverName='Hinged inspection cover';
const openAngle=-Math.PI*.614;

// Presented open for reading. Closing the cover leaves the stopcock setting alone.
export function setState(root,active){
  root.getObjectByName(coverName).rotation.x=active?0:openAngle;
  root.updateMatrixWorld(true);
}

export function createProp(){
  const root=new THREE.Group(),pi=Math.PI,V=THREE.Vector3,groups=new Map();
  root.name='Municipal water meter box';
  const cover=new THREE.Group();cover.name=coverName;
  cover.position.set(0,.253,-.185);root.add(cover);
  const stop=new THREE.Group();stop.name='Supply stopcock handwheel';
  stop.position.set(-.217,.189,0);root.add(stop);
  let target=root;
  const M=(name,color,metalness=.46,roughness=.51,map=null)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  function porcelain(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=c.height=1024;
    const g=c.getContext('2d');g.translate(512,512);
    const ink='#071615',red='#8c211a';
    function disk(x,y,r,color,weight=0){
      g.beginPath();g.arc(x,y,r,0,2*pi);
      if(weight){g.strokeStyle=color;g.lineWidth=weight;g.stroke()}
      else{g.fillStyle=color;g.fill()}
    }
    function text(s,x,y,size,color,font='serif'){
      g.font='bold '+size+'px '+font;g.fillStyle=color;
      g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y);
      if(size>=60){g.lineWidth=4;g.strokeStyle=color;g.strokeText(s,x,y)}
    }
    const paper=g.createRadialGradient(-61,-110,33,0,0,512);
    paper.addColorStop(0,'#fff9dc');paper.addColorStop(.88,'#f1e6bb');paper.addColorStop(1,'#ccb078');
    disk(0,0,512,paper);
    disk(0,0,484,ink,10);disk(0,0,469,ink,4);disk(0,0,346,'#997f52',5);
    for(let i=0;i<100;i++){
      g.save();g.rotate(.02*pi*i);
      g.fillStyle=i<10?red:ink;
      g.fillRect(i%10===0?-11:-4,-461,i%10===0?22:8,i%5===0?52:26);g.restore();
    }
    for(let i=0;i<10;i++){
      const a=.2*pi*i;text(i,382*Math.sin(a),-382*Math.cos(a),76,i===0?red:ink);
    }
    // Odometer window, three reduction registers and engraved metric unit.
    g.fillStyle='#997e48';g.fillRect(-222,-242,444,133);
    g.fillStyle=ink;g.fillRect(-216,-236,432,121);
    [...'03684'].forEach((digit,j)=>{
      g.fillStyle='#ffefcd';g.fillRect(-201+j*82,-224,72,96);
      text(digit,-165+82*j,-172,82,j===4?red:ink,'monospace');
    });
    text('m³',0,-66,66,ink);
    for(let i=0;i<3;i++){
      const x=(i-1)*186,y=i===1?195:133;
      disk(x,y,88,ink,12);disk(x,y,75,'#9e8757',3);
      for(let j=0;j<10;j++){
        const a=j*pi/5;
        text(j,x+61*Math.sin(a),y-61*Math.cos(a),22,ink);
      }
      g.save();g.translate(x,y);g.rotate([.58,-1.125,2.84][i]);
      g.fillStyle=red;g.beginPath();g.moveTo(-8,19);g.lineTo(0,-57);g.lineTo(8,19);g.fill();
      g.restore();disk(x,y,9,ink);
    }
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
    tex.name='Porcelain cubic metre register';return tex;
  }
  function saltWear(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=c.height=768;
    const g=c.getContext('2d');let seed=690;
    const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    g.fillStyle='#eaece6';g.fillRect(0,0,768,768);
    for(let k=0;k<280;k++){
      const x=768*r(),y=768*r(),d=5+67*r();
      const f=g.createRadialGradient(x,y,0,x,y,d);
      f.addColorStop(0,k%3?'rgba(50,49,43,.053)':'rgba(255,249,215,.36)');
      f.addColorStop(1,'rgba(167,157,147,0)');
      g.fillStyle=f;g.fillRect(x-d,y-d,d*2,d*2);
    }
    for(let i=0;i<7100;i++){
      g.fillStyle=i%3?'rgba(54,49,42,.33)':'rgba(255,249,207,.61)';
      g.fillRect(768*r(),768*r(),.6+1.7*r(),.4+3*r()**3);
    }
    const t=new THREE.CanvasTexture(c);
    t.name='Sea air pitting in enamel';t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    return t;
  }
  const patina=saltWear();
  const body=M('Bottle green municipal iron','#2a6a67',.41,.53,patina),
    edge=M('Faded cast edges','#5d978c',.47,.52,patina),
    inset=M('Deep recessed enamel','#214e4e',.37,.5,patina),
    dark=M('Black iron shoe and bushes','#343e3e',.57),
    steel=M('Polished bolt steel','#8e9c9c',.66,.35),
    brass=M('Mellow yellow brass','#d9a556',.72,.35),
    gold=M('Bright bezel chamfer','#edc677',.68,.28),
    tarnish=M('Oxide in the brass recesses','#815833',.54,.61),
    pipe=M('Supply copper with patina','#ac633e',.68,.46),
    red=M('Valve wheel red enamel','#bb4028',.38,.44),
    cream=M('Warm porcelain inlay','#ddc997',.09,.47),
    face=M('Vitreous dial and counters','#c8c9c8',.035,.76,porcelain()),
    lens=M('Clear meter crystal','#c8eeee',.03,.15);
  lens.transparent=true;lens.opacity=.07;lens.depthWrite=false;
  function add(m,g){
    if(patina&&m.map===patina){
      const {position:p,normal:n,uv}=g.attributes;
      for(let i=0;i<p.count;i++){
        const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));
        const U=a>Math.max(b,c)?p.getZ(i):p.getX(i);
        const W=b>Math.max(a,c)?p.getZ(i):p.getY(i);
        uv.setXY(i,2.8*U+.41,2.8*W+.28);
      }
    }
    if(!groups.has(target))groups.set(target,new Map());
    const batch=groups.get(target);
    if(!batch.has(m))batch.set(m,[]);
    batch.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,b=0,yaw=0){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    add(m,g.rotateY(yaw).translate(x,y,z));
  }
  function pin(m,x,y,z,r,h,n=16,a='y',r2=r){
    const g=new THREE.CylinderGeometry(r2,r,h,n);
    if(a==='x')g.rotateZ(-pi/2);
    if(a==='z')g.rotateX(pi/2);
    add(m,g.translate(x,y,z));
  }
  function tube(m,pts,r,n=16){
    add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),n,r,8));
  }
  function ring(m,x,y,z,r,t,n=36){
    add(m,new THREE.TorusGeometry(r,t,7,n).rotateX(-pi/2).translate(x,y,z));
  }
  // Horizontal moulded rectangular rings with radiused corners and through holes.
  function rim(m,x,y,z,w,d,r,t,h,b=.0015){
    function outline(W,D,R){
      const a=W/2-R,v=D/2-R;
      const path=new THREE.Shape();
      path.moveTo(-a,-D/2);path.lineTo(a,-D/2);
      path.absarc(a,-v,R,-pi/2,0);path.lineTo(W/2,v);path.absarc(a,v,R,0,pi/2);
      path.lineTo(-a,D/2);path.absarc(-a,v,R,pi/2,pi);
      path.lineTo(-W/2,-v);path.absarc(-a,-v,R,pi,pi*1.5);path.closePath();
      return path;
    }
    const s=outline(w,d,r);s.holes.push(outline(w-2*t,d-2*t,Math.max(.002,r-t)));
    const g=new THREE.ExtrudeGeometry(s,{depth:h,curveSegments:3,bevelSegments:1,
      bevelEnabled:b>0,bevelSize:b,bevelThickness:b});
    add(m,g.rotateX(-pi/2).translate(x,y-h/2,z));
  }
  // Plinth lip, inspection well and cast corner ribs. Pipe stubs terminate
  // in open threaded collars for joining a line along X at y=.105 m.
  box(dark,0,.012,0,.677,.024,.327,.009);
  rim(dark,0,.021,0,.725,.365,.031,.026,.034);
  rim(edge,0,.031,0,.718,.358,.029,.021,.01);
  rim(body,0,.123,0,.691,.331,.028,.016,.185,.002);
  rim(inset,0,.206,0,.712,.352,.028,.027,.027,.003);
  rim(edge,0,.223,0,.74,.38,.036,.039,.021,.003);
  rim(body,0,.236,0,.735,.375,.034,.033,.009);
  rim(dark,0,.242,0,.677,.317,.018,.008,.004,.0007);
  for(const s of [-1,1]){
    for(const x of [-.298,-.161,.161,.298]){
      box(edge,x,.117,s*.168,.026,.165,.017,.004);
      box(body,x,.116,s*.175,.013,.154,.009,.002);
      pin(brass,x,.206,s*.179,.007,.011,6,'z');
    }
    for(const t of [-1,1]){
      box(body,.344*s,.116,.115*t,.017,.17,.02,.004);
      pin(steel,.335*s,.229,.162*t,.009,.012,6);
      box(dark,s*.25,.036,.124*t,.062,.03,.023,.003);
      pin(tarnish,s*.25,.054,.124*t,.011,.008,6);
    }
    for(let k=-6;k<=6;k++)box(inset,.043*k,.025,.091*s,.027,.004,.046,.002);
    // Angle cleats on the bottom protect the service line.
    box(inset,s*.299,.052,0,.039,.072,.107,.007);
    box(body,s*.299,.09,0,.048,.032,.107,.006);
    pin(dark,.343*s,.105,0,.055,.042,20,'x');
    pin(brass,.362*s,.105,0,.041,.032,6,'x');
    pin(pipe,.383*s,.105,0,.031,.036,24,'x');
    for(let i=0;i<4;i++)pin(tarnish,s*(.375+i*.007),.105,0,.032,.003,20,'x');
    pin(dark,.401*s,.105,0,.024,.002,24,'x');
    pin(pipe,.226*s,.105,0,.023,.226,24,'x');
    pin(tarnish,.308*s,.105,0,.038,.031,6,'x');
    pin(brass,.283*s,.105,0,.035,.02,16,'x');
  }

  // Each side of the brass measuring chamber is held by a removable union.
  const cx=.041;
  for(const s of [-1,1]){
    const along=(off,r,h,n,m)=>pin(m,cx+s*off,.105,0,r,h,n,'x');
    along(.098,.047,.074,20,brass);along(.137,.051,.014,20,tarnish);
    along(.156,.046,.033,6,brass);along(.18,.035,.018,16,pipe);
    along(.188,.03,.014,18,brass);
  }
  pin(tarnish,cx,.061,0,.076,.07,28,'y',.086);
  pin(brass,cx,.105,0,.09,.069,32,'y',.106);
  pin(brass,cx,.138,0,.111,.017,40);
  pin(tarnish,cx,.148,0,.096,.022,40);
  pin(body,cx,.166,0,.094,.034,40,'y',.089);
  for(let j=0;j<10;j++){
    const a=(j+.46)*2*pi/10;
    pin(steel,cx+.103*Math.cos(a),.151,.103*Math.sin(a),.006,.01,6);
  }
  pin(brass,cx,.179,0,.1,.019,48);
  ring(gold,cx,.189,0,.092,.007,48);
  pin(dark,cx,.188,0,.088,.007,48);
  add(face,new THREE.CircleGeometry(.0855,64).rotateX(-pi/2).translate(cx,.192,0));
  const pointer=new THREE.Shape();
  pointer.moveTo(-.002,-.014);pointer.lineTo(-.003,.015);pointer.lineTo(0,.073);
  pointer.lineTo(.003,.015);pointer.lineTo(.002,-.014);pointer.closePath();
  add(red,new THREE.ExtrudeGeometry(pointer,{depth:.001,bevelEnabled:false})
    .rotateX(-pi/2).rotateY(-1.296).translate(cx,.1935,0));
  pin(tarnish,cx,.195,0,.007,.005,16);
  pin(gold,cx,.198,0,.004,.003,16);
  add(lens,new THREE.CircleGeometry(.087,48).rotateX(-pi/2).translate(cx,.2,0));
  ring(brass,cx,.198,0,.089,.0035,48);
  for(const s of [-1,1])pin(steel,cx+s*.096,.192,0,.004,.007,8);

  pin(brass,-.217,.11,0,.042,.067,16,'y',.035);
  pin(tarnish,-.217,.145,0,.03,.026,6);
  pin(gold,-.217,.167,0,.013,.039);
  target=stop;
  ring(red,0,0,0,.056,.0085,28);
  for(let j=0;j<5;j++){
    const a=2*pi*j/5;
    box(red,.031*Math.cos(a),0,-.031*Math.sin(a),.049,.011,.013,.003,a);
  }
  pin(red,0,0,0,.019,.022);
  pin(brass,0,.014,0,.013,.012,6);
  pin(steel,0,.022,0,.007,.006,8);
  target=root;
  for(const s of [-1,1]){
    box(body,s*.237,.229,-.184,.111,.033,.035,.006);
    for(const u of [-.041,.041])pin(tarnish,s*.237+u,.253,-.185,.019,.033,16,'x');
    pin(brass,s*.237,.253,-.185,.009,.129,14,'x');
    pin(steel,s*.302,.253,-.185,.012,.008,8,'x');
  }
  box(tarnish,0,.212,.184,.085,.057,.025,.006);
  box(brass,0,.222,.194,.073,.041,.014,.004);
  for(const s of [-1,1])pin(steel,s*.025,.221,.203,.005,.006,8,'z');
  box(dark,0,.221,.202,.022,.012,.003,.002);

  // Cover-local +Z points from the hinge pin to the front catch.
  target=cover;
  const centre=.185;
  box(body,0,0,centre,.73,.021,.37,.01);
  rim(edge,0,-.011,centre,.705,.345,.036,.011,.006);
  rim(inset,0,.011,centre,.696,.336,.034,.016,.006);
  for(const s of [-1,1]){
    pin(body,.237*s,0,0,.019,.047,16,'x');
    box(edge,s*.237,0,.036,.041,.033,.078,.006);
    for(const t of [-1,1]){
      const yaw=-s*t*.404;
      box(edge,s*.205,-.013,centre+t*.087,.231,.01,.018,.003,yaw);
      pin(tarnish,s*.303,-.016,centre+.133*t,.018,.011);
      pin(brass,s*.303,-.023,centre+.133*t,.011,.007,6);
      // Raised slip-resistant lozenges on the street face.
      for(let j=0;j<6;j++){
        const x=.11+j*.037;
        box(edge,s*x,.012,centre+t*.069,.069,.005,.009,0,t*s*.79);
        box(edge,s*x,.012,centre+t*.069,.069,.006,.009,0,-t*s*.79);
      }
    }
  }
  function emblem(s,scale){
    pin(inset,0,s*.012,centre,.106*scale,.008,40);
    ring(s<0?brass:edge,0,s*.017,centre,.103*scale,.004*scale,40);
    const silhouette=new THREE.Shape();
    silhouette.moveTo(0,.078);
    silhouette.bezierCurveTo(.007,.057,.041,.027,.041,.006);
    silhouette.bezierCurveTo(.041,-.042,-.041,-.042,-.041,.006);
    silhouette.bezierCurveTo(-.041,.027,-.007,.057,0,.078);
    const g=new THREE.ExtrudeGeometry(silhouette,{depth:.004,bevelSize:.0018,bevelThickness:.001,bevelSegments:1,curveSegments:7});
    add(s<0?cream:brass,g.scale(scale,scale,1).rotateX(-s*pi/2).translate(0,s*.016,centre));
    for(let k=0;k<2;k++){
      const pts=[];
      for(let i=-8;i<=8;i++){
        const x=i*(k?.0065:.0087);
        pts.push([x*scale,s*.018,centre+s*scale*(.044+.018*k+.004*Math.sin(x*123))]);
      }
      tube(s<0?cream:edge,pts,.0038*scale,24);
    }
  }
  emblem(-1,1);emblem(1,.912);
  for(const s of [-1,1])box(tarnish,s*.058,.018,.312,.021,.019,.052,.005);
  tube(brass,[[-.058,.02,.316],[-.058,.046,.316],[-.041,.054,.316],[.041,.054,.316],[.058,.046,.316],[.058,.02,.316]],.008,22);
  box(brass,0,0,.368,.05,.022,.021,.004);

  for(const [holder,batch] of groups)for(const [m,gs] of batch){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);
    mesh.name=m.name;holder.add(mesh);
  }
  setState(root,false);
  return root;
}
