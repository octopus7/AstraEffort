import * as T from 'three';

const TAU = 2 * Math.PI;

export function surface(parent, material, geo, name) {
  const mesh = new T.Mesh(geo, material);
  mesh.name = name;
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Flat triangle normals keep the broad chamfers and cut-stone faces legible at RTS scale.
export function panels(parent, material, rows, name, wrap = true, caps = true) {
  const pos = [];
  const n = rows[0].length;
  for (let j = 0; j < rows.length - 1; j++) {
    const a = rows[j], b = rows[j + 1];
    for (let i = 0; i < (wrap ? n : n - 1); i++) {
      const k = (i + 1) % n;
      pos.push(...a[i], ...a[k], ...b[k], ...a[i], ...b[k], ...b[i]);
    }
  }
  if (caps) {
    const a = rows[0], b = rows[rows.length - 1];
    for (let k = 1; k < n - 1; k++) {
      pos.push(...a[0], ...a[k + 1], ...a[k], ...b[0], ...b[k], ...b[k + 1]);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return surface(parent, material, geo, name);
}

export function casing(parent, material, x, z, levels, name) {
  const rows = levels.map(([y, width, depth, cut, setback = 0, shift = 0]) => {
    const a = width / 2, b = depth / 2;
    return [[-a + cut, b], [a - cut, b], [a, b - cut], [a, -b + cut],
      [a - cut, -b], [-a + cut, -b], [-a, -b + cut], [-a, b - cut]]
      .map(([u, v]) => [x + u + shift, y, z + v + setback]);
  });
  return panels(parent, material, rows, name);
}

export function turned(parent, material, profile, name, count = 16) {
  const rows = profile.map(([y, radius]) => Array.from({length: count}, (_, i) => {
    const a = TAU * (i - 0.5) / count;
    return [radius * Math.sin(a), y, radius * Math.cos(a)];
  }));
  return panels(parent, material, rows, name);
}

// Paint follows the actual polygonal shell, including the conicity of the hopper.
export function slashes(parent, m, y0, y1, r0, r1, width, sectors, direction = 0) {
  const step = TAU / sectors;
  const faceRadius = Math.cos(step / 2);
  for (const side of [-1, 1]) {
    const rows = Array.from({length: 7}, (_, j) => {
      const t = j / 6, r = T.MathUtils.lerp(r0, r1, t);
      return Array.from({length: 5}, (_, i) => {
        const a = direction + (side * 0.205 + (t - 0.5) * 0.29 + (i / 4 - 0.5) * 0.29) * width / r;
        const d = r * faceRadius / Math.cos(a - step * Math.round(a / step)) + 0.011;
        return [Math.sin(a) * d, T.MathUtils.lerp(y0, y1, t), Math.cos(a) * d];
      });
    });
    const stripe = panels(parent, m.white, rows, 'TwinStripe', false, false);
    const { position, normal } = stripe.geometry.attributes;
    const n = new T.Vector3();
    for (let i = 0; i < position.count; i++) {
      const a = Math.atan2(position.getX(i),position.getZ(i));
      n.set(Math.sin(a), (r0-r1)/(y1-y0), Math.cos(a)).normalize();
      normal.setXYZ(i,n.x,n.y,n.z);
    }
  }
}

export function elbow(parent, material, points, radius, name) {
  const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
  return surface(parent, material, new T.TubeGeometry(path, 12, radius, 10, false), name);
}
