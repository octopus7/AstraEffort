import * as THREE from 'three';

// Four-metre factory bay. Bond repeats on 250 x 100 mm centres.
// The 350 mm wall body has its outer face at z = .175, floor at y = 0.
// Butt adjoining units together at x = +/-2, stack on a 4 m rise.
export const view = [.329, .179, 1];

export function createProp() {
  const group = new THREE.Group();
  group.name = 'Damaged steel light and riveted lintel';
  let seed = 31519;
  function random() {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const pi = Math.PI, sin = Math.sin, cos = Math.cos;
  const rect = (x,y,w,h) => [[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];

  // A small repeating wash shared by stone and ceramic surfaces.
  function gritMap() {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#f6f6f6';
    g.fillRect(0,0,512,512);
    for (let i=0; i<4000; ++i) {
      const x = random()*512, y = random()*512, r = .6 + 10*random()**3;
      g.fillStyle = i%4 ? 'rgba(72,61,52,.038)' : 'rgba(255,251,240,.29)';
      g.beginPath();
      g.ellipse(x,y,r,r*(.24+.68*random()),.14*(random()-.5),0,2*pi);
      g.fill();
    }
    const data = g.getImageData(0,0,512,512);
    for (let i=0; i<data.data.length; i+=4) {
      const f = (random()-.5)*18 - (random()<.012 ? random()*85 : 0);
      for (let j=0; j<3; ++j) data.data[i+j] += f;
    }
    g.putImageData(data,0,0);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 4;
    return texture;
  }

  const batches = new Map(), grit = gritMap();
  function finish(name,color,roughness=.74,metalness=0,options={}) {
    const material = new THREE.MeshStandardMaterial({name,color,roughness,metalness,vertexColors:true,...options});
    const batch = {material,p:[],c:[],uv:[]};
    batches.set(name,batch);
    return batch;
  }
  const masonry = {map:grit};
  const brick = finish('Hand-set red oxide brick',0xa7543c,.83,0,masonry);
  const joint = finish('Warm grey lime pointing',0xa49381,.94,0,masonry);
  const stone = finish('Honed buff sandstone',0xc3b39d,.8,0,masonry);
  const base = finish('Ground-stained granite',0x918477,.88,0,masonry);
  const iron = finish('Bottle teal enamel on iron',0x255052,.41,.39);
  const black = finish('Forged blue-black steel',0x303d44,.43,.58);
  const glass = finish('Wavy pale blue mill glass',0x91b6bd,.245,.16,
    {side:THREE.DoubleSide,transparent:true,opacity:.9,depthWrite:false});

  // Collect wound faces by finish to keep each material to a single draw call.
  function face(m,p,t=1) {
    for (let i=1; i+1<p.length; ++i) {
      for (const a of [p[0],p[i],p[i+1]]) {
        const [x,y,z,v=1] = a, k=t*v;
        m.p.push(x,y,z);
        m.c.push(k,k,k);
        m.uv.push(x+.73*z,y+.62*z);
      }
    }
  }

  // Convex profiles, in counterclockwise order looking at the street face.
  // The two bevel loops also catch light on the factory interior.
  function solid(m,p,z0,z1,r=.005,t=1) {
    const n = p.length;
    if (n<3) return;
    let area = 0;
    const normals = p.map(([x,y],i) => {
      const [a,b] = p[(i+1)%n], len = Math.hypot(a-x,b-y);
      area += x*b-y*a;
      r = Math.min(r,len*.23);
      return [(y-b)/(len||1),(a-x)/(len||1)];
    });
    if (area<1e-9) return;
    r = Math.min(r,(z1-z0)*.42);
    const inner = r>1e-5 ? p.map(([x,y],i) => {
      const [a,b] = normals[(i+n-1)%n], [c,d] = normals[i];
      const k = r/Math.max(.36,1+a*c+b*d);
      return [x+(a+c)*k,y+(b+d)*k];
    }) : p;
    const ring = (profile,z) => profile.map(([x,y])=>[x,y,z]);
    const front = ring(inner,z1), back = ring(inner,z0);
    const a = ring(p,z0+r), b = ring(p,z1-r);
    face(m,front,t);
    face(m,back.slice().reverse(),t*.96);
    for (let i=0; i<n; ++i) {
      const j = (i+1)%n;
      face(m,[a[i],a[j],b[j],b[i]],t*.88);
      if (inner!==p) {
        face(m,[b[i],b[j],front[j],front[i]],t*.97);
        face(m,[back[i],back[j],a[j],a[i]],t*.93);
      }
    }
  }
  function box(m,x,y,z,w,h,d,r=.005,t=1) {
    solid(m,rect(x,y,w,h),z-d/2,z+d/2,r,t);
  }

  // A strip of hand-laid brickwork. End closers retain the bond at the jambs.
  function course(row,lo=-2,hi=2,trim=null) {
    const y = row*.1;
    if (!trim) box(joint,(lo+hi)/2,y+.05,0,hi-lo,.1,.323,0);
    for (let x=-2-(row%2)*.125; x<hi; x+=.25) {
      const a = Math.max(x,lo), b = Math.min(x+.25,hi);
      if (b-a<.021) continue;
      let p = rect((a+b)/2,y+.05,b-a-.009,.091);
      if (trim) p = trim(p);
      const t = .84+.29*random()+(random()-.5)*.11;
      solid(brick,p,-.171-.004*random(),.171+.004*random(),.004,t);
    }
  }

  function pin(m,x,y,z0,z1,r,sides=10,t=1) {
    const p = Array.from({length:sides},(_,i) => {
      const a = i*2*pi/sides;
      return [x+r*cos(a),y+r*sin(a)];
    });
    solid(m,p,z0,z1,Math.min(.003,r*.18),t);
  }

  function plinth() {
    box(joint,0,.195,0,4,.39,.34,0,.77);
    for (let i=0; i<8; ++i) {
      const x = (i-3.5)*.5;
      box(base,x,.151,0,.49,.302,.382,.013,.86+.23*random());
    }
    box(base,0,.309,0,4,.022,.389,.003,.66);
    for (let i=0; i<4; ++i) box(stone,i-1.5,.36,0,.996,.08,.405,.009,.85);
  }
  plinth();

  const rust = finish('Old red lead and iron scale',0x975334,.87,.18,masonry);
  const edge = finish('Chipped plate glass edges',0xc5ebea,.18,.19,{side:THREE.DoubleSide});
  const wood = finish('Rough sawn pine',0xac6a38,.82,0,masonry);
  const knot = finish('Pine heartwood and saw marks',0x774327,.89,0,masonry);

  // The steel lintel rests on two stone pads, well beyond the clear opening.
  for (let row=4; row<40; ++row) {
    if (row<9 || row>=36) course(row);
    else {
      const limit = row<33 ? 1.5 : 1.75;
      course(row,-2,-limit);
      course(row,limit,2);
    }
  }
  for (const sign of [-1,1]) {
    box(stone,sign*1.602,3.265,0,.312,.087,.387,.007,.83);
    box(base,sign*1.365,.763,0,.274,.151,.408,.01,.92);
  }
  box(black,0,3.45,0,3.51,.3,.307,.007,.94);
  for (const y of [3.326,3.573]) {
    box(iron,0,y,0,3.564,.054,.427,.006,.96);
    box(rust,0,y-.022,.212,3.541,.009,.008,.001,.74);
  }
  for (let side of [-1,1]) {
    for (let i=-3; i<=3; ++i) {
      const x=i*.528;
      box(iron,x,3.45,side*.168,.087,.21,.062,.005,1.03);
      for (const y of [3.39,3.51]) {
        pin(i%3===0?rust:black,x,y,side*.205-.015,side*.205+.015,.023,8,1.41);
      }
    }
  }
  box(base,0,.838,.021,3.355,.101,.432,.007,.88);
  for (let j=-1; j<2; ++j) {
    box(stone,j*1.158,.898,.032,1.15,.087,.512,.009,.9+.13*random());
  }
  box(black,0,.951,-.006,3.013,.065,.255,.008);
  for (const sign of [-1,1]) {
    box(iron,sign*1.451,2.10,-.029,.113,2.421,.226,.009,.92);
    box(iron,sign*1.399,2.10,.055,.032,2.32,.094,.004,1.37);
    box(iron,0,2.10+sign*1.154,-.029,2.83,.103,.226,.009);
    box(iron,0,2.10+sign*1.113,.05,2.83,.03,.095,.003,1.28);
  }

  // Steel T bars. The impact tore through the cross at the right of centre.
  function vertical(x,lo,hi) {
    box(iron,x,(lo+hi)/2,-.011,.05,hi-lo,.12,.004,1.06);
    box(iron,x,(lo+hi)/2,.052,.076,hi-lo,.027,.004,1.13);
  }
  function horizontal(y,lo,hi) {
    box(iron,(lo+hi)/2,y,-.011,hi-lo,.054,.11,.004,.94);
    box(iron,(lo+hi)/2,y,.043,hi-lo,.07,.028,.003,1.23);
  }
  for (const x of [-.84,-.28,.84]) vertical(x,.973,3.227);
  vertical(.28,.974,1.582);
  vertical(.28,2.635,3.223);
  for (const y of [1.54,2.66]) horizontal(y,-1.406,1.406);
  horizontal(2.1,-1.411,-.198);
  horizontal(2.1,.738,1.411);

  // Jagged ends of torn muntins show bare iron inside the paint line.
  solid(iron,[[.252,2.635],[.183,2.463],[.243,2.508],[.259,2.486],[.314,2.641]],-.048,.058,.002);
  solid(rust,[[.246,1.563],[.307,1.562],[.36,1.718],[.319,1.701],[.309,1.744]],-.052,.061,.002);
  solid(rust,[[.672,2.166],[.744,2.071],[.742,2.135]],-.048,.057,.002,.7);
  solid(rust,[[-.214,2.076],[-.116,2.038],[-.207,2.128]],-.048,.054,.002,.72);
  for (const x of [-1.45,1.45]) {
    for (const y of [1.13,2.10,3.063]) {
      box(black,x,y,.101,.084,.182,.066,.005);
      pin(rust,x,y,.132,.146,.03,6,.81);
    }
  }

  function seam(a,b,width) {
    const dx=b[0]-a[0], dy=b[1]-a[1], scale=width/(Math.hypot(dx,dy)||1);
    const x=dy*scale, y=-dx*scale;
    face(edge,[[a[0]+x,a[1]+y,a[2]+.002],[b[0]+x,b[1]+y,b[2]+.002],
      [b[0]-x,b[1]-y,b[2]+.002],[a[0]-x,a[1]-y,a[2]+.002]]);
  }
  function fracture(points) {
    for (let i=1; i<points.length; ++i) seam([...points[i-1],-.006],[...points[i],-.006],.004-i*.00032);
  }

  // Separate, uneven splinters bound a real hole through the wall.
  // Clockwise and counter-clockwise faces use the same fracture positions.
  function smashed(x,y,r,pattern) {
    const size = pattern.length, steps = size/4;
    const outer=[], inner=[];
    for (let i=0; i<size; ++i) {
      const k=i%steps/steps*2-1;
      const [u,v]=[[k,-1],[1,k],[-k,1],[-1,-k]][Math.floor(i/steps)];
      const f=pattern[i];
      outer.push([x+r*u,y+r*v,-.01,.68+.23*v]);
      inner.push([x+r*f*u,y+r*f*v,-.014+.022*random(),.87+.31*random()]);
    }
    for (let i=0; i<size; ++i) {
      const j=(i+1)%size;
      face(glass,[outer[i],outer[j],inner[j],inner[i]],.76+.35*random());
      seam(inner[i],inner[j],.006);
      if (i%3!==1) seam(outer[i],inner[i],.003);
    }
  }
  crushedPanes();
  function crushedPanes() {
    for (let i=-2; i<=2; ++i) {
      for (let j=0; j<4; ++j) {
        if ((j===1||j===2) && (i===0||i===1)) continue;
        if ((i===-2 && j===0)||(i===-1 && j===3)) continue;
        const x=i*.56, y=1.26+j*.56;
        face(glass,rect(x,y,.56,.56).map(([u,v],k)=>[u,v,-.01,[.32,.58,.99,.73][k]]),.89+.29*random());
      }
    }
    smashed(.28,2.10,.56,[
      .79,.62,.68,.34,.94,.69,.73,.85,
      .76,.87,.68,.28,.93,.74,.85,.64,
      .87,.61,.83,.66,.88,.32,.66,.54,
      .78,.55,.89,.79,.91,.66,.33,.82]);
    smashed(-1.12,1.26,.28,[.84,.72,.81,.44,.87,.71,.36,.75,.85,.56,.76,.43,.69,.92,.65,.81]);
    smashed(-.56,2.94,.28,[.24,.48,.76,.42,.63,.29,.37,.49,.28,.54,.39,.52,.46,.67,.43,.32]);
    fracture([[-.28,2.56],[-.47,2.47],[-.58,2.51],[-.72,2.36],[-.81,2.32]]);
    fracture([[-.47,2.47],[-.52,2.31],[-.66,2.12]]);
    fracture([[.86,1.67],[1.05,1.85],[1.18,1.80],[1.36,1.93]]);
    fracture([[1.05,1.85],[1.03,1.92],[1.15,2.07]]);
    fracture([[.42,2.68],[.59,2.83],[.6,2.96],[.79,3.14]]);
  }

  // Salvaged repair board braced against a sleeper block at the jamb.
  const ax=-1.71, ay=2.033, angle=-.733;
  const plank = (u,v)=>[ax+u*cos(angle)-v*sin(angle),ay+u*sin(angle)+v*cos(angle)];
  const plankRect = (u,v,w,h)=>rect(u,v,w,h).map(p=>plank(...p));
  const [cx,cy]=plank(.169,0);
  box(knot,cx,cy,.233,.149,.298,.13,.009,.87);
  solid(wood,plankRect(.949,0,1.888,.203),.291,.346,.007);
  solid(wood,plankRect(.937,.117,1.868,.03),.292,.348,.004,.84);
  for (let i=0; i<34; ++i) {
    const u=.21+1.46*random(), v=.18*random()-.09;
    const w=.028+.173*random(), h=.001+.004*random();
    face(i%4?knot:wood,[[u-w,v],[u,v-h],[u+w,v+.002],[u+.031,v+h]]
      .map(p=>[...plank(...p),.3466]),i%4?1.13:1.48);
  }
  for (const [u,v] of [[.14,.053],[.19,-.047],[1.694,.032],[1.75,-.042]]) {
    const [x,y]=plank(u,v);
    pin(knot,x,y,.344,.349,.024,8,.73);
    pin(black,x,y,.349,.361,.017,8,1.29);
  }
  for (const [u,v] of [[.482,.042],[1.192,-.049]]) {
    const oval=Array.from({length:14},(_,j)=>plank(u+.046*cos(j*pi/7),v+.012*sin(j*pi/7)));
    solid(knot,oval,.3464,.3474,0,.91);
  }

  // Water staining follows the lower corners and the lintel fasteners.
  for (const x of [-1.455,1.442]) {
    for (let j=0; j<18; ++j) {
      const y=1.048+2.18*random(), w=.004+.016*random(), h=.018+.072*random();
      face(rust,[[x-w,y,.085],[x-w*.3,y-h,.085],[x+w,y+h*.21,.085]],.69+.72*random());
    }
  }
  for (let k=-3; k<=3; ++k) {
    const x=k*.528;
    for (const d of [-.065,.078]) {
      const h=.025+.144*random();
      face(rust,[[x+d-.015,3.543,.155],[x+d,3.543-h,.155],[x+d+.01,3.543,.155]],.82);
    }
  }

  for (const [name,{material,p,c,uv}] of batches) {
    if (!p.length) continue;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geometry.computeVertexNormals();
    const piece = new THREE.Mesh(geometry,material);
    piece.name = name;
    group.add(piece);
  }
  return group;
}
