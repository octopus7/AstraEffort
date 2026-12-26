import * as THREE from 'three';

// 잎 없는 잔가지. A dormant forked spray. Place the root at ground level.
export const view = [.24, .18, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '잎 없는 잔가지';
  const pos = [], normals = [], uv = [], colors = [], idx = [];
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const {sin,cos,PI} = Math;
  const tint = hex => new THREE.Color(hex);
  const darkBark = tint(0x54372e), honey = tint(0xb77b51);
  const bark = tint(0x965938), newWood = tint(0xce8850);
  const cut = tint(0xe8b570), cutShade = tint(0x9c673e);
  const bud = tint(0x9b4530), budTip = tint(0xea9557);
  const up = V(0,1,0);
  let ordinal = 0;

  function vertex(point,normal,color,u,v) {
    pos.push(point.x*.01,point.y*.01,point.z*.01);
    normals.push(normal.x,normal.y,normal.z);
    uv.push(u,v);
    colors.push(color.r,color.g,color.b);
    return pos.length/3-1;
  }
  // A transported section keeps the ridges of the bark continuous around
  // each elbow. Dimensions and station radii in centimetres.
  function twig(rows, sides=7, end='tip') {
    const num = ++ordinal, seed = num*4.327;
    const points = rows.map(([x,y,z])=>V(x,y,z));
    const radius = rows.map(row=>row[3]);
    const last = points.length-1;
    const axis = points[last].clone().sub(points[last-1]).normalize();
    const p = points[last], r = radius[last];
    if (end==='tip') {
      points.push(p.clone().addScaledVector(axis,.93),
        p.clone().addScaledVector(axis,1.57),
        p.clone().addScaledVector(axis,2.57).add(V(.13*cos(seed),.07,.15*sin(seed))));
      radius.push(r*1.54,r*1.37,.044);
    } else {
      points.push(p.clone().addScaledVector(axis,r*.24));
      radius.push(.836*r);
    }
    const first = pos.length/3;
    const u = V(.4,.16,.95).normalize();
    let length = 0;
    let finalNormal;
    const radii = Array.from({length:sides},(_,j) =>
      1+.051*sin(17.3*j+seed)+.033*cos(6.88*j+seed));
    for (let i=0;i<points.length;i++) {
      const center = points[i];
      if(i) length += center.distanceTo(points[i-1]);
      const prev = Math.max(0,i-1), next = Math.min(i+1,points.length-1);
      const incoming = center.clone().sub(points[prev]).normalize();
      const outgoing = points[next].clone().sub(center).normalize();
      const t = incoming.add(outgoing).normalize();
      if(!i && num===1) t.copy(up);
      finalNormal = t;
      u.addScaledVector(t,-u.dot(t)).normalize();
      const v = V().crossVectors(t,u);
      const taper = (radius[prev]-radius[next])/points[prev].distanceTo(points[next]);
      for (let j=0;j<=sides;j++) {
        const k = j%sides;
        const a = 2*PI*k/sides + seed + .081*sin(length*.099+seed);
        const outward = u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
        const norm = outward.clone().addScaledVector(t,taper).normalize();
        const q = center.clone().addScaledVector(outward,radius[i]*radii[k]);
        const ripples = .106*sin(seed+k*2.74)+.061*sin(length*.33+seed+3.7*k);
        const warmth = .41 + .33*center.y/123 + .19*norm.y + ripples;
        const grain = darkBark.clone().lerp(honey,warmth);
        grain.lerp(bark, .17+.119*sin(seed));
        grain.multiplyScalar((.893+.299*cos(seed+2.09*k)+.155*sin(.329*length+k*.8))*
          (i<1&&num!==1?.52:1));
        if(end==='tip' && i>last) {
          grain.copy(bud).lerp(budTip, (i-last-1)*.402+.055*cos(a)).multiplyScalar(1+.23*cos(2*a));
        } else if(end==='break' && i>last) grain.copy(cutShade);
        else if(i===last) grain.lerp(newWood,.22);
        const h = vertex(q,norm,grain,j/sides,length*.076);
        if (i && j) {
          const l = h-sides-1;
          idx.push(l-1,l,h, l-1,h,h-1);
        }
      }
    }
    // Retain sharp, pale broken wood against the surrounding bark.
    const count = points.length;
    for (const cap of [0,count-1]) {
      const ring = first+cap*(sides+1);
      const normal = cap ? finalNormal : points[0].clone().sub(points[1]).normalize();
      const face = cap ? (end==='tip'?budTip:cut) : darkBark;
      const middle = vertex(points[cap],normal,face,.5,.5);
      for (let j=0;j<sides;j++) {
        const a = j*2*PI/sides;
        const q = V().fromArray(pos,3*(ring+j)).multiplyScalar(100);
        vertex(q,normal,face.clone().multiplyScalar(.83+.076*sin(j*7.2)),.5+.5*cos(a),.5+.5*sin(a));
        const h = middle+1+j, k = middle+1+(j+1)%sides;
        if (cap) idx.push(middle,h,k);
        else idx.push(middle,k,h);
      }
    }
  }
  // Main leader, wind bent twice just above the base.
  twig([[0,0,0,3.14],[-.18,3,.1,2.79],[-1.74,14,1,2.37],[-5.06,23.6,.01,2.25],
    [-4.7,27,-.62,2.16],[4,39,-2,1.91],[6.4,45,-1,1.99],[5.5,52,.4,1.71],
    [2,61,2,1.68],[1,68,1,1.68],[4,76,0,1.34],[10,84,0,1.18],[12,92,-3,1.03],
    [10,100,-5,.893],[11,107,-5,.689],[16,116,-4,.483],[18,125,-4,.315]],11);
  // Western fork and its low, wind-swept spur.
  twig([[-4.69,23.3,0,1.69],[-8.2,27.2,.8,1.791],[-14.4,34.5,4,1.64],
    [-18,47,9,1.59],[-25,56,10,1.45],[-35,61,9,1.12],[-42,70,11,.84],
    [-45,78,10,.61],[-51,86,9,.35]],9);
  twig([[-18,47,9,1.38],[-22.16,47.62,9.11,1.06],[-32,48,8,.942],
    [-44,54,4,.8],[-54,54,-1,.582],[-62,59,-3,.369]]);
  twig([[-44,54,4,.88],[-46,58,2,.566],[-51,63.4,1,.312]],6);
  twig([[-35,61,9,.912],[-33.7,68,16.7,.708],[-31.3,76.7,24.5,.473]],6,'break');
  twig([[-42,70,11,.959],[-49.7,71.4,13,.701],[-58,76,11,.432],[-61.3,76.2,10,.28]],6);
  twig([[-25,56,10,1.25],[-27.4,61.3,9.3,1.09],[-28,69,6,.902],
    [-25,82,4,.701],[-31,95,4,.429],[-31.7,101,5,.276]]);
  twig([[-25,82,4,.76],[-20,89.4,10,.47],[-17,92.7,15,.29]],6);
  twig([[-14.4,34.5,4,1.293],[-15.66,37,10,.999],[-14,44,22,.719],
    [-10.33,49.46,28,.62],[-10.19,58,31,.322]],7);
  twig([[-14,44,22,.736],[-19,45,27,.446],[-22,46.23,28,.32]],6,'break');
  // Two arcing branches on the eastern side.
  twig([[6.02,44.61,-.86,1.532],[11.8,46.8,-.6,1.704],[20,49,-2,1.405],
    [25,57,-4,1.335],[33,65,-7,1.219],[45,69.1,-9,.988],[55,77,-11,.687],
    [61,81,-17,.433],[64,84,-22,.341]],9);
  twig([[20,49,-2,1.273],[26,51.42,3.13,1.041],[37.2,51.85,8.76,.836],
    [46,55,11,.634],[54.5,61,16,.32]]);
  twig([[37.2,51.85,8.76,.889],[45.46,47.77,15.4,.578],[52.3,46.9,16,.348]],6);
  twig([[33,65,-7,1.13],[36.5,70,-7,.924],[38,82,-8,.808],[45,90,-9,.641],
    [50,99,-8,.345]],8);
  twig([[38,82,-8,.897],[38.6,92,-17,.551],[35.51,99,-18,.312]],6);
  twig([[55,77,-11,.77],[58.76,83,-7,.51],[60.1,92,-4,.296]],6);
  // Open crown. Several shortcuts here are storm breaks with larger ends.
  twig([[1,68,1,1.477],[-4.1,71,-3,1.231],[-9,75,-7,1.14],[-15,84,-12,1.02],
    [-12,98,-13,.778],[-17,112,-17,.568],[-22,116.34,-18,.35]],8);
  twig([[-12,98,-13,.852],[-6.3,102,-14,.517],[-4.9,108,-15,.353]],6);
  twig([[-15,84,-12,.968],[-21,86.4,-17,.704],[-26.2,93,-23,.565]],6,'break');
  twig([[10,84,0,1.113],[15.46,88,3,1.047],[23,91,7,.883],[27,102,9,.618],[34,108,10,.38]]);
  twig([[23,91,7,.87],[30,93.6,7,.659],[33,93.76,10,.398]],6,'break');
  twig([[11,107,-5,.687],[9.14,111.2,-9,.51],[5,117,-13,.318]],6);
  twig([[2,61,2,1.475],[4.72,63.19,6.61,1.149],[8.1,69,12,.836],
    [13.2,72.6,19.3,.619]],7,'break');
  twig([[-2.15,15,.8,1.629],[.48,17.41,3.1,1.035],[1.3,19.7,4,.771]],7,'break');
  twig([[10,100,-5,.92],[8.4,102,1.1,.58],[7.32,102.88,3,.45]],6,'break');
  twig([[-4.55,26.2,-.46,1.08],[-3.78,27.28,-3.14,.85],[-2.88,30.2,-4.65,.519]],6,'break');
  twig([[5.5,52,.4,1.012],[6.61,53.8,1.93,.698],[7.52,55.33,2.57,.508]],6,'break');
  twig([[-42,70,11,.58],[-40.97,71.88,10.71,.374]],6,'break');
  twig([[27,102,9,.47],[26.61,103.51,10.11,.293]],6,'break');

  const g = new THREE.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const m = new THREE.MeshStandardMaterial({name:'Dormant coppice • russet bark and exposed sapwood',
    vertexColors:true,roughness:.848});
  root.add(new THREE.Mesh(g,m));
  return root;
}
