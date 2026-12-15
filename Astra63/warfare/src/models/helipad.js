import * as T from 'three';
import { group, box, cylinder } from '../kit.js';

// The landing surface is divided along two real fore/aft hinges. Paint, armour
// and deck planks all terminate at the same cuts, so the wings work in a GLB.
const HINGE = 1.56, PIN = .175, DECK = 2.22, OFFSET = .18;
const TAU = Math.PI * 2, Q = Math.tan(Math.PI / 8);
const step = (t, a, b) => {
  const s = T.MathUtils.clamp((t - a) / (b - a), 0, 1);
  return s * s * (3 - 2 * s);
};
const oct = (x, z, c, dx=0, dz=0) =>
  [[c-x,z],[x-c,z],[x,z-c],[x,c-z],[x-c,-z],[c-x,-z],[-x,c-z],[-x,z-c]]
    .map(([u,v]) => [u+dx,v+dz]);
const regular = r => oct(r, r, r*(1-Q));

// Clip a convex plate in the XZ plane. Leaving a narrow clearance between
// plates makes the panel boundaries readable from an overhead camera.
function cut(p, x, sign) {
  const out = [];
  for (let i=0; i<p.length; i++) {
    const a = p[i], b = p[(i+1)%p.length];
    const inside = sign*(a[0]-x) >= 0;
    if (inside) out.push(a);
    if (inside !== (sign*(b[0]-x) >= 0)) {
      const t = (x-a[0])/(b[0]-a[0]);
      out.push([x, a[1]+(b[1]-a[1])*t]);
    }
  }
  return out;
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'Helipad';
  // Offset the skids forward so the long tail clears the control-room roof.
  root.userData.landingPoint = [0,DECK+.012,OFFSET+.63];
  const foundation = group(root,'PadFoundation',0,0,OFFSET);
  const chassis = group(foundation,'HydraulicLift');
  const deck = group(foundation,'LandingDeck',0,DECK,0);
  const wings = [], jacks = [], lights = [];
  const plates = new Map();

  // Accumulate the hard-edged planar facets in a single mesh per joint and
  // material. No texture baked team colours or generated decals.
  function face(part, mat, points) {
    if (points.length < 3) return;
    if (!plates.has(part)) plates.set(part,new Map());
    const batch = plates.get(part);
    if (!batch.has(mat)) batch.set(mat,[]);
    const buffer = batch.get(mat);
    for(let i=1; i<points.length-1; i++)
      buffer.push(...points[0], ...points[i], ...points[i+1]);
  }

  function shell(part, mat, levels) {
    const rings = levels.map(([y,plan]) => plan.map(([x,z]) => [x,y,z]));
    face(part,mat,[...rings[0]].reverse());
    for (let j=1; j<rings.length; j++) {
      const a = rings[j-1], b = rings[j];
      for(let i=0; i<a.length; i++) {
        const k = (i+1)%a.length;
        face(part,mat,[a[i],a[k],b[k],b[i]]);
      }
    }
    face(part,mat,rings.at(-1));
  }

  function block(part, mat, y0,y1, x,z,c, bevel, dx=0,dz=0) {
    const base=oct(x,z,c,dx,dz);
    const cap=oct(x-bevel,z-bevel,Math.max(.008,c-bevel*.6),dx,dz);
    shell(part,mat,[[y0,base],[y1-bevel,base],[y1,cap]]);
  }

  function band(part,mat,levels) {
    shell(part,mat,levels.map(([y,r])=>[y,regular(r)]));
  }

  // Ground support and the recessed front service hatch.
  band(foundation,m.navy,[[0,1.76],[.112,1.76],[.168,1.67]]);
  band(chassis,m.dark,[[.135,1.64],[.635,1.57],[.73,1.48]]);
  band(chassis,m.navy,[[.69,1.58],[.83,1.68],[1.11,1.68],[1.16,1.57]]);
  band(chassis,m.dark,[[1.13,1.72],[1.57,1.72]]);
  block(chassis,m.navy,0,.50,1.10,.58,.18,.077,0,2.00);
  block(chassis,m.dark,.46,1.22,.69,.39,.11,.05,0,2.04);
  box(chassis,m.steel,.87,.265,.11,0,.774,2.443,.036);
  box(chassis,m.glass,.71,.146,.072,0,.774,2.512,.022);
  for(const side of [-1,1]) {
    shell(chassis,m.ivory,[
      [.468,oct(.182,.415,.062,.818*side,2.077)],
      [1.092,oct(.154,.34,.049,.698*side,2.003)],
      [1.18,oct(.132,.288,.048,.695*side,1.99)]
    ]);
    block(chassis,m.navy,0,.512,.309,.41,.121,.058,side*.883,2.36);
  }
  // Rear wall below the control suite, with a service access panel.
  block(chassis,m.navy,0,.811,1.14,.638,.178,.085,0,-2.512);
  block(chassis,m.ivory,.768,2.246,1.04,.594,.165,.087,0,-2.512);
  box(chassis,m.navy,1.17,1.17,.12,0,1.454,-3.105,.07);
  for(let i=0;i<3;i++) box(chassis,m.steel,.834,.09,.065,0,1.23+.218*i,-3.172,.019);

  // Four independently sliding deck outriggers with telescoping upper jacks.
  for (const [i,turn] of [1,-1,3,-3].entries()) {
    const track = group(foundation,'OutriggerTrack'+i);
    track.rotation.y = turn*Math.PI/4;
    const leg = group(track,'Outrigger'+i);
    const insert = group(leg,'TelescopingPost'+i,0,1.01,0);
    block(leg,m.navy,0,.485,.51,.469,.13,.095);
    shell(leg,m.ivory,[
      [.477,oct(.398,.372,.085)], [.98,oct(.361,.324,.087,0,-.14)],
      [1.082,oct(.303,.275,.084,0,-.161)]
    ]);
    block(insert,m.dark,0,.828,.275,.256,.059,.041,0,-.172);
    block(insert,m.navy,.685,.858,.337,.309,.065,.035,0,-.172);
    jacks.push({leg,insert});
  }

  // A faceted blue undertray with a deep shadow line below the deck lip.
  const tray = group(deck,'ArmouredSkirt');
  shell(tray,m.team,[
    [-1.013,oct(.687,.148,.066,0,2.468)],
    [-.905,oct(.764,.219,.088,0,2.56)],
    [-.325,oct(1.014,.203,.086,0,2.701)],
    [-.25,oct(1.024,.154,.063,0,2.716)]
  ]);
  for (const sx of [-.155,.155]) {
    const stripe = (x,y) => [x,y,2.786+(y+.905)*.216];
    face(tray,m.white,[stripe(sx-.208,-.845),stripe(sx-.035,-.845),
      stripe(sx+.199,-.422),stripe(sx+.026,-.422)]);
  }

  // Divide the octagonal rim, shadow plate and deck by the same two hinges.
  const panels = [{host:deck, trim:p=>cut(cut(p,HINGE-.006,-1),-HINGE+.006,1)}];
  for(const s of [-1,1]) {
    const id=s<0?'Left':'Right';
    const pivot=group(deck,id+'WingHinge',s*HINGE,PIN,0);
    const host=group(pivot,id+'DeckWing',-s*HINGE,-PIN,0);
    wings.push({pivot,host,s});
    panels.push({host,trim:p=>cut(p,s*(HINGE+.006),s)});
    for(const end of [-1,1]) {
      // Short knuckles at the ends leave the marked landing area unobstructed.
      const z=end*2.327;
      cylinder(deck,m.ivory,.097,.097,.23,s*HINGE,PIN-.025,z,8).rotation.x=Math.PI/2;
      cylinder(deck,m.steel,.067,.067,.263,s*HINGE,PIN-.025,z,8).rotation.x=Math.PI/2;
    }
  }

  for (const {host,trim} of panels) {
    // Armour wraps under its own leaf, exposing a pair of ribbed shells in
    // the stowed state. The undertray retains its thickness while unfolding.
    function armour(material,levels) {
      shell(host,material,levels.map(([y,r])=>[y,trim(regular(r))]));
    }
    armour(m.dark,[[-1.13,1.97],[-1.02,2.14],[-.948,2.14]]);
    armour(m.teamDark,[[-1.045,2.145],[-.905,2.268],[-.874,2.268]]);
    armour(m.team,[[-.901,2.268],[-.456,2.655],[-.292,2.655]]);
    armour(m.dark,[[-.407,2.723],[-.291,2.745]]);
    shell(host,m.dark,[[-.36,trim(regular(2.693))],[-.274,trim(regular(2.827))],[-.105,trim(regular(2.827))]]);
    shell(host,m.navy,[[-.122,trim(regular(2.751))],[0,trim(regular(2.751))]]);
    for(let k=0;k<8;k++) {
      if(k===4) continue; // The cabin fills this side of the rim.
      const theta=k*Math.PI/4, sn=Math.sin(theta), cs=Math.cos(theta);
      const point=(u,v)=>[cs*u+sn*v,cs*v-sn*u];
      const wedge=(r,inner) => {
        const a=r*Q-.004, b=inner*Q-.004;
        return trim([point(-a,r),point(a,r),point(b,inner),point(-b,inner)]);
      };
      const rim=k===0 ? [[-.209,wedge(2.91,2.61)]]
        : [[-.452,wedge(2.784,2.64)],[-.352,wedge(2.919,2.61)]];
      rim.push([-.028,wedge(2.919,2.61)],[.136,wedge(2.78,2.61)]);
      if(rim[0][1].length) shell(host,m.ivory,rim);
    }
  }

  // Panel seams run radially outwards from the painted landing ring.
  for(let i=0;i<8;i++) {
    const j=(i+1)%8;
    const a=regular(1.546), b=regular(1.295);
    face(deck,m.ivory,[a[i],a[j],b[j],b[i]].map(([x,z])=>[x,.009,z]));
    const angle=i*Math.PI/4-Math.PI/8;
    const seam = (w,r)=>[w*Math.cos(angle)+r*Math.sin(angle),
      -w*Math.sin(angle)+r*Math.cos(angle)];
    const line=[seam(-.007,2.841),seam(.007,2.841),seam(.007,1.667),seam(-.007,1.667)];
    for(const {host,trim} of panels) {
      const part=trim(line);
      if(part.length) face(host,m.dark,part.map(([x,z])=>[x,.005,z]));
    }
  }
  for(const z of [-.58,.049]) {
    for(const side of [-1,1]) {
      const half=[[0,z+.312],[.699*side,z+.714],[.745*side,z+.393],[0,z]];
      if(side<0) half.reverse();
      face(deck,m.gold,half.map(([x,v])=>[x,.012,v]));
    }
  }

  // Matching amber side guides on each of the two forward load-bearing ears.
  for(const {s,host} of wings) {
    block(host,m.navy,-1.186,-1.105,.137,.741,.057,.019,s*1.767);
    for(const v of [-.489,0,.489]) {
      block(host,m.steel,-1.202,-1.17,.088,.086,.033,.012,s*1.767,v);
    }
    const fairing=group(host,s<0?'LeftGuide':'RightGuide');
    fairing.rotation.y=s*Math.PI/4;
    shell(fairing,m.ivory,[
      [-.707,oct(.474,.133,.055,0,2.745)],
      [-.593,oct(.552,.166,.059,0,2.752)],
      [-.315,oct(.552,.175,.056,0,2.752)]
    ]);
    box(fairing,m.dark,.801,.224,.062,0,-.446,2.926,.03);
    box(fairing,m.glass,.694,.136,.047,0,-.446,2.964,.012);
  }

  // Folding stakes rise through the ivory rail after the side wings lock.
  for(const [i,edge] of [-3,-1,1].entries()) {
    const host=wings[edge>0?1:0].host;
    const mount=group(host,'BeaconBase'+i);
    mount.rotation.y=edge*Math.PI/4;
    const post=group(mount,'BeaconLift'+i,0,.069,2.704);
    block(post,m.navy,-.154,.167,.272,.284,.046,.041);
    const rotor=group(post,'BeaconRotor'+i,0,.155,0);
    block(rotor,m.gold,0,.316,.183,.183,.037,.038);
    const flash=group(rotor,'BeaconPulse'+i,0,.151,0);
    for(let d=0;d<4;d++) {
      const faceplate = group(flash,'BeaconLens'+i+'_'+d);
      faceplate.rotation.y=d*Math.PI/2;
      box(faceplate,m.light,.222,.203,.021,0,0,.181,.01);
    }
    lights.push({post,rotor,flash});
  }

  // The control room and its overhanging cap telescope out of the rear plinth.
  const cab=group(deck,'ControlRoom',0,0,-2.50);
  block(cab,m.ivory,-.051,.622,1.177,.711,.346,.112);
  box(cab,m.navy,.818,.232,.066,0,.256,.719,.029);
  box(cab,m.glass,.667,.118,.051,0,.258,.76,.015);
  for(const s of [-1,1]) {
    box(cab,m.dark,.059,.314,.431,1.17*s,.243,0,.023);
  }
  const glass=group(cab,'GlazedCab',0,.587,0);
  block(glass,m.dark,0,.117,.933,.573,.266,.035);
  const sill=oct(.922,.568,.255), head=oct(1.019,.649,.314);
  shell(glass,m.glass,[[.104,sill],[.67,head]]);
  for(let i=0;i<8;i++) {
    const [ax,az]=sill[i], [bx,bz]=head[i];
    shell(glass,m.navy,[[.073,oct(.034,.034,.009,ax,az)],[.69,oct(.038,.038,.009,bx,bz)]]);
  }
  for(const side of [-1,1]) {
    shell(glass,m.navy,[[.078,oct(.031,.031,.009,0,.568*side)],
      [.681,oct(.034,.034,.009,0,.649*side)]]);
  }
  block(glass,m.dark,.648,.755,1.073,.694,.326,.043);
  const cap=group(glass,'ControlRoof',0,.703,0);
  shell(cap,m.team,[[0,oct(1.181,.784,.338)],[.099,oct(1.181,.784,.338)],
    [.278,oct(1.053,.657,.317)]]);
  block(cap,m.ivory,.268,.444,.928,.514,.211,.058);
  block(cap,m.ivory,.399,.57,.498,.405,.104,.047,-.238,0);
  block(cap,m.navy,.55,.718,.298,.275,.052,.04,-.233,.012);
  for(const v of [-.082,.099]) box(cap,m.dark,.396,.013,.076,-.233,.72,v);
  const mast=group(cap,'BeaconMast',.606,.443,.008);
  cylinder(mast,m.navy,.124,.136,.287,0,.135,0,10);
  cylinder(mast,m.dark,.049,.061,.633,0,.59,0,10);
  cylinder(mast,m.gold,.08,.08,.212,0,.964,0,10);
  const tip=cylinder(mast,m.light,.063,.079,.036,0,1.077,0,10,'MastFlash');

  for (const [part,batch] of plates) {
    for (const [material,vertices] of batch) {
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,material);
      mesh.name=part.name+'_'+material.name;
      mesh.castShadow=mesh.receiveShadow=true;
      part.add(mesh);
    }
  }

  function update(t,build=1,motion=1) {
    const lift=step(build,.105,.387);
    const fold=step(build,.328,.697);
    const activation=step(build,.875,1)*motion;
    const phase=TAU*t/6;
    chassis.scale.y=.053+.947*lift;
    deck.position.y=.187+(DECK-.187)*lift;
    deck.scale.y=.064+.936*lift;
    for(let i=0;i<jacks.length;i++) {
      const {leg,insert}=jacks[i];
      leg.position.z=2.21+.561*step(build,.024,.218);
      leg.scale.y=.116+.884*step(build,.126,.351);
      insert.scale.y=.037+.963*step(build,.41,.658);
    }
    for(const {pivot,s} of wings) pivot.rotation.z=s*Math.PI*(1-fold);
    cab.scale.y=.008+.992*step(build,.593,.78);
    glass.scale.y=.008+.992*step(build,.726,.90);
    mast.scale.y=.019+.981*step(build,.862,1);
    tip.scale.y=1+1.45*activation*Math.pow(Math.max(0,Math.sin(phase*6)),4);
    for(const [i,{post,rotor,flash}] of lights.entries()) {
      const signal=step(build,.714+i*.047,.875+i*.047);
      const pulse=.5+.5*Math.cos(phase*4-i*TAU/3);
      post.scale.y=.016+.984*signal;
      rotor.rotation.y=.38*activation*Math.sin(phase*2-i*TAU/3);
      flash.scale.y=.22+.78*(1-activation+activation*pulse*pulse);
    }
  }
  update(0,1,1);
  return {root,update};
}
