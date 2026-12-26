import * as THREE from 'three';

export const view = [.86, 1.65, .97];

// Flat-bit smith's tongs in the open position. The bottom of the rivet and
// both upset rein ends are on the bench plane.
export function createProp() {
  const root = new THREE.Group();
  root.name = 'Forge tongs • flat bit';
  function metal(name, color, metalness, roughness, vertexColors=false) {
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness,vertexColors});
    m.name=name;
    return m;
  }
  const iron = metal('Oil blackened wrought iron',0xffffff,.59,.5,true);
  const bite = metal('Bright file cut teeth',0xa9acac,.72,.39);
  const boss = metal('Hammered pivot cheeks',0x52616d,.63,.46);
  const scale = metal('Oxide in the joint',0x2c3640,.51,.67);
  const rivet = metal('Peened iron pin',0x939c9f,.67,.39);
  const washer = metal('Copper shim with dark patina',0xa56339,.63,.46);
  const wire = metal('Annealed brass identification wire',0xc59050,.65,.4);
  const pinX=-.149, center=.026;
  const mesh=(g,m)=>{
    const o=new THREE.Mesh(g,m);
    root.add(o);
    return o;
  };
  const build=(p,c,i,m)=>{
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    if(c.length) g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setIndex(i);
    g.computeVertexNormals();
    return mesh(g,m);
  };
  // Keyed forgings, in mm. The rectangular bit rounds off into a narrow
  // throat. Each arm is cranked half a joint thickness to the outside.
  // x, z, vertical offset, half width, half height, section exponent, colour.
  const keys=[
    [-321, 23,  0,  7,12,.36,0xa1a6a4],
    [-320, 23,  0,  9,14,.36,0xc1c2bb],
    [-317, 23,  0, 10,15,.32,0x989fa0],
    [-310, 23,  0, 10,15,.32,0x818b93],
    [-288, 23,  0, 10,15,.32,0x667585],
    [-281, 23,  0, 10,15,.32,0x5a6977],
    [-276, 23,  0, 10,14,.38,0x525f71],
    [-270, 24,  0,9.6,13,.40,0x596878],
    [-265, 26,  0,9.4,12,.42,0x495562],
    [-258, 31,  0,9.4,11,.45,0x445262],
    [-249, 38,  0,9.2,10,.47,0x485566],
    [-240, 43,  0,9.2,10,.47,0x515f6f],
    [-231, 45,  0,9.6,10,.47,0x485669],
    [-222, 45,  1, 10,10,.50,0x495665],
    [-214, 43,  3, 11,10,.50,0x414f5e],
    [-203, 38,  6, 12,10,.47,0x485764],
    [-191, 30,  9, 13,9,.43,0x485563],
    [-178, 18, 10, 14,9,.41,0x556575],
    [-165,  7, 10, 15,9,.38,0x536370],
    [-149,  0, 10, 16,9,.36,0x505f6b],
    [-133, -6, 10, 14,9,.4,0x4a5a68],
    [-116,-14, 10, 13,9,.43,0x52616e],
    [-104,-19, 10, 12,9,.48,0x4b5c6d],
    [-88, -24,  8, 11,9,.53,0x4b5969],
    [-70, -28,  5, 10,9,.62,0x4a5967],
    [-48, -31,  2,9.2,9,.72,0x44515e],
    [-25, -33,  0,8.8,9,.78,0x475565],
    [  0, -35,  0,8.5,8.7,.81,0x465564],
    [ 64, -41,  0,8.2,8.2,.85,0x465560],
    [135, -49,  0,8,8,.88,0x525c66],
    [188, -54,  0,8.3,8.3,.92,0x5e6266],
    [225, -56,  0,8.8,8.8,.94,0x696969],
    [256, -57,  0,9.3,9.3,.97,0x6c6d6f],
    [280, -57,  0,9.6,9.6,.98,0x646973],
    [295, -56,  0,9.7,9.7,.98,0x525e68],
    [304, -55,  0,10,10,.96,0x414e5a],
    [308, -55,  0,11,11,.90,0x7b8587],
    [313, -55,  0,11,11,.90,0x657079],
    [317, -55,  0,10.5,10.5,.86,0x8e9497],
    [319, -55,  0,9,9,.82,0x767f82],
    [320, -55,  0,6.5,6.5,.81,0x575e62]
  ];
  for(const side of [1,-1]) {
    const p=[], c=[], ix=[], n=32;
    const rings=[];
    for(let j=1;j<keys.length;j++) {
      const a=keys[j-1], b=keys[j], count=Math.ceil((b[0]-a[0])/8);
      for(let i=j===1 ? 0:1; i<=count; i++) {
        const t=i/count, x=a[0]+(b[0]-a[0])*t;
        const s=THREE.MathUtils.clamp((x+92)/405,0,1);
        const y=26+side*(a[2]+(b[2]-a[2])*t)-15*s;
        rings.push([x,y,side*(a[1]+(b[1]-a[1])*t),
          ...[3,4,5].map(k=>a[k]+(b[k]-a[k])*t), new THREE.Color(a[6]).lerp(new THREE.Color(b[6]),t)]);
      }
    }
    for(let j=0;j<rings.length;j++) {
      const [x,y,z,w,h,e,tint]=rings[j];
      const a=rings[Math.max(0,j-1)], b=rings[Math.min(rings.length-1,j+1)];
      const angle=Math.atan2(b[2]-a[2],b[0]-a[0]);
      const start=p.length/3;
      for(let i=0;i<n;i++) {
        const t=i*2*Math.PI/n, u=Math.sin(t), v=Math.cos(t);
        const f=a=>Math.sign(a)*Math.pow(Math.abs(a),e);
        const offset=w*f(u), lift=h*f(v);
        p.push((x-offset*Math.sin(angle))*.001,(y+lift)*.001,(z+offset*Math.cos(angle))*.001);
        const mottling=Math.sin(x*.27+side*7+3*t)*Math.cos(.085*x-2*t+side);
        const edge=Math.max(0,1-6*Math.abs(Math.abs(u)-.70));
        const col=tint.clone().lerp(new THREE.Color(0x8c5334), Math.max(0,mottling-.57)*.68);
        col.multiplyScalar(1+.11*mottling+edge*(1-e)*.55);
        c.push(col.r,col.g,col.b);
        if(start) {
          const k=start+i,l=start+(i+1)%n;
          ix.push(k-n,l-n,k, l-n,l,k);
        }
      }
    }
    const last=p.length/3-n;
    for(let i=1;i<n-1;i++) ix.push(0,i+1,i,last,last+i,last+i+1);
    build(p,c,ix,iron);

    // Seven filed lands on the working side of the jaw.
    for(let i=0;i<7;i++) {
      const tooth = new THREE.Shape();
      tooth.moveTo(-.003,.0006);
      tooth.lineTo(.003,.0006);
      tooth.lineTo(.0005,-.002);
      tooth.lineTo(-.0005,-.002);
      tooth.closePath();
      const g=new THREE.ExtrudeGeometry(tooth,{depth:.023,bevelThickness:.00025,bevelSize:.0002,bevelSegments:1});
      g.translate(0,0,-.0115);
      g.rotateX(side*Math.PI/2);
      g.translate(-.316+i*.0063,.026,side*.013);
      mesh(g,bite);
    }
    // A small coil of wire identifies the pair on a busy tong rack.
    const points=[];
    for(let i=0;i<=120;i++) {
      const t=i/120, x=.259+.011*t, angle=t*10*Math.PI;
      const r=.0094+.00015*t;
      points.push(new THREE.Vector3(x,.026-.015*(x+.092)/.405 + r*Math.cos(angle),
        -.057*side+r*Math.sin(angle)));
    }
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),120,.00112,7,false),wire);
  }
  function lathe(material,profile) {
    const g=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r*.001,y*.001)),40);
    g.translate(pinX,center,0);
    mesh(g,material);
  }
  lathe(scale,[[0,-1.1],[28,-1.1],[28,1.1],[0,1.1]]);
  for(const sign of [1,-1]) {
    const disc=(material,profile)=>lathe(material,sign===1?profile:profile.map(([r,y])=>[r,-y]).reverse());
    disc(boss,[[0,.5],[27,.5],[28.4,.9],[29,2],[29,17],[28.5,18.2],[26.5,19.9],[24,20],[0,20]]);
    disc(washer,[[0,19.8],[19,19.8],[19.9,20.6],[19.4,21.6],[17.5,21.9],[0,21.9]]);
    disc(scale,[[0,21.6],[15.9,21.6],[15.9,22.5],[0,22.5]]);
    disc(rivet,[[0,21.8],[14,21.8],[14.7,22.7],[14,23.6],[12,24.8],[9.5,25.5],[6,26],[0,26]]);
    if(sign===1) for(let i=0;i<3;i++){
      const t=i*2*Math.PI/3;
      const dot=mesh(new THREE.CylinderGeometry(.0016,.0016,.00025,10),scale);
      dot.position.set(pinX+.0034*Math.cos(t),center+sign*.026,.0034*Math.sin(t));
    }
  }
  return root;
}
