import * as T from 'three';
import { group } from '../kit.js';

// B-units, lower right. Dimensions in game units, looking along +Z.
const TAU = Math.PI * 2;
const sides = [-1, 1];

// Accumulate planar faces by shared palette entry within each rigid assembly.
// This keeps the two nacelles and their rotors independently animatable while
// avoiding a separate draw call for each blade, bevel, lamp and fairing.
export function panels(parent) {
  const batches = new Map();
  function face(material, points) {
    if (!batches.has(material)) batches.set(material, []);
    const stream = batches.get(material);
    for (let i = 1; i + 1 < points.length; i++) {
      stream.push(...points[0], ...points[i], ...points[i + 1]);
    }
  }

  // Rings run anticlockwise as viewed from the positive end of the sweep.
  function loft(material, rings) {
    face(material, [...rings[0]].reverse());
    for (let k = 1; k < rings.length; k++) {
      const a = rings[k-1], b = rings[k];
      for (let i = 0; i < a.length; i++) {
        const j = (i + 1) % a.length;
        face(material, [a[i], a[j], b[j], b[i]]);
      }
    }
    face(material, rings.at(-1));
  }

  function block(mat, center, size, cut = 0, edge = 0, yaw = 0, pitch = 0, roll = 0) {
    const [x, y, z] = center, [w, h, d] = size;
    const r = new T.Euler(pitch, yaw, roll, 'YXZ');
    const ring = (height, inset) => {
      const a = w / 2 - inset, b = d / 2 - inset;
      const c = Math.min(cut, a * .88, b * .88);
      const corners = cut ? [
        [-a+c,b], [a-c,b], [a,b-c], [a,-b+c],
        [a-c,-b], [-a+c,-b], [-a,-b+c], [-a,b-c]
      ] : [[-a,b],[a,b],[a,-b],[-a,-b]];
      return corners.map(([u, v]) => {
        const p = new T.Vector3(u, height, v).applyEuler(r);
        return [x+p.x, y+p.y, z+p.z];
      });
    };
    const half = h / 2;
    loft(mat, edge ? [
      ring(-half, edge), ring(-half+edge, 0), ring(half-edge, 0), ring(half, edge)
    ] : [ring(-half, 0), ring(half, 0)]);
  }

  // A side elevation in [z,y], swept in X. End rings are inset to bevel the rim.
  function side(mat, x, width, outline, bevel = 0) {
    const area = outline.reduce((sum, [z,y], i) => {
      const [u,v] = outline[(i+1) % outline.length];
      return sum + z*v - y*u;
    }, 0);
    const path = area > 0 ? [...outline].reverse() : outline;
    const zc = path.reduce((a,p)=>a+p[0],0)/path.length;
    const yc = path.reduce((a,p)=>a+p[1],0)/path.length;
    const dz = Math.max(...path.map(p=>Math.abs(p[0]-zc)));
    const dy = Math.max(...path.map(p=>Math.abs(p[1]-yc)));
    const ring = (u, inset) => path.map(([z,y]) =>
      [x+u, y + (yc-y)*inset/dy, z + (zc-z)*inset/dz]);
    const h = width / 2;
    loft(mat, bevel ? [
      ring(-h,bevel), ring(-h+bevel,0), ring(h-bevel,0), ring(h,bevel)
    ] : [ring(-h,0),ring(h,0)]);
  }

  function finish() {
    for (const [mat, positions] of batches) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(positions,3));
      geo.computeVertexNormals();
      const mesh = new T.Mesh(geo,mat);
      mesh.name = parent.name + '_' + mat.name;
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
    }
  }
  return { face, loft, block, side, finish };
}

// Section through the fuselage, normal along the direction of travel.
export function station(z, half, low, high, upper, lower) {
  return [[-half+lower,low,z],[half-lower,low,z],[half,low+lower,z],
    [half,high-upper,z],[half-upper,high,z],[-half+upper,high,z],
    [-half,high-upper,z],[-half,low+lower,z]];
}

function fuselage(p, m) {
  const { loft, block, face, side } = p;

  // Continuous underbody and wraparound ivory chin.
  loft(m.navy, [
    station(-.55, .31,.85,1.18,.09,.105),
    station(-.16, .52,.52,1.16,.14,.11),
    station( .41, .56,.415,1.03,.09,.145),
    station(1.42, .56,.415, .94,.09,.145),
    station(1.90, .36,.565, .92,.08,.12)
  ]);
  const chin = (y, sx, front) => {
    const row = [[.255,2.077],[.556,1.939],[.641,1.64],[.641,.16],[.536,-.186],[.343,-.4]];
    return [...row,...[...row].reverse().map(([x,z])=>[-x,z])]
      .map(([x,z])=>[x*sx, y+(z<0 ? -z*.72 : 0), z+(z>1.3?front:0)]);
  };
  loft(m.ivory, [chin(.528,.84,-.13),chin(.636,1,0),chin(.914,1,0),chin(1.016,.934,-.06)]);
  block(m.navy, [0,.765,2.062], [.47,.35,.176], .045,.041);
  for (const s of sides) {
    const angle = s * Math.atan2(.138,.301);
    const lamp = (mat, offset, w, h, d) =>
      block(mat,[s*.405+Math.sin(angle)*offset,.781,2.008+Math.cos(angle)*offset],
        [w,h,d],.009,.009,angle);
    lamp(m.dark,.002,.283,.161,.037);
    lamp(m.gold,.024,.235,.122,.023);
    lamp(m.glass,.036,.203,.095,.021);
  }

  // The windscreen is a continuous, sharply folded canopy. Small gold facets
  // give it the same light-catching planes as the rest of the B vehicles.
  const gasket = (y, inset) => {
    const outline = [[.292,2.025],[.549,1.873],[.607,1.476],[.607,1.178]];
    return [...outline,...[...outline].reverse().map(([x,z])=>[-x,z])]
      .map(([x,z])=>[x*(1-inset),y,z-inset]);
  };
  loft(m.navy,[gasket(.976,0),gasket(1.047,.009)]);
  const front = [[1.036,2.011],[1.407,1.816],[1.616,1.255]];
  for (let i=0; i<2; i++) {
    const [y1,z1] = front[i], [y2,z2] = front[i+1];
    const a = [-.254,-.033,.246], b = [-.105,.133,.28];
    const low = [-.29,a[i],b[i],.29], high = [-.29,a[i+1],b[i+1],.29];
    for (let k=0;k<3;k++) {
      face(k===1 ? m.glass : m.gold, [
        [low[k],y1,z1],[low[k+1],y1,z1],[high[k+1],y2,z2],[high[k],y2,z2]
      ]);
    }
    for (const s of sides) {
      block(m.navy,[s*.29,(y1+y2)/2,(z1+z2)/2],
        [.052-i*.004,Math.hypot(y2-y1,z2-z1)+.027,.04],.006,0,0,Math.atan2(z2-z1,y2-y1));
    }
  }
  for (const s of sides) {
    const glass = (material,...vertices) => {
      const pts=vertices.map(([x,y,z])=>[s*x,y,z]);
      face(material,s>0?pts:pts.reverse());
    };
    const a=[.29,...front[0]], b=[.29,...front[1]], c=[.29,...front[2]];
    const d=[.538,1.036,1.866], e=[.597,1.036,1.474], f=[.597,1.036,1.209];
    const g=[.482,1.39,1.717], h=[.495,1.573,1.25], j=[.594,1.407,1.211];
    glass(m.glass,a,d,g,b);
    glass(m.gold,b,g,h,c);
    glass(m.gold,d,e,g);
    glass(m.glass,e,f,j,g);
    glass(m.gold,g,j,h);
    block(m.navy,[.597*s,1.22,1.274],[.059,.414,.064],.013,.009);
  }

  // Cockpit roof, visor lip, dorsal stripe panel and engine air inlet.
  loft(m.ivory,[
    station(-.80,.357,1.033,1.706,.104,.089),
    station(-.548,.545,.902,1.785,.135,.092),
    station(.08,.653,.938,1.785,.148,.08),
    station(1.146,.653,.938,1.785,.148,.08),
    station(1.255,.63,.976,1.714,.141,.072)
  ]);
  loft(m.ivory,[
    station(1.203,.645,1.381,1.761,.143,.04),
    station(1.309,.639,1.39,1.705,.144,.046),
    station(1.351,.609,1.416,1.673,.134,.031)
  ]);
  block(m.team,[0,1.798,.545],[.54,.135,.934],.035,.019);
  for (const s of sides) {
    const x=s*.089;
    face(m.white,[
      [x-.091,1.869,.86],[x+.018,1.869,.86],
      [x+.091,1.869,.343],[x-.018,1.869,.343]
    ]);
  }
  block(m.navy,[0,1.824,1.088],[.797,.165,.269],.026,.018);
  for (const s of sides) {
    const x=s*.305;
    block(m.navy,[x,1.868,1.129],[.294,.258,.276],.032,.032);
    block(m.dark,[x,1.866,1.268],[.238,.192,.024],.008,.008);
    block(m.gold,[x,1.866,1.284],[.209,.154,.019],.007,.006);
    block(m.glass,[x,1.866,1.296],[.171,.122,.009],.003,.003);
  }
  side(m.navy,0,.482,[[.187,1.757],[.093,1.989],[-.339,1.989],[-.443,1.767]],.029);
  for (let i=0;i<3;i++) {
    block(m.dark,[0,1.989,-.25+i*.123],[.321,.013,.065],.01,0);
  }
  block(m.dark,[0,1.896,.143],[.288,.085,.017],.008,0,0,-.385);

  for (const s of sides) {
    // Front side intakes, raised segmented brows and hardpoint collars.
    side(m.navy,s*.651,.125,[
      [1.17,1.246],[1.075,1.48],[.568,1.48],[.445,1.384],[.445,1.244]
    ],.024);
    block(m.dark,[s*.717,1.369,.825],[.014,.085,.307],.005);
    side(m.ivory,s*.687,.203,[
      [1.222,.797],[1.222,1.192],[1.139,1.285],[.488,1.285],
      [.414,1.194],[.414,.807],[.53,.674],[1.115,.674]
    ],.035);
    for (let i=0;i<3;i++) {
      const y=.831+i*.149;
      side(m.navy,s*.789,.018,[
        [1.071,y-.046],[1.071,y+.034],[1.055,y+.053],[.591,y+.053],
        [.562,y+.033],[.562,y-.046]
      ]);
      block(m.dark,[.8*s,y+.008,.817],[.008,.059,.457]);
    }
    block(m.navy,[s*.655,1.45,.008],[.332,.354,.554],.052,.037);
    block(m.steel,[s*.658,1.45,.008],[.10,.377,.601],.035,.026);
    block(m.navy,[s*.531,1.419,-.487],[.178,.319,.219],.037,.041);
  }
}

function tailAndSkids(p,m) {
  const { loft, block, side } = p;
  loft(m.team,[
    station(-1.907,.158,1.636,1.828,.03,.047),
    station(-1.581,.187,1.518,1.818,.03,.069),
    station(-.585,.266,1.19,1.651,.048,.085)
  ]);
  loft(m.ivory,[
    station(-1.91,.174,1.785,1.954,.026,.031),
    station(-.577,.276,1.553,1.767,.056,.034)
  ]);
  block(m.ivory,[0,1.871,-1.832],[1.182,.166,.428],.029,.023);
  for (const s of sides) {
    const x = .562*s;
    side(m.team,x,.224,[
      [-1.47,1.805],[-1.741,2.296],[-2.15,2.296],[-2.15,1.476],
      [-1.717,1.476],[-1.561,1.604]
    ],.021);
    const finLamp=(mat, w,h,d,offset) =>
      block(mat,[x,2.091+offset*.483,-1.628+offset*.876],[w,h,d],.006,0,0,-.504);
    finLamp(m.teamDark,.165,.329,.027,0);
    finLamp(m.gold,.123,.276,.022,.018);
    finLamp(m.glass,.094,.235,.012,.03);

    // Two load-bearing braces on each runner. The broad, flat soles are at y=0.
    const k=.704*s;
    side(m.navy,k,.276,[
      [1.831,.075],[1.831,.189],[1.674,.217],[-.18,.227],
      [-.393,.216],[-.436,.16],[-.323,0],[1.752,0]
    ],.033);
    block(m.gold,[.746*s,.204,.717],[.197,.051,.747],.015,.009);
    for (const z of [.077,1.296]) {
      block(m.navy,[.568*s,.382,z],[.179,.631,.264],.03,.02,0,0,s*.552);
    }
  }
}

// Revolve a [radius, elevation] profile along Y. Positive rising sections
// face outwards, descending sections make the interior of the duct.
function lathe(p, mat, profile, count=24) {
  const pos = (i,[radius,y]) => [Math.sin(i*TAU/count)*radius,y,Math.cos(i*TAU/count)*radius];
  for (let i=0;i<count;i++) {
    for (let j=1;j<profile.length;j++) {
      const a=profile[j-1], b=profile[j];
      const pts=[pos(i,a),pos(i+1,a),pos(i+1,b),pos(i,b)];
      if (a[0]===0) pts.splice(0,1);
      if (b[0]===0) pts.pop();
      p.face(mat,pts);
    }
  }
}

function duct(p,m) {
  lathe(p,m.teamDark,[[.555,-.263],[.63,-.263],[.696,-.168]]);
  lathe(p,m.team,[[.696,-.168],[.725,-.117],[.725,.18]]);
  lathe(p,m.ivory,[[.725,.18],[.681,.294],[.661,.31],[.573,.31],[.558,.295]]);
  lathe(p,m.sand,[[.558,.295],[.558,.119]]);
  lathe(p,m.navy,[[.558,.119],[.558,-.172],[.555,-.263]]);
  lathe(p,m.dark,[[0,-.109],[.563,-.109],[.563,-.043],[0,-.043]]);
  lathe(p,m.navy,[[.139,-.261],[.178,-.162],[.187,.063],[.15,.089],[0,.089]]);
  lathe(p,m.steel,[[0,-.263],[.139,-.263],[.139,-.257]],12);
  for(let i=0;i<6;i++) {
    const a=i*TAU/6;
    p.block(m.navy,[.35*Math.sin(a),-.162,.35*Math.cos(a)],[.074,.114,.434],.012,.012,a);
  }

  // Project both insignia stripes onto the two actual front facets. Clipping
  // at x=0 prevents a flat marking from sinking into the crease of the cowl.
  for(const k of [-.066,.066]) {
    const strip=[[k-.093,-.076],[k-.005,-.076],[k+.093,.141],[k+.005,.141]];
    for(const s of sides) {
      const half=[];
      for (let i=0;i<strip.length;i++) {
        const [x,y]=strip[i], [u,v]=strip[(i+1)%strip.length];
        if (s*x>0) half.push([x,y]);
        if (x*u<0) half.push([0,y+(v-y)*x/(x-u)]);
      }
      p.face(m.white,half.map(([x,y])=>[x,y,.729-Math.abs(x)*Math.tan(Math.PI/24)]));
    }
  }
}

function impeller(p,m,hand) {
  lathe(p,m.gold,[[0,-.076],[.143,-.076],[.16,-.053],[.16,.064],[.141,.082],[0,.082]],16);
  for(let i=0;i<5;i++) {
    const a=i*TAU/5;
    const blade=(level, inset)=>{
      const pts=[
        [-.124+inset,.492-inset],[-.083,.521-inset],[.084,.521-inset],
        [.124-inset,.491-inset],[.069-inset,.124+inset],[-.069+inset,.124+inset]
      ];
      return pts.map(([x,z])=>[
        Math.cos(a)*x + Math.sin(a)*z, level+hand*x*.206,
        Math.cos(a)*z - Math.sin(a)*x
      ]);
    };
    p.loft(m.gold,[blade(-.051,.01),blade(-.041,0),blade(.012,0),blade(.023,.012)]);
  }
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'VTOL';
  const flight = group(root,'VTOL_Flight',0,1.1,0);
  const hull = group(flight,'VTOL_Fuselage',0,-1.1,0);
  const skin = panels(hull);
  fuselage(skin,m);
  tailAndSkids(skin,m);
  skin.finish();

  const engines = sides.map(s=>{
    const label = s<0 ? 'VTOL_Left' : 'VTOL_Right';
    const pivot=group(hull,label+'_Gimbal',s*1.4,1.502,.012);
    const rotor=group(pivot,label+'_Impeller',0,.206,0);
    const cowl = panels(pivot), blades=panels(rotor);
    duct(cowl,m);
    impeller(blades,m,s);
    cowl.finish();
    blades.finish();
    return {pivot,rotor,s};
  });

  function update(t, build=1, motion=1) {
    const a=TAU*t/6;
    const u=T.MathUtils.clamp(motion,0,1);
    const lift = .52+.065*Math.sin(3*a)+.015*Math.sin(5*a);
    flight.position.y=1.1+u*lift;
    flight.rotation.set(.026*u*Math.sin(3*a),.043*u*Math.sin(a),.056*u*Math.sin(2*a),'YXZ');
    for(const {pivot,rotor,s} of engines) {
      pivot.rotation.x=u*(.037*Math.sin(2*a+s*.56)-.018*Math.sin(a));
      rotor.rotation.y=s*(.055+a*12*u);
    }
  }
  update(0);
  return {root,update};
}
