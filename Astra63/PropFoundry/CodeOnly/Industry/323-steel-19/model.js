import * as THREE from 'three';

const tau = 2 * Math.PI;

// Slightly chipped enamel and casting grain. Use one repeatable swatch for the
// ironwork so the variation stays quiet on both large and small castings.
function millFinish(seed) {
  if (typeof document === 'undefined') return null;
  const rand = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const tile = document.createElement('canvas');
  tile.width = tile.height = 384;
  const c = tile.getContext('2d');
  c.fillStyle = '#f4f3f1';
  c.fillRect(0, 0, 384, 384);
  for (let i = 0; i < 1100; ++i) {
    const r = 2 + 31 * rand() ** 3, x = rand() * 384, y = rand() * 384;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    const light = rand() < .5;
    g.addColorStop(0, light ? 'rgba(255,255,255,.7)' : 'rgba(81,54,37,.105)');
    g.addColorStop(1, light ? 'rgba(255,255,255,0)' : 'rgba(81,54,37,0)');
    c.fillStyle = g;
    c.fillRect(x-r, y-r, 2*r, 2*r);
  }
  for(let i=0;i<3300;i++) {
    const x=rand()*384,y=rand()*384;
    c.fillStyle=rand()<.45?'#54241139':'#ffffffb0';
    c.fillRect(x,y,.35+rand()*1.1,.3+rand());
    if(i<63) {
      c.fillStyle='#67422955';
      for(let k=0;k<9;k++) c.fillRect(x+rand()*4,y+rand()*1.6,rand()*2,rand());
    }
  }
  const t = new THREE.CanvasTexture(tile);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function part(parent, geometry, material, x=0, y=0, z=0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x,y,z);
  m.name = material.name;
  parent.add(m);
  return m;
}

function pivot(parent, x=0, y=0, z=0) {
  const g = new THREE.Group();
  parent.add(g);
  g.position.set(x,y,z);
  return g;
}

// Turn a sequence of [radius, axial distance] stations about +Y. Separate
// face normals keep machined shoulders sharp, including on the inside bore.
function turn(group, material, profile, n=40, repeats=1) {
  const p=[], norm=[], uv=[], index=[];
  let v = 0;
  for (let j=1; j<profile.length; ++j) {
    const [a,y] = profile[j-1], [b,h] = profile[j];
    const length=Math.hypot(b-a,h-y), radial=(h-y)/length, axial=(a-b)/length;
    for (let i=0; i<=n; ++i) {
      const sn=Math.sin(tau*i/n), cs=Math.cos(tau*i/n), k=p.length/3;
      p.push(a*sn,y,a*cs,b*sn,h,b*cs);
      norm.push(radial*sn,axial,radial*cs,radial*sn,axial,radial*cs);
      uv.push(repeats*i/n,v,repeats*i/n,v+length);
      if(i<n) {
        if(a) index.push(k,k+2,k+1);
        if(b) index.push(k+1,k+2,k+3);
      }
    }
    v+=length;
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(index);
  return part(group,g,material);
}

function plate(parent, material, coords, depth, edge, segments=1) {
  const outline=new THREE.Shape(coords.map(([x,y])=>new THREE.Vector2(x,y)));
  const geo = new THREE.ExtrudeGeometry(outline,{
    depth:depth-2*edge,bevelSize:edge,bevelThickness:edge,bevelSegments:segments,curveSegments:2
  });
  geo.translate(0,0,-depth/2+edge);
  return part(parent,geo,material);
}

function solid(parent, material, radius, y1, y2, edge=.004, n=24) {
  return turn(parent,material,[[0,y1],[radius-edge,y1],[radius,y1+edge],
    [radius,y2-edge],[radius-edge,y2],[0,y2]],n);
}

// Eight clear bolt holes on a 524 mm pitch circle, indexed half a step
// from vertical. The machined bore is left open through every socket.
function drilled(parent, material, y1, y2) {
  const outline=new THREE.Shape();
  for(let i=0; i<48; i++) {
    const a=tau*i/48;
    outline[i===0?'moveTo':'lineTo'](.304*Math.cos(a),.304*Math.sin(a));
  }
  for (let j=0; j<=8; j++) {
    const path=new THREE.Path(), a=(j+.5)*tau/8;
    if(j===8) {
      for(let i=0;i<48;i++) {
        const f=-tau*i/48;
        path[i===0?'moveTo':'lineTo'](.202*Math.cos(f),.202*Math.sin(f));
      }
    } else path.absarc(.262*Math.cos(a),.262*Math.sin(a),.021,0,tau,true);
    outline.holes.push(path);
  }
  const g=new THREE.ExtrudeGeometry(outline,{depth:y2-y1-.012,bevelSegments:1,
    bevelThickness:.006,bevelSize:.006,curveSegments:6});
  const flange=part(parent,g,material,0,y1+.006);
  flange.rotation.x=-Math.PI/2;
  return flange;
}

// Make a single hollow casting for the junction. At each height the section
// is a T with two radiused crotches. The fillet tangents follow all three
// barrels, including through the bore. The small flat crowns close each arc.
function junction(parent,material,r,q,inside=false) {
  const positions=[], normals=[], indices=[], tex=[];
  const steps=24, arc=8, reach=.528;
  function vertex(x,y,z,nx,ny,nz) {
    const l=Math.hypot(nx,ny,nz)*(inside?-1:1);
    positions.push(x,y,z);
    normals.push(nx/l,ny/l,nz/l);
    tex.push(x+y*.57,z-y*.72);
    return positions.length/3-1;
  }
  function triangle(a,b,c,reverse=false){
    if(reverse===inside) indices.push(a,b,c);
    else indices.push(a,c,b);
  }
  function join(k,m,reverse=false) {
    for(let i=k; i<k+m-1; i++) {
      triangle(i,i+1,i+m,reverse);
      triangle(i+m,i+1,i+m+1,reverse);
    }
  }
  for(let i=0;i<=steps;i++) {
    const a=(i/steps-.5)*Math.PI, h=Math.sin(a), d=Math.cos(a);
    const k=vertex(-reach,r*h,r*d,0,h,d);
    vertex(reach,r*h,r*d,0,h,d);
    if(i) join(k-2,2);
  }
  for(const sign of [-1,1]) {
    const first=positions.length/3, row=arc+3;
    for(let i=0;i<=steps;i++) {
      const a=(i/steps-.5)*Math.PI, h=Math.sin(a), d=Math.cos(a);
      const y=r*h, w=r*d;
      const k=vertex(reach*sign,y,-w,0,h,-d);
      for(let j=0;j<=arc;j++){
        const f=Math.PI*.5*j/arc, u=Math.sin(f), v=Math.cos(f);
        vertex(sign*(w+q*(1-u)),y,-w-q*(1-v),sign*d*u,h*(u+v),-d*v);
      }
      vertex(w*sign,y,-reach,sign*d,h,0);
      if(i) join(k-row,row,sign<0);
    }
    for(const up of [-1,1]) {
      const k=vertex(0,r*up,0,0,up,0), base=first+(up>0?steps*row:0)+1;
      for(let j=0;j<arc;j++) triangle(k,base+j,base+j+1,sign*up<0);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
  geo.setIndex(indices);
  return part(parent,geo,material);
}

// T-junction. Pivot on the floor below the intersection. 400 mm pipe with
// 620 mm flanges on Y=.80 at (X,Z)=(-2,0),(2,0),(0,-2), all cuts flush.
export const view=[.54,1.78,-1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Three way cast distribution main';
  const finish=millFinish(32319);
  const mat=(name,color,metalness=.34,roughness=.46)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map:finish});
  const enamel=mat('Verdigris line enamel',0x318477);
  const cast=mat('Prussian blue moulded grey iron',0x2c5560,.38,.47);
  const shadow=mat('Pitch stained iron',0x263b43,.4,.49);
  const highlight=mat('Water green rubbed arrises',0x4a8883);
  const ivory=mat('Old ivory service mark',0xf5d99f,.22,.51);
  const steel=mat('Turned steel faces',0x96a4a6,.68,.35);
  const copper=mat('Annealed copper ring',0xc47743,.65,.38);
  const bronze=mat('Yellow bronze plug and hardware',0xe3a554,.71,.32);
  const bore=mat('Dark inner scale',0x313537,.2,.75);
  const body=pivot(root,0,.8);
  junction(body,cast,.233,.123);
  junction(body,bore,.168,.139,true);

  // Cast stiffening webs between the branches.
  for(const side of [-1,1]){
    const rib=plate(body,cast,[[.20,.20],[.473,.21],[.473,.243],[.404,.255],
      [.336,.289],[.289,.336],[.255,.404],[.243,.473],[.21,.473]].map(([x,z])=>[side*x,z]),.052,.008,2);
    rib.rotation.x=-Math.PI/2;
  }

  // Access plug set into the crown. Cast radial ribs carry the load into
  // the three socket shoulders, with six bronze studs around the cover.
  turn(body,cast,[[.191,.107],[.191,.189],[.184,.212],[.165,.239],[.165,.255],[.157,.26],[0,.26]],36);
  solid(body,copper,.153,.259,.27,.003,36);
  solid(body,shadow,.161,.269,.303,.006,36);
  solid(body,steel,.097,.303,.317,.003,32);
  solid(body,bronze,.083,.316,.364,.008,6);
  solid(body,copper,.048,.363,.367,.001,24);
  for(let j=0;j<6;j++){
    const bracket=pivot(body);
    bracket.rotation.y=(j+.5)*tau/6;
    solid(bracket,steel,.024,.302,.31,.0015,12).position.x=.128;
    solid(bracket,bronze,.019,.31,.33,.002,6).position.x=.128;
  }
  for(const angle of [0,Math.PI,Math.PI/2]){
    const link=pivot(body);
    link.rotation.y=angle;
    plate(link,cast,[[.154,.212],[.154,.262],[.196,.253],[.331,.24],[.476,.248],
      [.49,.262],[.512,.262],[.512,.21]],.046,.005,2);
    const pipe=pivot(link);
    pipe.rotation.z=-Math.PI/2;

    turn(pipe,bore,[[.168,1.985],[.168,.528]],48);
    turn(pipe,cast,[[.232,.477],[.242,.485],[.256,.501],[.256,.551],[.248,.565],
      [.22,.592],[.22,.628],[.211,.64],[.194,.64]],48);
    turn(pipe,copper,[[.255,.511],[.26,.516],[.26,.531],[.255,.537]],48);
    turn(pipe,highlight,[[.219,.597],[.224,.601],[.224,.613],[.219,.617]],48);
    turn(pipe,enamel,[[.2,.619],[.2,1.733]],48);
    for (const [start,stop] of [[1.318,1.342],[1.381,1.481]]) {
      turn(pipe,ivory,[[.199,start],[.2008,start+.001],[.2008,stop-.001],[.199,stop]],48);
    }

    // Each flange has a neck, a shaped backing collar and eight through
    // holes. Faces share the same size and clocking on all three cuts.
    turn(pipe,cast,[[.194,1.691],[.216,1.691],[.225,1.704],[.225,1.759],[.218,1.77],
      [.218,1.823],[.229,1.859],[.253,1.885],[.272,1.894],[.272,1.913],[.193,1.913]],48);
    turn(pipe,copper,[[.224,1.716],[.229,1.721],[.229,1.741],[.224,1.746]],48);
    for(let i=0;i<4;i++){
      const rib=pivot(pipe);
      rib.rotation.y=i*tau/4;
      plate(rib,cast,[[.213,1.767],[.23,1.767],[.26,1.827],[.28,1.867],
        [.294,1.885],[.294,1.91],[.213,1.91]],.043,.006);
    }
    drilled(pipe,cast,1.902,1.979);
    turn(pipe,steel,[[.196,1.907],[.196,1.979],[.227,1.979],[.231,1.983],[.231,1.987],
      [.228,1.991],[.174,1.991],[.168,1.985]],48);
    turn(pipe,copper,[[.219,1.99],[.219,1.997],[.216,2],[.18,2],[.177,1.997],[.177,1.99]],48);
  }
  return root;
}
