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
      if (a===0 || b===0) {
        // Planar mapping avoids pinching the enamel grain at the hub.
        uv.push(.5+a*sn,.5+a*cs,.5+b*sn,.5+b*cs);
      } else uv.push(repeats*i/n,v,repeats*i/n,v+length);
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

// Blind flange for the 400 mm mains. Place the ground pivot directly under
// the pipe end. The X=0 seal faces -X and is centred on Y=.8, Z=0. Eight
// retained studs match the 524 mm bolt circle of the 620 mm mating flange.
export const view=[1,.37,.68];

export function createProp(){
  const root=new THREE.Group();
  root.name='Blank end plate with lifting ear';
  const finish=millFinish(45127);
  const mat=(name,color,metalness=.35,roughness=.44)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map:finish});
  const blue=mat('Marine blue iron casting',0x2a4f60,.39,.47);
  const enamel=mat('Oxide red blind plate enamel',0xb74a32,.32,.44);
  const raised=mat('Rubbed vermilion cast ribs',0xc45438,.37,.42);
  const rust=mat('Oxide in the fillets',0x743025,.27,.6);
  const iron=mat('Cut steel sealing surface',0x91a1a1,.72,.38);
  const dark=mat('Gun blue washer steel',0x283740,.54,.46);
  const steel=mat('Oiled stud threads',0x55636c,.66,.39);
  const copper=mat('Steam stained copper gasket',0xb5653b,.62,.41);
  const gold=mat('Yellow bronze nuts and bushing',0xe2ac60,.73,.32);
  const brass=mat('Worn bronze lands',0xb9854d,.64,.43);
  const plateBody=pivot(root,0,.8);
  plateBody.rotation.z=-Math.PI/2;

  // Unlike a pipe flange the web between the stud holes is solid.
  const disc=new THREE.Shape();
  for(let j=0; j<64; j++){
    const a=tau*j/64;
    disc[j===0?'moveTo':'lineTo'](.3018*Math.cos(a),.3018*Math.sin(a));
  }
  for(let i=0;i<8;i++){
    const a=(i+.5)*tau/8, path=new THREE.Path();
    path.absarc(.262*Math.cos(a),.262*Math.sin(a),.0215,0,tau,true);
    disc.holes.push(path);
  }
  const flange=part(plateBody,new THREE.ExtrudeGeometry(disc,{
    depth:.065,bevelThickness:.008,bevelSize:.008,bevelSegments:2,curveSegments:16
  }),blue,0,.027);
  flange.rotation.x=-Math.PI/2;
  turn(plateBody,iron,[[.306,.031],[.31,.034],[.31,.04],[.308,.043]],64);
  turn(plateBody,dark,[[.306,.079],[.31,.082],[.31,.088],[.308,.091]],64);

  // Rear seat. The complete face covers the pipe, with concentric turned
  // lands inside the crush ring. The stud ends stop short of the seal.
  turn(plateBody,iron,[[0,.009],[.148,.009],[.154,.012],[.165,.012],[.172,.007],
     [.225,.007],[.23,.012],[.23,.021]],56);
  turn(plateBody,copper,[[.177,.008],[.177,.002],[.18,0],[.217,0],[.22,.003],[.22,.008]],56);
  for(const r of [.097,.119,.142]){
    turn(plateBody,steel,[[r,.0095],[r+.001,.008],[r+.003,.0095]],48);
  }

  // Lifting lug with an open, bronze-lined eye. Embed the wide foot of
  // the forging between the two upper stud seats.
  const lug=new THREE.Shape();
  lug.moveTo(-.08,-.069);
  lug.lineTo(-.08,-.057);
  lug.quadraticCurveTo(-.055,-.045,-.05,0);
  lug.bezierCurveTo(-.049,.029,-.028,.05,0,.05);
  lug.bezierCurveTo(.028,.05,.049,.029,.05,0);
  lug.quadraticCurveTo(.055,-.045,.08,-.057);
  lug.lineTo(.08,-.069);
  lug.closePath();
  const hole=new THREE.Path();
  hole.absarc(0,0,.028,0,tau,true);
  lug.holes.push(hole);
  const lifting=part(root,new THREE.ExtrudeGeometry(lug,{
    depth:.047,bevelThickness:.005,bevelSize:.005,bevelSegments:2,curveSegments:12
  }),blue,.036,1.152,0);
  lifting.rotation.y=Math.PI/2;
  const liner=pivot(plateBody,-.352,0);
  turn(liner,gold,[[.022,.032],[.025,.028],[.033,.028],[.036,.031],
    [.036,.035],[.023,.035],[.023,.084],[.036,.084],[.036,.088],[.033,.091],
    [.025,.091],[.022,.088],[.022,.032]],32);

  // Bolting around the outside is independent of the raised pressure web.
  for(let j=0;j<8;j++){
    const p=pivot(plateBody);
    p.rotation.y=tau*(j+.5)/8;
    const stud=pivot(p,.262);
    solid(stud,steel,.014,.011,.149,.002,18);
    solid(stud,dark,.037,.099,.106,.002,24);
    solid(stud,brass,.033,.106,.11,.001,24);
    solid(stud,gold,.031,.11,.138,.003,6).rotation.y=.16*(j%3);
    for(const y of [.139,.143]) {
      turn(stud,dark,[[.0135,y],[.015,y+.001],[.0135,y+.002]],16);
    }
  }

  // Low dished casting and the four tapering ribs that brace its centre.
  turn(plateBody,rust,[[.219,.099],[.219,.106],[.214,.111],[.191,.111]],56);
  turn(plateBody,enamel,[[.21,.104],[.21,.117],[.206,.126],[.197,.129],[.189,.129],
    [.181,.124],[.174,.119],[.166,.118],[.141,.122],[.108,.127],[.069,.131],[0,.132]],56);
  turn(plateBody,brass,[[.206,.125],[.202,.129],[.199,.13],[.193,.13],[.19,.128]],56);
  for(let j=0;j<4;j++) {
    const brace=pivot(plateBody);
    brace.rotation.y=tau*(j+.5)/4;
    plate(brace,raised,[[.036,.121],[.036,.155],[.067,.151],[.105,.14],[.146,.13],
      [.167,.129],[.187,.127],[.191,.108]],.035,.005,2);
  }
  turn(plateBody,raised,[[.067,.129],[.059,.136],[.054,.144],[.054,.153],
    [.049,.161],[.042,.163],[.039,.16],[0,.16]],36);
  return root;
}
