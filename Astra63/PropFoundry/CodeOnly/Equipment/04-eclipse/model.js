import * as THREE from 'three';

// Meridian, an eclipse bow. Local dimensions are in cm.
export const view = [0.39, 0.29, 1];

const PI = Math.PI, TAU = PI * 2, { sin, cos, hypot } = Math;
const lerp = (a, b, u) => a + (b - a) * u;
const limit = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// Catmull-Rom interpolation of the cross section as well as its spine.
function sample(knots, u) {
  u = limit(u, 0, knots.length - 1);
  const i = Math.min(knots.length - 2, Math.floor(u)), t = u - i;
  const a = knots[Math.max(0, i - 1)], b = knots[i];
  const c = knots[i + 1], d = knots[Math.min(i + 2, knots.length - 1)];
  return b.map((x, k) => x + t * .5 * (
    c[k] - a[k] + t * (2*a[k] - 5*x + 4*c[k] - d[k] +
    t * (3*(x-c[k]) + d[k] - a[k]))));
}

function stations(knots, steps = 5) {
  const count = (knots.length - 1) * steps;
  return Array.from({ length: count + 1 }, (_, i) => {
    const t = i / steps;
    const a = sample(knots,t-.005), b = sample(knots,t+.005);
    const dx = b[0]-a[0], dy = b[1]-a[1], len = hypot(dx, dy) || 1;
    const [x,y,w,h,z=0] = sample(knots,t);
    return { x, y, w:Math.max(.022,w), h:Math.max(.022,h), z,
             nx:dy/len, ny:-dx/len };
  });
}

export function createProp() {
  const bow = new THREE.Group();
  bow.name = 'Meridian • Eclipse longbow';
  const layers = [];
  function layer(name, metalness, roughness, emissive = 0) {
    const material = new THREE.MeshStandardMaterial({
      name, metalness, roughness, emissive, vertexColors: true
    });
    const data = { material, position:[], uv:[], color:[], index:[] };
    layers.push(data);
    return data;
  }
  const horn = layer('Midnight blue polished horn', .26, .34);
  const gold = layer('Engraved solar gold', .67, .31);
  const patina = layer('Oxidised brass and recessed chasing', .5, .47);
  const amber = layer('Faceted heliodor • sunlight', .18, .2, 0x511100);
  const opal = layer('Faceted blue opal • moonlight', .22, .19, 0x053b4a);
  const ivory = layer('Moonstone and pale electrum', .43, .28);
  const kid = layer('Plum leather, rolled edges', .05, .61);
  const flax = layer('Waxed silk string', .15, .48, 0x1f1208);
  const colors = new Map();
  let side = 1, face = 1;

  function vertex(g, x,y,z, c, light, u,v) {
    if (!colors.has(c)) colors.set(c, new THREE.Color(c));
    const {r,g:green,b} = colors.get(c);
    g.position.push(x, y*side, z*face);
    g.color.push(r*light, green*light, b*light);
    g.uv.push(u, v);
  }
  function tri(g, a,b,c, flip=false) {
    if ((side*face < 0) !== flip) g.index.push(a,c,b);
    else g.index.push(a,b,c);
  }
  // The section runs clockwise about the local tangent. Curves split at
  // hard metal seams so that the horn never borrows their specular normals.
  function sheet(g, n, m, evalPoint, flip=false) {
    const start = g.position.length/3;
    for (let i=0;i<=n;i++) {
      for (let j=0;j<=m;j++) {
        const [x,y,z,color,light=1] = evalPoint(i,j);
        vertex(g,x,y,z,color,light,j/m,i/n);
        if (i && j) {
          const k = start + i*(m+1) + j;
          tri(g,k-m-2,k-m-1,k,flip);
          tri(g,k-m-2,k,k-1,flip);
        }
      }
    }
  }
  function panel(g, path, profile, flip=false) {
    sheet(g,path.length-1,profile.length-1,(i,j) => {
      const t = path[i], [w,d,color] = profile[j];
      const x = t.x + t.nx*t.w*w, y = t.y + t.ny*t.w*w;
      const light = 1 + .077*sin(.42*y+.2*x) + .045*cos(.54*x-.28*y) +
                    .031*sin(3.1*w+.63*y+.38*x);
      return [x,y,t.z+t.h*d,color,light];
    },flip);
  }
  function seal(g, path, profile, color) {
    for (const end of [false,true]) {
      const r = path[end ? path.length-1 : 0], k = g.position.length/3;
      vertex(g,r.x,r.y,r.z,color,1,.5,.5);
      for (let i=0;i<profile.length;i++) {
        const [w,d] = profile[i];
        vertex(g,r.x + r.nx*r.w*w,r.y + r.ny*r.w*w,r.z+r.h*d,color,
          1,.5+w*.44,.5+d*.44);
        if (i) tri(g,k,k+i,k+i+1,!end);
      }
    }
  }
  const gilding = [0x743622,0xb0612c,0xf0a442,0xffde82,0xfff3bc];
  const pale = [0x34516e,0x6593a8,0xabcdd6,0xd7f2e7,0xfffbe4];
  const blue = [0x14152f,0x23213e,0x3d3967,0x575a89,0x838ac5];
  const fire = [0x852013,0xcc390f,0xff6814,0xffb534,0xffdf7c];
  const ice = [0x0d4159,0x065c87,0x0eafc7,0x69edfa,0xe8fffc];
  const copper = [0x492032,0x783733,0xad6043,0xd18853,0xfbbc76];
  function blade(knots, g=gold, p=gilding, steps=5) {
    const path = stations(knots,steps);
    const section = [
      [-1,-.62,p[0]],[-1,.12,p[1]],[-.8,.65,p[3]],
      [-.19,.97,p[4]],[.02,1,p[3]],[.16,.91,p[2]],
      [.81,.56,p[2]],[1,.1,p[1]],[1,-.62,p[0]],
      [.76,-1,p[0]],[-.76,-1,p[1]],[-1,-.62,p[0]]
    ];
    panel(g,path,section);
    seal(g,path,section,p[1]);
  }
  function spur(knots) {
    const path = stations(knots);
    const p = gilding;
    const section = [[-1,0,p[1]],[-.85,.52,p[3]],[-.59,.73,p[2]],
      [-.13,.97,p[4]],[.08,1,p[3]],[.29,.82,p[2]],[.84,.47,p[1]],[1,0,p[0]]];
    for (face of [1,-1]) panel(gold,path,section);
    face=1;
    seal(gold,path,[...section,...section.slice().reverse().slice(1).map(
      ([w,d,c])=>[w,-d,c])],p[1]);
  }
  // A laminated limb. The gold edge is part of the section, with a
  // second, finer wire let into each side of the exposed belly.
  function limb(knots, steps=5, edge=gilding) {
    const path = stations(knots,steps);
    const shell = [[-1,0,blue[1]],[-.98,.38,blue[2]],[-.9,.66,blue[3]],
      [-.72,.88,blue[2]],[0,1,blue[2]],[.72,.88,blue[1]],
      [.9,.66,blue[3]],[.98,.38,blue[2]],[1,0,blue[0]]];
    for (const f of [1,-1]) {
      face = f;
      panel(horn,path,[[-.72,.88,0x201a3a],[-.61,.93,0x302856],
        [-.47,.964,0x4f487b],[-.30,.978,0x463969],
        [-.06,1.015,0x3a345f],[.04,1.006,0x33305b],
        [.22,.987,0x383568],[.5,.955,0x2e2850],[.72,.88,0x191932]]);
      for (const q of [-1,1]) {
        const reflect = spec => spec.map(([w,z,c])=>[w*q,z,c]);
        const draw = (g,spec) => panel(g,path,reflect(spec),q>0);
        draw(horn,[[1,0,0x26233e],[.995,.32,0x3e345b],
          [.965,.5,0x45416e],[.9,.66,0x7276ac]]);
        draw(gold,[[.9,.66,edge[1]],[.9,.71,edge[2]],
          [.83,.829,edge[4]],[.74,.9,edge[2]],[.72,.88,edge[0]]]);
        draw(gold,[[.996,.2,edge[1]],[1.012,.165,edge[3]],
          [1.012,.0,edge[2]]]);
        draw(gold,[[.603,.929,edge[1]],[.596,.954,edge[3]],
          [.544,.969,edge[2]],[.537,.947,edge[1]]]);
      }
    }
    face=1;
    seal(patina,path,[...shell,...shell.slice().reverse().slice(1).map(
      ([w,d,c])=>[w,-d,c])],gilding[0]);
    return path;
  }
  function latheXY(g, x,y,profile,n=48) {
    sheet(g,n,profile.length-1,(i,j)=>{
      const a = -TAU*i/n, [r,z,c] = profile[j];
      return [x+r*cos(a),y+r*sin(a),z,c,1+.12*sin(3*a+.9)+.055*cos(5*a)];
    });
  }
  function bezel(x,y,r,z,w,h,p=gilding,g=gold,n=48) {
    latheXY(g,x,y,[
      [r+w,z-h,p[0]],[r+w,z+.14*h,p[1]],[r+w*.8,z+.7*h,p[2]],
      [r+.33*w,z+h,p[4]],[r-.39*w,z+h,p[3]],[r-.91*w,z+.48*h,p[2]],
      [r-w,z,p[0]],[r-w,z-h,p[0]],[r+w,z-h,p[0]]
    ],n);
  }
  function spindle(g,x,profile,n=32,ratio=1) {
    sheet(g,profile.length-1,n,(i,j)=>{
      const a=TAU*j/n, [y,r,c] = profile[i];
      return [x+r*cos(a),y,-r*sin(a)*ratio,c,1+.06*cos(a*3-y*.4)];
    });
  }
  // Hand-cut facets with crisp boundaries and a small flat table.
  function jewel(x,y,rx,ry,z,h,p,g,n=12,phase=0) {
    const pts = [[1,0,0],[.91,.4,.45],[.62,.81,0],[.45,1,.34],[0,1,0]];
    function point(k,i) {
      const [r,d,shift]=pts[k], a=phase+TAU*(i+shift)/n;
      return [x+rx*r*cos(a), y+ry*r*sin(a), z+d*h];
    }
    for (let i=0;i<n;i++) {
      const a = TAU*i/n + phase;
      const glint = .93 + .24*sin(a-1.1) + .16*cos(3*a);
      for (let k=0;k<4;k++) {
        const start=g.position.length/3;
        const color = p[k===3 ? 3 : k];
        vertex(g,...point(k,i),color,glint,0,0);
        vertex(g,...point(k,i+1),k===3 ? p[3]:p[k+1],glint,1,0);
        vertex(g,...point(k+1,i+1),p[Math.min(4,k+2)],1,.8,1);
        tri(g,start,start+1,start+2);
        if (k!==3) {
          vertex(g,...point(k+1,i),p[k+1],glint,.2,1);
          tri(g,start,start+2,start+3);
        }
      }
    }
  }

  function star(x,y,rx,ry,z,h,p,g,small=false) {
    const count=small?8:16;
    const pt=(i,r,d)=>{
      const a=i*TAU/count;
      const scale = i%2 ? (small?.29:.31) : (!small && i%4 ? .62:1);
      return [x+rx*r*scale*cos(a), y+ry*r*scale*sin(a), z+d*h];
    };
    for (let i=0;i<count;i++) {
      const k=g.position.length/3;
      const l=i%2 ? .85:1.05;
      const [a,b] = i%2 ? [1,3]:[3,2];
      vertex(g,...pt(i,1,0),p[0],l,0,0);
      vertex(g,...pt(i+1,1,0),p[1],l,1,0);
      vertex(g,...pt(i+1,.91,.35),p[b],l,.95,.32);
      vertex(g,...pt(i,.91,.35),p[a],l,.05,.32);
      vertex(g,x,y,z+h,p[i%2?3:4],l,.5,1);
      tri(g,k,k+1,k+2); tri(g,k,k+2,k+3); tri(g,k+3,k+2,k+4);
    }
  }

  function collar({x,y,w,h,nx,ny},half,convexity=1,p=gilding,g=gold) {
    const bands = [[-1,.98,p[0]],[-.95,1.065,p[1]],[-.72,1.14,p[4]],
      [-.53,1.135,p[3]],[.35,1.13,p[2]],[.66,1.15,p[3]],
      [.9,1.085,p[2]],[1,.98,p[0]]];
    const bevel = a => Math.sign(a)*Math.pow(Math.abs(a),.78);
    sheet(g,bands.length-1,24,(i,j)=>{
      const [t,r,c] = bands[i], a=TAU*j/24;
      const width=w*convexity*r*bevel(cos(a));
      return [x+nx*width-ny*t*half,y+ny*width+nx*t*half,
        -h*convexity*r*bevel(sin(a)),c];
    });
  }
  function grip() {
    const gripR = y => 2.58 + .46*Math.pow(y*.1,2) - .11*cos(.42*y);
    spindle(kid,0,Array.from({length:15},(_,i)=>{
      const y=-11+i*22/14;
      return [y,gripR(y)-.03,0x411f32];
    }),32,1.10);
    const wrap=[[-.50,-.04,0x341f30],[-.46,.085,0x703037],[-.37,.17,0xb6583d],
      [-.24,.19,0xa44339],[.19,.165,0x84303b],[.37,.13,0x692337],
      [.46,.05,0x471b29],[.5,-.045,0x2c172a]];
    const count=264;
    sheet(kid,wrap.length-1,count,(i,j)=>{
      const [u,d,c]=wrap[i], a=TAU*11*j/count+.55;
      const y=-11.35+22.7*j/count+2.06*u+.34*cos(a+.3);
      const r=gripR(y)+d;
      return [r*cos(a), y, -r*sin(a)*1.1, c, .91+.115*cos(a-.6)*sin(.54*y)];
    });
    for (side of [1,-1]) {
      spindle(gold,0,[[8.48,3.08,0x7c3b22],[8.54,3.4,0xdf8e33],
        [8.76,3.64,0xffdf88],[9.12,3.68,0xfac760],[9.28,3.59,0xb96b29],
        [9.38,3.61,0x5f3023],[9.55,3.61,0x6d362b],[9.67,3.77,0xffcb69],
        [10.06,3.94,0xffe49c],[10.52,4.0,0xda8132],[10.75,3.73,0x713624],
        [11.52,3.4,0x7b3525]],32,1.04);
      spindle(patina,0,[[10.65,3.53,0x5a2a28],[11.4,3.74,0x964322],
        [12.32,3.7,0xc78442],[13.15,3.25,0x693624]],28);
      for (face of [1,-1]) {
        // Inset lozenge between the two forged shoulders of each arch.
        blade([[0,10.6,3.57,.28,3.48],[-.03,12.15,3.77,.56,3.56],
          [-.33,14.73,2.62,.68,3.24],[-.04,18.12,.065,.18,2.82]]);
        blade([[0,11,1.76,.23,3.91],[-.09,12.47,2.24,.38,4.035],
          [-.22,14.38,1.34,.38,3.86],[-.18,16.91,.055,.06,3.31]],horn,blue);
        jewel(-.1,13.04,1.10,1.84,4.19,.79,side>0?fire:ice,side>0?amber:opal,6);
      }
      face=1;
    }
    side=1;
  }

  function bowstring() {
    const sx=42.92;
    spindle(flax,sx,[[-91,.251,0xfcd98e],[0,.24,0xffe5ba],[91,.251,0xfbdc9b]],10);
    spindle(kid,sx,[[-10,.246,0x312133],[-9.85,.38,0x5a2232],[9.8,.38,0x8e3341],
      [10,.34,0x361827],[10.3,.25,0x281d2a]],12);
    for (side of [1,-1]) {
      for (const y of [7.9,9.56,10.3,72.4,74]) {
        spindle(gold,sx,[[y-.33,.34,gilding[0]],[y-.28,.479,gilding[2]],
          [y+.21,.48,gilding[3]],[y+.34,.31,gilding[1]]],12);
      }
      spindle(kid,sx,[[73,.24,0x2c1b2c],[73.25,.36,0x553044],
        [83,.41,0x963442],[91.2,.48,0x581e33]],12);
      for (const y of [82.7,83.5,84.3,89.15,89.92,90.72]) {
        spindle(gold,sx,[[y-.32,.41,gilding[1]],[y-.23,.54,gilding[2]],
          [y+.12,.56,gilding[4]],[y+.32,.44,gilding[1]]],12);
      }
      blade([[42.92,90.72,.43,.4],[42.8,92.25,.44,.42],
        [40.5,98.6,.5,.46],[39.65,99.42,.51,.46]],kid,copper);
    }
    side=1;
  }
  const spine=[
    [-.4,10.9,3.53,3.31],[-1.92,15.2,3.7,3.33],
    [-6.03,18.93,3.22,2.88],[-11.47,22.84,2.87,2.52],
    [-14.72,29.39,2.72,2.5],[-13.42,35.5,2.91,2.64],
    [-8.74,41.43,3.81,2.76],[-6.02,47.36,4.96,2.67],
    [-2.05,56.01,4.78,2.48],[3.9,64.25,4.29,2.34],
    [12.7,71.58,3.74,2.18],[23.36,78.26,3.34,2.08],
    [33.0,83.95,2.95,2.05],[38.21,89.09,2.78,2.07],
    [39.5,93.75,2.57,2.04],[38.84,97.58,2.06,1.88],
    [37.47,100.68,1.39,1.36]
  ];
  const brace=[
    [.12,11.37,3.28,3.22],[2.25,16,2.19,2.76],[4.3,20.75,1.69,2.19],
    [6.15,27.9,1.62,2.21],[5.14,35.1,1.77,2.27],[1.6,40.36,1.89,2.36],
    [-.28,45.17,1.69,2.25],[-.37,50.32,1.79,2.22],[.9,57,1.22,1.89]
  ];

  function nock(path) {
    const p=side===1?fire:ice, gem=side===1?amber:opal;
    // A soft serving passes around the neck of the upturned nock.
    collar(path[73],.97,1.02,copper,kid);
    collar(path[74],.35,1.03);
    collar(path[76],.59,1.13,copper,kid);
    collar(path[77],.71,1.16);
    collar(path[57],.42,1.015);
    collar(path[58],.38,1.015,copper,kid);
    collar(path[59],.74,1.035);
    collar(path[63],.44,1.02);
    // String bridge protected by a gilded cheek piece.
    spur([[39.35,87.4,1.21,1.19],[41.32,89.92,1.33,1.18],
      [41.9,91.45,1.18,1.17],[41.19,93.6,.51,.72]]);
    const tip = side===1 ?
      [[38.4,98.53,1.94,1.84],[37.67,101.55,2.38,1.81],[35.41,105.04,1.84,1.37],
       [32.02,107.87,.99,.86],[26.91,110.1,.07,.085]] :
      [[38.4,98.53,1.94,1.84],[37.21,101.73,2.12,1.91],[34.19,104.77,1.66,1.57],
       [29.23,106.36,1.08,.9],[23.6,105.97,.07,.1]];
    limb(tip,4);
    for (face of [1,-1]) {
      blade([[33.06,84.25,1.51,.18,2.01],[36.73,88.46,2.46,.62,2.04],
        [38.09,92.27,2.81,.63,2.1],[38.45,95.22,1.13,.35,2.13],
        [38.73,96.73,.07,.09,2.05]]);
      blade([[34.52,86.09,.1,.08,2.47],[36.53,89.84,1.55,.34,2.52],
        [37.68,92.34,1.73,.28,2.65],[38.38,95.18,.07,.1,2.46]],horn,blue);
      jewel(37.39,91.61,1.07,1.84,2.84,.92,p,gem,6);
      blade(tip.map(([x,y,w,h],i)=>[x,y,i===0||i===4?.038:w*.46,.21*h,h*.963]));
    }
    face=1;
    const barb = side===1 ?
      [[37.78,91.25,1.52,1.81],[35.84,94.82,1.65,1.42],[32.81,97.55,1.4,1.24],
       [30.32,101.0,.065,.07]] :
      [[37.79,91.23,1.74,1.84],[35.82,95.66,1.48,1.31],[31.49,98.47,1.15,1.12],
       [26.73,99.11,.06,.07]];
    spur(barb);
  }

  function day() {
    const x=-4.68,y=30.05;
    for (face of [1,-1]) {
      // Each tongue of fire rolls into a deep recess under the bezel.
      for (let i=0;i<10;i++) {
        const angle=TAU*i/10+.04, r=[15.1,13.5,16.3,14.3,17.3,14.3,16.8,13.1,15.7,13.4][i];
        const ray=(u,a,w,h)=>[x+u*cos(angle+a),y+u*sin(angle+a),w,h,h*.92];
        blade([ray(7.2,-.14,1.86,1.72),ray(10.2,-.12,2.22,1.78),
          ray(lerp(10.2,r,.54),.024,1.07,1.43),ray(r,.102,.05,.11)],gold,gilding,3);
      }
      latheXY(horn,x,y,[[9.72,0,0x251931],[9.69,2.95,0x412430],[9.32,3.41,0x694046],
        [7.22,3.76,0x421e31],[6,3.69,0x251831],[.01,3.7,0x321b31]],40);
      bezel(x,y,8.92,3.35,1.13,.96);
      bezel(x,y,7.14,3.79,.25,.26,copper,patina,36);
      bezel(x,y,5.99,3.92,.57,.87);
      jewel(x,y,5.72,5.72,4.01,2.64,fire,amber,16);
      for (let i=0;i<10;i++) {
        const a=TAU*i/10+.18;
        const xx=x+8.88*cos(a), yy=y+8.88*sin(a);
        star(xx,yy,.61,.72,4.24,.29,copper,patina,true);
      }
    }
    face=1;
  }

  function night() {
    const x=-4.66,y=30.06;
    // An openwork crescent cradles the evening star. Both star tips
    // are fixed to the fine orbit behind it.
    function luna(width,relief,height,trim=0) {
      const points=[];
      for (let i=0;i<=12;i++) {
        const u=i/12, a=-.90-(TAU-1.90)*u, k=sin(PI*u);
        const r=10.68+trim*k;
        points.push([x+1.43+r*cos(a),y+r*sin(a),.07+width*k**1.15,
          .16+relief*k,height+(1-k)*.15]);
      }
      return points;
    }
    for (face of [1,-1]) {
      latheXY(patina,x,y,[[10.18,0,0x613433],[10.18,2.71,0xb78b52],
        [8.87,3.01,0xefbe77],[8.76,2.69,0xc68b52],[8.76,0,0x512b35]],36);
      bezel(x,y,9.49,2.93,.65,.69,gilding,gold,40);
      blade(luna(4.42,1.38,2.32),gold,gilding,3);
      blade(luna(3.49,1.32,3.08),ivory,pale,3);
      blade(luna(.76,.52,3.75,1.8),opal,ice,3);
      blade([[5.34,21.2,.05,.06,2.69],[5.96,24.5,.73,.61,2.61],
        [6.15,29.2,1.13,.69,2.31],[5.69,33.35,.88,.51,2.39],
        [4.19,36.3,.05,.06,2.54]],gold,gilding,3);
      star(-1.92,30.15,7.72,9.73,.02,4.18,gilding,gold);
      star(-1.92,30.15,7.37,9.52,2.19,2.57,gilding,gold);
      star(-1.92,30.15,5.48,7.45,3.52,1.61,ice,opal);
      jewel(-1.92,30.15,2.26,2.82,4.61,1.16,ice,opal,8);
      for (const s of [-1,1]) {
        star(-12.92,y+s*5.15,.81,1.2,4.26,.46,gilding,gold,true);
      }
      star(-13.55,y,1.56,2.6,4.38,.83,gilding,gold,true);
    }
    face=1;
  }

  function plume(path) {
    const daySide=side===1, p=daySide?fire:ice, gem=daySide?amber:opal;
    const vane=daySide ?
      [[-13.12,34.72,2.46,2.31],[-15.3,42.82,3.23,2.47],
       [-14.49,51.94,2.87,2.12],[-10.62,60.03,2.21,1.8],
       [-3.56,67.68,1.35,1.22],[5.06,73.91,.09,.09]] :
      [[-12.66,33.9,2.51,2.22],[-15.42,42.91,3.01,2.43],
       [-14.77,52.09,2.66,2.01],[-10.16,61.61,2.2,1.68],
       [-.35,70.1,1.76,1.16],[11.2,75.51,.08,.1]];
    limb(vane,4,daySide?gilding:pale);
    if(daySide) {
      // A split feather is reserved for the sun limb.
      spur([[-15.28,42.18,2.02,1.51],[-18.41,47.67,1.84,1.39],
        [-19.4,53.06,1.18,1.13],[-18.77,58.82,.06,.09]]);
    }
    for (face of [1,-1]) {
      blade(vane.map(([x,y,w,h],i)=>[x,y,i===0||i===5?.035:w*(i===1?.64:.39),
        h*.24,h*.958]),gold,gilding,4);
      blade(vane.slice(0,4).map(([x,y,w,h],i)=>[x,y,i===0||i===3?.04:w*.32,
        .19*h,h*1.15]),gem,p,4);
      // A long inlaid leaf with a cleft in its face. Stations are
      // addressed on the actual horn so its edge follows the recurve.
      function leaf(points,g,colors) {
        blade(points.map(([i,offset,rise,height])=>{
          const a=path[i];
          return [a.x+a.nx*a.w*offset,a.y+a.ny*a.w*offset,
            a.w*rise,.04+a.h*height,a.h*(1.005-.23*offset*offset)+height*.23];
        }),g,colors,3);
      }
      leaf([[29,-.23,.03,.04],[33,-.08,.44,.22],[36,.02,.54,.23],
        [42,.03,.27,.19],[51,-.11,.02,.05]],gold,gilding);
      leaf([[31,-.04,.02,.24],[35,.01,.32,.35],[38,.03,.24,.31],
        [44,.02,.012,.16]],horn,blue);
      const a=path[35];
      jewel(a.x,a.y,1.03,1.82,a.h*1.35,.73,p,gem,6);
      leaf([[35,.52,.02,.03],[39,.62,.185,.12],[43,.55,.108,.09],
        [49,.15,.025,.08]],gold,gilding);
      leaf([[39,-.51,.016,.05],[44,-.38,.088,.08],[47,-.53,.145,.09],
        [50,-.68,.03,.04]],gold,gilding);
      leaf([[48,.09,.02,.03],[52,-.06,.226,.14],[55,.01,.15,.13],
        [58,0,.04,.08]],gold,gilding);
      const b=path[52];
      star(b.x,b.y,1.84,1.95,2.38,.64,daySide?gilding:pale,daySide?gold:ivory,true);
    }
    face=1;
  }

  grip();
  bowstring();
  for (side of [1,-1]) {
    const path=limb(spine);
    limb(brace,4);
    nock(path);
    plume(path);
    if (side===1) day();
    else night();
  }
  for (const data of layers) {
    if (!data.index.length) continue;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(data.position,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(data.color,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(data.uv,2));
    geo.setIndex(data.index);
    geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,data.material);
    mesh.name=data.material.name;
    bow.add(mesh);
  }
  bow.scale.setScalar(.01);
  bow.rotation.z=.766;
  return bow;
}
