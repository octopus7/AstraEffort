import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.57, .415, 1];

// Cast-brass counter register, dimensions laid out in millimetres.
export function createProp() {
  const out = new THREE.Group(), pieces = new Map();
  const pi = Math.PI, half = pi / 2, V = THREE.Vector3;
  function metal(name, color, metalness = .66, roughness = .32, map = null) {
    return new THREE.MeshStandardMaterial({ name, color, metalness, roughness, map });
  }
  const brass = metal('Honey brass casting', 0xd09542);
  const edge = metal('Bright chased brass', 0xffce70, .71, .24);
  const shade = metal('Patinated bronze recesses', 0x764627, .52, .43);
  const brown = metal('Oiled walnut', 0x673523, .06, .36);
  const wood = metal('Figured red mahogany', 0x9b492b, .09, .3);
  const black = metal('Blackened steel', 0x211f1d, .5, .37);
  const green = metal('Deep peacock lacquer', 0x164846, .34, .26);
  const red = metal('Oxblood lacquer', 0x8f2f1b, .22, .27);
  const cream = metal('Warm porcelain', 0xffe4ac, .06, .25);
  function art(name, w, h, draw, metalness = .2, roughness = .38) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return metal(name, 0xffffff, metalness, roughness, t);
  }
  function add(mat, g, x, y, z, rx = 0, ry = 0, rz = 0) {
    g.rotateZ(rz); g.rotateX(rx); g.rotateY(ry); g.translate(x, y, z);
    if (!pieces.has(mat)) pieces.set(mat, []);
    pieces.get(mat).push(g.index ? g.toNonIndexed() : g);
  }
  function box(mat, x, y, z, w, h, d, bevel = 0, rx = 0, ry = 0) {
    add(mat, bevel ? new RoundedBoxGeometry(w, h, d, 1, bevel) : new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry);
  }
  function disc(mat, x, y, z, r, h, rx = 0, ry = 0, n = 24) {
    add(mat, new THREE.CylinderGeometry(r, r, h, n), x, y, z, rx, ry);
  }
  function turn(mat, x, y, z, profile, rx = 0, ry = 0, n = 24) {
    add(mat, new THREE.LatheGeometry(profile.map(([h,r]) => new THREE.Vector2(r,h)), n), x,y,z,rx,ry);
  }
  function cord(mat, r, pts, res = 16) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new V(...p)));
    add(mat, new THREE.TubeGeometry(curve, res, r, 7, false),0,0,0);
  }
  function plate(mat, x, y, z, w, h, ry = 0) {
    add(mat, new THREE.PlaneGeometry(w, h), x, y, z, 0, ry);
  }
  function casting(mat, points, x, y, z, depth, bevel, ry = 0) {
    const shape = new THREE.Shape(points.map(p => new THREE.Vector2(...p)));
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelSegments: 2, bevelSize: bevel, bevelThickness: bevel });
    add(mat, g.translate(0,0,-depth/2), x, y, z, 0, ry);
  }
  function screw(x, y, z, ry = 0) {
    disc(shade, x,y,z, 4.3,2,half,ry,12);
    disc(edge, x + Math.sin(ry),y,z + Math.cos(ry),3.3,2,half,ry,12);
    box(black,x+Math.sin(ry)*2.1,y,z+Math.cos(ry)*2.1,5,.8,.45,0,0,ry);
  }

  // A two-tone chased acanthus pattern. The curved leaves, hatch marks and
  // rubbed high spots repeat on the die-stamped panels and drawer.
  const chasing = art('Repousse acanthus and stippled ground',1024,256,(c,w,h) => {
    const grad = c.createLinearGradient(0,0,0,h);
    for (const [v,k] of [[0,'#5b3923'],[.19,'#9c632d'],[.6,'#a16d39'],[1,'#6b4323']]) grad.addColorStop(v,k);
    c.fillStyle = grad; c.fillRect(0,0,w,h);
    for (let i = 0; i < 3000; i++) {
      c.fillStyle = i%2 ? '#ffe38533' : '#4a210c50';
      c.fillRect(i*421%1024, Math.floor(127+126*Math.sin(i*47.1)), 2, 2);
    }
    c.lineJoin='round'; c.lineCap='round';
    for (const s of [1,-1]) {
      c.save(); c.translate(s===1?0:w,0); c.scale(s,1);
      function relief(d, width, fill) {
        const p = new Path2D(d);
        c.save(); c.translate(1,5); c.strokeStyle='#4a2518'; c.lineWidth=width+3; c.stroke(p); c.restore();
        if (fill) { c.fillStyle=fill; c.fill(p); }
        c.strokeStyle='#d59b49'; c.lineWidth=width; c.stroke(p);
        c.save(); c.translate(0,-2); c.strokeStyle='#ffde88'; c.lineWidth=Math.max(1,width*.3); c.stroke(p); c.restore();
      }
      relief('M 494 135 C 332 13 273 238 142 218 C 31 202 46 54 146 74 C 217 88 161 167 135 128',12);
      relief('M 461 127 Q 420 30 302 39 C 192 47 183 154 253 156 C 292 158 298 98 254 111',9);
      relief('M 473 158 C 407 83 341 202 262 217 Q 341 217 395 178 Q 447 144 473 158Z',5,'#bf7931');
      relief('M 379 75 C 329 59 274 123 317 123 Q 312 105 379 75 Z',5,'#efbc5b');
      relief('M 110 40 Q 49 34 33 112 Q 63 72 110 40 Z',5,'#c68841');
      relief('M 20 194 Q 39 184 64 223 Q 30 227 20 194 Z',5,'#cd8f40');
      relief('M 119 169 C 161 212 224 124 192 91 Q 250 168 119 169Z',4,'#d28f3e');
      for (let i=0;i<6;i++) {
        c.fillStyle='#f4ce7a'; c.beginPath(); c.arc(135+i*19,40+0.8*i,4,0,pi*2); c.fill();
      }
      c.restore();
    }
    c.lineWidth=6;c.strokeStyle='#efbc67';c.strokeRect(5,5,w-10,h-10);
  },.5);
  const cards = art('Hand-painted sale indicators',896,192,(c,w,h)=>{
    c.fillStyle='#142c2b'; c.fillRect(0,0,w,h);
    c.textAlign='center'; c.textBaseline='middle'; c.font='bold 178px Georgia,serif';
    for (const [i,d] of [...'0375'].entries()) {
      const x = 122 + 205*i + (i>1?37:0);
      c.fillStyle='#0b1315'; c.fillRect(x-95,5,190,182);
      const g = c.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#b49b70'); g.addColorStop(.4,'#ffefc7'); g.addColorStop(1,'#e7cd95');
      c.fillStyle=g; c.fillRect(x-82,10,164,172);
      c.fillStyle=i===0?'#923e27':'#172526'; c.fillText(d,x,105);
    }
    c.fillStyle='#f9c460';c.beginPath();c.arc(448,147,15,0,pi*2);c.fill();
  });
  const caps = art('Numbered porcelain key tops',1024,512,(c,w,h)=>{
    c.textAlign='center';c.textBaseline='middle';c.font='bold 74px Georgia,serif';
    for(let i=0;i<32;i++) {
      const x=(i%8)*128+64, y=Math.floor(i/8)*128+64;
      const tint=(i<8 || i>=24) ? '#ffe8b4' : i<16?'#1a4b47':'#922b1a';
      c.fillStyle=tint;c.fillRect(x-64,y-64,128,128);
      c.fillStyle=(i<8 || i>=24)?'#391d16':'#ffeece';
      c.fillText(String([1,2,3,4,5,6,7,8,10,20,30,40,50,60,70,80,5,10,15,20,25,30,35,40,1,2,3,4,5,6,7,8][i]),x,y+4);
    }
  });

  // Walnut drawer and stepped shoe moulding.
  for(const x of [-186,186]) for(const z of [-151,151]) box(black,x,5,z,47,10,40,4);
  box(brown,0,17,0,451,25,389,7);
  box(edge,0,28,0,444,5,382,2);
  box(wood,0,39,0,434,19,376,5);
  box(brown,0,75,0,420,65,360,5);
  box(black,0,75,181,386,59,6,3);
  box(wood,0,75,186,376,54,9,3);
  for(const s of [-1,1]){
    box(brass,s*200,75,182,18,63,12,3);
    box(shade,s*124,75,191,118,45,5,2);
    plate(chasing,s*124,75,194,115,41);
    screw(s*200,56,189); screw(s*200,95,189);
    disc(brass,s*52,75,195,14,8,half);
    disc(edge,s*52,75,205,7,17,half);
    box(wood,s*210,75,-6,5,46,298,2);
    box(brown,s*213,75,-6,3,32,279,1);
  }
  cord(edge,7,[[-52,75,209],[-48,75,218],[-36,75,221],[36,75,221],[48,75,218],[52,75,209]]);
  disc(edge,0,77,193,17,5,half);
  disc(shade,0,77,196,13,2,half);
  disc(black,0,81,197,5,2,half); box(black,0,73,197,5,10,2);
  box(brass,0,114,0,435,19,374,5);
  box(shade,0,124,0,424,7,364,2);
  box(edge,0,130,0,431,7,370,3);

  // Curved side plates wrap over the sloping key bed. Local X is -Z.
  const side = [[-172,136],[-172,149],[-154,162],[-2,238],[8,246],[16,269],[21,296],[30,312],[42,319],[153,319],[164,309],[169,282],[172,136]];
  casting(brass,side,0,0,0,389,3,half);
  for(const s of [-1,1]) {
    casting(shade,side,s*196,0,0,5,1.8,half);
    casting(brass,side,s*201,0,0,4,1.8,half);
    const contour = [[-161,145],[-151,155],[-4,228],[18,245],[30,296],[41,308],[149,308],[155,296],[159,145],[-161,145]];
    for(let i=1;i<contour.length;i++) {
      const pts = contour.slice(i-1,i+1).map(([a,b])=>new V(s*205,b,-a));
      add(edge,new THREE.TubeGeometry(new THREE.LineCurve3(...pts),1,2,6),0,0,0);
    }
    for(const [a,b] of [[-110,154],[139,160],[135,291],[46,291]]) screw(s*205,b,-a,s*half);
    box(shade,s*205,223,-90,7,107,119,3);
    box(green,s*209,223,-90,3,96,108,1);
    for(const z of [-128,-90,-52])for(const y of [190,256]) {
      box(brass,s*212,y,z,4,9,22,1.9);
    }
    disc(shade,s*213,222,-90,45,7,half,s*half,32);
    disc(edge,s*217,222,-90,39,5,half,s*half,32);
    disc(green,s*220,222,-90,33,4,half,s*half,32);
    disc(brass,s*225,222,-90,20,10,half,s*half);
    disc(edge,s*231,222,-90,13,6,half,s*half,8);
  }
  // Pivot, cranked lever and turned wooden grip.
  cord(brass,11,[[234,222,-90],[241,219,-80],[241,198,-48],[241,170,9],[242,167,33]]);
  cord(edge,2.5,[[251,215,-78],[251,196,-45],[251,171,8],[251,168,30]]);
  disc(brass,242,167,33,16,21,half,half);
  turn(wood,252,167,33,[[0,6],[5,13],[10,16],[24,14],[46,17],[53,16],[58,12],[59,0]],half,half);
  for(const h of [6,52]) disc(edge,252+h,167,33,16.4,3,half,half);
  disc(brass,311,167,33,8,4,half,half);

  // Recessed key well, trim, plungers and enamel keys.
  const tilt = Math.atan(.5);
  box(shade,0,198,82,379,12,178,4,tilt);
  box(edge,0,202,84,373,9,173,4,tilt);
  box(green,0,205,85,361,9,163,3,tilt);
  for (let i=0;i<32;i++){
    const row=Math.floor(i/8), col=i%8;
    const z=27+row*38;
    const y=253-z*.5;
    const x=44*(col-3.5)+(row%2?3:-3);
    disc(black,x,y,z,12,6,tilt,0,12);
    disc(brass,x,y+11,z,5.6,24,0,0,10);
    disc(shade,x,y+21,z,14.8,5,0,0,16);
    disc(edge,x,y+24,z,15.7,4,0,0,20);
    const g=new THREE.CircleGeometry(13,20);
    const uv=g.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setXY(k,(uv.getX(k)+col)/8,(uv.getY(k)+3-row)/4);
    add(caps,g,x,y+26.2,z,-half);
  }
  for(const s of [-1,1]) {
    for(let i=0;i<4;i++){
      const z=25+i*38;
      disc(i===1?red:i===2?green:cream,s*188,243-z*.5,z,5,6,tilt,0,12);
    }
  }
  box(brass,0,151,172,390,19,14,4);
  box(edge,0,155,179,372,5,5,2);
  box(shade,0,279,-10,382,69,20,6);
  box(edge,0,280,0,366,63,7,3);
  plate(chasing,0,280,4,358,55);
  for(const s of [-1,1]) screw(s*184,279,2);
  disc(shade,0,279,5,30,6,half,0,36);
  disc(edge,0,279,9,26.5,5,half,0,36);
  disc(green,0,279,13,22.5,5,half,0,36);
  for(let j=0;j<8;j++){
    const a=pi*j/4;
    const petal = new THREE.SphereGeometry(1,8,5).scale(3,7,2);
    add(edge,petal,-11*Math.sin(a),279+11*Math.cos(a),16,0,0,a);
  }
  disc(brass,0,279,17,6,4,half);
  box(shade,0,321,-96,413,14,165,5);
  box(edge,0,328,-96,424,9,174,4);
  box(brass,0,336,-96,414,13,164,5);
  box(green,0,342,-96,391,7,145,3);

  // Double-sided indicator hood with a scalloped pediment and fluted pillars.
  const hood = [[-165,347],[-165,420],[-159,433],[-145,439],[-80,439],[-61,444],[-46,455],[-26,463],[0,466],[26,463],[46,455],[61,444],[80,439],[145,439],[159,433],[165,420],[165,347]];
  casting(shade,hood,0,0,-95,75,5);
  casting(brass,hood,0,0,-95,78,3.6);
  box(brass,0,352,-95,367,19,110,6);
  box(edge,0,361,-95,356,6,102,2);
  for(const s of [-1,1]) {
    const face=-95+s*43, ry=s===1?0:pi;
    box(shade,0,398,face,273,73,10,4);
    box(edge,0,398,face+s*5,266,68,8,3);
    box(black,0,398,face+s*9,259,61,6,2);
    plate(cards,0,398,face+s*12.3,248,55,ry);
    for (let i=-4;i<=4;i++){
      const a=i*.285;
      cord(edge,2.4,[[Math.sin(a)*15,432,face+s*1],[Math.sin(a)*49,433+27*Math.cos(a),face+s*1]],2);
    }
    disc(edge,0,434,face+s*4,9,5,half,ry,20);
    for (const x of [-150,150]) {
      turn(brass,x,359,face,[[0,12],[7,12],[11,8],[14,10],[19,7],[53,8],[58,11],[63,10],[66,14],[70,12],[72,0]],0,0,12);
      for(const y of [367,419])disc(edge,x,y,face,12,4,0,0,16);
      screw(x,430,face+s*10,ry);
    }
  }
  // Hinged rear service cover.
  box(shade,0,225,-172,355,146,11,4);
  box(brass,0,225,-179,347,138,9,4);
  plate(chasing,0,230,-184,302,80,pi);
  for(const x of [-148,148]){
    box(edge,x,164,-184,37,16,8,2);
    disc(shade,x,161,-189,6,41,half,half,16);
    screw(x,282,-184,pi);
  }
  for(const [mat, geometries] of pieces) {
    const mesh = new THREE.Mesh(mergeGeometries(geometries),mat);
    mesh.name=mat.name; out.add(mesh);
  }
  out.name='Brass cash register'; out.scale.setScalar(.001);
  return out;
}
