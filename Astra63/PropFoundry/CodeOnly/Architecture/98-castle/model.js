import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 성벽 바깥 모서리. Place the pivot at the intersection of both wall axes.
// 1 m thick. Butt joints at X=-2 and Z=-2, walkable cap at Y=4.
export const view = [0.83, 0.52, 1];

function seeded(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
}

// Different cuts of shell limestone. Each stone gets its own painted swatch.
function quarry() {
  if (typeof document === 'undefined') return null;
  const sheet = document.createElement('canvas');
  const W = 384, H = 160;
  sheet.width = W * 4;
  sheet.height = H * 8;
  const c = sheet.getContext('2d'), rand = seeded(8713);
  function mark(x, y, w, h, angle, ink) {
    c.save();
    c.translate(x, y); c.rotate(angle);
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI * i / 5;
      c.lineTo(Math.cos(a) * w * (.66 + rand() * .51), Math.sin(a) * h * (.59 + rand() * .48));
    }
    c.fillStyle = ink;
    c.fill();
    c.restore();
  }
  for (let tile = 0; tile < 32; tile++) {
    c.save();
    c.translate(tile % 4 * W, Math.floor(tile / 4) * H);
    c.beginPath(); c.rect(0, 0, W, H); c.clip();
    c.fillStyle = '#f9f8f4'; c.fillRect(0, 0, W, H);
    const a = .22 * rand() - .11;
    for (let i = 0; i < 86; i++) {
      const size = rand() ** 2;
      mark(rand() * W, rand() * H, 6 + size * 86, 2 + size * 22, a + rand() * .34 - .17,
        ['#84644510', '#51504c10', '#a9967315', '#57594310', '#ffffff4d'][i % 5]);
    }
    for (let i = 0; i < 42; i++) {
      const x = rand() * W, y = rand() * H, w = rand() ** 3 * 11 + .9, h = w * .29 + rand();
      mark(x, y + h * .66, w, h, a, '#ffffff9c');
      mark(x, y, w, h, a, '#58463235');
    }
    // The dressed corner stones still show the mason's short diagonal strokes.
    if (tile % 4 === 0) {
      for (let i = 0; i < 48; i++) {
        const x = rand() * W, y = rand() > .5 ? 19 + rand() * 9 : H - 17 - rand() * 9;
        mark(x + 1.6, y, 5 + rand() * 6, 1.9, -.98, '#ffffffbf');
        mark(x, y, 5 + rand() * 5, 1.3, -.98, '#62533539');
      }
    }
    if ([2, 7, 12, 19, 21, 27].includes(tile)) {
      let x = (rand() * .55 + .2) * W;
      let y = tile % 2 ? H : 0;
      const dy = y ? -1 : 1, dx = rand() > .5 ? 1 : -1;
      for (let i = 0; i < 8; i++) {
        const x1 = x + dx * (rand() * 19 - 5), y1 = y + dy * (rand() * 11 + 3);
        for (let j = 1; j >= 0; j--) {
          c.strokeStyle = j ? '#fffdfaaf' : '#423e348c';
          c.lineWidth = 3.6 - i * .42;
          c.beginPath(); c.moveTo(x + j * 2, y); c.lineTo(x1 + j * 2, y1); c.stroke();
        }
        x = x1; y = y1;
      }
    }
    c.restore();
  }
  const texture = new THREE.CanvasTexture(sheet);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createProp() {
  const group = new THREE.Group(), rand = seeded(98041);
  group.name = '성벽 바깥 모서리';
  const positions = [], colors = [], uvs = [], mortars = [];
  const stone = new THREE.MeshStandardMaterial({
    name: 'Warm limestone | hand dressed ashlar', vertexColors: true, map: quarry(), roughness: .88
  });
  const shades = ['#a5a08f', '#b0a99b', '#aaa898', '#a29c90', '#a19d91', '#959387', '#b5ac99', '#aba99f'];
  const color = new THREE.Color();
  function block(x0, x1, z0, z1, row, tile) {
    const quoin = tile % 4 === 0;
    const base = new THREE.Color(quoin ? ['#bfb5a0','#b6ac98','#bdb39d'][row % 3] : shades[Math.floor(rand() * shades.length)]);
    if (row < 2) base.lerp(new THREE.Color('#6b6f54'), row === 0 ? .48 : .17);
    base.multiplyScalar(.88 + (quoin ? .05 : 0));
    const w = x1 - x0, d = z1 - z0, y0 = row * .5;
    const cut = quoin ? .042 : .034;
    const edge = [0,1,2,3].map(() => .032 + rand() * .035);
    const corners = [[x0,z1,1,-1],[x1,z1,-1,-1],[x1,z0,-1,1],[x0,z0,1,1]];
    const outline = [];
    for (let s = 0; s < 4; s++) {
      const [x, z, sx, sz] = corners[s], e = edge[s], next = edge[(s + 1) % 4];
      const along = s % 2 ? d : w, count = Math.ceil(along * 5.4);
      outline.push([x + sx * e * .27, z + sz * e * .27, sx * .91, sz * .91]);
      for (let i = 0; i <= count; i++) {
        const t = i === count || i === 0 ? i / count : (i + (rand() - .5) * .38) / count;
        const step = e + (along - e - next) * t;
        const mx = s % 2 ? 1 : .29 * (1 - 2 * t), mz = s % 2 ? .29 * (1 - 2 * t) : 1;
        outline.push([x + sx * (s % 2 ? 0 : step), z + sz * (s % 2 ? step : 0), sx * mx, sz * mz]);
      }
    }
    const rings = [[],[],[],[],[],[],[]];
    for (const [x,z,nx,nz] of outline) {
      const flake = () => cut * (.75 + rand() * .45) + (rand() < .095 ? .027 + rand() * .045 : 0);
      const a = flake(), b = flake(), shift = .003 + rand() * .006;
      const band = .93 + rand() * .095;
      const profile = [
        [a + shift, row === 0 ? 0 : .005, .56],
        [a * .39 + shift, a * .34 + .005, .75],
        [shift, a + .005, .94],
        [rand() * .005, .19 + rand() * .12, 1],
        [shift, .494 - b, 1.03],
        [b * .38 + shift, .494 - b * .32, 1.055],
        [b + shift, row === 7 ? .5 : .496, row === 7 ? 1.025 : .9]
      ];
      profile.forEach(([inset, h, light], k) => {
        rings[k].push([x + nx * inset, y0 + h, z + nz * inset, light * band]);
      });
    }
    function tri(a,b,c,plane) {
      for (const p of [a,b,c]) {
        positions.push(p[0],p[1],p[2]);
        color.copy(base).multiplyScalar(p[3]);
        colors.push(color.r,color.g,color.b);
        const u = plane === 1 ? (p[2]-z0)/d : (p[0]-x0)/w;
        const v = plane === 2 ? (p[2]-z0)/d : (p[1]-y0)*2;
        const swatch = (tile + plane * 12) % 32;
        uvs.push((swatch%4 + .015 + u * .97)/4, 1-(Math.floor(swatch/4) + .025 + (1-v)*.95)/8);
      }
    }
    const mid = [(x1+x0)/2, y0 + (row === 7 ? .5 : .496), (z1+z0)/2, 1.08];
    for (let i=0;i<outline.length;i++) {
      const j=(i+1)%outline.length;
      const plane=Math.abs(outline[i][0]-outline[j][0]) > Math.abs(outline[i][1]-outline[j][1]) ? 0 : 1;
      for(let k=0;k<6;k++){
        const a=rings[k], b=rings[k+1];
        tri(a[i],a[j],b[j],plane);
        tri(a[i],b[j],b[i],plane);
      }
      tri(mid,rings[6][i],rings[6][j],2);
      tri([mid[0],y0+(row===0 ? 0 : .005),mid[2],.6],rings[0][j],rings[0][i],2);
    }
  }

  // Interlocking stretchers turn through 90 degrees on alternate courses.
  for (let row = 0; row < 8; row++) {
    const turn = (row % 2) === 1;
    function lay(x0,x1,z0,z1,j) {
      if (turn) block(z0,z1,x0,x1,row,row*4+j);
      else block(x0,x1,z0,z1,row,row*4+j);
    }
    const tail = [-.84,-.91,-.78,-.88][row%4], joint = -1.36 + .12 * rand();
    lay(tail,.5,-.5,.5,0);
    lay(-2,tail-.007,-.5,.5,1);
    lay(-.5,.5,joint,-.507,2);
    lay(-.5,.5,-2,joint-.007,3);
  }
  // Continuous core recessed on both end cuts, underneath the cap and at the foot.
  mortars.push(new THREE.BoxGeometry(2.39,3.89,.89).translate(-.75,2,0));
  mortars.push(new THREE.BoxGeometry(.89,3.89,1.525).translate(0,2,-1.1825));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.computeVertexNormals();
  group.add(new THREE.Mesh(geometry,stone));
  group.add(new THREE.Mesh(mergeGeometries(mortars),new THREE.MeshStandardMaterial({
    name:'Deep aged lime mortar',color:'#675f50',roughness:1
  })));
  return group;
}
