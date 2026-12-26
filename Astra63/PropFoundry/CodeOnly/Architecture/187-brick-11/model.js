import * as THREE from 'three';

// Four-metre factory bay. Bond repeats on 250 x 100 mm centres.
// The 350 mm wall body has its outer face at z = .175, floor at y = 0.
// Butt adjoining units together at x = +/-2, stack on a 4 m rise.
export const view = [-.385, .188, 1];

export function createProp() {
  const group = new THREE.Group();
  group.name = 'Paired double-glazed factory casements';
  let seed = 18711;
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
    box(joint,0,.195,0,3.998,.39,.34,0,.77);
    for (let i=0; i<8; ++i) {
      const x = (i-3.5)*.5;
      box(base,x,.151,0,.49,.302,.382,.013,.86+.23*random());
    }
    box(base,0,.309,0,4,.022,.389,.003,.66);
    for (let i=0; i<4; ++i) box(stone,i-1.5,.36,0,.996,.08,.405,.009,.85);
  }
  plinth();

  // Matching openings separated by a half-metre brick pier. Each has its own
  // double frame, with an air space between the two sets of lights.
  for (let i=4; i<9; ++i) course(i);
  for (let i=9; i<32; ++i) {
    course(i,-2,-1.50);
    course(i,-.25,.25);
    course(i,1.50,2);
  }
  for (let i=32; i<35; ++i) {
    course(i,-2,-1.625);
    course(i,-.125,.125);
    course(i,1.625,2);
  }
  for (let i=35; i<39; ++i) course(i,-1.999,1.999);
  box(joint,0,3.953,0,3.998,.094,.345,0);
  for (let i=0; i<16; ++i) {
    const x=(i-7.5)*.25;
    box(brick,x,3.952,0,.242,.095,.376,.005,.86+.26*random());
    box(brick,x,3.828,0,.151,.15,.426,.008,.83+.17*random());
  }
  box(brick,0,3.896,.008,4,.035,.41,.003,.69);
  box(brick,0,3.736,.008,4,.039,.381,.004,.8);

  function lintel(x) {
    box(joint,x,3.35,0,1.5,.3,.335,0);
    // Nine tapered voussoirs in a shallow jack arch.
    for (let i=0; i<9; ++i) {
      const a = i/9*2-1+.006, b = (i+1)/9*2-1-.006;
      const y = i===4 ? 3.155 : 3.204, h = i===4 ? 3.53 : 3.493;
      const p = [[x+a*.614,y],[x+b*.614,y],[x+b*.75,h],[x+a*.75,h]];
      solid(i===4?stone:brick,p,-.192,i===4?.238:.205,.007,i===4?1:.99+.26*random());
    }
    for (const sign of [-1,1]) {
      const a=x+sign*.615, b=x+sign*.75;
      const wedge=[[a,3.205],[b,3.205],[b,3.476]];
      solid(brick,sign===1?wedge:wedge.reverse(),-.183,.19,.004,.92);
      box(stone,x+sign*.684,3.159,0,.226,.079,.428,.007,.87);
    }
    box(brick,x,3.509,0,1.583,.062,.415,.005,.83);
    box(stone,x,3.19,.012,1.222,.055,.395,.004,.88);
    // Moulded, separately bedded stool with an overhanging nose.
    box(base,x,.774,.038,1.42,.066,.435,.007,.72);
    box(stone,x,.852,.046,1.578,.104,.522,.009);
    box(stone,x,.918,.028,1.426,.036,.44,.005,.91);
    for (const sign of [-1,1]) box(stone,x+sign*.53,.72,.011,.185,.152,.418,.012,.76);
  }

  const putty = finish('Sun-faded green linseed putty',0x52807b,.58);
  const innerGlass = finish('Cool inner sheet glass',0x688b92,.29,.11,
    {side:THREE.DoubleSide,transparent:true,opacity:.73,depthWrite:false});

  function glazing(m,x,y,z,w,h) {
    const f = (.8+.28*random()) * (.88+.075*y);
    face(m,rect(x,y,w,h).map(([u,v],i)=>[u,v,z,[.37,.61,1.04,.82][i]]),f);
  }

  // Pivot the whole outer ventilator, including its putty and glass,
  // about a pair of top hinges. The inner transom remains fixed.
  function pivot(top,z,angle,make) {
    const ranges = [...batches.values()].map(m=>[m,m.p.length]);
    make();
    const c = cos(angle), s = sin(angle);
    for (const [m,offset] of ranges) {
      for (let i=offset; i<m.p.length; i+=3) {
        const y0=m.p[i+1]-top, z0=m.p[i+2]-z;
        m.p[i+1] = top+c*y0+s*z0;
        m.p[i+2] = z-s*y0+c*z0;
      }
    }
  }

  function casement(x,angle) {
    lintel(x);
    // Rebate and drip. The two glazing lines are 160 mm apart.
    for (const sign of [-1,1]) {
      box(iron,x+sign*.602,2.04,-.008,.062,2.254,.263,.007,.86);
      box(iron,x+sign*.585,2.04,.123,.063,2.228,.044,.005,1.18);
      box(iron,x+sign*.57,2.04,-.137,.083,2.228,.038,.005,1.06);
    }
    for (const y of [.969,2.561,3.128]) {
      box(iron,x,y,-.006,1.215,.082,.249,.007,.85);
      box(iron,x,y-.033,.127,1.228,.027,.087,.004,1.39);
    }
    const transom = 2.834;
    for (const outer of [false,true]) {
      const z = outer?.071:-.089;
      const m = outer?glass:innerGlass;
      const depth = outer?.088:.066;
      const t = outer?1.19:1.02;
      // Paired side-hung leaves below the top light.
      for (const sign of [-1,1]) {
        const cx = x+sign*.28;
        for (const y of [1.036,2.491]) box(iron,cx,y,z,.556,.061,depth,.005,t);
        for (const k of [-1,1]) {
          const sx = cx+k*.251;
          box(iron,sx,1.762,z,.054,1.45,depth,.005,t);
          box(putty,sx-k*.026,1.762,z+(outer?.018:-.018),.019,1.408,.029,.002,.78);
        }
        for (let j=0; j<3; ++j) {
          const y = 1.064+(j+.5)*.465;
          glazing(m,cx,y,z,.456,.465);
          if (j<2) box(iron,cx,y+.2325,z,.448,.041,depth*.72,.004,t);
        }
      }
      pivot(3.086,z,outer?angle:0,()=>{
        for (const sign of [-1,1]) {
          box(iron,x+sign*.529,transom,z,.071,.512,depth,.005,t);
          box(iron,x,transom+sign*.218,z,1.013,.071,depth,.005,t);
          box(iron,x+sign*.166,transom,z,.032,.382,.065,.004,t);
          box(putty,x,transom+sign*.183,z,.998,.018,.04,.002,.88);
        }
        for (let j=-1; j<=1; ++j) glazing(m,x+j*.332,transom,z,.333,.381);
        if (outer) {
          box(iron,x,2.613,.126,1.101,.034,.072,.004,1.38);
          box(black,x,2.63,.168,.174,.051,.022,.004);
          for (const k of [-1,1]) pin(gold,x+.057*k,2.63,.178,.194,.015,8);
        }
      });
    }
    for (const side of [-1,1]) {
      // Knuckle hinges and the stays limiting the throw of the hopper.
      const xc=x+side*.368;
      box(black,xc,3.098,.134,.108,.119,.022,.004);
      rod(gold,[xc-.067,3.087,.154],[xc+.067,3.087,.154],.018,10);
      if (angle>.05) {
        const ex=x+side*.558;
        rod(black,[ex,2.667,.095],[ex,3.086-.33*cos(angle),.071+.33*sin(angle)],.012,8);
        pin(gold,ex,2.664,.121,.151,.022,8);
      }
      for (const y of [1.193,2.348]) {
        const cx=x+side*.548;
        box(black,cx,y,.145,.096,.132,.022,.003);
        rod(gold,[cx,y-.079,.165],[cx,y+.079,.165],.019,10,.91);
        pin(gold,cx-side*.036,y,.152,.165,.01,8);
      }
    }
    // Two espagnolette handles and matching inside levers.
    for (const side of [-1,1]) {
      const x0=x+.029, y=1.751, z=side*.135;
      box(black,x0,y,z,.077,.245,.043,.006);
      for (const k of [-1,1]) pin(gold,x0,y+k*.087,z-.029,z+.029,.013,8);
      rod(gold,[x0,y,z],[x0,y,side*.208],.031,10);
      rod(gold,[x0,y,side*.206],[x0-.121,y-.031,side*.206],.018,10);
    }
  }
  casement(-.875,.54);
  casement(.875,.012);

  // Forged timber tie at the centre pier. A square nut sits on its washer.
  for (const s of [-1,1]) {
    const p = [[-.027,-.166],[.027,-.166],[.051,.153],[0,.206],[-.051,.153]];
    const a = s*.69;
    solid(black,p.map(([x,y])=>[x*cos(a)-y*sin(a),2.042+y*cos(a)+x*sin(a)]),.17,.205,.005);
  }
  pin(black,0,2.04,.187,.231,.087,12);
  pin(gold,0,2.04,.23,.263,.055,4,.66);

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
