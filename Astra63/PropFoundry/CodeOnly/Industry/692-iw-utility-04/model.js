import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.303,.19,1];

// Unlock the case and move the lighting override between its two stops.
export function setState(root,active){
  root.getObjectByName('Glazed service door').rotation.y=active?-1.72:0;
  root.getObjectByName('Gas override cock').rotation.z=active?-1.03:.94;
  root.getObjectByName('Door latch').rotation.z=active?Math.PI/2:0;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Street gas lighting timer cabinet';
  root.scale.setScalar(.001);
  const V=THREE.Vector3,pi=Math.PI,sin=Math.sin,cos=Math.cos,tau=pi*2;
  const groups=new Map();
  function assembly(name,x,y,z,parent=root){
    const o=new THREE.Group();
    o.name=name;
    const offset=new V(x,y,z);
    o.position.copy(offset);
    if(parent!==root)o.position.sub(groups.get(parent).offset);
    groups.set(o,{offset,bins:new Map()});parent.add(o);return o;
  }
  const shell=assembly('Cast weatherproof housing',0,0,0);
  const pipes=assembly('Copper supply and gas regulator',0,0,0);
  const gauges=assembly('Mechanical timer and pressure gauge',0,0,0);
  const door=assembly('Glazed service door',-317,0,186);
  const latch=assembly('Door latch',283,510,220,door);
  const cock=assembly('Gas override cock',76,372,102);
  let group=shell;
  function put(m,g,x=0,y=0,z=0){
    const {offset,bins}=groups.get(group);
    g.translate(x-offset.x,y-offset.y,z-offset.z);
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(g);
  }
  function finish(name,color,metalness,roughness,extra={}){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  }
  function canvas(n,draw){
    const c=document.createElement('canvas');c.width=c.height=n;
    draw(c.getContext('2d'),n);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    return t;
  }
  let seed=518217;
  const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
  const weather=canvas(512,(p,n)=>{
    p.fillStyle='#f6f4ec';p.fillRect(0,0,n,n);
    for(let i=0;i<1320;i++){
      const x=rand()*n,y=rand()*n,r=7+rand()**2*38;
      const f=p.createRadialGradient(x,y,0,x,y,r);
      f.addColorStop(0,i%2?'#30312219':'#f7d09b39');f.addColorStop(1,'#45331100');
      p.fillStyle=f;p.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<1180;i++){
      p.fillStyle=i%3?'#452c1b28':'#ffffea8a';
      p.fillRect(n*rand(),n*rand(),rand()**4*7+.5,rand()*1.2+.5);
    }
  });
  weather.wrapS=weather.wrapT=THREE.RepeatWrapping;
  const green=finish('Bottle green japanned cast iron',0x25605c,.43,.36,{map:weather});
  const pale=finish('Worn raised iron edges',0x428279,.45,.37,{map:weather});
  const deep=finish('Recessed dark green enamel',0x173e3f,.4,.45,{map:weather});
  const panel=finish('Oxide red instrument panel',0x873d2a,.38,.42,{map:weather});
  const black=finish('Blackened fittings',0x262e31,.53,.42);
  const iron=finish('Blued steel gauge case',0x435256,.61,.38);
  const brass=finish('Aged yellow brass',0xcb8d42,.72,.34,{map:weather});
  const gold=finish('Polished brass knobs',0xf3c473,.78,.25);
  const copper=finish('Hammered copper piping',0xd47b4e,.7,.33,{map:weather});
  const red=finish('Signal red enamel',0xc33c21,.33,.27);
  const bone=finish('Ivory porcelain stops',0xf8dfa8,.12,.27);

  function box(m,x,y,z,w,h,d,r=0,a=0){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(m.map){
      const {position:p,normal:n,uv}=g.attributes;
      for(let i=0;i<p.count;i++){
        const vx=Math.abs(n.getX(i)),vy=Math.abs(n.getY(i)),vz=Math.abs(n.getZ(i));
        const u=vx>vy&&vx>vz?p.getZ(i)+z:p.getX(i)+x;
        const v=vy>vx&&vy>vz?p.getZ(i)+z:p.getY(i)+y;
        uv.setXY(i,u/512,v/512);
      }
    }
    put(m,g.rotateZ(a),x,y,z);
  }
  function cyl(m,x,y,z,r,len,axis='z',sides=16){
    const g=new THREE.CylinderGeometry(r,r,len,sides);
    if(axis==='x')g.rotateZ(pi/2);
    if(axis==='z')g.rotateX(pi/2);
    put(m,g,x,y,z);
  }
  function cap(m,x,y,z,r,h){
    put(m,new THREE.SphereGeometry(r,14,7).scale(1,1,h/r),x,y,z);
  }
  function lathe(m,x,y,z,section,rot=false,n=20){
    const g=new THREE.LatheGeometry(section.map(([r,d])=>new THREE.Vector2(r,d)),n);
    if(rot)g.rotateX(pi/2);
    put(m,g,x,y,z);
  }
  function line(m,r,pts,n=18){
    const curve=new THREE.CatmullRomCurve3(pts.map(p=>new V(...p)));
    put(m,new THREE.TubeGeometry(curve,n,r,8));
  }
  function bolt(x,y,z,m=brass){cyl(m,x,y,z,8.4,6,'z',6)}
  function path(w,y0,y1){
    const s=new THREE.Shape(),h=y1-.00065*w*w;
    s.moveTo(-w+12,y0);s.lineTo(w-12,y0);s.quadraticCurveTo(w,y0,w,y0+12);
    s.lineTo(w,h);s.quadraticCurveTo(0,y1+.00065*w*w,-w,h);
    s.lineTo(-w,y0+12);s.quadraticCurveTo(-w,y0,-w+12,y0);s.closePath();
    return s;
  }
  function mould(m,s,z,d,b=2){
    const g=new THREE.ExtrudeGeometry(s,{depth:d,curveSegments:14,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1});
    const pos=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
    for(let i=0;i<pos.count;i++){
      const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
      const u=nx>ny&&nx>nz?pos.getZ(i):pos.getX(i);
      const v=ny>nx&&ny>nz?pos.getZ(i):pos.getY(i);
      uv.setXY(i,u/500+.5,v/500);
    }
    put(m,g,0,0,z);
  }
  function archFrame(m,w,y0,y1,iw,iy0,iy1,z,d,r){
    const s=path(w,y0,y1);s.holes.push(path(iw,iy0,iy1));mould(m,s,z,d,r);
  }
  function hood(m,w,base,t,z,d,b){
    const s=new THREE.Shape(),q=.00065*w*w;
    s.moveTo(-w,base-q);s.quadraticCurveTo(0,base+q,w,base-q);
    s.lineTo(w,base+t-q);s.quadraticCurveTo(0,base+t+q,-w,base+t-q);s.closePath();
    mould(m,s,z,d,b);
  }
  // Continuous coved foot and the drip edge of a curved, oversailing hood.
  box(black,0,15,0,697,30,384,7);
  box(deep,0,43,0,680,42,368,6);
  box(green,0,78,0,660,42,354,5);
  box(pale,0,99,0,686,19,377,5);
  box(brass,0,110,0,669,6,362,2);
  box(deep,0,129,0,643,35,334,5);
  box(green,0,483,-147,644,776,40,6);
  box(panel,0,492,-119,587,699,20,6);
  mould(green,path(321,825,973),-163,323,3);
  hood(deep,342,964,24,-180,358,3);
  hood(brass,355,982,7,-190,386,2);
  hood(green,359,989,25,-195,397,6);
  hood(pale,347,1011,6,-184,374,2);
  for(const side of [-1,1]){
    const x=302*side;
    box(green,x,486,3,47,763,327,5);
    box(pale,side*322,490,-136,16,753,28,5);
    box(pale,side*322,490,144,16,753,25,5);
    box(deep,side*325,495,0,10,616,230,4);
    box(green,side*332,492,0,8,588,203,4);
    for(const y of [212,766])for(const z of [-81,81])
      cyl(brass,side*338,y,z,7.5,7,'x',6);
    // Sloping louvres shelter the ventilating slots on both sides.
    for(const y of [300,337,374,621,658,695]){
      box(black,side*338,y,0,6,17,146,3);
      box(pale,side*346,y+4,0,25,10,158,3,.44*side);
    }
    // Seat for the compression gasket.
    box(black,side*284,471,157,34,656,14,3);
    for(const y of [230,750]){
      cyl(brass,side*210,y,-172,9,6,'z',6);
    }
  }
  // Removable rear inspection panel and raised stiffeners.
  box(deep,0,486,-170,502,638,13,6);
  box(green,0,486,-180,465,598,12,6);
  for(const x of [-134,0,134])box(pale,x,485,-188,15,482,9,4);
  for(const x of [-202,202])for(const y of [217,485,752])bolt(x,y,-188);
  // Hinges: the middle sleeves belong to the door and the two ends to the jamb.
  for(const y of [272,714]){
    box(deep,-312,y,159,36,127,48,6);
    for(const s of [-1,1]){
      cyl(brass,-317,y+s*45,186,16,31,'y');
      cyl(gold,-317,y+s*62,186,13,5,'y');
    }
  }
  group=door;
  for(const y of [272,714]){
    box(pale,-298,y,184,36,52,23,5);
    cyl(iron,-317,y,186,16,58,'y');
    cyl(gold,-317,y,186,16.8,33,'y');
  }
  archFrame(green,302,128,955,251,208,885,163,25,4);
  archFrame(pale,298,135,949,286,147,937,188,5,1.7);
  archFrame(brass,262,196,897,251,207,886,189,5,1.6);
  archFrame(black,253,204,889,246,211,881,168,7,1);
  const glint=canvas(256,(p,n)=>{
    p.fillStyle='#dff6f714';p.fillRect(0,0,n,n);
    p.fillStyle='#f8ffff25';
    for(const [x,w] of [[26,17],[50,4],[230,9]]){
      p.beginPath();p.moveTo(x,0);p.lineTo(x+w,0);p.lineTo(x+w-66,n);p.lineTo(x-66,n);p.fill();
    }
  });
  const glazing=finish('Wavy cabinet glass',0xc7ecea,.09,.14,{transparent:true,depthWrite:false,map:glint,side:THREE.DoubleSide});
  const pane=new THREE.ShapeGeometry(path(253,205,888),12);
  const p=pane.attributes.position;
  for(let i=0;i<p.count;i++)pane.attributes.uv.setXY(i,p.getX(i)/506+.5,(p.getY(i)-205)/683);
  put(glazing,pane,0,0,167);
  for(const x of [-266,266])for(const y of [166,868])bolt(x,y,193);
  for(const y of [165,916]){
    const w=y===165?192:134;
    box(deep,0,y,191,w*2,11,8,4);
    box(pale,0,y+3,196,w*2-4,4,5,1.9);
  }
  // Municipal lamp emblem in a cast brass bezel above the glazed opening.
  cyl(brass,0,926,197,35,13,'z',32);
  cyl(deep,0,926,205,30,7,'z',32);
  function lanternIcon(x,y){
    const s=new THREE.Shape();
    s.moveTo(-10,7);s.lineTo(-7,-8);s.lineTo(7,-8);s.lineTo(10,7);s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:4,bevelThickness:1,bevelSize:1,bevelSegments:1});
    put(bone,g,x,y,209);
    box(gold,x,y+9,211,29,4,6,1);
    box(gold,x,y-10,211,21,4,6,1);
    box(gold,x,y-16,211,5,12,5,1);
    box(gold,x,y+16,211,5,12,5,1);
    box(brass,x,y,214,2,17,3);
  }
  lanternIcon(0,926);
  cyl(black,283,510,195,23,11);
  cyl(brass,283,510,208,17,22);
  group=latch;
  box(gold,283,510,222,15,61,20,6);
  cap(brass,283,510,233,9,5);

  // The incoming service passes through a diaphragm regulator to the control valve.
  group=pipes;
  function collar(x,y,z,r=23){
    cyl(brass,x,y,z,r,20,'y',8);
    for(const s of [-1,1])cyl(gold,x,y+11*s,z,r*.88,4,'y',14);
  }
  line(copper,15,[[-176,120,-18],[-176,238,-18],[-174,284,-18],[-152,305,-18],
    [-65,306,-18],[-22,324,-18],[-3,366,-18],[56,372,-18]],24);
  for(const y of [159,255])collar(-176,y,-18);
  cyl(brass,-141,346,-18,18,91,'y');
  cyl(copper,-141,388,16,16,74);
  cyl(brass,76,370,-18,47,133);
  cyl(black,76,372,49,52,21,'z',24);
  cyl(brass,76,372,73,42,26,'z',24);
  cyl(gold,76,372,88,27,17,'z',18);
  line(copper,17,[[76,372,-18],[127,372,-18],[163,396,-18],[166,458,-18],
    [166,625,-18],[166,715,-18],[132,757,-18],[89,757,-18],[3,757,-18]],26);
  cyl(brass,59,757,-18,24,32,'x',8);
  cyl(gold,76,757,-18,22,5,'x',16);
  for(const y of [446,680,718])collar(166,y,-18,25);
  lathe(brass,166,474,-18,[[0,0],[28,0],[30,5],[30,44],[42,49],[49,59],
    [49,68],[35,78],[26,86],[26,133],[19,142],[0,142]],false,24);
  cyl(gold,166,537,-18,54,9,'y',24);
  cyl(deep,166,590,-18,29,38,'y',20);
  cyl(gold,166,590,20,10,32);
  cyl(brass,166,590,41,23,17,'z',8);
  cyl(black,166,590,51,13,5);
  bolt(166,590,56,gold);
  // Two compression branches leaving through the base.
  for(const s of [-1,1]){
    const x=76+51*s;
    line(copper,12,[[76,341,-18],[x,307,-18],[x,253,-18],[x,135,-18]],13);
    for(const y of [162,255])collar(x,y,-18,19);
    cyl(brass,x,255,1,11,33);
    box(gold,x,255,24,40,10,12,3,.4*s);
  }
  // Brass straps anchor the pipework to the red backing plate.
  for(const [x,y] of [[-176,244],[166,460],[166,704],[25,198],[127,198]]){
    box(iron,x,y,-76,22,22,67,4);
    cyl(black,x,y,-18,20,10,'y');
    box(brass,x,y,-39,14,12,24,3);
  }
  group=cock;
  cyl(black,76,372,99,16,20);
  box(brass,76,414,108,16,109,15,4);
  box(red,76,460,109,25,64,23,9);
  cyl(gold,76,372,117,13,10,'z',6);
  group=gauges;
  function faceTexture(timer){
    return canvas(512,p=>{
      p.translate(256,256);
      p.fillStyle='#f8e9c7';p.fillRect(-256,-256,512,512);
      const disc=(r,col)=>{p.beginPath();p.arc(0,0,r,0,tau);p.fillStyle=col;p.fill()};
      if(timer){
        disc(243,'#997448');disc(237,'#f7e7c1');disc(145,'#234349');
        p.beginPath();p.arc(0,0,144,0,pi);p.fillStyle='#db9240';p.fill();
        for(let i=0;i<96;i++){
          p.save();p.rotate(tau*i/96);
          p.fillStyle='#243033';p.fillRect(i%4?-1:-2.5,-230,i%4?2:5,i%4?13:26);
          if(i%4===0){
            p.font='bold 28px Georgia,serif';p.textAlign='center';p.textBaseline='middle';
            if(i>24&&i<72){p.translate(0,-178);p.rotate(pi);p.fillText(String(i/4),0,0)}
            else p.fillText(String(i/4),0,-178);
          }
          p.restore();
        }
        p.save();p.translate(0,-84);disc(33,'#f6dc91');p.translate(14,-10);disc(33,'#234349');p.restore();
        for(const [x,y] of [[69,-61],[-57,-67],[40,-98],[-91,-41],[72,-26]]){
          p.save();p.translate(x,y);p.rotate(pi/4);p.fillStyle='#f7edcd';p.fillRect(-4,-4,8,8);p.restore();
        }
        p.save();p.translate(0,81);disc(25,'#fff5b5');
        for(let i=0;i<12;i++){p.rotate(pi/6);p.fillStyle='#fff5b5';p.fillRect(-2,33,4,12)}
        p.restore();
      }else{
        p.translate(0,46);
        for(let i=0;i<31;i++){
          p.save();p.rotate((i-15)*.107);p.fillStyle=i>23?'#ba3822':'#253939';
          p.fillRect(i%5?-3:-5,-220,i%5?6:10,i%5?25:42);p.restore();
        }
        p.fillStyle='#2a4c4d';p.fillRect(-76,72,152,8);
      }
    });
  }
  function instrument(x,y,r,timer){
    cyl(iron,x,y,-34,r,153,'z',40);
    lathe(brass,x,y,36,[[r,0],[r+5,6],[r+5,23],[r,32],[r-10,33],[r-15,28],[r-15,8]],true,48);
    cyl(deep,x,y,48,r-10,18,'z',40);
    const dial=finish(timer?'Day and night dial':'Pressure dial',0xffffff,.04,.59,{map:faceTexture(timer)});
    put(dial,new THREE.CircleGeometry(r-15,48),x,y,59);
    const a=timer?.85:-.53,l=r*(timer?.74:.72),oy=y-(timer?0:r*.14);
    box(black,x+sin(a)*l*.36,oy+cos(a)*l*.36,64,timer?6:3.8,l,5,1.5,-a);
    cyl(brass,x,oy,69,timer?18:10,14);
    cyl(gold,x,oy,79,timer?9:5,7,'z',8);
    if(timer){
      for(const a of [-1.31,1.65]){
        box(a<0?red:deep,x+r*.81*sin(a),y+r*.81*cos(a),66,15,37,8,2,-a);
        cyl(gold,x+r*.86*sin(a),y+r*.86*cos(a),72,5,7,'z',8);
      }
      for(const s of [-1,1]){
        box(iron,x+s*100,y-140,-98,36,55,28,6);
        bolt(x+s*100,y-159,-82);
      }
    }
  }
  instrument(-57,640,151,true);
  instrument(-141,388,67,false);
  for(const [node,{bins}] of groups){
    for(const [m,list] of bins){
      const geo=mergeGeometries(list.map(g=>g.index?g.toNonIndexed():g));
      const mesh=new THREE.Mesh(geo,m);mesh.name=m.name;node.add(mesh);
    }
  }
  setState(root,false);
  return root;
}
