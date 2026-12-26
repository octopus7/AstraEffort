import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.46, .30, 1];
const spread = 20 * Math.PI / 180;
const folded = Math.PI / 2;

export function setState(root, active) {
  const angle = active ? folded : spread;
  root.getObjectByName('Left folding wing').rotation.y = -angle;
  root.getObjectByName('Right folding wing').rotation.y = angle;
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Rolling observation shield';
  const sides = [-1, 1];
  const halfPi = Math.PI / 2;
  const mat = (name, color, metalness = .35, roughness = .59) =>
    new T.MeshStandardMaterial({ name, color, metalness, roughness });
  const green = mat('Ranger green powder coat', 0x58664e);
  const field = mat('Sage armour panels', 0x758267);
  const shade = mat('Deep green enamel', 0x3b493d);
  const edge = mat('Worn armour edges', 0x919a80, .52);
  const metal = mat('Gunmetal', 0x354348, .69, .47);
  const black = mat('Blackened steel', 0x20292f, .55);
  const rubber = mat('Graphite rubber', 0x191d21, .03, .84);
  const tread = mat('Worn tyre blocks', 0x303537, .07, .74);
  const steel = mat('Brushed fasteners', 0x95a3a5, .76, .38);
  const brass = mat('Hinge bushings', 0xb39765, .72, .41);
  const yellow = mat('Marigold safety paint', 0xe7a236, .25);
  const cream = mat('Ivory markings', 0xe9e2be, .10, .69);
  const glass = mat('Tinted laminate', 0x224857, .44, .19);
  const sea = mat('Blue sky reflection', 0x408096, .39, .19);
  const skim = mat('Glancing reflection', 0x75b8c4, .41, .20);

  // All parts attached to one rigid assembly share buffers by finish.
  function assembly(name, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.name = name;
    g.position.set(x, y, z);
    root.add(g);
    return g;
  }
  function finish(g) {
    const batches = new Map();
    for (const part of g.children) {
      part.updateMatrix();
      const geom = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry;
      geom.applyMatrix4(part.matrix);
      if (!batches.has(part.material)) batches.set(part.material, []);
      batches.get(part.material).push(geom);
    }
    g.clear();
    for (const [material, bits] of batches) {
      const geo = mergeGeometries(bits, false);
      const part = new T.Mesh(geo, material);
      part.name = g.name + ' | ' + material.name;
      g.add(part);
    }
  }
  function part(g, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) {
    const p = new T.Mesh(geo, m);
    p.position.set(x, y, z);
    p.rotation.set(rx, ry, rz);
    g.add(p);
    return p;
  }
  function block(g, m, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    return part(g, new T.BoxGeometry(w,h,d), m, x,y,z,rx,ry,rz);
  }
  function pin(g, m, x,y,z, r,h, axis = 'y', n = 12, r2 = r) {
    const geo = new T.CylinderGeometry(r2,r,h,n);
    return part(g,geo,m,x,y,z,axis === 'z' ? halfPi : 0,0,axis === 'x' ? -halfPi : 0);
  }
  function rect(x, y, w, h, c) {
    const l = x - w/2, r = x + w/2, b = y - h/2, t = y + h/2;
    return [[l+c,b],[r-c,b],[r,b+c],[r,t-c],[r-c,t],[l+c,t],[l,t-c],[l,b+c]];
  }
  function plate(g,m,poly,z,d,b=0,opening=null) {
    const draw = pts => pts.map(([x,y]) => new T.Vector2(x,y));
    const shape = new T.Shape(draw(poly));
    if (opening) shape.holes.push(new T.Path(draw(opening)));
    const geo = new T.ExtrudeGeometry(shape, {
      depth:d-2*b, steps:1, bevelEnabled:b>0, bevelSegments:1, bevelSize:b, bevelThickness:b
    });
    return part(g,geo,m,0,0,z-d/2+b);
  }
  function panel(g,m,x,y,z,w,h,d,c,b=0) {
    return plate(g,m,rect(x,y,w,h,c),z,d,b);
  }
  // Side-mounted plates are sketched looking down the trolley axle.
  function cheek(g,m,x,poly,d,b=.003) {
    const p=plate(g,m,poly.map(([z,y])=>[-z,y]),0,d,b);
    p.geometry.translate(0,0,p.position.z);
    p.rotation.y=halfPi;
    p.position.set(x,0,0);
  }
  function stud(g,x,y,z,s=1,r=.014) {
    pin(g,black,x,y,z+s*.001,r*1.27,.005,'z',10);
    pin(g,steel,x,y,z+s*.005,r*.88,.008,'z',6);
  }

  const trolley = assembly('Undercarriage and kick guard');
  const runners = [[-.382,.272],[.382,.272],[.401,.291],[.401,.321],[.35,.357],
    [.19,.357],[.142,.388],[-.142,.388],[-.19,.357],[-.35,.357],[-.401,.321],[-.401,.291]];
  for (const s of sides) {
    const x = s*.398;
    cheek(trolley,metal,x,runners.map(([z,y])=>[z,y+.032]),.137,.008);
    for (const t of sides) {
      panel(trolley,black,x,.341,t*.410,.138,.05,.009,.011,.002);
      panel(trolley,t>0?yellow:cream,x,.341,t*.415,.087,.019,.003,.004);
      pin(trolley,black,x,.30,t*.294,.063,.022);
      pin(trolley,steel,x,.282,t*.294,.047,.017);
    }
    cheek(trolley,shade,x,[[-.306,.354],[-.215,.354],[.057,.684],[.057,.824],[.007,.824]],.071,.005);
    cheek(trolley,green,x,[[-.277,.361],[-.238,.361],[.036,.703],[.036,.782]],.079);
    for (const [z,y] of [[-.206,.442],[.02,.743]]) {
      pin(trolley,steel,x+s*.04,y,z,.016,.01,'x',6);
    }
    panel(trolley,metal,x,.736,.045,.111,.192,.03,.02,.004);
  }
  block(trolley,black,0,.314,-.059,.795,.092,.101);
  plate(trolley,black,[[-.318,.353],[.318,.353],[.318,.229],[.255,.156],[-.255,.156],[-.318,.229]],.111,.066,.005);
  panel(trolley,metal,0,.22,.148,.517,.086,.014,.032,.004);
  for(const x of [-.21,-.105,0,.105,.21]) {
    panel(trolley,black,x,.22,.156,.077,.02,.005,.009);
  }
  finish(trolley);

  for (const s of sides) for (const t of sides) {
    const wheel = assembly((t>0?'Front ':'Rear ')+(s>0?'right':'left')+' wheel',s*.398,0,t*.294);
    const profile = [[.057,-.053],[.095,-.053],[.114,-.045],[.121,-.033],[.121,.033],
      [.114,.045],[.095,.053],[.057,.053],[.057,-.053]].map(([r,x]) => new T.Vector2(r,x));
    part(wheel,new T.LatheGeometry(profile,16),rubber,0,.13,0,0,0,-halfPi);
    for (let i=0;i<16;i++) {
      const a=i*Math.PI/8;
      block(wheel,tread,0,.13+.124*Math.cos(a),.124*Math.sin(a),.088,.012,.031,a);
    }
    pin(wheel,metal,0,.13,0,.069,.113,'x',16);
    for (const k of sides) {
      pin(wheel,steel,k*.057,.13,0,.053,.009,'x',16);
      pin(wheel,black,k*.062,.13,0,.041,.01,'x');
      cheek(wheel,metal,k*.071,[[-.069,.281],[.069,.281],[.056,.213],[.033,.109],
        [.017,.096],[-.017,.096],[-.033,.109],[-.056,.213]],.016);
      pin(wheel,brass,k*.08,.13,0,.025,.009,'x');
      pin(wheel,steel,k*.087,.13,0,.018,.01,'x',6);
    }
    block(wheel,metal,0,.274,0,.143,.017,.108);
    if(t<0){
      for(const k of sides) cheek(wheel,black,k*.084,[[-.042,.222],[-.027,.203],[-.124,.154],[-.135,.172]],.012);
      block(wheel,yellow,0,.166,-.137,.184,.017,.055,-.27);
      for(const z of [-.151,-.135,-.119]) block(wheel,black,0,.176+(z+.137)*.27,z,.143,.007,.006,-.27);
    }
    finish(wheel);
  }

  const body = assembly('Main ballistic plate');
  const windowY = 1.586;
  const opening = rect(0,windowY,.704,.245,.038);
  const hull = [[-.504,.284],[.504,.284],[.552,.347],[.552,1.84],[.392,2.007],
    [-.392,2.007],[-.552,1.84],[-.552,.347]];
  plate(body,shade,hull,.099,.105,.011,opening);
  const face = [[-.412,.355],[.412,.355],[.483,.423],[.483,1.803],[.349,1.94],
    [-.349,1.94],[-.483,1.803],[-.483,.423]];
  plate(body,green,face,.159,.029,.007,opening);
  const lower = [[-.32,.432],[.32,.432],[.415,.531],[.415,1.18],[.347,1.253],
    [-.347,1.253],[-.415,1.18],[-.415,.531]];
  plate(body,shade,lower,.178,.016,.004);
  const apron = [[-.304,.451],[.304,.451],[.397,.539],[.397,1.166],[.337,1.234],
    [-.337,1.234],[-.397,1.166],[-.397,.539]];
  plate(body,field,apron,.19,.026,.007);
  for(const s of sides) {
    const mirror = pts => pts.map(([x,y])=>[x*s,y]);
    // Pressed stiffeners, identification marks and individual paint chips.
    plate(body,green,mirror([[.293,.606],[.328,.567],[.353,.59],[.353,1.102],[.326,1.127],[.293,1.087]]),.207,.016,.005);
    plate(body,cream,mirror([[.015,.925],[.222,.801],[.222,.883],[.015,1.007]]),.2036,.002);
    plate(body,cream,mirror([[.015,.883],[.222,.759],[.222,.775],[.015,.9]]),.2038,.002);
    for(const y of [.501,1.184]) stud(body,.292*s,y,.203,1,.012);
    for(const y of [.402,1.285,1.807]) stud(body,.43*s,y,.174);
    panel(body,metal,s*.511,.815,.156,.044,.344,.024,.012,.004);
    panel(body,metal,s*.511,1.402,.156,.044,.312,.024,.012,.004);
    plate(body,metal,mirror([[.362,1.965],[.511,1.808],[.555,1.829],[.398,2.003]]),.099,.135,.006);
    plate(body,yellow,mirror([[.392,1.954],[.492,1.849],[.515,1.86],[.415,1.967]]),.168,.004);
    plate(body,metal,mirror([[.287,.266],[.49,.266],[.553,.341],[.553,.405],[.492,.405],[.444,.357],[.287,.357]]),.176,.056,.006);
    stud(body,s*.515,.367,.204);
  }
  panel(body,metal,0,1.997,.099,.66,.028,.134,.009,.005);
  panel(body,shade,0,1.883,.177,.435,.056,.017,.024,.004);
  for(const x of [-.075,0,.075]) panel(body,edge,x,1.883,.186,.06,.017,.003,.004);
  panel(body,metal,0,.359,.191,.626,.049,.028,.018,.004);
  for(const x of [-.263,.263]) stud(body,x,.359,.205,1,.012);
  panel(body,shade,0,.548,.205,.33,.047,.013,.016,.003);
  panel(body,yellow,0,.548,.212,.185,.016,.003,.004);
  plate(body,edge,[[-.227,.637],[-.13,.681],[-.153,.666]],.204,.0017);
  plate(body,edge,[[-.211,.63],[-.164,.652],[-.178,.641]],.204,.0016);
  plate(body,green,[[.112,.911],[.132,.93],[.123,.916]],.205,.0015);
  plate(body,green,[[.19,.827],[.232,.811],[.212,.814]],.205,.0016);
  finish(body);

  const port=assembly('Recessed laminated viewport');
  function rim(m,z,d,w,h,c,u,v,k,b) {
    plate(port,m,rect(0,windowY,w,h,c),z,d,b,rect(0,windowY,u,v,k));
  }
  rim(black,.188,.045,.86,.413,.072,.675,.227,.029,.006);
  rim(metal,.212,.043,.82,.372,.058,.656,.218,.027,.009);
  rim(rubber,.18,.085,.682,.244,.035,.615,.177,.023,.004);
  rim(black,.035,.035,.8,.338,.053,.65,.204,.028,.006);
  rim(metal,.016,.02,.762,.306,.051,.633,.19,.026,.005);
  panel(port,glass,0,windowY,.087,.69,.239,.13,.033,.003);
  for(const s of sides) {
    for(const x of [-.314,0,.314]) stud(port,x,windowY+s*.148,.233);
    stud(port,s*.372,windowY,.233);
    for(const x of [-.278,.278]) stud(port,x,windowY+s*.126,.006,-1,.011);
    const faceZ = s>0 ? .1528 : .0212;
    plate(port,sea,[[-.311,1.582],[-.077,1.568],[.316,1.623],[.316,1.677],[-.311,1.677]],faceZ,.001);
    plate(port,skim,[[-.248,1.494],[-.178,1.494],[-.035,1.678],[-.105,1.678]],faceZ+s*.0008,.0008);
    plate(port,skim,[[-.154,1.494],[-.14,1.494],[.003,1.678],[-.011,1.678]],faceZ+s*.0008,.0008);
  }
  finish(port);

  const rear=assembly('Push rails and padded backrest');
  panel(rear,shade,0,.928,.036,.591,.775,.032,.063,.008);
  for (let i=0; i<3; i++) {
    const y=.723+i*.202;
    panel(rear,black,0,y,.012,.504,.176,.037,.041,.012);
    panel(rear,tread,0,y,-.009,.445,.129,.027,.039,.01);
    for(const x of [-.137,-.069,0,.069,.137])
      panel(rear,rubber,x,y,-.023,.012,.086,.003,.005);
  }
  for(const s of sides) {
    const x=s*.368;
    for (const y of [.888,1.312]) {
      panel(rear,metal,x,y,.036,.124,.149,.035,.024,.005);
      for(const k of sides) stud(rear,x,y+k*.052,.0185,-1,.012);
      pin(rear,black,x,y,-.055,.028,.151,'z');
      pin(rear,metal,x,y,-.139,.036,.081);
    }
    pin(rear,metal,x,1.1,-.14,.023,.428);
    pin(rear,rubber,x,1.1,-.14,.032,.306);
    for (const t of sides) pin(rear,brass,x,1.1+t*.154,-.14,.034,.017);
    for(let i=-4;i<=4;i++) pin(rear,tread,x,1.1+i*.032,-.14,.0335,.009);
    for(const y of [.473,.623,1.649,1.812]) stud(rear,s*.49,y,.046,-1);
  }
  pin(rear,metal,0,1.312,-.139,.023,.738,'x');
  pin(rear,rubber,0,1.312,-.139,.031,.374,'x');
  for(const s of sides) pin(rear,yellow,s*.198,1.312,-.139,.032,.022,'x');
  finish(rear);

  const joints=assembly('Captured wing spindles');
  for (const s of sides) {
    const wing=assembly((s>0?'Right':'Left')+' folding wing',s*.582,0,.086);
    const shape=(m,points,z,d,b=0)=>plate(wing,m,points.map(([x,y])=>[s*x,y]),z,d,b);
    const leaf=[[.031,.424],[.086,.366],[.417,.366],[.506,.463],[.506,1.573],
      [.446,1.64],[.446,1.692],[.279,1.848],[.031,1.848]];
    shape(shade,leaf,.015,.071,.01);
    shape(green,[[.064,.467],[.126,.405],[.381,.405],[.468,.494],[.468,1.563],
      [.401,1.636],[.401,1.679],[.259,1.805],[.064,1.805]],.056,.024,.006);
    shape(field,[[.123,.524],[.159,.482],[.352,.482],[.416,.554],[.416,1.439],[.365,1.49],
      [.174,1.49],[.123,1.432]],.072,.023,.005);
    shape(green,[[.217,.58],[.286,.58],[.314,.62],[.314,1.334],[.281,1.385],[.217,1.385],
      [.19,1.334],[.19,.62]],.088,.021,.006);
    panel(wing,shade,s*.252,.984,.1,.047,.676,.007,.02,.002);
    for(const x of [.167,.366]) for(const y of [.544,1.425]) stud(wing,s*x,y,.0835,1,.011);
    for(const y of [.819,1.353]) {
      panel(wing,metal,s*.487,y,.021,.042,.425,.1,.014,.004);
      for(const k of sides) stud(wing,s*.487,y+k*.157,.071,1,.01);
    }
    shape(metal,[[.265,.359],[.419,.359],[.511,.454],[.511,.571],[.456,.571],[.456,.489],[.386,.424],[.265,.424]],.014,.101,.004);
    shape(metal,[[.3,1.837],[.456,1.695],[.456,1.635],[.4,1.636],[.266,1.777]],.014,.098,.004);
    shape(yellow,[[.112,1.554],[.348,1.554],[.396,1.612],[.159,1.612]],.069,.003);
    shape(cream,[[.123,1.637],[.273,1.637],[.324,1.686],[.173,1.686]],.069,.003);
    shape(green,[[.259,1.597],[.28,1.61],[.272,1.599]],.071,.0017);
    shape(edge,[[.34,1.252],[.391,1.302],[.369,1.275]],.084,.0015);
    for(const x of [.127,.372]) {
      panel(wing,green,s*x,1.054,-.033,.054,1.11,.036,.021,.004);
      for(const y of [.551,1.55]) stud(wing,s*x,y,-.051,-1,.012);
    }
    for(const y of [.873,1.173]) {
      panel(wing,metal,s*.372,y,-.052,.081,.087,.019,.012,.003);
      pin(wing,metal,s*.372,y,-.094,.017,.081,'z');
    }
    pin(wing,black,s*.372,1.023,-.131,.02,.338);
    pin(wing,tread,s*.372,1.023,-.131,.025,.22);
    for(const y of [.55,1.095,1.713]) {
      const x=s*.582;
      panel(joints,metal,s*.522,y,.143,.101,.142,.042,.014,.004);
      for(const k of sides) {
        stud(joints,s*.506,y+k*.038,.164,1,.011);
        pin(joints,metal,x,y+k*.076,.086,.043,.061);
        pin(joints,brass,x,y+k*.041,.086,.044,.01);
        pin(joints,steel,x,y+k*.11,.086,.028,.012,'y',8);
      }
      pin(wing,black,0,y,0,.044,.072);
      panel(wing,metal,s*.071,y,.036,.117,.067,.072,.009,.003);
      stud(wing,s*.088,y,.072,1,.011);
    }
    finish(wing);
  }
  finish(joints);
  setState(root,false);
  return root;
}
