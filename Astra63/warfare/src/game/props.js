import * as T from 'three';
import { defaultTeam } from '../materials.js';

// Field objects are batched by moving part, not by paint color. Bake the colors into
// the vertices so a whole bridge span, wreck or pile of rocks needs just one draw.
const TAU = Math.PI * 2;
const clamp = v => Math.max(0, Math.min(1, v));
const smooth = T.MathUtils.smoothstep;
const { cos, sin, min, max, abs, floor } = Math;
const dark = 0x26283b, navy = 0x404159, steel = 0x74788c;
const ivory = 0xffefd4, sand = 0xcfb799;
const honey = 0xffad0a, gold = 0xffcf22, whiteGold = 0xfff292;
const mint = 0x34ffe0;

function random(seed) {
  let n = seed >>> 0;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

function rectangle(x, y, z, w, d, cut = 0) {
  const a = w/2, b = d/2, c = min(cut, a*0.91, b*0.91);
  const corners = c > 0
    ? [[-a+c,b],[a-c,b],[a,b-c],[a,-b+c],[a-c,-b],[-a+c,-b],[-a,-b+c],[-a,b-c]]
    : [[-a,b],[a,b],[a,-b],[-a,-b]];
  return corners.map(([u,v]) => [x+u,y,z+v]);
}

function circle(x, y, z, r, n, start = 0, ratio = 1) {
  return Array.from({length:n}, (_,i) => {
    const a = TAU*i/n + start;
    return [x+r*sin(a), y, z+r*ratio*cos(a)];
  });
}

class Shape {
  constructor() {
    this.points = [];
    this.colors = [];
    this.paint = new T.Color();
    this.frame = new T.Matrix4();
    this.vector = new T.Vector3();
  }

  // Local +Z is outward. Most parts can be repeated around Y without mirroring faces.
  at(x,y,z,angle,draw) {
    const previous = this.frame;
    this.frame = previous.clone().multiply(new T.Matrix4().makeRotationY(angle).setPosition(x,y,z));
    draw();
    this.frame = previous;
  }

  vertex(p, color) {
    const q = this.vector.fromArray(p).applyMatrix4(this.frame);
    const c = this.paint.setHex(color);
    this.points.push(q.x,q.y,q.z);
    this.colors.push(c.r,c.g,c.b);
  }

  tri(a,b,c,ca,cb=ca,cc=ca) {
    this.vertex(a,ca);
    this.vertex(b,cb);
    this.vertex(c,cc);
  }

  face(a,b,c,d,base,top=base) {
    this.tri(a,b,c,base,base,top);
    this.tri(a,c,d,base,top,top);
  }

  cap(points,color,back = false) {
    for (let i=1;i<points.length-1;i++) {
      if (back) this.tri(points[0],points[i+1],points[i],color);
      else this.tri(points[0],points[i],points[i+1],color);
    }
  }

  band(a,b,base,top=base) {
    for (let i=0;i<a.length;i++) {
      const j = (i+1)%a.length;
      this.face(a[i],a[j],b[j],b[i],base,top);
    }
  }

  loft(rows,color) {
    this.cap(rows[0],color,true);
    for (let i=1;i<rows.length;i++) this.band(rows[i-1],rows[i],color);
    this.cap(rows[rows.length-1],color);
  }

  // y denotes the bottom, keeping the underside of a prop on its terrain tile.
  box(color,x,y,z,w,h,d,cut=0,bevel=0) {
    const k = min(bevel, h*0.75, w*0.25, d*0.25);
    const rows = [rectangle(x,y,z,w,d,cut)];
    if (k) rows.push(rectangle(x,y+h-k,z,w,d,cut));
    rows.push(rectangle(x,y+h,z,w-2*k,d-2*k,cut*0.8));
    this.loft(rows,color);
  }

  drum(color,x,y,z,r,h,r2=r,sides=12) {
    const angle = -Math.PI/sides;
    this.loft([circle(x,y,z,r,sides,angle),circle(x,y+h,z,r2,sides,angle)],color);
  }

  // Rectangular or round section between arbitrary 3D endpoints.
  span(color,start,end,width,depth=width,sides=0) {
    const axis = new T.Vector3().fromArray(end).sub(new T.Vector3().fromArray(start)).normalize();
    const ref = abs(axis.y)<0.92 ? new T.Vector3(0,1,0) : new T.Vector3(1,0,0);
    const u = ref.clone().addScaledVector(axis,-ref.dot(axis)).normalize();
    const v = u.clone().cross(axis);
    const corners = sides ? circle(0,0,0,width/2,sides,0,depth/width)
      : rectangle(0,0,0,width,depth);
    this.loft([start,end].map(p => corners.map(([x,,z]) =>
      new T.Vector3().fromArray(p).addScaledVector(u,x).addScaledVector(v,z).toArray())),color);
  }

  geometry() {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(this.points,3));
    geo.setAttribute('color', new T.Float32BufferAttribute(this.colors,3));
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return geo;
  }
}

function earth(shape,rng,w,d) {
  const base = circle(0,0.013,0,w,19,0,d/w);
  const top = base.map(([x,,z]) => {
    const f = 0.58 + 0.20*rng();
    return [x*f,0.047+0.04*rng(),z*f];
  });
  for (const p of base) {
    const f = 0.86 + 0.19*rng();
    p[0] *= f;
    p[2] *= f;
  }
  for (let i=0;i<base.length;i++) {
    const j = (i+1)%base.length;
    shape.face(base[i],base[j],top[j],top[i],rng()<0.5 ? 0x9e795f : 0x896d5a,0x66504a);
    shape.tri(top[i],top[j],[0,0.107,0],0x654e48);
  }
}

// Identical random seed for a given map, but distinct silhouettes at every deposit.
function stone(shape,rng,x,z,r,h) {
  const n = 5+floor(rng()*3), phase = rng()*TAU;
  const ring = circle(x,0.033,z,r,n,phase,0.78+rng()*0.4);
  const waist = [], crown = [];
  const dx = (rng()-0.5)*r*0.31, dz = (rng()-0.5)*r*0.31;
  for (const p of ring) {
    const a = (p[0]-x)*(0.85+0.26*rng()), b = (p[2]-z)*(0.85+0.26*rng());
    p[0] = x+a;
    p[2] = z+b;
    const k = 0.39 + rng()*0.25;
    waist.push([x+a*0.85,h*(0.39+0.29*rng()),z+b*0.85]);
    crown.push([x+a*k+dx,h*(0.78+0.19*rng()),z+b*k+dz]);
  }
  const hue = [0x69677a,0x62657b,0x777485,0x606377][floor(rng()*4)];
  shape.band(ring,waist,0x383649,0x54556e);
  shape.band(waist,crown,0x54556e,hue);
  for (let i=0;i<n;i++)
    shape.tri(crown[i],crown[(i+1)%n],[x+dx,h,z+dz],hue,0x848499,0x9692a3);
}

function prism(shape,rng,x,z,r,h,dx,dz) {
  const n = 6, phase = rng()*TAU;
  const base = circle(x,0.024,z,r*0.85,n,phase);
  const lower = circle(x+dx*0.3,h*0.25,z+dz*0.3,r*1.03,n,phase);
  const shoulder = circle(x+dx,h*0.83,z+dz,r,n,phase);
  const point = [x+dx-r*0.19,h,z+dz-r*0.24];
  for (const p of shoulder) p[1] += h*(rng()-0.5)*0.105;
  shape.band(base,lower,0xb85606,0xe48b08);
  for (let i=0;i<n;i++) {
    const j = (i+1)%n;
    const bright = [0xffba05,0xffd41d,0xffb606,0xffcc16,0xffde31,0xffad08][i];
    shape.face(lower[i],lower[j],shoulder[j],shoulder[i],0xe18603,bright);
    shape.tri(shoulder[i],shoulder[j],point,bright,0xffdd25,i%3 ? 0xfff580 : 0xfffdde);
  }
}

function oreVein(seed) {
  const rocks = new Shape(), crystals = new Shape(), rng = random(seed);
  earth(rocks,rng,1.74,1.66);
  for (let i=0;i<10;i++) {
    const angle = (i+0.08+rng()*0.31)*TAU/10;
    const r = 1.13 + rng()*0.16;
    const h = 0.36+0.55*rng()-cos(angle)*0.24;
    stone(rocks,rng,sin(angle)*r,cos(angle)*r,0.348+0.19*rng(),h);
  }
  for (let i=0;i<16;i++) {
    const a = rng()*TAU, r = 1.32+0.35*rng();
    stone(rocks,rng,r*sin(a),r*cos(a),0.08+rng()*0.129,0.107+0.111*rng());
  }
  prism(crystals,rng,-0.047,-0.222,0.553,2.327,0.13,-0.08);
  prism(crystals,rng,-0.593,0.242,0.362,1.497,-0.237,0.055);
  prism(crystals,rng,0.48,0.314,0.334,1.438,0.222,0.127);
  prism(crystals,rng,0.095,0.787,0.31,0.982,-0.081,0.063);
  prism(crystals,rng,0.578,-0.511,0.259,1.602,0.24,-0.08);
  prism(crystals,rng,-0.628,-0.571,0.273,1.151,-0.083,-0.055);
  return {rocks,crystals};
}

function hollowDiamond() {
  const s = new Shape();
  const square = (z,r) => [[r,0,z],[0,r,z],[-r,0,z],[0,-r,z]];
  const outerBack = square(-0.095,0.593), outerFront = square(0.071,0.593);
  const front = square(0.113,0.545), inner = square(0.113,0.404);
  const innerBack = square(-0.095,0.381);
  s.band(outerBack,outerFront,0x008990,0x12dacc);
  s.band(outerFront,front,mint,0xc3fff5);
  s.band(front,inner,0x91fff0,mint);
  s.band(inner,innerBack,0x0ddcba,0x008583);
  s.band(innerBack,outerBack,mint);
  return s;
}

function chest() {
  const box = new Shape(), lid = new Shape(), cargo = new Shape();
  // The bottom crate can remain empty and open after supplies are collected.
  box.box(dark,0,0,0,1.526,0.105,1.066,0.067);
  box.box(0x624f4a,0,0.078,0,1.411,0.03,0.944);
  for (const s of [-1,1]) {
    box.box(ivory,0,0.056,s*0.49,1.493,0.505,0.104,0.034,0.025);
    box.box(ivory,s*0.711,0.056,0,0.115,0.505,0.946,0.026,0.023);
    box.box(sand,s*0.77,0.112,0,0.018,0.352,0.652);
    for (const k of [-1,1])
      box.span(ivory,[s*0.785,0.29-k*0.138,-0.288],[s*0.785,0.29+k*0.138,0.288],0.063,0.026);
    box.box(navy,s*0.42,0.002,0,0.162,0.094,1.105,0.015);
    for (const sign of [-1,1]) {
      box.box(navy,s*0.42,0.052,sign*0.537,0.162,0.517,0.084,0.018,0.017);
      box.box(0xf89007,s*0.681,0.037,sign*0.455,0.237,0.199,0.237,0.038,0.032);
    }
    box.box(sand,0,0.112,s*0.544,0.675,0.356,0.029);
    for (const side of [-1,1]) for (const k of [-1,1]) {
      const x = 0.144*side;
      box.span(ivory,[x-0.135,0.29-k*0.13,s*0.566],[x+0.135,0.29+k*0.13,s*0.566],0.048,0.037);
    }
  }
  // Lid origin is the rear hinge rather than the center of its bounding box.
  lid.box(sand,0,-0.021,0.53,1.503,0.058,1.068,0.046);
  lid.box(ivory,0,0.012,0.53,1.562,0.215,1.123,0.053,0.041);
  for (const side of [-1,1]) {
    lid.box(navy,0.42*side,-0.006,0.53,0.168,0.261,1.154,0.019,0.023);
    lid.box(sand,0,0.224,0.53+side*0.269,0.648,0.014,0.043);
    for (const end of [-1,1])
      lid.box(honey,side*0.69,0.002,0.53+0.463*end,0.238,0.244,0.274,0.047,0.034);
  }
  lid.box(0xd87b0c,0,-0.106,1.117,0.237,0.248,0.083,0.018,0.017);
  lid.box(0x71462f,0,-0.067,1.166,0.166,0.158,0.034,0.013);
  lid.box(gold,0,0.006,1.188,0.142,0.066,0.044,0.01);
  lid.box(whiteGold,0,0.017,1.207,0.085,0.034,0.014);
  // The upper lid reveals the same gold resource that is credited on collection.
  const rng = random(136);
  for (const x of [-0.381,0,0.381]) for (const z of [-0.182,0.182])
    prism(cargo,rng,x,z,0.174,0.35+rng()*0.103,0.017,-0.014);
  return {box,lid,cargo};
}

function arc(shape,y,r1,r2,angle,extent,n,color) {
  for (let i=0;i<n;i++) {
    const a = angle + i*extent/n, b = a+extent/n;
    shape.face([r2*sin(a),y,r2*cos(a)],[r2*sin(b),y,r2*cos(b)],
      [r1*sin(b),y,r1*cos(b)],[r1*sin(a),y,r1*cos(a)],color);
  }
}

function signalRelay() {
  const body = new Shape(), lights = new Shape(), charge = new Shape();
  body.drum(navy,0,0,0,1.018,0.153,0.989,24);
  body.drum(dark,0,0.141,0,0.844,0.044,0.825,24);
  body.drum(steel,0,0.168,0,0.619,0.065,0.582,18);
  body.drum(navy,0,0.222,0,0.471,0.103,0.446);
  body.drum(dark,0,0.303,0,0.321,0.3,0.31);
  body.drum(navy,0,0.568,0,0.536,0.202,0.566,10);
  body.drum(ivory,0,0.759,0,0.483,0.449,0.46,10);
  body.drum(sand,0,1.205,0,0.46,0.041,0.409,10);
  body.drum(dark,0,1.232,0,0.277,0.081,0.256,8);
  body.drum(gold,0,1.306,0,0.248,0.1,0.222,8);
  body.drum(navy,0,1.391,0,0.164,0.396,0.115,8);
  body.drum(honey,0,1.774,0,0.127,0.094,0.132,8);
  for (let i=0;i<8;i++) arc(body,0.155,0.81,0.983,i*TAU/8-0.015,0.03,1,dark);
  for (let i=0;i<4;i++) arc(lights,0.188,0.654,0.795,i*TAU/4+0.086,TAU/4-0.172,8,0xffffff);
  arc(charge,0.191,0.858,0.97,0,TAU,48,whiteGold);
  for (let i=0;i<3;i++) {
    const yaw = TAU*i/3 + Math.PI/3;
    body.at(0,0,0,yaw,() => {
      body.box(navy,0,0,1.074,0.54,0.218,0.426,0.077,0.036);
      body.loft([
        rectangle(0,0.2,1.066,0.41,0.369,0.049),
        rectangle(0,0.33,1.001,0.367,0.345,0.047),
        rectangle(0,0.868,0.723,0.357,0.342,0.046),
        rectangle(0,0.966,0.658,0.285,0.272,0.043)
      ],ivory);
      body.box(ivory,0,0.683,0.482,0.282,0.271,0.39,0.053,0.055);
      body.span(dark,[-0.001,0.359,1.172],[-0.001,0.839,0.922],0.068,0.195);
    });
    lights.at(0,0,0,yaw,()=>lights.span(0xffffff,[0,0.409,1.158],[0,0.779,0.966],0.06,0.103));
    body.at(0,0,0,yaw+Math.PI/3,() => {
      body.box(navy,0,0.565,0.513,0.287,0.509,0.156,0.031,0.036);
      body.box(gold,0,0.649,0.602,0.13,0.28,0.051,0.016,0.01);
    });
  }
  return {body,lights,charge};
}

function leaves(s,rng,x,z,size,biome) {
  const colors = biome==='mesa' ? [0x91a446,0xb4ba4c,0xc9b74c]
    : biome==='highland' ? [0x378971,0x5ba773,0x97c05c]
    : [0x6e9e2e,0x8dbd2f,0xb3ce32];
  for (let j=0;j<9;j++) {
    const a = TAU*j/9+rng()*0.317;
    const length = size*(0.59+rng()*0.53);
    const shade = colors[j%3];
    s.at(x,0.025,z,a,() => {
      const p = [0,0,0], q = [0,0.86*length,0.492*length];
      const tip = [0,length*(0.526+rng()*0.39),0.932*length];
      for (const sign of [-1,1]) {
        const edge = [sign*size*0.212,length*0.591,0.512*length];
        const left = sign>0 ? q : edge, right = sign>0 ? edge : q;
        s.tri(p,left,right,0x37542e,shade,0x689033);
        s.tri(tip,right,left,shade,0x749634,shade);
      }
    });
  }
}

function overgrowth(s,rng,x,z,r,biome) {
  const leaf = biome==='highland' ? [0x32674c,0x598e59,0x9cbc63]
    : biome==='mesa' ? [0x636327,0x9b9c32,0xd3c645] : [0x3f641e,0x76a321,0xc0cf38];
  for (let i=0;i<7;i++) {
    const a = i*TAU/7, h = (0.696+rng()*0.377)*r;
    const dx = sin(a)*r, dz = cos(a)*r;
    const ring = circle(x+dx*0.514,h*0.598,z+dz*0.514,r*(0.392+rng()*0.101),5,a);
    const peak = [x+dx*0.391,h,z+dz*0.391];
    for (let j=0;j<ring.length;j++) {
      const k = (j+1)%ring.length;
      s.tri(ring[j],ring[k],peak,leaf[1],leaf[1],leaf[2]);
      s.tri(ring[k],ring[j],[x+dx*0.216,0.061,z+dz*0.216],leaf[1],leaf[0],leaf[0]);
    }
  }
  leaves(s,rng,x,z,r*1.327,biome);
}

function brokenTransport(seed,biome) {
  const s = new Shape(), rng = random(seed);
  earth(s,rng,1.711,1.588);
  const shell = 0x535364, edge = 0x736977;
  const slice = (z,y,w,h) => Array.from({length:12},(_,i) => {
    const a = TAU*i/12;
    return [w*cos(a),y+h*sin(a),z];
  });
  // A real opening in the starboard skin exposes the internal hoops and dark lining.
  const aft = slice(-0.419,0.503,0.505,0.475);
  const fore = slice(0.391,0.487,0.495,0.465);
  s.loft([slice(-1.404,0.491,0.169,0.168),slice(-1.132,0.526,0.331,0.293),aft],shell);
  s.loft([slice(-0.47,0.49,0.307,0.286),slice(0.427,0.49,0.295,0.277)],0x241e23);
  for (let i=3;i<=10;i++) s.face(aft[i],aft[i+1],fore[i+1],fore[i],shell);
  const tear = [[-0.411,0.841],[-0.309,1.167],[-0.254,1.037],[-0.147,1.193],
    [0.043,1.064],[0.158,1.194],[0.238,1.126],[0.321,0.93],[0.386,0.776]];
  const lip = (z,a,scale=1) => [cos(a)*0.489*scale,0.49+sin(a)*0.472*scale,z];
  for (let i=0;i<tear.length-1;i++) {
    const [z,a] = tear[i], [w,b] = tear[i+1];
    s.face(lip(z,a),lip(z,Math.PI/2),lip(w,Math.PI/2),lip(w,b),shell);
    s.face(lip(z,a-0.067,0.977),lip(z,a),lip(w,b),lip(w,b-0.067,0.977),0xbd8a52);
    s.face(lip(z,a-0.067,0.846),lip(z,a-0.067,0.977),lip(w,b-0.067,0.977),lip(w,b-0.067,0.846),0x59402a);
  }
  for (const z of [-0.411,-0.162,0.103,0.381]) {
    const rim = abs(z)>0.3 ? 0.517 : 0.445;
    const a = slice(z-0.024,0.494,rim,rim*0.963);
    const b = slice(z+0.021,0.494,rim,rim*0.963);
    const inside = slice(z+0.021,0.494,rim-0.057,rim*0.963-0.051);
    s.band(a,b,0x9a7860);
    s.band(b,inside,0xb59778);
  }
  const rim = slice(0.545,0.477,0.491,0.461);
  const roof = slice(0.702,0.469,0.465,0.457);
  const hood = slice(1.041,0.371,0.372,0.316);
  const nose = slice(1.203,0.336,0.319,0.253);
  s.loft([fore,rim],shell);
  s.band(rim,roof,ivory);
  s.band(roof,hood,ivory);
  s.band(hood,nose,ivory);
  s.loft([nose,slice(1.327,0.327,0.289,0.229),slice(1.473,0.319,0.171,0.147)],navy);
  s.face([0.485,0.441,0.527],[0.509,0.612,0.417],[0.462,0.583,0.302],
    [0.475,0.432,0.36],honey);
  s.face([0.428,0.434,-0.953],[0.43,0.564,-0.953],[0.497,0.557,-0.501],
    [0.498,0.404,-0.501],honey);
  for (let i=0;i<6;i++) {
    const a = roof[i], b = roof[i+1], c = hood[i+1], d = hood[i];
    const pane = (u,v,f) => {
      const pt = a.map((val,k)=>(val*(1-u)+b[k]*u)*(1-v)+(d[k]*(1-u)+c[k]*u)*v);
      return [pt[0]*f,0.42+(pt[1]-0.42)*f,pt[2]+0.008];
    };
    s.face(pane(0,0.04,1.03),pane(1,0.04,1.03),pane(1,0.945,1.03),pane(0,0.945,1.03),navy);
    s.face(pane(0.078,0.123,1.049),pane(0.928,0.123,1.049),
      pane(0.928,0.861,1.049),pane(0.078,0.861,1.049),0xffd536,0xc87411);
  }
  s.box(sand,-0.041,0.923,0.073,0.274,0.105,0.465,0.04,0.026);
  s.box(ivory,-0.041,1.017,0.073,0.213,0.018,0.395,0.023,0.008);
  // The tail fin and swept remnants use separate panels, exposing a break in the wing.
  const fin = (x,data) => data.map(([z,y])=>[x,y,z]);
  const finSides = [[-0.572,0.737],[-1.19,0.679],[-1.422,1.354],[-1.385,1.42],[-1.085,1.39]];
  s.loft([fin(-0.058,finSides),fin(0.058,finSides)],navy);
  for (const k of [0,1]) {
    const z = -0.86-0.1*k, y = 1.04+0.157*k;
    s.face([0.06,y,z],[0.06,y,z-0.403],[0.06,y+0.073,z-0.42],[0.06,y+0.073,z-0.049],gold);
    s.face([-0.06,y,z-0.403],[-0.06,y,z],[-0.06,y+0.073,z-0.049],[-0.06,y+0.073,z-0.42],gold);
  }
  function wing(x0,x1,c,drop=0,broken=false) {
    const edgeAt = (x,y,k) => [[x,y,0.584-0.242*abs(x)-k],[x,y,-0.321+0.017*abs(x)+k]];
    const layer = (y,k=0) => {
      const a = edgeAt(x0+k,y-0.039*abs(x0),k);
      const b = edgeAt(x1-k,y-0.039*abs(x1),k);
      if (broken) b[0][0]-=0.102;
      return [a[0],b[0],b[1],a[1]];
    };
    s.loft([layer(0.16-drop),layer(0.279-drop),layer(0.304-drop,0.013)],c);
  }
  wing(-1.037,-0.917,ivory);
  wing(-0.917,-0.169,shell);
  wing(0.172,0.788,shell);
  wing(0.788,1.017,ivory,0,true);
  s.at(0.006,0,-0.031,0.049,()=>{
    wing(1.041,1.277,shell,0.063);
    wing(1.277,1.406,honey,0.063);
    wing(1.406,1.584,navy,0.063,true);
    s.box(edge,1.153,0.196,-0.207,0.146,0.017,0.091,0.012);
  });
  for (const sign of [-1,1]) {
    const x = sign*0.513;
    s.span(shell,[x,0.53,-0.952],[x,0.535,-0.313],0.446,0.446,10);
    s.span(ivory,[x,0.535,-0.469],[x,0.535,-0.306],0.461,0.461,10);
    s.span(dark,[x,0.535,-0.31],[x,0.535,-0.29],0.354,0.354,10);
    for (let i=0;i<6;i++) {
      const a = i*TAU/6;
      s.span(navy,[x,0.535,-0.276],[x+0.144*cos(a),0.535+0.144*sin(a),-0.276],0.038,0.029);
    }
    s.span(edge,[x,0.535,-0.292],[x,0.535,-0.243],0.133,0.133,8);
  }
  for (const [x,z,r] of [[-0.61,0.692,0.522],[-0.713,-0.73,0.5],[-0.957,0.046,0.33],
    [0.547,0.727,0.494],[0.838,-0.625,0.479],[0.931,-0.923,0.271],[-0.223,-1.155,0.359]]) {
    overgrowth(s,rng,x,z,r,biome);
  }
  for (let i=0;i<24;i++) {
    const a = TAU*rng(), k = 1.08+rng()*0.46;
    const x = sin(a)*k, z = cos(a)*k;
    if (i%4===0) s.at(x,0.051,z,a,()=>s.box(i%8===0 ? ivory : steel,0,0,0,0.14,0.061,0.273,0.022));
    else stone(s,rng,x,z,0.085+0.145*rng(),0.099+0.141*rng());
  }
  return s;
}

function arrow(s,z,width) {
  const y = 0.051;
  const a = [-width,y,z+0.219], b = [0,y,z-0.209], c = [width,y,z+0.219];
  const back = p => [p[0],p[1],p[2]-0.207];
  s.face(a,b,back(b),back(a),gold);
  s.face(b,c,back(c),back(b),gold);
}

function bridgePier(s, x, z) {
  s.box(dark,x,-0.943,z,0.777,0.985,0.806,0.098,0.038);
  s.box(navy,x,0.035,z,0.72,0.239,0.731,0.091,0.052);
  s.box(ivory,x,0.253,z,0.542,0.991,0.567,0.066,0.061);
  s.box(honey,x,1.227,z,0.392,0.126,0.433,0.051,0.026);
  for (const sign of [-1,1]) {
    s.box(navy,x,0.367,z+sign*0.273,0.286,0.634,0.074,0.024);
    s.box(gold,x,0.431,z+sign*0.303,0.165,0.497,0.058,0.017);
    s.box(navy,x+sign*0.261,0.367,z,0.08,0.634,0.286,0.024);
    s.box(gold,x+sign*0.298,0.431,z,0.056,0.497,0.162,0.017);
  }
}

function bridgeSpan(width,depth,index,count,rng) {
  const s = new Shape();
  const half = depth/2, edge = width/2;
  const start = index===0, end = index===count-1;
  const rail = 0x2850b5, brace = 0x2e4182;
  // Extend under the bank, with a flush top so units keep their ordinary y=0 pose.
  const apron = min(1.908,depth*0.53);
  const a = -half+(start ? apron:0), b = half-(end ? apron:0);
  s.box(0x694331,0,-0.305,0,width+0.183,0.271,depth,0);
  const boards = max(1,Math.round((b-a)/0.623));
  const step = (b-a)/boards;
  for (let j=0;j<boards;j++) {
    const z = a+(j+0.5)*step, y = 0.02+rng()*0.006;
    const paint = [0xc47e48,0xde995b,0xd68f54,0xd69359][floor(rng()*4)];
    s.box(paint,0,-0.101,z,width-0.036,0.101+y,step-0.017,0,0.024);
    for (const sign of [-1,1]) {
      s.drum(steel,sign*(edge-0.384),y-0.004,z,0.079,0.031,0.069,8);
      const grain = 0.45 + rng()*0.824;
      s.box(0xb67340,sign*width*(0.177+rng()*0.128),y,z+(rng()-0.5)*step*0.587,grain,0.003,0.016);
    }
  }
  for (const sign of [-1,1]) {
    const x = sign*(edge+0.077);
    s.box(dark,x,-0.473,0,0.389,0.563,depth);
    s.box(rail,x,0.057,0,0.226,0.207,depth);
    s.box(rail,x,0.787,0,0.269,0.206,depth,0,0.027);
    const n = 2*max(1,Math.round(depth/2.08));
    for (let j=0;j<n;j++) {
      const p = j%2===0 ? 0.192 : 0.861;
      const q = j%2===0 ? 0.861 : 0.192;
      s.span(brace,[x,p,-half+j*depth/n],[x,q,-half+(j+1)*depth/n],0.146,0.184);
      s.span(steel,[x-0.146,p,-half+j*depth/n],[x+0.146,p,-half+j*depth/n],0.127,0.127,8);
    }
    if (!start) {
      s.box(navy,x,-0.746,-half,0.384,1.77,0.299,0.029,0.019);
      s.box(rail,x,0.788,-half,0.374,0.246,0.35,0.019,0.02);
    }
  }
  for (const direction of [-1,1]) {
    if (direction===-1 ? !start : !end) continue;
    s.at(0,0,direction*half,direction===1 ? 0 : Math.PI,() => {
      const center = (0.271-apron)/2;
      s.box(navy,0,-0.289,center,width+0.051,0.327,apron+0.271,0,0.031);
      for (const sign of [-1,1]) {
        s.box(steel,sign*(edge-0.248),-0.003,center,0.461,0.048,apron+0.273,0,0.011);
        bridgePier(s,sign*(edge+0.089),-0.182);
      }
      arrow(s,-apron*0.638,min(width*0.231,1.121));
      arrow(s,-apron*0.196,min(width*0.231,1.121));
    });
  }
  return s;
}

function buildingSocket(w,d,biome) {
  const base = new Shape(), paint = new Shape();
  const rng = random(1492);
  const cols = max(2,Math.round(w/0.791)), rows = max(2,Math.round(d/0.791));
  const sx = w/cols, sz = d/rows, k = min(1,min(w,d)/3);
  base.box(0x615861,0,0.002,0,w-0.124*k,0.021,d-0.124*k,0.162*k);
  for (let j=0;j<rows;j++) for (let i=0;i<cols;i++) {
    const x = -w/2+sx*(i+0.5), z = -d/2+sz*(j+0.5);
    const outer = !i || !j || j===rows-1 || i===cols-1;
    const colors = outer ? [0x8a8080,0x81787a,0x948685] : [0x806f6a,0x766563,0x806f68];
    base.box(colors[floor(rng()*3)],x,0.014,z,sx-0.014*k,0.036+0.013*rng(),
      sz-0.014*k,outer ? 0.049*k:0.017*k,0.012*k);
  }
  for (const sign of [-1,1]) {
    for (const end of [-1,1]) {
      const x = sign*(w/2-0.349*k), z = end*(d/2-0.369*k);
      base.at(x,0.045,z,end===1 ? 0:Math.PI,() => {
        base.box(navy,0,0,0,0.683*k,0.151*k,0.728*k,0.075*k,0.032*k);
        base.loft([rectangle(0,0.124*k,0,0.542*k,0.619*k,0.066*k),
          rectangle(0,0.722*k,-0.076*k,0.409*k,0.474*k,0.051*k),
          rectangle(0,0.762*k,-0.076*k,0.353*k,0.414*k,0.059*k)],ivory);
        base.box(navy,0,0.76*k,-0.08*k,0.157*k,0.026*k,0.273*k,0.021*k);
        base.loft([rectangle(0,0.203*k,0.289*k,0.307*k,0.068*k,0.012*k),
          rectangle(0,0.651*k,0.182*k,0.242*k,0.068*k,0.011*k)],dark);
        base.loft([rectangle(0,0.256*k,0.309*k,0.182*k,0.046*k,0.009*k),
          rectangle(0,0.604*k,0.222*k,0.143*k,0.046*k,0.009*k)],gold);
      });
      leaves(base,rng,x-sign*0.591*k,z,0.204*k,biome);
    }
    for (const across of [false,true]) {
      const len = (across ? w:d)-1.438*k;
      const side = (across ? d:w)/2-0.549*k;
      const n = max(2,Math.round(len/(0.749*k)));
      const l = len/n;
      for (let j=0;j<n;j++) {
        const u = -len/2+l*(j+0.5);
        paint.box(gold,across ? u : sign*side,0.068,across ? sign*side:u,
          across ? l*0.671:0.126*k,0.012,across ? 0.126*k:l*0.671);
      }
    }
  }
  return {base,paint};
}

// Contacts share one mesh. A soft vertex-alpha fringe works even when the sun
// shadow map has been switched off on a slower device.
function contactLayer(placements, own) {
  if (!placements.length) return null;
  const positions = [], colors = [];
  const tint = new T.Color(0x252136);
  for (const [radius,alpha] of [[0,0.39],[0.605,0.276],[1,0]]) {
    const count = radius ? 20:1;
    for (let i=0;i<count;i++) {
      positions.push(radius*sin(TAU*i/count),0,radius*cos(TAU*i/count));
      colors.push(tint.r,tint.g,tint.b,alpha);
    }
  }
  const indices = [];
  for (let i=0;i<20;i++) {
    const a = 1+i, b=1+(i+1)%20;
    indices.push(0,a,b,a,a+20,b+20,a,b+20,b);
  }
  const geo = own(new T.BufferGeometry());
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  geo.setIndex(indices);
  const mat = own(new T.MeshBasicMaterial({
    name:'Field contact',vertexColors:true,transparent:true,depthWrite:false
  }));
  const mesh = own(new T.InstancedMesh(geo,mat,placements.length));
  mesh.name = 'Field contacts';
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.raycast = () => {};
  mesh.visible = false;
  return mesh;
}

export function createProps(scene,map) {
  const root = new T.Group();
  root.name = 'Field props';
  const props = [], shadows = [], resources = new Set();
  const own = item => { resources.add(item); return item; };
  const solid = (name,options={}) => own(new T.MeshStandardMaterial({
    name,vertexColors:true,roughness:0.694,metalness:0.018,...options
  }));
  const enamel = solid('Field enamel');
  const spent = solid('Empty crate',{color:0xb3aaa4,roughness:0.91});
  const crystal = solid('Sunstone',{roughness:0.283,emissive:0xff9308,emissiveIntensity:0.123});
  const beacon = solid('Unclaimed beacon',{emissive:0x0ccbb5,emissiveIntensity:0.319,roughness:0.305});
  const neutral = solid('Relay lights',{color:mint,emissive:mint,emissiveIntensity:0.38});
  const team = solid('Relay ownership',{emissiveIntensity:0.312});
  const amber = solid('Socket paint',{emissive:0xffc600,emissiveIntensity:0.29});
  let disposed = false, playerColor, fog;
  let crate, relay, diamond;

  function object(parent,name,source,material=enamel,shadows=true) {
    const geo = source.isBufferGeometry ? source : own(source.geometry());
    const mesh = new T.Mesh(geo,material);
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    mesh.name = name;
    parent.add(mesh);
    return mesh;
  }

  function placement(name,x,z,rx=0,rz=rx) {
    const node = new T.Group();
    node.name = name;
    node.position.set(x,0,z);
    node.visible = false;
    root.add(node);
    const item = {node,index:floor(z)*map.w+floor(x)};
    props.push(item);
    if (rx) shadows.push({node,matrix:new T.Matrix4().makeScale(rx,1,rz).setPosition(x,0.01,z)});
    return item;
  }

  for (const [index,vein] of (map.veins??[]).entries()) {
    const size = (vein.r??1.65)/1.65;
    const item = placement('Ore vein '+index,vein.x,vein.z,1.976*size);
    const seed = map.seed+index*12083;
    const {rocks,crystals} = oreVein(seed);
    item.node.rotation.y = (random(seed)()-0.5)*0.921;
    item.node.scale.setScalar(size);
    object(item.node,'Broken slate',rocks);
    const ore = object(item.node,'Gold crystals',crystals,crystal);
    let observed = false;
    item.update = (sim,t,live) => {
      // On loading an explored map, initialize from its saved depletion state.
      // Once drawn, keep the last observed amount outside current vision.
      if (!live && observed) return;
      observed = true;
      const current = sim?.veins?.[index] ?? vein;
      const fraction = clamp((current.amount??1)/max(1,current.initial??vein.amount??1));
      ore.visible = fraction>0;
      item.pickId = ore.visible ? (current.id ?? -1-index) : null;
      ore.scale.y = 0.246 + 0.754*Math.sqrt(fraction);
    };
  }

  for (const [index,site] of (map.sites??[]).entries()) {
    const {x,z,kind} = site;
    if (kind==='wreck') {
      const item = placement('Wreck '+index,x,z,1.884,1.746);
      const seed = map.seed+index*104729;
      item.node.rotation.y = -0.712+random(seed)()*0.355;
      object(item.node,'Abandoned transport',brokenTransport(seed,map.biome));
      continue;
    }
    const isRelay = kind==='relay';
    const item = placement(kind+' '+index,x,z,isRelay ? 1.53:1.219,isRelay ? 1.53:0.983);
    const {node} = item;
    diamond ??= own(hollowDiamond().geometry());
    const marker = object(node,'Signal diamond',diamond,beacon,false);
    item.marker = marker;
    marker.receiveShadow = false;
    marker.rotation.order = 'YXZ';
    let applyState;
    if (isRelay) {
      if (!relay) {
        const parts = signalRelay();
        relay = {body:own(parts.body.geometry()),lights:own(parts.lights.geometry()),charge:parts.charge};
      }
      object(node,'Relay tripod',relay.body);
      const strips = object(node,'Relay light strips',relay.lights,neutral,false);
      // Each site needs its own draw range, even when their fixed meshes are shared.
      const charge = object(node,'Charge arc',relay.charge,amber,false);
      applyState = (captured,progress) => {
        strips.material = captured ? team : neutral;
        charge.visible = !captured && progress>0;
        charge.geometry.setDrawRange(0,6*Math.ceil(progress*48));
      };
    } else {
      if (!crate) {
        const parts = chest();
        crate = {body:own(parts.box.geometry()),lid:own(parts.lid.geometry()),cargo:own(parts.cargo.geometry())};
      }
      const lower = object(node,'Supply box',crate.body);
      const upper = object(node,'Upper supplies',crate.body);
      const latch = object(node,'Lower lid',crate.lid);
      const top = object(node,'Upper lid',crate.lid);
      const cargo = object(node,'Cached ore',crate.cargo,crystal,false);
      latch.position.set(0,0.561,-0.53);
      upper.position.set(0,0.813,-0.028);
      top.position.set(0,1.374,-0.558);
      cargo.position.set(0,0.888,-0.028);
      applyState = (captured,progress) => {
        upper.visible = top.visible = !captured;
        lower.material = latch.material = captured ? spent:enamel;
        cargo.visible = !captured && progress>0.295;
        latch.rotation.x = captured ? -2.472 : 0;
        top.rotation.x = -1.33*smooth(progress,0.295,0.967);
      };
    }
    let captured = false, progress = 0, observed = false;
    item.update = (sim,t,live) => {
      if (live || !observed) {
        observed = true;
        const current = sim?.sites?.[index] ?? site;
        captured = Boolean(current.captured || current.team===0);
        item.pickId = captured ? null : (current.id ?? -1000-index);
        progress = clamp(current.progress??0);
      }
      applyState(captured,progress);
      marker.visible = !captured;
      if (captured) return;
      const phase = live ? t*1.84+index*1.824 : 0;
      marker.material = live ? beacon : enamel;
      // At the play camera's 47° elevation the opened lid projects above the crate.
      const opening = isRelay ? 0 : smooth(progress,0.295,0.967);
      marker.position.y = (isRelay ? 2.864 : 3.547+0.957*opening) + 0.072*sin(phase*1.56);
      marker.rotation.y = 0.328+0.517*sin(phase);
      marker.rotation.x = -0.648+0.046*cos(phase*1.56);
      marker.scale.setScalar((site.target ? 1.115:0.847)*(1-0.42*opening));
    };
  }

  for (const [index,bridge] of (map.bridges??[]).entries()) {
    const {x,z,w,d} = bridge;
    const across = w>d, length = max(w,d), width = min(w,d);
    const n = max(2,Math.ceil(length/4)), size = length/n;
    const rng = random(map.seed+index*613);
    for (let i=0;i<n;i++) {
      const offset = -length/2+(i+0.5)*size;
      const cx = across ? x+offset:x, cz = across ? z:z+offset;
      const item = placement('Bridge '+index+' span '+i,cx,cz);
      item.node.rotation.y = across ? Math.PI/2:0;
      object(item.node,'Plank deck and trusses',bridgeSpan(width,size,i,n,rng));
      // A span is scenery. Uncover it as its first passable tile comes into view,
      // then let the shared shroud grade the rest of the span like the banks.
      const boundX = (across ? size:width)/2, boundZ = (across ? width:size)/2;
      item.tiles = [];
      for (let v=floor(cz-boundZ);v<cz+boundZ;v++)
        for (let u=floor(cx-boundX);u<cx+boundX;u++) item.tiles.push(v*map.w+u);
    }
  }

  const contacts = contactLayer(shadows,own);
  if (contacts) root.add(contacts);
  const socket = new T.Group();
  socket.name = 'Suggested foundation';
  socket.visible = false;
  root.add(socket);
  scene.add(root);
  let requested = false, socketIndex, sw=0, sd=0;
  function showSocket() {
    socket.visible = requested && (!fog || fog[socketIndex]===2);
  }
  function hideSocket() {
    requested = false;
    socket.visible = false;
  }
  function setSocket(x,z,w,d) {
    if (disposed) return;
    if (!(w>0 && d>0 && [x,z,w,d].every(Number.isFinite))) return hideSocket();
    if (w!==sw || d!==sd) {
      for (const mesh of socket.children) {
        resources.delete(mesh.geometry);
        mesh.geometry.dispose();
      }
      socket.clear();
      const {base,paint} = buildingSocket(w,d,map.biome);
      object(socket,'Paving and corner beacons',base);
      object(socket,'Dashed perimeter',paint,amber,false);
      sw = w;
      sd = d;
    }
    socket.position.set(x,0,z);
    socketIndex = floor(z)*map.w+floor(x);
    requested = true;
    showSocket();
  }

  const hits = [], sphere = new T.Sphere(), hitPoint = new T.Vector3();
  function pick(raycaster) {
    if (disposed || !root.visible) return null;
    let best = Infinity, id = null;
    root.updateWorldMatrix(true,false);
    for (const {node,pickId,marker} of props) {
      if (!node.visible || pickId==null) continue;
      node.updateWorldMatrix(false,true);
      for (const mesh of node.children) {
        if (!mesh.visible || !raycaster.layers.test(mesh.layers)) continue;
        if (mesh===marker) {
          // The floating ring is deliberately hollow. Its center must be clickable.
          sphere.copy(marker.geometry.boundingSphere).applyMatrix4(marker.matrixWorld);
          if (raycaster.ray.intersectSphere(sphere,hitPoint)) {
            const d = hitPoint.distanceTo(raycaster.ray.origin);
            if (d>=raycaster.near && d<=raycaster.far && d<best) {
              best = d;
              id = pickId;
            }
          }
        } else {
          hits.length = 0;
          mesh.raycast(raycaster,hits);
          for (const hit of hits) if (hit.distance<best) {
            best = hit.distance;
            id = pickId;
          }
        }
      }
    }
    hits.length = 0;
    return id;
  }

  function update(sim,seconds) {
    if (disposed) return;
    const t = Number.isFinite(seconds) ? seconds : (sim?.time??0);
    fog = sim?.fog;
    const color = sim?.teamColor ?? defaultTeam;
    if (color!==playerColor) {
      team.color.set(color);
      team.emissive.copy(team.color);
      playerColor = color;
    }
    amber.emissiveIntensity = 0.322 + 0.139*sin(t*3.1);
    let dirty = false;
    for (const prop of props) {
      const vision = fog ? fog[prop.index] : 2;
      const known = Boolean(vision || (prop.tiles && prop.tiles.some(k=>fog[k])));
      if (prop.node.visible!==known) {
        prop.node.visible = known;
        dirty = true;
      }
      if (known && prop.update) prop.update(sim,t,vision===2);
    }
    if (dirty && contacts) {
      let count = 0;
      for (const {node,matrix} of shadows) if (node.visible) contacts.setMatrixAt(count++,matrix);
      contacts.count = count;
      contacts.visible = count>0;
      contacts.instanceMatrix.needsUpdate = true;
    }
    showSocket();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    root.removeFromParent();
    for (const resource of resources) resource.dispose();
    resources.clear();
    socket.clear();
    root.clear();
    props.length = shadows.length = 0;
    fog = null;
  }
  return {update,dispose,setSocket,hideSocket,pick};
}
