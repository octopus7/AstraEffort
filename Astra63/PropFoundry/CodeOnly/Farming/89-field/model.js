import * as THREE from 'three';

// 심은 밭고랑 • free-standing patch, four planted ridges running along Z.
// Nominal footprint 3.20 × 3.65 m. The soil rolls down to grade on all sides.
export const view = [0.46, 0.81, 1];

const { PI, cos, sin, pow } = Math;
const tau = 2 * PI;
const clamp = x => Math.max(0, Math.min(x, 1));
const C = hex => new THREE.Color(hex);
const mix = (a, b, t) => C(a).lerp(C(b), clamp(t));

// All the plants share a small number of vertex-painted surfaces.
class Surface {
  xyz = []; tint = []; uv = []; indices = [];
  point(x, y, z, color, u = x, v = z) {
    this.tint.push(color.r, color.g, color.b);
    this.uv.push(u, v);
    return this.xyz.push(x, y, z) / 3 - 1;
  }
  grid(cols, rows, sample) {
    const start = this.xyz.length / 3;
    for (let j = 0; j <= rows; ++j) for (let i = 0; i <= cols; ++i) {
      sample(i / cols, j / rows, i, j);
      if (j && i) {
        const d = start + j * (cols + 1) + i, a = d - cols - 2;
        this.indices.push(a, d - 1, a + 1, a + 1, d - 1, d);
      }
    }
  }
  finish(group, name, doubleSided = false, roughness = 0.86) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.xyz, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.tint, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    const material = new THREE.MeshStandardMaterial({
      name, vertexColors: true, roughness, side: doubleSided ? THREE.DoubleSide : THREE.FrontSide
    });
    const mesh = new THREE.Mesh(g, material);
    mesh.name = name;
    group.add(mesh);
  }
}

export function createProp() {
  const root = new THREE.Group();
  root.name = '심은 밭고랑';
  let seed = 5517889;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const range = (a,b) => a + rand() * (b-a);
  const dirt = new Surface(), clods = new Surface(), bulbs = new Surface();
  const leaf = new Surface(), litter = new Surface();
  const winding = (x, z) => 0.027 * sin(z * 4 + x) + 0.011 * cos(z * 8 - x * 3);
  function level(x,z) {
    const fade = clamp((1.63 - Math.abs(x)) / .24) * clamp((1.84 - Math.abs(z)) / .34);
    const ridge = .5 - .5 * cos((x - winding(x,z)) * tau / .8);
    const wave = sin(x * 12 + z * 8) + cos(z * 13 - x * 6) + .55 * sin(z * 23 + x * 15);
    return .013 + fade * (.058 + .223 * pow(ridge, .94) + .011 * wave);
  }

  const nx = 48, nz = 44;
  dirt.grid(nx, nz, (u,v,i,j) => {
    const a = 2 * u - 1, b = 2 * v - 1;
    const x = a * (1.61 - .075 * pow(b,8) + .025 * sin(16*b) + .014 * sin(31*b)) + range(-.014,.014);
    const z = b * (1.82 - .104 * pow(a,10) + .03 * sin(10*a) + .018 * sin(38*a)) + range(-.012,.012);
    const edge = !i || !j || i === nx || j === nz;
    const y = edge ? .006 : level(x,z) + range(-.007,.007);
    const shade = mix('#4c2721','#ac693e', pow(clamp((y - .092) / .206), 1.28))
      .multiplyScalar(range(.86,1.12) * (1+.06*sin(z*7+x*2)));
    dirt.point(x,y,z,shade);
  });
  // Turn the perimeter under the loose tilth. No artificial vertical grid edge.
  const rim = [];
  for (let i=0; i<nx; ++i) rim.push(i);
  for (let j=0; j<nz; ++j) rim.push(j*(nx+1)+nx);
  for (let i=nx; i>0; --i) rim.push(nz*(nx+1)+i);
  for (let j=nz; j>0; --j) rim.push(j*(nx+1));
  const under = dirt.point(0,0,0,C('#583324'));
  const base = rim.map(k => dirt.point(dirt.xyz[k*3]*.987,0,dirt.xyz[k*3+2]*.987,C('#633724')));
  rim.forEach((k,i) => {
    const j = (i+1)%rim.length;
    dirt.indices.push(k,rim[j],base[i], base[i],rim[j],base[j], under,base[i],base[j]);
  });

  function crumble(x,z,r,isStone) {
    const y = Math.max(.5*r,level(x,z) - r*.19);
    const color = isStone ? mix('#958076','#d2ab79',rand()) :
      mix('#64392b','#bf7b4b',.22+rand()*.48+(y-.14));
    const axis = rand()*tau, aspect = range(.54,.97), height = range(.5,1);
    const n = 5 + Math.floor(rand()*2), bot=[], top=[];
    for (let i=0; i<n; i++) {
      const a = (i+range(-.13,.13))*tau/n;
      const dx = cos(a)*r*range(.83,1.13), dz = sin(a)*aspect*r;
      function pebblePoint(f,h,c) {
        return clods.point(x + (dx*cos(axis)-dz*sin(axis))*f, y+r*h*height,
          z+(dx*sin(axis)+dz*cos(axis))*f, color.clone().multiplyScalar(c));
      }
      bot.push(pebblePoint(.93,range(-.37,-.2),.6));
      top.push(pebblePoint(range(.48,.93),range(.31,.69),range(.89,1.15)));
    }
    const cap = clods.point(x,y + .83*r*height,z,color.clone().multiplyScalar(1.1));
    const bottom = clods.point(x,y-.49*r,z,color.clone().multiplyScalar(.6));
    for (let i=0; i<n; i++) {
      const j=(i+1)%n;
      clods.indices.push(bot[i],top[i],bot[j], bot[j],top[i],top[j], top[i],cap,top[j], bot[i],bot[j],bottom);
    }
  }
  for (let k=0; k<95; k++) {
    const x=range(-1.46,1.46), z=range(-1.55,1.55);
    const r=range(.028,.076), stone=rand()<.16;
    crumble(x,z,r,stone);
    if (rand()<.8) crumble(x+range(-.07,.07),z+r*1.13,r*.46,stone);
    if (rand()<.34) crumble(x+range(-.06,.06),z-r*1.1,r*.39,false);
  }

  function radish(x,z,s) {
    const soil = level(x,z), a0 = tau*rand();
    const stem = soil + .127*s;
    const blush = mix('#c32841','#f35242',rand());
    const rings = [
      [-.103,.035,0],[-.025,.118,.35],[.039,.131,.84],[.091,.109,1],
      [.122,.069,.96],[.132,.031,.89],[.123,.004,.62]
    ];
    const n=12, last=[];
    for (const [j,[h,w,t]] of rings.entries()) {
      const row=[];
      for (let i=0; i<n; ++i) {
        const a = i*tau/n;
        const r = w*s*(1+.035*cos(3*a+a0));
        const c = C('#ffdea4').lerp(blush,clamp(t+.11*cos(a*2+a0)))
          .multiplyScalar((.97+.082*sin(5*a)+.056*cos(a)) * [.24,.38,.88,1,1,.86,.75][j]);
        row.push(bulbs.point(x+r*cos(a), soil+h*s, z+.94*r*sin(a), c, i/n, j/6));
      }
      if (j) for (let i=0; i<n; ++i) {
        const ii=(i+1)%n;
        bulbs.indices.push(last[i],row[i],last[ii], last[ii],row[i],row[ii]);
      }
      last.splice(0,n,...row);
    }

    const heart = bulbs.point(x, stem-.006*s, z, blush);
    for (let i=0; i<n; ++i) bulbs.indices.push(last[i],heart,last[(i+1)%n]);
    const k0 = rand();
    for (let i=0; i<7; ++i) {
      const crown = i>=5;
      const a = a0 + i*2.39996 + range(-.19,.19);
      const span = s * (crown ? range(.10,.21) : range(.245,.365));
      const rise = s * (crown ? range(.25,.35) : range(.147,.218));
      const width = s * (crown ? range(.045,.071) : range(.073,.096));
      const twist = range(-.48,.48), bend = range(-.13,.14);
      const baseColor = mix('#104c35','#398039',k0*.52+.42*rand());
      const endColor = mix('#469b34','#b0d93e', (crown?.47:.02)+rand()*.34+k0*.18);
      const spine = mix('#c0d85b','#e5ef81',rand());
      const widths = [.105,.122,.30,.67,.58,.91,1,.69,.05];
      leaf.grid(6,8,(u,v,k,j) => {
        const side=[-1,-.52,-.064,0,.064,.52,1][k];
        const cross=side * width * widths[j];
        const curve=a+bend*v;
        const dist=.009*s + span*pow(v,1.31) - (side*side)*.009*s*sin(v*PI);
        const fold=(Math.abs(side)*.33-.245*pow(side,4))*widths[j]*width;
        const y=stem-.01*s + rise*(sin(v*(crown?1.64:2.43))+.073*v) + fold
          + cross*(twist*v + .13*sin(12*v+a)) + .004*s*(k===3?1:0);
        const color=baseColor.clone().lerp(endColor,pow(v,1.22)).multiplyScalar(side<0?.93:1.03);
        if (k===3) color.lerp(spine, .92-.45*v);
        if (j<=2) color.lerp(spine,.84-j*.24);
        leaf.point(x+cos(curve)*dist+sin(curve)*cross, y, z+sin(curve)*dist-cos(curve)*cross,color,u,v);
      });
    }
  }
  for (let i=0; i<4; i++) for (let j=0; j<5; ++j) {
    const r = (i-1.5)*.8, z=(j-2)*.698+range(-.045,.045)+(i%2?.03:-.03);
    radish(r+winding(r,z)+range(-.025,.025),z,range(.76,1.13));
  }

  // A few short scraps of straw and volunteer shoots, mostly in the low spots.
  for (let k=0; k<49; k++) {
    const x=(Math.floor(rand()*5)-2)*.709+range(-.063,.063), z=range(-1.49,1.49);
    const fresh=k<11, y=level(x,z);
    const c=fresh ? mix('#688c34','#99b63b',rand()) : mix('#b98249','#e7b86b',rand());
    for (let j=0; j<(fresh?4:1); j++) {
      const a=tau*rand(), span=range(.044,.111), w=range(.006,.014);
      const h=fresh?range(.058,.139):.014;
      litter.grid(1,3,(u,v) => {
        const side=(2*u-1)*w*(fresh?1-.94*v:.62);
        const px=x+v*span*cos(a)+sin(a)*side, pz=z+v*span*sin(a)-cos(a)*side;
        const py=fresh? y-.009+h*sin(v*2) : level(px,pz)+.009+h*sin(v*PI);
        litter.point(px,py,pz,c.clone().multiplyScalar(.6+.6*v),u,v);
      });
    }
  }
  dirt.finish(root,'Furrows • freshly turned loam');
  clods.finish(root,'Dry earth crumbs and field stones');
  bulbs.finish(root,'Radishes • rose and ivory roots',false,.54);
  leaf.finish(root,'Radish greens • lime midribs',true,.69);
  litter.finish(root,'Fine straw and shoots',true);
  return root;
}
