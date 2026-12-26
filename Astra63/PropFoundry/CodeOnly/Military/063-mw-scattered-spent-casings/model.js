import * as T from 'three';

export const view = [.08, .94, 1];

const sides = 20, step = Math.PI * 2 / sides;
const unit = .0122;
const flatRadius = .5 * Math.cos(step / 2);

// Ground plan in case widths. The last case bridges the broad faces of two others.
const scatter = [
  [-1.41,-1.69,-1.41,-1.69],
  [-5.70,-2.39,-3.85, .74],
  [-1.38, 3.94,-4.39,1.78],
  [-1.57,-.06,   .64,2.95],
  [ 1.49, 3.99, 4.68,1.99],
  [ 1.28, 1.98, 2.94,-1.31],
  [ 4.91,-2.96, 3.98, .61],
  [ -.52, -.70, 2.72,-2.39],
  [ 3.40,-3.26, -.04,-4.50],
  [-4.84,-3.28,-1.28,-4.30],
  [ -.54, 4.60, 3.22,5.89],
  [-2.35, 1.37,-3.33,-2.20],
  [  .65,-1.88, 2.84,1.06]
];

function batch() {
  const positions = [], normals = [], colors = [], uv = [], index = [];
  return {
    add(p, n, c, u, v) {
      positions.push(p.x*unit, p.y*unit, p.z*unit);
      normals.push(n.x,n.y,n.z);
      colors.push(c.r,c.g,c.b);
      uv.push(u,v);
      return uv.length/2-1;
    },
    face(a,b,c) { index.push(a,b,c); },
    finish(parent,name,material) {
      const geo = new T.BufferGeometry();
      for (const [key,arr,n] of [['position',positions,3],['normal',normals,3],
                                ['color',colors,3],['uv',uv,2]]) {
        geo.setAttribute(key, new T.Float32BufferAttribute(arr,n));
      }
      geo.setIndex(index);
      const mesh = new T.Mesh(geo,material);
      mesh.name = name;
      parent.add(mesh);
    }
  };
}

function caseArt(parent, ordinal, brass, nickel, carbon) {
  const phase = ordinal * 2.39996 + .43;
  let seed = 129407 + ordinal * 277;
  function rand() {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const body = batch(), cup = batch(), bore = batch();
  const gold = [0xe1ae5c,0xd19b48,0xe6b866,0xd6a153,0xe2ac50][ordinal%5];
  const seal = ordinal%3 === 1 ? 0x773325 : 0xad3922;
  const baked = [0x775245,0x976343,0x845939,0x836055][ordinal%4];
  const dent = [.28,.075,.07,.135,.11][ordinal%5];

  // A few uneven, flattened mouths interrupt the regular turned surfaces.
  function point(row,a) {
    let [r,h] = row;
    const neck = T.MathUtils.smoothstep(h,3.05,3.70);
    const bruise = Math.pow(Math.max(0,Math.cos(a-phase)),8);
    r *= 1 - dent * neck * bruise;
    h += neck*(.012*Math.sin(3*a + phase) - .39*dent*bruise);
    if (h > 2.66 && h < 2.96) h += .02*Math.sin(4*a+phase);
    return new T.Vector3(Math.sin(a)*r,h,Math.cos(a)*r);
  }

  function turn(part,rows) {
    const rings = rows.map(row => Array.from({length:sides},(_,i)=>point(row,(i-.5)*step)));
    const lengths = [0];
    for(let j=1;j<rows.length;j++) lengths.push(lengths[j-1]+rings[j][0].distanceTo(rings[j-1][0]));
    const color = (j,i) => {
      const a = i*step;
      const [r,h,tint] = rows[j];
      const scorch = h > 2.6 && h < 3.66
        ? .90+.12*Math.cos(3*a+phase)+.07*Math.sin(7*a+phase+h*9) : 1;
      return new T.Color(tint).multiplyScalar(scorch*(1+.034*Math.cos(4*a+phase)*r));
    };
    for (let j=0;j<rows.length-1;j++) {
      const v = lengths[j]/lengths.at(-1), w = lengths[j+1]/lengths.at(-1);
      for (let i=0; i<sides; i++) {
        const k = (i+1)%sides;
        const a = rings[j][i], b = rings[j][k], c = rings[j+1][k], d = rings[j+1][i];
        const n = b.clone().sub(a).add(c).sub(d).cross(d.clone().sub(a)).normalize();
        // Keep the narrow edge glints while softening the cylinder flats.
        const left = n.clone().applyAxisAngle(up,-step*.36);
        const right = n.clone().applyAxisAngle(up,step*.36);
        const f = part.add(a,left,color(j,i),i/sides,v);
        const g = part.add(b,right,color(j,k),(i+1)/sides,v);
        const l = part.add(c,right,color(j+1,k),(i+1)/sides,w);
        const m = part.add(d,left,color(j+1,i),i/sides,w);
        if(rows[j][0]) part.face(f,g,l);
        if(rows[j+1][0]) part.face(f,l,m);
      }
    }
  }
  const up = new T.Vector3(0,1,0);
  // Recessed center, dished cup and the thin remnant of lacquer at the edge.
  turn(cup,[
    [0,.069,0x231c19],[.035,.061,0x4b3f35],[.062,.029,0x978871],
    [.083,.013,0xffefd6],[.144,.013,0xddd2b9],[.17,.02,0xb5a889],
    [.186,.04,0x40312d],[.202,.04,0x271e19]
  ]);
  const lip = [.263,3.68,0x996f3e];
  turn(body,[
    [.202,.04,0x43241d],[.213,.013,seal],[.242,.008,seal],
    [.257,.004,0xffda84],[.414,.004,gold],[.426,0,0xffdf94],
    [.455,0,0xe9b65b],[.497,.035,0xffdf91],[.497,.122,gold],
    [.48,.137,0xda9946],[.406,.151,0x805229],[.395,.171,0x4b301c],
    [.395,.218,0x865228],[.49,.318,0xd19146],[.5,.352,0xffda85],
    [.5,.423,0xae702e],[.5,.461,0xe9b664],[.5,.52,gold],
    [.5,1.94,gold],[.5,2.62,gold],[.498,2.72,0xc28a48],
    [.493,2.797,baked],[.477,2.843,0xbc8850],[.337,3.086,0xdaa258],
    [.315,3.138,baked],[.314,3.26,baked],[.314,3.53,0xba7e3b],
    [.314,3.635,0x74503a],[.319,3.677,0xa87640],[.307,3.7,0xffda83],
    [.275,3.7,0xffda8d],lip
  ]);
  turn(bore,[
    lip,[.263,3.645,0x4e301e],[.263,3.48,0x261b16],[.263,3.16,0x161110],
    [.44,2.80,0x1e1512],[.44,.58,0x100e0d],[0,.58,0x16100c]
  ]);

  function patch(vertices,n,tint) {
    const c = new T.Color(tint);
    const ids = vertices.map((p,i) => bore.add(p,n,c,[0,1,1,0][i],[0,0,1,1][i]));
    bore.face(ids[0],ids[1],ids[2]);
    bore.face(ids[0],ids[2],ids[3]);
  }

  // Abstract double punches on the head, with no lettering.
  const down = new T.Vector3(0,-1,0);
  function punch(a,inner,outer,w) {
    const p = (r,d) => new T.Vector3(r*Math.sin(a+d),.0024,r*Math.cos(a+d));
    patch([p(inner,-w),p(inner,w),p(outer,w),p(outer,-w)],down,0x674128);
  }
  for (let i=0;i<4;i++) {
    const a = phase + i*Math.PI/2;
    punch(a-.118,.303,.383,.043);
    punch(a+.118,.303,.383,.043);
    punch(a+.77,.322,.357,.17);
  }

  // Tapered, broken scuff marks laid tangent to individual facets.
  for (let i=0;i<32;i++) {
    const facet = 2+Math.floor(rand()*(sides-3));
    if(facet===10 && (ordinal===5 || ordinal===7)) continue;
    const angle = facet*step, h = .64+rand()*1.88;
    const n = new T.Vector3(Math.sin(angle),0,Math.cos(angle));
    const t = new T.Vector3(Math.cos(angle),0,-Math.sin(angle));
    const x = (rand()-.5)*.082, tilt = (rand()-.5)*.046;
    const len = .025 + rand()*.087, w = .0025+rand()*.007;
    const p = (u,v) => n.clone().multiplyScalar(flatRadius+.0014)
                       .addScaledVector(t,x+u).addScaledVector(up,h+v);
    patch([p(-tilt,-len),p(w-tilt*.26,-len*.26),p(tilt,len),p(-w+tilt*.22,len*.22)],n,
          i%4===0 ? 0x966535 : 0xf3cb82);
  }
  body.finish(parent,'Burnished brass and rolled mouth',brass);
  cup.finish(parent,'Struck primer',nickel);
  bore.finish(parent,'Soot, punches and scuffs',carbon);
}

export function createProp() {
  const root = new T.Group();
  root.name = 'Spent brass scatter';
  function material(name,metalness,roughness) {
    return new T.MeshStandardMaterial({name,vertexColors:true,metalness,roughness});
  }
  const brass = material('Heat-stained brass',.72,.335);
  const nickel = material('Tarnished nickel',.69,.385);
  const soot = material('Oxide and carbon',.24,.59);
  scatter.forEach(([x,z,X,Z],i)=>{
    const caseGroup = new T.Group();
    caseGroup.name = i === 0 ? 'Standing case' : i===12 ? 'Crossed case' : 'Spent case '+i;
    caseArt(caseGroup,i,brass,nickel,soot);
    if(i===0) {
      caseGroup.position.set(x*unit,0,z*unit);
    } else {
      const yaw = Math.atan2(X-x,Z-z);
      caseGroup.rotation.set(Math.PI/2,yaw,0,'YXZ');
      caseGroup.position.set((x+X)/2-1.85*Math.sin(yaw),flatRadius*(i===12?3:1),
                             (z+Z)/2-1.85*Math.cos(yaw)).multiplyScalar(unit);
    }
    root.add(caseGroup);
  });
  const center = new T.Box3().setFromObject(root,true).getCenter(new T.Vector3());
  center.y = 0;
  for(const part of root.children) part.position.sub(center);
  return root;
}
