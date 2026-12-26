import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Waiting hall fanlight in a 4 m bay. Two 1.6 m lights make a true semicircle
// with a 1.6 m rise. Place (0,0,0) on the finished sill centre, +Z to street.
// Granite stool ends at x=+/-2 m; masonry reveal fits a 350 mm thick facade.
export const view=[.34,.31,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='Waiting hall semicircular front window';
  const pi=Math.PI, parts=new Map();
  function mat(name,color,roughness=.51,metalness=0){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  const granite=mat('Warm granite ashlar',0x998f80,.8),
    grey=mat('Soot darkened granite',0x897f71,.82),
    pale=mat('Freshly dressed granite',0xb7aa94,.77),
    cream=mat('Pale limestone keystone',0xcfbb97,.74),
    joints=mat('Recessed lime pointing',0x6c645a,.89),
    frame=mat('Dark teal railway ironwork',0x255052,.4,.36),
    rail=mat('Enamelled teal moulding',0x376765,.37,.3),
    shadow=mat('Black putty and recessed iron',0x152f33,.57,.21),
    wear=mat('Worn bronze arris',0x947044,.44,.62),
    gold=mat('Honey brass beading',0xe8b867,.29,.74),
    cap=mat('Patinated bronze collars',0xbc893f,.39,.69);
  let seed=628;
  const sample=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const stoneCanvas=document.createElement('canvas');
  stoneCanvas.width=stoneCanvas.height=256;
  const pen=stoneCanvas.getContext('2d'), pixels=pen.createImageData(256,256);
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
    const p=sample(),v=240+11*(sample()-.5)+4*Math.sin(i*.123+Math.sin(j*.098)*2)+
      4*Math.sin((i-j)*pi/128)-(p<.06?sample()*40:0);
    pixels.data.set([v+2,v+1,v,255],(j*256+i)*4);
  }
  pen.putImageData(pixels,0,0);
  const flecks=new THREE.CanvasTexture(stoneCanvas);
  flecks.wrapS=flecks.wrapT=THREE.RepeatWrapping;flecks.anisotropy=4;
  flecks.colorSpace=THREE.SRGBColorSpace;
  for(const m of [granite,grey,pale,cream])m.map=flecks;
  // Reflected bands are continuous across the individual hand-cut lights.
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const c=canvas.getContext('2d'), grad=c.createLinearGradient(0,0,0,512);
  grad.addColorStop(0,'#edf9ee');grad.addColorStop(.5,'#b2dfea');
  grad.addColorStop(1,'#547e96');c.fillStyle=grad;c.fillRect(0,0,1024,512);
  for(const [x,w,a] of [[-40,130,.19],[118,22,.2],[332,190,.22],[540,28,.19],[817,78,.16],[906,9,.17],[1124,95,.18]]){
    c.fillStyle='rgba(255,255,242,'+a+')';c.beginPath();
    c.moveTo(x,0);c.lineTo(x+w,0);c.lineTo(x+w-320,512);c.lineTo(x-320,512);c.fill();
  }
  for(let i=0;i<90;i++){
    c.fillStyle='rgba(230,254,245,'+(.02+sample()*.08)+')';
    c.fillRect(sample()*1024,sample()*300,1,40+sample()*240);
  }
  const sky=new THREE.CanvasTexture(canvas);
  sky.colorSpace=THREE.SRGBColorSpace;sky.anisotropy=4;
  function pane(name,color,opacity,reflect=true){
    const m=mat(name,color,.21,.19);
    if(reflect)m.map=sky;
    m.transparent=true;m.opacity=opacity;m.side=THREE.DoubleSide;m.depthWrite=false;
    return m;
  }
  const blue=pane('Slightly blue cylinder glass',0xaee4fa,.83),
    sea=pane('Aquamarine cylinder glass',0x92e8e3,.84),
    blueGrey=pane('Smoky blue window glass',0x91c7e7,.86),
    straw=pane('Old straw yellow stained glass',0xefd58d,.87,false),
    amber=pane('Honey amber stained glass',0xe69a40,.89,false);
  function add(g,m,x=0,y=0,z=0,angle=0){
    if(angle)g.rotateZ(angle);
    g.translate(x,y,z);
    if(m.map===flecks){
      const {position:p,normal:n,uv}=g.attributes;
      for(let k=0;k<p.count;k++){
        const u=Math.abs(n.getX(k))>.7?p.getZ(k):p.getX(k);
        const v=Math.abs(n.getY(k))>.7?p.getZ(k):p.getY(k);
        uv.setXY(k,u/.71,v/.71);
      }
    }
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,b=.003,t=0){
    add(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,x,y,z,t);
  }
  function stud(m,x,y,z,r,h,n=12){
    const g=new THREE.CylinderGeometry(r,r,h,n);
    g.rotateX(pi/2);add(g,m,x,y,z);
  }
  function spoke(m,t,r1,r2,w,z,d,b=.002){
    const r=(r1+r2)/2;
    box(m,r*Math.cos(t),r*Math.sin(t),z,r2-r1,w,d,b,t);
  }
  function annulus(a,b,r,R,n){
    const p=new THREE.Shape();
    p.moveTo(r*Math.cos(a),r*Math.sin(a));
    p.lineTo(R*Math.cos(a),R*Math.sin(a));
    for(let i=1;i<=n;i++){
      const t=a+(b-a)*i/n;p.lineTo(R*Math.cos(t),R*Math.sin(t));
    }
    for(let i=n;i>=1;i--){
      const t=a+(b-a)*i/n;p.lineTo(r*Math.cos(t),r*Math.sin(t));
    }
    p.closePath();return p;
  }
  function sweep(m,r,R,z0,z1,b=.002,a=0,e=pi,n=52){
    const p=annulus(a,e,r+b,R-b,n);
    const geo=new THREE.ExtrudeGeometry(p,{depth:z1-z0-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1});
    geo.translate(0,0,z0+b);add(geo,m);
  }
  function light(m,a,b,r,R,n=5){
    const g=new THREE.ShapeGeometry(annulus(a,b,r,R,n));
    const {position:p,uv}=g.attributes;
    for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/3.2,p.getY(i)/1.6);
    add(g,m);
  }
  // Spring course with projecting water table, throat and a moulded underside.
  box(grey,0,-.173,0,3.91,.108,.382,.014);
  box(granite,0,-.125,0,3.958,.054,.432,.011);
  box(joints,0,-.094,0,3.943,.015,.421,.004);
  for(let i=-1;i<=1;i++){
    const w=i===0?1.462:1.264;
    box(i?pale:cream,1.368*i,-.046,0,w,.092,.524,.012);
  }
  for(const s of [-1,1]){
    box(grey,0,-.092,s*.217,3.934,.011,.019,.004);
    box(pale,0,-.174,s*.192,3.904,.03,.025,.006);
  }
  // Each voussoir has its own arrises, colour and recessed bedding joint.
  sweep(joints,1.609,1.925,-.158,.158,0,0,pi,76);
  for(let i=0;i<19;i++){
    const a=pi*i/19+.007,e=pi*(i+1)/19-.007;
    const crown=i===9,accent=i===3||i===15;
    const m=crown?cream:accent?pale:[granite,granite,pale,granite,grey][(3*i+1)%5];
    const z=(crown?.236:accent?.207:.184)+.01*sample();
    sweep(m,crown?1.587:1.605,crown?2.023:accent?1.953:1.938,-z,z,.009,a,e,4);
    if(crown||accent){
      sweep(crown?pale:granite,1.665,crown?1.971:1.899,z-.002,z+.012,.005,a+.022,e-.022,4);
      sweep(crown?pale:granite,1.665,crown?1.971:1.899,-z-.012,-z+.002,.005,a+.022,e-.022,4);
      if(crown)for(const s of [-1,1])for(let k=-1;k<=1;k++){
        box(cream,k*.044,1.823,s*(z+.014),.019,.218-.054*Math.abs(k),.012,.004);
      }
    }
  }
  for(const s of [-1,1]){
    box(granite,s*1.788,.09,0,.374,.18,.418,.009);
    box(pale,s*1.79,.167,0,.416,.049,.472,.007);
    box(cream,s*1.79,.054,0,.4,.038,.446,.006);
  }
  // Rebate, frame, seating grooves and a pair of rolled brass weather beads.
  sweep(shadow,1.481,1.614,-.114,.114,.005);
  sweep(frame,1.491,1.607,-.132,.132,.009);
  sweep(rail,1.478,1.526,-.145,.145,.006);
  sweep(wear,1.586,1.614,-.144,.144,.004);
  for(const s of [-1,1]){
    sweep(gold,1.53,1.544,s*.136-.005,s*.136+.005,0);
    sweep(shadow,1.451,1.49,s*.033-.011,s*.033+.011,0);
  }
  // A central sunburst, two courses of large lights and a narrow border.
  for(let j=0;j<12;j++){
    const a=j*pi/12,b=(j+1)*pi/12;
    light(j%2?amber:straw,a,b,.105,.403);
    light([sea,blue,blueGrey,blue][j%4],a,b,.402,.94);
    light([blue,sea,blue,blueGrey][j%4],a,b,.939,1.306);
    light(straw,a,(a+b)/2,1.305,1.487);
    light(straw,(a+b)/2,b,1.305,1.487);
    spoke(frame,(a+b)/2,1.297,1.491,.025,0,.078,.002);
  }
  for(const [r,w] of [[.401,.058],[.94,.037],[1.305,.052]]){
    sweep(shadow,r-w*.58,r+w*.58,-.036,.036,0);
    sweep(frame,r-w*.46,r+w*.46,-.069,.069,.003);
  }
  for(const s of [-1,1]){
    sweep(gold,.397,.409,.075*s-.006,.075*s+.006,0,0,pi,52);
    sweep(cap,1.3,1.311,.073*s-.005,.073*s+.005,0);
  }
  for(let i=1;i<=11;i++){
    const t=i*pi/12,heavy=i%3===0;
    const w=heavy?.059:.037;
    spoke(shadow,t,.386,1.493,w+.013,0,.066,.003);
    spoke(frame,t,.385,1.494,w,0,heavy?.196:.148,.005);
    spoke(frame,t,.105,.418,heavy?.032:.022,0,.067,0);
    spoke(rail,t,.43,1.466,w*.52,heavy?.1:.076,.011,.002);
    if(heavy)spoke(rail,t,.43,1.468,w*.52,-.101,.012,.002);
    for(const r of [.4,1.305]){
      const x=r*Math.cos(t),y=r*Math.sin(t);
      const h=heavy?.108:.083;
      for(const s of [-1,1]){
        stud(wear,x,y,s*h,heavy?.042:.03,.016);
        stud(gold,x,y,s*(h+.011),heavy?.027:.017,.011,8);
      }
    }
  }
  // Cast centre boss and shoe plates over a full-length iron seat.
  box(shadow,0,.043,0,3.221,.085,.225,.006);
  box(frame,0,.046,0,3.209,.068,.284,.009);
  box(rail,0,.082,0,3.178,.029,.25,.005);
  for(const s of [-1,1]){
    box(wear,0,.021,s*.146,3.191,.018,.012,.003);
    box(gold,0,.071,s*.143,3.173,.008,.008,.002);
    for(const x of [-1.506,-1.317,-.949,-.4,.4,.949,1.317,1.506]){
      box(rail,x,.055,s*.15,.079,.083,.021,.005);
      stud(cap,x,.056,s*.164,.021,.012);
      stud(gold,x,.056,s*.173,.012,.012,6);
    }
  }
  stud(frame,0,.099,0,.104,.311,32);
  for(const s of [-1,1]){
    stud(wear,0,.1,s*.154,.092,.025,32);
    stud(gold,0,.1,s*.169,.081,.013,32);
    stud(frame,0,.1,s*.179,.069,.012,32);
    stud(cap,0,.1,s*.19,.046,.02,16);
    stud(gold,0,.1,s*.203,.029,.012,8);
  }
  for(const [m,all] of parts){
    const g=mergeGeometries(all);
    for(const key of ['position','normal','uv']){
      const a=g.getAttribute(key);
      if(!a||a.count!==g.getAttribute('position').count||!a.array.every(Number.isFinite))throw Error(m.name+' '+key);
    }
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;group.add(mesh);
  }
  return group;
}
