import * as T from 'three';

export const view = [.72, .56, 1];

export function createProp() {
  const root = new T.Group();
  root.name = 'Twin sand-filled gabion • 2.40 m repeat';
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const C = (hex, scale = 1) => new T.Color(hex).multiplyScalar(scale);
  const tau = Math.PI * 2;
  const {sin, cos, exp, abs, pow} = Math;
  let seed = 1503;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // All faces are batched by surface within the part they belong to.
  function batch(name, roughness, metalness = 0, facets = false) {
    const positions = [], colors = [], uv = [], indices = [];
    return {
      vertex(p, tint, u, v) {
        positions.push(p.x, p.y, p.z);
        colors.push(tint.r, tint.g, tint.b);
        uv.push(u, v);
        return positions.length / 3 - 1;
      },
      tri(a, b, c) { indices.push(a, b, c); },
      quad(a, b, c, d) { indices.push(a, b, d, d, b, c); },
      finish(parent) {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
        g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        g.setIndex(indices);
        g.computeVertexNormals();
        const m = new T.MeshStandardMaterial({name, vertexColors: true, roughness, metalness, flatShading: facets});
        const part = new T.Mesh(g, m);
        part.name = name;
        parent.add(part);
      }
    };
  }

  // Rings follow each wire's centreline, including the continuous corner springs.
  function wire(target, path, radius, tint, sides = 6, caps = true) {
    const rows = [];
    let cross;
    for (let j = 0; j < path.length; j++) {
      const direction = path[Math.min(path.length-1, j+1)].clone()
        .sub(path[Math.max(j-1, 0)]).normalize();
      if (!cross) cross = abs(direction.z) > .92 ? V(1, 0, 0) : V(0, 0, 1);
      const tangent = direction.clone().cross(cross).normalize();
      cross = tangent.clone().cross(direction).normalize();
      const row = [], end = [];
      const shade = typeof tint === 'function' ? tint(j) : tint;
      for (let i = 0; i <= sides; i++) {
        const a = tau * i / sides;
        const p = path[j].clone().addScaledVector(cross, cos(a) * radius)
          .addScaledVector(tangent, sin(a) * radius);
        row.push(target.vertex(p, shade, i/sides, j/(path.length-1)));
        if (caps && i<sides && (!j || j===path.length-1))
          end.push(target.vertex(p, shade, .5+.5*cos(a), .5+.5*sin(a)));
        if (i && j) target.quad(rows[j-1][i-1], rows[j-1][i], row[i], row[i-1]);
      }
      rows.push(row);
      for (let i = 2; i < end.length; i++) {
        if (!j) target.tri(end[0], end[i], end[i-1]);
        else target.tri(end[0], end[i-1], end[i]);
      }
    }
  }

  const pitch = .14;
  const height = 1.295;
  const steel = batch('Welded galvanized lattice', .48, .62);
  const binding = batch('Helical lacing • burnished zinc', .42, .72);
  const trim = batch('Eyelets and crimp ferrules', .41, .67);
  const tabs = batch('Cinch tabs • ochre and charcoal webbing', .83);
  const stone = batch('Gravel and chipped stone', .96, 0, true);
  const faces = [[1,0], [0,-1], [-1,0], [0,1]];
  const zinc = 0x505c5e;
  const brass = 0xb49866;
  for (let k = 0; k < 2; k++) {
    const cell = new T.Group();
    cell.name = k ? 'East basket' : 'West basket';
    root.add(cell);
    const cx = k * 1.2 - .6;
    const liner = batch('Geotextile liner with turned hem', .95);
    const earth = batch('Compacted earth', 1, 0, true);
    const linen = k ? 0xbba077 : 0x9d9775;
    const shade = k ? 0x795838 : 0x68583d;
    const fine = k ? 0xd5b886 : 0xc5b78a;

    for (const [side, [tx, tz]] of faces.entries()) {
      const frame = (u, y, depth) => V(cx + tx*u - tz*depth, y, tz*u + tx*depth);
      const phase = k * 2.357 + side * 3.1;
      const middle = (side === 1 && k === 0) || (side === 3 && k === 1);
      const dip = u => .011 * sin((side+u)*Math.PI + k*2.8)
        + .009 * cos((side + u)*tau*2.5 - 1.22*k) + .007 * cos((side+u)*tau*4.25-.34);
      // The full liner is a closed loop. At a corner the two adjacent
      // profiles coincide, even where the mouth folds back inside the basket.
      const strips = [];
      // The overlap of the sewn side panels is formed in the cloth itself,
      // so the hem follows the billow of the fabric without a floating decal.
      const columns = Array.from({length: 25}, (_,i) => ({u:i/24}));
      if (!middle && !(side===0 && k)) {
        const seam = ((side===2 || side===1) ? 6.5 : 1.5)/8;
        for (const [shift, lift, value] of [
          [-.018,0,.78], [-.015,.007,1.10], [-.012,.007,.78],
          [.012,.007,.78], [.015,.007,1.1], [.018,0,.54]
        ]) columns.push({u:seam+shift, lift, value});
        columns.sort((a,b)=>a.u-b.u);
      }
      function strip(profile) {
        const row = [];
        for (let i = 0; i < columns.length; i++) {
          const {u, lift=0, value=1} = columns[i];
          const [y, half, billow, color] = profile(u, dip(u));
          const s = 2*u - 1;
          const under = strips.length < 19;
          const p = frame(s*half, y, half + (billow+(under ? lift : 0))*(1-pow(s, 8)));
          row.push(liner.vertex(p, color.multiplyScalar(under ? value : 1), u, strips.length / 26));
          if (i && strips.length) {
            const prev = strips.at(-1);
            liner.quad(prev[i-1], prev[i], row[i], row[i-1]);
          }
        }
        strips.push(row);
      }
      // Compressed folds along the wire grid, slack fabric between the welds.
      for (let r=-1; r<=17; r++) strip((u, sag) => {
        const y = r < 0 ? 0 : .035 + .07*r;
        const crease = pow(Math.max(0, cos(u*32 + 3.2*y + phase + sin(y*8+u*9))), 7);
        const wrinkle = sin(u*16 - y*21+phase) * sin(y*7-u*13);
        const puff = pow(sin(u*tau*4), 2) * (r%2 ? 1 : .12);
        const d = .016*puff + .006*wrinkle - .016*crease;
        const fade = Math.min(1, .075 + y*2.8 + sin(u*17+phase)*.14 + .08*wrinkle);
        const tone = C(shade, .54).lerp(C(linen), fade)
          .multiplyScalar(.89+.12*noise()+.09*wrinkle+.10*puff-.24*crease);
        return [y + (r===17 ? .38*sag : 0), .556, d, tone];
      });
      strip((u,s) => [1.231+.38*s, .556, 0, C(shade, .63)]);
      strip((u,s) => [1.235+.38*s, .566, 0, C(shade, .82)]);
      strip((u,s) => [1.243+.38*s, .566, 0, C(fine, .94)]);
      strip((u,s) => [1.311+s, .562, .003*sin(u*22+phase), C(linen, 1.04)]);
      strip((u,s) => [1.328+s, .555, 0, C(fine)]);
      strip((u,s) => [1.331+s, .543, 0, C(fine, 1.02)]);
      strip((u,s) => [1.322+s, .533, 0, C(linen, .87)]);
      strip((u,s) => [1.122, .533, 0, C(shade, .42)]);
      // The common partition is inside the two cells; its upper wires remain exposed.
      for (let i=0; i<=8; i++) {
        const x = pitch * (i-4);
        const top = frame(x, height+.013, .578);
        const bottom = frame(x, middle && i>0 && i<8 ? 1.21 : .025, .578);
        const post = i===0 || i===8;
        const line = post || middle ? [bottom,top] :
          [bottom, frame(x + .003*sin(i+phase), .66, .581), top];
        wire(steel, line, post ? .009 : .0064, C(zinc, .94+.24*noise()));
        if (post && !middle) for (const y of [.16,1.16]) {
          wire(trim, [frame(x,y-.022,.578),frame(x,y+.022,.578)], .0114, C(brass,.86), 6);
        }
      }
      for (let j=0; j<=9; j++) {
        if (middle && j<9) continue;
        const y = .035 + pitch*j;
        const rail = j===0 || j===9;
        const start = frame(-.571,y,.569), end = frame(.571,y,.569);
        const color = j===0 ? C(0x6c5140) : C(rail ? 0x687478 : zinc, .99+.15*noise());
        wire(steel, rail ? [start,end] :
          [start, frame(0,y+.003*cos(phase+j), .573), end],
          rail ? .0096 : .0062, color);
      }
      if (middle) continue;

      // The loops lie over the upper rail, with chamfered ends and recessed eyes.
      const tabCenters = side % 2 ? [k ? -.21 : .21] : (k ? [-.35,.21] : [-.21,.35]);
      for (const [id, x] of tabCenters.entries()) {
        const mark = id === 0 && (k===1 || side===3);
        const base = mark ? 0xc97c34 : 0x545740;
        const rows = [];
        const strap = [
          [1.226,.564,.023,.62], [1.217,.584,.022,.71],
          [1.227,.588,.033,1], [1.275,.589,.033,1],
          [1.304,.582,.033,1.04], [1.312,.568,.033,1.23],
          [1.30,.561,.033,.87], [1.277,.556,.033,.68]
        ];
        for (const [y, z, w, light] of strap) {
          const row = [];
          for (const d of [-1,-.83,.83,1]) {
            const p = frame(x + d*w + .045*(y-1.26), y, z);
            row.push(tabs.vertex(p,C(base, light*(abs(d)===1 ? .57 : 1)),(d+1)/2,rows.length/7));
            if (row.length>1 && rows.length) {
              const last=rows.at(-1), h=row.length-1;
              tabs.quad(last[h-1],last[h],row[h],row[h-1]);
            }
          }
          rows.push(row);
        }
        wire(trim,[frame(x,1.248,.584),frame(x,1.248,.594)], .014, C(0xc9ba94), 8);
        wire(trim,[frame(x,1.248,.593),frame(x,1.248,.595)], .0078, C(0x262a28), 8);
      }
    }
    const floor = [[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,z]) =>
      liner.vertex(V(cx+x*.556,0,z*.556), C(shade,.52), (x+1)/2,(z+1)/2));
    liner.quad(floor[3],floor[2],floor[1],floor[0]);
    liner.finish(cell);

    // Each cell has a different crown, inlaid gravel and its own slump line.
    function surface(x,z) {
      const px = x + (k ? -.115 : .168), pz = z + (k ? .096 : -.028);
      const ridge = exp(-6.7*px*px - 5.8*pz*pz);
      return 1.217 + (k ? .182 : .145)*ridge
        + .019*sin(x*9.5 + z*6 + k)*cos(z*8-k)
        + .011*cos(x*15-z*8+4*k) + .006*sin(x*32+z*29);
    }
    const levels = [];
    for (let j=0; j<=16; j++) {
      const row = [];
      for (let i=0; i<=16; i++) {
        const x = (i-8)*.0674 + (i && i<16 ? .031*(noise()-.5) : 0);
        const z = (8-j)*.0674 + (j && j<16 ? .031*(noise()-.5) : 0);
        const y = surface(x,z);
        const edge = Math.max(abs(x),abs(z))/.54;
        const sand = C(k ? 0xc8a06a : 0xc29a69,
          (.92 + .14*noise() + .38*(y-1.29))*(1-.36*pow(edge,9)));
        row.push(earth.vertex(V(cx+x,y,z),sand,i/16,j/16));
        if (i&&j) {
          const a=levels.at(-1)[i-1], b=levels.at(-1)[i], c=row[i], d=row[i-1];
          if(noise()<.5) earth.quad(a,b,c,d);
          else earth.quad(b,c,d,a);
        }
      }
      levels.push(row);
    }
    earth.finish(cell);
    for (let n = 0; n<61; n++) {
      const x = (noise()-.5)*.936, z=(noise()-.5)*.936;
      const size = .009 + pow(noise(), 3)*.05;
      const y = surface(x,z)-.002;
      const angle = noise()*tau;
      const tint = [0x907253,0xae8250,0xd6b381,0xa69c85,0x706658,0xdfbd86][n%6];
      const top = stone.vertex(V(cx+x+.12*size,y+size*.55,z),C(tint,1.05),.5,.5);
      const foot = stone.vertex(V(cx+x,y-size*.55-.01,z),C(tint,.68),.5,.5);
      const ring = [];
      for (let i=0; i<5; i++) {
        const a = i*tau/5, l = cos(a)*size*(.78+noise()*.34), w=sin(a)*size*.66;
        const p = V(cx+x+cos(angle)*l-sin(angle)*w,y+(noise()-.4)*size*.29,z+sin(angle)*l+cos(angle)*w);
        ring.push(stone.vertex(p,C(tint,.76+.21*noise()), .5+.5*cos(a),.5+.5*sin(a)));
      }
      for (let i=0; i<5; i++) {
        const a=ring[i], b=ring[(i+1)%5];
        stone.tri(top,b,a);
        stone.tri(foot,a,b);
      }
    }
  }

  for (const x of [-1.1659, 0, 1.1659]) for (const side of [-1,1]) {
    const path = [];
    for (let i=0; i<=90; i++) {
      const a = i*tau/10;
      path.push(V(x+(x===0 ? .056 : .027)*cos(a), .028+i*.0142, side*(.567+.027*sin(a))));
    }
    wire(binding,path,.0071,j => C(j<10 ? 0x8b6a50 : 0x7c8582,.97+.09*sin(j*3)),5);
  }
  steel.finish(root);
  binding.finish(root);
  tabs.finish(root);
  trim.finish(root);
  stone.finish(root);
  return root;
}
