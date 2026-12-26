import * as THREE from 'three';

// Four-metre factory bay. Bond repeats on 250 x 100 mm centres.
// The 350 mm wall body has its outer face at z = .175, floor at y = 0.
// Butt adjoining units together at x = +/-2, stack on a 4 m rise.
export const view = [.395, .205, 1];

export function createProp() {
  const group = new THREE.Group();
  group.name = 'Round-headed mill window with guard irons';
  let seed = 5903;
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
  const gold = finish('Worn brass fittings',0xc69452,.35,.66);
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

  function rod(m,start,end,r,sides=8,t=1) {
    const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end);
    const w = b.clone().sub(a).normalize();
    const u = new THREE.Vector3(Math.abs(w.x)<.8?1:0,Math.abs(w.x)<.8?0:1,0).cross(w).normalize();
    const v = w.clone().cross(u);
    const rim = c => Array.from({length:sides},(_,i) => {
      const angle = i*2*pi/sides;
      return c.clone().addScaledVector(u,r*cos(angle)).addScaledVector(v,r*sin(angle)).toArray();
    });
    const A = rim(a), B = rim(b);
    for (let i=0; i<sides; ++i) {
      const j = (i+1)%sides;
      face(m,[A[i],A[j],B[j],B[i]],t);
    }
    face(m,A.reverse(),t);
    face(m,B,t);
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

  // Recess for the round-headed barred window, sill to spring to crown.
  const spring = 2.30, radius = 1.125, crown = 1.42, sill = .80;
  const radial = (r,a) => [r*cos(a),spring+r*sin(a)];
  function arc(m,inside,outside,a,b,z0,z1,bevel=.003,t=1) {
    solid(m,[radial(inside,a),radial(outside,a),radial(outside,b),radial(inside,b)],z0,z1,bevel,t);
  }

  // Trim the coursing tangent to the outside of the voussoirs.
  function spandrel(p) {
    let x = (p[0][0]+p[2][0])/2, y = (p[0][1]+p[2][1])/2-spring;
    const d = Math.hypot(x,y);
    x /= d;
    y /= d;
    const delta = ([u,v]) => x*u+y*(v-spring)-crown-.001;
    const result = [];
    for (let i=0; i<p.length; ++i) {
      const a=p[i], b=p[(i+1)%p.length], f=delta(a), g=delta(b);
      if (f>=0) result.push(a);
      if ((f<0)!==(g<0)) {
        const k = f/(f-g);
        result.push([a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1])]);
      }
    }
    return result;
  }
  for (let i=4; i<8; ++i) course(i);
  for (let i=8; i<23; ++i) {
    course(i,-2,-1.375);
    course(i,1.375,2);
    for (const sign of [-1,1]) {
      const x = 1.25*sign;
      box(joint,x,i*.1+.05,0,.25,.1,.353,0);
      box(brick,x,i*.1+.05,0,.244,.09,i%2?.398:.382,.006,1.01+.19*random());
    }
  }
  for (const side of [-1,1]) box(joint,side*(2+radius)/2,3.15,0,2-radius,1.7,.323,0);
  for (let i=0; i<48; ++i) {
    const [x,a] = radial(radius,i*pi/48), [y,b] = radial(radius,(i+1)*pi/48);
    solid(joint,[[y,b],[x,a],[x,4],[y,4]],-.1615,.1615,0);
  }
  for (let i=23; i<40; ++i) course(i,-2,2,spandrel);

  // Radial brick arch with a projecting key and two moulded imposts.
  const rings = 27;
  for (let i=0; i<rings; ++i) {
    const a=i*pi/rings, b=(i+1)*pi/rings;
    if (i===13) {
      arc(stone,1.079,1.511,a-.003,b+.003,-.214,.26,.009);
      arc(base,1.231,1.443,a+.027,b-.027,.259,.273,.005,.93);
      arc(stone,1.256,1.42,a+.037,b-.037,.272,.283,.003);
      continue;
    }
    arc(brick,radius,crown,a+.004,b-.004,-.192,.201+.012*(i%2),.005,.86+.36*random());
    arc(brick,crown-.005,1.472,a+.002,b-.002,-.199,.221,.003,.79+.12*random());
  }
  for (const side of [-1,1]) {
    const x = side*1.264;
    box(stone,x,2.258,0,.342,.127,.44,.009,.96);
    box(stone,x,2.321,0,.393,.052,.493,.006);
    box(base,x,2.176,0,.32,.034,.429,.004);
    box(stone,x,.876,0,.295,.146,.421,.008,.89);
    // Stone consoles and the returned drip beneath the opening.
    box(stone,side*1.086,.601,.067,.186,.17,.35,.012,.84);
    box(stone,side*1.086,.656,.073,.248,.09,.425,.008,.94);
  }
  box(base,0,.703,.011,2.84,.063,.447,.006,.76);
  box(stone,0,.752,.034,2.962,.104,.515,.011);
  box(stone,0,.812,.024,2.838,.037,.439,.006,.94);

  // Recessed leaded lights with a cast fanlight above the transom.
  const opening=1.026, bottom=.863;
  for (const side of [-1,1]) {
    box(iron,side*1.072,1.55,-.034,.109,1.50,.162,.009);
    box(iron,side*1.018,1.565,-.044,.038,1.47,.124,.004,1.33);
  }
  box(iron,0,.85,-.034,2.162,.102,.162,.007);
  box(iron,0,spring,-.034,2.214,.101,.176,.009);
  box(iron,0,spring-.05,.038,2.11,.023,.069,.004,1.32);
  for (let i=0; i<6; ++i) {
    const x = -.855+i*.342;
    for (let j=0; j<3; ++j) {
      const y = bottom+(j+.5)*.473, t=.91+.2*random();
      face(glass,rect(x,y,.342,.473).map(([u,v],k)=>[u,v,-.055,[.40,.53,1.02,.78][k]]),t);
    }
    if (i<5) box(iron,x+.171,1.565,-.048,.033,1.43,.066,.004,1.22);
  }
  for (let i=1; i<3; ++i) box(iron,0,bottom+i*.473,-.048,2.049,.035,.066,.004,1.18);
  for (let i=0; i<36; ++i) {
    const a=i*pi/36, b=(i+1)*pi/36;
    arc(iron,opening,1.134,a,b,-.115,.05,.002);
    arc(iron,.997,1.033,a,b,-.096,.018,.001,1.32);
    arc(iron,.464,.511,a,b,-.089,.006,.001);
    const A=radial(opening,a), B=radial(opening,b);
    face(glass,[[0,spring,-.052,.49],[...A,-.052,.67+.51*sin(a)],[...B,-.052,.67+.51*sin(b)]],.92+i%4*.023);
  }
  for (let i=1; i<12; ++i) {
    const a=i*pi/12;
    rod(black,[...radial(.114,a),.049],[...radial(1.054,a),.049],i%3?.017:.023,8,1.07);
  }
  pin(iron,0,spring,-.122,.154,.153,20,1.16);
  pin(black,0,spring,.153,.172,.116,20);
  pin(gold,0,spring,.171,.191,.065,16);
  pin(gold,0,spring,.190,.207,.036,6,.76);

  // Wrought bars stand clear of the glass, strapped into stone sockets.
  box(iron,0,.856,.092,2.17,.065,.156,.005,1.1);
  box(iron,0,2.268,.085,2.17,.059,.132,.005,1.1);
  for (let i=-5; i<=5; ++i) {
    const x = i*.171;
    rod(black,[x,.86,.121],[x,2.297,.121],i%2?.02:.025,8);
    for (const y of [.914,2.208]) {
      box(iron,x,y,.121,.069,.071,.069,.004,1.28);
      box(black,x,y-.032,.121,.074,.014,.073,.002);
    }
  }
  for (const y of [1.336,1.809]) {
    box(black,0,y,.15,2.429,.062,.042,.004);
    for (let i=-5; i<=5; ++i) pin(i%2?black:gold,i*.171,y,.169,.185,.019,8);
    for (const side of [-1,1]) {
      const x = side*1.163;
      box(iron,x,y,.177,.129,.179,.107,.007);
      for (const k of [-1,1]) pin(gold,x,y+k*.049,.226,.249,.017,6,.97);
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
