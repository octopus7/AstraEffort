import * as THREE from 'three';

// Four-metre factory bay. Bond repeats on 250 x 100 mm centres.
// The 350 mm wall body has its outer face at z = .175, floor at y = 0.
// Butt adjoining units together at x = +/-2, stack on a 4 m rise.
export const view = [.46, .255, 1];

export function createProp() {
  const group = new THREE.Group();
  group.name = 'Basement pavement lights with splayed cheeks';
  let seed = 44327;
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

  // Foundation course, with a through-opening 2.75 m wide at pavement
  // level. The splayed cheeks return into the masonry at either jamb.
  const centre=-.20;
  box(base,0,.077,0,3.998,.154,.363,.006,.77);
  for (let i=0; i<8; ++i) box(base,(i-3.5)*.5,.08,.01,.492,.16,.396,.008,.85+.22*random());
  for (const [x,w] of [[-1.7875,.425],[1.5875,.825]]) {
    box(joint,x,.635,0,w,.972,.331,0,.72);
    for (let i=0; i<4; ++i) {
      const count = w>.65 && i%2===1 ? 2 : 1;
      for (let k=0; k<count; ++k) {
        box(base,x+w*((k+.5)/count-.5),.279+i*.241,0,w/count-.012,.23,.379,.009,.87+random()*.24);
      }
    }
  }
  box(joint,0,1.252,0,3.998,.296,.34,0);
  for (let i=0; i<5; ++i) box(stone,(i-2)*.8,1.23,0,.791,.226,.396,.009,.79+.17*random());
  box(base,0,1.332,0,4,.037,.417,.004,.74);
  box(stone,0,1.374,0,4,.059,.464,.008,.96);
  for (let row=14; row<40; ++row) {
    const end = row>=34 ? 1.999 : 2;
    course(row,-end,end);
  }
  // A shallow diaper course of projecting bricks under the top moulding.
  const ochre=finish('Ochre glazed header brick',0xc48653,.67,0,masonry);
  for (let i=0; i<16; ++i) {
    const x=(i-7.5)*.25;
    const diamond=rect(0,0,.146,.146).map(([s,t])=>[x+(s-t)*.707107,3.632+(s+t)*.707107]);
    solid(i%2?brick:ochre,diamond,-.194,.209,.006,i%2?.77:.92);
    box(brick,x,3.844,0,.241,.121,.401,.006,.9+.24*random());
  }
  for (const y of [3.49,3.776]) box(brick,0,y,0,4,.073,.394,.006,.82);
  box(brick,0,3.933,0,4,.061,.436,.006,.84);


  // Cast wall ties pick up the floor joists behind the face brick.
  for (const sign of [-1,1]) {
    const x=centre+1.094*sign, y=2.742;
    for (const s of [-1,1]) {
      pin(black,x,y+s*.137,.167,.209,.054,8,.93);
      const p=[[-.037,-.073],[.037,-.073],[.047,.067],[-.047,.067]];
      solid(black,p.map(([u,v])=>[x+u*s,y+s*(.086+v)]),.17,.207,.004);
    }
    pin(black,x,y,.166,.211,.119,12);
    pin(iron,x,y,.21,.225,.087,12,1.18);
    pin(gold,x,y,.223,.261,.051,6,.69);
    pin(black,x,y,-.221,-.163,.096,12);
    pin(gold,x,y,-.243,-.219,.046,6,.67);
  }

  function returnCheek(x) {
    const n=stone.p.length;
    solid(stone,[[-.586,.109],[.151,.109],[.151,1.14],[-.185,1.14],[-.586,.212]],x-.068,x+.068,.011,.92);
    // Sweep the section across X, keeping its bevel continuous along the rake.
    for (let k=n; k<stone.p.length; k+=3) {
      const a=stone.p[k];
      stone.p[k]=stone.p[k+2];
      stone.p[k+2]=-a;
    }
  }
  for (const sign of [-1,1]) returnCheek(centre+sign*1.383);
  box(base,centre,.072,.282,2.949,.136,.647,.008,.77);
  box(stone,centre,.146,.301,2.982,.098,.684,.011,.92);
  box(black,centre,1.104,-.012,2.783,.097,.399,.007);
  box(iron,centre,1.143,.187,2.889,.042,.111,.005,1.22);

  // Flush interior liner, followed by the raked exterior daylight frame.
  // Raising the lower edge outward catches light from the pavement.
  for (const y of [.197,1.067]) box(iron,centre,y,-.081,2.76,.083,.147,.007);
  for (const side of [-1,1]) box(iron,centre+side*1.305,.636,-.082,.089,.917,.166,.006,.93);
  const slope=.405;
  const width=.851;
  const glint=finish('Sky sheen on rippled glass',0xd7eff2,.27,.17,
    {side:THREE.DoubleSide,transparent:true,opacity:.27,depthWrite:false});
  const ranges=[...batches.values()].map(m=>[m,m.p.length]);
  for (let i=-1; i<=1; ++i) {
    const x=centre+i*width;
    // Each small sash carries two large lights separated by a rebated bar.
    for (const side of [-1,1]) {
      const cx=x+side*.195;
      face(glass,rect(cx,-.5,.389,.844).map(([u,v],k)=>[u,v,-.003,[.33,.55,.99,.82][k]]),.86+.21*random());
      for (const shift of [0,.095]) {
        const y=-.616+.12*i+.064*side+shift;
        const w=shift===0?.071:.024;
        face(glint,[[cx-.192,y,.001],[cx+.192,y+.208,.001],[cx+.192,y+.208+w,.001],[cx-.192,y+w,.001]]);
      }
      box(iron,x+side*.396,-.50,.002,.063,.946,.113,.006,1.16);
      box(iron,x,-.50+side*.415,.011,.786,.066,.123,.006,1.24);
      box(black,x+side*.357,-.5,.017,.024,.811,.042,.003);
      box(black,x+side*.242,-.093,.082,.122,.111,.022,.003,.99);
      rod(gold,[x+side*.242-.073,-.056,.098],[x+side*.242+.073,-.056,.098],.017,10,.88);
    }
    box(iron,x,-.5,.001,.041,.86,.087,.004,1.37);
    box(black,x,-.867,.086,.221,.1,.028,.005);
    for (const side of [-1,1]) pin(gold,x+side*.072,-.867,.092,.126,.018,6);
    // Bent pull handles on the lower rails.
    for (const side of [-1,1]) rod(gold,[x+side*.073,-.867,.105],[x+side*.073,-.814,.157],.013);
    rod(gold,[x-.079,-.814,.157],[x+.079,-.814,.157],.015);
  }
  for (const y of [-.031,-.965]) box(iron,centre,y,-.007,2.694,.073,.139,.006,.93);
  for (let j=0; j<=3; ++j) {
    const x=centre+(j-1.5)*width;
    box(iron,x,-.497,-.046,.049,.955,.123,.004);
    box(iron,x,-.497,.058,.039,.974,.044,.003,1.36);
    for (const y of [-.184,-.501,-.814]) pin(black,x,y,.075,.088,.014,8);
  }
  for (const [m,offset] of ranges) {
    for (let k=offset; k<m.p.length; k+=3) {
      const y=m.p[k+1], z=m.p[k+2];
      m.p[k+1]=1.085+y*cos(slope)+z*sin(slope);
      m.p[k+2]=.144-y*sin(slope)+z*cos(slope);
    }
  }

  // A socketed rainwater pipe takes roof runoff clear of the low lights.
  const patina=finish('Verdigris on cast collars',0x47796e,.5,.32);
  const bore=finish('Wet pipe interior',0x202c30,.81,.1);
  const X=1.591, Z=.35, Y=.393, R=.213, N=18;
  function rim(y,z,r,angle=0) {
    return Array.from({length:N},(_,i)=>{
      const a=i*2*pi/N;
      return [X+r*cos(a),y+r*sin(a)*sin(angle),z+r*sin(a)*cos(angle)];
    });
  }
  function join(m,a,b,t=1) {
    for (let i=0; i<N; ++i) {
      const j=(i+1)%N;
      face(m,[a[i],a[j],b[j],b[i]],t);
    }
  }
  const r=.095;
  const mouth = rim(4,Z,.107);
  join(iron,mouth,rim(3.92,Z,.107));
  join(iron,rim(3.92,Z,.107),rim(3.897,Z,r));
  join(iron,rim(3.897,Z,r),rim(Y,Z,r));
  join(patina,rim(4,Z,.081),mouth);
  join(bore,rim(3.74,Z,.081),rim(4,Z,.081));
  face(bore,rim(3.74,Z,.081).reverse(),.57);
  const bend=(a,rr,d=0)=>rim(Y-R*sin(a)-d*cos(a),Z+R*(1-cos(a))+d*sin(a),rr,a);
  const end=1.19;
  for (let j=0; j<9; ++j) join(iron,bend(j*end/9,r),bend((j+1)*end/9,r));
  join(iron,bend(end,r),bend(end,.108,.072));
  join(patina,bend(end,.108,.072),bend(end,.108,.101));
  join(iron,bend(end,.108,.101),bend(end,.078,.101));
  join(bore,bend(end,.078,.101),bend(end,.078,-.029));
  face(bore,bend(end,.078,-.029),.48);
  for (const y of [.656,1.635,2.794,3.644]) {
    box(black,X,y,.199,.383,.174,.057,.007);
    box(iron,X,y,.251,.134,.134,.095,.006,.86);
    rod(black,[X,y-.068,Z],[X,y+.068,Z],.113,18);
    for (const s of [-1,1]) {
      rod(patina,[X,y+s*.063-.012,Z],[X,y+s*.063+.012,Z],.119,18);
      pin(gold,X+s*.146,y,.226,.252,.028,6,.85);
    }
    rod(iron,[X,y-.033,Z],[X,y+.033,Z],.119,18,1.33);
    pin(gold,X,y,.463,.487,.023,6,.86);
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
