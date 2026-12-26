import * as THREE from 'three';

// 사막 용설란. The origin is at the root collar. Allow about 1.3 m for the rosette.
export const view = [.55,.686,1];

export function createProp() {
  const plant = new THREE.Group();
  plant.name = '사막 용설란';
  const positions = [], colors = [], uvs = [], indices = [];
  const { sin, cos, PI } = Math;
  let seed = 185;
  const rnd = (a,b) => a + (b-a) * ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
  const vec = (x,y,z) => new THREE.Vector3(x,y,z);
  const dye = hex => new THREE.Color(hex);
  function vertex(p,c,u,v) {
    positions.push(p.x,p.y,p.z);
    colors.push(c.r,c.g,c.b);
    uvs.push(u,v);
    return positions.length / 3 - 1;
  }
  function quad(a,b,c,d) {
    indices.push(a,b,c,c,d,a);
  }
  const mix = (a,b,t)=>a+(b-a)*t;
  const up = vec(0,1,0);
  // Each blade grows vertically at the core, cups the light, then recurves
  // outwards. Rolling the cup separately keeps the leaf margins irregular.
  function blade(i,age,dry=false) {
    const a = i * 2.399963 + rnd(-.062,.062);
    const forward = vec(sin(a),0,cos(a)), across = vec(cos(a),0,-sin(a));
    const spread = (dry ? rnd(.31,.43) : .052+.662*age**.895) * rnd(.91,1.075);
    const reach = dry ? rnd(.045,.094) : (.781-.61*age**1.54) * rnd(.91,1.095);
    const base = forward.clone().multiplyScalar(.009+age*.045);
    const width = (dry ? .062 : .044+.055*Math.sin(.79*PI*age)**.62) * rnd(.91,1.12);
    const turn = rnd(-.12,.12)*spread;
    const roll = rnd(-.29,.29);
    const bend = (dry?.063:age*rnd(.072,.19));
    const curl = dry ? .003 : .235*(1-age)+rnd(-.048,.111)*age;
    const lower = dry ? .004 : .009;
    const control = [
      base.clone().addScaledVector(up,lower),
      base.clone().addScaledVector(up,reach*.35+bend).addScaledVector(forward,spread*.225),
      base.clone().addScaledVector(up,reach+bend-curl).addScaledVector(forward,spread*.733).addScaledVector(across,-turn*.25),
      base.clone().addScaledVector(up,reach).addScaledVector(forward,spread).addScaledVector(across,turn)
    ];
    const spine = new THREE.CubicBezierCurve3(...control);
    const root = dye(dry ? 0x613f22 : 0x204733);
    const face = dry ? dye(0x966036) : dye(0x639c31).lerp(dye(0x246657),Math.min(age*2.3,1))
      .lerp(dye(0x38798a),age*rnd(.11,.8));
    const tip = dry ? dye(0xc5854c) : dye(0xaeca55).lerp(dye(0x6fa7a1),age*1.04);
    const line = dye(dry ? 0xe09852 : 0xdab94c).lerp(dye(0xbdd688),age*.73);
    const brightness = rnd(.84,1.08);
    function frame(t) {
      const center = spine.getPoint(t), dir = spine.getTangent(t);
      const normal = dir.clone().cross(across).normalize().applyAxisAngle(dir,t*roll+.07*sin(t*7+a));
      const side = normal.clone().cross(dir);
      const r = width * (.281*(1-t)+.92*sin(PI*(t**.89))**.88)*(1-.22*t*t);
      const cup = r*(.32-.174*t);
      const half = r*(.18-.081*t)+.001;
      const point = (u,back=0) => center.clone().addScaledVector(side,r*u)
        .addScaledVector(normal,cup*u*u + half*(1-.79*Math.abs(u))*(back?-1:1));
      return {dir,normal,side,point,r};
    }
    const ts = [0,.182,.36,.51,.647,.777,.871,.943,.975];
    const section = [[-1,0],[-.833,0],[-.48,0],[.06,0],[.51,0],[.833,0],[1,0],
      [1,1],[.788,1],[.308,1],[0,1],[-.31,1],[-.788,1],[-1,1]];
    let prev;
    for(const t of ts) {
      const { point } = frame(t);
      const baseColor=root.clone().lerp(face, Math.min(t*2.14,1)).lerp(tip,Math.max(0,(t-.37)*1.38));
      const ridgeColor = root.clone().lerp(line,Math.min(1,t*2.42));
      const row = section.map(([u,back],j)=>{
        const value = [1.13,.83,1.14,.8,1.16,.79,1.12,1,.67,.76,1.11,.723,.69,.97][j];
        const tint = Math.abs(u)>.92 ? ridgeColor.clone() : baseColor.clone();
        if(t>.92) tint.lerp(dye(0x9b4925),(t-.92)*13.8);
        return vertex(point(u,back),tint.multiplyScalar(brightness*value*(.69+.34*Math.min(1,t*2.3))),(u+1)*.5,t);
      });
      if(prev) for(let j=0;j<row.length;j++) {
        const k=(j+1)%row.length;
        quad(prev[j],row[j],row[k],prev[k]);
      }
      else for(let j=2;j<row.length;j++) indices.push(row[0],row[j-1],row[j]);
      prev = row;
    }
    // A dark lance point at the end, and smaller hooked teeth on the margins.
    const end = frame(.975);
    const apex = spine.getPoint(1).addScaledVector(end.dir,rnd(.018,.043));
    const pin = vertex(apex,dye(0x5f2d24),.5,1);
    for(let j=0;j<prev.length;j++) indices.push(prev[(j+1)%prev.length],prev[j],pin);
    for(const s of [-1,1]) {
      const steps = dry?3:Math.floor(4+age*3);
      for(let k=0;k<steps;k++){
        const t = .31+.557*k/(steps-1)+rnd(-.023,.023);
        const { point, normal, side, dir, r } = frame(t);
        const p = point(s*.955), reach = r*rnd(.128,.211);
        const hook = p.clone().addScaledVector(side,s*reach).addScaledVector(normal,reach*.34)
          .addScaledVector(dir,-reach*.46);
        const q = vertex(hook,dye(0x773520),.5,1);
        const root1=vertex(p.clone().addScaledVector(dir,-reach*.46),dye(0xb45c29),0,0);
        const root2=vertex(p.clone().addScaledVector(dir,reach*.73),dye(0xefbb4f),1,0);
        const root3=vertex(point(s*.986,true),dye(0x9f481d),.5,.25);
        if (s===1) indices.push(root1,root2,q,root2,root3,q,root3,root1,q);
        else indices.push(root2,root1,q,root3,root2,q,root1,root3,q);
      }
    }
  }
  for(let i=0;i<25;i++) blade(i,mix(.015,1,i/24));
  for(let i=0;i<4;i++) blade(i+25,1,true);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.translate(0,-geometry.boundingBox.min.y,0);
  const bloom = new THREE.MeshStandardMaterial({roughness:.64,vertexColors:true});
  bloom.name='Powdery desert agave with amber serrations';
  const leaves=new THREE.Mesh(geometry,bloom);
  leaves.name='Basal rosette';
  leaves.castShadow=leaves.receiveShadow=true;
  plant.add(leaves);
  return plant;
}
