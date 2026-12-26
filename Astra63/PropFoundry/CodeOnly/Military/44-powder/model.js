import * as THREE from 'three';
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js';

// The Cinder Jack
export const view = [0.23, 0.425, 1];

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const C = v => new THREE.Color(v);
const TAU = Math.PI * 2;
const { sin, cos, sqrt, abs, max, min, PI } = Math;
const up = V(0, 1, 0);
const radius = y => .349 - .048 * (y / .355) ** 2;
const slope = y => -.096 * y / (.355 * .355);
const radial = (a, y = 0, r = 1) => V(r * sin(a), y, r * cos(a));
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = t => max(0, min(1, t));

// Hand-painted strips. Paired dark and light strokes bend apart around the
// eyes of the grain. Each side of the keg gets a different set of boards.
function timber(plain, rnd) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const W = 160, H = 896, count = 8;
  canvas.width = W * count;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  function line(points, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.stroke();
  }
  for (let p = 0; p < count; ++p) {
    ctx.save();
    ctx.translate(p * W, 0);
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();
    const col = ctx.createLinearGradient(0, 0, W, 0);
    const stops = plain ? ['#8d4728','#c4793e','#d49351','#bd6735','#9c4926']
                        : ['#792129','#b02e27','#ce4029','#b52920','#8a2427'];
    [0, .1, .42, .84, 1].forEach((v, i) => col.addColorStop(v, stops[i]));
    ctx.fillStyle = col;
    ctx.fillRect(0, 0, W, H);
    const kx = 35 + rnd() * 85, ky = 245 + rnd() * 425;
    const knot = p % 3 !== 1;
    const phase = rnd() * TAU;
    function grain(x, y) {
      const d = x - kx;
      const bend = knot ? 20 * Math.tanh(.21 * d) *
        Math.exp(-(((y - ky) / 70) ** 2 + (d / 48) ** 2)) : 0;
      return x + bend + 4 * sin(.011 * y + .017 * x + phase) +
        3.5 * sin(.029 * y + .015 * x + phase) + 1.2 * sin(.074 * y + phase);
    }
    for (let j = 0; j < 66; ++j) {
      const x = rnd() * W, start = rnd() * H - 90;
      const len = j < 15 ? 940 : 55 + rnd() * 300;
      const w = j < 15 ? 6 + rnd() * 12 : .8 + rnd() * 3.1;
      ctx.fillStyle = j % 2 ? 'rgba(255,180,89,.115)' : 'rgba(63,12,20,.154)';
      ctx.beginPath();
      for (let i = 0; i <= 40; ++i) {
        const y = start + len * i / 40;
        ctx.lineTo(grain(x, y), y);
      }
      for (let i = 40; i >= 0; --i) {
        const y = start + len * i / 40;
        ctx.lineTo(grain(x, y) + w * sin(PI * i / 40), y);
      }
      ctx.fill();
    }
    if (knot) {
      for (let k = 0; k < 4; ++k) {
        const ring = [];
        for (let j = 0; j <= 36; ++j) {
          const t = j * TAU / 36;
          const y = ky + (12 + 14 * k) * cos(t);
          ring.push([grain(kx,y) + (4 + 4 * k) * sin(t) * (.86 + .22 * sin(2*t)),y]);
        }
        line(ring, k % 2 ? 'rgba(255,188,98,.34)' : 'rgba(68,13,15,.55)', k ? 2.3 : 5);
      }
    }
    // Splits, scuffs and thin slivers of exposed heartwood.
    for (let j = 0; j < 10; ++j) {
      const x = rnd() * W, y = rnd() * H, n = 22 + rnd() * 126;
      const split = [[x,y],[x+3,y+n*.28],[x+1,y+n*.4],[x+6,y+n]];
      line(split, 'rgba(75,11,12,.42)', 1.8);
      line(split.slice(0,3).map(([a,b])=>[a+2,b]), 'rgba(255,190,103,.52)', 1.3);
    }
    for (let j = 0; j < 12; ++j) {
      const x = rnd() * W, y = rnd() * H, w = rnd() * 13 + 4;
      const d = (rnd()-.5) * 42;
      line([[x,y],[x+w,y+d]],'rgba(77,15,15,.36)', 2.7);
      line([[x+1,y+2],[x+w*.8,y+2+d*.8]],'rgba(255,197,110,.5)',1.4);
    }
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.name = plain ? 'Honey oak | deck' : 'Cinnabar lacquer | oak grain';
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function forgedTexture() {
  if (typeof document === 'undefined') return null;
  let state=253;
  const random = () => ((state = Math.imul(state,16807)>>>0) / 4294967296);
  const sheet=document.createElement('canvas');
  sheet.width=2048; sheet.height=224;
  const ctx=sheet.getContext('2d');
  const grad=ctx.createLinearGradient(0,65,0,147);
  for(const [v,c] of [[0,'#fdfdfd'],[.15,'#dbdee1'],[.53,'#f8f8f8'],[.8,'#f5f6f7'],[1,'#fafafa']]){
    grad.addColorStop(v,c);
  }
  ctx.fillStyle=grad;
  ctx.fillRect(0,0,sheet.width,sheet.height);
  for(let i=0;i<12;++i){
    const x = (i/12+.056/TAU)*sheet.width;
    const shadow = ctx.createRadialGradient(x,107,20,x,107,44);
    shadow.addColorStop(0,'rgba(36,18,24,.56)');
    shadow.addColorStop(1,'rgba(30,15,32,0)');
    ctx.fillStyle=shadow;
    ctx.fillRect(x-44,63,88,88);
  }
  for(let i=0;i<60;++i){
    const x=random()*sheet.width, y=73+random()*63, l=6+random()*21;
    const angle=random()>.7 ? 1.2 : .55;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    for(let j=0;j<2;++j){
      const w = random()*2+.6, len = j ? .43*l:l;
      ctx.fillStyle='rgba(44,28,35,.44)';
      ctx.beginPath();
      ctx.moveTo(0,0); ctx.lineTo(len*.47,-w); ctx.lineTo(len,0);
      ctx.lineTo(len*.62,w*.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle='rgba(255,243,200,.46)';
      ctx.beginPath();
      ctx.moveTo(0,0); ctx.lineTo(len*.47,w*.85); ctx.lineTo(len,0);
      ctx.closePath(); ctx.fill();
      ctx.translate(l*.18,4+random()*4);
    }
    ctx.restore();
  }
  const tex=new THREE.CanvasTexture(sheet);
  tex.name='Hand-forged steel | scuffing and rivet seats';
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

// A patch shares normals inside the surface, and leaves hard seams at its edge.
class Surface {
  constructor() {
    this.p = []; this.c = []; this.uv = []; this.i = [];
  }
  patch(nx, ny, fn, reverse = false) {
    const start = this.p.length / 3;
    for (let j = 0; j <= ny; ++j) for (let i = 0; i <= nx; ++i) {
      const u = i / nx, v = j / ny;
      const [p, color, s = u, t = v] = fn(u, v, i, j);
      this.p.push(...p.toArray());
      this.c.push(...color.toArray());
      this.uv.push(s, t);
      if (i && j) {
        const d = start + j * (nx + 1) + i;
        const a = d - nx - 2, b = a + 1, c = d - 1;
        if (reverse) this.i.push(a,c,b, b,c,d);
        else this.i.push(a,b,c, b,d,c);
      }
    }
    return this;
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i);
    g.computeVertexNormals();
    return g;
  }
}

export function createProp() {
  let seed = 44857;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const root = new THREE.Group();
  root.name = 'Cinder Jack | powder keg';
  function paint(name, color, roughness, metalness = 0, extra = {}) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,...extra});
  }
  function mesh(name, geo, mat, pos, axis) {
    const o = new THREE.Mesh(geo, mat);
    o.name = name;
    if (pos) o.position.copy(pos);
    if (axis) o.quaternion.setFromUnitVectors(up,axis);
    root.add(o);
    return o;
  }
  const red = timber(false,rand), oak = timber(true,rand);
  const painted = {vertexColors:true};
  const lacquer = paint('Cinnabar | chipped oak staves',red ? 0xffffff : 0xbc3323,.65,.01,{...painted,map:red});
  const deck = paint('Toasted oak | recessed heads',oak ? 0xffffff : 0xbf7539,.72,0,{...painted,map:oak});
  const edge = paint('Staves | cut heartwood and worn paint',0xffffff,.68,0,painted);
  const pitch = paint('Black pitch | seams',0x2d1720,.88);
  const iron = paint('Blued iron | planished hoops',0xffffff,.385,.59,{...painted,map:forgedTexture()});
  const steel = paint('Gunmetal | fittings',0x334355,.42,.59);
  const soot = paint('Oxidized iron | deep recess',0x1f212d,.53,.37);
  const brass = paint('Old brass | castings',0xcd7831,.37,.68);
  const gold = paint('Sunlit brass | burnished edges',0xffbc58,.305,.7);
  const bronze = paint('Brass | shaded patina',0x774027,.43,.57);

  // Turn a profile around the y axis. Duplicate the seam only for UVs.
  function turn(name, profile, n, mat, pos, axis, angle = 0) {
    const s = new Surface().patch(n,profile.length-1,(u,v,i,j) => {
      const [r,y,c = 0xffffff] = profile[j];
      const a = u * TAU + angle;
      const tint = C(c);
      if (mat === iron) tint.multiplyScalar(1 + .054 * sin(a*13) + .037 * cos(a*27));
      return [radial(a,y,r),tint];
    });
    const g = s.geometry();
    const normal = g.attributes.normal;
    for (let i = 0; i < profile.length; ++i) {
      const a = i * (n+1), b = a+n;
      const q = V().fromBufferAttribute(normal,a).add(V().fromBufferAttribute(normal,b)).normalize();
      normal.setXYZ(a,q.x,q.y,q.z); normal.setXYZ(b,q.x,q.y,q.z);
    }
    if (n <= 10) {
      const flat = g.toNonIndexed();
      flat.computeVertexNormals();
      return mesh(name,flat,mat,pos,axis);
    }
    return mesh(name,g,mat,pos,axis);
  }
  function washer(name, r, hole, y0, y1, b, n, mat, pos, axis) {
    return turn(name,[[hole,y0],[r-b,y0],[r,y0+b],[r,y1-b],[r-b,y1],
      [hole+b,y1],[hole,y1-b],[hole,y0]],n,mat,pos,axis);
  }
  function torus(name, r, wire, mat, pos, axis, n = 20) {
    const g = new THREE.TorusGeometry(r,wire,6,n);
    g.rotateX(-PI/2);
    return mesh(name,g,mat,pos,axis);
  }
  function dome(name,r,h,mat,pos,axis,n=10) {
    const g = new THREE.SphereGeometry(r,n,7);
    g.scale(1,h/r,1);
    return mesh(name,g,mat,pos,axis);
  }
  const skin = new Surface(), cuts = new Surface();
  const count = 16;
  const half = PI/count-.0024;
  const endcut = ['#ce8044','#d99853','#c57439','#ecaa64'];
  for (let i = 0; i < count; ++i) {
    const angle = i*TAU/count + .045;
    const low = -.351 - .004*rand(), high = .351 + .006*rand();
    const offset = .002 * (rand() - .5);
    const base = C(0xfff6ef).multiplyScalar(.87 + rand()*.24);
    const raw = C(endcut[i%4]);
    const plank = (i*3+Math.floor(i/8)*2)%8;
    const rows = [low,low+.004,low+.014,-.318,-.291,-.233,-.204,-.194,
      -.175,-.143,-.107,-.079,-.04,0,.032,.07,.102,.144,.177,.194,.204,.23,
      .287,.316,high-.015,high-.004,high];
    const last = rows.length - 1;
    function stave(u,j,border,inner) {
      const y = rows[j], end = !j || j === last;
      const bevel = .012 + .004*sin(j*2.7+i);
      const a = (2*u-1)*(half - (border ? 0 : bevel));
      let r = inner ? radius(y)-.029 : radius(y)+offset - (border ? .0052 : 0) -
        (end ? .004 : 0) - .0022 * (1 - a*a/(half*half));
      return radial(angle+a,y,r);
    }
    skin.patch(6,last,(u,v,k,j)=>{
      const y=rows[j];
      const a = angle+(2*u-1)*half;
      const dx=.35*Math.atan2(sin(a),cos(a));
      const badgeShadow=clamp((.18-Math.hypot(dx,(y+.023)*.91))/.08);
      const shade = .73 + .29*(y+.355)/.71 - .39*clamp(1-abs(abs(y)-.25)/.08) - .46*badgeShadow;
      return [stave(u,j,false,false),base.clone().multiplyScalar(shade),
        (plank+.025+.95*u)/8,.01+.98*(y-low)/(high-low)];
    });
    for (const side of [0,1]) {
      cuts.patch(1,last,(u,v,k,j)=>{
        const exposed = sin(j*2.13+i*4.51+side) > .62 || j===last || j===0;
        const tint = C(exposed ? 0xde914f : 0xc54725).multiplyScalar(k ? .67 : 1);
        return [stave(side,j,k,false),tint];
      },side===0);
      cuts.patch(1,last,(u,v,k,j)=>[stave(side,j,true,k),C(k?0x36161b:0x742020)],side===0);
    }
    cuts.patch(6,last,(u,v,k,j)=>[stave(u,j,true,true),C(0x68341e)],true);
    for (const j of [0,last]) {
      cuts.patch(6,7,(u,v,k,m)=>{
        const p = stave(u,j,false,false);
        if (m) {
          const f = m===7 ? 1 : .075+.133*(m-1)+.028*sin(u*5+i*2.3+m*.15);
          p.lerp(stave(u,j,true,true),f);
        }
        const factor=[1,.89,.66,.93,.8,.92,.83,.52][m];
        return [p, m===0? C(0xf39e59) : raw.clone().multiplyScalar(factor)];
      },!j);
    }
  }
  mesh('Sixteen bowed lacquer staves',skin.geometry(),lacquer);
  mesh('Individually dressed edges and end grain',cuts.geometry(),edge);
  turn('Tarred oak seam backing',Array.from({length:15},(_,i)=>{
    const h = (i-7)*.049;
    return [radius(h)-.018,h];
  }),64,pitch);
  // Quarter-sawn lid boards, jointed to the inner rim on both heads.
  for (const sign of [-1,1]) {
    const h = sign*.335;
    mesh('Recess under lid',new THREE.CylinderGeometry(.287,.287,.019,64),pitch,V(0,h-sign*.015,0));
    for (let i=0; i<6; ++i) {
      const w=.275;
      const a=-w+i*(2*w/6)+.0016,b=a+2*w/6-.0032;
      const shape = new THREE.Shape();
      for(let k=0;k<=14;++k){
        const x = lerp(a,b,k/14);
        shape[k?'lineTo':'moveTo'](x,sqrt(w*w-x*x));
      }
      for(let k=14;k>=0;--k){
        const x=lerp(a,b,k/14);
        shape.lineTo(x,-sqrt(w*w-x*x));
      }
      shape.closePath();
      const board = new THREE.ExtrudeGeometry(shape,{depth:.011,bevelThickness:.0019,
        bevelSize:.0011,bevelSegments:1,curveSegments:4});
      const g = sign>0 ? new TessellateModifier(.069,5).modify(board) : board;
      const p=g.attributes.position, col=[];
      const tint = .87 + .18 * rand();
      for (let k=0;k<p.count;k++) {
        g.attributes.uv.setXY(k,(i+.04+.92*(p.getX(k)-a)/(b-a))/8,.5+p.getY(k)/.57);
        const s=clamp((.286-Math.hypot(p.getX(k),p.getY(k)))/.067);
        const c=C(p.getZ(k)>.009 ? 0xffffff:0x7c4a34).multiplyScalar((.57+.43*s)*tint);
        if(sign>0) {
          const x = p.getX(k), y = p.getY(k);
          const ao = clamp((.143-Math.hypot(x+.066,y+.034))/.063);
          c.multiplyScalar(1-.65*ao);
        }
        col.push(c.r,c.g,c.b);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
      g.rotateX(-sign*PI/2); g.rotateY(-.39);
      mesh('Beveled oak head board',g,deck,V(0,h-sign*.011,0));
    }
    washer('Pitch gasket',.28,.262,.33,.341,.002,64,soot,V(),up.clone().multiplyScalar(sign));
    washer('Copper inner rim',.277,.269,.339,.346,.0014,64,brass,V(),up.clone().multiplyScalar(sign));
  }

  // Hoop profiles follow the taper of the barrel. The two burnished edges
  // are picked out individually, with a recessed line of warm brass.
  for (const sign of [-1,1]) {
    const axis = V(0,sign,0);
    let hoop = [
      [.203,-.009,0x151823],[.203,.007,0x25222c],[.205,.015,0x526071],
      [.210,.020,0xb0bbc2],[.214,.020,0x708599],[.217,.017,0x35445a],
      [.220,.016,0x314058],[.224,.017,0x465569],[.243,.017,0x47596c],
      [.266,.017,0x394759],[.288,.017,0x3f5266],[.295,.016,0x253446],
      [.298,.017,0x344256],[.301,.020,0x65788a],[.305,.020,0x96a6b3],
      [.311,.014,0x718094],[.313,.007,0x435064],[.313,-.009,0x242934]
    ].map(([y,d,c])=>[radius(y)+d,y,c]);
    turn('Rolled blued-iron hoop',hoop,80,iron,V(),axis);
    for (const h of [.221,.293]) {
      turn('Fine brass inlay',[[radius(h-.0026)+.015,h-.0026],
        [radius(h-.0019)+.0178,h-.0019],[radius(h+.0019)+.0178,h+.0019],
        [radius(h+.0026)+.015,h+.0026]],80,brass,V(),axis);
    }
    for(let k=0;k<12;++k){
      const a=k*TAU/12+.056;
      const y=.257*sign;
      const normal=radial(a,-slope(y)).normalize();
      const p=radial(a,y,radius(y)+.0155);
      washer('Recessed square rove',.030,.009,-.003,.004,.0018,8,soot,p,normal);
      washer('Brass rivet seat',.023,.009,.002,.007,.0015,16,bronze,p,normal);
      dome('Hammered brass stud',.0188,.0105,gold,p.clone().addScaledVector(normal,.005),normal);
    }
  }

  const hemp = paint('Hemp | twisted golden Manila rope',0xffffff,.85,0,painted);
  const twine = paint('Waxed marline | whippings',0xe4a15a,.72);
  const wick = paint('Fuse | pitch, hemp and charcoal',0xffffff,.88,0,painted);
  // Parallel-transport the frame so a turn of the handle cannot reverse the
  // winding. The dark troughs sit in between three actual helical strands.
  function rope(curve, r, twist, fuse = false) {
    const count = Math.ceil(twist*20);
    const frames = curve.computeFrenetFrames(count,false);
    const centers = curve.getSpacedPoints(count);
    const lay = new Surface();
    const ropeColors = fuse ? [0x99613d,0x634131,0xe2a953] :
      [0xe49f4e,0xc4803f,0xf6b863];
    for(let k=0;k<3;k++) {
      const strand = [];
      const dirs = [];
      for(let j=0;j<=count;++j) {
        const a = TAU * (j*twist/count + k/3);
        const v = frames.normals[j].clone().multiplyScalar(cos(a))
          .addScaledVector(frames.binormals[j],sin(a));
        strand.push(centers[j].clone().addScaledVector(v,r*.47));
        dirs.push(v);
      }
      const col = C(ropeColors[k]);
      lay.patch(9,count,(u,v,i,j) => {
        const a = TAU * u;
        const dir = strand[min(count,j+1)].clone().sub(strand[max(0,j-1)]).normalize();
        const across = dir.clone().cross(dirs[j]).normalize();
        const out = across.clone().cross(dir);
        const d = out.multiplyScalar(cos(a)).addScaledVector(across,sin(a));
        const c=col.clone();
        if (fuse) {
          c.lerp(C(0x281b25),clamp((v-.67)/.165));
          c.lerp(C(0xf64a19),clamp((v-.9)/.1)**2);
        }
        const s = .56+.48*cos(a)+.07*sin(4*a);
        c.multiplyScalar(max(.15,s) * (.96+.05*sin(j*.65+k)));
        return [strand[j].clone().addScaledVector(d,r*.54),c];
      });
    }
    const ropeGeo=lay.geometry();
    const norm=ropeGeo.attributes.normal;
    for(let a=0;a<norm.count;a+=10){
      const n=V().fromBufferAttribute(norm,a).add(V().fromBufferAttribute(norm,a+9)).normalize();
      for (const i of [a,a+9]) norm.setXYZ(i,n.x,n.y,n.z);
    }
    mesh(fuse?'Three-ply slow match':'Three-ply grip',ropeGeo,fuse?wick:hemp);
    if (!fuse) {
      for (const end of [0,1]) {
        const u = .064/curve.getLength();
        const t = end ? 1-u : u;
        const normal = curve.getTangentAt(t);
        const p = curve.getPointAt(t);
        mesh('Leather rope whipping',new THREE.CylinderGeometry(.025,.025,.032,16),bronze,p,normal);
        for (let i=-1;i<=1;i++) {
          torus('Whipping cord',.024,.0037,twine,p.clone().addScaledVector(normal,i*.008),normal,16);
        }
      }
    }
  }
  for (const side of [-1,1]) {
    const a=side*1.171;
    const ends=[];
    for(const sign of [1,-1]) {
      const y=.146*sign;
      const normal=radial(a,-slope(y)).normalize();
      const p=radial(a,y,radius(y)-.004);
      washer('Rope anchor | forged foot',.057,.013,-.008,.013,.004,8,steel,p,normal);
      washer('Rope anchor | inset collar',.048,.017,.011,.021,.003,12,soot,p,normal);
      turn('Rope anchor | flared brass mouth',[
        [.041,.015],[.044,.019],[.044,.023],[.036,.028],[.034,.036],
        [.037,.039],[.037,.043],[.033,.046],[.027,.046],[.024,.043],[.023,.014]
      ],20,brass,p,normal);
      torus('Polished socket lip',.033,.0027,gold,p.clone().addScaledVector(normal,.044),normal);
      ends.push([p.clone().addScaledVector(normal,.015),p.clone().addScaledVector(normal,.097)]);
    }
    const line = new THREE.CatmullRomCurve3([
      ...ends[0],V(.458*side,.142,.180),V(.498*side,.087,.174),
      V((side===1?.503:.5)*side,-.018,.172),V(.484*side,-.111,.168),
      V(.445*side,-.15,.171),...ends[1].reverse()
    ]);
    rope(line,.024,5.2);
  }

  // A thick brass touch-hole, set in a bolted iron shoe.
  const socket=V(-.074,.337,.005);
  washer('Touch-hole | gasket',.093,.02,-.006,.006,.003,24,soot,socket,up);
  washer('Touch-hole | octagonal foot',.089,.023,.002,.017,.004,8,steel,socket,up);
  washer('Touch-hole | countersunk well',.061,.021,.014,.022,.002,24,soot,socket,up);
  turn('Touch-hole | brass ferrule',[
    [.052,.017],[.054,.022],[.051,.03],[.042,.032],[.038,.045],
    [.043,.05],[.043,.059],[.039,.062],[.029,.062],[.024,.058],[.023,.018]
  ],28,brass,socket,up);
  torus('Touch-hole | polished rim',.035,.003,gold,socket.clone().add(V(0,.061,0)),up,24);
  for(let k=0;k<8;k++) {
    const a=TAU*k/8;
    dome('Touch-hole | pin',.008,.005,gold,socket.clone().add(radial(a,.017,.069)),up,8);
  }
  const fuse = new THREE.CatmullRomCurve3([
    V(-.074,.365,.005),V(-.081,.441,0),V(-.063,.545,-.008),V(.006,.61,.006),
    V(.097,.616,.04),V(.185,.582,.065),V(.255,.546,.084),V(.305,.54,.100)
  ]);
  rope(fuse,.021,5.2,true);

  // Cast scrimshaw badge. Bend both the relief and its shading normals around
  // the cask. The cavities in the face reveal the charcoal backing plate.
  const ivory = paint('Scrimshaw | aged whalebone',0xffffff,.48,.03,painted);
  const enamel = paint('Scrimshaw | midnight enamel',0xffffff,.58,.16,painted);
  function stamp(name, shape, z, thickness, bevel, mat, angle = 0, scale = 1, crown = false) {
    const blank = new THREE.ExtrudeGeometry(shape,{depth:thickness,
      bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:5});
    blank.scale(scale,scale,1);
    blank.rotateZ(angle);
    const g = new TessellateModifier(.044,10).modify(blank);
    const p = g.attributes.position, n = g.attributes.normal, colors = [];
    for (let i = 0; i < p.count; ++i) {
      const x = p.getX(i), y = p.getY(i), d = p.getZ(i);
      const a = x/.35;
      const dome = crown ? .009 - .39*x*x - .29*y*y : 0;
      const r = radius(y)+z+d+dome;
      const nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i);
      const tangent = (nx + (crown ? .78*x*nz : 0))*.35/r;
      const normal = V(tangent*cos(a)+nz*sin(a),ny-(slope(y)-(crown ? .58*y : 0))*nz,
        nz*cos(a)-tangent*sin(a)).normalize();
      p.setXYZ(i,r*sin(a),y,r*cos(a));
      n.setXYZ(i,normal.x,normal.y,normal.z);
      const v = clamp((y+.145)/.29);
      const f = clamp((d-.002)/(thickness+bevel-.003));
      const color = mat===ivory ?
        C(0x98532d).lerp(C(0xd19e62).lerp(C(0xe8d3a6),v),f) :
        C(0x281722).lerp(C(0x211d29),v);
      colors.push(...color.toArray());
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    mesh(name,g,mat);
  }
  function boneShape(margin) {
    const b=new THREE.Shape();
    const m=margin;
    b.moveTo(.074,-.017-m);
    b.quadraticCurveTo(.173,-.012-m,.216,-.023-m);
    b.bezierCurveTo(.225,-.056-m,.263+m,-.047-m,.267+m,-.025);
    b.quadraticCurveTo(.271+m,-.006,.253+m,0);
    b.bezierCurveTo(.278+m,.011,.27+m,.039+m,.25,.044+m);
    b.quadraticCurveTo(.225,.049+m,.216,.022+m);
    b.quadraticCurveTo(.167,.013+m,.074,.018+m);
    b.closePath();
    return b;
  }
  for(const angle of [.532,-.532,PI+.532,PI-.532]){
    stamp('Bone | dark inlay',boneShape(.006),.002,.005,.0025,enamel,angle);
    stamp('Salt-worn crossbone',boneShape(0),.008,.006,.0036,ivory,angle);
  }
  const skull = new THREE.Shape();
  skull.moveTo(.014,-.133);
  skull.lineTo(.017,-.083);
  skull.lineTo(.026,-.084);
  skull.lineTo(.029,-.126);
  skull.quadraticCurveTo(.043,-.129,.057,-.12);
  skull.lineTo(.062,-.078);
  skull.lineTo(.094,-.061);
  skull.quadraticCurveTo(.104,-.056,.100,-.037);
  skull.lineTo(.094,-.022);
  skull.bezierCurveTo(.121,.005,.133,.081,.091,.115);
  skull.bezierCurveTo(.046,.156,-.045,.158,-.091,.116);
  skull.bezierCurveTo(-.129,.081,-.126,.022,-.096,-.021);
  skull.lineTo(-.102,-.047);
  skull.quadraticCurveTo(-.103,-.061,-.088,-.067);
  skull.lineTo(-.058,-.079);
  skull.lineTo(-.054,-.121);
  skull.quadraticCurveTo(-.04,-.126,-.028,-.125);
  skull.lineTo(-.025,-.083);
  skull.lineTo(-.016,-.082);
  skull.lineTo(-.013,-.132);
  skull.quadraticCurveTo(.001,-.136,.014,-.133);
  stamp('Skull | socket shadow',skull,.013,.009,.004,enamel,0,1.067,true);
  for (const s of [-1,1]) {
    const eye=new THREE.Path();
    eye.moveTo(s*.015,.027);
    eye.quadraticCurveTo(.017*s,.037,.036*s,.043);
    eye.lineTo(.087*s,.068);
    eye.bezierCurveTo(.105*s,.046,.098*s,-.002,.071*s,-.016);
    eye.bezierCurveTo(.04*s,-.032,.011*s,-.007,.015*s,.027);
    skull.holes.push(eye);
  }
  const nose=new THREE.Path();
  nose.moveTo(-.005,-.016);
  nose.lineTo(.004,-.015);
  nose.quadraticCurveTo(.029,-.049,.018,-.056);
  nose.lineTo(0,-.051);
  nose.quadraticCurveTo(-.03,-.064,-.021,-.042);
  nose.lineTo(-.005,-.016);
  skull.holes.push(nose);
  stamp('Cinder Jack | carved death’s head',skull,.023,.012,.0043,ivory,0,1,true);
  const crack = new THREE.Shape();
  crack.moveTo(-.052,.137);
  crack.lineTo(-.038,.11);
  crack.lineTo(-.047,.107);
  crack.lineTo(-.026,.076);
  crack.lineTo(-.041,.105);
  crack.lineTo(-.032,.107);
  crack.lineTo(-.046,.138);
  crack.closePath();
  stamp('Scored brow',crack,.039,.001,.0003,enamel,0,1,true);
  const earAngle = .092/.35;
  const ear = radial(earAngle,-.056,.391);
  dome('Earring stud',.008,.006,bronze,ear,radial(earAngle));
  const earring = torus('Captain’s gold earring',.021,.0048,gold,ear.clone().add(V(.006,-.019,.002)),
    radial(.47),24);
  earring.rotateX(.18);

  const ember = paint('Fire | copper orange',0xff7125,.84,0,{emissive:0xff4007,emissiveIntensity:1.25});
  const flame = paint('Fire | saffron',0xffcc22,.84,0,{emissive:0xff9407,emissiveIntensity:1.8});
  const hot = paint('Fire | white-hot heart',0xfff2ad,.8,0,{emissive:0xffdc5d,emissiveIntensity:2.3});
  const tip = fuse.getPointAt(1);
  const aim = fuse.getTangentAt(1);
  dome('Glowing match end',.023,.024,ember,tip,aim);
  function tongue(rows,mat) {
    const s = new Surface();
    s.patch(12,rows.length-1,(u,v,i,j)=>{
      const [x,y,z,r] = rows[j];
      return [V(x+r*sin(TAU*u),y,z+.72*r*cos(TAU*u)).add(tip),C(0xffffff)];
    });
    mesh('Curling flame',s.geometry(),mat);
  }
  tongue([[0,-.02,0,.004],[.016,-.008,0,.028],[.027,.015,0,.044],
    [.021,.045,-.004,.031],[.019,.071,-.008,.024],[.031,.101,-.013,.014],
    [.052,.128,-.014,.0004]],ember);
  tongue([[.027,.008,0,.019],[.057,.034,0,.024],[.071,.059,-.003,.013],
    [.065,.085,-.007,.0003]],ember);
  for(const face of [-1,1]){
    tongue([[.008,-.014,face*.019,.008],[.026,.002,face*.027,.029],[.033,.024,face*.029,.034],
      [.028,.044,face*.022,.020],[.019,.067,face*.016,.011],[.025,.091,face*.017,.0004]],flame);
    tongue([[.015,-.007,face*.041,.009],[.032,.009,face*.046,.022],[.037,.024,face*.048,.015],
      [.033,.052,face*.037,.0004]],hot);
  }
  function spark(x,y,z,length,w,angle,mat) {
    const g = new THREE.OctahedronGeometry(1);
    g.scale(w,length,w);
    g.rotateZ(-angle);
    mesh('Flying coal',g,mat,tip.clone().add(V(x,y,z)));
  }
  for (const [x,y,z,len,w,a,mat] of [
    [.017,-.049,.029,.024,.004,-.17,flame], [.072,-.039,.018,.029,.005,-.93,hot],
    [.124,.012,.008,.036,.004,1.47,flame], [-.033,.046,.036,.019,.004,-.52,flame],
    [-.017,.101,.024,.014,.004,-.22,ember], [.106,.073,.014,.013,.004,.45,hot],
    [.074,.143,.006,.009,.006,.21,flame], [.103,-.068,.018,.009,.005,.67,ember],
    [-.019,-.036,.038,.009,.004,.85,flame]
  ]) spark(x,y,z,len,w,a,mat);

  return root;
}
