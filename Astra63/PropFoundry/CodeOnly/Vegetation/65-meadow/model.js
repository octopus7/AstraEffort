import * as THREE from 'three';

export const view = [0.38, 0.44, 1];

// 짧은 잔디 포기 | A short tuft with two younger tillers. Metres, base at y = 0.
export function createProp() {
  const root = new THREE.Group();
  root.name = '짧은 잔디 포기';
  const position = [], color = [], uv = [], index = [];
  const {sin, cos, PI, pow} = Math;
  let state = 71056;
  const noise = () => (state = Math.imul(1664525, state) + 1013904223 >>> 0) / 4294967296;
  const palette = [
    [0x235244, 0x548f39, 0xadcf46],
    [0x204d41, 0x41863d, 0x9ec646],
    [0x355c30, 0x83ac35, 0xe4dc61],
    [0x1c5041, 0x379057, 0x83c65c],
    [0x315a2f, 0x6aa634, 0xc4d852],
  ].map(row => row.map(hex => new THREE.Color(hex)));

  // A curved blade has a hollow folded face and a narrow sun-catching lip.
  // Lengths in this sketch are mm. Each grass fan is laid out by hand.
  function blade(x, z, degrees, reach, rise, width, droop, tint) {
    const a = degrees * PI / 180;
    const dx = sin(a), dz = cos(a), curl = noise() * 0.68 - 0.34;
    const turn = noise() * 0.65 - 0.325;
    const lean = (noise() - 0.45) * 0.36;
    const deep = 0.18 + noise() * 0.12;
    const [low, mid, end] = palette[tint];
    const value = 0.86 + noise() * 0.24;
    const tip = 0.83 + noise() * 0.16;
    const steps = [[0,0.46], [0.23,0.91], [0.46,1], [0.65,0.83], [0.79,0.60], [0.91,0.30]];
    const lip = width > 19;
    const sides = lip ? [-0.5,-0.402,0.035,0.5] : [-0.5,0.035,0.5];
    let prev;
    for (let i = 0; i <= steps.length; i++) {
      const last = i === steps.length;
      const [t, k] = last ? [1,0] : steps[i];
      const first = position.length / 3;
      const bend = reach * (0.21*t + 0.79*pow(t, 1.95));
      const s = (lean*t*t + curl*t*t*(1-t)) * (reach + rise) * 0.52 + t*t*10;
      const h = rise * (t * 1.25 - 0.25*t*t) - droop * t*t*t*t;
      const cx = x + dx*bend + dz*s, cz = z + dz*bend - dx*s;
      const yaw = a + turn + curl*t*t*2;
      const col = t < 0.52 ? low.clone().lerp(mid, t/0.52) :
                            mid.clone().lerp(end, tip * (t-0.52)/0.48);
      for (const f of last ? [0] : sides) {
        const fold = (1 - Math.abs(f)*2) * deep * width * k;
        const w = f*width*k;
        const ridge = (1-t*t) * fold;
        const py = h + t*t*fold + w * turn * (1+t) * Math.min(1,t*5);
        position.push((cx + cos(yaw)*w + sin(yaw)*ridge)/1000, py/1000,
                      (cz - sin(yaw)*w + cos(yaw)*ridge)/1000);
        const gain = value * (last ? 1.09 : f > 0.3 ? 0.84 : f === -0.5 && lip ? 1.27 : 1.03);
        color.push(col.r*gain, col.g*gain, col.b*gain);
        uv.push(f + 0.5, t);
      }
      if (i) for (let j = 0; j < sides.length-1; j++) {
        const p = prev+j;
        if (last) index.push(p, p+1, first);
        else index.push(p, p+1, first+j, first+j, p+1, first+j+1);
      }
      prev = first;
    }
  }

  // Outer ring, raised crown, and the curled young spears in its centre.
  function whorl(x,z,r,blades) {
    for (const spec of blades) {
      const a = spec[0]*PI/180;
      blade(x+r*sin(a), z+r*cos(a), ...spec);
    }
  }
  whorl(-3,1,27,[
    [0,75,66,21,21,3], [57,92,84,24,27,1], [103,109,96,22,25,4],
    [138,80,91,23,15,3], [179,73,72,21,20,0], [217,102,105,23,27,4],
    [258,117,83,22,28,0], [295,89,74,20,14,3], [335,84,63,24,22,4],
  ]);
  whorl(-3,-3,16,[
    [-15,55,100,23,25,0], [47,68,125,22,25,4], [83,73,115,22,18,0],
    [125,63,148,24,19,1], [166,56,135,21,23,4], [205,54,135,28,17,2],
    [239,66,129,23,11,1], [274,92,119,28,20,4], [321,52,107,24,16,0],
  ]);
  whorl(-1,0,5,[
    [108,47,153,23,9,4], [189,29,176,20,13,0], [254,46,152,25,14,4],
    [338,27,134,21,13,2], [44,38,103,18,7,1],
  ]);
  whorl(-62,19,6,[
    [261,77,59,14,14,4], [306,57,81,17,14,2], [343,37,57,18,15,0],
    [33,39,44,15,11,1], [201,43,63,16,11,3],
  ]);
  whorl(57,12,7,[
    [7,52,57,18,12,0], [39,62,65,16,15,4], [70,84,51,15,21,3],
    [112,73,84,15,20,2], [151,46,88,18,10,1],
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(position,3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(color,3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const grass = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    name:'Meadow grass • emerald roots, lime tips', vertexColors:true,
    roughness:0.82, side:THREE.DoubleSide
  }));
  root.add(grass);
  return root;
}
