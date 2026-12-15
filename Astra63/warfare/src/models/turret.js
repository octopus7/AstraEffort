// Compact cobalt light projector. Six sliding buttresses support the stepped lens platform.
import * as T from 'three';
import { group, box, cylinder } from '../kit.js';

const TAU = Math.PI*2;
const smooth = T.MathUtils.smoothstep;

// Loft chamfered sections perpendicular to local Y. All normals are faceted.
function loft(parent,mat,label,rings,caps=true){
  const n=rings[0].length, pos=[];
  for(let k=0;k<rings.length-1;k++){
    const a=rings[k],b=rings[k+1];
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      pos.push(...a[i],...a[j],...b[j],...a[i],...b[j],...b[i]);
    }
  }
  const bottom=rings[0],top=rings.at(-1);
  for(let i=1;caps && i<n-1;i++){
    pos.push(...bottom[0],...bottom[i+1],...bottom[i],...top[0],...top[i],...top[i+1]);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,mat);
  mesh.name=label;
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}

function circles(n,rows){
  return rows.map(([y,r])=>Array.from({length:n},(_,i)=>{
    const a=(i+.5)*TAU/n;
    return [r*Math.sin(a),y,r*Math.cos(a)];
  }));
}

function ring(parent,mat,label,n,...rows){
  return loft(parent,mat,label,circles(n,rows));
}

function block(parent,mat,label,...rows){
  return loft(parent,mat,label,rows.map(([y,w,d,c,z=0,x=0])=>{
    const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2;
    return [[l+c,y,f],[r-c,y,f],[r,y,f-c],[r,y,b+c],
            [r-c,y,b],[l+c,y,b],[l,y,b+c],[l,y,f-c]];
  }));
}

function platform(root,m){
  const foot=group(root,'CircularBase');
  ring(foot,m.navy,'Plinth',24,[0,1.365],[.213,1.345],[.279,1.286]);
  const shell=group(root,'Housing');
  ring(shell,m.ivory,'LowerShell',24,[0,1.278],[.218,1.228],[.302,1.132]);
  const belt=group(root,'TelescopingBelt');
  ring(belt,m.team,'TeamCollar',24,[0,1.083],[.158,1.069],[.214,1.007]);
  const deck=group(root,'Turntable');
  ring(deck,m.ivory,'GlideRing',20,[0,.928],[.142,.928],[.224,.791]);
  ring(deck,m.navy,'RotaryBearing',16,[.213,.718],[.327,.673],[.414,.579]);

  const supports=[];
  for(let i=0;i<6;i++){
    const direction=i*TAU/6;
    const pad=group(foot,'RadialSlide'+i);
    pad.rotation.y=direction;
    block(pad,m.navy,'Shoe',
      [0,.527,.549,.052],[.233,.503,.52,.049],[.314,.424,.438,.044]);
    const jaw=group(root,'Pylon'+i);
    jaw.rotation.y=direction;
    block(jaw,m.ivory,'Buttress',
      [0,.408,.471,.039,1.21],[.428,.331,.436,.024,1.002],
      [.495,.323,.39,.024,.961]);
    box(jaw,m.sand,.146,.036,.038,0,.427,1.207,.009).rotation.x=-.427;
    supports.push({pad,jaw,direction});

    // Small trapezoidal amber insets at the centre of each open bay.
    const slot=group(shell,'Inset'+i);
    slot.rotation.y=direction+TAU/12;
    block(slot,m.navy,'Gasket',
      [.008,.477,.088,.013,1.245],[.169,.414,.088,.013,1.206]);
    block(slot,m.amber,'Trim',
      [.037,.382,.024,.007,1.277],[.139,.347,.025,.007,1.252]);
    block(slot,m.glass,'Panel',
      [.048,.343,.019,.006,1.286],[.123,.321,.018,.006,1.268]);
  }
  return {foot,shell,belt,deck,supports};
}

function opticalHead(parent,m){
  const lamp=group(parent,'LightHousing');
  block(lamp,m.team,'BlueShell',
    [-.458,.817,1.338,.133,-.162],[-.269,1.214,1.647,.159,-.172],
    [.272,1.214,1.647,.159,-.172],[.468,.873,1.401,.209,-.183]);
  const crown=group(lamp,'RisingCap',0,.431,-.352);
  block(crown,m.ivory,'CapTrim',
    [0,1.086,.897,.211],[.111,.981,.831,.202],[.164,.851,.798,.189]);
  ring(crown,m.navy,'CapButton',8,[.161,.322],[.218,.311],[.248,.264]);
  box(lamp,m.navy,.211,.087,.424,0,.469,.303,.031);

  const flanges=[];
  for(const s of [-1,1]){
    const cheek=group(lamp,s===1?'RightFlange':'LeftFlange');
    block(cheek,m.ivory,'Guide',
      [-.416,.234,.581,.047,.406,s*.511],[-.315,.237,.614,.034,.419,s*.558],
      [-.055,.215,.362,.043,.432,s*.551],[-.023,.17,.308,.04,.433,s*.53]);
    flanges.push({cheek,s});
    // A pair of raised ceramic slashes on each side of the light housing.
    for(const side of [-1,1]){
      const z=-.435+s*side*.126;
      block(lamp,m.white,'Insignia',
        [-.154,.014,.161,.003,z+s*.102,s*.609],[.196,.014,.161,.003,z-s*.102,s*.609]);
    }
  }
  box(lamp,m.teamDark,.866,.488,.105,0,.001,-.978,.041);
  box(lamp,m.navy,.746,.378,.118,0,.003,-.995,.048);
  for(const y of [-.092,.014,.121]) {
    box(lamp,m.dark,.567,.059,.043,0,y,-1.049,.015);
  }
  box(lamp,m.gold,.371,.045,.061,0,-.213,-1.024,.012);

  // The outer shroud is clipped at the sides to show the darker lower casing.
  const sleeve=group(lamp,'OpticalSleeve',0,.008,.514);
  sleeve.rotation.x=Math.PI/2;
  ring(sleeve,m.navy,'Socket',12,[0,.446],[.158,.446],[.207,.402]);
  ring(sleeve,m.dark,'RubberSeal',12,[.201,.387],[.272,.383]);
  const carrier=group(sleeve,'LensCarrier',0,.231,0);
  ring(carrier,m.navy,'Recess',14,[0,.335],[.462,.351]);
  const arc=([y,r])=>Array.from({length:9},(_,i)=>{
    const a=Math.PI+(i/8-.5)*(Math.PI+.25);
    return [r*Math.sin(a),y,r*Math.cos(a)];
  });
  loft(carrier,m.ivory,'Hood',[[.018,.348],[.059,.366],[.452,.376]].map(arc));

  const lens=group(carrier,'ProjectorLens');
  ring(lens,m.ivory,'SleeveLip',20,[0,.363],[.031,.387],[.243,.387],[.284,.351]);
  // The lens is set behind its aperture. The last two rings face inwards,
  // leaving a visible dark lip along the upper edge as the light sweeps by.
  loft(lens,m.navy,'LensRim',circles(20,[
    [.268,.34],[.391,.329],[.411,.313],[.411,.269],[.327,.247],[.276,.244]
  ]),false);
  ring(lens,m.amber,'AmberInset',20,[.279,.259],[.329,.249]);
  ring(lens,m.glass,'GoldenGlass',20,[.328,.219],[.345,.199],[.361,.142]);
  const pulse=group(lens,'Halo',0,.358,0);
  ring(pulse,m.oreLight,'HaloRing',20,[0,.151],[.011,.123]);
  ring(pulse,m.light,'LightCore',16,[.01,.085],[.021,.069]);
  return {lamp,crown,flanges,carrier,lens,pulse};
}

export default function create(m){
  const root=new T.Group();
  root.name='Turret';
  const {foot,shell,belt,deck,supports}=platform(root,m);
  const pan=group(root,'Azimuth');
  const stand=group(pan,'Lift');
  ring(stand,m.dark,'RotatingStem',12,[-.039,.443],[.149,.442],[.216,.481]);
  block(stand,m.navy,'Hinge',
    [.149,.724,1.015,.126,-.041],[.238,.964,1.184,.122,-.056],
    [.364,.975,1.158,.119,-.084]);
  cylinder(stand,m.dark,.186,.186,.916,0,.358,-.113,12).rotation.z=Math.PI/2;
  const pitch=group(pan,'Pitch');
  const {lamp,crown,flanges,carrier,lens,pulse}=opticalHead(pitch,m);

  function update(t,build=1,motion=1){
    const deploy=(a,b)=>.002+.998*smooth(build,a,b);
    foot.scale.y=.374+.626*smooth(build,0,.177);
    const slide=smooth(build,.034,.247);
    shell.position.y=.263*foot.scale.y;
    shell.scale.y=deploy(.121,.386);
    belt.position.y=shell.position.y+.293*shell.scale.y;
    belt.scale.y=deploy(.226,.448);
    deck.position.y=belt.position.y+.204*belt.scale.y;
    deck.scale.y=deploy(.331,.523);
    for(const {pad,jaw,direction} of supports){
      const reach=1.058+.253*slide;
      pad.position.set(Math.sin(direction)*reach,0,Math.cos(direction)*reach);
      jaw.position.y=.297*foot.scale.y;
      jaw.scale.y=deploy(.174,.448);
      const tucked=-.281*(1-slide);
      jaw.position.x=Math.sin(direction)*tucked;
      jaw.position.z=Math.cos(direction)*tucked;
    }

    const online=motion*smooth(build,.905,1);
    const phase=t*TAU/6;
    pan.position.y=deck.position.y+.404*deck.scale.y-.067*(1-smooth(build,.44,.621));
    pan.rotation.y=-1.704+1.232*smooth(build,.449,.882)+.819*Math.sin(phase)*online;
    stand.scale.y=deploy(.433,.632);
    pitch.position.y=.712*stand.scale.y;
    pitch.rotation.x=-.048*smooth(build,.736,.928)-.096*Math.sin(2*phase)*online;
    lamp.scale.y=deploy(.521,.741);
    lamp.scale.x=.622+.378*smooth(build,.462,.713);
    lamp.scale.z=.444+.556*smooth(build,.526,.764);
    for(const {cheek,s} of flanges)cheek.position.x=-s*.251*(1-smooth(build,.664,.835));
    crown.scale.y=deploy(.696,.856);
    carrier.scale.y=deploy(.713,.886);
    lens.position.y=.429*smooth(build,.749,.934);
    pulse.scale.x=pulse.scale.z=.91+.124*Math.sin(phase*3)*online;
  }
  update(0,1,1);
  return {root,update};
}
