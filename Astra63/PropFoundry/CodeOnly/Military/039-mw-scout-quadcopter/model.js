import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.68, .74, 1];

const mm = .001;
const turn = Math.PI / 180;
const stations = [
  ['Port bow', -1, 1, 8],
  ['Starboard bow', 1, 1, -8],
  ['Port stern', -1, -1, 60],
  ['Starboard stern', 1, -1, -60],
];

export function setState(root, active) {
  for (const [station, side, end, phase] of stations) {
    root.getObjectByName(station + ' propeller').rotation.y =
      (phase + (active ? side * end * 88 : 0)) * turn;
  }
  root.getObjectByName('Gimbal pan').rotation.y = (active ? -30 : 17) * turn;
  root.getObjectByName('Gimbal tilt').rotation.x = (active ? 29 : -4) * turn;
  root.traverse(o => {
    if (o.isMesh && o.material.userData.beacon) {
      o.material.emissiveIntensity = active ? 2.5 : .38;
    }
  });
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Kestrel | scout quadcopter';
  const paint = (name, color, metalness = .22, roughness = .54) =>
    new T.MeshStandardMaterial({ name, color, metalness, roughness });
  const lamp = (name, color) => {
    const m = paint(name, color, .05, .2);
    m.emissive.set(color);
    m.userData.beacon = true;
    m.emissiveIntensity = .38;
    return m;
  };
  const olive = paint('Fern green enamel', 0x6c7951);
  const leaf = paint('Sunlit sage armor', 0x949d6d);
  const pine = paint('Moss green frame', 0x475441);
  const black = paint('Grip rubber', 0x161e24, .04, .82);
  const carbon = paint('Graphite composite', 0x2c373f, .31, .47);
  const alloy = paint('Exposed gunmetal', 0x566672, .68, .32);
  const silver = paint('Machined aluminum', 0xaab9b5, .74, .3);
  const copper = paint('Copper coil', 0xc56c3c, .57, .39);
  const amber = paint('Orange safety paint', 0xf59532, .18, .4);
  const cream = paint('Linen markings', 0xf7edc7, .15, .55);
  const lens = paint('Lens depth', 0x08192b, .45, .12);
  const glass = paint('Coated optics', 0x126084, .44, .18);
  const glint = paint('Optical reflection', 0x58d4e4, .25, .11);
  const red = lamp('Coral port beacon', 0xff4931);
  const mint = lamp('Mint starboard beacon', 0x28f0b2);
  const white = lamp('Forward lamps', 0xe0fbff);
  const charge = lamp('Battery level', 0xa7ef64);
  const group = (parent, name, x = 0, y = 0, z = 0) => {
    const o = new T.Group();
    o.name = name;
    o.position.set(x * mm, y * mm, z * mm);
    parent.add(o);
    return o;
  };
  const add = (parent, name, mat, geom, x = 0, y = 0, z = 0) => {
    const mesh = new T.Mesh(geom.scale(mm, mm, mm), mat);
    mesh.position.set(x * mm, y * mm, z * mm);
    mesh.name = name;
    parent.add(mesh);
    return mesh;
  };
  // Keep the named joints separate, batching the fixed details on each housing.
  function batch(parent) {
    const batches = new Map();
    for (const part of parent.children) {
      if (!part.isMesh) continue;
      if (!batches.has(part.material)) batches.set(part.material, []);
      batches.get(part.material).push(part);
    }
    for (const [material, parts] of batches) {
      if (parts.length === 1) continue;
      const pieces = parts.map(part => {
        part.updateMatrix();
        const g = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry;
        return g.applyMatrix4(part.matrix);
      });
      const combined = new T.Mesh(mergeGeometries(pieces), material);
      combined.name = parent.name + ' | ' + material.name;
      parent.remove(...parts);
      parent.add(combined);
      for (const piece of pieces) piece.dispose();
    }
  }
  // Clipped shoulders and tapered chamfers are built from horizontal contours.
  function oct(w, d, c, x = 0, z = 0) {
    const l = x - w / 2, r = x + w / 2, a = z - d / 2, b = z + d / 2;
    return [[l+c,a],[l,a+c],[l,b-c],[l+c,b],[r-c,b],[r,b-c],[r,a+c],[r-c,a]];
  }
  function form(parent, name, mat, sections) {
    const xyz = [], uv = [];
    function face(a, b, c) {
      xyz.push(...a, ...b, ...c);
      const ab = new T.Vector3().subVectors(new T.Vector3(...b), new T.Vector3(...a));
      const ac = new T.Vector3().subVectors(new T.Vector3(...c), new T.Vector3(...a));
      const base = ab.length(), u = ab.dot(ac) / base;
      uv.push(0, 0, base / 300, 0, u / 300, ab.cross(ac).length() / base / 300);
    }
    const rows = sections.map(([y, points]) => points.map(([x,z]) => [x,y,z]));
    const n = rows[0].length;
    for (let j = 1; j < rows.length; j++) {
      const lo = rows[j - 1], hi = rows[j];
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n;
        face(lo[i],lo[k],hi[k]);
        face(lo[i],hi[k],hi[i]);
      }
    }
    for (const top of [false,true]) {
      const ring = rows[top ? rows.length - 1 : 0];
      const outline = ring.map(([x,y,z]) => new T.Vector2(x,z));
      for (const [i,j,k] of T.ShapeUtils.triangulateShape(outline, [])) {
        if (top) face(ring[i],ring[k],ring[j]);
        else face(ring[i],ring[j],ring[k]);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    return add(parent, name, mat, geo);
  }
  const loft = (p,n,m,rows) => form(p,n,m,rows.map(([y,...args]) => [y,oct(...args)]));
  function plate(p,n,m,x,y,z,w,h,d,c = 1) {
    return loft(p,n,m,[[y-h/2,w,d,c,x,z],[y+h/2,w,d,c,x,z]]);
  }
  const drum = (p,n,m,x,y,z,base,top,h,sides = 16,axis = 'y') => {
    const a = add(p,n,m,new T.CylinderGeometry(top,base,h,sides),x,y,z);
    if (axis === 'z') a.rotation.x = Math.PI/2;
    if (axis === 'x') a.rotation.z = -Math.PI/2;
    return a;
  };
  const bar = (p,n,m,x,y,z,w,h,d) => add(p,n,m,new T.BoxGeometry(w,h,d),x,y,z);
  const nut = (p,x,y,z,r = 3) => {
    drum(p,'Steel bolt',silver,x,y,z,r,r*.86,1.7,8);
    drum(p,'Hex socket',black,x,y+.96,z,r*.43,r*.43,.4,6);
  };

  const body = group(root, 'Fuselage');
  loft(body,'Armored keel',pine,[
    [57,116,212,25,0,-28],[64,144,232,27,0,-28],
    [89,181,246,36,0,-29],[98,184,246,36,0,-29]
  ]);
  loft(body,'Shock isolation rail',black,[
    [91,180,292,34,0,-5],[99,191,306,36,0,-6],[126,191,306,36,0,-6],
    [134,184,300,34,0,-6]
  ]);
  loft(body,'Main fairing',olive,[
    [125,186,302,34,0,-5],[131,194,309,36,0,-5],
    [142,188,301,38,0,-5],[161,146,269,31,0,-7]
  ]);
  loft(body,'Upper deck lip',leaf,[
    [160,147,268,31,0,-7],[164,140,262,28,0,-7]
  ]);
  // The brow overhangs the twin ranging sensors above the gimbal.
  loft(body,'Forward fascia',carbon,[
    [104,114,47,12,0,136],[113,126,53,12,0,136],[137,132,56,14,0,134]
  ]);
  loft(body,'Overhanging nose',leaf,[
    [136,141,65,16,0,131],[143,139,64,16,0,130],[157,122,48,14,0,124],
    [165,102,36,10,0,116]
  ]);
  for (const s of [-1,1]) {
    const x = s*34;
    drum(body,'Rangefinder bezel',alloy,x,122,162,11,9.7,6,12,'z');
    drum(body,'Rangefinder glass',lens,x,122,165,7.6,7.6,1.3,12,'z');
    drum(body,'Rangefinder reflection',glint,x-1.7,124,165.8,2.6,2.3,.6,8,'z');
    bar(body,'Side intake',carbon,s*95.6,113,-4,3.6,24,85);
    for (let i=-3;i<=3;i++) {
      bar(body,'Intake fin',alloy,s*97.6,113,-4+i*10,2.4,16,4).rotation.x = -.28;
    }
    plate(body,'Battery rail',pine,s*63,165,-56,12,5,112,4);
    for (const z of [-101,-11,84]) nut(body,s*63,z===84 ? 164.4 : 167.7,z);
    // Corner guards on the shallow underside.
    loft(body,'Keel bumper',carbon,[
      [53,19,120,6,s*44,-21],[59,26,133,7,s*44,-21]
    ]);
  }
  plate(body,'Forward lamp socket',black,0,122,162,32,11,6,2);
  bar(body,'Forward lamp',white,0,122,165,24,5,1.8);
  // Removable rear pack, fuel gauge, venting and paired thumb latches.
  loft(body,'Battery gasket',black,[
    [163,112,152,16,0,-59],[168,111,150,16,0,-59]
  ]);
  loft(body,'Battery',pine,[
    [167,108,149,15,0,-59],[181,105,141,14,0,-60],[186,96,133,12,0,-60]
  ]);
  loft(body,'Pack cover',olive,[
    [185,95,131,12,0,-60],[189,88,125,12,0,-60]
  ]);
  for (const s of [-1,1]) {
    for (let i=0;i<6;i++) {
      plate(body,'Cooling louver',black,s*21,189.25,-26-i*9,32,1.2,5,1.9);
      bar(body,'Vent lip',pine,s*21,190,-27.7-i*9,27,1.9,1.45);
    }
    plate(body,'Release catch',carbon,s*54,175,-93,12,16,32,3);
    plate(body,'Thumb latch',amber,s*54,183,-93,10,4,24,2);
  }
  plate(body,'Charge display',black,0,189.7,-100,55,2,16,4);
  for(let i=0;i<4;i++) plate(body,'Charge segment',i<3?charge:alloy,-17.4+i*11.6,191,-100,8.5,1,7,1.2);
  plate(body,'Pack contacts',carbon,0,111,-159,105,29,11,4);
  for(let i=-4;i<=4;i++) bar(body,'Heat sink',alloy,i*10,111,-164.8,5.6,19,4);
  plate(body,'Tail light',amber,0,140,-154,44,6,6,2);
  loft(body,'Forward access panel',pine,[
    [163,104,89,16,0,62],[167,103,89,15,0,62],[170,97,84,13,0,62]
  ]);
  for (const s of [-1,1]) {
    for (const z of [33,87]) nut(body, s*37, 170.4, z, 2.6);
  }
  for (const [z,w,h,m] of [[79,28,14,cream],[60,21,9,amber]]) {
    const chevron = [[-w,z-h],[-w,z-h+8],[0,z+8],[w,z-h+8],[w,z-h],[0,z]];
    form(body,'Nose chevron',m,[[169.6,chevron],[170.9,chevron]]);
  }
  plate(body,'Nose stripe',amber,0,165.3,120,34,1.3,9,2);
  batch(body);

  // Inset optical turret. Both axes move independently of the deck.
  const bearing = group(root,'Camera suspension');
  drum(bearing,'Suspension socket',black,0,104,158,32,37,10,16);
  drum(bearing,'Pan bearing',alloy,0,97,158,28,31,6,16);
  const pan = group(root,'Gimbal pan',0,91,158);
  drum(pan,'Slew ring',carbon,0,0,0,28,28,6);
  plate(pan,'Yoke bridge',pine,0,-3,-5,107,6,21,6);
  for (const s of [-1,1]) {
    loft(pan,'Bearing yoke',olive,[
      [-54,12,20,5,s*49,0],[-44,14,35,6,s*49,0],[-3,14,32,6,s*48,-2]
    ]);
    drum(pan,'Pitch motor',carbon,s*48,-35,0,15,15,19,16,'x');
    drum(pan,'Bearing cover',alloy,s*58,-35,0,11,11,4,12,'x');
    drum(pan,'Bearing accent',amber,s*60,-35,0,7,7,2,12,'x');
    drum(pan,'Axle fastener',black,s*61,-35,0,3,3,1,6,'x');
  }
  const tilt = group(pan,'Gimbal tilt',0,-35,0);
  loft(tilt,'Camera body',carbon,[
    [-28,60,36,9,0,2],[-20,79,48,12,0,2],
    [16,79,48,12,0,2],[22,63,36,10,0,2]
  ]);
  drum(tilt,'Outer lens guard',black,0,0,25,34,34,16,24,'z');
  drum(tilt,'Lens barrel',alloy,0,0,35,34,31,5,24,'z');
  drum(tilt,'Focus ring',black,0,0,40,31,31,7,24,'z');
  drum(tilt,'Orange lens seal',amber,0,0,44,31,30,2.4,24,'z');
  drum(tilt,'Recessed bezel',carbon,0,0,46,30,28,3,24,'z');
  drum(tilt,'Outer glass',lens,0,0,47.6,24,24,1.5,28,'z');
  drum(tilt,'Blue lens',glass,0,0,48.5,20,17,2.6,24,'z');
  drum(tilt,'Aperture',lens,0,0,50,13,10,1.2,16,'z');
  drum(tilt,'Lens flare',glint,-7,8,50.7,5,4.8,1.4,12,'z');
  drum(tilt,'Specular glint',white,-3,12,51.4,2.3,2,.8,8,'z');
  drum(tilt,'Secondary reflection',glint,9,-7,50.5,2.3,2,1,8,'z');
  batch(tilt);
  batch(pan);

  for(const [name, side, end] of stations) {
    const x = 222*side, z = 185*end;
    const arm = group(root,name+' outrigger',54*side,0,62*end);
    const dx = x-54*side, dz = z-62*end;
    const L = Math.hypot(dx,dz);
    arm.rotation.y = Math.atan2(dx,dz);
    const taper = (start,finish,a,b,c) => [
      [-a+c,start],[-a,start+c],[-b,finish-c],[-b+c,finish],
      [b-c,finish],[b,finish-c],[a,start+c],[a-c,start]
    ];
    form(arm,'Carbon spar',carbon,[
      [94,taper(0,L+5,31,17,8)],[100,taper(-4,L+10,36,22,10)],
      [123,taper(-4,L+10,36,22,10)],[129,taper(-1,L+5,30,17,7)]
    ]);
    form(arm,'Arm fairing',olive,[
      [120,taper(22,L-17,36,22,8)],[130,taper(25,L-17,35,21,8)],
      [139,taper(34,L-26,28,15,7)]
    ]);
    form(arm,'Recessed center channel',pine,[
      [138.8,taper(70,L-36,13,7,4)],[140,taper(70,L-36,13,7,4)]
    ]);
    plate(arm,'Channel rib',alloy,0,140.4,121,6,1.6,77,2);
    plate(arm,'Warning stripe',amber,0,140.6,L-50,30,2.2,10,1.6);
    plate(arm,'Warning pinstripe',cream,0,140.6,L-61,30,2.2,4,1);
    drum(arm,'Folding hinge',pine,0,137,52,24,24,12,12);
    drum(arm,'Hinge cap',alloy,0,144,52,20,16,5,12);
    drum(arm,'Lock key',black,0,147,52,9,9,2.6,8);
    nut(arm,0,148.5,52,5);
    // The swept foot carries a rubber skid, with a separate shin guard.
    loft(arm,'Landing strut',carbon,[
      [6,17,29,4,0,L-24],[21,17,27,4,0,L-24],
      [72,26,38,6,0,L],[89,31,39,7,0,L]
    ]);
    loft(arm,'Landing guard',pine,[
      [29,18,13,3,0,L-8],[71,26,21,5,0,L+10],[86,27,22,6,0,L+10]
    ]);
    loft(arm,'Rubber skid',black,[
      [0,24,50,7,0,L-24],[6,27,54,8,0,L-24],[11,23,45,7,0,L-24]
    ]);
    plate(arm,'Foot band',alloy,0,13,L-24,20,5,32,5);
    batch(arm);

    const pod = group(root,name+' motor pod',x,0,z);
    drum(pod,'Nacelle lower cap',pine,0,83,0,22,32,20);
    drum(pod,'Beacon bumper',black,0,94,0,32,36,7);
    drum(pod,'Navigation diffuser',side < 0 ? red : mint,0,101,0,36,36,9);
    drum(pod,'Nacelle fairing',olive,0,119,0,38,38,27);
    drum(pod,'Shoulder bevel',leaf,0,135,0,38,33,7);
    drum(pod,'Mounting ring',black,0,140,0,31,31,6);
    drum(pod,'Motor base',alloy,0,145,0,28,28,5);
    drum(pod,'Copper windings',copper,0,155,0,24,24,17);
    for(let i=0;i<10;i++) {
      const angle = i*Math.PI/5;
      const shroud = bar(pod,'Motor rib',carbon,24*Math.sin(angle),155,24*Math.cos(angle),10,16,5);
      shroud.rotation.y = angle;
    }
    drum(pod,'Rotor bell',carbon,0,165,0,28,27,6);
    drum(pod,'Bell shoulder',alloy,0,170,0,27,21,5);
    drum(pod,'Bearing',black,0,174,0,17,16,5);
    drum(pod,'Propeller shaft',silver,0,179,0,9,9,9);
    batch(pod);

    const rotor = group(root,name+' propeller',x,185,z);
    // Scimitar blades with raised leading edges, rolled tips and painted bands.
    const sweep = side * end;
    for(let i=0;i<3;i++) {
      const profile = [
        [8,0,5,0],[28,1,9,0],[63,1,14,1.3],[99,5,15,2.6],
        [118,9,14,3.3],[123,10,13.5,3.6],[128,11,13,3.9],
        [146,17,10,5.2],[152,21,6,6]
      ];
      const edge = (row,side,high) => {
        const [z,offset,w,rise] = row;
        return [sweep*offset+side*w, rise-side*sweep*w*.14+high, z];
      };
      // Separate the paint at actual blade cross sections, leaving a continuous skin.
      const skin = new Map();
      function tri(m,a,b,c) {
        if (!skin.has(m)) skin.set(m,{pos:[],uv:[]});
        const {pos,uv} = skin.get(m);
        pos.push(...a,...b,...c);
        uv.push(0,0,1,0,0,1);
      }
      const quad = (m,a,b,c,d) => { tri(m,a,b,c); tri(m,a,c,d); };
      for(let k=1;k<profile.length;k++) {
        const m = k===5 ? cream : k>=7 ? amber : carbon;
        const a=profile[k-1], b=profile[k];
        const l=edge(a,-1,1.6), r=edge(a,1,1.6), f=edge(b,-1,1.6), g=edge(b,1,1.6);
        const u=edge(a,-1,-1.6), v=edge(a,1,-1.6), w=edge(b,-1,-1.6), t=edge(b,1,-1.6);
        quad(m,l,f,g,r);
        quad(m,u,v,t,w);
        quad(m,l,u,w,f);
        quad(m,r,g,t,v);
        if(k===1) quad(m,l,r,v,u);
        if(k===profile.length-1) quad(m,f,w,t,g);
      }
      for(const [m,{pos,uv}] of skin) {
        const g = new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
        g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
        g.computeVertexNormals();
        add(rotor,'Blade | '+m.name,m,g).rotation.y = i*2*Math.PI/3;
      }
    }
    drum(rotor,'Spinner',carbon,0,0,0,17,17,11);
    drum(rotor,'Spinner bevel',alloy,0,7,0,17,12,4);
    drum(rotor,'Lock ring',end > 0 ? amber : cream,0,9,0,11,10,2);
    drum(rotor,'Retaining nut',black,0,11,0,7,6,4,6);
    drum(rotor,'Fastener',silver,0,13,0,3.3,3,.9,6);
    batch(rotor);
  }
  setState(root,false);
  return root;
}
