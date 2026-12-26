import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A fictional collectible. Both end caps and the optical surfaces are solid.
export const view = [.94, .60, 1];

export function setState(root, active) {
  root.getObjectByName('Folding stock pivot').rotation.y = active ? Math.PI : 0;
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Kestrel | olive field carbine';
  const pivot = new T.Group();
  pivot.name = 'Folding stock pivot';
  pivot.position.set(-.225, 0, .052);
  root.add(pivot);

  function finish(name, color, metalness = .15, roughness = .64) {
    return new T.MeshStandardMaterial({name, color, metalness, roughness, flatShading: true});
  }

  const moss = finish('Moss green shell', 0x758052, .23, .59);
  const sage = finish('Exposed sage edges', 0xa3aa73, .27, .52);
  const pine = finish('Dark olive polymer', 0x444f39);
  const coal = finish('Vulcanized rubber', 0x242927, .02, .88);
  const sunken = finish('Deep recesses', 0x101619, .04, .91);
  const iron = finish('Blued iron', 0x323d42, .56, .48);
  const steel = finish('Pewter facets', 0x57656a, .55, .44);
  const nick = finish('Silvered wear', 0x93a099, .61, .42);
  const brass = finish('Aged brass', 0xc89952, .52, .46);
  const bone = finish('Bone enamel', 0xf8e7b8, .09, .48);
  const orange = finish('Signal orange', 0xf07530, .1, .53);
  const glass = finish('Optical blue', 0x28718a, .49, .22);
  const glint = finish('Sky reflection', 0x84e1dc, .18, .20);

  // Each articulated or visually distinct piece has its own named group.
  // Batch the smaller reliefs by finish within that piece.
  let batch;
  function piece(name, draw, parent = root) {
    batch = new Map();
    draw();
    const group = new T.Group();
    group.name = name;
    for (const [paint, parts] of batch) {
      const g = mergeGeometries(parts);
      g.scale(.001, .001, .001);
      if (parent === pivot) g.translate(.225, 0, -.052);
      const mesh = new T.Mesh(g, paint);
      mesh.name = name + ' | ' + paint.name;
      group.add(mesh);
    }
    parent.add(group);
  }

  function add(g, paint) {
    if (!batch.has(paint)) batch.set(paint, []);
    g.clearGroups();
    batch.get(paint).push(g.index ? g.toNonIndexed() : g);
  }

  const outline = (pts, clockwise) => {
    const v = pts.map(([x,y]) => new T.Vector2(x,y));
    return T.ShapeUtils.isClockWise(v) === clockwise ? v : v.reverse();
  };
  function panel(pts, width, paint, z = 0, bevel = 0, windows = []) {
    const shape = new T.Shape(outline(pts,true));
    shape.holes = windows.map(pts => new T.Path(outline(pts,false)));
    const g = new T.ExtrudeGeometry(shape, {
      depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelSegments: 1,
      bevelThickness: bevel, bevelSize: bevel
    });
    g.translate(0,0,z - width/2 + bevel);
    add(g, paint);
  }
  function box(x,y,z,w,h,d,paint,angle=0) {
    add(new T.BoxGeometry(w,h,d).rotateZ(angle).translate(x,y,z),paint);
  }
  function disk(x,y,z,r,d,paint,axis='z',n=12) {
    const g = new T.CylinderGeometry(r,r,d,n);
    if (axis==='z') g.rotateX(Math.PI/2);
    if (axis==='x') g.rotateZ(-Math.PI/2);
    add(g.translate(x,y,z),paint);
  }
  function hoop(x,y,z,profile,paint,steps=16,axis='x') {
    const v = profile.map(([t,r])=>new T.Vector2(r,t));
    const g = new T.LatheGeometry(v,steps,Math.PI/steps);
    if (axis==='x') g.rotateZ(-Math.PI/2);
    if (axis==='z') g.rotateX(Math.PI/2);
    const flat = g.toNonIndexed();
    flat.computeVertexNormals();
    add(flat.translate(x,y,z),paint);
  }
  function stud(x,y,z,r,s) {
    disk(x,y,s*z,r,2.8,sunken);
    disk(x,y,s*(z+1.5),r*.72,2.3,steel,'z',8);
    disk(x,y,s*(z+2.8),r*.34,.8,coal,'z',6);
  }
  const sides = [-1,1];

  piece('Openwork stock', () => {
    const opening = [[-421,167],[-416,173],[-344,173],[-349,166],
      [-406,121],[-417,121],[-422,127]];
    panel([[-469,224],[-450,234],[-279,234],[-257,226],[-245,218],
      [-247,186],[-316,185],[-435,89],[-460,89]],54,pine,0,5,[opening]);
    panel([[-459,222],[-426,244],[-312,244],[-282,235],[-248,227],
      [-252,196],[-310,196],[-338,187],[-448,187]],65,moss,0,4);
    panel([[-442,236],[-426,251],[-317,251],[-294,242],[-289,228],
      [-428,227],[-447,231]],70,coal,0,3);
    panel([[-482,234],[-463,236],[-448,214],[-443,173],[-436,95],
      [-445,76],[-468,76],[-479,88],[-488,213]],66,iron,0,4);
    panel([[-493,229],[-481,234],[-464,75],[-478,74],[-486,85],
      [-497,208]],72,coal,0,3);
    for (let i=0;i<9;i++) {
      box(-489-i*1.27,95+i*14,0,7,6,62,iron,-.094);
    }
    for (const s of sides) {
      panel([[-435,211],[-426,219],[-330,219],[-342,202],[-430,202]],
        4,pine,s*33,1);
      panel([[-431,216],[-342,216],[-345,213],[-431,213]],1,sage,s*35);
      panel([[-428,101],[-422,114],[-325,188],[-310,188]],
        3,moss,s*27,.7);
      for (let i=0;i<3;i++) {
        box(-329+12*i,209,s*33.1,5,18,2,i===2?orange:bone,-.52);
      }
      panel([[-465,196],[-459,199],[-454,194],[-448,133],[-454,130],
        [-460,136]],4,coal,s*33,.7);
      stud(-465,214,33,6,s);
      stud(-454,103,33,6,s);
      stud(-267,209,32.5,7,s);
      panel([[-421,233],[-402,233],[-419,231]],1,steel,s*35);
    }
    panel([[-265,236],[-249,247],[-233,247],[-233,174],[-249,174],
      [-265,183]],58,iron,0,3);
    box(-242,211,34,32,34,39,iron);
    disk(-225,211,52,14,37,steel,'y');
  }, pivot);

  piece('Stock joint', () => {
    panel([[-218,246],[-206,256],[-185,252],[-184,172],[-212,172],
      [-218,183]],62,coal,0,3);
    for (const y of [184,238]) {
      box(-210,y,33,31,16,38,iron);
      disk(-225,y,52,14.5,16,iron,'y');
      disk(-225,y+(y-211)*.28,52,12,4,steel,'y');
    }
    disk(-225,211,52,8,76,brass,'y');
    disk(-225,250,52,6,2,iron,'y',6);
    for (const s of sides) {
      for (let i=0;i<4;i++) box(-206,192+i*13,s*31.4,9,5,3,steel);
    }
  });

  piece('Palm swell and open guard', () => {
    panel([[-176,160],[-123,155],[-125,128],[-160,34],[-157,18],
      [-166,10],[-223,12],[-227,24],[-191,122],[-190,139]],53,coal,0,5);
    panel([[-222,31],[-162,28],[-158,16],[-162,7],[-223,9],[-228,17]],
      58,iron,0,3);
    for (const s of sides) {
      panel([[-174,125],[-145,125],[-141,117],[-171,42],[-207,42],
        [-207,49]],6,pine,s*26,2);
      for (let i=0;i<6;i++) {
        box(-189+4.5*i,51+i*11.4,s*29,29,4.4,3,coal,-.15);
      }
      stud(-164,114,29,5,s);
      panel([[-214,17],[-176,16],[-180,13],[-204,14]],1,steel,s*29);
    }
    panel([[-146,149],[-34,143],[-41,95],[-54,84],[-123,84],
      [-140,100]],28,iron,0,2,[[[-126,132],[-54,132],[-54,104],
      [-62,96],[-118,96],[-126,103]]]);
    panel([[-109,138],[-93,138],[-97,126],[-96,118],[-89,109],[-80,105],
      [-89,104],[-101,110],[-106,119]],15,steel,0,1.4);
    for (const s of sides) box(-87,87,s*14,49,3,1.4,steel);
  });

  piece('Swept magazine', () => {
    panel([[-45,146],[42,145],[46,92],[55,56],[76,14],[-15,10],
      [-33,55],[-41,93]],47,iron,0,4);
    panel([[-21,17],[75,21],[85,7],[82,2],[-16,2]],55,coal,0,2);
    for (const s of sides) {
      panel([[-33,111],[39,111],[43,83],[49,56],[61,29],[-11,28],
        [-24,55],[-30,81]],3,sunken,s*23.6,.8);
      for (let i=0;i<4;i++) {
        const x = -31+i*18;
        panel([[x,107],[x+12,107],[x+15,82],[x+21,56],[x+31,32],
          [x+20,32],[x+10,56],[x+3,82]],5,steel,s*25,1.1);
        panel([[x+1,105],[x+8,105],[x+11,80],[x+17,55],[x+26,34],
          [x+21,34],[x+12,55],[x+5,80]],1,iron,s*27.5);
      }
      box(5,94,s*28,63,11,4,coal);
      for (let i=0;i<3;i++) box(19-i*16,94,s*30,10,5,1.5,i?brass:orange);
      panel([[-6,11],[62,14],[66,9],[0,7]],1.5,iron,s*27.5);
    }
  });

  piece('Lower frame', () => {
    panel([[-203,194],[92,194],[86,171],[61,163],[52,121],[-44,120],
      [-58,139],[-137,139],[-157,131],[-189,131],[-178,158],[-200,167]],
      59,pine,0,4);
    panel([[-53,133],[55,135],[53,118],[-45,116]],68,coal,0,2.5);
    for (const s of sides) {
      panel([[-52,173],[55,173],[49,138],[-41,137],[-53,146]],
        8,moss,s*31.5,2);
      panel([[-44,170],[36,170],[32,165],[-38,165]],1.4,sage,s*35.6);
      panel([[-33,156],[0,156],[-5,149],[-34,149]],1.5,pine,s*35.6);
      for (let i=0;i<3;i++) box(20+8*i,152,s*35.5,3.5,13,1.7,bone,-.42);
      panel([[-177,162],[-168,175],[-115,175],[-126,151],[-169,151]],
        7,iron,s*30,1.5);
      disk(-148,161,s*34,10,4,sunken);
      disk(-148,161,s*36,7.3,5,steel,'z',10);
      box(-158,158,s*39,21,7,5,iron,.28);
      disk(-133,165,s*34,3,2,orange,'z',8);
      disk(-136,155,s*34,2.4,2,bone,'z',8);
      stud(-74,158,29.5,7,s);
      stud(70,178,29.5,6,s);
      panel([[-180,141],[-155,139],[-170,136]],1.25,moss,s*29.5);
    }
  });

  piece('Olive upper housing', () => {
    panel([[-194,249],[-176,262],[81,262],[104,249],[106,198],
      [87,183],[-172,183],[-195,195]],70,moss,0,5.5);
    panel([[-192,258],[-165,269],[102,269],[102,250],[-183,250]],
      53,pine,0,2.5);
    for (const s of sides) {
      panel([[-175,247],[-167,252],[76,252],[91,242],[-168,242]],
        4,pine,s*34.3,1);
      panel([[-166,252],[-147,252],[-151,250],[-169,250]],1,sage,s*36.3);
      panel([[-168,194],[-126,194],[-123,190],[-162,190]],1.5,sage,s*35);
      panel([[-169,232],[-130,232],[-137,220],[-143,220],[-147,214],
        [-160,214]],2,pine,s*35);
      panel([[-163,229],[-152,229],[-148,222],[-154,218]],1,bone,s*36.4);
      panel([[-144,229],[-136,229],[-143,218],[-149,218]],1,orange,s*36.4);
      stud(-178,206,35,6.4,s);
      stud(81,199,35,7.6,s);
      panel([[59,255],[79,255],[84,252],[67,253]],1,sage,s*35.2);
      panel([[-15,189],[3,189],[6,187],[1,186]],1,sage,s*35.1);
    }
    panel([[-106,235],[52,235],[62,225],[54,205],[-91,205],[-110,216]],
      8,iron,36,2.2);
    panel([[-101,229],[48,229],[54,224],[49,212],[-89,212],[-101,218]],
      1.5,sunken,40);
    panel([[-34,229],[43,229],[46,222],[42,214],[-23,214],[-34,219]],
      2.4,steel,41,.4);
    panel([[-32,229],[39,229],[40,226],[-25,226]],1.5,nick,42.3);
    box(-20,219,42,4,10,2,brass);
    for (let i=0;i<3;i++) box(5+i*9,220,42.4,4,9,1.2,iron,-.35);
    panel([[-108,235],[46,235],[59,224],[-77,224],[-92,213],[-113,213]],
      7,pine,-36,2);
    panel([[-103,231],[36,231],[40,227],[-98,227]],2,sunken,-39.7);
    disk(-79,226,-45,8,15,iron);
    disk(-79,226,-55,11,9,steel);
    disk(-79,226,-60,7,2,coal);
    for(let i=0;i<5;i++) box(-45+i*16,208,-35,6,16,3,pine,-.5);
  });

  piece('Vented fore shroud', () => {
    panel([[93,246],[110,262],[289,262],[317,244],[317,191],[301,176],
      [107,176],[90,189]],58,sunken,0,5);
    panel([[101,260],[289,260],[313,243],[313,234],[98,234]],
      65,pine,0,4);
    panel([[101,188],[313,188],[299,168],[110,168],[98,176]],
      66,pine,0,4);
    const vents = [];
    for (let i=0;i<7;i++) {
      const x = 110+i*25;
      vents.push([[x,213],[x+10,238],[x+26,238],[x+16,213]]);
    }
    panel([[91,261],[102,261],[109,250],[109,179],[96,175],[91,179]],
      77,iron,0,2);
    panel([[302,253],[316,249],[327,234],[327,193],[309,170],
      [299,170]],75,iron,0,3);
    for (const s of sides) {
      panel([[105,248],[284,248],[303,235],[303,188],[293,179],[111,179],
        [102,190],[102,236]],11,moss,s*33,2.2,vents);
      for (let i=0;i<7;i++) {
        const x=110+25*i;
        panel([[x+4,215],[x+15,215],[x+18,219],[x+5,219]],
          1.5,iron,s*29);
      }
      panel([[107,202],[280,202],[272,187],[118,187]],5,iron,s*38.5,1.3);
      for(let i=0;i<8;i++) {
        const x=126+i*19;
        panel([[x-3,200],[x+6,200],[x+2,189],[x-7,189]],5,
          i===0?steel:pine,s*42,1);
      }
      stud(291,198,38.5,6,s);
      stud(311,229,37.5,6,s);
      box(311,208,s*37.7,5,16,1.4,orange);
      panel([[109,246],[162,246],[156,244],[109,244]],1,sage,s*38.4);
      panel([[252,247],[283,247],[291,241],[278,245],[260,245]],
        1.25,sage,s*38.5);
      panel([[117,182],[129,182],[123,180]],1.3,sage,s*38.5);
    }
    box(198,166,0,202,12,43,iron);
    for (let i=0;i<12;i++) box(105+i*17,158,0,11,8,51,coal);
    panel([[220,155],[278,155],[283,139],[269,113],[251,113],[245,134],
      [220,144]],46,iron,0,3);
    for(const s of sides) {
      stud(264,139,23,7,s);
      box(259,123,s*23,10,3,1.5,steel);
    }
  });

  piece('Solid banded nose', () => {
    const section = (p,m,steps) => hoop(0,218,0,p,m,steps);
    disk(396,218,0,13,156,sunken,'x',16);
    section([[322,27],[342,27],[347,23],[347,15]],iron,12);
    section([[333,26.8],[335,28.5],[340,28.5],[341,26.8]],steel,12);
    section([[345,18],[350,18],[354,15.5],[411,15.5],[418,21]],steel);
    section([[358,15.3],[359,16],[365,16],[366,15.3]],iron);
    section([[393,15.3],[394,16],[400,16],[401,15.3]],iron);
    section([[410,12],[410,22],[418,23],[422,24],[422,12]],iron,12);
    section([[420,23],[423,24],[429,24],[431,22]],brass,12);
    section([[430,21],[435,26],[489,26],[497,22],[497,13],
      [494,12],[481,12]],iron,12);
    section([[481,25.8],[483,27],[489,27],[491,24.7]],steel,12);
    section([[496.9,19.4],[497.4,19],[497.4,15],[496.9,14.6]],steel,12);
    disk(483,218,0,15,4,sunken,'x',16);
    for (let i=0;i<12;i++) {
      for (let j=0;j<3;j++) {
        const g = new T.BoxGeometry(8,9,1.4).translate(442+j*13,0,25.1);
        g.rotateX(i*Math.PI/6).translate(0,218,0);
        add(g,sunken);
      }
    }
  });

  piece('Stepped spine and fin sights', () => {
    panel([[-187,264],[295,264],[298,270],[289,275],[-190,275]],
      36,iron,0,1.5);
    for (let i=0;i<27;i++) {
      const x = -188 + i*18;
      panel([[x,275],[x+11,275],[x+11,281],[x,281]],46,
        i%6===1?steel:iron,0,1);
    }
    panel([[253,281],[299,280],[311,290],[304,303],[301,326],
      [291,331],[281,325],[275,296],[253,293]],26,iron,0,2.3);
    panel([[-191,281],[-148,281],[-148,289],[-165,298],[-169,320],
      [-190,320]],32,iron,0,2);
    for (const s of sides) {
      stud(292,294,13,7,s);
      stud(-177,299,16,7,s);
      box(292,321,s*13,9,6,1.5,orange);
      box(-179,314,s*16,12,3,2,bone);
    }
  });

  piece('Saddle mount', () => {
    panel([[-120,279],[16,279],[21,299],[4,300],[-9,326],[-92,326],
      [-103,304],[-120,300]],49,iron,0,2.5,
      [[[-82,298],[-22,298],[-31,313],[-73,313]]]);
    for(const s of sides) {
      panel([[-110,283],[6,283],[11,290],[7,297],[-110,297]],
        9,steel,s*25,1.5);
      stud(-94,290,29.5,7,s);
      stud(-10,290,29.5,7,s);
      box(-52,290,s*29.6,34,4,1.5,iron);
    }
  });

  piece('Compact sight and reflected sky', () => {
    const lens = (p,m) => hoop(0,353,0,p,m,20);
    lens([[-124,30],[-116,34],[-96,34],[-83,39],[-18,39],[-10,34],
      [16,34],[19,30]],iron);
    lens([[-126,31],[-126,24],[-116,24]].reverse(),coal);
    lens([[-126,31],[-122,36],[-101,36],[-99,34]],coal);
    lens([[-105,36],[-103,37],[-98,37],[-96,34]],steel);
    lens([[-88,38],[-84,41],[-17,41],[-11,36]],pine);
    lens([[-76,40.8],[-72,42],[-28,42],[-25,40.8]],moss);
    lens([[-2,34],[0,35.2],[6,35.2],[7,34]],brass);
    lens([[10,34],[12,37],[29,37],[34,33],[34,25],[22,25]],iron);
    lens([[33.9,31.4],[34.4,31],[34.4,28],[33.9,27.6]],steel);
    for (const [x,s] of [[21,1],[-116,-1]]) {
      disk(x,353,0,27,4,glass,'x',20);
      disk(x+2*s,353,0,19,1,iron,'x',20);
      disk(x+2.6*s,353,0,15,1,glass,'x',20);
      disk(x+3*s,362,8,5,1.5,glint,'x',10);
      disk(x+3*s,358,14,2.2,1.5,bone,'x',8);
    }
    for(const s of sides) {
      disk(-50,353,s*43,22,17,iron,'z',16);
      disk(-50,353,s*51,20,6,steel,'z',16);
      disk(-50,353,s*54,15,3,coal,'z',16);
      disk(-50,353,s*56,8,2,pine,'z',8);
      box(-50,353,s*57,10,3,1.2,bone,.4);
      box(-50,370,s*54,3,6,2,orange);
    }
    disk(-50,395,0,17,12,iron,'y',16);
    disk(-50,403,0,20,10,steel,'y',16);
    disk(-50,409,0,15,3,iron,'y',16);
    for(let i=0;i<12;i++){
      const tooth=new T.BoxGeometry(4,9,3).translate(0,0,20);
      add(tooth.rotateY(i*Math.PI/6).translate(-50,403,0),coal);
    }
    box(-50,410,9,3,2,9,bone);
  });
  const center = new T.Box3().setFromObject(root,true).getCenter(new T.Vector3());
  center.y = 0;
  for (const child of root.children) child.position.sub(center);
  root.updateMatrixWorld(true);
  return root;
}
