import * as THREE from 'three';

// The winter tide. All measurements are in metres in the upright staff's frame.
export const view = [0.21, 0.15, 1];

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const tau = 2 * Math.PI;
const tilt = .735;
const { sin, cos } = Math;
const point = (a, b, t) => a.clone().lerp(b, t);
const color = (c, k = 1) => (c.isColor ? c.clone() : new THREE.Color(c)).multiplyScalar(k);
const blend = (a, b, t) => color(a).lerp(color(b), t);
const rotate = (p, a) => V(p.x * cos(a) + p.z * sin(a), p.y, p.z * cos(a) - p.x * sin(a));
const radial = (r, y, a) => V(r * sin(a), y, r * cos(a));

// Bevels are flat across a strip, smooth in the direction of the bend.
function surface(parent, name, material) {
  const pos = [], rgb = [], uv = [], norm = [];
  function vertex(p, c, n, u, v) {
    pos.push(p.x, p.y, p.z);
    rgb.push(c.r, c.g, c.b);
    norm.push(n.x, n.y, n.z);
    uv.push(u, v);
  }
  function tri(a, b, c, ca, cb = ca, cc = cb) {
    const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    if (!n.lengthSq()) return;
    vertex(a, color(ca), n, 0, 0);
    vertex(b, color(cb), n, 1, 0);
    vertex(c, color(cc), n, 0, 1);
  }
  function strips(rows, tint, smooth = true) {
    const N = rows.length - 1, M = rows[0].length;
    for (let j = 0; j < M; ++j) {
      const k = (j + 1) % M;
      let prev;
      for (let i = 0; i <= N; ++i) {
        const a = rows[i][j], b = rows[i][k];
        const down = rows[Math.max(i-1, 0)], up = rows[Math.min(i+1, N)];
        const n = up[j].clone().sub(down[j]).add(up[k]).sub(down[k]).cross(b.clone().sub(a)).normalize();
        const [ca, cb] = tint(i, j, i / N);
        if (prev) {
          const pn = smooth ? prev.n : a.clone().sub(prev.a).cross(b.clone().sub(a)).normalize();
          const en = smooth ? n : pn;
          const x = j / M, X = (j+1) / M, y = (i-1) / N, Y = i / N;
          vertex(prev.a, prev.ca, pn, x, y);
          vertex(a, ca, en, x, Y);
          vertex(b, cb, en, X, Y);
          vertex(b, cb, en, X, Y);
          vertex(prev.b, prev.cb, pn, X, y);
          vertex(prev.a, prev.ca, pn, x, y);
        }
        prev = {a,b,ca,cb,n};
      }
    }
  }
  function cap(row, top, c) {
    const p = row.reduce((a,b) => a.add(b), V(0,0,0)).divideScalar(row.length);
    row.forEach((a, i) => {
      const b = row[(i + 1) % row.length];
      top ? tri(p, b, a, c) : tri(p, a, b, c);
    });
  }
  function finish() {
    if (!pos.length) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const mesh = new THREE.Mesh(geo, material);
    mesh.name = name;
    parent.add(mesh);
  }
  return {tri, strips, cap, finish};
}

// Ring profiles are [height, radius, painted color, spiral phase].
function turn(surface, profile, sides = 16, phase = 0, smooth = false) {
  const rows = profile.map(([y,r,c,s=0]) =>
    Array.from({length:sides}, (_, j) => radial(r, y, phase+s-tau*j/sides)));
  surface.strips(rows, (i,j) => {
    const v = .958+.047*cos(5*j+.1*i)+.042*cos(3*j-.28*i);
    return [color(profile[i][2], v), color(profile[i][2], v+.041)];
  }, smooth);
  surface.cap(rows[0], false, profile[0][2]);
  surface.cap(rows.at(-1), true, profile.at(-1)[2]);
}

// A cut and chased strip of sheet silver. The longitudinal channel runs
// through a folded ridge on both faces, so the back is a complete design.
const fluted = [
  [1,0,0x97aecf], [.91,.4,0xe5f9ff], [.36,.92,0xfffaff],
  [.23,.94,0x4b668c], [.17,.73,0x28557c], [-.075,.8,0x162e53],
  [-.17,1,0xe4fbff], [-.34,.94,0xb4cde8], [-.88,.4,0x829fc3],
  [-1,.09,0x6782ad], [-.94,-.36,0xdcefff], [-.33,-.94,0xf3fbff],
  [-.2,-.97,0x5d779b], [-.15,-.78,0x214267], [.06,-.77,0x142d54],
  [.14,-1,0xb6d7ec], [.32,-.94,0xd5ebff], [.94,-.34,0x738eb3]
];
const ridge = [[1,0,0x82a2c8],[.82,.55,0xe8fdff],[.02,1,0xb4d6ed],
  [-.86,.49,0x85a4c6],[-1,0,0x6b80ac],[-.76,-.6,0xd6ebff],[0,-1,0xbddbf4],[.85,-.51,0x7389a5]];

// Knots contain the centre, half-width, half-thickness, and twist.
function sweep(surface, knots, section, steps, angle = 0) {
  const path = new THREE.CatmullRomCurve3(knots.map(k => V(...k.slice(0,3))));
  const sizes = new THREE.CatmullRomCurve3(knots.map(k => V(k[3], k[4], k[5] || 0)),false,'catmullrom',.37);
  const rows = [];
  for(let i=0; i<=steps; ++i) {
    const t=i/steps, p = path.getPoint(t), dir = path.getTangent(t);
    const wh = sizes.getPoint(t);
    const w = V(dir.y, -dir.x, 0).normalize().applyAxisAngle(dir, wh.z);
    const z = w.clone().cross(dir);
    rows.push(section.map(([x,d]) => rotate(p.clone()
      .addScaledVector(w, x*Math.max(.0006,wh.x))
      .addScaledVector(z, d*Math.max(.0005,wh.y)),angle)));
  }
  surface.strips(rows, (i,j,t) => {
    const v = .69+.33*t+.185*sin(10*t-.75)+.11*cos(22*t);
    if(section===fluted && [1,7,10,16].includes(j)){
      const edge = j===7||j===16;
      const shine = .74+.19*sin(21*t+.16*j)+.065*cos(13*t+1.7*j);
      const cold = color(0x77dfff,.15*Math.max(0,sin(t*4.7-.18)));
      const a = color(section[j][2], v*shine*(edge?1.24:.69)).add(cold);
      const b = color(section[j][2], v*shine*(edge?.59:1.23)).add(cold);
      return [a,b];
    }
    return [color(section[j][2],v),color(section[j][2],v*(1.08-.06*sin(17*t)))];
  });
  surface.cap(rows[0],false,0x526c9c);
  surface.cap(rows.at(-1),true,0xe6f8ff);
  return rows;
}

// Fitted gilt clasps fold over the actual cross-section of each ribbon.
function clasp(gold, strips, at, width) {
  const profile=[[-.6,.99,0x7b4424],[-.4,1.075,0xffca6e],[-.23,1.09,0xffee9a],
    [.24,1.09,0xe59339],[.44,1.065,0xffd284],[.6,.99,0x8d4826]];
  const rows=profile.map(([d,s])=>{
    const idx=at+width*d,i=Math.floor(idx),t=idx-i;
    const row=strips[i].map((p,j)=>point(p,strips[i+1][j],t));
    const mid=point(row[0],row[9],.5);
    const ring=[0,1,2,3,6,7,8,9,10,11,12,15,16,17];
    return ring.map(k=>point(mid,row[k],s));
  });
  gold.strips(rows,(i)=>[color(profile[i][2]),color(profile[i][2],.92)],false);
  gold.cap(rows[0],false,0x995d3a);
  gold.cap(rows.at(-1),true,0xae5826);
}

function metalBand(s, y, r, h, gold = false, sides = 16) {
  const p = gold ? [0x9d5129,0xef9a39,0xffcf68,0xffecb2,0xba602b] :
    [0x334666,0x7f9dc7,0xc6deee,0xf3fcff,0x688bb2];
  turn(s, [[y-h*.5,r*.9,p[0]], [y-h*.33,r,p[1]], [y+h*.17,r,p[2]],
    [y+h*.39,r*.978,p[3]], [y+h*.5,r*.893,p[4]]], sides);
}

function shaft(silver, gold, timber, leather) {
  const wood = [[-1.30,.035,0x1d2450],[-1.18,.033,0x356a8d],[-1.12,.030,0x263c78],
    [-.95,.028,0x324e88],[-.87,.033,0x182751],[-.75,.032,0x24224c],
    [-.56,.032,0x192651],[-.49,.034,0x323c73],[-.37,.035,0x265984],
    [-.28,.038,0x293a69],[-.19,.046,0x18243e],[-.08,.047,0x315980]];
  turn(timber,wood.map(([y,r,c]) => [y,r,c,2.35*y]),12,0,true);
  // Indigo rayskin wraps with a skived edge that overlaps the previous turn.
  turn(leather,[[-.868,.036,0x241530],[-.524,.036,0x231c38]],14);
  const loops = 8.6, rows = [], N = 20 * loops;
  const profile = [[.0358,.51,0x201835],[.0395,.53,0x98729f],[.041,.465,0x736094],
    [.042,.30,0x5f528c],[.0423,-.22,0x48356c],[.0414,-.41,0x392c58],
    [.0405,-.455,0x38254a],[.037,-.48,0x281834]].reverse();
  for(let i=0;i<=N;++i) {
    const a = tau*i/20, k = sin(Math.PI*i/N);
    rows.push(profile.map(([r,v])=>radial(r+.002*k, -.866+.04*(i/20+v)+.002*cos(2*a+.32*i),a)));
  }
  leather.strips(rows,(i,j)=>{
    const c=profile[j][2], s=.95+.065*cos(i*.075)+.035*sin(i*.47);
    return [color(c,s),color(c,s+.035)];
  });
  leather.cap(rows[0],false,0x281834);
  leather.cap(rows.at(-1),true,0x443167);
  for (const y of [-.855,-.524]) {
    const d = y<-.7 ? 1 : -1;
    const prof = [[-.045,.033,0x263f64],[-.031,.044,0x7b9bc1],[-.018,.047,0xd9e6ff],
      [-.011,.048,0x59789a],[.005,.05,0x365575],[.022,.048,0x293d63],[.034,.045,0xa9c8e4]];
    turn(silver,prof.map(([a,b,c])=>[y+a*d,b,c]).sort((p,q)=>p[0]-q[0]));
    metalBand(gold,y-d*.01,.051,.009,true);
    metalBand(silver,y+d*.025,.052,.016);
    metalBand(gold,y-d*.037,.041,.007,true);
  }
  // Raised gadroons grow out of the fittings and taper over the blue heartwood.
  for(let j=0; j<4; ++j) {
    const a=j*tau/4;
    sweep(silver,[[0,-1.222,.028,.016,.012],[-.002,-1.17,.032,.013,.007],
      [.011,-1.105,.03,.007,.004],[.021,-1.026,.018,.0008,.001]],ridge,17,a);
    sweep(silver,[[.025,-.419,.022,.0006,.0007],[.015,-.334,.034,.008,.004],
      [0,-.26,.039,.017,.008],[-.011,-.215,.043,.022,.01],[-.018,-.176,.042,.019,.008]],ridge,21,a);
    sweep(silver,[[-.018,-1.015,.021,.0006,.0006],[-.009,-.959,.028,.006,.004],
      [0,-.907,.032,.016,.008],[.003,-.882,.036,.018,.008]],ridge,14,a);
  }
  // Pommel and collar share the same stepped tooling.
  turn(silver,[[-1.315,.04,0x6485b3],[-1.306,.057,0xc8e6fa],[-1.291,.061,0x95b5d6],
    [-1.246,.053,0x46638b],[-1.219,.049,0xc1d3e9],[-1.189,.036,0x5578a4]],12);
  metalBand(gold,-1.297,.063,.012,true,12);
  metalBand(silver,-1.239,.061,.022,false,12);
  metalBand(gold,-1.195,.044,.009,true,12);
  turn(silver,[[-.213,.043,0x526e9d],[-.2,.057,0xe2fbff],[-.186,.056,0x839fce],
    [-.156,.053,0x5776ac],[-.121,.061,0x244061],[-.068,.081,0xcddff5],
    [-.026,.092,0x84acca],[.016,.095,0x365782],[.055,.085,0x1b3357]],16);
  metalBand(silver,-.195,.061,.026);
  metalBand(gold,-.169,.058,.01,true);
  metalBand(gold,-.136,.063,.011,true);
  metalBand(silver,-.112,.076,.026);
  metalBand(gold,.025,.099,.014,true);
}

// A broken, double-terminated quartz crystal. Each face is split at an
// irregular fault. The recessed light is visible through the bevelled lips.
function heart(ice, glow, sheen) {
  const top = V(.043,.864,-.018), foot = V(-.021,.058,.011);
  const n = 8;
  const shoulder = [], heel = [], fault = [];
  const upperY = [.594,.646,.562,.608,.633,.672,.59,.631];
  const lowerY = [.202,.258,.189,.218,.232,.249,.205,.235];
  const crackY = [.403,.368,.295,.344,.425,.458,.535,.494];
  const crackOffset = [.05,.006,-.028,.03,-.026,.024,-.041,-.051];
  const light = [0x38d8ff,0x2645bd,0x4371e8,0x51edfa,0x0a90d8,0x373399,0x009bde,0x48faff];
  const dark = [0x1840a8,0x33218e,0x271369,0x2538b7,0x2b42b0,0x161472,0x36168f,0x1849c4];
  const tips = [0x40dceb,0x5b91ff,0x7fbbff,0x9fffee,0x2fa5fc,0x5263db,0x57e6ff,0xc8ffff];
  for(let j=0; j<n; ++j) {
    const a=.137-j*tau/n;
    const h=radial(.124+.018*sin(3*j+.6),lowerY[j],a-.171);
    h.z *= .88;
    const s=radial(.15+.016*cos(3*j),upperY[j],a+.102);
    s.x+=.018; s.z*=.87;
    const f=radial(.165+.009*sin(2*j),crackY[j],a);
    f.z*=.895;
    heel.push(h); shoulder.push(s); fault.push(f);
  }
  // Fine edge catchlights taper inside their parent facets.
  function glint(a,b,c,w,stop=.89) {
    const normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize().multiplyScalar(.00045);
    const p=point(a,b,.02).add(normal), q=point(a,b,stop).add(normal);
    const r=point(point(a,b,.13),c,w).add(normal);
    sheen.tri(p,q,r,0xa1faff,0x2487cb,0x8debff);
  }
  function crack(a,b,c,flip=false) {
    const normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize().multiplyScalar(.00052);
    const onFace = (u,v) => a.clone().multiplyScalar(1-u-v).addScaledVector(b,u).addScaledVector(c,v).add(normal);
    const pts = [[.002,.002],[.26,.11],[.24,.244],[.39,.249],[.51,.417]];
    const widths = [.048,.034,.027,.014,0];
    const stroke = (p,q,r,s) => {
      const d=V(q[0]-p[0],q[1]-p[1],0).normalize();
      const l=onFace(p[0]-d.y*r,p[1]+d.x*r), h=onFace(p[0]+d.y*r,p[1]-d.x*r);
      const m=onFace(q[0]-d.y*s,q[1]+d.x*s), k=onFace(q[0]+d.y*s,q[1]-d.x*s);
      glow.tri(l,h,m,0xaaffff,0x4cefff,0xddffff);
      glow.tri(h,k,m,0x40beff,0xc7ffff,0x7edbff);
    };
    if(flip) pts.forEach(p=>p.reverse());
    for(let i=1;i<pts.length;++i) stroke(pts[i-1],pts[i],widths[i-1],widths[i]);
    stroke(pts[2],flip?[.68,.13]:[.13,.68],.021,0);
  }
  for(let j=0;j<n;++j) {
    const k=(j+1)%n, a=heel[j], b=heel[k], c=shoulder[j], d=shoulder[k];
    const f=point(fault[j],fault[k],j%2?.4:.61);
    f.y+=crackOffset[j];
    const cut=[fault[j],f,fault[k]];
    const lo=cut.map((p,i)=>p.clone().add(V(-.001,i===1?-.014:-.008,0)));
    const hi=cut.map((p,i)=>p.clone().add(V(.002,i===1?.014:.008,0)));
    const core=(p,y)=>V(.92*p.x,p.y+y,.92*p.z);
    for(let l=0;l<2;++l) {
      const A=lo[l], B=lo[l+1], C=hi[l], D=hi[l+1];
      const L0=core(A,-.005),L1=core(B,-.005),H0=core(C,.005),H1=core(D,.005);
      sheen.tri(A,L0,L1,0xc3ffff,0x68eaff,0x38d8fc);
      sheen.tri(A,L1,B,0xf1ffff,0x27ddff,0xb3ffff);
      sheen.tri(C,D,H1,0xd3ffff,0x92ffff,0x27b9ff);
      sheen.tri(C,H1,H0,0x92ffff,0x9efeff,0x7fcfff);
      glow.tri(L0,H0,H1,0xdeffff);
      glow.tri(L0,H1,L1,0xc0ffff);
    }
    const deep=dark[j], bright=light[j], middle=blend(bright,0x4dfff8,.39);
    ice.tri(foot,a,b,0x233a77,deep,blend(deep,bright,.46));
    ice.tri(a,lo[0],lo[1],deep,bright,0x91fff9);
    ice.tri(a,lo[1],b,blend(deep,bright,.21),middle,deep);
    ice.tri(b,lo[1],lo[2],deep,0x99ffff,bright);
    ice.tri(hi[0],c,hi[1],middle,deep,bright);
    ice.tri(hi[1],c,d,0x9bfff9,bright,blend(deep,bright,.31));
    ice.tri(hi[1],d,hi[2],middle,deep,0xadffff);
    ice.tri(c,top,d,bright,tips[j],blend(deep,tips[j],.52));
    if(j%2===0) {
      glint(c,top,d,.048);
      glint(hi[0],c,hi[1],.076,.97);
      glint(a,lo[0],lo[1],.043);
      crack(lo[1],b,a,j===4);
    } else {
      glint(top,d,c,.023,.71);
      glint(d,hi[2],hi[1],.081);
      glint(b,lo[1],lo[2],.04,.66);
      crack(hi[1],c,d,j===7);
    }
  }
}

// Smaller faceted ice, grown between a pair of arbitrary endpoints.
function splinter(ice,sheen,start,end,r,sides=6,phase=0) {
  const dir=end.clone().sub(start).normalize();
  const w=V(dir.y,-dir.x,0).normalize(), z=w.clone().cross(dir);
  const rows=[[0,.46],[.08,.92],[.22,1],[.53,.61]].map(([t,scale],i)=>
    Array.from({length:sides},(_,j)=>{
      const a=phase+j*tau/sides;
      return point(start,end,t+(.032*i)*sin(j*4)*t)
        .addScaledVector(w,r*scale*cos(a)).addScaledVector(z,r*scale*sin(a));
    }));
  const shades=[0x2c71bd,0xc3fbff,0x80e6ff,0x338bec,0x346bd6,0x6861d8,0x5de0ff,0x6a99ee];
  ice.strips(rows,(i,j)=>[blend(shades[j],0x2a539f,.13*(3-i)),color(shades[j])],false);
  ice.cap(rows[0],false,0x62b4e7);
  const ring=rows.at(-1);
  for(let j=0;j<sides;++j) {
    const a=ring[j],b=ring[(j+1)%sides];
    ice.tri(a,end,b,shades[j],0xadfaff,blend(shades[j],0x47adff,.32));
    if(j===1 || j===4) {
      const norm=end.clone().sub(a).cross(b.clone().sub(a)).normalize().multiplyScalar(.00023);
      sheen.tri(a.clone().add(norm),end.clone().add(norm),point(a,b,.155).add(norm),0xbbfaff,0xefffff,0x77fdff);
    }
  }
}

const electrum = [[1,0,0xae592d],[.84,.64,0xffecb9],[0,1,0xffcb71],
  [-.81,.58,0xe69936],[-1,-.12,0xb46627],[-.6,-.77,0xe0983a],[.25,-.94,0xffdf8c],[.85,-.45,0x98552a]];

// A stepped, pointed bezel around a brilliant-cut aquamarine.
function seal(silver,gold,ice,x,y,z,r,h,angle,lean=0) {
  const ring=[[0,1],[-.64,.34],[-1,.12],[-.49,-.25],[0,-1],[.49,-.25],[1,.12],[.64,.34]];
  function p(u,v,d) {
    return rotate(V(x+r*u*cos(lean)-v*h*sin(lean),y+r*u*sin(lean)+v*h*cos(lean),z+d*r),angle);
  }
  function step(s,scales,colors) {
    const rows=scales.map(([k,d])=>ring.map(([u,v])=>p(k*u,k*v,d)));
    for(let i=1;i<rows.length;++i) {
      const row=rows[i],old=rows[i-1];
      for(let j=0;j<8;++j) {
        const k=(j+1)%8;
        const tint=.89+.16*cos(j*.854);
        s.tri(old[j],old[k],row[k], color(colors[i-1],tint),color(colors[i-1],tint),color(colors[i],tint));
        s.tri(old[j],row[k],row[j], color(colors[i-1],tint),color(colors[i],tint),color(colors[i],tint));
      }
    }
    for(let j=0;j<8;++j) {
      const k=(j+1)%8, q=rows.at(-1);
      s.tri(p(0,0,scales.at(-1)[1]),q[j],q[k],colors.at(-1));
      s.tri(p(0,0,scales[0][1]),rows[0][k],rows[0][j],colors[0]);
    }
  }
  step(silver,[[.79,-.55],[1,-.16],[1,.04],[.81,.23],[.68,.17]],
    [0x18294b,0x344e72,0xabcaee,0xf6feff,0x193557]);
  step(gold,[[.69,.16],[.68,.29],[.57,.355],[.5,.26]],
    [0x98521a,0xffb757,0xffefaa,0xc06323]);
  const edges=ring.map(([u,v])=>p(u*.54,v*.54,.298));
  const c0=p(0,.2,.57),c1=p(0,-.22,.55);
  const colors=[0xb3ffff,0x4199ff,0x4edaf6,0x1576ce,0x223fad,0x00b4e2,0x8bf8ff,0x2997ed];
  for(let i=0;i<8;++i) {
    const c=(i<2 || i>5)?c0:c1;
    ice.tri(c,edges[i],edges[(i+1)%8], blend(colors[i],0x7fffff,.53),colors[i],color(colors[i],.73));
  }
  ice.tri(c0,edges[2],c1,0x7bffff,0x1d63c1,0x07bdea);
  ice.tri(c0,c1,edges[6],0xddffff,0x2795ed,0x57f5ff);
}

function crown(silver,gold,ice,sheen) {
  // Opposed scrolls turn through the socket and rise around the fault.
  const start = [
    [-.058,-.09,-.029,.022,.022,-.17],
    [-.113,-.014,.024,.039,.032,-.27],
    [-.123,.061,.127,.047,.035,-.32],
    [.003,.123,.212,.037,.027,.22],
    [.178,.203,.185,.028,.026,.48],
    [.291,.304,.087,.035,.03,.11],
    [.309,.42,-.011,.046,.037,-.26]
  ];
  const spires = [
    [[.257,.525,-.098,.035,.032,-.35],[.191,.587,-.139,.019,.02,-.025],
     [.176,.658,-.153,.014,.014,.32],[.21,.752,-.115,.0009,.001,.5]],
    [[.239,.532,-.098,.039,.035,-.41],[.146,.609,-.17,.024,.023,-.3],
     [.123,.684,-.188,.018,.016,.12],[.166,.779,-.126,.00085,.0008,.53]]
  ];
  for(let j=0;j<2;++j) {
    const a=j*Math.PI;
    const arc=sweep(silver,start.concat(spires[j]),fluted,68,a);
    clasp(gold,arc,17.2,.72);
    clasp(gold,arc,46,1.02);
    clasp(gold,arc,47.55,.47);
    // The low, forked guard joins the opposite scroll at its widest point.
    const guard=sweep(silver,[
      [-.042,-.092,.019,.023,.024,-.27],
      [-.111,-.027,.041,.033,.034,-.31],
      [-.221,.041,.029,.044,.032,-.18],
      [-.295,.126,-.015,.047,.037,-.07],
      [-.308,.227,-.063,.028,.028,.24],
      [-.318,.321,-.082,.025,.026,.47],
      [-.356,.406,-.077,.019,.02,.1],
      [-.408,.472,-.032,.0007,.0006,-.3]
    ],fluted,55,a);
    clasp(gold,guard,29,1.05);
    sweep(silver,[
      [-.221,.037,.023,.025,.018,.18],
      [-.298,.081,.02,.028,.021,-.26],
      [-.349,.139,.003,.016,.016,-.45],
      [-.405,.224,-.012,.0008,.0008,-.15]
    ],ridge,24,a);
    // Gilt veins terminate in the two outer shoulder stones.
    sweep(gold,[
      [-.113,-.037,.059,.004,.003,-.12],
      [-.181,.013,.065,.008,.006,-.22],
      [-.235,.05,.059,.012,.01,-.11],
      [-.268,.079,.047,.015,.012,0],
      [-.298,.132,.02,.013,.012,.12],
      [-.307,.189,-.006,.007,.006,.17],
      [-.318,.268,-.046,.0007,.0006,.18]
    ],electrum,32,a);
    // A thinner, rising branch splits away from the main rib.
    sweep(silver,[
      [.298,.359,.032,.022,.022,0],
      [.315,.443,-.023,.033,.025,-.25],
      [.314,.518,-.067,.025,.023,-.12],
      [.324,.585,-.065,.014,.012,.2],
      [.359,.661,-.018,.0008,.0008,.51]
    ],ridge,32,a);
    sweep(gold,[
      [.285,.282,.098,.001,.001,.6],
      [.307,.346,.075,.006,.005,.37],
      [.309,.414,.033,.012,.008,.13],
      [.29,.47,-.006,.008,.006,.12],
      [.264,.514,-.053,.001,.001,.22]
    ],electrum,26,a);
    seal(silver,gold,ice,0,-.034,.102,.089,.132,a);
    seal(silver,gold,ice,-.286,.123,.034,.041,.072,a,-.37);
    seal(silver,gold,ice,.313,.414,.033,.034,.058,a,.086);
    for (const side of [-1,1]) {
      sweep(silver,[
        [side*.014,-.117,.067,.012,.008,0],
        [side*.046,-.074,.095,.022,.017,side*.16],
        [side*.084,-.021,.099,.02,.018,side*.25],
        [side*.098,.042,.097,.014,.014,side*.32],
        [side*.083,.107,.107,.0008,.0008,side*.22]
      ],ridge,23,a);
      splinter(ice,sheen,V(side*.056,.018,.033),V(side*.172,.253,.049),.038,5,.45);
    }
    seal(silver,gold,ice,0,-1.263,.055,.033,.05,a);
    for(const y of [-.848,-.53]) seal(silver,gold,ice,0,y,.048,.021,.028,a);
  }
  // Claws projecting over the small terminal crystal.
  for(let j=0;j<4;++j) {
    sweep(silver,[
      [.009,-1.38,.033,.0007,.0008,0],[0,-1.337,.052,.015,.01,-.2],
      [0,-1.299,.056,.022,.015,.27],[0,-1.26,.048,.018,.014,.15]
    ],ridge,20,Math.PI*(j+.5)/2);
  }
  splinter(ice,sheen,V(0,-1.283,0),V(.005,-1.475,.002),.055,8,.26);
}

function icicles(ice,sheen) {
  // Gravity is expressed in the diagonal presentation pose.
  const gravity=V(sin(tilt),-cos(tilt),0);
  for(const [x,y,z,len,r] of [
    [.189,.013,-.035,.098,.016],[.22,.026,-.029,.15,.022],
    [.253,.045,-.011,.068,.014],[.286,.064,.002,.109,.016],
    [.337,.125,.01,.063,.012],[.344,.392,.012,.114,.017],
    [.348,.435,-.01,.064,.01],[-.365,.161,-.007,.065,.009],
    [-.351,.417,-.061,.047,.009]
  ]) {
    const p=V(x,y,z);
    splinter(ice,sheen,p,p.clone().addScaledVector(gravity,len),r,5,x*4);
  }
}

export function createProp() {
  const group = new THREE.Group();
  group.name = 'The winter tide | Glacier staff';
  const pieces = [];
  function part(name, description, metalness, roughness, emissive=0x000000, emissiveIntensity=0) {
    const m = new THREE.MeshStandardMaterial({
      name:description, vertexColors:true, metalness, roughness, emissive, emissiveIntensity
    });
    const s=surface(group,name,m);
    pieces.push(s);
    return s;
  }
  const silver=part('Chased spiral cage and fittings','Hoarfrost silver with cobalt niello',.61,.29);
  const gold=part('Bezels and fine wire','Burnished honey electrum',.65,.27);
  const timber=part('Heartwood','Twilight stained birch',.16,.42);
  const leather=part('Spiral grip','Worn violet rayskin',.05,.61);
  const ice=part('Heart, stones and pendants','Blue glacial quartz',.12,.24,0x0070ce,.19);
  const glow=part('Fracture','Arctic light inside the fracture',.05,.3,0x65ffff,1.6);
  const sheen=part('Prism edges','Luminous rime',.09,.24,0x35efff,.47);
  shaft(silver,gold,timber,leather);
  heart(ice,glow,sheen);
  crown(silver,gold,ice,sheen);
  icicles(ice,sheen);
  for (const s of pieces) s.finish();
  group.rotation.z=-tilt;
  return group;
}
