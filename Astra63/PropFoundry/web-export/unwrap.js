// Planar islands, in the same top-left pixel convention as the browser baker.
// Match positions exactly for adjacency without welding any output corners.
function topology(p, materials) {
  const n = materials.length, stride = n * 3 + 1;
  const adjacent = new Int32Array(n * 3).fill(-1);
  const normals = new Float64Array(n * 3);
  const edges = new Map();
  const slots = new Uint32Array(2 ** Math.ceil(Math.log2(stride * 2)));
  const bits = new Uint32Array(p.buffer, p.byteOffset, p.length);
  function vertex(i) {
    const a = p[i] === 0 ? 0 : bits[i];
    const b = p[i+1] === 0 ? 0 : bits[i+1];
    const c = p[i+2] === 0 ? 0 : bits[i+2];
    let hash = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791);
    hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
    let s = (hash ^ (hash >>> 13)) & (slots.length - 1);
    while (slots[s]) {
      const j = slots[s] - 1;
      if (p[i] === p[j] && p[i+1] === p[j+1] && p[i+2] === p[j+2]) return j / 3;
      s = (s + 1) & (slots.length - 1);
    }
    slots[s] = i + 1;
    return i / 3;
  }
  function edge(a, b, k) {
    const opposite = b * stride + a, j = edges.get(opposite);
    if (j !== undefined && materials[Math.floor(j/3)] === materials[Math.floor(k/3)]) {
      adjacent[k] = Math.floor(j/3);
      adjacent[j] = Math.floor(k/3);
      edges.delete(opposite);
    } else edges.set(a * stride + b, k);
  }
  for (let i = 0; i < n; i++) {
    const t = i * 9, k = i * 3;
    const ax = p[t+3]-p[t], ay = p[t+4]-p[t+1], az = p[t+5]-p[t+2];
    const bx = p[t+6]-p[t], by = p[t+7]-p[t+1], bz = p[t+8]-p[t+2];
    const x = ay*bz-az*by, y = az*bx-ax*bz, z = ax*by-ay*bx;
    const len = Math.hypot(x,y,z);
    if (!Number.isFinite(len) || !len) throw Error('Invalid triangle ' + i);
    normals[k] = x/len; normals[k+1] = y/len; normals[k+2] = z/len;
    const a = vertex(t), b = vertex(t+3), c = vertex(t+6);
    edge(a,b,k); edge(b,c,k+1); edge(c,a,k+2);
  }
  return {normals, adjacent};
}

// Strict separating axes allow shared edges. Check again after Float32 rounding.
function separated(q, a, b) {
  for (let j = 0; j < 6; j += 2) {
    const k = a + (j+2)%6, x = q[a+j], y = q[a+j+1];
    const dx = q[k]-x, dy = q[k+1]-y;
    if (dx*(q[b+1]-y) <= dy*(q[b]-x) &&
        dx*(q[b+3]-y) <= dy*(q[b+2]-x) &&
        dx*(q[b+5]-y) <= dy*(q[b+4]-x)) return true;
  }
  return false;
}

function valid(q, bounds, faces, i) {
  const a = i*6, k = i*4;
  if (!((q[a+2]-q[a])*(q[a+5]-q[a+1]) > (q[a+3]-q[a+1])*(q[a+4]-q[a]))) return false;
  const l = Math.min(q[a],q[a+2],q[a+4]), r = Math.max(q[a],q[a+2],q[a+4]);
  const t = Math.min(q[a+1],q[a+3],q[a+5]), b = Math.max(q[a+1],q[a+3],q[a+5]);
  for (const f of faces) {
    const h = f*4;
    if (l >= bounds[h+2] || t >= bounds[h+3] || r <= bounds[h] || b <= bounds[h+1]) continue;
    if (!separated(q,a,f*6) && !separated(q,f*6,a)) return false;
  }
  bounds[k] = l; bounds[k+1] = t; bounds[k+2] = r; bounds[k+3] = b;
  return true;
}

// Try several orientations before shelf packing, especially for long thin pieces.
function orient(q, faces) {
  let area = Infinity, u, v, left, top, width, height;
  for (let j = 0; j < 24; j++) {
    const c = Math.cos(j*Math.PI/48), s = Math.sin(j*Math.PI/48);
    let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity;
    for (const f of faces) {
      for (let a = f*6; a < f*6+6; a += 2) {
        const x = q[a]*c + q[a+1]*s, y = q[a+1]*c - q[a]*s;
        l = Math.min(l,x); r = Math.max(r,x); t = Math.min(t,y); b = Math.max(b,y);
      }
    }
    const score = (r-l)*(b-t);
    if (score > 0 && score < area) {
      area = score; u = c; v = s; left = l; top = t; width = r-l; height = b-t;
    }
  }
  for (const f of faces) {
    for (let a = f*6; a < f*6+6; a += 2) {
      const x = q[a], y = q[a+1];
      q[a] = x*u + y*v - left; q[a+1] = y*u - x*v - top;
    }
  }
  return {faces,width,height};
}

function islands(p, materials, q, bounds) {
  const {normals,adjacent} = topology(p, materials);
  const used = new Uint8Array(materials.length), charts = [];
  for (let seed = 0; seed < used.length; seed++) {
    if (used[seed]) continue;
    const origin = seed*9, k = seed*3;
    const x = normals[k], y = normals[k+1], z = normals[k+2];
    const d = Math.hypot(x,y);
    const ux = d ? -y/d : 1, uy = d ? x/d : 0;
    const vx = -z*uy, vy = z*ux, vz = x*uy-y*ux;
    const todo = [seed], faces = [];
    while (todo.length && faces.length < 384) {
      const i = todo.pop(), h = i*3;
      if (used[i] || normals[h]*x + normals[h+1]*y + normals[h+2]*z < .68) continue;
      for (let j = 0; j < 3; j++) {
        const a = i*9 + j*3, b = i*6 + j*2;
        const px = p[a]-p[origin], py = p[a+1]-p[origin+1], pz = p[a+2]-p[origin+2];
        q[b] = px*ux + py*uy; q[b+1] = px*vx + py*vy + pz*vz;
      }
      if (!valid(q,bounds,faces,i)) continue;
      faces.push(i); used[i] = 1;
      for (let j = h; j < h+3; j++) if (adjacent[j] >= 0 && !used[adjacent[j]]) todo.push(adjacent[j]);
    }
    if (faces.length) charts.push(orient(q,faces));
    else { used[seed] = 1; charts.push(isolate(q,seed)); }
  }
  return charts;
}

function isolate(q,i) {
  q.set([0,0,1,0,0,1],i*6);
  return {faces:[i],width:1,height:1,tiny:true};
}

const pad = 2;
function pack(charts,size,scale) {
  let x = 0, y = 0, row = 0;
  for (const ch of charts) {
    const w = (ch.tiny ? 2 : Math.max(2,Math.ceil(ch.width*scale))) + 2*pad + 1;
    const h = (ch.tiny ? 2 : Math.max(2,Math.ceil(ch.height*scale))) + 2*pad + 1;
    if (w > size) return false;
    if (x+w > size) { x = 0; y += row; row = 0; }
    if (y+h > size) return false;
    ch.x = x; ch.y = y; ch.w = w; ch.h = h;
    x += w; row = Math.max(row,h);
  }
  return true;
}

export function unwrap(positions,materials) {
  const n = materials.length;
  if (!n || positions.length !== n*9) throw Error('Invalid UV input');
  const q = new Float64Array(n*6), bounds = new Float64Array(n*4), uv = new Float32Array(n*6);
  let charts = islands(positions,materials,q,bounds);
  for (;;) {
    charts.sort((a,b) => (b.tiny ? 0 : b.height) - (a.tiny ? 0 : a.height));
    const size = charts.length > 14000 || !pack(charts,2048,0) ? 4096 : 2048;
    let longest = 0;
    for (const c of charts) if (!c.tiny) longest = Math.max(longest,c.width,c.height);
    let low = 0, high = longest ? size/longest : 1;
    for (let j = 0; j < 24; j++) {
      const scale = (low+high)/2;
      if (pack(charts,size,scale)) low = scale;
      else high = scale;
    }
    if (!low || !pack(charts,size,low)) throw Error('UV atlas exceeds 4096');
    const split = [];
    for (const ch of charts) {
      const sx = ch.tiny ? 2 : Math.max(low,2/ch.width);
      const sy = ch.tiny ? 2 : Math.max(low,2/ch.height);
      const accepted = [];
      for (const i of ch.faces) {
        for (let a = i*6; a < i*6+6; a += 2) {
          uv[a] = (ch.x+pad+.5+q[a]*sx)/size;
          uv[a+1] = (ch.y+pad+.5+q[a+1]*sy)/size;
        }
        if (valid(uv,bounds,accepted,i)) accepted.push(i);
        else split.push(isolate(q,i));
      }
      ch.faces = accepted;
    }
    if (!split.length) return {uv,size,charts:charts.map(({x,y,w,h,faces}) => ({x,y,w,h,faces}))};
    charts = charts.filter(c => c.faces.length).concat(split);
  }
}
