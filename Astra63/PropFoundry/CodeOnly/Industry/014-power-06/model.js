import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.47,.235,1];

function paint(w,h,draw) {
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  draw(canvas.getContext('2d'),w,h);
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

// A single cut of stone, with warped calcite seams and fine secondary fractures.
function marble(c,w,h) {
  let seed=847103;
  const table=Float32Array.from({length:65536},()=>{
    seed=(1664525*seed+1013904223)>>>0;
    return seed/4294967296;
  });
  function n(x,y) {
    let a=Math.floor(x), b=Math.floor(y), u=x-a,v=y-b;
    u=u*u*(3-2*u); v=v*v*(3-2*v);
    const k=(b*256+a)&65535;
    return (1-v)*((1-u)*table[k]+u*table[(k+1)&65535])
         +v*((1-u)*table[(k+256)&65535]+u*table[(k+257)&65535]);
  }
  const im=c.createImageData(w,h);
  for(let i=0;i<w*h;i++){
    const x=(i%w)/w*5.2, y=Math.floor(i/w)/w*5.2;
    const grain=n(x*20,y*20)*.06+n(x*49,y*49)*.025+table[i&65535]*.017;
    const cloud=n(x*.8,y*.8)*.73+n(x*2,y*2)*.28+n(x*6,y*6)*.108+grain;
    const d=Math.abs(Math.sin(2.1*x+3.4*y+cloud*4.2));
    const hair=Math.abs(Math.sin(4*x-2*y+cloud*5.5));
    const ink=(1.2-cloud*.73)*(10/(1+9*d*d)+33/(1+580*d*d)+13/(1+1700*hair*hair));
    const l=196-1.14*ink+28*(cloud-.58)+7*(table[i&65535]-.5);
    im.data.set([l+7-ink*.32,l+2,l-12+ink*.38,255],i*4);
  }
  c.putImageData(im,0,0);
}

function scaleCard(c,w) {
  const s=w/2;
  c.translate(s,s); c.scale(s,s);
  const ground=c.createRadialGradient(0,-.14,.3,0,0,1.06);
  ground.addColorStop(0,'#fff5d7'); ground.addColorStop(.8,'#eeddb8'); ground.addColorStop(1,'#bc9063');
  c.fillStyle=ground;c.fillRect(-1,-1,2,2);
  const arc=(r,low,high,width,color)=>{
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(0,.29,r,low,high);c.stroke();
  };
  arc(1.037,-2.39,-.95,.012,'#43362d');
  arc(1.053,-1.27,-.757,.035,'#a23824');
  arc(.89,-2.43,-.71,.013,'#483329');
  for(let i=0;i<=40;i++) {
    const a=-2.43+i*.043, big=i%5===0;
    c.save(); c.translate(0,.29);c.rotate(a);
    c.fillStyle=i>=28?'#a53325':'#302521';
    c.fillRect(.897,big?-.015:-.007,big?.194:.103,big?.030:.014);
    if(big){c.beginPath();c.arc(.817,0,.022,0,Math.PI*2);c.fill();}
    c.restore();
  }
  c.fillStyle='#583d27';
  for(const x of [-.24,.24])c.fillRect(x-.12,.629,.24,.014);
  c.beginPath();c.moveTo(-.055,.64);c.lineTo(0,.599);c.lineTo(.055,.64);c.lineTo(0,.675);c.fill();
}

export function createProp(){
  // Shop dimensions in millimetres. Switchboard stands on two free-standing feet.
  const assembly=new THREE.Group(), batches=new Map(), V=THREE.Vector3, half=Math.PI/2;
  const mat=(name,color,roughness,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const stone=mat('Honed ivory marble with blue veins',0xffffff,.34,0,paint(640,1024,marble));
  const card=mat('Calibrated parchment instrument faces',0xe6e5e1,.67,0,paint(512,512,scaleCard));
  const teal=mat('Bottle green cast iron enamel',0x245353,.32,.36);
  const lip=mat('Worn teal cast edges',0x43716c,.33,.45);
  const black=mat('Blued instrument cases',0x263238,.32,.58);
  const rubber=mat('Hard vulcanite insulation',0x281f1d,.33);
  const brass=mat('Brushed yellow brass',0xd5a355,.295,.77);
  const shadow=mat('Oxidized bronze sockets',0x875432,.41,.64);
  const red=mat('Garnet lacquer on turned maple',0x9b3323,.27,.12);
  const cu=mat('Worked copper bars',0xcd6a3c,.275,.78);
  const bright=mat('Contact edges',0xf29358,.26,.73);
  const white=mat('White glazed porcelain',0xf1efe0,.21);
  const nickel=mat('Nickel fasteners',0xbabcb5,.32,.83);
  const wire=mat('Woven umber wire insulation',0x56342b,.65);
  function put(g,m,x=0,y=0,z=0) {
    g.translate(x,y,z);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(m,x,y,z,w,h,d,b=0){
    put(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function turn(m,x,y,z,profile,n=24,front=true){
    const g=new THREE.LatheGeometry(profile.map(([r,a])=>new THREE.Vector2(r,a)),n);
    if(front)g.rotateX(half);
    put(g,m,x,y,z);
  }
  function round(m,x,y,z,r,d,n=24,b=0){
    if(b)turn(m,x,y,z,[[r,0],[r,d-b],[r-b,d],[0,d]],n);
    else put(new THREE.CylinderGeometry(r,r,d,n).rotateX(half),m,x,y,z+d/2);
  }
  function link(m,a,b,r,n=10,bevel=0){
    const p=new V(...a), q=new V(...b),v=q.clone().sub(p),mid=p.clone().lerp(q,.5);
    let g=Array.isArray(r)?(bevel?new RoundedBoxGeometry(r[0],v.length(),r[1],1,bevel):new THREE.BoxGeometry(r[0],v.length(),r[1])):new THREE.CylinderGeometry(r,r,v.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize()));
    put(g,m,mid.x,mid.y,mid.z);
  }
  function lead(m,pts,r){
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>new V(...a))),18,r,8),m);
  }
  function nut(x,y,z,r){
    round(shadow,x,y,z,r*1.31,5,12);
    round(brass,x,y,z+5,r,10,6,2.2);
    round(nickel,x,y,z+15,r*.44,3,8);
  }
  function profilePanel(m,z,d,b,k){
    const s=new THREE.Shape();
    s.moveTo(-619,296);s.lineTo(-619,2006);
    s.quadraticCurveTo(-619,2054,-568,2054);s.lineTo(-428,2054);
    s.bezierCurveTo(-289,2054,-295,2295,0,2295);
    s.bezierCurveTo(295,2295,289,2054,428,2054);
    s.lineTo(568,2054);s.quadraticCurveTo(619,2054,619,2006);s.lineTo(619,296);s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:18});
    g.scale(k,k,1);g.translate(0,300*(1-k),0);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++)g.attributes.uv.setXY(i,(p.getX(i)+678+.25*p.getZ(i))/1400,(p.getY(i)-210-.19*p.getZ(i))/2210);
    put(g,m,0,0,z);
  }
  // Layered foundry frame, gilded reveal and the insulating stone slab.
  profilePanel(teal,-173,76,16,1.061);
  profilePanel(lip,-112,38,11,1.046);
  profilePanel(brass,-84,20,8,1.029);
  profilePanel(black,-72,18,9,1.015);
  profilePanel(stone,-49,84,12,1);
  for(const s of [-1,1]){
    const x=s*481;
    block(black,x,22,0,232,44,831,13);
    block(teal,x,53,0,213,45,814,13);
    block(lip,x,79,0,191,19,775,7);
    block(teal,x,136,-4,130,119,385,23);
    block(teal,x,193,0,167,49,347,12);
    block(brass,x,209,0,171,11,341,3);
    for(const side of [-1,1]){
      link(teal,[x,74,side*301],[x,178,side*136],[83,89],8,13);
      put(new THREE.CylinderGeometry(30,30,16,6),brass,x,92,side*338);
    }
    block(teal,x,1129,-200,88,1760,59,14);
    block(lip,x,1129,-231,35,1692,9);
    link(teal,[x,81,-310],[x,828,-223],[62,61],8,9);
    for(const y of [413,925,1576,1986]) nut(564*s,y,47,19);
    for(const y of [450,948,1561,1960])block(black,x,y,-229,116,58,32,5);
  }
  block(teal,0,240,0,1398,66,351,16);
  block(lip,0,272,0,1370,16,324,4);
  block(teal,0,299,-27,1328,41,275,9);
  block(brass,0,322,-29,1352,10,286,3);
  block(teal,0,337,-34,1365,24,297,7);
  for(const x of [-552,-300,300,552]) nut(x,243,175,13);

  function dial(x,y,r,angle){
    const n=40;
    round(shadow,x,y,47,r+10,13,n,5);
    turn(black,x,y,58,[[r,0],[r+4,9],[r,19],[r-10,23],[r-10,59],[r-2,66],[r-2,83],[0,83]],n);
    const h=r-29;
    turn(brass,x,y,124,[[r-2,0],[r,5],[r,15],[r-8,24],[h+7,24],[h,17],[h,8]],n);
    turn(shadow,x,y,132,[[h,0],[h+1,9],[h-4,7],[h-6,3]],n);
    put(new THREE.CircleGeometry(h-4,n),card,x,y,142);
    const py=y-h*.29;
    const pt=t=>[x+Math.sin(angle)*t*h,py+Math.cos(angle)*t*h,146];
    link(black,pt(-.19),pt(1.04),[h*.037,3]);
    link(red,pt(.78),pt(1.06),[h*.04,3.8]);
    round(black,x,py,144,.106*h,7,16);
    round(brass,x,py,151,.064*h,4,12,2);
    for(const sign of [-1,1]) {
      round(shadow,x+sign*h*.57,y-h*.33,142,h*.039,4,10);
      block(black,x+sign*h*.57,y-h*.33,146,h*.06,h*.013,1);
    }
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      round(nickel,x+(r-13)*Math.cos(a),y+(r-13)*Math.sin(a),148,4.5,3,8);
    }
  }
  dial(0,1974,232,.284);
  dial(-404,1787,144,-.41);
  dial(404,1787,144,.565);

  function socket(x,y){
    round(shadow,x,y,47,58,6,18);
    turn(white,x,y,53,[[54,0],[54,13],[48,17],[38,20],[33,41],[42,45],[42,57],[35,61],[0,61]],20);
    round(brass,x,y,113,35,14,16,3);
  }
  // Three-pole gang switch with open copper blades and a common insulated grip.
  for(const x of [-179,0,179]){
    for(const y of [1109,1495]){
      socket(x,y);
      block(cu,x,y,139,88,111,29,6);
      for(const side of [-1,1]){
        const a=x+side*17;
        block(cu,a,y,183,17,81,79,4);
        if(y>1200)link(bright,[a,y,214],[a+side*10,y,244],[17,77]);
      }
    }
    link(nickel,[x-38,1109,189],[x+38,1109,189],18,12);
    link(bright,[x,1084,182],[x,1496,337],[17,59],10,5);
    block(shadow,x,1453,326,48,87,74,7);
    nut(x,1453,363,14);
    block(brass,x,1506,358,38,99,45,7);
  }
  put(new THREE.CylinderGeometry(33,33,492,22).rotateZ(half),red,0,1556,361);
  for(const x of [-244,-177,0,177,244]){
    put(new THREE.CylinderGeometry(38,38,16,20).rotateZ(half),brass,x,1556,361);
  }
  for(const s of [-1,1]){
    const x=435*s;
    // Vertical cartridge holders and protected lower takeoffs.
    block(cu,x,1102,84,55,564,21,5);
    for(const y of [1098,1469]){
      socket(x,y);
      block(brass,x,y,143,88,64,77,8);
      round(shadow,x,y,174,54,17,18,6);
      nut(x,y,191,20);
    }
    turn(white,x,1283,155,[[43,-166],[43,-118],[36,-110],[36,110],[43,118],[43,166]],20,false);
    for(const a of [-1,1]){
      put(new THREE.CylinderGeometry(52,52,48,20),cu,x,1283+a*136,155);
      for(const b of [69,88])put(new THREE.CylinderGeometry(45,45,11,20),white,x,1283+a*b,155);
    }
    for(const y of [823,558]){
      socket(x,y);
      round(black,x,y,125,48,45,20,8);
      nut(x,y,169,22);
    }
    lead(wire,[[x,822,152],[x+76*s,786,156],[x+100*s,662,167],[x+56*s,571,153],[x,551,148]],20);
    lead(rubber,[[x,550,148],[x-52*s,510,136],[x-53*s,423,98],[x-50*s,342,77]],17);
  }
  // Rotary field regulator. Individual brass contacts laid out along a horseshoe.
  const cy=691;
  round(shadow,0,cy,47,262,15,40,6);
  round(teal,0,cy,60,253,29,40,7);
  round(black,0,cy,87,228,30,40,9);
  round(shadow,0,cy,117,146,8,32,5);
  round(rubber,0,cy,125,133,8,32,4);
  for(let i=0;i<15;i++){
    const a=(i-7)*.321;
    const x=187*Math.sin(a),y=cy+187*Math.cos(a);
    round(shadow,x,y,117,26,19,10);
    round(brass,x,y,135,23,14,12,4);
    block(black,x,y,150,21,4,1.4);
  }
  const a=.642;
  const pos=(r,z)=>[r*Math.sin(a),cy+r*Math.cos(a),z];
  link(cu,pos(-166,169),pos(197,169),[54,27],10,6);
  round(shadow,0,cy,132,77,37,24,8);
  round(brass,0,cy,165,61,33,24,8);
  nut(0,cy,198,28);
  nut(...pos(187,183),14);
  const [gx,gy]=pos(-167,0);
  turn(red,gx,gy,150,[[20,0],[37,32],[36,48],[26,71],[32,134],[43,156],[40,178],[31,187],[0,189]],18);
  round(brass,gx,gy,335,25,9,14,3);

  // Rear buses, cloth-covered leads, stand-off buttons and terminal nuts.
  for(const y of [523,854,1251]){
    block(cu,0,y,-331,1030,67,21,5);
    for(const x of [-478,-176,176,478]){
      put(new THREE.CylinderGeometry(43,43,148,16).rotateX(half),white,x,y,-253);
      put(new THREE.CylinderGeometry(26,26,23,6).rotateX(half),brass,x,y,-352);
    }
  }
  for(const x of [-405,0,405]){
    const top=x===0?1974:1787;
    put(new THREE.CylinderGeometry(100,100,76,18).rotateX(half),black,x,top,-219);
    for(const s of [-1,1]){
      const u=x+s*49;
      put(new THREE.CylinderGeometry(26,26,42,12).rotateX(half),brass,u,top,-271);
      lead(s>0?wire:rubber,[[u,top,-287],[u,top-104,-335],[u*.85,1450,-356],[u*.82,1250,-350]],13);
    }
    lead(rubber,[[x,524,-331],[x,440,-311],[x*.82,410,-249],[x*.77,330,-152]],24);
  }
  for(const [m,gs] of batches) {
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);
    mesh.geometry.scale(.001,.001,.001);
    assembly.add(mesh);
  }
  return assembly;
}
