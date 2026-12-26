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

// Inline cast steam stop valve. Floor pivot under the central foot. The
// 400 mm barrels terminate at X = +/-0.72 m, Y = 0.8 m on 620 mm flanges.
export const view=[.74,.66,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='Flanged rising-stem steam stop valve';
  const finish=millFinish(6703);
  const mat=(name,color,metalness=.34,roughness=.45,map=finish)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const teal=mat('Deep peacock stove enamel',0x26716c);
  const shade=mat('Green black cast iron',0x214649,.38,.49);
  const trim=mat('Worn green blue roundovers',0x428682,.42,.43);
  const red=mat('Red lead handwheel',0xc43e29,.34,.39);
  const gold=mat('Polished gunmetal bronze',0xe3a654,.78,.29);
  const aged=mat('Steamed copper and gasket edges',0xb3653d,.62,.42);
  const iron=mat('Spanner worn steel',0x869396,.74,.34);
  const graphite=mat('Graphite packing and oily iron',0x273237,.46,.48);
  const inner=mat('Inside of steam passage',0x333b3c,.23,.72);

  function nut(group,x,y,z,r=.03) {
    const p=pivot(group,x,y,z);
    solid(p,graphite,r*1.22,0,.009,.002,12);
    solid(p,gold,r,.007,.037,.004,6).rotation.y=x*3;
    solid(p,iron,r*.55,.036,.044,.002,10);
  }

  // Widened cast pedestal with a web and four hold-downs.
  const sole=plate(root,shade,[[-.27,-.15],[-.22,-.195],[.22,-.195],[.27,-.15],
    [.27,.15],[.22,.195],[-.22,.195],[-.27,.15]],.062,.009,2);
  sole.rotation.x=Math.PI/2;
  sole.position.y=.031;
  turn(root,teal,[[.179,.058],[.179,.079],[.153,.101],[.122,.13],[.112,.315],
    [.136,.357],[.193,.396],[.201,.444]],32);
  for(const side of [-1,1]) {
    const p=pivot(root);
    p.rotation.y=side*Math.PI/2;
    plate(p,teal,[[.088,.078],[.225,.078],[.225,.1],[.138,.249],[.138,.334],[.094,.323]],.048,.008);
    for(const z of [-.127,.127]) nut(root,side*.199,.061,z,.031);
  }

  // The pressure chest has a rounded bottom, a stout shoulder and a split
  // flanged cover that can be lifted clear of the body with the yoke.
  turn(root,teal,[[0,.356],[.166,.356],[.206,.376],[.254,.412],[.3,.472],[.333,.549],
    [.351,.64],[.352,.831],[.334,.981],[.351,1.021],[.375,1.037],[.375,1.067]],48,2);
  turn(root,shade,[[.321,1.021],[.382,1.021],[.396,1.035],[.396,1.072],[.391,1.078],[0,1.078]],48,2);
  solid(root,aged,.387,1.076,1.092,.003,48);
  solid(root,teal,.4,1.09,1.151,.011,48);
  turn(root,teal,[[.32,1.15],[.305,1.157],[.28,1.181],[.25,1.216],[.212,1.241],
    [.168,1.263],[.121,1.272],[.117,1.298],[0,1.298]],40);
  for(let i=0;i<10;i++){
    const a=tau*(i+.5)/10;
    nut(root,.351*Math.sin(a),1.149,.351*Math.cos(a),.031);
  }

  for(const side of [-1,1]){
    const p=pivot(root,0,.8);
    p.rotation.z=-side*Math.PI/2;
    turn(p,teal,[[.273,.19],[.272,.299],[.25,.343],[.218,.396],[.202,.431],[.2,.475],
      [.2,.55],[.214,.585],[.235,.608],[.245,.617],[.245,.642]],40);
    turn(p,trim,[[.199,.433],[.21,.441],[.21,.458],[.199,.466]],40);
    // Radial webs below the flange.
    for(let j=0;j<4;j++){
      const web=pivot(p);
      web.rotation.y=tau*j/4;
      plate(web,teal,[[.197,.497],[.211,.497],[.274,.604],[.275,.622],[.21,.622]],.026,.004);
    }
    drilled(p,shade,.615,.697);
    turn(p,iron,[[.201,.611],[.201,.697],[.231,.697],[.231,.704],[.227,.709],[.172,.709]],48);
    turn(p,aged,[[.218,.708],[.218,.717],[.215,.72],[.181,.72],[.177,.716],[.177,.707]],48);
    turn(p,inner,[[.177,.71],[.167,.7],[.167,.294],[0,.294]],40);

    // Opposed inspection bosses. The flow mark is cast proud of the disc.
    const boss=pivot(root,0,.74,0);
    boss.rotation.x=side*Math.PI/2;
    turn(boss,teal,[[.18,.275],[.18,.318],[.17,.346],[.154,.37],[.154,.385],
      [.146,.393],[0,.393]],36);
    turn(boss,aged,[[.146,.391],[.141,.399],[.133,.399],[.128,.392]],36);
    solid(boss,shade,.124,.392,.397,.002,32);
    const arrow=plate(boss,gold,[[-.097,-.019],[.018,-.019],[.018,-.055],[.095,0],
      [.018,.055],[.018,.019],[-.097,.019]],.014,.003);
    arrow.rotation.x=-Math.PI/2;
    arrow.position.y=.401;
  }

  // Bonnet gland, adjustable packing nuts and cast bridge.
  solid(root,shade,.123,1.267,1.309,.005);
  solid(root,aged,.088,1.309,1.345,.005);
  const clamp=plate(root,iron,[[-.14,-.028],[-.117,-.048],[0,-.071],[.117,-.048],[.14,-.028],
    [.14,.028],[.117,.048],[0,.071],[-.117,.048],[-.14,.028]],.028,.005);
  clamp.position.y=1.352;
  clamp.rotation.x=-Math.PI/2;
  solid(root,gold,.064,1.362,1.398,.005);
  for(const s of [-1,1]){
    const bracket=pivot(root);
    if(s<0)bracket.rotation.y=Math.PI;
    solid(bracket,iron,.017,1.259,1.397,.002,10).position.x=.106;
    nut(bracket,.106,1.365,0,.024);
    const silhouette=[[.172,1.23],[.193,1.294],[.219,1.34],[.252,1.532],[.252,1.602],
      [.234,1.649],[.198,1.684],[.094,1.73],[.082,1.753],[.064,1.75],[.064,1.659],
      [.15,1.637],[.181,1.611],[.19,1.569],[.164,1.372],[.15,1.34],[.137,1.264]];
    plate(bracket,teal,silhouette,.115,.011,2);
    for(const z of [-.059,.059]){
      const bead=plate(bracket,trim,[[.193,1.315],[.205,1.344],[.236,1.536],[.235,1.597],
        [.222,1.629],[.198,1.656],[.104,1.696],[.102,1.686],[.188,1.644],[.21,1.623],
        [.22,1.592],[.22,1.535]],.009,.002);
      bead.position.z=z;
    }
  }
  solid(root,teal,.113,1.644,1.753,.012,32);
  solid(root,gold,.09,1.745,1.788,.006,10);
  solid(root,iron,.04,1.39,1.829,.003,20);
  class Lead extends THREE.Curve {
    getPoint(t,out=new THREE.Vector3()){
      return out.set(.04*Math.cos(10*tau*t),1.407+.236*t,.04*Math.sin(10*tau*t));
    }
  }
  part(root,new THREE.TubeGeometry(new Lead(),140,.007,5,false),aged);

  // A dished six-spoke stop wheel and its squared-off retaining nut.
  const wheel=pivot(root,0,1.859);
  part(wheel,new THREE.TorusGeometry(.457,.044,12,56),red).rotation.x=Math.PI/2;
  for(let j=0;j<6;j++){
    const spoke=pivot(wheel);
    spoke.rotation.y=tau*(j+.6)/6;
    const arm=plate(spoke,red,[[.06,-.04],[.144,-.03],[.287,-.016],[.385,-.025],
       [.434,-.046],[.455,-.043],[.455,.027],[.411,.023],[.321,.03],[.221,.034],[.13,.036],[.062,.049]],.044,.008,2);
    arm.rotation.x=Math.PI/2;
    arm.rotation.y=.095;
    arm.position.y=-.04;
  }
  solid(wheel,red,.111,-.082,.023,.014,32);
  solid(wheel,gold,.089,.019,.04,.006,28);
  solid(wheel,graphite,.069,.04,.049,.002,20);
  solid(wheel,gold,.064,.049,.094,.007,6);
  solid(wheel,iron,.034,.092,.105,.003,16);
  return root;
}
