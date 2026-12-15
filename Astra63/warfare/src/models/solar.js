import * as T from 'three';
import { box, cylinder, group } from '../kit.js';

const TAU = Math.PI*2;
const { smoothstep: ease, lerp } = T.MathUtils;

function mesh(parent,mat,name,geometry) {
  const o = new T.Mesh(geometry,mat);
  o.name=name;
  parent.add(o);
  return o;
}

function facets(positions) {
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.computeVertexNormals();
  return geo;
}

// Cast angular panels with a chamfer around the upper edge.
function casting(parent,mat,name,w,d,x,z,y0,y1,corner,edge=.042,taper=0) {
  const ring=(y,delta)=>{
    const a=w/2-delta, b=d/2-delta, c=Math.min(corner-delta*.32,a*.92,b*.92);
    return [[-a+c,b],[a-c,b],[a,b-c],[a,-b+c],[a-c,-b],[-a+c,-b],[-a,-b+c],[-a,b-c]]
      .map(([u,v])=>[x+u,y,z+v]);
  };
  const base=ring(y0,0),shoulder=ring(y1-edge,taper),top=ring(y1,taper+edge);
  const p=[];
  for(let i=0;i<8;i++){
    const j=(i+1)%8;
    for (const [a,b] of [[base,shoulder],[shoulder,top]]) {
      p.push(...a[i],...a[j],...b[j],...a[i],...b[j],...b[i]);
    }
    p.push(...base[i],x,y0,z,...base[j],...top[i],...top[j],x,y1,z);
  }
  return mesh(parent,mat,name,facets(p));
}

function profile(parent,mat,name,points,z0,z1,e=.014) {
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  return mesh(parent,mat,name,new T.ExtrudeGeometry(shape,{
    depth:z1-z0-2*e,bevelEnabled:e>0,bevelThickness:e,bevelSize:e,bevelSegments:1
  }).translate(0,0,z0+e));
}

// A tapered, segmented band of golden windows between two fixed collars.
function lightBand(parent,m) {
  const golden=[];
  const n=14;
  for(let i=0;i<n;i++){
    const a=(i-.5)*TAU/n,b=(i+.5)*TAU/n;
    const vertex=(f,h)=>{
      const r=lerp(1.224,.839,h)+.012;
      return [r*lerp(Math.sin(a),Math.sin(b),f),h*.508+.059,r*lerp(Math.cos(a),Math.cos(b),f)];
    };
    const A=vertex(.11,.097),B=vertex(.89,.097),C=vertex(.89,.932),D=vertex(.11,.932);
    golden.push(...A,...B,...C,...A,...C,...D);
  }
  const drum=cylinder(parent,m.navy,.839,1.224,.508,0,.313,0,n,'Lightwell');
  drum.rotation.y=Math.PI/n;
  mesh(parent,m.glass,'PrismaticPanes',facets(golden));
}

function collector(root,m) {
  const seat=group(root,'CollectorWell',0,0,-.103);
  cylinder(seat,m.ivory,1.425,1.465,.134,0,.063,0,16,'FoundationRing');
  cylinder(seat,m.navy,1.274,1.319,.116,0,.15,0,16,'LowerCollar');
  const lamps=group(seat,'PowerRing',0,.095,0);
  lightBand(lamps,m);
  const crown=group(seat,'LiftCrown');
  cylinder(crown,m.ivory,.95,.911,.063,0,.029,0,20,'Lip');
  cylinder(crown,m.ivory,.95,.95,.179,0,.142,0,20,'Rim');
  cylinder(crown,m.navy,.751,.792,.052,0,.25,0,20,'Bearing');
  cylinder(crown,m.dark,.675,.675,.023,0,.278,0,20,'Seat');
  const stem=group(crown,'CollectorStem',0,.273,0);
  cylinder(stem,m.gold,.489,.489,.422,0,.217,0,16,'OuterPost');
  cylinder(stem,m.gold,.43,.489,.053,0,.454,0,16,'Bevel');
  cylinder(stem,m.amber,.351,.36,.025,0,.481,0,16,'Joint');
  cylinder(stem,m.gold,.297,.307,.595,0,.789,0,12,'SunSpire');
  cylinder(stem,m.gold,.267,.297,.032,0,1.102,0,12,'Tip');
  cylinder(stem,m.amber,.151,.16,.012,0,1.119,0,12,'CollectorAperture');
  for (let k=0;k<4;k++) {
    const bracket=group(stem,'Clamp'+k);
    bracket.rotation.y=k*Math.PI/2;
    casting(bracket,m.navy,'LowerShoe',.196,.165,0,.472,.012,.219,.037,.021);
    casting(bracket,m.navy,'UpperShoe',.137,.12,0,.303,.473,.766,.025,.018);
  }
  return (b,roof)=>{
    seat.position.y=roof;
    seat.scale.y=.155+.845*ease(b,.142,.351);
    lamps.scale.y=.079+.921*ease(b,.342,.62);
    crown.position.y=.094+.521*lamps.scale.y;
    stem.scale.y=.017+.983*ease(b,.716,.956);
  };
}

function portal(root,m) {
  const housing=group(root,'GateHouse');
  const door=(w,y0,y1,c)=>[[-w,y0],[w,y0],[w,y1-c],[w-c,y1],[-w+c,y1],[-w,y1-c]];
  const shell=[];
  const front=door(1,.295,1.338,.221).map(p=>[...p,2.129]);
  const rear=door(1,.295,1.657,.221).map(p=>[...p,1.44]);
  for(let i=0;i<front.length;i++){
    const j=(i+1)%front.length;
    shell.push(...rear[i],...rear[j],...front[j],...rear[i],...front[j],...front[i]);
    if (i>0 && j) shell.push(...front[0],...front[i],...front[j],...rear[0],...rear[j],...rear[i]);
  }
  mesh(housing,m.team,'Arch',facets(shell));
  const roof=group(housing,'InsigniaPanel',0,1.481,1.816);
  roof.rotation.x=.433;
  for (const x of [-.133,.133]) {
    const shape=[[-.225+x,-.259],[x-.041,-.259],[x+.225,.259],[x+.041,.259]];
    profile(roof,m.white,'Slash',shape,.013,.023,0).rotation.x=-Math.PI/2;
  }
  profile(housing,m.navy,'Lintel',door(.609,.167,1.109,.114),2.119,2.186,.022);
  profile(housing,m.dark,'EntryReveal',door(.469,.242,1.012,.088),2.182,2.211,.011);
  for(const s of [-1,1]){
    box(housing,m.glass,.327,.485,.039,s*.175,.509,2.213,.015,'DoorLight');
    box(housing,m.amber,.022,.493,.037,s*.351,.505,2.22,0,'Frame');
  }
  box(housing,m.glass,.718,.114,.037,0,.901,2.225,.014,'Transom');
  const shutter=group(housing,'GateScreen',0,.991,2.26);
  box(shutter,m.navy,.783,.712,.061,0,-.356,0,.023,'Shutter');
  box(shutter,m.steel,.673,.061,.024,0,-.628,.03,.006,'Stop');
  const steps=group(root,'EntrySteps',0,0,2.144);
  casting(steps,m.navy,'Footing',2.112,.43,0,-.129,0,.307,.117,.03);
  casting(steps,m.navy,'Stair',.891,.54,0,.106,.003,.154,.056,.019);
  casting(steps,m.sand,'Tread',.883,.239,0,.138,.15,.268,.043,.022);
  for(const s of [-1,1]){
    const rail=profile(steps,m.ivory,'Rail',[[-.081,.017],[.387,.017],[.387,.151],[.148,.361],[-.081,.361]],-.108,.108,.013);
    rail.position.x=s*.55;
    rail.rotation.y=-Math.PI/2;
  }
  return b=>{
    const up=ease(b,.195,.389);
    housing.scale.y=.077+.923*up;
    housing.position.z=-.57*(1-up);
    const extend=ease(b,.373,.543);
    steps.scale.y=.25+.75*extend;
    steps.position.z=1.374+.77*extend;
    shutter.scale.y=1-.979*ease(b,.836,.968);
    shutter.position.z=2.26-.2*ease(b,.945,1);
  };
}

function base(root,m) {
  const foot=group(root,'Footings');
  casting(foot,m.navy,'Plinth',5.83,4.031,0,-.095,0,.375,1.052,.059);
  casting(foot,m.steel,'DeckPlate',5.546,3.863,0,-.11,.354,.398,1.044,.023);
  const walls=group(root,'CoreVault');
  casting(walls,m.team,'TeamCollar',5.481,3.627,0,-.083,.343,1.33,1.032,.072,.074);
  casting(walls,m.navy,'RoofInset',5.047,3.216,0,-.118,1.257,1.366,.917,.047);
  casting(walls,m.ivory,'FrontHull',2.392,1.011,0,1.281,.332,1.463,.176,.073,.041);
  const pods=[];
  for(const s of [-1,1]) {
    const bay=group(walls,s<0?'LeftBay':'RightBay');
    bay.rotation.y=s*.555;
    casting(bay,m.ivory,'PowerRoom',1.731,1.155,0,0,.336,1.473,.154,.082,.077);
    box(bay,m.navy,.928,.608,.091,0,.886,.541,.024,'WindowRecess');
    for(const j of [-1,1]){
      box(bay,m.amber,.396,.489,.041,j*.206,.884,.593,.014,'WindowTrim');
      box(bay,m.glass,.328,.401,.032,j*.205,.89,.617,.014,'Window');
    }
    casting(bay,m.navy,'Sill',1.866,1.27,0,.029,.004,.344,.165,.043);
    pods.push({s,bay});
    const cheeks=group(walls,s<0?'LeftBlock':'RightBlock',s*2.428,0,-.224);
    casting(cheeks,m.ivory,'SidePlate',.761,1.577,0,0,.342,1.021,.123,.075,.043);
    casting(cheeks,m.team,'Armour',.784,1.67,0,-.013,1.014,1.353,.139,.072);
    const rear=group(walls,s<0?'LeftCooler':'RightCooler',s*1.88,0,-1.274);
    rear.rotation.y=Math.PI-s*.758;
    casting(rear,m.ivory,'HeatSink',1.405,.893,0,0,.331,1.259,.118,.092,.053);
    box(rear,m.navy,.826,.492,.083,0,.793,.428,.026,'Vent');
    for(let i=0;i<3;i++) box(rear,m.steel,.729,.056,.047,0,.666+.132*i,.481,0,'Fin'+i).rotation.x=.21;
  }
  casting(walls,m.ivory,'ServiceEntrance',1.76,.69,0,-1.604,.365,1.291,.141,.073);
  box(walls,m.navy,1.213,.543,.08,0,.866,-1.938,.028,'RearWindow');
  for (let i=-1;i<=1;i++) box(walls,m.glass,.306,.367,.026,i*.36,.866,-1.988,.012,'RearLight');
  const deployGate=portal(root,m);
  return b=>{
    foot.scale.y=.398+.602*ease(b,0,.156);
    const rise=ease(b,.086,.294);
    walls.scale.y=lerp(.304*foot.scale.y,1,rise);
    // Move both angled bays clear of the blue casing before the glazing rises.
    const slide=ease(b,.019,.108);
    for (const {s,bay} of pods) bay.position.set(s*(1.392+.238*slide),0,.839+.285*slide);
    deployGate(b);
    return 1.339*walls.scale.y;
  };
}

const CELL=.477;
const HALF=.547;
const THICK=.207;

function arraySegment(parent,m,name,columns,x,z) {
  const leaf=group(parent,name,x,0,z);
  const w=columns*CELL+.135, d=2*HALF-.009;
  casting(leaf,m.ivory,'EnamelFrame',w,d,0,0,0,THICK,.037,.013);
  const aft=name==='Rear'?.085:.021, forward=name==='Front'?.085:.021;
  const cd=(d-aft-forward-.031)/2;
  // Individual cells share the faction material. The bright grid is exposed frame.
  for (let row=0;row<2;row++) for (let i=0;i<columns;i++) {
    const u=CELL*(i-(columns-1)/2);
    box(leaf,m.team,CELL-.033,.023,cd,u,THICK+.003,-d/2+aft+cd*.5+row*(cd+.031),0,'Cell'+row+i);
  }
  casting(leaf,m.sand,'Backplate',w-.163,d-.175,0,0,-.021,.007,.063,.013);
  box(leaf,m.navy,.106,.024,d-.245,0,-.026,0,0,'BackRail');
  return leaf;
}

function arrayDrive(root,m,side) {
  const id=side<0?'Left':'Right';
  const bank=group(root,id+'_Tower',side*1.671,0,-.073);
  const post=group(bank,id+'_Arm');
  casting(post,m.ivory,'PivotMount',1.008,1.205,0,.285,-.119,.308,.175,.068,.092);
  casting(post,m.navy,'Foot',.636,.613,0,.468,.268,.417,.107,.024);
  const upright=box(post,m.navy,.332,1,.381,0,0,0,.043,id+'_Strut');
  const inner=box(post,m.steel,.218,1,.104,0,0,0,.026,id+'_Hydraulic');
  const carrier=group(bank,id+'_TrackingMotor');
  const bearing=(mat,name,r,h,x,receiver=carrier)=>{
    const o=cylinder(receiver,mat,r,r,h,x,0,0,14,name);
    o.rotation.z=Math.PI/2;
    return o;
  };
  bearing(m.navy,'Housing',.356,.526,0);
  const tracker=group(carrier,id+'_Pitch');
  for(const s of [-1,1]){
    bearing(m.dark,'Bearing',.299,.083,s*.263,tracker);
    bearing(m.gold,'Motor',.226,.098,s*.337,tracker);
    bearing(m.gold,'Boss',.186,.045,s*.399,tracker);
  }
  box(tracker,m.navy,.418,.218,.692,0,.335,-.208,.034,'PanelYoke');
  const frame=group(tracker,id+'_Deck',0,.414,-.539);
  arraySegment(frame,m,'Center',3,0,0);
  // Rear leaf parks face-down on the middle section. The forward hinge rides
  // up on a short slide, so its two-column leaf clears the first folded leaf.
  const rear=group(frame,id+'_RearHinge',0,THICK+.024,-HALF);
  arraySegment(rear,m,'Rear',3,0,-HALF).position.y=-rear.position.y;
  const front=group(frame,id+'_FrontHinge',side*CELL/2,0,HALF);
  const flap=arraySegment(front,m,'Front',2,0,HALF);
  flap.name=id+'_ForwardArray';
  const sliders=[];
  for (const s of [-1,1]) {
    bearing(m.sand,'HingePin',.026,.116,s*.656,rear);
    bearing(m.sand,'SlidePin',.029,.107,s*.431,front);
    sliders.push(box(frame,m.steel,.084,.22,.067,side*CELL/2+s*.431,0,HALF,.008,id+'_Slide'+(s<0?'A':'B')));
  }
  return (t,b,motion,roof)=>{
    const p=b-(side<0?0:.053);
    bank.position.y=roof;
    bank.scale.y=.109+.891*ease(p,.163,.371);
    const reach=ease(p,.307,.574);
    const height=.537+.764*reach;
    const back=.36-.233*reach;
    carrier.position.set(0,height,back);
    const dy=height-.318, dz=back-.468;
    for (const column of [upright,inner]) {
      column.position.set(0,.318+dy*.5,.468+dz*.5+(column===inner?.179:0));
      column.rotation.x=Math.atan2(dz,dy);
      column.scale.y=Math.hypot(dy,dz);
    }
    const a=ease(p,.454,.666), c=ease(p,.583,.79);
    front.position.y=THICK+.025+.134*(1-ease(a,.52,1));
    flap.position.y=-front.position.y;
    front.rotation.x=-Math.PI*(1-a);
    rear.rotation.x=Math.PI*(1-c);
    for (const slide of sliders) {
      slide.position.y=(front.position.y+.136)/2;
      slide.scale.y=(front.position.y-.136)/.22;
    }
    const track=ease(p,.753,.942);
    tracker.rotation.x=track*(.367+.079*motion*Math.sin(TAU*t/6));
  };
}

export default function create(m) {
  const root=new T.Group();
  root.name='Solar';
  const hull=base(root,m);
  const mast=collector(root,m);
  const banks=[arrayDrive(root,m,-1),arrayDrive(root,m,1)];
  function update(t,build=1,motion=1) {
    const b=T.MathUtils.clamp(build,0,1);
    const roof=hull(b);
    mast(b,roof);
    for(const drive of banks) drive(t,b,motion,roof);
  }
  update(0,1,1);
  return {root,update};
}
