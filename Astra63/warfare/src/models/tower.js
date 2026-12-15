// Cobalt observation tower. All four trusses span live endpoints on the lift.
import * as T from 'three';
import { group, box, cylinder } from '../kit.js';

const TAU = 2 * Math.PI;
const corners = [-1, 1];
const quarter = Math.PI/2;
const legHeight = 1.746;
const ease = T.MathUtils.smoothstep;

// Each level is a chamfered rectangular outline [height, width, depth, bevel, x, z].
// Matching corners between levels produce sharp continuous, sloping armored faces.
function plate(parent, material, name, ...levels) {
  const rings=levels.map(([y,w,d,c,x=0,z=0])=>{
    const l=x-w*.5, r=x+w*.5, b=z-d*.5, f=z+d*.5;
    return [[l+c,y,f],[r-c,y,f],[r,y,f-c],[r,y,b+c],
            [r-c,y,b],[l+c,y,b],[l,y,b+c],[l,y,f-c]];
  });
  const xyz=[];
  for(let i=1;i<7;i++){
    xyz.push(...rings[0][0],...rings[0][i+1],...rings[0][i],
             ...rings.at(-1)[0],...rings.at(-1)[i],...rings.at(-1)[i+1]);
  }
  for(let i=1;i<rings.length;i++){
    const a=rings[i-1], b=rings[i];
    for(let j=0;j<8;j++){
      const k=(j+1)%8;
      xyz.push(...a[j],...a[k],...b[k],...a[j],...b[k],...b[j]);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,material);
  mesh.name=name;
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}

function foundation(root,m) {
  const base = group(root,'ServiceDeck');
  plate(base,m.navy,'LowerSill',
    [0,2.976,2.945,.29],[.446,2.948,2.916,.256],[.517,2.794,2.762,.207]);
  plate(base,m.dark,'InnerFloor',[.513,2.596,2.594,.283],[.547,2.532,2.522,.251]);
  const pads=[];
  for(const x of corners) for(const z of corners){
    const shoe=group(base,'Outrigger'+pads.length);
    plate(shoe,m.navy,'Boot',
      [0,.958,.954,.068],[.381,.914,.904,.07],[.508,.782,.781,.057]);
    plate(shoe,m.ivory,'Ankle',
      [.503,.776,.777,.049],[.707,.776,.777,.05],[.835,.658,.655,.051]);
    pads.push({shoe,x,z});
  }
  for(const s of corners){
    const trim=group(base,s===1?'FrontSkirt':'RearSkirt');
    trim.rotation.y=s===1?0:Math.PI;
    box(trim,m.dark,.932,.257,.092,0,.235,1.453,.036);
    box(trim,m.amber,.824,.203,.039,0,.235,1.502,.018);
    box(trim,m.glass,.775,.141,.022,0,.235,1.524,.011);
    box(trim,m.dark,.048,.182,.524,1.479,.223,.011,.016);
    box(trim,m.navy,.05,.136,.451,1.49,.225,.011,.018);
  }
  return {base,pads};
}

function hoist(root,m) {
  const columns=group(root,'TelescopingFrame');
  plate(columns,m.dark,'CentralElevator',
    [-.288,1.265,1.268,.272],[legHeight,1.263,1.265,.26]);
  plate(columns,m.rubber,'UpperSocket',
    [1.411,1.591,1.594,.153],[1.481,1.751,1.761,.18],[legHeight,1.751,1.761,.176]);
  const truss=group(root,'CollapsingBraces');
  const members=[];
  for(let i=0;i<4;i++){
    const bracket=group(columns,'Pylon'+i);
    bracket.rotation.y=i*quarter;
    plate(bracket,m.ivory,'Strut',
      [-.015,.618,.618,.055,1.261,1.261],
      [legHeight,.438,.438,.041,.921,.921]);
    // Two chamfered light slots on each pylon, parallel to its raked faces.
    for(let j=0;j<2;j++){
      const slot=group(bracket,j?'OutboardLight':'InboardLight',1.182,.407,1.468);
      slot.rotation.x=-.24;
      slot.rotation.z=.185;
      if(j) {
        slot.position.set(1.468,.407,1.182);
        slot.rotation.set(-.24,quarter,-.185,'YXZ');
      }
      box(slot,m.navy,.222,.654,.069,0,0,0,.019);
      box(slot,m.amber,.155,.576,.034,0,0,.037,.012);
      box(slot,m.glass,.111,.531,.021,0,0,.057,.01);
    }
    const braces=group(truss,'Scissor'+i);
    braces.rotation.y=i*quarter;
    box(braces,m.navy,2.104,.235,.186,0,.362,1.035,.014,'CrossTie');
    for(const s of corners){
      const rail=box(braces,m.navy,.211,1,.139,0,0,0,.012,s===1?'RisingBeam':'FallingBeam');
      members.push({rail,s});
    }
  }
  return {columns,truss,members};
}

function balcony(root,m) {
  const ledge=group(root,'ObservationDeck');
  plate(ledge,m.navy,'Underside',
    [-.045,2.216,2.216,.393],[.122,2.507,2.507,.469]);
  plate(ledge,m.ivory,'Lintel',
    [.091,2.638,2.638,.413],[.16,2.718,2.718,.439],
    [.457,2.718,2.718,.439],[.532,2.567,2.567,.389]);
  for(let i=0;i<4;i++){
    const corner=group(ledge,'Corner'+i);
    corner.rotation.y=Math.PI/4+i*quarter;
    plate(corner,m.ivory,'LampSkirt',
      [-.018,.665,.364,.052,0,1.478],[.057,.768,.458,.053,0,1.472],
      [.469,.768,.46,.053,0,1.475],[.531,.662,.391,.057,0,1.446]);
    box(corner,m.sand,.497,.302,.051,0,.248,1.703,.021);
    box(corner,m.dark,.437,.265,.046,0,.248,1.715,.014);
    box(corner,m.glass,.352,.204,.029,0,.248,1.744,.012);
  }
  for(const s of corners){
    const recess=group(ledge,s===1?'EastVent':'WestVent');
    recess.rotation.y=s*quarter;
    box(recess,m.navy,.901,.263,.062,0,.288,1.354,.019);
    box(recess,m.steel,.479,.074,.048,-.146,.249,1.366,.009);
    box(recess,m.glass,.213,.156,.028,.281,.287,1.387,.012);
  }
  return ledge;
}

function cabin(root,m) {
  const gallery=group(root,'PanoramicGallery');
  plate(gallery,m.navy,'BottomGasket',
    [-.012,2.431,2.431,.54],[.193,2.431,2.431,.54],[.23,2.382,2.382,.529]);
  plate(gallery,m.amber,'AmberFrame',
    [.222,2.241,2.241,.472],[.924,2.539,2.539,.536]);
  plate(gallery,m.glass,'Glazing',
    [.266,2.275,2.275,.48],[.894,2.557,2.557,.531]);
  // The corners splay outwards, so the metal mullions follow the same slope.
  for(let i=0;i<4;i++){
    const side=group(gallery,'Mullions'+i);
    side.rotation.y=i*quarter;
    plate(side,m.oreLight,'Reflection',
      [.269,.309,.008,.003,-.262,1.141],[.891,.309,.008,.003,.243,1.281]);
    for(const s of corners){
      plate(side,m.navy,'Post',
        [.215,.096,.106,.017,s*.641,1.119],[.933,.096,.106,.017,s*.759,1.289]);
    }
  }
  plate(gallery,m.dark,'UpperGasket',
    [.91,2.619,2.619,.573],[.975,2.644,2.644,.581]);
  return gallery;
}

function roof(root,m) {
  const cap=group(root,'Roof');
  plate(cap,m.team,'RoofShield',
    [0,2.797,2.797,.638],[.177,2.797,2.797,.638],
    [.471,2.134,2.134,.503],[.528,1.772,1.772,.394]);
  // Thick flat white slash decals sit just above the shoulder chamfer.
  for(const shape of [0,Math.PI]){
    const face=group(cap,shape?'RearMark':'FrontMark');
    face.rotation.y=shape;
    for(const sign of corners){
      const x=sign*.185;
      plate(face,m.white,'Slash',
        [.205,.233,.013,.004,x-.051,1.375],[.457,.233,.013,.004,x+.051,1.091]);
    }
  }
  plate(cap,m.ivory,'TurretSocket',
    [.509,1.458,1.25,.259],[.698,1.331,1.146,.243],[.753,1.207,1.042,.208]);
  const antennae=[];
  for(const s of corners){
    const socket=group(cap,s===1?'RightAerial':'LeftAerial');
    plate(socket,m.ivory,'Holder',
      [-.039,.465,.527,.096],[.031,.547,.582,.119],[.265,.547,.582,.12],
      [.312,.49,.525,.104]);
    cylinder(socket,m.navy,.172,.18,.319,0,.464,0,12);
    const aerial=group(socket,'TelescopingRod',0,.609,0);
    cylinder(aerial,m.navy,.083,.089,.949,0,.474,0,10);
    cylinder(aerial,m.gold,.093,.096,.329,0,1.109,0,10);
    cylinder(aerial,m.glass,.076,.093,.023,0,1.281,0,10);
    antennae.push({socket,aerial,s});
  }
  return {cap,antennae};
}

function projectors(root,m) {
  const head=group(root,'LightPlatform');
  plate(head,m.navy,'RotatingCollar',
    [-.035,.877,.91,.145],[.136,.836,.847,.139],[.167,.765,.781,.139]);
  const swivel=group(head,'Pan',0,.166,0);
  plate(swivel,m.dark,'LiftPedestal',
    [0,.564,.624,.132],[.308,.575,.611,.134],[.511,.481,.457,.094]);
  const cradle=group(swivel,'Tilt',0,.463,0);
  cylinder(cradle,m.navy,.183,.183,1.481,0,0,0,12).rotation.z=quarter;
  const lamps=[];
  for(const side of corners) {
    const lamp=group(cradle,side===1?'RightProjector':'LeftProjector');
    lamp.rotation.x=quarter;
    plate(lamp,m.ivory,'LampBody',
      [-.425,.582,.591,.133],[-.329,.709,.715,.146],[.254,.709,.715,.146]);
    plate(lamp,m.navy,'Visor',
      [.049,.753,.761,.156],[.405,.753,.761,.156],[.459,.689,.704,.143]);
    plate(lamp,m.dark,'Recess',
      [.448,.578,.582,.125],[.475,.578,.582,.125]);
    plate(lamp,m.amber,'LensRing',
      [.47,.49,.499,.114],[.499,.49,.499,.114]);
    plate(lamp,m.glass,'Lens',
      [.495,.433,.439,.102],[.547,.378,.388,.086]);
    plate(lamp,m.light,'LensCore',
      [.544,.342,.349,.078],[.556,.318,.322,.077]);
    plate(lamp,m.navy,'Backplate',
      [-.449,.433,.449,.094],[-.417,.474,.484,.1]);
    lamps.push({lamp,side});
  }
  return {head,swivel,cradle,lamps};
}

export default function create(m){
  const root=new T.Group();
  root.name='Tower';
  const {base,pads}=foundation(root,m);
  const {columns,truss,members}=hoist(root,m);
  const ledge=balcony(root,m);
  const gallery=cabin(root,m);
  const {cap,antennae}=roof(root,m);
  const {head,swivel,cradle,lamps}=projectors(root,m);
  function update(t,build=1,motion=1) {
    const deploy=(a,b)=>.002+.998*ease(build,a,b);
    const spread=ease(build,0,.171);
    base.scale.y=.148+.852*ease(build,.033,.214);
    for(const {shoe,x,z} of pads) {
      const offset=1.018+.243*spread;
      shoe.position.set(x*offset,0,z*offset);
    }
    const travel=deploy(.198,.633);
    const clearDeck=ease(build,.174,.287);
    columns.position.y=truss.position.y=(.356+.471*clearDeck)*base.scale.y;
    columns.scale.x=columns.scale.z=.784+.216*spread;
    columns.scale.y=travel;
    // Each X is a real pair of rotating rectangular spars. The chords stay
    // anchored to the tapered feet while the upper sockets move with the cabin.
    truss.scale.y=.014+.986*ease(build,.248,.46);
    for(const {rail,s} of members) {
      const y0=.387, y1=legHeight*travel/truss.scale.y;
      const dx=-1.86*s, dy=y1-y0, dz=-.24;
      rail.position.set(s*.078,(y1+y0)*.5,1.00+s*.079);
      rail.scale.y=Math.hypot(dx,dy,dz);
      rail.rotation.set(Math.atan2(dz,dy),0,-Math.atan2(dx,Math.hypot(dy,dz)),'XYZ');
    }
    ledge.position.y=columns.position.y+legHeight*travel;
    ledge.scale.y=deploy(.169,.373);
    gallery.position.y=ledge.position.y+.527*ledge.scale.y;
    gallery.scale.y=deploy(.448,.761);
    cap.position.y=gallery.position.y+.967*gallery.scale.y-.173*ledge.scale.y*(1-ease(build,.317,.461));
    cap.scale.y=deploy(.335,.53);
    const extend=ease(build,.608,.79);
    for(const {socket,aerial,s} of antennae) {
      socket.position.set(s*(.941+.528*extend),-.314*(1-extend),-.599);
      aerial.scale.y=deploy(.716,.93);
    }
    const track=ease(build,.751,.963);
    head.position.y=cap.position.y-.069*ledge.scale.y*(1-ease(build,.379,.522))+
      (.134+.604*ease(build,.658,.854))*cap.scale.y;
    head.scale.x=.684+.316*ease(build,.699,.829);
    head.scale.y=deploy(.706,.885);
    for(const {lamp,side} of lamps) lamp.position.x=side*(.373+.112*track);
    const phase=t*TAU/6;
    const online=motion*ease(build,.897,1);
    swivel.rotation.y=.907*Math.sin(phase)*online;
    cradle.rotation.x=-quarter*(1-track)+.069*track+.139*Math.sin(phase*2)*online;
  }
  update(0,1,1);
  return {root,update};
}
