import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A wall-fed public cistern valve. The falling copper ball releases the brass
// tappet. Raising the ball presses it down on its seat and isolates the supply.
export const view = [.40,.35,1];
const pivot=[-.132,.284,0], armLength=.468, radius=.128, toe=.077;
const rest=Math.asin((radius-pivot[1])/armLength);
const hubX=pivot[0]-toe;
const movingName='Bell crank and copper float';
const pinName='Vertical valve spindle';

export function setState(root,active){
  const arm=root.getObjectByName(movingName);
  const stem=root.getObjectByName(pinName);
  const angle=active ? .119 : rest;
  arm.rotation.z=angle;
  // The roller describes an arc across the flat top of the valve stem.
  stem.position.y=pivot[1]-toe*Math.sin(angle)-.014;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Municipal cistern side entry float valve';
  const bins=new Map();
  const component=(name,p)=>{
    const g=new THREE.Group();g.name=name;g.position.set(...p);
    bins.set(g,new Map());root.add(g);return g;
  };
  const body=component('Fixed cast body and threaded bulkhead inlet',[0,0,0]);
  const arm=component(movingName,pivot);
  const stem=component(pinName,[hubX,0,0]);
  const mat=(name,color,metalness,roughness,vertexColors=false)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors});
  const enamel=mat('Bottle green vitreous enamel',0x226a64,.41,.37);
  const green=mat('Dark green valve casting',0x244f4d,.45,.43);
  const brass=mat('Brushed yellow brass',0xce9040,.72,.33);
  const glint=mat('Polished brass bevels',0xe9b862,.74,.30);
  const bronze=mat('Aged gunmetal bronze',0x94572c,.68,.44);
  const dark=mat('Blackened bore and fibre washers',0x242c31,.17,.68);
  const steel=mat('Grey hammered steel',0x657582,.71,.40);
  const nickel=mat('Tinned bearing surfaces',0xadb5b2,.78,.31);
  const copper=mat('Drawn copper shell with oxidation at waterline',0xffffff,.62,.38,true);
  const solder=mat('Sweated copper rim',0xae6032,.75,.32);
  const rust=mat('Red lead clamp paint',0xad402b,.31,.48);
  const V=p=>new THREE.Vector3(...p),Y=new THREE.Vector3(0,1,0);
  const add=(group,g,m)=>{
    const pool=bins.get(group);
    if(!pool.has(m))pool.set(m,[]);
    pool.get(m).push(g);return g;
  };
  function turn(group,profile,m,n=24,p=[0,0,0],direction=Y){
    const g=new THREE.LatheGeometry(profile.map(([v,r])=>new THREE.Vector2(r,v)),n);
    // Drop the collapsed face at every pole, retaining only the cap fan.
    const ix=g.index.array,f=[],pts=g.attributes.position;
    const axis=i=>pts.getX(i)===0&&pts.getZ(i)===0;
    for(let i=0;i<ix.length;i+=3){
      const a=ix[i],b=ix[i+1],c=ix[i+2];
      if(axis(a)+axis(b)+axis(c)<2)f.push(a,b,c);
    }
    g.setIndex(f);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,direction));
    g.translate(...p);
    if(n<=8){
      const flat=g.toNonIndexed();flat.computeVertexNormals();return add(group,flat,m);
    }
    return add(group,g,m);
  }
  function rod(group,a,b,r,m,n=14,ch=.0013){
    const delta=V(b).sub(V(a)),d=delta.length(),h=Math.min(ch,r*.3,d*.28);
    return turn(group,[[0,0],[0,r-h],[h,r],[d-h,r],[d,r-h],[d,0]],m,n,a,delta.normalize());
  }
  const horizontal=(g,x0,x1,y,z,r,m,n=16,b=.0014)=>rod(g,[x0,y,z],[x1,y,z],r,m,n,b);
  const cross=(g,x,y,z0,z1,r,m,n=14,b=.0013)=>rod(g,[x,y,z0],[x,y,z1],r,m,n,b);
  const upright=(g,x,y0,y1,z,r,m,n=18,b=.0016)=>rod(g,[x,y0,z],[x,y1,z],r,m,n,b);
  // Actual helical thread with a continuous round root.
  function screw(g,x,y,len,r,wire,pitch,m){
    const turns=len/pitch,segments=Math.ceil(turns*12);
    const controls=Array.from({length:segments+1},(_,i)=>{
      const t=i/segments,angle=t*turns*Math.PI*2;
      return new THREE.Vector3(x+t*len,y+r*Math.cos(angle),r*Math.sin(angle));
    });
    add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(controls),segments,wire,5,false),m);
  }

  // Supply shank with an open threaded bore, a compression nut and two
  // differently sized sealing washers on either side of the tank flange.
  const inlet=.146;
  const inletBand=(x0,x1,r,m,n,b)=>horizontal(body,x0,x1,inlet,0,r,m,n,b);
  turn(body,[[-.411,.024],[-.445,.024],[-.449,.026],[-.449,.031],[-.445,.034],
    [-.361,.034],[-.354,.037],[-.276,.037],[-.253,.04],[-.22,.04],[-.22,0]],brass,24,[0,inlet,0],new THREE.Vector3(1,0,0));
  inletBand(-.413,-.409,.0247,dark);
  screw(body,-.4435,inlet,.058,.034,.0017,.0062,bronze);
  inletBand(-.385,-.35,.056,brass,6,.004);
  inletBand(-.353,-.344,.062,bronze,20);
  inletBand(-.344,-.338,.084,dark,24);
  inletBand(-.338,-.32,.095,green,32,.003);
  inletBand(-.331,-.317,.097,brass,32,.002);
  inletBand(-.318,-.304,.089,enamel,32,.004);
  inletBand(-.307,-.297,.056,green,20);
  inletBand(-.297,-.281,.049,bronze,8,.002);
  inletBand(-.282,-.245,.044,enamel,20,.005);
  for(let i=0;i<6;i++){
    const a=(i+.5)*Math.PI/3,y=inlet+.071*Math.sin(a),z=.071*Math.cos(a);
    horizontal(body,-.31,-.297,y,z,.011,glint,6);
    horizontal(body,-.342,-.335,y,z,.012,steel,10);
  }

  // The lower end is a flared hollow delivery nozzle. A stepped dark bore
  // remains visible from below. The bolted bonnet unscrews above the inlet.
  const stack=(a,b,r,m,n=20,c=.002)=>upright(body,hubX,a,b,0,r,m,n,c);
  turn(body,[[.063,.025],[.026,.025],[.006,.033],[0,.035],[0,.041],[.004,.045],[.012,.045],
    [.015,.041],[.026,.036],[.057,.034],[.073,.039],[.077,.042],[.08,.042],[.08,0]],brass,28,[hubX,0,0]);
  stack(.053,.059,.026,dark);stack(.016,.022,.041,bronze);
  stack(.056,.07,.039,green);
  stack(.067,.087,.051,bronze,8,.003);
  stack(.084,.092,.05,glint);
  turn(body,[[.09,0],[.09,.041],[.094,.047],[.103,.05],[.117,.057],[.132,.061],
    [.159,.061],[.179,.057],[.186,.053],[.193,.053],[.197,0]],enamel,28,[hubX,0,0]);
  stack(.098,.103,.051,green);
  stack(.182,.193,.064,green,24);
  stack(.193,.198,.063,dark,24);
  stack(.198,.208,.064,brass,24);
  stack(.206,.225,.046,bronze,8);
  stack(.222,.232,.035,brass,18,.003);
  stack(.23,.235,.026,dark);
  for(let i=0;i<6;i++){
    const t=Math.PI*(i+.5)/3;
    const x=hubX+.052*Math.cos(t),z=.052*Math.sin(t);
    upright(body,x,.177,.211,z,.007,steel,10);
    upright(body,x,.207,.217,z,.010,glint,6);
  }
  // Opposed cleanout plugs in machined seats.
  for(const s of [-1,1]){
    cross(body,hubX,.144,s*.049,s*.067,.032,green,18,.002);
    cross(body,hubX,.144,s*.065,s*.073,.029,brass,16);
    cross(body,hubX,.144,s*.071,s*.084,.021,bronze,6,.0023);
    cross(body,hubX,.144,s*.084,s*.086,.009,glint,10);
  }
  // The fork bears the axle at two points. The short rear arm drives the
  // sliding plunger, while the long arm is free to rotate between the cheeks.
  for(const s of [-1,1]){
    const z=s*.024;
    const pts=[[-.178,.149],[-.14,.17],[-.119,.218],[-.121,.257],[-.132,.284]]
      .map(([x,y])=>new THREE.Vector3(x,y,z));
    add(body,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),18,.014,10,false),green);
    cross(body,pivot[0],pivot[1],s*.015,s*.036,.026,enamel,16,.003);
    cross(body,pivot[0],pivot[1],s*.036,s*.04,.018,glint,16);
    cross(body,pivot[0],pivot[1],s*.04,s*.049,.013,steel,6);
  }
  cross(body,pivot[0],pivot[1],-.05,.05,.008,brass);
  upright(stem,0,-.089,-.011,0,.0135,nickel,16);
  upright(stem,0,-.024,-.009,0,.018,bronze,12);
  upright(stem,0,-.012,-.002,0,.023,brass,20);
  upright(stem,0,-.003,0,0,.019,steel,16);

  // Bell crank and adjustable arm, modelled in their own hinge frame.
  const shaft=(x0,x1,r,m,n=16,b=.0015)=>horizontal(arm,x0,x1,0,0,r,m,n,b);
  cross(arm,0,0,-.014,.014,.023,brass,20);
  shaft(-.067,.063,.013,brass,12);
  for(const s of [-1,1]){
    horizontal(arm,-.081,-.038,0,s*.009,.005,bronze,10);
    cross(arm,-toe,0,s*.008,s*.014,.006,glint,10);
  }
  cross(arm,-toe,0,-.008,.008,.014,steel,16);
  shaft(.036,.065,.019,bronze,8);
  shaft(.062,.081,.018,glint);
  shaft(.075,.263,.0125,green,16);
  shaft(.083,.088,.014,brass);
  shaft(.24,.26,.017,brass,8);
  shaft(.258,.344,.0105,brass);
  screw(arm,.262,0,.05,.0105,.0011,.0044,bronze);
  shaft(.295,.312,.018,bronze,6);
  shaft(.31,.332,.022,brass,12);
  shaft(.327,.352,.026,solder,16,.003);
  shaft(.342,.357,.041,brass,24,.005);
  // T-handled set screw locking the rod length.
  shaft(.104,.14,.018,brass,14);
  upright(arm,.122,.01,.039,0,.008,bronze,10);
  horizontal(arm,.101,.143,.037,0,.0062,rust,12,.002);
  // Drawn hemispheres are soldered around a rolled equatorial seam. Copper
  // changes subtly towards the waterline, with a few oxide streaks underneath.
  const sphere=new THREE.SphereGeometry(radius,44,26);
  const positions=sphere.attributes.position,colors=[];
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i)/radius,y=positions.getY(i)/radius,z=positions.getZ(i)/radius;
    const phi=Math.atan2(z,x),low=Math.max(0,-y);
    const tone=new THREE.Color(0xc16b3b).lerp(new THREE.Color(0xe49559),.47+.2*y+.1*Math.cos(6*phi+4*y));
    const flow=.5+.18*Math.sin(11*phi+3*y)+.23*Math.sin(19*phi-2*y)+.08*Math.cos(31*phi);
    const tide=Math.exp(-((y+.31+flow*.049)**2)/.008);
    tone.lerp(new THREE.Color(0x814526),low*.44+.25*tide);
    tone.lerp(new THREE.Color(0x437c70),Math.max(0,flow-.49)*Math.min(1,(low+.065)**2*2.9)+.13*tide);
    colors.push(...tone.toArray());
  }
  sphere.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  sphere.translate(armLength,0,0);
  add(arm,sphere,copper);
  function bead(h,r,t,m){
    const g=new THREE.TorusGeometry(r,t,7,44);
    g.rotateX(Math.PI/2);g.translate(armLength,h,0);add(arm,g,m);
  }
  bead(0,.128,.0043,solder);
  for(const s of [-1,1])bead(s*.005,.1277,.00155,glint);
  // Spun plug seals the other end of the ball.
  shaft(.592,.598,.023,solder,20);
  shaft(.598,.604,.014,bronze,6);
  shaft(.603,.606,.009,brass,12);
  for(const [group,materials] of bins){
    for(const [m,geoms] of materials){
      const g=mergeGeometries(geoms.map(g=>g.index?g.toNonIndexed():g),false);
      const mesh=new THREE.Mesh(g,m);mesh.name=m.name;group.add(mesh);
    }
  }
  setState(root,false);
  return root;
}
