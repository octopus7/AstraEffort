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


// Eight clear bolt holes on a 524 mm pitch circle, indexed half a step
// from vertical. The machined bore is left open through every socket.
function drilled(parent, material, y1, y2) {
  const outline=new THREE.Shape();
  for(let i=0; i<48; i++) {
    const a=tau*i/48;
    outline[i===0?'moveTo':'lineTo'](.3038*Math.cos(a),.3038*Math.sin(a));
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

// Straight flanged delivery main. Ends X = -2 and +2, Y = .8, Z = 0.
// Pipe OD .40 m, flange OD .62 m. The bore continues through both faces.
export const view=[1.46,.99,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='Four metre riveted delivery main';
  const finish=millFinish(19511);
  const mat=(name,color,metalness=.36,roughness=.47)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map:finish});
  const minium=mat('Burnt red oxide paint',0xb95638,.31,.49);
  const barrel=mat('Oxblood weathered plate',0xb04e35,.31,.49);
  const straps=mat('Raised red oxide seam',0x943c2d,.33,.44);
  const ivory=mat('Old cream identification bands',0xf4d9a0,.21,.56);
  const neck=mat('Blue petrol cast socket',0x335a61,.4,.44);
  const black=mat('Blued steel flange',0x374852,.42,.44);
  const edge=mat('Exposed ground iron',0x94a3a3,.68,.33);
  const copper=mat('Work hardened copper',0xd48549,.65,.35);
  const bronze=mat('Dark bronze rivet heads',0xb67745,.64,.37);
  const shadow=mat('Milled recess',0x273338,.48,.57);
  const bore=mat('Fire scale inside barrel',0x372f2c,.22,.69);

  const tube=pivot(root,0,.8);
  tube.rotation.z=-Math.PI/2;
  turn(tube,bore,[[.168,1.985],[.168,-1.985]],48);

  function rivet(axial,angle,r) {
    const mount=pivot(tube,0,axial);
    mount.rotation.y=angle;
    const cap=turn(mount,bronze,[[.022,r-.003],[.022,r+.002],[.019,r+.008],
      [.013,r+.012],[.007,r+.014],[0,r+.014]],10);
    cap.rotation.x=Math.PI/2;
  }

  // Long lap joints. Offset the two shells around the barrel and stagger
  // the two rows of rivets on the circumferential butt strap.
  for (const s of [-1,1]) {
    const half=pivot(tube);
    if(s<0) half.rotation.z=Math.PI;
    turn(half,s>0?minium:barrel,[[.2,0],[.2,1.712]],48);
    const a=s===1?-.493:-.783;
    const seam=pivot(tube,0,.894*s);
    seam.rotation.y=a;
    const lap=plate(seam,straps,[[-.04,.193],[-.04,.2],[-.024,.203],[0,.2045],
      [.024,.203],[.04,.2],[.04,.193],[0,.195]],1.58,.003);
    lap.rotation.x=Math.PI/2;
    for(let i=0; i<12; i++) rivet(s*(.175+i*.129),a,.206);

    turn(half,straps,[[.217,0],[.217,.088],[.214,.101],[.205,.11],[.198,.11]],48);
    for(let j=0; j<12; j++) rivet(s*.057,tau*(j+(s>0?.5:0))/12,.216);

    // Vary the band width toward each end, painted under the seam.
    for(const [lo,hi] of [[1.272,1.362],[1.398,1.419]]) {
      turn(half,ivory,[[.1998,lo],[.2006,lo+.001],[.2006,hi-.001],[.1998,hi]],48);
    }

    turn(half,neck,[[.17,1.673],[.212,1.673],[.223,1.685],[.223,1.722],
      [.211,1.736],[.211,1.815],[.224,1.857],[.245,1.881],[.258,1.89],[.258,1.906],
      [.194,1.906],[.194,1.98]],48);
    turn(half,copper,[[.221,1.689],[.225,1.692],[.225,1.707],[.221,1.71]],48);
    for (let j=0; j<8; j++) {
      const rib=pivot(half);
      rib.rotation.y=tau*j/8;
      plate(rib,neck,[[.2,1.749],[.218,1.749],[.236,1.785],[.273,1.865],
         [.285,1.887],[.285,1.906],[.208,1.906]],.03,.004);
    }
    drilled(half,black,1.898,1.978);
    turn(half,edge,[[.196,1.901],[.196,1.977],[.23,1.977],[.233,1.981],
      [.233,1.986],[.229,1.99],[.173,1.99],[.168,1.985]],48);
    turn(half,copper,[[.22,1.989],[.22,1.997],[.217,2],[.181,2],[.178,1.997],[.178,1.989]],48);
    turn(half,shadow,[[.308,1.93],[.31,1.932],[.31,1.943],[.308,1.945]],48);
  }
  turn(tube,bronze,[[.216,-.011],[.22,-.008],[.22,.008],[.216,.011]],48);
  return root;
}
